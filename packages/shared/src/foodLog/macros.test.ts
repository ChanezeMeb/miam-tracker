import { describe, expect, it } from 'vitest';
import { scaleMacros, sumMacros } from './macros.js';

const rice = { kcal: 130, proteinG: 2.7, carbsG: 28, fatG: null };

describe('scaleMacros', () => {
  it('calcule pour la quantité mangée, sans inventer une valeur manquante', () => {
    const portion = scaleMacros(rice, 1.5);
    expect(portion.kcal).toBe(195);
    expect(portion.proteinG).toBeCloseTo(4.05);
    expect(portion.fatG).toBeNull();
  });
});

describe('sumMacros', () => {
  it('additionne, et signale un total incomplet', () => {
    const total = sumMacros([rice, { kcal: 100, proteinG: 10, carbsG: 0, fatG: 5 }]);
    expect(total.kcal).toBe(230);
    expect(total.proteinG).toEqual({ grams: 12.7, isPartial: false });
    expect(total.fatG).toEqual({ grams: 5, isPartial: true });
  });

  it('vaut 0 pour une journée vide', () => {
    expect(sumMacros([])).toMatchObject({ kcal: 0, fatG: { grams: 0, isPartial: false } });
  });
});
