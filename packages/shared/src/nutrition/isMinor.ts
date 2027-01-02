import { computeAge } from './computeAge.js';

const ADULT_AGE = 18;

// Avant 18 ans, l'appli propose seulement un budget de maintien (pas d'objectif de poids)
export function isMinor(birthDate: string, today: string): boolean {
  return computeAge(birthDate, today) < ADULT_AGE;
}
