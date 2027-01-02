import {
  foodLogInputSchema,
  foodLogUpdateSchema,
  scaleMacros,
  type FoodLogInput,
  type FoodLogUpdate,
} from '@miam/shared';
import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { serializeFoodLogEntry } from '../foodLog/serializeFoodLogEntry.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { validateBody } from '../middlewares/validateBody.js';
import { isFutureDate } from '../utils/isFutureDate.js';
import { fromIsoDate } from '../utils/isoDate.js';

export const foodLogRouter = Router();

foodLogRouter.use(requireAuth);

// Repas d'un jour : GET /api/food-log?date=AAAA-MM-JJ
foodLogRouter.get('/', async (req, res) => {
  const date = foodLogInputSchema.shape.date.safeParse(req.query.date);
  if (!date.success) {
    res.status(400).json({ error: 'Date invalide' });
    return;
  }
  const entries = await prisma.foodLogEntry.findMany({
    where: { userId: req.user!.id, date: fromIsoDate(date.data) },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
  res.json({ entries: entries.map(serializeFoodLogEntry) });
});

// Ajoute un aliment à un repas : nom et valeurs sont copiés depuis notre base
foodLogRouter.post('/', validateBody(foodLogInputSchema), async (req, res) => {
  const { date, meal, foodId, quantityG } = req.body as FoodLogInput;
  if (isFutureDate(date)) {
    res.status(400).json({ error: 'Ce jour n’est pas encore arrivé' });
    return;
  }
  const food = await prisma.food.findFirst({ where: { id: foodId, status: 'visible' } });
  if (!food) {
    res.status(404).json({ error: 'Aliment introuvable' });
    return;
  }

  const entry = await prisma.foodLogEntry.create({
    data: {
      userId: req.user!.id,
      date: fromIsoDate(date),
      meal,
      foodId,
      foodName: food.name,
      quantityG,
      ...scaleMacros(food, quantityG / 100),
    },
  });
  res.status(201).json({ entry: serializeFoodLogEntry(entry) });
});

foodLogRouter.get('/:id', async (req, res) => {
  const entry = await prisma.foodLogEntry.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!entry) {
    res.status(404).json({ error: 'Ligne introuvable' });
    return;
  }
  res.json({ entry: serializeFoodLogEntry(entry) });
});

// Change la quantité ou le repas. On repart des valeurs copiées à la saisie,
// pas de l'aliment actuel, qui a pu être corrigé ou supprimé depuis.
foodLogRouter.patch<{ id: string }>('/:id', validateBody(foodLogUpdateSchema), async (req, res) => {
  const { meal, quantityG } = req.body as FoodLogUpdate;
  const current = await prisma.foodLogEntry.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!current) {
    res.status(404).json({ error: 'Ligne introuvable' });
    return;
  }

  const entry = await prisma.foodLogEntry.update({
    where: { id: current.id },
    data: { meal, quantityG, ...scaleMacros(current, quantityG / current.quantityG) },
  });
  res.json({ entry: serializeFoodLogEntry(entry) });
});

foodLogRouter.delete('/:id', async (req, res) => {
  const { count } = await prisma.foodLogEntry.deleteMany({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (count === 0) {
    res.status(404).json({ error: 'Ligne introuvable' });
    return;
  }
  res.status(204).end();
});
