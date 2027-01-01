import { APIError, betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { createAuthMiddleware } from 'better-auth/api';
import { env } from '../config/env.js';
import { prisma } from '../db/prisma.js';

export const auth = betterAuth({
  secret: env.betterAuthSecret,
  baseURL: env.betterAuthUrl,
  basePath: '/api/auth',
  trustedOrigins: [env.betterAuthUrl],
  database: prismaAdapter(prisma, { provider: 'postgresql' }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  user: {
    // Le « name » de Better Auth correspond à notre prénom
    fields: { name: 'firstName' },
    additionalFields: {
      lastName: { type: 'string', required: false },
      pseudo: { type: 'string', required: true },
      // input: false : jamais modifiable par le client
      role: { type: 'string', required: false, defaultValue: 'user', input: false },
      consentAt: { type: 'date', required: false, input: false, returned: false },
      disabledAt: { type: 'date', required: false, input: false },
    },
    deleteUser: { enabled: true },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 jours
    updateAge: 60 * 60 * 24, // prolongée au plus une fois par jour
  },

  rateLimit: {
    enabled: env.nodeEnv !== 'test',
    window: 60,
    max: 100,
    customRules: {
      '/sign-in/email': { window: 60, max: 5 },
    },
  },

  hooks: {
    // L'inscription publique est fermée : les comptes se créent uniquement
    // par POST /api/invitations/accept, qui appelle Better Auth côté serveur.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/sign-up/email' && ctx.request !== undefined) {
        throw new APIError('FORBIDDEN', { message: 'Inscription sur invitation uniquement' });
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        // Le consentement est vérifié par la route d'invitation avant la création
        before: async (user) => ({ data: { ...user, consentAt: new Date() } }),
      },
    },
    session: {
      create: {
        // Un compte désactivé par une admin ne peut plus se connecter
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { disabledAt: true },
          });
          if (user?.disabledAt) {
            throw new APIError('FORBIDDEN', {
              message: 'Compte désactivé',
              code: 'ACCOUNT_DISABLED',
            });
          }
        },
      },
    },
  },
});
