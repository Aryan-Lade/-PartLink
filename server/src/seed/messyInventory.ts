import seedrandom from 'seedrandom';
import { cleanAndSaveInventory, type RawInventoryRow } from '../services/ingest/cleaner';
import type { PartCatalog, Seller } from '@prisma/client';

const rng = seedrandom('partlink-messy-inventory-2027');

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function corruptName(name: string, partNo: string): string {
  const r = rng();
  if (r < 0.15) return `${partNo.toLowerCase()} beyaring`;
  if (r < 0.25) return `${name.toUpperCase()} - RACK 3 - OLD`;
  if (r < 0.35) return `${partNo} बेयरिंग नया`;
  if (r < 0.45) return `${name.split(' ')[0]} ${partNo.replace('-', ' ')} spare`;
  return `${name} (${partNo})`;
}

function corruptQty(qty: number): string | number | null {
  const r = rng();
  if (r < 0.2) return null; // 20% dropped quantities
  if (r < 0.35) return `${qty} nos`;
  if (r < 0.45) return '1 dozen';
  if (r < 0.52) return '2 box x 10';
  return qty;
}

export async function seedMessyInventory(sellers: Seller[], catalog: PartCatalog[]) {
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400_000);

  // 1. Explicit Demo Trio items
  await cleanAndSaveInventory(
    'seller-butibori-factory',
    [
      {
        name: 'SKF Deep Groove Ball Bearing 6205-2RS',
        partNo: '6205-2RS',
        qty: 8,
        unit: 'pcs',
        price: 340,
        condition: 'NEW',
        lastVerifiedAt: now,
        lastMovedAt: daysAgo(15),
      },
      {
        name: '6203 bearing idle stock',
        partNo: '6203-2RS',
        qty: 20,
        unit: 'pcs',
        price: 210,
        condition: 'NEW',
        lastVerifiedAt: daysAgo(10),
        lastMovedAt: daysAgo(240),
      },
    ],
    'SEED',
  );

  await cleanAndSaveInventory(
    'seller-hingna-dealer',
    [
      {
        name: 'FAG Ball Bearing 6205-2RSR',
        partNo: '6205-2RSR',
        qty: 14,
        unit: 'pcs',
        price: 360,
        condition: 'NEW',
        lastVerifiedAt: daysAgo(1),
        lastMovedAt: daysAgo(5),
      },
      {
        name: 'Fenner V-Belt B52',
        partNo: 'B-52',
        qty: 12,
        unit: 'pcs',
        price: 280,
        condition: 'NEW',
        lastVerifiedAt: daysAgo(4),
        lastMovedAt: daysAgo(12),
      },
    ],
    'SEED',
  );

  await cleanAndSaveInventory(
    'seller-hingna-repair',
    [
      {
        name: '6205 2rs bearing pulled from motor (good condition)',
        partNo: '6205 2RS',
        qty: 2,
        unit: 'pcs',
        price: 150,
        condition: 'USED',
        lastVerifiedAt: daysAgo(12),
        lastMovedAt: daysAgo(45),
      },
    ],
    'SEED',
  );

  // 2. Generate 450-550 messy rows across all sellers
  const topCatalog = catalog.slice(0, 45);
  for (const seller of sellers) {
    const rowCount = 20 + Math.floor(rng() * 8);
    const rows: RawInventoryRow[] = [];
    for (let i = 0; i < rowCount; i++) {
      const cat = i < 6 ? pick(topCatalog) : pick(catalog);
      const baseQty = 2 + Math.floor(rng() * 25);
      const isIdle = rng() < 0.2;
      const verifiedDays = Math.floor(rng() * 25);

      const row: RawInventoryRow = {
        name: corruptName(cat.canonicalName, cat.canonicalPartNo),
        partNo: rng() < 0.25 ? undefined : cat.canonicalPartNo,
        qty: corruptQty(baseQty),
        unit: pick(['pcs', 'nos', 'no', 'piece', 'box', 'mtr']),
        price: rng() < 0.15 ? null : 120 + Math.floor(rng() * 2500),
        condition: seller.type === 'REPAIR_SHOP' && rng() < 0.5 ? 'USED' : 'NEW',
        lastVerifiedAt: verifiedDays > 18 ? null : daysAgo(verifiedDays),
        lastMovedAt: isIdle ? daysAgo(190 + Math.floor(rng() * 120)) : daysAgo(Math.floor(rng() * 60)),
      };
      rows.push(row);

      // 10% duplicate rows
      if (rng() < 0.1) {
        rows.push({ ...row, qty: corruptQty(3) });
      }
    }
    await cleanAndSaveInventory(seller.id, rows, 'SEED');
  }
}
