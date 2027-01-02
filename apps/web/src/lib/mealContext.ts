import { meals, type Meal } from '@miam/shared';
import { todayIsoDate } from '@/lib/format';

// Repas et jour choisis sur « Aujourd'hui », gardés dans l'adresse pendant la recherche
export type MealContext = { meal: Meal | null; date: string };

export function readDateParam(params: URLSearchParams): string {
  const date = params.get('date') ?? '';
  const today = todayIsoDate();
  const isValid = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
  return isValid && date < today ? date : today;
}

export function readMealContext(params: URLSearchParams): MealContext {
  const meal = meals.find((value) => value === params.get('repas')) ?? null;
  return { meal, date: readDateParam(params) };
}

// Fin d'adresse, ex. « ?repas=lunch&date=2027-01-01&q=riz »
export function mealContextSearch({ meal, date }: MealContext, query = ''): string {
  const params = new URLSearchParams();
  if (meal) params.set('repas', meal);
  if (date !== todayIsoDate()) params.set('date', date);
  if (query) params.set('q', query);
  const search = params.toString();
  return search ? `?${search}` : '';
}

// Repas proposé quand on arrive par l'onglet Aliments
export function mealForHour(hour: number): Meal {
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  return hour < 18 ? 'snack' : 'dinner';
}
