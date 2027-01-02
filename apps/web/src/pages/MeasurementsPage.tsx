import { measures } from '@miam/shared';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { MeasurementForm } from '@/components/MeasurementForm';
import { MeasureTrends } from '@/components/MeasureTrends';
import { Notice } from '@/components/Notice';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { useApiData } from '@/hooks/useApiData';
import { apiFetch } from '@/lib/apiFetch';
import type { BodyMeasurement } from '@/lib/apiTypes';
import { formatLongDate, todayIsoDate } from '@/lib/format';
import { formatCm } from '@/lib/formatCm';
import { measureLabels } from '@/lib/measureLabels';

type Feedback = { variant: 'success' | 'warning'; text: string };

// Mensurations : évolution, saisie et historique
export function MeasurementsPage() {
  const { data, error, reload } = useApiData<{ entries: BodyMeasurement[] }>('/measurements');
  // Jour en cours de saisie ; null = formulaire fermé
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const entries = data?.entries;

  function edit(date: string) {
    setFeedback(null);
    setEditingDate(date);
    window.scrollTo({ top: 0 });
  }

  async function remove(date: string) {
    if (!window.confirm(`Supprimer les mesures du ${formatLongDate(date).toLowerCase()} ?`)) return;
    setEditingDate(null);
    try {
      await apiFetch(`/measurements/${date}`, { method: 'DELETE' });
      setFeedback({ variant: 'success', text: 'Mesures supprimées.' });
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.';
      setFeedback({ variant: 'warning', text });
    }
    reload();
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Mensurations" backTo="/poids" />
      {feedback && <Notice variant={feedback.variant}>{feedback.text}</Notice>}
      {error && <Notice variant="warning">{error}</Notice>}
      {!entries && !error && <p className="text-muted-foreground">Chargement...</p>}

      {entries && editingDate === null && (
        <Button className="h-12 rounded-full" onClick={() => edit(todayIsoDate())}>
          <Plus className="size-4" aria-hidden />
          Ajouter mes mesures
        </Button>
      )}
      {entries && editingDate !== null && (
        <MeasurementForm
          key={editingDate}
          entries={entries}
          initialDate={editingDate}
          onSaved={() => {
            setEditingDate(null);
            setFeedback({ variant: 'success', text: 'Tes mesures sont enregistrées.' });
            reload();
          }}
          onCancel={() => setEditingDate(null)}
        />
      )}

      {entries?.length === 0 && (
        <Notice variant="info">
          Mesure-toi toujours au même endroit, sans serrer le mètre : l'évolution sera plus juste.
        </Notice>
      )}

      {entries && entries.length > 0 && (
        <>
          <MeasureTrends entries={entries} />
          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">Historique</h2>
            <ul className="divide-y divide-accent rounded-2xl bg-card">
              {[...entries].reverse().map((entry) => (
                <li key={entry.date} className="flex items-center gap-1 py-2 pr-2 pl-4">
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-semibold">{formatLongDate(entry.date)}</span>
                    <span className="text-[13px] text-muted-foreground">{summary(entry)}</span>
                  </span>
                  <Button
                    variant="ghost"
                    className="size-11 rounded-full p-0"
                    aria-label={`Modifier les mesures : ${formatLongDate(entry.date)}`}
                    onClick={() => edit(entry.date)}
                  >
                    <Pencil className="size-4 text-muted-foreground" aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    className="size-11 rounded-full p-0"
                    aria-label={`Supprimer les mesures : ${formatLongDate(entry.date)}`}
                    onClick={() => remove(entry.date)}
                  >
                    <Trash2 className="size-4 text-muted-foreground" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

// « Taille 72 cm · Hanches 98 cm »
function summary(entry: BodyMeasurement): string {
  return measures
    .flatMap((measure) => {
      const value = entry[measure];
      return value === null ? [] : [`${measureLabels[measure]} ${formatCm(value)}`];
    })
    .join(' · ');
}
