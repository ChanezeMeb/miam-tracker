import { meals, scaleMacros, type Macros, type Meal } from '@miam/shared';
import { type FormEvent, useState } from 'react';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ApiError } from '@/lib/apiFetch';
import { formatNumber } from '@/lib/format';
import { formatGrams } from '@/lib/formatGrams';
import { mealLabels } from '@/lib/mealLabels';
import { normalizeNumber } from '@/lib/normalizeNumber';

export type MealEntryValues = { meal: Meal; quantityG: string | null };

type MealEntryFormProps = {
  macrosPer100g: Macros;
  serving?: { label: string; grams: number } | null;
  initialMeal: Meal;
  initialQuantityG: number;
  submitLabel: (meal: Meal) => string;
  onSubmit: (values: MealEntryValues) => Promise<void>;
};

// Quantité et repas, avec les calories calculées en direct (ajout et modification)
export function MealEntryForm({
  macrosPer100g,
  serving,
  initialMeal,
  initialQuantityG,
  submitLabel,
  onSubmit,
}: MealEntryFormProps) {
  const [meal, setMeal] = useState(initialMeal);
  const [quantity, setQuantity] = useState(String(initialQuantityG).replace('.', ','));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const quantityG = Number(normalizeNumber(quantity) ?? Number.NaN);
  const preview = quantityG > 0 ? scaleMacros(macrosPer100g, quantityG / 100) : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      await onSubmit({ meal, quantityG: normalizeNumber(quantity) });
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fields);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-[20px] bg-card p-5"
    >
      <div className="grid grid-cols-2 items-start gap-3">
        <FormField
          id="quantityG"
          label="Quantité (g)"
          inputMode="decimal"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          error={fieldErrors.quantityG}
        />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="meal">Repas</Label>
          <select
            id="meal"
            value={meal}
            onChange={(event) => setMeal(event.target.value as Meal)}
            className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
          >
            {meals.map((value) => (
              <option key={value} value={value}>
                {mealLabels[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {serving && (
        <Button
          type="button"
          variant="outline"
          className="h-auto min-h-10 self-start rounded-full py-2 text-left whitespace-normal"
          onClick={() => setQuantity(String(serving.grams).replace('.', ','))}
        >
          {serving.label} · {formatGrams(serving.grams)}
        </Button>
      )}

      <dl className="grid grid-cols-2 gap-2 text-center min-[360px]:grid-cols-4">
        <Tile label="kcal" value={preview ? formatNumber(preview.kcal) : '–'} />
        <Tile label="protéines" value={tileGrams(preview?.proteinG)} />
        <Tile label="glucides" value={tileGrams(preview?.carbsG)} />
        <Tile label="lipides" value={tileGrams(preview?.fatG)} />
      </dl>

      {error && Object.keys(fieldErrors).length === 0 && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={saving} className="h-11 rounded-full">
        {saving ? 'Enregistrement...' : submitLabel(meal)}
      </Button>
    </form>
  );
}

// « – » : quantité vide, ou valeur non renseignée par la source
function tileGrams(value: number | null | undefined): string {
  return value === null || value === undefined ? '–' : formatGrams(value);
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse rounded-xl bg-background px-1 py-2">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-[15px] font-semibold whitespace-nowrap">{value}</dd>
    </div>
  );
}
