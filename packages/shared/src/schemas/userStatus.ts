import { z } from 'zod';

// Une admin désactive ou réactive un compte
export const userStatusSchema = z.object({ disabled: z.boolean({ error: 'Statut invalide' }) });

export type UserStatus = z.infer<typeof userStatusSchema>;
