import { Router } from 'express';
import { eventBus, type RealtimeEvent } from '../services/eventBus';

export const eventsRouter = Router();

eventsRouter.get('/', (req, res) => {
  const requestId = req.query.requestId as string | undefined;
  const sellerId = req.query.sellerId as string | undefined;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const channel = requestId ? `request:${requestId}` : sellerId ? `seller:${sellerId}` : 'global';

  const send = (event: RealtimeEvent) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  const unsub = eventBus.subscribe(channel, send);
  const heartbeat = setInterval(() => {
    res.write(`: heartbeat\n\n`);
  }, 20_000);

  req.on('close', () => {
    clearInterval(heartbeat);
    unsub();
  });
});
