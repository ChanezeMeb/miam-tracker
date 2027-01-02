import { scaleMacros } from '@miam/shared';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { MealEntryForm, type MealEntryValues } from '@/components/MealEntryForm';
import { Notice } from '@/components/Notice';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { useApiData } from '@/hooks/useApiData';
import { apiFetch } from '@/lib/apiFetch';
import type { FoodLogEntry } from '@/lib/apiTypes';
import { formatLongDate } from '@/lib/format';
import { mealContextSearch } from '@/lib/mealContext';

// Modifier ou supprimer un aliment noté dans un repas
export function MealEntryPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const path = `/food-log/${encodeURIComponent(id)}`;
  const { data, error } = useApiData<{ entry: FoodLogEntry }>(path);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const entry = data?.entry;
  const dayPath = entry ? `/${mealContextSearch({ meal: null, date: entry.date })}` : '/';

  async function save(values: MealEntryValues) {
    await apiFetch(path, { method: 'PATCH', body: values });
    await navigate(dayPath);
  }

  async function remove() {
    if (!entry || removing || !window.confirm(`Retirer « ${entry.foodName} » de ce repas ?`)) {
      return;
    }
    setRemoveError(null);
    // Sans ça, un double clic envoie deux suppressions et la seconde répond « introuvable »
    setRemoving(true);
    try {
      await apiFetch(path, { method: 'DELETE' });
    } catch (err) {
      setRemoveError(err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.');
      setRemoving(false);
      return;
    }
    await navigate(dayPath);
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={entry?.foodName ?? 'Aliment noté'} backTo={dayPath} />
      {error && <Notice variant="warning">{error}</Notice>}
      {!entry && !error && <p className="text-muted-foreground">Chargement...</p>}

      {entry && (
        <>
          <p className="text-sm text-muted-foreground">{formatLongDate(entry.date)}</p>
          <MealEntryForm
            macrosPer100g={scaleMacros(entry, 100 / entry.quantityG)}
            initialMeal={entry.meal}
            initialQuantityG={entry.quantityG}
            submitLabel={() => 'Enregistrer'}
            onSubmit={save}
          />
          {removeError && <Notice variant="warning">{removeError}</Notice>}
          <Button
            variant="ghost"
            className="h-11 rounded-full"
            disabled={removing}
            onClick={remove}
          >
            {removing ? 'Suppression...' : 'Retirer de ce repas'}
          </Button>
        </>
      )}
    </div>
  );
}
