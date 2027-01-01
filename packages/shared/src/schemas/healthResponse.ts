import { z } from 'zod';

// Réponse de GET /health : l'API est démarrée
export const healthResponseSchema = z.object({
  status: z.literal('ok'),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
