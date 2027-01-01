import { weightDateSchema, weightEntryInputSchema, type WeightEntryInput } from '@miam/shared';
import { Router, type Request, type Response } from 'express';
import { prisma } from '../db/prisma.js';
import type { WeightEntry } from '../generated/prisma/client.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { validateBody } from '../middlewares/validateBody.js';
import { recomputeTargets } from '../profile/recomputeTargets.js';
import { fromIsoDate, toIsoDate, todayIsoDate } from '../utils/isoDate.js';

export const weightsRouter = Router();

weightsRouter.use(requireAuth);

function serialize(entry: WeightEntry) {
  return {
    date: toIsoDate(entry.date),
    weightKg: entry.weightKg,
    bodyFatPct: entry.bodyFatPct,
    note: entry.note,
  };
}

// Valide la date de l'URL (pas dans le futur, avec un jour de marge pour les fuseaux horaires)
function readDate(req: Request, res: Response): Date | null {
  const result = weightDateSchema.safeParse(req.params.date);
  const tomorrow = fromIsoDate(todayIsoDate()).getTime() + 24 * 60 * 60 * 1000;
  if (!result.success || fromIsoDate(result.data).getTime() > tomorrow) {
    res.status(400).json({ error: 'Date invalide' });
    return null;
  }
  return fromIsoDate(result.data);
}

// Toutes les pesées de la personne connectée, de la plus ancienne à la plus récente
weightsRouter.get('/', async (req, res) => {
  const entries = await prisma.weightEntry.findMany({
    where: { userId: req.user!.id },
    orderBy: { date: 'asc' },
  });
  res.json({ entries: entries.map(serialize) });
});

// Ajoute ou remplace la pesée d'un jour
weightsRouter.put('/:date', validateBody(weightEntryInputSchema), async (req, res) => {
  const date = readDate(req, res);
  if (!date) return;
  const userId = req.user!.id;
  const input = req.body as WeightEntryInput;

  const entry = await prisma.weightEntry.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, ...input },
    update: input,
  });
  await recomputeTargets(userId);

  res.json({ entry: serialize(entry) });
});

weightsRouter.delete('/:date', async (req, res) => {
  const date = readDate(req, res);
  if (!date) return;
  const userId = req.user!.id;

  const { count } = await prisma.weightEntry.deleteMany({ where: { userId, date } });
  if (count === 0) {
    res.status(404).json({ error: 'Pesée introuvable' });
    return;
  }
  await recomputeTargets(userId);

  res.status(204).end();
});
