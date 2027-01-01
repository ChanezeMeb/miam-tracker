import { z } from 'zod';
import { computeAge } from '../nutrition/computeAge.js';

const MIN_AGE = 18;
const MAX_AGE = 120;

function ageToday(birthDate: string): number {
  return computeAge(birthDate, new Date().toISOString().slice(0, 10));
}

// Date de naissance d'une personne majeure : la formule de calcul des besoins
// est prévue pour les adultes, et l'appli ne propose pas d'objectif à un enfant
export const birthDateSchema = z.iso
  .date({ error: 'Date invalide', abort: true })
  .refine((date) => ageToday(date) >= 0 && ageToday(date) <= MAX_AGE, {
    error: 'Date invalide',
    abort: true,
  })
  .refine((date) => ageToday(date) >= MIN_AGE, {
    error: 'Le calcul des besoins est réservé aux adultes (18 ans et plus)',
  });
