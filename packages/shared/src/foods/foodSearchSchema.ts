import { z } from 'zod';

export const MIN_SEARCH_LENGTH = 2;

// Texte cherché dans les aliments
export const foodSearchSchema = z
  .string({ error: 'Recherche invalide' })
  .trim()
  .min(MIN_SEARCH_LENGTH, 'Tape au moins 2 lettres')
  .max(80, 'Recherche trop longue');
