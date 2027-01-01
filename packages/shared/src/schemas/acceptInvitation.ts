import { z } from 'zod';
import { pseudoSchema } from './pseudo.js';

// Formulaire « Accepter l'invitation » : création du compte d'un proche
export const acceptInvitationSchema = z.object({
  code: z.string().trim().min(1, "Le code d'invitation est obligatoire"),
  // Nettoyé avant la vérification : les claviers de téléphone ajoutent souvent un espace
  email: z.string().trim().toLowerCase().pipe(z.email('Adresse email invalide')),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .max(128, 'Le mot de passe est trop long'),
  firstName: z.string().trim().min(1, 'Le prénom est obligatoire').max(50),
  lastName: z.string().trim().max(50).optional(),
  pseudo: pseudoSchema,
  consent: z.literal(true, {
    error: 'Tu dois accepter la politique de confidentialité pour créer ton compte',
  }),
});

export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;
