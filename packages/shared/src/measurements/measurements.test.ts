import { describe, expect, it } from 'vitest';
import { measurementInputSchema } from './measurementInput.js';
import { measureTrend } from './measureTrend.js';

const empty = { waistCm: null, hipsCm: null, chestCm: null, armCm: null, thighCm: null };

describe('measurementInputSchema', () => {
  it('accepte une seule mesure, avec une virgule, et garde les autres à null', () => {
    expect(measurementInputSchema.parse({ waistCm: '72,5', hipsCm: '' })).toEqual({
      ...empty,
      waistCm: 72.5,
    });
  });

  it('refuse une saisie vide ou une valeur impossible', () => {
    expect(measurementInputSchema.safeParse(empty).success).toBe(false);
    expect(measurementInputSchema.safeParse({ waistCm: 0 }).success).toBe(false);
    expect(measurementInputSchema.safeParse({ waistCm: 'abc' }).success).toBe(false);
  });
});

describe('measureTrend', () => {
  it('compare à la dernière fois où cette mesure a été prise', () => {
    const entries = [
      { ...empty, date: '2026-12-01', waistCm: 74 },
      { ...empty, date: '2026-12-10', hipsCm: 98 },
      { ...empty, date: '2026-12-20', waistCm: 73 },
    ];
    expect(measureTrend(entries, 'waistCm')).toEqual({
      valueCm: 73,
      date: '2026-12-20',
      previous: { valueCm: 74, date: '2026-12-01' },
    });
    expect(measureTrend(entries, 'hipsCm')?.previous).toBeNull();
    expect(measureTrend(entries, 'armCm')).toBeNull();
  });
});
