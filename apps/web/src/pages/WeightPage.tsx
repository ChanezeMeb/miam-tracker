import { ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Notice } from '@/components/Notice';
import { WeightChart } from '@/components/WeightChart';
import { WeightForm } from '@/components/WeightForm';
import { Button } from '@/components/ui/button';
import { useApiData } from '@/hooks/useApiData';
import { apiFetch } from '@/lib/apiFetch';
import type { ProfileResponse, WeightEntry } from '@/lib/apiTypes';
import { daysBetween, formatKg, formatLongDate, formatNumber, todayIsoDate } from '@/lib/format';
import { cn } from '@/lib/utils';

const ranges = [
  { id: 7, label: '7 j' },
  { id: 30, label: '30 j' },
  { id: 90, label: '90 j' },
  { id: 0, label: 'Tout' },
] as const;

export function WeightPage() {
  const weights = useApiData<{ entries: WeightEntry[] }>('/weights');
  const profile = useApiData<ProfileResponse>('/profile');
  const [range, setRange] = useState<number>(30);
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const entries = weights.data?.entries ?? [];
  const latest = entries.at(-1);
  const today = todayIsoDate();
  const visible =
    range === 0 ? entries : entries.filter((entry) => daysBetween(entry.date, today) < range);
  const first = visible[0];
  const delta = latest && first && first !== latest ? latest.weightKg - first.weightKg : null;

  function refresh() {
    setAdding(false);
    setSaved(true);
    setDeleteError(null);
    weights.reload();
    profile.reload();
  }

  async function remove(date: string) {
    if (!window.confirm(`Supprimer la pesée du ${formatLongDate(date).toLowerCase()} ?`)) return;
    setSaved(false);
    setDeleteError(null);
    try {
      await apiFetch(`/weights/${date}`, { method: 'DELETE' });
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.');
      return;
    }
    weights.reload();
    profile.reload();
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between pt-2">
        <h1 className="text-[26px] font-semibold tracking-tight">Poids</h1>
        {!adding && (
          <Button
            className="h-11 rounded-full px-4"
            onClick={() => {
              setAdding(true);
              setSaved(false);
              setDeleteError(null);
            }}
          >
            <Plus className="size-4" aria-hidden />
            Pesée
          </Button>
        )}
      </header>

      {saved && <Notice variant="success">Ta pesée est enregistrée.</Notice>}
      {deleteError && <Notice variant="warning">{deleteError}</Notice>}
      {weights.error && <Notice variant="warning">{weights.error}</Notice>}
      {adding && <WeightForm onSaved={refresh} onCancel={() => setAdding(false)} />}

      {weights.data && !latest && !adding && (
        <Notice variant="info">
          Ajoute ta première pesée pour suivre ton évolution et calculer tes besoins.
        </Notice>
      )}

      {latest && (
        <section className="flex flex-col gap-3 rounded-[20px] bg-card p-5">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[40px] leading-none font-semibold">
                {formatNumber(latest.weightKg, 1)}{' '}
                <span className="text-lg font-normal text-muted-foreground">kg</span>
              </span>
              {delta !== null && (
                <span className="text-sm font-semibold text-primary">
                  {delta > 0 ? '+' : delta < 0 ? '−' : '±'}
                  {formatNumber(Math.abs(delta), 1)} kg sur la période
                </span>
              )}
            </div>
            <div role="group" aria-label="Période" className="flex rounded-xl bg-background p-0.5">
              {ranges.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={range === id}
                  onClick={() => setRange(id)}
                  className={cn(
                    'h-8 rounded-[9px] px-2.5 text-xs font-semibold whitespace-nowrap text-muted-foreground',
                    range === id && 'bg-card text-foreground shadow-sm',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {visible.length >= 2 ? (
            <WeightChart entries={visible} />
          ) : (
            <p className="text-sm text-muted-foreground">
              La courbe apparaîtra à partir de deux pesées sur la période.
            </p>
          )}
        </section>
      )}

      {latest && <GoalProgress entries={entries} profile={profile.data} />}

      <Link
        to="/poids/mensurations"
        className="flex items-center gap-3 rounded-[18px] bg-card px-4 py-3 text-foreground no-underline"
      >
        <span className="flex flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-semibold">Mensurations</span>
          <span className="text-sm text-muted-foreground">Tour de taille, hanches, bras...</span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </Link>

      {entries.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Dernières pesées</h2>
          <ul className="overflow-hidden rounded-2xl bg-card">
            {[...entries]
              .reverse()
              .slice(0, 20)
              .map((entry) => (
                <li
                  key={entry.date}
                  className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0"
                >
                  <span className="flex flex-1 flex-col gap-0.5">
                    <span className="text-sm font-semibold">{formatLongDate(entry.date)}</span>
                    <span className="text-xs text-muted-foreground">
                      {[
                        entry.bodyFatPct !== null && `${formatNumber(entry.bodyFatPct, 1)} % MG`,
                        entry.note,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Sans note'}
                    </span>
                  </span>
                  <span className="text-[15px] font-semibold">{formatKg(entry.weightKg)}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Supprimer la pesée du ${formatLongDate(entry.date)}`}
                    onClick={() => remove(entry.date)}
                  >
                    <Trash2 className="size-4 text-muted-foreground" aria-hidden />
                  </Button>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// Progression vers le poids cible, sans pression
function GoalProgress({
  entries,
  profile,
}: {
  entries: WeightEntry[];
  profile: ProfileResponse | null;
}) {
  const target = profile?.profile?.targetWeightKg;
  const rate = profile?.targets?.weeklyRateKg;
  const start = entries[0];
  const latest = entries.at(-1);
  if (!target || !start || !latest || start.weightKg === target) return null;

  const progress = Math.min(
    1,
    Math.max(0, (start.weightKg - latest.weightKg) / (start.weightKg - target)),
  );
  const weeksLeft = rate ? Math.ceil(Math.abs(latest.weightKg - target) / rate) : null;

  return (
    <section className="flex flex-col gap-2.5 rounded-[20px] bg-card p-5">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Départ {formatKg(start.weightKg)}</span>
        <span>Objectif {formatKg(target)}</span>
      </div>
      <div
        className="h-2.5 rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={Math.round(progress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progression vers l'objectif"
      >
        <div className="h-2.5 rounded-full bg-primary" style={{ width: `${progress * 100}%` }} />
      </div>
      <p className="text-sm leading-relaxed">
        {weeksLeft
          ? `Au rythme de ${formatNumber(rate ?? 0, 2)} kg par semaine, l'objectif est à environ ${weeksLeft} semaine${weeksLeft > 1 ? 's' : ''}. `
          : ''}
        Pas de pression : la tendance compte plus que chaque pesée.
      </p>
    </section>
  );
}
