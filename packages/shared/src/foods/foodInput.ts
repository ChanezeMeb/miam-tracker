import { z } from 'zod';
import { optionalAmount } from './amountSchemas.js';
import { nutritionSchema } from './nutritionSchema.js';

// Marge pour les arrondis des étiquettes
const ROUNDING_G = 1;

// Champ absent ou vide = « non renseigné » (comme les nombres, jamais une chaîne vide)
const emptyToNull = (value: string | null | undefined) => value || null;

// Création d'un aliment par une personne connectée
export const foodInputSchema = nutritionSchema
  .extend({
    name: z
      .string({ error: 'Donne un nom à cet aliment' })
      .trim()
      .min(2, 'Donne un nom à cet aliment')
      .max(120, '120 caractères maximum'),
    brand: z.string().trim().max(80, '80 caractères maximum').nullish().transform(emptyToNull),
    servingLabel: z
      .string()
      .trim()
      .max(40, '40 caractères maximum')
      .nullish()
      .transform(emptyToNull),
    servingG: optionalAmount(1, 2000, 'Entre 1 et 2000 g'),
  })
  .refine(
    (food) =>
      (food.proteinG ?? 0) + (food.carbsG ?? 0) + (food.fatG ?? 0) + (food.fiberG ?? 0) <=
      100 + ROUNDING_G,
    { message: 'Le total dépasse 100 g pour 100 g d’aliment', path: ['proteinG'] },
  )
  .refine(
    (food) =>
      food.sugarsG === null || food.carbsG === null || food.sugarsG <= food.carbsG + ROUNDING_G,
    { message: 'Ne peut pas dépasser les glucides', path: ['sugarsG'] },
  )
  .refine(
    (food) =>
      food.saturatedFatG === null ||
      food.fatG === null ||
      food.saturatedFatG <= food.fatG + ROUNDING_G,
    { message: 'Ne peut pas dépasser les lipides', path: ['saturatedFatG'] },
  )
  .refine((food) => food.servingLabel === null || food.servingG !== null, {
    message: 'Indique le poids de la portion',
    path: ['servingG'],
  })
  .refine((food) => food.servingG === null || food.servingLabel !== null, {
    message: 'Donne un nom à la portion',
    path: ['servingLabel'],
  });

export type FoodInput = z.infer<typeof foodInputSchema>;
