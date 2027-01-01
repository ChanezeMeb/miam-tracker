import { z } from 'zod';

// Une pesée (la date est dans l'URL : PUT /api/weights/:date)
export const weightEntryInputSchema = z.object({
  weightKg: z.coerce
    .number({ error: 'Poids invalide' })
    .min(20, 'Poids invalide')
    .max(350, 'Poids invalide'),
  bodyFatPct: z.coerce
    .number({ error: 'Entre 2 et 70 %' })
    .min(2, 'Entre 2 et 70 %')
    .max(70, 'Entre 2 et 70 %')
    .nullable(),
  note: z.string().trim().max(200, '200 caractères maximum').nullable(),
});

export type WeightEntryInput = z.infer<typeof weightEntryInputSchema>;

export const weightDateSchema = z.iso.date({ error: 'Date invalide' });
