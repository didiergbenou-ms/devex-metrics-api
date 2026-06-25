import { Router, type Request, type Response } from 'express';
import { computeDoraMetrics } from '../domain/dora.js';
import { metricsRequestSchema } from '../schemas/deployment.js';

export const metricsRouter = Router();

/**
 * POST /api/metrics/dora
 *
 * Body: { periodDays: number, deployments: Deployment[] }
 * Returns the four DORA metrics plus an overall performance level.
 */
metricsRouter.post('/metrics/dora', (req: Request, res: Response) => {
  const parsed = metricsRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'ValidationError',
      details: parsed.error.flatten(),
    });
    return;
  }

  const { deployments, periodDays } = parsed.data;
  const metrics = computeDoraMetrics(deployments, periodDays);
  res.status(200).json(metrics);
});
