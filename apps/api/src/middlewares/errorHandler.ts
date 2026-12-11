import type { NextFunction, Request, Response } from 'express';

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  const status = getClientErrorStatus(error);
  if (status !== undefined) {
    res.status(status).json({ error: 'Requête invalide' });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'Erreur interne du serveur' });
}

function getClientErrorStatus(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const { status } = error;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      return status;
    }
  }

  return undefined;
}
