import {
  foodInputSchema,
  foodSearchSchema,
  productChoiceSchema,
  type FoodInput,
  type ProductChoice,
} from '@miam/shared';
import { Router, type Request, type Response } from 'express';
import { prisma } from '../db/prisma.js';
import { FoodApiError } from '../foods/FoodApiError.js';
import { readProduct, searchProducts } from '../foods/openFoodFacts.js';
import { searchFoods } from '../foods/searchFoods.js';
import { serializeFood } from '../foods/serializeFood.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { validateBody } from '../middlewares/validateBody.js';

export const foodsRouter = Router();

foodsRouter.use(requireAuth);

function readQuery(req: Request, res: Response): string | null {
  const result = foodSearchSchema.safeParse(req.query.q);
  if (!result.success) {
    res.status(400).json({ error: result.error.issues[0]?.message ?? 'Recherche invalide' });
    return null;
  }
  return result.data;
}

// Erreur d'Open Food Facts (panne, limite atteinte, produit inconnu) : message clair pour le front
function sendFoodApiError(error: unknown, res: Response): void {
  if (!(error instanceof FoodApiError)) throw error;
  res.status(error.status).json({ error: error.message });
}

// Recherche dans notre base
foodsRouter.get('/', async (req, res) => {
  const query = readQuery(req, res);
  if (query === null) return;
  const foods = await searchFoods(query);
  res.json({ foods: foods.map((food) => serializeFood(food, req.user!.id)) });
});

// Recherche de produits de marque chez Open Food Facts : rien n'est enregistré à cette étape
foodsRouter.get('/products', async (req, res) => {
  const query = readQuery(req, res);
  if (query === null) return;
  try {
    res.json({ products: await searchProducts(query) });
  } catch (error) {
    sendFoodApiError(error, res);
  }
});

// Ajoute un produit de marque à notre base, d'après son code-barres.
// Les valeurs viennent toujours d'Open Food Facts, jamais du navigateur.
foodsRouter.post('/products', validateBody(productChoiceSchema), async (req, res) => {
  const { barcode } = req.body as ProductChoice;
  const userId = req.user!.id;

  try {
    let food = await prisma.food.findUnique({ where: { barcode } });
    if (!food) {
      const product = await readProduct(barcode);
      // Le code renvoyé peut différer (zéros devant), et deux personnes peuvent l'ajouter ensemble
      food = await prisma.food.upsert({
        where: { barcode: product.barcode },
        create: { ...product, source: 'open_food_facts' },
        update: {},
      });
    }
    if (food.status !== 'visible') throw new FoodApiError('Ce produit a été masqué.', 404);
    res.json({ food: serializeFood(food, userId) });
  } catch (error) {
    sendFoodApiError(error, res);
  }
});

// Crée un aliment, visible ensuite par tous
foodsRouter.post('/', validateBody(foodInputSchema), async (req, res) => {
  const input = req.body as FoodInput;
  const userId = req.user!.id;
  const food = await prisma.food.create({
    data: { ...input, source: 'user', createdById: userId },
  });
  res.status(201).json({ food: serializeFood(food, userId) });
});

foodsRouter.get('/:id', async (req, res) => {
  const food = await prisma.food.findFirst({ where: { id: req.params.id, status: 'visible' } });
  if (!food) {
    res.status(404).json({ error: 'Aliment introuvable' });
    return;
  }
  res.json({ food: serializeFood(food, req.user!.id) });
});
