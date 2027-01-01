import type { AuthUser } from '../auth/authUser.js';

// Ajoute `req.user` aux requêtes Express : rempli par le middleware requireAuth
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
