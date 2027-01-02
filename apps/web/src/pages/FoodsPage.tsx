import { barcodeSchema, MIN_SEARCH_LENGTH } from '@miam/shared';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { FoodRow } from '@/components/FoodRow';
import { Notice } from '@/components/Notice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApiData } from '@/hooks/useApiData';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { apiFetch } from '@/lib/apiFetch';
import type { Food, Product } from '@/lib/apiTypes';
import { foodSourceLabel } from '@/lib/foodSourceLabel';
import { mealContextSearch, readMealContext, type MealContext } from '@/lib/mealContext';
import { toMealLabels } from '@/lib/mealLabels';

// Recherche d'un aliment : d'abord dans notre base, puis chez Open Food Facts à la demande
export function FoodsPage() {
  // La recherche est gardée dans l'adresse : on la retrouve en revenant d'une fiche
  const [params, setParams] = useSearchParams();
  const context = readMealContext(params);
  const text = params.get('q') ?? '';
  const query = useDebouncedValue(text.trim(), 250);
  const canSearch = query.length >= MIN_SEARCH_LENGTH;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="pt-2 text-[26px] font-semibold tracking-tight">
        {context.meal ? `Ajouter ${toMealLabels[context.meal]}` : 'Aliments'}
      </h1>

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          aria-label="Rechercher un aliment ou un code-barres"
          placeholder="Pomme, yaourt, code-barres..."
          value={text}
          maxLength={80}
          onChange={(event) =>
            setParams(mealContextSearch(context, event.target.value), { replace: true })
          }
          className="h-12 rounded-[14px] bg-card pl-11"
        />
      </div>

      {canSearch ? (
        // key : repart de zéro à chaque nouvelle recherche
        <Results key={query} query={query} context={context} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Cherche un aliment pour voir ses calories et ses macros.
        </p>
      )}

      <Button asChild variant="outline" className="h-11 rounded-full">
        <Link to={`/aliments/nouveau${mealContextSearch(context)}`}>Créer un aliment</Link>
      </Button>
    </div>
  );
}

function Results({ query, context }: { query: string; context: MealContext }) {
  const navigate = useNavigate();
  const foodPath = (id: string) => `/aliments/${id}${mealContextSearch(context)}`;
  const { data, error } = useApiData<{ foods: Food[] }>(`/foods?q=${encodeURIComponent(query)}`);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const isBarcode = barcodeSchema.safeParse(query).success;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProductError(null);
    try {
      await action();
    } catch (err) {
      setProductError(err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.');
    } finally {
      setBusy(false);
    }
  }

  const findProducts = () =>
    run(async () => {
      const result = await apiFetch<{ products: Product[] }>(
        `/foods/products?q=${encodeURIComponent(query)}`,
      );
      setProducts(result.products);
    });

  const chooseProduct = (barcode: string) =>
    run(async () => {
      const { food } = await apiFetch<{ food: Food }>('/foods/products', {
        method: 'POST',
        body: { barcode },
      });
      await navigate(foodPath(food.id), { state: { query } });
    });

  // Un produit déjà dans notre base s'affiche une seule fois
  const known = new Set(data?.foods.map((food) => food.barcode));
  const newProducts = products?.filter((product) => !known.has(product.barcode));

  return (
    <>
      {error && <Notice variant="warning">{error}</Notice>}
      {!data && !error && <p className="text-muted-foreground">Recherche...</p>}

      {data && data.foods.length > 0 && (
        <ul
          aria-label="Aliments trouvés"
          className="divide-y divide-accent overflow-hidden rounded-[18px] bg-card"
        >
          {data.foods.map((food) => (
            <li key={food.id}>
              <Link to={foodPath(food.id)} state={{ query }} className="block no-underline">
                <FoodRow
                  name={food.name}
                  brand={food.brand}
                  source={foodSourceLabel(food)}
                  kcal={food.kcal}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data?.foods.length === 0 && !isBarcode && (
        <p className="text-sm text-muted-foreground">
          Pas encore dans notre liste. Cherche dans les produits de marque, ou crée l'aliment.
        </p>
      )}

      {newProducts && newProducts.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">Produits de marque</h2>
          <ul className="divide-y divide-accent overflow-hidden rounded-[18px] bg-card">
            {newProducts.map((product) => (
              <li key={product.barcode}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => chooseProduct(product.barcode)}
                  className="w-full cursor-pointer disabled:opacity-60"
                >
                  <FoodRow
                    name={product.name}
                    brand={product.brand}
                    source="Open Food Facts"
                    kcal={product.kcal}
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {newProducts?.length === 0 && (
        <p className="text-sm text-muted-foreground">Aucun autre produit de marque trouvé.</p>
      )}

      {productError && <Notice variant="warning">{productError}</Notice>}
      {isBarcode ? (
        <Button className="h-11 rounded-full" disabled={busy} onClick={() => chooseProduct(query)}>
          {busy ? 'Recherche...' : 'Chercher ce code-barres'}
        </Button>
      ) : (
        products === null && (
          <Button className="h-11 rounded-full" disabled={busy} onClick={findProducts}>
            {busy ? 'Recherche...' : 'Chercher un produit de marque'}
          </Button>
        )
      )}
    </>
  );
}
