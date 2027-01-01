export type Sex = 'female' | 'male';

type BmrInput = {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
};

// Métabolisme de base, formule de Mifflin-St Jeor (kcal/jour)
export function computeBmr({ sex, weightKg, heightCm, age }: BmrInput): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}
