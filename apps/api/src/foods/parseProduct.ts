import { barcodeSchema, nutritionSchema, type Nutrition } from '@miam/shared';

export type Product = Nutrition & {
  barcode: string;
  name: string;
  brand: string | null;
  servingLabel: string | null;
  servingG: number | null;
};

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
  return typeof value === 'object' && value !== null;
}

function readText(value: unknown, maxLength: number): string | null {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) || null : null;
}

// « Ferrero, Nutella » (fiche produit) ou ['xx:Ferrero'] (recherche) : on garde la première
function readBrand(value: unknown): string | null {
  const first: unknown = Array.isArray(value) ? value[0] : value;
  if (typeof first !== 'string') return null;
  return readText(first.replace(/^[a-z]{2}:/, '').split(',')[0], 80);
}

// Transforme une fiche Open Food Facts en aliment.
// Les fiches sont remplies par des bénévoles : tout peut manquer ou être faux.
// Sans nom ou sans calories valides : null. Une autre valeur impossible devient « non renseignée ».
export function parseProduct(raw: unknown): Product | null {
  if (!isObject(raw) || !isObject(raw.nutriments)) return null;
  const { nutriments } = raw;

  const barcode = barcodeSchema.safeParse(raw.code);
  const name = readText(raw.product_name_fr, 120) ?? readText(raw.product_name, 120);
  const kcal = nutritionSchema.shape.kcal.safeParse(nutriments['energy-kcal_100g']);
  if (!barcode.success || !name || !kcal.success) return null;

  const readGrams = (key: string): number | null => {
    const result = nutritionSchema.shape.proteinG.safeParse(nutriments[`${key}_100g`]);
    return result.success ? result.data : null;
  };

  const servingLabel = readText(raw.serving_size, 40);
  const servingG = Number(raw.serving_quantity);
  const hasServing = servingLabel !== null && servingG >= 1 && servingG <= 2000;

  return {
    barcode: barcode.data,
    name,
    brand: readBrand(raw.brands),
    kcal: kcal.data,
    proteinG: readGrams('proteins'),
    carbsG: readGrams('carbohydrates'),
    fatG: readGrams('fat'),
    fiberG: readGrams('fiber'),
    sugarsG: readGrams('sugars'),
    saturatedFatG: readGrams('saturated-fat'),
    saltG: readGrams('salt'),
    servingLabel: hasServing ? servingLabel : null,
    servingG: hasServing ? servingG : null,
  };
}
