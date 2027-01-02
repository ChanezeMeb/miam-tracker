import type { ActivityLevel, GoalType, Macros, Meal, Nutrition, Sex, Targets } from '@miam/shared';

// Formes des réponses de l'API utilisées par le front
export type WeightEntry = {
  date: string;
  weightKg: number;
  bodyFatPct: number | null;
  note: string | null;
};

export type Profile = {
  birthDate: string;
  sex: Sex;
  heightCm: number;
  activityLevel: ActivityLevel;
  addExerciseCalories: boolean;
  goalType: GoalType;
  targetWeightKg: number | null;
  weeklyRateKg: number | null;
  targetCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatG: number;
};

export type ProfileResponse = {
  profile: Profile | null;
  latestWeightKg: number | null;
  targets: Targets | null;
};

export type Food = Nutrition & {
  id: string;
  name: string;
  brand: string | null;
  source: 'ciqual' | 'open_food_facts' | 'user';
  barcode: string | null;
  servingLabel: string | null;
  servingG: number | null;
  isMine: boolean;
};

// Produit de marque trouvé chez Open Food Facts, pas encore dans notre base
export type Product = Nutrition & {
  barcode: string;
  name: string;
  brand: string | null;
};

// Une ligne du journal : valeurs pour la quantité mangée
export type FoodLogEntry = Macros & {
  id: string;
  date: string;
  meal: Meal;
  foodName: string;
  quantityG: number;
};

// Compte vu par une admin : informations de compte seulement, dates au format ISO
export type UserAccount = {
  id: string;
  firstName: string;
  pseudo: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: string;
  consentAt: string;
  disabledAt: string | null;
};

export type PendingInvitation = { id: string; createdAt: string; expiresAt: string };
