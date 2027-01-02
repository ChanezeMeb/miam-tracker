import { describe, expect, it } from 'vitest';
import { foodInputSchema } from './foodInput.js';
import { hasUnusualValues } from './hasUnusualValues.js';

const apple = {
  name: 'Pomme',
  brand: '',
  kcal: '53',
  proteinG: '0,3',
  carbsG: '11,3',
  fatG: '0,2',
  fiberG: '',
  sugarsG: null,
  saturatedFatG: null,
  saltG: null,
  servingLabel: null,
  servingG: null,
};

function errorFields(food: object): string[] {
  const result = foodInputSchema.safeParse(food);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('foodInputSchema', () => {
  it('accepte la virgule, et un champ vide reste « non renseigné »', () => {
    const food = foodInputSchema.parse(apple);
    expect(food).toMatchObject({ kcal: 53, proteinG: 0.3, fiberG: null, brand: null });
  });

  it('accepte un texte absent : « non renseigné », comme un champ vide', () => {
    const { brand: _brand, servingLabel: _label, ...partial } = apple;
    expect(foodInputSchema.parse(partial)).toMatchObject({ brand: null, servingLabel: null });
  });

  it('refuse un aliment sans calories (jamais 0 par défaut)', () => {
    expect(errorFields({ ...apple, kcal: '' })).toEqual(['kcal']);
    expect(errorFields({ ...apple, kcal: null })).toEqual(['kcal']);
    expect(errorFields({ ...apple, kcal: 'abc' })).toEqual(['kcal']);
    expect(errorFields({ ...apple, kcal: '0' })).toEqual([]);

    const message = (kcal: string) =>
      foodInputSchema.safeParse({ ...apple, kcal }).error?.issues[0]?.message;
    expect(message('')).toBe('Indique les calories');
    expect(message('abc')).toBe('Entre 0 et 910 kcal');
  });

  it('refuse les valeurs impossibles', () => {
    expect(errorFields({ ...apple, kcal: 2000 })).toEqual(['kcal']);
    expect(errorFields({ ...apple, fatG: -1 })).toEqual(['fatG']);
    expect(errorFields({ ...apple, proteinG: 60, carbsG: 60 })).toEqual(['proteinG']);
    expect(errorFields({ ...apple, sugarsG: 20 })).toEqual(['sugarsG']);
    expect(errorFields({ ...apple, saturatedFatG: 5 })).toEqual(['saturatedFatG']);
  });

  it('demande le nom et le poids de la portion ensemble', () => {
    expect(errorFields({ ...apple, servingLabel: '1 pomme' })).toEqual(['servingG']);
    expect(errorFields({ ...apple, servingG: 150 })).toEqual(['servingLabel']);
    expect(errorFields({ ...apple, servingLabel: '1 pomme', servingG: 150 })).toEqual([]);
  });
});

describe('hasUnusualValues', () => {
  const nutella = {
    ...{ kcal: 539, proteinG: 6.3, carbsG: 57.5, fatG: 30.9, fiberG: 0 },
    ...{ sugarsG: 56.3, saturatedFatG: 10.6, saltG: 0.107 },
  };

  it('laisse passer un produit cohérent', () => {
    expect(hasUnusualValues(nutella)).toBe(false);
  });

  it('signale des calories qui ne collent pas aux macros', () => {
    expect(hasUnusualValues({ ...nutella, kcal: 54 })).toBe(true);
    expect(hasUnusualValues({ ...nutella, carbsG: 90 })).toBe(true);
  });

  it('ne dit rien quand une macro manque', () => {
    expect(hasUnusualValues({ ...nutella, kcal: 54, fatG: null })).toBe(false);
  });
});
