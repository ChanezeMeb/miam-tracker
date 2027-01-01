import type { auth } from './auth.js';

// L'utilisateur connecté tel que Better Auth le renvoie (avec nos champs en plus)
export type AuthUser = typeof auth.$Infer.Session.user;
