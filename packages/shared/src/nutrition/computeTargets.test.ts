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
  targetWeightKg: null,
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

  it('poids visé atteint ou dépassé : on passe en maintien', () => {
    const lose = { ...base, goalType: 'lose', weeklyRateKg: 0.25, targetWeightKg: 64 } as const;
    for (const weightKg of [64, 63.5]) {
      const targets = computeTargets({ ...lose, weightKg });
      expect(targets.targetCalories).toBe(Math.round(targets.tdee / 10) * 10);
      expect(targets.weeklyRateKg).toBe(0);
      expect(targets.notes[0]).toContain('atteint');
    }
    expect(computeTargets({ ...lose, weightKg: 64.1 }).weeklyRateKg).toBe(0.25);

    const gain = { ...base, goalType: 'gain', weeklyRateKg: 0.25, targetWeightKg: 60 } as const;
    expect(computeTargets({ ...gain, weightKg: 60 }).weeklyRateKg).toBe(0);
    expect(computeTargets({ ...gain, weightKg: 59 }).weeklyRateKg).toBe(0.25);
  });

  it('poids sous la zone de santé : ce message passe avant celui du poids visé', () => {
    const targets = computeTargets({
      ...base,
      goalType: 'lose',
      weightKg: 48,
      targetWeightKg: 52,
    });
    expect(targets.weeklyRateKg).toBe(0);
    expect(targets.notes).toHaveLength(1);
    expect(targets.notes[0]).toContain('sous la zone de santé');
  });

  it('16-17 ans : maintien seulement, avec la formule de Henry', () => {
    const girl = computeTargets({
      ...base,
      birthDate: '2010-06-15',
      weightKg: 55,
      activityLevel: 'sedentary',
      goalType: 'lose',
      weeklyRateKg: 0.5,
      targetWeightKg: 50,
    });
    // 9,4 × 55 + 249 × 1,65 + 462 = 1390 ; × 1,4 × 1,01 = 1965
    expect(girl.bmr).toBe(1390);
    expect(girl.tdee).toBe(1965);
    expect(girl.targetCalories).toBe(1970);
    expect(girl.proteinG).toBe(74);
    expect(girl.weeklyRateKg).toBe(0);
    expect(girl.notes).toHaveLength(1);
    expect(girl.notes[0]).toContain('Avant 18 ans');

    const boy = computeTargets({
      ...base,
      sex: 'male',
      birthDate: '2009-06-15',
      heightCm: 175,
      weightKg: 65,
      goalType: 'gain',
      weeklyRateKg: 0.5,
    });
    // 15,6 × 65 + 266 × 1,75 + 299 = 1778,5 ; × 1,55 × 1,01 = 2784
    expect(boy.tdee).toBe(2784);
    expect(boy.targetCalories).toBe(2780);
  });

  it('16-17 ans en surpoids : toujours pas de déficit', () => {
    const targets = computeTargets({
      ...base,
      birthDate: '2010-06-15',
      weightKg: 95,
      goalType: 'lose',
      weeklyRateKg: 0.5,
    });
    expect(targets.weeklyRateKg).toBe(0);
    expect(targets.proteinG).toBeGreaterThanOrEqual(Math.round(95 * 0.87));
  });

  it('les objectifs adultes commencent le jour des 18 ans', () => {
    const lose = { ...base, goalType: 'lose', weeklyRateKg: 0.25 } as const;
    expect(computeTargets({ ...lose, birthDate: '2009-01-02' }).weeklyRateKg).toBe(0);
    expect(computeTargets({ ...lose, birthDate: '2009-01-01' }).weeklyRateKg).toBe(0.25);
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
