import { inferAdditionalFields } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

// Client de connexion : appelle /api/auth/* sur le même domaine que le front
export const authClient = createAuthClient({
  plugins: [
    // Nos champs en plus sur l'utilisateur (doivent correspondre à apps/api/src/auth/auth.ts)
    inferAdditionalFields({
      user: {
        lastName: { type: 'string', required: false },
        pseudo: { type: 'string', required: true },
        role: { type: 'string', required: false, input: false },
        disabledAt: { type: 'date', required: false, input: false },
      },
    }),
  ],
});
