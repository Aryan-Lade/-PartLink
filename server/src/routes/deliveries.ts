import { Router } from 'express';
import { DeliveryDispatchSchema } from '@partlink/shared';
import { config } from '../config';
import { prisma } from '../db';
import { requireRole, type AuthenticatedRequest } from '../middleware/auth';
import { eventBus } from '../services/eventBus';
import { courierProvider } from '../services/integrations/courier';

export const deliveriesRouter = Router();

deliveriesRouter.post('/dispatch', requireRole('BUYER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = DeliveryDispatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const { requestId, mode } = parsed.data;
    const partReq = await prisma.partRequest.findUnique({
      where: { id: requestId },
      include: { offers: { include: { seller: true } } },
    });
    if (!partReq) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }
    if (partReq.buyerSellerId && partReq.buyerSellerId !== req.user!.id) {
      res.status(403).json({ error: 'You can only dispatch deliveries for your own requests' });
      return;
    }

    const chosen = partReq.offers.find((o) => o.id === partReq.chosenOfferId);
    const seller = chosen?.seller;
    const pickup = {
      lat: seller?.lat ?? 20.969,
      lng: seller?.lng ?? 78.84,
      address: seller?.address ?? 'MIDC Butibori',
    };
    const drop = {
      lat: partReq.buyerLat,
      lng: partReq.buyerLng,
      address: partReq.buyerArea,
    };

    const rider =
      mode === 'SELF_PICKUP'
        ? { riderName: 'Self Pickup', riderPhone: partReq.buyerPhone, etaMin: 25 }
        : await courierProvider.dispatch(pickup, drop);

    const now = new Date();
    const delivery = await prisma.delivery.upsert({
      where: { requestId },
      update: { mode, riderName: rider.riderName, riderPhone: rider.riderPhone, pickedUpAt: now },
      create: { requestId, mode, riderName: rider.riderName, riderPhone: rider.riderPhone, pickedUpAt: now },
    });

    await prisma.partRequest.update({
      where: { id: requestId },
      data: { status: 'PICKED_UP' },
    });

    eventBus.publish(`request:${requestId}`, {
      type: 'PICKED_UP',
      requestId,
      status: 'PICKED_UP',
      at: now.toISOString(),
    });

    // Simulate transit -> delivered
    const scale = Math.max(1, config.timeScale);
    const transitMs = Math.max(1500, Math.round(15_000 / scale));
    setTimeout(async () => {
      await prisma.partRequest.update({ where: { id: requestId }, data: { status: 'IN_TRANSIT' } });
      eventBus.publish(`request:${requestId}`, {
        type: 'IN_TRANSIT',
        requestId,
        status: 'IN_TRANSIT',
        at: new Date().toISOString(),
      });
    }, transitMs);

    setTimeout(async () => {
      const doneAt = new Date();
      await prisma.delivery.update({ where: { requestId }, data: { deliveredAt: doneAt } });
      await prisma.partRequest.update({
        where: { id: requestId },
        data: { status: 'DELIVERED', deliveredAt: doneAt },
      });
      eventBus.publish(`request:${requestId}`, {
        type: 'DELIVERED',
        requestId,
        status: 'DELIVERED',
        at: doneAt.toISOString(),
      });
    }, transitMs * 2);

    res.json({ delivery, etaMin: rider.etaMin });
  } catch (err) {
    next(err);
  }
});
