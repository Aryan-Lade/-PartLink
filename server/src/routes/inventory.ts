import { Router } from 'express';
import { QuickAddInventorySchema, UpdateInventorySchema } from '@partlink/shared';
import { prisma } from '../db';
import { requireRole, type AuthenticatedRequest } from '../middleware/auth';
import { cleanAndSaveInventory } from '../services/ingest/cleaner';
import { parseChatLine } from '../services/ingest/chatParser';
import { ocrProvider } from '../services/ingest/ocr';
import { normalizePartNo, normalizeText } from '../services/matching/normalize';

export const inventoryRouter = Router();

inventoryRouter.use(requireRole('SELLER'));

inventoryRouter.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const items = await prisma.inventoryItem.findMany({
      where: { sellerId: req.user!.sellerId! },
      orderBy: { updatedAt: 'desc' },
      take: 200,
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post('/quick-add', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = QuickAddInventorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const d = parsed.data;
    const report = await cleanAndSaveInventory(
      req.user!.sellerId!,
      [{ name: d.name, partNo: d.partNo, qty: d.qty, unit: d.unit, price: d.priceInr, condition: d.condition }],
      'MANUAL',
    );
    res.status(201).json(report);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post('/chat-parse', async (req, res, next) => {
  try {
    const { text } = req.body as { text?: string };
    if (!text) {
      res.status(400).json({ error: 'text is required' });
      return;
    }
    const lines = text.split('\n').filter((l) => l.trim().length > 0);
    res.json({ parsed: lines.map(parseChatLine) });
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post('/chat-commit', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { items } = req.body as {
      items?: { name: string; partNo?: string | null; qty?: number | null; price?: number | null }[];
    };
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'items array is required' });
      return;
    }
    const report = await cleanAndSaveInventory(req.user!.sellerId!, items, 'CHAT');
    res.status(201).json(report);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post('/ocr-mock', async (req, res, next) => {
  try {
    const { filename = 'register.jpg' } = req.body as { filename?: string };
    const result = await ocrProvider.extract(filename);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.patch('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.inventoryItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    if (existing.sellerId !== req.user!.sellerId) {
      res.status(403).json({ error: 'You can only update your own stock' });
      return;
    }
    const parsed = UpdateInventorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update payload' });
      return;
    }
    const d = parsed.data;
    const nextName = d.rawName ?? existing.rawName;
    const nextPartNo = d.rawPartNo !== undefined ? d.rawPartNo : existing.rawPartNo;
    const updated = await prisma.inventoryItem.update({
      where: { id: existing.id },
      data: {
        rawName: nextName,
        normName: normalizeText(nextName),
        rawPartNo: nextPartNo,
        normPartNo: nextPartNo ? normalizePartNo(nextPartNo) : null,
        ...(d.qty !== undefined ? { qty: d.qty } : {}),
        ...(d.unit !== undefined ? { unit: d.unit } : {}),
        ...(d.priceInr !== undefined ? { priceInr: d.priceInr } : {}),
        ...(d.condition !== undefined ? { condition: d.condition } : {}),
        lastVerifiedAt: new Date(),
      },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.delete('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.inventoryItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    if (existing.sellerId !== req.user!.sellerId) {
      res.status(403).json({ error: 'You can only delete your own products' });
      return;
    }
    await prisma.inventoryItem.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post('/:id/verify', async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.inventoryItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    if (existing.sellerId !== req.user!.sellerId) {
      res.status(403).json({ error: 'You can only verify your own stock' });
      return;
    }
    const { qty } = req.body as { qty?: number };
    const updated = await prisma.inventoryItem.update({
      where: { id },
      data: {
        lastVerifiedAt: new Date(),
        ...(qty !== undefined ? { qty } : {}),
      },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});
