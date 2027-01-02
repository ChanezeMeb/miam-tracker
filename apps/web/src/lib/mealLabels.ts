import type { Meal } from '@miam/shared';

export const mealLabels: Record<Meal, string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  dinner: 'Dîner',
  snack: 'Collation',
};

// « Ajouter au déjeuner », « Ajouter à la collation »
export const toMealLabels: Record<Meal, string> = {
  breakfast: 'au petit-déjeuner',
  lunch: 'au déjeuner',
  dinner: 'au dîner',
  snack: 'à la collation',
};
