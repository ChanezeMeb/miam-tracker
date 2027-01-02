import {
  computeBmi,
  profileInputSchema,
  roundWeightKg,
  UNDERWEIGHT_BMI,
  type ProfileInput,
} from '@miam/shared';
import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { validateBody } from '../middlewares/validateBody.js';
import { profileTargets, targetColumns } from '../profile/profileTargets.js';
import { fromIsoDate, toIsoDate, todayIsoDate } from '../utils/isoDate.js';

export const profileRouter = Router();

profileRouter.use(requireAuth);

// Le profil de la personne connectée, avec le détail du calcul (ou null si pas encore rempli)
profileRouter.get('/', async (req, res) => {
  const userId = req.user!.id;
  const [profile, latest] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.weightEntry.findFirst({ where: { userId }, orderBy: { date: 'desc' } }),
  ]);

  res.json({
    profile: profile && {
      ...profile,
      userId: undefined,
      birthDate: toIsoDate(profile.birthDate),
    },
    latestWeightKg: latest?.weightKg ?? null,
    targets: profile && latest ? profileTargets(profile, latest.weightKg) : null,
  });
});

// Le jour courant change : le schéma est reconstruit à chaque requête (règles d'âge)
const validateProfileInput = validateBody(() => profileInputSchema(todayIsoDate()));

// Crée ou modifie le profil et l'objectif ; les objectifs sont recalculés côté API
profileRouter.put('/', validateProfileInput, async (req, res) => {
  const userId = req.user!.id;
  const input = req.body as ProfileInput;

  const [current, latest] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.weightEntry.findFirst({ where: { userId }, orderBy: { date: 'desc' } }),
  ]);
  if (!latest) {
    res.status(409).json({ error: 'Ajoute d’abord une pesée pour calculer tes besoins' });
    return;
  }

  // Objectif inchangé : il peut être déjà atteint, on laisse modifier le reste du profil.
  // Poids cible arrondi des deux côtés : le schéma arrondit ce qui arrive, et la base peut
  // contenir une valeur plus précise enregistrée avant cette règle.
  const currentTarget =
    current?.targetWeightKg === null || current?.targetWeightKg === undefined
      ? null
      : roundWeightKg(current.targetWeightKg);
  const sameGoal = current?.goalType === input.goalType && currentTarget === input.targetWeightKg;
  const targetWeightError = checkTargetWeight(input, latest.weightKg, sameGoal);
  if (targetWeightError) {
    res.status(400).json({
      error: 'Données invalides',
      fields: { targetWeightKg: targetWeightError },
    });
    return;
  }

  const fields = {
    birthDate: fromIsoDate(input.birthDate),
    sex: input.sex,
    heightCm: input.heightCm,
    activityLevel: input.activityLevel,
    goalType: input.goalType,
    weeklyRateKg: input.goalType === 'maintain' ? null : input.weeklyRateKg,
    targetWeightKg: input.goalType === 'maintain' ? null : input.targetWeightKg,
    addExerciseCalories: input.addExerciseCalories,
  };
  const targets = profileTargets(fields, latest.weightKg);
  const data = { ...fields, ...targetColumns(targets) };

  const profile = await prisma.userProfile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });

  res.json({
    profile: { ...profile, userId: undefined, birthDate: toIsoDate(profile.birthDate) },
    latestWeightKg: latest.weightKg,
    targets,
  });
});

// Le poids cible doit aller dans le sens de l'objectif (sauf s'il est déjà enregistré),
// et jamais sous un IMC de 18,5
function checkTargetWeight(
  input: ProfileInput,
  currentKg: number,
  sameGoal: boolean,
): string | null {
  const target = input.targetWeightKg;
  if (target === null || input.goalType === 'maintain') {
    return null;
  }
  if (input.goalType === 'lose') {
    if (!sameGoal && target >= currentKg)
      return 'Le poids cible doit être inférieur à ton poids actuel';
    if (computeBmi(target, input.heightCm) < UNDERWEIGHT_BMI) {
      return 'Ce poids serait sous la zone de santé : choisis un objectif un peu plus haut';
    }
  }
  if (!sameGoal && input.goalType === 'gain' && target <= currentKg) {
    return 'Le poids cible doit être supérieur à ton poids actuel';
  }
  return null;
}
