import { hasUnusualValues } from '@miam/shared';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { MealEntryForm, type MealEntryValues } from '@/components/MealEntryForm';
import { Notice } from '@/components/Notice';
import { PageHeader } from '@/components/PageHeader';
import { useApiData } from '@/hooks/useApiData';
import { apiFetch } from '@/lib/apiFetch';
import type { Food } from '@/lib/apiTypes';
import { foodSourceLabel } from '@/lib/foodSourceLabel';
import { formatLongDate, formatNumber, todayIsoDate } from '@/lib/format';
import { formatGrams } from '@/lib/formatGrams';
import { mealContextSearch, mealForHour, readMealContext } from '@/lib/mealContext';
import { toMealLabels } from '@/lib/mealLabels';
import { cn } from '@/lib/utils';

// Fiche d'un aliment : valeurs pour 100 g, ajout à un repas et source
export function FoodPage() {
  const { id = '' } = useParams();
  const { data, error } = useApiData<{ food: Food }>(`/foods/${encodeURIComponent(id)}`);
  const state = useLocation().state as { created?: boolean; query?: string } | null;
  const navigate = useNavigate();
  const context = readMealContext(useSearchParams()[0]);
  const food = data?.food;

  async function addToMeal(values: MealEntryValues) {
    await apiFetch('/food-log', {
      method: 'POST',
      body: { ...values, foodId: id, date: context.date },
    });
    await navigate(`/${mealContextSearch({ meal: null, date: context.date })}`);
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={food?.name ?? 'Aliment'}
        backTo={`/aliments${mealContextSearch(context, state?.query)}`}
      />

      {error && <Notice variant="warning">{error}</Notice>}
      {!food && !error && <p className="text-muted-foreground">Chargement...</p>}

      {food && (
        <>
          {state?.created && (
            <Notice variant="success">Ton aliment est créé. Tout le monde peut l'utiliser.</Notice>
          )}
          {food.brand && <p className="text-muted-foreground">{food.brand}</p>}

          <section className="flex flex-col items-center gap-1 rounded-[20px] bg-secondary p-6 text-center">
            <span className="text-5xl font-semibold tracking-tight">{formatNumber(food.kcal)}</span>
            <span className="text-sm text-muted-foreground">kcal pour 100 g</span>
            {food.servingLabel && food.servingG && food.servingG !== 100 && (
              <span className="mt-2 text-sm text-secondary-foreground">
                {food.servingLabel} · {formatNumber((food.kcal * food.servingG) / 100)} kcal
              </span>
            )}
          </section>

          {context.date !== todayIsoDate() && (
            <p className="text-sm text-muted-foreground">
              Ajout pour : {formatLongDate(context.date)}
            </p>
          )}
          <MealEntryForm
            macrosPer100g={food}
            serving={
              food.servingLabel && food.servingG
                ? { label: food.servingLabel, grams: food.servingG }
                : null
            }
            initialMeal={context.meal ?? mealForHour(new Date().getHours())}
            initialQuantityG={food.servingG ?? 100}
            submitLabel={(meal) => `Ajouter ${toMealLabels[meal]}`}
            onSubmit={addToMeal}
          />

          {hasUnusualValues(food) && (
            <Notice variant="info">
              Les calories et les macros ne collent pas tout à fait. Vérifie sur l'emballage si tu
              l'as sous la main.
            </Notice>
          )}

          <dl className="flex flex-col gap-3 rounded-[20px] bg-card p-5 text-sm">
            <Row label="Protéines" value={food.proteinG} main />
            <Row label="Glucides" value={food.carbsG} main />
            <Row label="dont sucres" value={food.sugarsG} />
            <Row label="Lipides" value={food.fatG} main />
            <Row label="dont acides gras saturés" value={food.saturatedFatG} />
            <Row label="Fibres" value={food.fiberG} main />
            <Row label="Sel" value={food.saltG} main />
          </dl>

          <p className="text-xs text-muted-foreground">
            {food.source === 'open_food_facts' ? (
              <>
                Source :{' '}
                <a
                  href={`https://world.openfoodfacts.org/product/${food.barcode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  Open Food Facts
                </a>
                , données sous licence{' '}
                <a
                  href="https://opendatacommons.org/licenses/odbl/1-0/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  ODbL
                </a>
                .
              </>
            ) : (
              <>Source : {foodSourceLabel(food)}.</>
            )}
          </p>
        </>
      )}
    </div>
  );
}

function Row({ label, value, main }: { label: string; value: number | null; main?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className={main ? 'font-semibold' : 'pl-3 text-muted-foreground'}>{label}</dt>
      <dd
        className={cn(
          'whitespace-nowrap',
          value === null ? 'text-muted-foreground' : 'font-semibold',
        )}
      >
        {formatGrams(value)}
      </dd>
    </div>
  );
}
