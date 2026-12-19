import { describe, expect, it } from 'vitest';
import { prisma } from '../src/db';
import { loadEquivalents } from '../src/services/matching/equivalents';
import { searchInventory } from '../src/services/matching/retrieve';

describe('seedSanity', () => {
  it('has >= 23 sellers, >= 300 inventory items, >= 60 completed requests', async () => {
    const sellers = await prisma.seller.count();
    const inventory = await prisma.inventoryItem.count();
    const completed = await prisma.partRequest.count({ where: { status: 'LINE_RESTARTED' } });

    expect(sellers).toBeGreaterThanOrEqual(23);
    expect(inventory).toBeGreaterThanOrEqual(300);
    expect(completed).toBeGreaterThanOrEqual(60);
  });

  it('returns Butibori factory in top 3 for demo query 6205-2RS bearing', async () => {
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

    expect(results.length).toBeGreaterThanOrEqual(3);
    const top3Ids = results.slice(0, 3).map((r) => r.sellerId);
    expect(top3Ids).toContain('seller-butibori-factory');
  });
});
