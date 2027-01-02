import { nutritionSchema, type Nutrition } from '@miam/shared';
import { prisma } from '../db/prisma.js';

export type CiqualFood = Nutrition & { ciqualCode: string; name: string };

const BATCH_SIZE = 200;

// Enregistre les aliments Ciqual. Relançable sans doublon : le code Ciqual identifie l'aliment.
// Un aliment masqué par une admin le reste. Sans calories valides, l'aliment est ignoré.
// Attention : les valeurs sont réécrites à chaque import. Le jour où une admin pourra corriger un
// aliment, il faudra marquer les lignes corrigées pour ne pas écraser leur travail ici.
export async function saveCiqualFoods(foods: CiqualFood[]) {
  const valid = foods.filter((food) => nutritionSchema.safeParse(food).success);

  for (let start = 0; start < valid.length; start += BATCH_SIZE) {
    const batch = valid.slice(start, start + BATCH_SIZE);
    await prisma.$transaction(
      batch.map(({ ciqualCode, ...values }) =>
        prisma.food.upsert({
          where: { ciqualCode },
          create: { ciqualCode, source: 'ciqual', ...values },
          update: values,
        }),
      ),
    );
  }

  return { saved: valid.length, skipped: foods.length - valid.length };
}
