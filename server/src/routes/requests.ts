import { Router } from 'express';
import { CreateRequestSchema, OfferRespondSchema } from '@partlink/shared';
import { prisma } from '../db';
import { requireRole, type AuthenticatedRequest } from '../middleware/auth';
import { createAndBroadcastRequest, respondToOffer, triggerNightGateEscalation } from '../services/broadcast';
import { eventBus } from '../services/eventBus';

export const requestsRouter = Router();

requestsRouter.get('/', requireRole('BUYER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const list = await prisma.partRequest.findMany({
      where: { buyerSellerId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 25,
      include: { offers: { include: { seller: true }, orderBy: { rank: 'asc' } } },
    });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

requestsRouter.get('/:id', requireRole('BUYER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const item = await prisma.partRequest.findUnique({
      where: { id },
      include: {
        offers: { include: { seller: true }, orderBy: { rank: 'asc' } },
        events: { orderBy: { at: 'asc' } },
      },
    });
    if (!item) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }
    if (item.buyerSellerId && item.buyerSellerId !== req.user!.id) {
      res.status(403).json({ error: 'You can only view your own requests' });
      return;
    }
    const delivery = await prisma.delivery.findUnique({ where: { requestId: item.id } });
    res.json({ ...item, delivery });
  } catch (err) {
    next(err);
  }
});

requestsRouter.post('/', requireRole('BUYER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = CreateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const created = await createAndBroadcastRequest({
      ...parsed.data,
      buyerSellerId: req.user!.id,
      excludeSellerId: req.user?.sellerId || parsed.data.excludeSellerId,
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

requestsRouter.post('/:id/night-escalate', requireRole('BUYER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.partRequest.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }
    if (existing.buyerSellerId && existing.buyerSellerId !== req.user!.id) {
      res.status(403).json({ error: 'You can only escalate your own requests' });
      return;
    }
    const out = await triggerNightGateEscalation(id);
    res.json(out);
  } catch (err) {
    next(err);
  }
});

requestsRouter.post('/:id/restart', requireRole('BUYER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.partRequest.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }
    if (existing.buyerSellerId && existing.buyerSellerId !== req.user!.id) {
      res.status(403).json({ error: 'You can only update your own requests' });
      return;
    }
    const now = new Date();
    const updated = await prisma.partRequest.update({
      where: { id },
      data: { status: 'LINE_RESTARTED', restartedAt: now },
    });
    await prisma.requestEvent.create({
      data: { requestId: updated.id, type: 'RESTARTED' },
    });
    eventBus.publish(`request:${updated.id}`, {
      type: 'RESTARTED',
      requestId: updated.id,
      status: 'LINE_RESTARTED',
      at: now.toISOString(),
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export const offersRouter = Router();

offersRouter.post('/:id/respond', requireRole('SELLER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const parsed = OfferRespondSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const existing = await prisma.requestOffer.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Offer not found' });
      return;
    }
    if (existing.sellerId !== req.user!.sellerId) {
      res.status(403).json({ error: 'You can only respond to offers sent to your store' });
      return;
    }
    const out = await respondToOffer(id, parsed.data.response, parsed.data.note);
    res.json(out);
  } catch (err) {
    next(err);
  }
});
