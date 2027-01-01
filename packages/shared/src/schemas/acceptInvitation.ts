import { z } from 'zod';

// Formulaire « Accepter l'invitation » : création du compte d'un proche
export const acceptInvitationSchema = z.object({
  code: z.string().trim().min(1, "Le code d'invitation est obligatoire"),
  email: z.email('Adresse email invalide').trim().toLowerCase(),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .max(128, 'Le mot de passe est trop long'),
  firstName: z.string().trim().min(1, 'Le prénom est obligatoire').max(50),
  lastName: z.string().trim().max(50).optional(),
  pseudo: z.string().trim().min(2, 'Le pseudo doit contenir au moins 2 caractères').max(30),
  consent: z.literal(true, {
    error: 'Tu dois accepter la politique de confidentialité pour créer ton compte',
  }),
});

export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;
