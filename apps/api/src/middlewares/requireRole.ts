import type { NextFunction, Request, Response } from 'express';

type Role = 'admin' | 'user';

// À placer après requireAuth : refuse la requête si l'utilisateur n'a pas le bon rôle
export function requireRole(role: Role) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.user?.role !== role) {
      res.status(403).json({ error: 'Accès refusé' });
      return;
    }

    next();
  };
}
