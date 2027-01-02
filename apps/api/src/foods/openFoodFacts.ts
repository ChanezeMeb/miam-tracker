import { env } from '../config/env.js';
import { createRateLimit } from './createRateLimit.js';
import { FoodApiError } from './FoodApiError.js';
import { parseProduct, type Product } from './parseProduct.js';

// Limites imposées par Open Food Facts : 10 recherches et 15 fiches par minute.
// Les dépasser peut faire bloquer l'appli : on s'arrête avant.
const trySearch = createRateLimit(9);
const tryRead = createRateLimit(14);

const TIMEOUT_MS = 8000;
const PAGE_SIZE = 20;
const FIELDS = 'code,product_name,product_name_fr,brands,serving_size,serving_quantity,nutriments';

async function getJson(url: URL): Promise<{ status: number; body: unknown }> {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': env.foodApiUserAgent },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // Une fiche inconnue répond 404 avec du JSON ; les autres erreurs sont des pannes
    if (!response.ok && response.status !== 404) throw new Error(`HTTP ${response.status}`);
    return { status: response.status, body: await response.json() };
  } catch {
    throw new FoodApiError('Open Food Facts ne répond pas. Réessaie dans un moment.', 503);
  }
}

function assertAllowed(allowed: boolean): void {
  if (!allowed) {
    // La limite est commune à toute l'appli : ne pas laisser croire que la personne en fait trop
    throw new FoodApiError(
      'L’appli interroge beaucoup Open Food Facts en ce moment. Réessaie dans une minute.',
      429,
    );
  }
}

// Cherche des produits de marque par leur nom
export async function searchProducts(query: string): Promise<Product[]> {
  // Leur recherche comprend des commandes (« brands:x », « AND », « * ») : on ne garde que les mots
  const words = query
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .toLowerCase()
    .trim();
  if (!words) return [];

  assertAllowed(trySearch());
  const url = new URL('https://search.openfoodfacts.org/search');
  url.search = new URLSearchParams({
    q: words,
    langs: 'fr',
    page_size: String(PAGE_SIZE),
    fields: FIELDS,
  }).toString();

  const { body } = await getJson(url);
  const hits = (body as { hits?: unknown }).hits;
  if (!Array.isArray(hits)) {
    throw new FoodApiError('Open Food Facts ne répond pas. Réessaie dans un moment.', 503);
  }
  return hits.map(parseProduct).filter((product) => product !== null);
}

// Lit la fiche d'un produit par son code-barres
export async function readProduct(barcode: string): Promise<Product> {
  assertAllowed(tryRead());
  const url = new URL(`https://world.openfoodfacts.org/api/v2/product/${barcode}`);
  url.searchParams.set('fields', FIELDS);

  const { body } = await getJson(url);
  const raw = (body as { product?: unknown }).product;
  if (!raw) throw new FoodApiError('Produit introuvable dans Open Food Facts.', 404);

  const product = parseProduct(raw);
  if (!product) {
    throw new FoodApiError(
      'Ce produit n’a pas de calories renseignées. Tu peux créer l’aliment avec son étiquette.',
      422,
    );
  }
  return product;
}
