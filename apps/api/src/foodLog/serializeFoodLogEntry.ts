import type { FoodLogEntry } from '../generated/prisma/client.js';
import { toIsoDate } from '../utils/isoDate.js';

export function serializeFoodLogEntry(entry: FoodLogEntry) {
  return {
    id: entry.id,
    date: toIsoDate(entry.date),
    meal: entry.meal,
    foodName: entry.foodName,
    quantityG: entry.quantityG,
    kcal: entry.kcal,
    proteinG: entry.proteinG,
    carbsG: entry.carbsG,
    fatG: entry.fatG,
  };
}
