import { z } from 'zod';

// Règles du pseudo, à l'inscription comme à la modification du compte
export const pseudoSchema = z
  .string('Le pseudo est obligatoire')
  .trim()
  .min(2, 'Le pseudo doit contenir au moins 2 caractères')
  .max(30, 'Le pseudo doit contenir au maximum 30 caractères');
