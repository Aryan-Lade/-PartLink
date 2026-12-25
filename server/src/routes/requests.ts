import { Router } from 'express';
import { CreateRequestSchema, OfferRespondSchema } from '@partlink/shared';
import { prisma } from '../db';
import { createAndBroadcastRequest, respondToOffer, triggerNightGateEscalation } from '../services/broadcast';
import { eventBus } from '../services/eventBus';

export const requestsRouter = Router();

requestsRouter.get('/', async (_req, res, next) => {
  try {
    const list = await prisma.partRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25,
      include: { offers: { include: { seller: true }, orderBy: { rank: 'asc' } } },
    });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

requestsRouter.get('/:id', async (req, res, next) => {
  try {
    const item = await prisma.partRequest.findUnique({
      where: { id: req.params.id },
      include: {
        offers: { include: { seller: true }, orderBy: { rank: 'asc' } },
        events: { orderBy: { at: 'asc' } },
      },
    });
    if (!item) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }
    const delivery = await prisma.delivery.findUnique({ where: { requestId: item.id } });
    res.json({ ...item, delivery });
  } catch (err) {
    next(err);
  }
});

requestsRouter.post('/', async (req, res, next) => {
  try {
    const parsed = CreateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const created = await createAndBroadcastRequest(parsed.data);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

requestsRouter.post('/:id/night-escalate', async (req, res, next) => {
  try {
    const out = await triggerNightGateEscalation(req.params.id);
    res.json(out);
  } catch (err) {
    next(err);
  }
});

requestsRouter.post('/:id/restart', async (req, res, next) => {
  try {
    const now = new Date();
    const updated = await prisma.partRequest.update({
      where: { id: req.params.id },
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

offersRouter.post('/:id/respond', async (req, res, next) => {
  try {
    const parsed = OfferRespondSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const out = await respondToOffer(req.params.id, parsed.data.response, parsed.data.note);
    res.json(out);
  } catch (err) {
    next(err);
  }
});
