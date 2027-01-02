import type {
  ActivityLevel,
  GoalType,
  Macros,
  Meal,
  MeasurementInput,
  Nutrition,
  Sex,
  Targets,
} from '@miam/shared';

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

// Mensurations d'un jour, en cm ; null = pas mesuré
export type BodyMeasurement = MeasurementInput & { date: string };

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
