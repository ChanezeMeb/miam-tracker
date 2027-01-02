import type { Sex } from './computeBmr.js';

type TeenBmrInput = {
  sex: Sex;
  weightKg: number;
  heightCm: number;
};

// Métabolisme de base des 10-18 ans (kcal/jour) : équations de Henry avec poids et taille,
// retenues par l'EFSA. Mifflin-St Jeor n'est prévue que pour les adultes.
// Source : Henry 2005, tableau 15, https://doi.org/10.1079/PHN2005801
export function computeTeenBmr({ sex, weightKg, heightCm }: TeenBmrInput): number {
  const heightM = heightCm / 100;
  return sex === 'male'
    ? 15.6 * weightKg + 266 * heightM + 299
    : 9.4 * weightKg + 249 * heightM + 462;
}
