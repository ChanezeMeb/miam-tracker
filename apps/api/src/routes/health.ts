import type { HealthResponse } from '@miam/shared';
import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const body: HealthResponse = { status: 'ok' };
  res.json(body);
});
