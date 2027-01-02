import { userStatusSchema, type UserStatus } from '@miam/shared';
import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { requireRole } from '../middlewares/requireRole.js';
import { validateBody } from '../middlewares/validateBody.js';
import { accountSelect } from '../users/accountSelect.js';

export const usersRouter = Router();

// Gestion des comptes : réservée aux admins
usersRouter.use(requireAuth, requireRole('admin'));

usersRouter.get('/', async (_req, res) => {
  const users = await prisma.user.findMany({
    select: accountSelect,
    orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
  });
  res.json({ users });
});

usersRouter.get('/:id', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: accountSelect,
  });
  if (!user) {
    res.status(404).json({ error: 'Compte introuvable' });
    return;
  }
  res.json({ user });
});

// Désactive ou réactive un compte. Ses sessions sont gardées exprès : requireAuth bloque
// tout le reste, mais la personne peut encore supprimer ses données (voir auth.ts).
usersRouter.patch<{ id: string }>('/:id', validateBody(userStatusSchema), async (req, res) => {
  const { disabled } = req.body as UserStatus;
  const { id } = req.params;
  const user = await prisma.user.findUnique({ where: { id }, select: accountSelect });
  if (!user) {
    res.status(404).json({ error: 'Compte introuvable' });
    return;
  }
  // Évite de se bloquer soi-même ou entre admins
  if (user.role === 'admin') {
    res.status(400).json({ error: 'Le compte d’une admin ne peut pas être désactivé' });
    return;
  }

  const disabledAt = disabled ? (user.disabledAt ?? new Date()) : null;
  const updated = await prisma.user.update({
    where: { id },
    data: { disabledAt },
    select: accountSelect,
  });
  res.json({ user: updated });
});
