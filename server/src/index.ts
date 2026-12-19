import express from 'express';
import cors from 'cors';
import { config } from './config';
import { loadEquivalents } from './services/matching/equivalents';
import { searchRouter } from './routes/search';
import { requestsRouter, offersRouter } from './routes/requests';
import { deliveriesRouter } from './routes/deliveries';
import { sellersRouter } from './routes/sellers';
import { eventsRouter } from './routes/events';
import { inventoryRouter } from './routes/inventory';
import { impactRouter } from './routes/impact';
import { authRouter } from './routes/auth';

export const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timeScale: config.timeScale });
});

app.use('/api/auth', authRouter);
app.use('/api/search', searchRouter);
app.use('/api/requests', requestsRouter);
app.use('/api/offers', offersRouter);
app.use('/api/deliveries', deliveriesRouter);
app.use('/api/sellers', sellersRouter);
app.use('/api/events', eventsRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/impact', impactRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

async function bootstrap() {
  await loadEquivalents();
  app.listen(config.port, () => {
    console.log(`PartLink server listening on http://localhost:${config.port}`);
  });
}

if (require.main === module) {
  bootstrap().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
