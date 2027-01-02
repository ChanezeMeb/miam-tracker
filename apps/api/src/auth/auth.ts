import { APIError, betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { createAuthMiddleware, getSessionFromCtx } from 'better-auth/api';
import { env } from '../config/env.js';
import { prisma } from '../db/prisma.js';
import { checkPseudo } from './checkPseudo.js';

// Chemins Better Auth encore ouverts à un compte désactivé.
// La connexion y figure car elle est refusée plus bas, à la création de la session.
const allowedWhenDisabled = ['/sign-in/email', '/get-session', '/sign-out', '/delete-user'];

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
    before: createAuthMiddleware(async (ctx) => {
      // Appel interne de notre API (requireAuth, route d'invitation) : rien à bloquer ici
      if (ctx.request === undefined) {
        return;
      }

      // L'inscription publique est fermée : les comptes se créent uniquement
      // par POST /api/invitations/accept, qui appelle Better Auth côté serveur.
      if (ctx.path === '/sign-up/email') {
        throw new APIError('FORBIDDEN', { message: 'Inscription sur invitation uniquement' });
      }

      // Un compte désactivé garde le droit de partir : voir sa session (pour être
      // prévenu), se déconnecter et supprimer ses données (RGPD). Tout le reste est refusé.
      if (!allowedWhenDisabled.includes(ctx.path)) {
        const session = await getSessionFromCtx(ctx, { disableRefresh: true });
        if (session?.user.disabledAt) {
          throw new APIError('FORBIDDEN', {
            message: 'Compte désactivé',
            code: 'ACCOUNT_DISABLED',
          });
        }
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        // Le consentement est vérifié par la route d'invitation avant la création
        before: async (user) => ({
          data: { ...user, pseudo: await checkPseudo(user.pseudo), consentAt: new Date() },
        }),
      },
      update: {
        before: async (user, ctx) => {
          if (!('pseudo' in user)) {
            return;
          }
          const pseudo = await checkPseudo(user.pseudo, ctx?.context.session?.user.id);
          return { data: { ...user, pseudo } };
        },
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
