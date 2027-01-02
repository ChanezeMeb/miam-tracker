import { describe, expect, it } from 'vitest';
import { profileInputSchema } from './profileInput.js';

const today = '2027-01-02';

const base = {
  birthDate: '1996-06-15',
  sex: 'female',
  heightCm: 165,
  activityLevel: 'moderate',
  goalType: 'lose',
  weeklyRateKg: 0.5,
  targetWeightKg: 64,
  addExerciseCalories: false,
};

const maintain = { goalType: 'maintain', weeklyRateKg: null, targetWeightKg: null };

function parse(input: Record<string, unknown>) {
  return profileInputSchema(today).safeParse({ ...base, ...input });
}

function errors(input: Record<string, unknown>): string {
  const result = parse(input);
  return result.success ? '' : result.error.issues.map((issue) => issue.message).join(' | ');
}

describe('profileInputSchema', () => {
  it('arrondit le poids cible au dixième', () => {
    const result = parse({ targetWeightKg: 64.25 });
    expect(result.success && result.data.targetWeightKg).toBe(64.3);
    expect(parse({ targetWeightKg: null, goalType: 'maintain', weeklyRateKg: null }).success).toBe(
      true,
    );
  });

  it('refuse avant 16 ans', () => {
    expect(errors({ birthDate: '2011-01-03' })).toContain('16 ans');
    expect(parse({ birthDate: '2011-01-02', ...maintain }).success).toBe(true);
  });

  it("n'accepte un objectif de poids qu'à partir du jour des 18 ans", () => {
    expect(errors({ birthDate: '2009-01-03' })).toContain('18 ans');
    expect(parse({ birthDate: '2009-01-03', ...maintain }).success).toBe(true);
    expect(parse({ birthDate: '2009-01-02' }).success).toBe(true);
  });

  it('refuse une date de naissance impossible', () => {
    expect(errors({ birthDate: '2090-01-01' })).toBe('Date invalide');
    expect(errors({ birthDate: '1800-01-01' })).toBe('Date invalide');
    expect(errors({ birthDate: 'hier' })).toBe('Date invalide');
  });
});
