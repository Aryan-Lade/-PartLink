import { Router } from 'express';
import { SearchQuerySchema, type SearchResponseDTO } from '@partlink/shared';
import { requireRole, type AuthenticatedRequest } from '../middleware/auth';
import { searchInventory } from '../services/matching/retrieve';

export const searchRouter = Router();

searchRouter.post('/', requireRole('BUYER'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const start = Date.now();
    const parsed = SearchQuerySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const q = parsed.data;
    const { results, normText, normPartNo } = await searchInventory({
      ...q,
      excludeSellerId: req.user?.sellerId || q.excludeSellerId,
    });

    const payload: SearchResponseDTO = {
      query: {
        partText: q.partText,
        normText,
        partNo: q.partNo,
        normPartNo,
        qty: q.qty,
        urgency: q.urgency,
      },
      groups: {
        factories: results.filter((r) => r.sellerType === 'FACTORY'),
        dealers: results.filter((r) => r.sellerType === 'DEALER'),
        repairShops: results.filter((r) => r.sellerType === 'REPAIR_SHOP'),
      },
      top: results.slice(0, 12),
      tookMs: Date.now() - start,
    };

    res.json(payload);
  } catch (err) {
    next(err);
  }
});
