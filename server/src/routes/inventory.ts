import { Router } from 'express';
import { QuickAddInventorySchema } from '@partlink/shared';
import { prisma } from '../db';
import { cleanAndSaveInventory } from '../services/ingest/cleaner';
import { parseChatLine } from '../services/ingest/chatParser';
import { ocrProvider } from '../services/ingest/ocr';

export const inventoryRouter = Router();

inventoryRouter.get('/', async (req, res, next) => {
  try {
    const sellerId = req.query.sellerId as string | undefined;
    const items = await prisma.inventoryItem.findMany({
      where: sellerId ? { sellerId } : undefined,
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post('/quick-add', async (req, res, next) => {
  try {
    const parsed = QuickAddInventorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const d = parsed.data;
    const report = await cleanAndSaveInventory(
      d.sellerId,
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

inventoryRouter.post('/chat-commit', async (req, res, next) => {
  try {
    const { sellerId, items } = req.body as {
      sellerId: string;
      items: { name: string; partNo?: string | null; qty?: number | null; price?: number | null }[];
    };
    const report = await cleanAndSaveInventory(sellerId, items, 'CHAT');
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

inventoryRouter.post('/:id/verify', async (req, res, next) => {
  try {
    const { qty } = req.body as { qty?: number };
    const updated = await prisma.inventoryItem.update({
      where: { id: req.params.id },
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
