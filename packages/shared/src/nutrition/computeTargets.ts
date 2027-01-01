import { activityFactors, type ActivityLevel } from './activityLevels.js';
import { computeAge } from './computeAge.js';
import { computeBmi } from './computeBmi.js';
import { computeBmr, type Sex } from './computeBmr.js';

export type GoalType = 'lose' | 'maintain' | 'gain';

export type TargetsInput = {
  sex: Sex;
  birthDate: string;
  heightCm: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  weeklyRateKg: number | null;
  targetWeightKg: number | null;
  weightKg: number;
  today: string;
};

export type Targets = {
  bmr: number;
  tdee: number;
  bmi: number;
  targetCalories: number;
  // Rythme réellement appliqué (peut être plus doux que celui demandé)
  weeklyRateKg: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  // Messages à afficher (jamais culpabilisants)
  notes: string[];
};

// 1 kg de masse grasse ≈ 7700 kcal
const KCAL_PER_KG = 7700;
const MIN_CALORIES: Record<Sex, number> = { female: 1200, male: 1500 };
const MAX_DEFICIT_RATIO = 0.2;
const MAX_SURPLUS_RATIO = 0.15;
const PROTEIN_G_PER_KG = 1.6;
const FAT_RATIO = 0.3;
const GOAL_REACHED_NOTE =
  'Tu as atteint ton poids visé, bravo ! Ton budget passe en maintien pour le garder.';

export const UNDERWEIGHT_BMI = 18.5;
export const HEALTHY_MAX_BMI = 25;

// Rythme de perte maximal selon l'IMC (CLAUDE.md) ; null = perte refusée
export function maxLossRate(bmi: number): number | null {
  if (bmi < UNDERWEIGHT_BMI) return null;
  if (bmi <= HEALTHY_MAX_BMI) return 0.25;
  return 0.5;
}

// Le poids visé est-il atteint (ou dépassé) ?
function isGoalReached({ goalType, targetWeightKg, weightKg }: TargetsInput): boolean {
  if (targetWeightKg === null) return false;
  if (goalType === 'lose') return weightKg <= targetWeightKg;
  if (goalType === 'gain') return weightKg >= targetWeightKg;
  return false;
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

// Calcule les besoins et l'objectif calorique. Si la perte est impossible
// (IMC < 18,5) ou si le poids visé est atteint, l'objectif retombe sur le maintien,
// avec un message bienveillant.
export function computeTargets(input: TargetsInput): Targets {
  const age = computeAge(input.birthDate, input.today);
  const bmi = computeBmi(input.weightKg, input.heightCm);
  const bmr = computeBmr({
    sex: input.sex,
    weightKg: input.weightKg,
    heightCm: input.heightCm,
    age,
  });
  const tdee = bmr * activityFactors[input.activityLevel];
  const notes: string[] = [];

  let targetCalories = tdee;
  const goalReached = isGoalReached(input);

  if (input.goalType === 'lose') {
    const maxRate = maxLossRate(bmi);
    if (maxRate === null) {
      notes.push(
        "Ton poids est sous la zone de santé : on vise plutôt à le maintenir. N'hésite pas à en parler à un·e professionnel·le de santé.",
      );
    } else if (goalReached) {
      notes.push(GOAL_REACHED_NOTE);
    } else {
      const requestedRate = input.weeklyRateKg ?? maxRate;
      const rate = Math.min(requestedRate, maxRate);
      if (requestedRate > maxRate) {
        notes.push(
          bmi <= HEALTHY_MAX_BMI
            ? 'Ton poids est déjà dans la zone de santé : on vise une perte douce de 0,25 kg par semaine au maximum.'
            : 'Pour une perte durable, on vise 0,5 kg par semaine au maximum.',
        );
      }

      const wantedDeficit = (rate * KCAL_PER_KG) / 7;
      // Déficit plafonné à 20 % de la dépense, et jamais sous le minimum conseillé
      const deficit = Math.min(wantedDeficit, tdee * MAX_DEFICIT_RATIO);
      targetCalories = Math.max(tdee - deficit, MIN_CALORIES[input.sex]);

      if (targetCalories >= tdee) {
        targetCalories = tdee;
        notes.push(
          'Tes besoins sont déjà proches du minimum conseillé : on vise le maintien pour prendre soin de toi.',
        );
      } else if (tdee - targetCalories < wantedDeficit - 1) {
        notes.push("Le rythme a été adouci pour que l'objectif reste confortable et sans risque.");
      }
    }
  } else if (input.goalType === 'gain' && goalReached) {
    notes.push(GOAL_REACHED_NOTE);
  } else if (input.goalType === 'gain') {
    const rate = input.weeklyRateKg ?? 0.25;
    const wantedSurplus = (rate * KCAL_PER_KG) / 7;
    // Surplus plafonné à 15 % de la dépense
    const surplus = Math.min(wantedSurplus, tdee * MAX_SURPLUS_RATIO);
    if (surplus < wantedSurplus - 1) {
      notes.push('Le rythme a été adouci pour une prise progressive.');
    }
    targetCalories = tdee + surplus;
  }

  // Rythme réellement obtenu (kg/semaine), arrondi au centième
  const weeklyRateKg = Math.round((Math.abs(targetCalories - tdee) * 7 * 100) / KCAL_PER_KG) / 100;
  targetCalories = roundTo(targetCalories, 10);

  const proteinG = Math.round(input.weightKg * PROTEIN_G_PER_KG);
  const fatG = Math.round((targetCalories * FAT_RATIO) / 9);
  const carbsG = Math.max(0, Math.round((targetCalories - proteinG * 4 - fatG * 9) / 4));

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    bmi: Math.round(bmi * 10) / 10,
    targetCalories,
    weeklyRateKg,
    proteinG,
    carbsG,
    fatG,
    notes,
  };
}
