import { describe, expect, it } from 'vitest';
import { computeAge } from './computeAge.js';
import { computeTargets, type TargetsInput } from './computeTargets.js';

const today = '2027-01-01';
// Une femme de 30 ans, 1,65 m, activité modérée
const base: TargetsInput = {
  sex: 'female',
  birthDate: '1996-06-15',
  heightCm: 165,
  activityLevel: 'moderate',
  goalType: 'maintain',
  weeklyRateKg: null,
  weightKg: 70,
  today,
};

describe('computeAge', () => {
  it('compte les années révolues, anniversaire compris', () => {
    expect(computeAge('1996-06-15', '2027-01-01')).toBe(30);
    expect(computeAge('1996-06-15', '2026-06-14')).toBe(29);
    expect(computeAge('1996-06-15', '2026-06-15')).toBe(30);
  });
});

describe('computeTargets', () => {
  it('calcule le métabolisme de base (Mifflin-St Jeor) et la dépense', () => {
    const targets = computeTargets(base);
    // 10 × 70 + 6,25 × 165 − 5 × 30 − 161 = 1420,25 ; × 1,55 = 2201
    expect(targets.bmr).toBe(1420);
    expect(targets.tdee).toBe(2201);
    expect(targets.targetCalories).toBe(2200);
    expect(targets.weeklyRateKg).toBe(0);
  });

  it('IMC > 25 : perte de 0,5 kg/sem demandée, déficit plafonné à 20 %', () => {
    const targets = computeTargets({ ...base, goalType: 'lose', weeklyRateKg: 0.5 });
    expect(targets.bmi).toBe(25.7);
    // 550 kcal voulues, plafonnées à 20 % de 2201 = 440
    expect(targets.targetCalories).toBe(1760);
    expect(targets.weeklyRateKg).toBe(0.4);
    expect(targets.notes).toHaveLength(1);
  });

  it('répartit les macros : 1,6 g/kg de protéines, 30 % de lipides, le reste en glucides', () => {
    const targets = computeTargets({ ...base, goalType: 'lose', weeklyRateKg: 0.5 });
    expect(targets.proteinG).toBe(112);
    expect(targets.fatG).toBe(59);
    expect(targets.carbsG).toBe(195);
  });

  it('IMC entre 18,5 et 25 : perte limitée à 0,25 kg/sem, message neutre', () => {
    const targets = computeTargets({ ...base, weightKg: 60, goalType: 'lose', weeklyRateKg: 0.5 });
    expect(targets.weeklyRateKg).toBe(0.25);
    expect(targets.targetCalories).toBe(1770);
    expect(targets.notes[0]).toContain('zone de santé');
  });

  it('IMC < 18,5 : perte refusée, on vise le maintien', () => {
    const targets = computeTargets({ ...base, weightKg: 48, goalType: 'lose', weeklyRateKg: 0.25 });
    expect(targets.targetCalories).toBe(Math.round(targets.tdee / 10) * 10);
    expect(targets.weeklyRateKg).toBe(0);
    expect(targets.notes[0]).toContain('sous la zone de santé');
  });

  it('jamais sous 1200 kcal pour une femme', () => {
    const targets = computeTargets({
      ...base,
      birthDate: '1966-06-15',
      heightCm: 150,
      weightKg: 56,
      activityLevel: 'sedentary',
      goalType: 'lose',
      weeklyRateKg: 0.5,
    });
    expect(targets.targetCalories).toBeGreaterThanOrEqual(1200);
  });

  it('jamais sous 1500 kcal pour un homme', () => {
    const targets = computeTargets({
      ...base,
      sex: 'male',
      birthDate: '1950-01-01',
      heightCm: 160,
      weightKg: 70,
      activityLevel: 'sedentary',
      goalType: 'lose',
      weeklyRateKg: 0.5,
    });
    expect(targets.targetCalories).toBeGreaterThanOrEqual(1500);
  });

  it('prise de poids : surplus plafonné à 15 % de la dépense', () => {
    const targets = computeTargets({
      ...base,
      sex: 'male',
      birthDate: '1991-06-15',
      heightCm: 180,
      weightKg: 80,
      goalType: 'gain',
      weeklyRateKg: 0.5,
    });
    // 1755 × 1,55 = 2720 ; surplus plafonné à 408 au lieu de 550
    expect(targets.tdee).toBe(2720);
    expect(targets.targetCalories).toBe(3130);
    expect(targets.notes).toHaveLength(1);
  });
});
