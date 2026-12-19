import seedrandom from 'seedrandom';
import { AREA_CENTERS, MIDC_AREAS, URGENCY_LEVELS } from '@partlink/shared';
import { prisma } from '../db';
import type { PartCatalog, Seller } from '@prisma/client';

const rng = seedrandom('partlink-history-2027');

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export async function seedHistory(sellers: Seller[], catalog: PartCatalog[]) {
  const now = Date.now();
  const topParts = catalog.slice(0, 15);
  const factories = sellers.filter((s) => s.type === 'FACTORY');

  // 60 completed requests across 8 weeks
  for (let i = 0; i < 60; i++) {
    const daysAgo = Math.floor((i / 60) * 56) + 1;
    const createdAt = new Date(now - daysAgo * 86400_000 - Math.floor(rng() * 3600_000));
    const matchMin = 8 + Math.floor(rng() * 45);
    const deliverMin = matchMin + 35 + Math.floor(rng() * 140);
    const confirmedAt = new Date(createdAt.getTime() + matchMin * 60_000);
    const deliveredAt = new Date(createdAt.getTime() + deliverMin * 60_000);
    const restartedAt = new Date(deliveredAt.getTime() + 15 * 60_000);

    const buyer = pick(factories);
    const seller = pick(sellers.filter((s) => s.id !== buyer.id));
    const part = pick(topParts);
    const area = buyer.area as keyof typeof AREA_CENTERS;
    const center = AREA_CENTERS[area] ?? AREA_CENTERS.HINGNA;

    const req = await prisma.partRequest.create({
      data: {
        buyerName: 'Maintenance Lead',
        buyerFactory: buyer.name,
        buyerPhone: buyer.phone,
        buyerArea: buyer.area,
        buyerLat: center.lat,
        buyerLng: center.lng,
        partText: `${part.canonicalName} ${part.canonicalPartNo}`,
        partNo: part.canonicalPartNo,
        brand: part.brand,
        qty: 1 + Math.floor(rng() * 4),
        urgency: pick(URGENCY_LEVELS),
        downtimeCostPerHour: 3000 + Math.floor(rng() * 22000),
        status: 'LINE_RESTARTED',
        createdAt,
        confirmedAt,
        deliveredAt,
        restartedAt,
      },
    });

    const offer = await prisma.requestOffer.create({
      data: {
        requestId: req.id,
        sellerId: seller.id,
        rank: 1,
        score: 80 + Math.floor(rng() * 18),
        scoreBreakdown: JSON.stringify({ match: 0.95, speed: 0.85, trust: 0.88, fresh: 0.9, price: 0.7 }),
        distanceKm: 3 + Number((rng() * 18).toFixed(1)),
        etaMinutes: deliverMin - matchMin,
        status: 'ACCEPTED',
        alertedAt: createdAt,
        respondedAt: confirmedAt,
        wave: 1,
      },
    });

    await prisma.partRequest.update({
      where: { id: req.id },
      data: { chosenOfferId: offer.id },
    });

    await prisma.rating.create({
      data: {
        requestId: req.id,
        sellerId: seller.id,
        stars: rng() < 0.85 ? 5 : 4,
        partMatched: true,
        comment: 'Fast response and exact part.',
        createdAt: restartedAt,
      },
    });
  }

  // 8 in-progress requests
  for (let i = 0; i < 8; i++) {
    const area = pick(MIDC_AREAS);
    const center = AREA_CENTERS[area];
    const part = pick(topParts);
    await prisma.partRequest.create({
      data: {
        buyerName: 'Shift Engineer',
        buyerFactory: `${area} Plant #${i + 1}`,
        buyerPhone: `982309900${i}`,
        buyerArea: area,
        buyerLat: center.lat,
        buyerLng: center.lng,
        partText: `${part.canonicalName} ${part.canonicalPartNo}`,
        partNo: part.canonicalPartNo,
        qty: 2,
        urgency: i < 3 ? 'LINE_DOWN' : 'WITHIN_24H',
        downtimeCostPerHour: 7500,
        status: i < 4 ? 'BROADCAST' : 'CONFIRMED',
        createdAt: new Date(now - (i + 1) * 1800_000),
      },
    });
  }
}
