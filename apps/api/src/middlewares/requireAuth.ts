import { fromNodeHeaders } from 'better-auth/node';
import type { NextFunction, Request, Response } from 'express';
import { auth } from '../auth/auth.js';

// Refuse la requête si personne n'est connecté (401) ou si le compte est désactivé (403)
export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });

  if (session === null) {
    res.status(401).json({ error: 'Connexion requise' });
    return;
  }

  if (session.user.disabledAt) {
    res.status(403).json({ error: 'Compte désactivé' });
    return;
  }

  req.user = session.user;
  next();
}
