import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';

// Valide req.body avec un schéma Zod : 400 avec le message de chaque champ en erreur.
// Le schéma peut être une fonction, pour le construire à chaque requête (jour courant).
export function validateBody(schema: z.ZodType | (() => z.ZodType)) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = (typeof schema === 'function' ? schema() : schema).safeParse(req.body);

    if (!result.success) {
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path.join('.') || 'body';
        fields[field] ??= issue.message;
      }
      res.status(400).json({ error: 'Données invalides', fields });
      return;
    }

    req.body = result.data;
    next();
  };
}
