import { z } from 'zod';
import { optionalAmount, requiredAmount } from './amountSchemas.js';

const grams = optionalAmount(0, 100, 'Entre 0 et 100 g');

// Valeurs pour 100 g ; null = non renseigné.
// L'huile pure fait environ 900 kcal : au-delà, c'est une erreur.
export const nutritionSchema = z.object({
  kcal: requiredAmount(0, 910, 'Entre 0 et 910 kcal', 'Indique les calories'),
  proteinG: grams,
  carbsG: grams,
  fatG: grams,
  fiberG: grams,
  sugarsG: grams,
  saturatedFatG: grams,
  saltG: grams,
});

export type Nutrition = z.infer<typeof nutritionSchema>;
