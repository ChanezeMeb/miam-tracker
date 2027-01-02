import { z } from 'zod';
import { activityLevels } from '../nutrition/activityLevels.js';
import { isMinor } from '../nutrition/isMinor.js';
import { roundWeightKg } from '../nutrition/roundWeightKg.js';
import { birthDateSchema } from './birthDate.js';

// Formulaire de profil et d'objectif. Le jour courant est passé en paramètre :
// les règles d'âge doivent tomber pareil côté front et côté API.
export function profileInputSchema(today: string) {
  return z
    .object({
      birthDate: birthDateSchema(today),
      sex: z.enum(['female', 'male'], { error: 'Choisis une option' }),
      heightCm: z.coerce
        .number({ error: 'Taille invalide' })
        .int('En centimètres, sans virgule')
        .min(100, 'Taille invalide')
        .max(250, 'Taille invalide'),
      activityLevel: z.enum(activityLevels, { error: 'Choisis ton niveau d’activité' }),
      goalType: z.enum(['lose', 'maintain', 'gain'], { error: 'Choisis un objectif' }),
      weeklyRateKg: z.union([z.literal(0.25), z.literal(0.5)]).nullable(),
      targetWeightKg: z.coerce
        .number({ error: 'Poids invalide' })
        .min(30, 'Poids invalide')
        .max(300, 'Poids invalide')
        .transform(roundWeightKg)
        .nullable(),
      addExerciseCalories: z.boolean(),
    })
    .refine((profile) => profile.goalType === 'maintain' || profile.weeklyRateKg !== null, {
      message: 'Choisis un rythme',
      path: ['weeklyRateKg'],
    })
    .refine((profile) => profile.goalType === 'maintain' || !isMinor(profile.birthDate, today), {
      message: 'Avant 18 ans, seul le maintien est proposé',
      path: ['goalType'],
    });
}

export type ProfileInput = z.infer<ReturnType<typeof profileInputSchema>>;
