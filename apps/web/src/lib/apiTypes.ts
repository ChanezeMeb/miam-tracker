import type { ActivityLevel, GoalType, Sex, Targets } from '@miam/shared';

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
