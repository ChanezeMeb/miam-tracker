import { sumMacros, type Meal } from '@miam/shared';
import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import type { FoodLogEntry } from '@/lib/apiTypes';
import { formatNumber } from '@/lib/format';
import { formatGrams } from '@/lib/formatGrams';
import { mealContextSearch } from '@/lib/mealContext';
import { mealLabels, toMealLabels } from '@/lib/mealLabels';

type MealCardProps = { meal: Meal; date: string; entries: FoodLogEntry[] };

// Un repas du jour : ses aliments (à toucher pour modifier) et un bouton d'ajout
export function MealCard({ meal, date, entries }: MealCardProps) {
  return (
    <section className="rounded-2xl bg-card">
      <div className="flex items-center gap-3 px-4 py-3">
        <h3 className="flex-1 font-semibold">{mealLabels[meal]}</h3>
        {entries.length > 0 && (
          <span className="text-sm font-semibold whitespace-nowrap">
            {formatNumber(sumMacros(entries).kcal)} kcal
          </span>
        )}
        <Link
          to={`/aliments${mealContextSearch({ meal, date })}`}
          aria-label={`Ajouter ${toMealLabels[meal]}`}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
        >
          <Plus className="size-5" aria-hidden />
        </Link>
      </div>
      {entries.length > 0 && (
        <ul className="divide-y divide-accent border-t border-accent">
          {entries.map((entry) => (
            <li key={entry.id}>
              <Link
                to={`/repas/${entry.id}`}
                className="flex min-h-11 items-center gap-3 px-4 py-2 text-sm text-foreground no-underline"
              >
                <span className="min-w-0 flex-1 break-words">{entry.foodName}</span>
                <span className="whitespace-nowrap text-muted-foreground">
                  {formatGrams(entry.quantityG)} · {formatNumber(entry.kcal)} kcal
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
