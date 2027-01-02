import { type FormEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { FormField } from '@/components/FormField';
import { Notice } from '@/components/Notice';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { ApiError, apiFetch } from '@/lib/apiFetch';
import type { Food } from '@/lib/apiTypes';
import { mealContextSearch, readMealContext } from '@/lib/mealContext';

const mainFields = [
  { name: 'proteinG', label: 'Protéines (g)' },
  { name: 'carbsG', label: 'Glucides (g)' },
  { name: 'fatG', label: 'Lipides (g)' },
];

const detailFields = [
  { name: 'sugarsG', label: 'Dont sucres (g)' },
  { name: 'saturatedFatG', label: 'Dont saturés (g)' },
  { name: 'fiberG', label: 'Fibres (g)' },
  { name: 'saltG', label: 'Sel (g)' },
];

// Création d'un aliment : seuls le nom et les calories sont obligatoires
export function CreateFoodPage() {
  const navigate = useNavigate();
  const contextSearch = mealContextSearch(readMealContext(useSearchParams()[0]));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Les textes partent tels quels : l'API lit les virgules et garde les champs vides « non renseignés »
    const body = Object.fromEntries(new FormData(event.currentTarget));

    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      const { food } = await apiFetch<{ food: Food }>('/foods', { method: 'POST', body });
      await navigate(`/aliments/${food.id}${contextSearch}`, {
        replace: true,
        state: { created: true },
      });
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fields);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.');
    } finally {
      setSaving(false);
    }
  }

  const numberField = ({ name, label }: { name: string; label: string }) => (
    <FormField
      key={name}
      id={name}
      name={name}
      label={label}
      inputMode="decimal"
      error={fieldErrors[name]}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Créer un aliment" backTo={`/aliments${contextSearch}`} />
      <Notice variant="info">
        Ton aliment sera visible par tout le monde, sans ton nom. Recopie les valeurs pour 100 g de
        l'étiquette.
      </Notice>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 rounded-[20px] bg-card p-5"
      >
        <FormField
          id="name"
          name="name"
          label="Nom"
          placeholder="Crumble aux pommes"
          maxLength={120}
          error={fieldErrors.name}
        />
        <FormField
          id="brand"
          name="brand"
          label="Marque (facultatif)"
          maxLength={80}
          error={fieldErrors.brand}
        />

        <h2 className="font-semibold">Pour 100 g</h2>
        <FormField
          id="kcal"
          name="kcal"
          label="Calories (kcal)"
          inputMode="decimal"
          error={fieldErrors.kcal}
        />
        <div className="grid grid-cols-2 items-start gap-3">{mainFields.map(numberField)}</div>

        <h2 className="font-semibold">Détails (facultatif)</h2>
        <div className="grid grid-cols-2 items-start gap-3">{detailFields.map(numberField)}</div>

        <h2 className="font-semibold">Portion type (facultatif)</h2>
        <div className="grid grid-cols-2 items-start gap-3">
          <FormField
            id="servingLabel"
            name="servingLabel"
            label="Nom"
            placeholder="1 part"
            maxLength={40}
            error={fieldErrors.servingLabel}
          />
          <FormField
            id="servingG"
            name="servingG"
            label="Poids (g)"
            placeholder="120"
            inputMode="decimal"
            error={fieldErrors.servingG}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {Object.keys(fieldErrors).length > 0 ? 'Vérifie les champs signalés ci-dessus.' : error}
          </p>
        )}
        <Button type="submit" disabled={saving} className="h-11 rounded-full">
          {saving ? 'Enregistrement...' : 'Créer cet aliment'}
        </Button>
      </form>
    </div>
  );
}
