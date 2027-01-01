import { z } from 'zod';
import { computeAge } from '../nutrition/computeAge.js';

const MIN_AGE = 16;
const MAX_AGE = 120;

function ageToday(birthDate: string): number {
  return computeAge(birthDate, new Date().toISOString().slice(0, 10));
}

// Date de naissance : 16 ans minimum. Entre 16 et 18 ans, seul le maintien est proposé
// (voir isMinor et computeTargets)
export const birthDateSchema = z.iso
  .date({ error: 'Date invalide', abort: true })
  .refine((date) => ageToday(date) >= 0 && ageToday(date) <= MAX_AGE, {
    error: 'Date invalide',
    abort: true,
  })
  .refine((date) => ageToday(date) >= MIN_AGE, {
    error: 'Le calcul des besoins est réservé aux personnes de 16 ans et plus',
  });
