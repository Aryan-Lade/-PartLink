import { Router } from 'express';
import { prisma } from '../db';
import { requireRole, type AuthenticatedRequest } from '../middleware/auth';

export const sellersRouter = Router();

sellersRouter.get('/', async (_req, res, next) => {
  try {
    const sellers = await prisma.seller.findMany({ orderBy: { trustScore: 'desc' } });
    res.json(sellers);
  } catch (err) {
    next(err);
  }
});

sellersRouter.get('/:id/offers', requireRole('SELLER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    if (req.params.id !== req.user!.sellerId) {
      res.status(403).json({ error: 'You can only view offers for your own seller account' });
      return;
    }
    const offers = await prisma.requestOffer.findMany({
      where: { sellerId: req.user!.sellerId, status: { in: ['ALERTED', 'ACCEPTED', 'CALL_ME'] } },
      include: { request: true },
      orderBy: { alertedAt: 'desc' },
    });
    res.json(offers);
  } catch (err) {
    next(err);
  }
});
