import { RESPONSE_WINDOW_MINUTES, WAVE_SIZE, type UrgencyLevel } from '@partlink/shared';
import { config } from '../config';
import { prisma } from '../db';
import { eventBus } from './eventBus';
import { searchInventory } from './matching/retrieve';

const escalationTimers = new Map<string, NodeJS.Timeout>();

function scaledMs(minutes: number): number {
  const scale = Math.max(1, config.timeScale);
  return Math.max(1000, Math.round((minutes * 60_000) / scale));
}

export async function broadcastWave(requestId: string, wave: number): Promise<void> {
  const req = await prisma.partRequest.findUnique({ where: { id: requestId } });
  if (!req || req.status === 'CONFIRMED' || req.status === 'CANCELLED' || req.status === 'EXPIRED') {
    return;
  }

  const urgency = req.urgency as UrgencyLevel;
  const count = WAVE_SIZE[urgency] ?? 2;

  const pendingOffers = await prisma.requestOffer.findMany({
    where: { requestId, status: 'PENDING' },
    orderBy: { rank: 'asc' },
    take: count,
  });

  if (pendingOffers.length === 0) {
    await prisma.partRequest.update({
      where: { id: requestId },
      data: { status: 'EXPIRED' },
    });
    await prisma.requestEvent.create({
      data: { requestId, type: 'EXPIRED', payload: JSON.stringify({ wave }) },
    });
    eventBus.publish(`request:${requestId}`, {
      type: 'EXPIRED',
      requestId,
      status: 'EXPIRED',
      at: new Date().toISOString(),
    });
    return;
  }

  const now = new Date();
  for (const offer of pendingOffers) {
    await prisma.requestOffer.update({
      where: { id: offer.id },
      data: { status: 'ALERTED', alertedAt: now, wave },
    });
    eventBus.publish(`seller:${offer.sellerId}`, {
      type: 'OFFER_ALERTED',
      requestId,
      offerId: offer.id,
      status: 'BROADCAST',
      at: now.toISOString(),
    });
  }

  await prisma.partRequest.update({
    where: { id: requestId },
    data: { status: 'BROADCAST' },
  });

  await prisma.requestEvent.create({
    data: {
      requestId,
      type: wave === 1 ? 'ALERT_SENT' : 'ESCALATED',
      payload: JSON.stringify({ wave, offerIds: pendingOffers.map((o) => o.id) }),
    },
  });

  eventBus.publish(`request:${requestId}`, {
    type: wave === 1 ? 'ALERT_SENT' : 'ESCALATED',
    requestId,
    status: 'BROADCAST',
    at: now.toISOString(),
    data: { wave },
  });

  const windowMin = RESPONSE_WINDOW_MINUTES[urgency] ?? 10;
  const timer = setTimeout(async () => {
    await handleWaveTimeout(requestId, wave);
  }, scaledMs(windowMin));
  escalationTimers.set(requestId, timer);
}

export async function handleWaveTimeout(requestId: string, wave: number): Promise<void> {
  const req = await prisma.partRequest.findUnique({ where: { id: requestId } });
  if (!req || req.chosenOfferId || req.status !== 'BROADCAST') return;

  await prisma.requestOffer.updateMany({
    where: { requestId, wave, status: 'ALERTED' },
    data: { status: 'NO_REPLY' },
  });

  await broadcastWave(requestId, wave + 1);
}

export async function createAndBroadcastRequest(input: {
  buyerName: string;
  buyerFactory: string;
  buyerSellerId?: string;
  buyerPhone: string;
  buyerArea: string;
  buyerLat: number;
  buyerLng: number;
  partText: string;
  partNo?: string;
  machine?: string;
  brand?: string;
  qty: number;
  urgency: UrgencyLevel;
  downtimeCostPerHour?: number;
  photoUrl?: string;
  excludeSellerId?: string;
  autoBroadcast?: boolean;
  afterHoursMode?: boolean;
}) {
  const afterHours = Boolean(input.afterHoursMode);
  const req = await prisma.partRequest.create({
    data: {
      buyerName: input.buyerName,
      buyerFactory: input.buyerFactory,
      buyerSellerId: input.buyerSellerId ?? null,
      buyerPhone: input.buyerPhone,
      buyerArea: input.buyerArea,
      buyerLat: input.buyerLat,
      buyerLng: input.buyerLng,
      partText: input.partText,
      partNo: input.partNo ?? null,
      machine: input.machine ?? null,
      brand: input.brand ?? null,
      qty: input.qty,
      urgency: input.urgency,
      downtimeCostPerHour: input.downtimeCostPerHour ?? null,
      photoUrl: input.photoUrl ?? null,
      afterHoursMode: afterHours,
      status: 'SEARCHING',
    },
  });

  await prisma.requestEvent.create({
    data: { requestId: req.id, type: 'CREATED' },
  });

  const { results } = await searchInventory({
    partText: input.partText,
    partNo: input.partNo,
    brand: input.brand,
    qty: input.qty,
    urgency: input.urgency,
    lat: input.buyerLat,
    lng: input.buyerLng,
    excludeSellerId: input.excludeSellerId,
    afterHoursMode: afterHours,
  });

  const eligibleRaw = afterHours ? results.filter((r) => r.openStatus !== 'CLOSED') : results;
  const seenSellers = new Set<string>();
  const eligible = eligibleRaw.filter((r) => {
    if (seenSellers.has(r.sellerId)) return false;
    seenSellers.add(r.sellerId);
    return true;
  });
  const top12 = eligible.slice(0, 12);
  for (let i = 0; i < top12.length; i++) {
    const r = top12[i];
    await prisma.requestOffer.create({
      data: {
        requestId: req.id,
        sellerId: r.sellerId,
        inventoryItemId: r.inventoryItemId,
        rank: i + 1,
        score: r.score,
        scoreBreakdown: JSON.stringify(r.breakdown),
        distanceKm: r.distanceKm,
        etaMinutes: r.etaMinutes,
        status: 'PENDING',
        wave: 1,
      },
    });
  }

  await prisma.requestEvent.create({
    data: {
      requestId: req.id,
      type: 'MATCHED',
      payload: JSON.stringify({ count: top12.length }),
    },
  });

  if (input.autoBroadcast !== false && top12.length > 0) {
    await broadcastWave(req.id, 1);
  }

  return prisma.partRequest.findUnique({
    where: { id: req.id },
    include: { offers: { include: { seller: true }, orderBy: { rank: 'asc' } }, events: true },
  });
}

export async function respondToOffer(
  offerId: string,
  response: 'ACCEPT' | 'DECLINE' | 'CALL_ME',
  note?: string,
) {
  const now = new Date();

  if (response === 'ACCEPT') {
    const result = await prisma.$transaction(async (tx) => {
      const offer = await tx.requestOffer.findUnique({
        where: { id: offerId },
        include: { request: true, seller: true },
      });
      if (!offer) throw new Error('Offer not found');
      if (offer.request.chosenOfferId) {
        throw new Error('Request already fulfilled by another seller');
      }

      const reservedUntil = new Date(now.getTime() + scaledMs(30));

      await tx.requestOffer.update({
        where: { id: offer.id },
        data: { status: 'ACCEPTED', respondedAt: now, reservedUntil },
      });

      await tx.requestOffer.updateMany({
        where: { requestId: offer.requestId, id: { not: offer.id }, status: 'ALERTED' },
        data: { status: 'EXPIRED' },
      });

      await tx.partRequest.update({
        where: { id: offer.requestId },
        data: { status: 'CONFIRMED', chosenOfferId: offer.id, confirmedAt: now },
      });

      await tx.requestEvent.create({
        data: {
          requestId: offer.requestId,
          type: 'ACCEPTED',
          payload: JSON.stringify({ offerId: offer.id, sellerId: offer.sellerId, note }),
        },
      });

      return offer;
    });

    const timer = escalationTimers.get(result.requestId);
    if (timer) {
      clearTimeout(timer);
      escalationTimers.delete(result.requestId);
    }

    eventBus.publish(`request:${result.requestId}`, {
      type: 'ACCEPTED',
      requestId: result.requestId,
      offerId: result.id,
      status: 'CONFIRMED',
      at: now.toISOString(),
    });

    return { ok: true, status: 'ACCEPTED', requestId: result.requestId };
  }

  const offer = await prisma.requestOffer.update({
    where: { id: offerId },
    data: {
      status: response === 'CALL_ME' ? 'CALL_ME' : 'DECLINED',
      respondedAt: now,
    },
  });

  if (response === 'DECLINE' && offer.inventoryItemId) {
    await prisma.inventoryItem.update({
      where: { id: offer.inventoryItemId },
      data: { qty: 0, qualityNotes: JSON.stringify(['seller_said_unavailable']) },
    });
  }

  eventBus.publish(`request:${offer.requestId}`, {
    type: response,
    requestId: offer.requestId,
    offerId: offer.id,
    at: now.toISOString(),
  });

  if (response === 'DECLINE') {
    const remainingAlerted = await prisma.requestOffer.count({
      where: { requestId: offer.requestId, wave: offer.wave, status: 'ALERTED' },
    });
    if (remainingAlerted === 0) {
      const timer = escalationTimers.get(offer.requestId);
      if (timer) {
        clearTimeout(timer);
        escalationTimers.delete(offer.requestId);
      }
      await broadcastWave(offer.requestId, offer.wave + 1);
    }
  }

  return { ok: true, status: offer.status, requestId: offer.requestId };
}

/**
 * Escalates an unanswered after-hours request past a sleeping stores in-charge
 * to a pre-authorized Night-Shift Gate Bin / Duty Supervisor and issues a one-time Gate Pass.
 */
export async function triggerNightGateEscalation(requestId: string) {
  const now = new Date();
  const gatePassCode = `GATE-${String(1000 + (Date.now() % 9000))}`;

  const result = await prisma.$transaction(async (tx) => {
    const req = await tx.partRequest.findUnique({
      where: { id: requestId },
      include: { offers: { include: { seller: true }, orderBy: { rank: 'asc' } } },
    });
    if (!req) throw new Error('Request not found');
    if (req.chosenOfferId && req.gatePassCode) {
      return { req, offer: req.offers.find((o) => o.id === req.chosenOfferId) ?? null };
    }

    const candidate =
      req.offers.find((o) => o.seller.nightBinReady) ||
      req.offers.find((o) => o.seller.open24x7) ||
      req.offers[0];

    if (!candidate) {
      throw new Error('No night-shift supplier available for gate escalation');
    }

    const reservedUntil = new Date(now.getTime() + scaledMs(45));

    await tx.requestOffer.update({
      where: { id: candidate.id },
      data: { status: 'ACCEPTED', respondedAt: now, reservedUntil },
    });

    await tx.requestOffer.updateMany({
      where: { requestId: req.id, id: { not: candidate.id }, status: { in: ['PENDING', 'ALERTED'] } },
      data: { status: 'EXPIRED' },
    });

    const updatedReq = await tx.partRequest.update({
      where: { id: req.id },
      data: {
        status: 'CONFIRMED',
        chosenOfferId: candidate.id,
        confirmedAt: now,
        afterHoursMode: true,
        gatePassCode,
        settlementMode: 'MONDAY_CHALAN',
      },
    });

    await tx.requestEvent.create({
      data: {
        requestId: req.id,
        type: 'NIGHT_GATE_RELEASE',
        payload: JSON.stringify({
          offerId: candidate.id,
          sellerId: candidate.sellerId,
          gatePassCode,
          settlementMode: 'MONDAY_CHALAN',
          supervisor: candidate.seller.nightSupervisorName,
        }),
      },
    });

    return { req: updatedReq, offer: candidate };
  });

  const timer = escalationTimers.get(requestId);
  if (timer) {
    clearTimeout(timer);
    escalationTimers.delete(requestId);
  }

  eventBus.publish(`request:${requestId}`, {
    type: 'NIGHT_GATE_RELEASE',
    requestId,
    status: 'CONFIRMED',
    at: now.toISOString(),
    data: { gatePassCode, settlementMode: 'MONDAY_CHALAN' },
  });

  return {
    ok: true,
    requestId,
    gatePassCode: result.req.gatePassCode ?? gatePassCode,
    settlementMode: 'MONDAY_CHALAN',
    offerId: result.offer?.id,
  };
}
