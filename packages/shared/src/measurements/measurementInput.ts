import { z } from 'zod';
import { optionalAmount } from '../foods/amountSchemas.js';

// Les 5 mensurations, dans l'ordre d'affichage
export const measures = ['waistCm', 'hipsCm', 'chestCm', 'armCm', 'thighCm'] as const;

export type Measure = (typeof measures)[number];

const measureCm = optionalAmount(10, 250, 'Entre 10 et 250 cm');

// Mensurations d'un jour (la date est dans l'URL : PUT /api/measurements/:date)
export const measurementInputSchema = z
  .object({
    waistCm: measureCm,
    hipsCm: measureCm,
    chestCm: measureCm,
    armCm: measureCm,
    thighCm: measureCm,
  })
  .refine((input) => measures.some((measure) => input[measure] !== null), {
    error: 'Remplis au moins une mesure',
  });

export type MeasurementInput = z.infer<typeof measurementInputSchema>;
