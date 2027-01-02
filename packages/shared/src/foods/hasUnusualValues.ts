import type { Nutrition } from './nutritionSchema.js';

// Repère les valeurs qui ne collent pas entre elles (erreur de saisie probable).
// Calories attendues : 4 kcal/g (protéines, glucides), 9 (lipides), 2 (fibres).
// Simple signalement : l'alcool et les édulcorants donnent aussi un écart.
export function hasUnusualValues(food: Nutrition): boolean {
  const { kcal, proteinG, carbsG, fatG } = food;
  if (proteinG === null || carbsG === null || fatG === null) return false;

  const fiberG = food.fiberG ?? 0;
  if (proteinG + carbsG + fatG > 101) return true;

  const expected = 4 * proteinG + 4 * carbsG + 9 * fatG + 2 * fiberG;
  return Math.abs(kcal - expected) > Math.max(40, expected * 0.25);
}
