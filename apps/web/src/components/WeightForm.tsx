import { type FormEvent, useState } from 'react';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { ApiError, apiFetch } from '@/lib/apiFetch';
import { todayIsoDate } from '@/lib/format';

type WeightFormProps = {
  onSaved: () => void;
  onCancel?: () => void;
};

// Saisie d'une pesée : une par jour, une nouvelle saisie remplace celle du même jour
export function WeightForm({ onSaved, onCancel }: WeightFormProps) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const number = (name: string) => {
      const value = String(form.get(name) ?? '')
        .replace(',', '.')
        .trim();
      return value === '' ? null : Number(value);
    };

    setSaving(true);
    setError(null);
    try {
      await apiFetch(`/weights/${String(form.get('date'))}`, {
        method: 'PUT',
        body: {
          weightKg: number('weightKg'),
          bodyFatPct: number('bodyFatPct'),
          note: String(form.get('note') ?? '').trim() || null,
        },
      });
      setFieldErrors({});
      onSaved();
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fields);
        setError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-[20px] bg-card p-5">
      <div className="grid grid-cols-2 gap-3">
        <FormField
          id="weightKg"
          name="weightKg"
          label="Poids (kg)"
          inputMode="decimal"
          placeholder="68,4"
          required
          autoFocus
          error={fieldErrors.weightKg}
        />
        <FormField
          id="date"
          name="date"
          label="Date"
          type="date"
          defaultValue={todayIsoDate()}
          max={todayIsoDate()}
          required
        />
      </div>
      <FormField
        id="bodyFatPct"
        name="bodyFatPct"
        label="Masse grasse en % (facultatif)"
        inputMode="decimal"
        error={fieldErrors.bodyFatPct}
      />
      <FormField
        id="note"
        name="note"
        label="Note (facultatif)"
        placeholder="Le matin, à jeun"
        maxLength={200}
        error={fieldErrors.note}
      />
      {error && Object.keys(fieldErrors).length === 0 && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Annuler
          </Button>
        )}
      </div>
    </form>
  );
}
