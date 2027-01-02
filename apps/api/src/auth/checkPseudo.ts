import { pseudoSchema } from '@miam/shared';
import { APIError } from 'better-auth';
import { prisma } from '../db/prisma.js';

// Vérifie le format du pseudo et qu'il est libre, puis le renvoie nettoyé.
// `userId` : la personne qui garde ou modifie son propre pseudo (absent à l'inscription).
export async function checkPseudo(value: unknown, userId?: string): Promise<string> {
  const result = pseudoSchema.safeParse(value);
  if (!result.success) {
    throw new APIError('BAD_REQUEST', {
      message: result.error.issues[0]?.message ?? 'Pseudo invalide',
      code: 'INVALID_PSEUDO',
    });
  }

  // La colonne ignore les majuscules (citext) : « Lou » trouve aussi « lou »
  const owner = await prisma.user.findUnique({
    where: { pseudo: result.data },
    select: { id: true },
  });
  if (owner && owner.id !== userId) {
    throw new APIError('CONFLICT', { message: 'Ce pseudo est déjà pris', code: 'PSEUDO_TAKEN' });
  }

  return result.data;
}
