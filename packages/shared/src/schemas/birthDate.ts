import { z } from 'zod';
import { computeAge } from '../nutrition/computeAge.js';

const MIN_AGE = 16;
const MAX_AGE = 120;

// Date de naissance : 16 ans minimum. Entre 16 et 18 ans, seul le maintien est proposé
// (voir isMinor et computeTargets). Le jour courant est passé en paramètre pour que le
// front et l'API jugent la même date, et pour que la règle soit testable à date fixe.
export function birthDateSchema(today: string) {
  const age = (birthDate: string) => computeAge(birthDate, today);

  return z.iso
    .date({ error: 'Date invalide', abort: true })
    .refine((date) => age(date) >= 0 && age(date) <= MAX_AGE, {
      error: 'Date invalide',
      abort: true,
    })
    .refine((date) => age(date) >= MIN_AGE, {
      error: 'Le calcul des besoins est réservé aux personnes de 16 ans et plus',
    });
}
