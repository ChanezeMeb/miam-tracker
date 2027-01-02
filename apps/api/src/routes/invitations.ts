import { acceptInvitationSchema, type AcceptInvitationInput } from '@miam/shared';
import { APIError } from 'better-auth';
import { fromNodeHeaders } from 'better-auth/node';
import { Router } from 'express';
import { auth } from '../auth/auth.js';
import { prisma } from '../db/prisma.js';
import { createInvitation } from '../invitations/createInvitation.js';
import { hashInvitationCode } from '../invitations/invitationCode.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { requireRole } from '../middlewares/requireRole.js';
import { validateBody } from '../middlewares/validateBody.js';

export const invitationsRouter = Router();

// Une admin crée une invitation (valable 7 jours)
invitationsRouter.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  const invitation = await createInvitation(req.user?.id ?? null);
  res.status(201).json(invitation);
});

// Invitations en attente : le code n'est plus lisible, il est stocké haché
invitationsRouter.get('/', requireAuth, requireRole('admin'), async (_req, res) => {
  const invitations = await prisma.invitation.findMany({
    where: { usedAt: null, expiresAt: { gt: new Date() } },
    select: { id: true, createdAt: true, expiresAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ invitations });
});

// Annule une invitation pas encore utilisée (lien perdu ou envoyé à la mauvaise personne)
invitationsRouter.delete<{ id: string }>(
  '/:id',
  requireAuth,
  requireRole('admin'),
  async (req, res) => {
    const { count } = await prisma.invitation.deleteMany({
      where: { id: req.params.id, usedAt: null },
    });
    if (count === 0) {
      res.status(404).json({ error: 'Invitation introuvable ou déjà utilisée' });
      return;
    }
    res.status(204).end();
  },
);

// Un proche crée son compte avec un code d'invitation
invitationsRouter.post('/accept', validateBody(acceptInvitationSchema), async (req, res) => {
  const { code, email, password, firstName, lastName, pseudo } = req.body as AcceptInvitationInput;
  const now = new Date();

  // Réserve l'invitation de façon atomique : deux inscriptions simultanées
  // avec le même code ne peuvent pas réussir toutes les deux
  const invitation = await prisma.invitation.findUnique({
    where: { codeHash: hashInvitationCode(code) },
    select: { id: true },
  });
  const claimed = invitation
    ? await prisma.invitation.updateMany({
        where: { id: invitation.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      })
    : { count: 0 };

  if (!invitation || claimed.count === 0) {
    res.status(400).json({ error: "Code d'invitation invalide, expiré ou déjà utilisé" });
    return;
  }

  try {
    const { headers, response } = await auth.api.signUpEmail({
      body: { email, password, name: firstName, lastName, pseudo },
      headers: fromNodeHeaders(req.headers), // pour enregistrer l'appareil de la session
      returnHeaders: true,
    });

    await prisma.invitation.update({
      where: { id: invitation.id },
      data: { usedById: response.user.id },
    });

    // Transmet le cookie de session : la personne est connectée directement
    const cookies = headers.getSetCookie();
    if (cookies.length > 0) {
      res.setHeader('Set-Cookie', cookies);
    }
    res.status(201).json({ user: response.user });
  } catch (error) {
    // Échec de la création : l'invitation redevient utilisable
    await prisma.invitation.update({ where: { id: invitation.id }, data: { usedAt: null } });

    if (error instanceof APIError && error.body?.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL') {
      res.status(409).json({ error: 'Un compte existe déjà avec cette adresse email' });
      return;
    }
    if (await isPseudoTaken(error, pseudo)) {
      res
        .status(409)
        .json({ error: 'Données invalides', fields: { pseudo: 'Ce pseudo est déjà pris' } });
      return;
    }
    throw error;
  }
});

// Pseudo déjà pris : soit checkPseudo l'a vu avant l'insertion, soit deux inscriptions
// simultanées sont passées en même temps et c'est l'index unique qui a tranché — Better
// Auth masque alors l'erreur Prisma derrière un FAILED_TO_CREATE_USER, d'où la relecture.
async function isPseudoTaken(error: unknown, pseudo: string): Promise<boolean> {
  if (!(error instanceof APIError) || error.body?.code === undefined) {
    return false;
  }
  if (error.body.code === 'PSEUDO_TAKEN') {
    return true;
  }
  if (error.body.code !== 'FAILED_TO_CREATE_USER') {
    return false;
  }
  const owner = await prisma.user.findUnique({ where: { pseudo }, select: { id: true } });
  return owner !== null;
}
