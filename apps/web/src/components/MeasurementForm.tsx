import { measures } from '@miam/shared';
import { type FormEvent, useState } from 'react';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { ApiError, apiFetch } from '@/lib/apiFetch';
import type { BodyMeasurement } from '@/lib/apiTypes';
import { todayIsoDate } from '@/lib/format';
import { measureLabels } from '@/lib/measureLabels';
import { normalizeNumber } from '@/lib/normalizeNumber';

type MeasurementFormProps = {
  entries: BodyMeasurement[];
  initialDate: string;
  onSaved: () => void;
  onCancel: () => void;
};

// Saisie des mensurations d'un jour. L'enregistrement remplace tout le jour : on remplit
// donc les champs avec ce qui est déjà noté, pour ne rien effacer sans le vouloir.
export function MeasurementForm({ entries, initialDate, onSaved, onCancel }: MeasurementFormProps) {
  const [date, setDate] = useState(initialDate);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const existing = entries.find((entry) => entry.date === date);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(
      measures.map((measure) => [measure, normalizeNumber(String(form.get(measure) ?? ''))]),
    );

    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      await apiFetch(`/measurements/${date}`, { method: 'PUT', body });
      onSaved();
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fields);
        setError(err.fields.body ?? (Object.keys(err.fields).length > 0 ? null : err.message));
      } else {
        setError('Une erreur est survenue, réessaie.');
      }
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
      <p className="text-sm text-muted-foreground">En cm. Remplis seulement ce que tu veux.</p>
      <FormField
        id="date"
        label="Date"
        type="date"
        value={date}
        max={todayIsoDate()}
        onChange={(event) => setDate(event.target.value)}
        required
      />
      {/* key : charge les valeurs d'un jour déjà noté, sinon garde ce qui est tapé */}
      <div key={existing?.date ?? 'new'} className="grid grid-cols-2 items-start gap-3">
        {measures.map((measure) => (
          <FormField
            key={measure}
            id={measure}
            name={measure}
            label={measureLabels[measure]}
            inputMode="decimal"
            defaultValue={existing?.[measure]?.toString().replace('.', ',') ?? ''}
            error={fieldErrors[measure]}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving || date === ''}>
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
