import { computeTargets, type Targets } from '@miam/shared';
import type { UserProfile } from '../generated/prisma/client.js';
import { toIsoDate, todayIsoDate } from '../utils/isoDate.js';

type ProfileFields = Pick<
  UserProfile,
  | 'birthDate'
  | 'sex'
  | 'heightCm'
  | 'activityLevel'
  | 'goalType'
  | 'weeklyRateKg'
  | 'targetWeightKg'
>;

// Calcule les besoins et l'objectif d'un profil avec un poids donné
export function profileTargets(profile: ProfileFields, weightKg: number): Targets {
  return computeTargets({
    sex: profile.sex,
    birthDate: toIsoDate(profile.birthDate),
    heightCm: profile.heightCm,
    activityLevel: profile.activityLevel,
    goalType: profile.goalType,
    weeklyRateKg: profile.weeklyRateKg,
    targetWeightKg: profile.targetWeightKg,
    weightKg,
    today: todayIsoDate(),
  });
}

// Les colonnes d'objectifs à enregistrer dans user_profiles
export function targetColumns(targets: Targets) {
  return {
    targetCalories: targets.targetCalories,
    targetProteinG: targets.proteinG,
    targetCarbsG: targets.carbsG,
    targetFatG: targets.fatG,
  };
}
