import { z } from 'zod';
import { requiredAmount } from '../foods/amountSchemas.js';
import { meals } from './meals.js';

const quantityMessage = 'Entre 1 et 5000 g';

// Modification d'une ligne du journal
export const foodLogUpdateSchema = z.object({
  meal: z.enum(meals, { error: 'Choisis un repas' }),
  quantityG: requiredAmount(1, 5000, quantityMessage, 'Indique la quantité'),
});

// Ajout d'un aliment à un repas : les calories sont calculées par l'API, jamais envoyées
export const foodLogInputSchema = foodLogUpdateSchema.extend({
  foodId: z.string({ error: 'Aliment invalide' }).min(1, 'Aliment invalide'),
  date: z.iso.date({ error: 'Date invalide' }),
});

export type FoodLogUpdate = z.infer<typeof foodLogUpdateSchema>;
export type FoodLogInput = z.infer<typeof foodLogInputSchema>;
