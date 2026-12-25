import { describe, it, expect, afterAll } from 'vitest';
import { prisma } from '../src/db';
import { searchInventory } from '../src/services/matching/retrieve';
import { createAndBroadcastRequest, triggerNightGateEscalation } from '../src/services/broadcast';

const createdReqIds: string[] = [];

afterAll(async () => {
  for (const id of createdReqIds) {
    await prisma.requestEvent.deleteMany({ where: { requestId: id } });
    await prisma.requestOffer.deleteMany({ where: { requestId: id } });
    await prisma.partRequest.deleteMany({ where: { id } });
  }
});

describe('Twist S1: Sunday 11 PM after-hours mode', () => {
  it('flags closed dealers and ranks 24x7 night-shift factories first when afterHoursMode is true', async () => {
    const { results } = await searchInventory({
      partText: '6205-2RS ball bearing',
      partNo: '6205-2RS',
      qty: 2,
      urgency: 'LINE_DOWN',
      lat: 21.099,
      lng: 78.981,
      afterHoursMode: true,
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].openStatus).not.toBe('CLOSED');
    const dealerRow = results.find((r) => r.sellerType === 'DEALER');
    if (dealerRow) {
      expect(dealerRow.openStatus).toBe('CLOSED');
    }
    const nightFactory = results.find((r) => r.openStatus === 'NIGHT_SHIFT');
    expect(nightFactory).toBeDefined();
  });

  it('skips closed dealers during broadcast and issues Gate Pass PIN on night escalation', async () => {
    const req = await createAndBroadcastRequest({
      buyerName: 'Test Engineer',
      buyerFactory: 'Sharma Auto Components',
      buyerPhone: '9823011001',
      buyerArea: 'HINGNA',
      buyerLat: 21.099,
      buyerLng: 78.981,
      partText: '6205-2RS bearing',
      partNo: '6205-2RS',
      qty: 2,
      urgency: 'LINE_DOWN',
      downtimeCostPerHour: 7800,
      autoBroadcast: true,
      afterHoursMode: true,
    });

    expect(req).not.toBeNull();
    createdReqIds.push(req!.id);
    expect(req!.afterHoursMode).toBe(true);
    expect(req!.offers.length).toBeGreaterThan(0);
    expect(req!.offers.every((o) => o.seller.type !== 'DEALER')).toBe(true);

    const escalated = await triggerNightGateEscalation(req!.id);
    expect(escalated.ok).toBe(true);
    expect(escalated.gatePassCode).toMatch(/^GATE-\d{4}$/);
    expect(escalated.settlementMode).toBe('MONDAY_CHALAN');

    const updated = await prisma.partRequest.findUnique({ where: { id: req!.id } });
    expect(updated?.status).toBe('CONFIRMED');
    expect(updated?.gatePassCode).toBe(escalated.gatePassCode);
  });
});
