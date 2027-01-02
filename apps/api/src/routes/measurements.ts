import { measurementInputSchema, weightDateSchema, type MeasurementInput } from '@miam/shared';
import { Router, type Request, type Response } from 'express';
import { prisma } from '../db/prisma.js';
import type { BodyMeasurement } from '../generated/prisma/client.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { validateBody } from '../middlewares/validateBody.js';
import { isFutureDate } from '../utils/isFutureDate.js';
import { fromIsoDate, toIsoDate } from '../utils/isoDate.js';

export const measurementsRouter = Router();

measurementsRouter.use(requireAuth);

function serialize(entry: BodyMeasurement) {
  return {
    date: toIsoDate(entry.date),
    waistCm: entry.waistCm,
    hipsCm: entry.hipsCm,
    chestCm: entry.chestCm,
    armCm: entry.armCm,
    thighCm: entry.thighCm,
  };
}

function readDate(req: Request, res: Response): Date | null {
  const result = weightDateSchema.safeParse(req.params.date);
  if (!result.success || isFutureDate(result.data)) {
    res.status(400).json({ error: 'Date invalide' });
    return null;
  }
  return fromIsoDate(result.data);
}

// Mensurations de la personne connectée, de la plus ancienne à la plus récente
measurementsRouter.get('/', async (req, res) => {
  const entries = await prisma.bodyMeasurement.findMany({
    where: { userId: req.user!.id },
    orderBy: { date: 'asc' },
  });
  res.json({ entries: entries.map(serialize) });
});

// Ajoute ou remplace les mensurations d'un jour
measurementsRouter.put('/:date', validateBody(measurementInputSchema), async (req, res) => {
  const date = readDate(req, res);
  if (!date) return;
  const userId = req.user!.id;
  const input = req.body as MeasurementInput;

  const entry = await prisma.bodyMeasurement.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, ...input },
    update: input,
  });
  res.json({ entry: serialize(entry) });
});

measurementsRouter.delete('/:date', async (req, res) => {
  const date = readDate(req, res);
  if (!date) return;

  const { count } = await prisma.bodyMeasurement.deleteMany({
    where: { userId: req.user!.id, date },
  });
  if (count === 0) {
    res.status(404).json({ error: 'Mensurations introuvables' });
    return;
  }
  res.status(204).end();
});
