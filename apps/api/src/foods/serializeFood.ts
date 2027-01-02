import type { Food } from '../generated/prisma/client.js';

// Ce que le front reçoit : jamais l'identité de la personne qui a créé l'aliment
export function serializeFood(food: Food, userId: string) {
  return {
    id: food.id,
    name: food.name,
    brand: food.brand,
    source: food.source,
    barcode: food.barcode,
    kcal: food.kcal,
    proteinG: food.proteinG,
    carbsG: food.carbsG,
    fatG: food.fatG,
    fiberG: food.fiberG,
    sugarsG: food.sugarsG,
    saturatedFatG: food.saturatedFatG,
    saltG: food.saltG,
    servingLabel: food.servingLabel,
    servingG: food.servingG,
    isMine: food.createdById === userId,
  };
}
