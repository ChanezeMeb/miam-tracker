import { toNodeHandler } from 'better-auth/node';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { auth } from './auth/auth.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import { foodLogRouter } from './routes/foodLog.js';
import { foodsRouter } from './routes/foods.js';
import { healthRouter } from './routes/health.js';
import { invitationsRouter } from './routes/invitations.js';
import { measurementsRouter } from './routes/measurements.js';
import { profileRouter } from './routes/profile.js';
import { weightsRouter } from './routes/weights.js';

export function createApp(): Express {
  const app = express();

  app.use(helmet());

  // Better Auth lit lui-même le corps des requêtes : à brancher AVANT express.json()
  // Connexion, déconnexion, session, suppression du compte… : /api/auth/*
  app.all('/api/auth/{*path}', toNodeHandler(auth));

  app.use(express.json());

  // Toutes les routes de l'API sont sous /api (le front les appelle sur le même domaine)
  app.use('/api/food-log', foodLogRouter);
  app.use('/api/foods', foodsRouter);
  app.use('/api/health', healthRouter);
  app.use('/api/invitations', invitationsRouter);
  app.use('/api/measurements', measurementsRouter);
  app.use('/api/profile', profileRouter);
  app.use('/api/weights', weightsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
