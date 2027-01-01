import { prisma } from '../db/prisma.js';
import { profileTargets, targetColumns } from './profileTargets.js';

// Après une pesée ajoutée, modifiée ou supprimée : met à jour les objectifs
// avec le poids le plus récent (rien à faire sans profil ou sans pesée)
export async function recomputeTargets(userId: string): Promise<void> {
  const [profile, latest] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.weightEntry.findFirst({ where: { userId }, orderBy: { date: 'desc' } }),
  ]);
  if (!profile || !latest) {
    return;
  }

  const targets = profileTargets(profile, latest.weightKg);
  await prisma.userProfile.update({ where: { userId }, data: targetColumns(targets) });
}
