// Les 4 repas fixes de la journée, dans l'ordre d'affichage
export const meals = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

export type Meal = (typeof meals)[number];
