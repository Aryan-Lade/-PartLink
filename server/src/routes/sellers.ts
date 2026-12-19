import { Router } from 'express';
import { prisma } from '../db';

export const sellersRouter = Router();

sellersRouter.get('/', async (_req, res, next) => {
  try {
    const sellers = await prisma.seller.findMany({ orderBy: { trustScore: 'desc' } });
    res.json(sellers);
  } catch (err) {
    next(err);
  }
});

sellersRouter.get('/:id/offers', async (req, res, next) => {
  try {
    const offers = await prisma.requestOffer.findMany({
      where: { sellerId: req.params.id, status: { in: ['ALERTED', 'ACCEPTED', 'CALL_ME'] } },
      include: { request: true },
      orderBy: { alertedAt: 'desc' },
    });
    res.json(offers);
  } catch (err) {
    next(err);
  }
});
