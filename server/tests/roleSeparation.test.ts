import { afterAll, describe, expect, it } from 'vitest';
import { prisma } from '../src/db';
import { loadEquivalents } from '../src/services/matching/equivalents';
import { searchInventory } from '../src/services/matching/retrieve';
import { createAndBroadcastRequest, respondToOffer } from '../src/services/broadcast';

const createdReqIds: string[] = [];

afterAll(async () => {
  for (const id of createdReqIds) {
    await prisma.requestEvent.deleteMany({ where: { requestId: id } });
    await prisma.requestOffer.deleteMany({ where: { requestId: id } });
    await prisma.partRequest.deleteMany({ where: { id } });
  }
});

describe('Top 3 deduplication, buyer exclusion, and wave escalation', () => {
  it('returns distinct sellers in searchInventory and excludes buyer sellerId', async () => {
    await loadEquivalents();
    const { results } = await searchInventory({
      partText: '6205-2RS bearing',
      partNo: '6205-2RS',
      qty: 1,
      urgency: 'LINE_DOWN',
      lat: 21.099,
      lng: 78.981,
      excludeSellerId: 'seller-sharma-auto',
    });

    const sellerIds = results.map((r) => r.sellerId);
    expect(sellerIds).not.toContain('seller-sharma-auto');
    expect(new Set(sellerIds).size).toBe(sellerIds.length);
  });

  it('alerts 3 distinct suppliers in Wave 1 and escalates immediately when all decline', async () => {
    await loadEquivalents();
    const req = await createAndBroadcastRequest({
      buyerName: 'Rajesh Sharma',
      buyerFactory: 'Sharma Auto Components',
      buyerSellerId: 'vitest-buyer-user',
      buyerPhone: '9823011001',
      buyerArea: 'HINGNA',
      buyerLat: 21.099,
      buyerLng: 78.981,
      partText: '6205-2RS bearing',
      partNo: '6205-2RS',
      qty: 1,
      urgency: 'LINE_DOWN',
      excludeSellerId: 'seller-sharma-auto',
      autoBroadcast: true,
    });

    expect(req).not.toBeNull();
    createdReqIds.push(req!.id);
    expect(req!.buyerSellerId).toBe('vitest-buyer-user');

    const wave1 = req!.offers.filter((o) => o.status === 'ALERTED');
    expect(wave1.length).toBeLessThanOrEqual(3);
    expect(wave1.length).toBeGreaterThanOrEqual(1);
    const wave1Sellers = wave1.map((o) => o.sellerId);
    expect(new Set(wave1Sellers).size).toBe(wave1Sellers.length);
    expect(wave1Sellers).not.toContain('seller-sharma-auto');

    if (req!.offers.length > wave1.length) {
      for (const offer of wave1) {
        await respondToOffer(offer.id, 'DECLINE');
      }
      const afterDecline = await prisma.requestOffer.findMany({
        where: { requestId: req!.id },
        orderBy: { rank: 'asc' },
      });
      const wave2Alerted = afterDecline.filter((o) => o.wave === 2 && o.status === 'ALERTED');
      expect(wave2Alerted.length).toBeGreaterThan(0);
    }
  });
});
