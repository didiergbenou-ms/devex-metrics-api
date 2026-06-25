import express, { type Application, type Request, type Response } from 'express';
import { metricsRouter } from './routes/metrics.js';

/**
 * Builds the Express application. Exported as a factory so tests can create an
 * isolated instance without binding to a network port.
 */
export function createApp(): Application {
  const app = express();

  // Cap request body size to limit abuse of the JSON parser.
  app.use(express.json({ limit: '256kb' }));

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api', metricsRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'NotFound' });
  });

  return app;
}
