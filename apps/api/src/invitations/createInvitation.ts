import { prisma } from '../db/prisma.js';
import { generateInvitationCode, hashInvitationCode } from './invitationCode.js';

const VALIDITY_DAYS = 7;

// Crée une invitation et renvoie le code en clair : c'est la seule fois où il est visible
export async function createInvitation(createdById: string | null) {
  const code = generateInvitationCode();
  const expiresAt = new Date(Date.now() + VALIDITY_DAYS * 24 * 60 * 60 * 1000);

  await prisma.invitation.create({
    data: { codeHash: hashInvitationCode(code), expiresAt, createdById },
  });

  return { code, expiresAt };
}
