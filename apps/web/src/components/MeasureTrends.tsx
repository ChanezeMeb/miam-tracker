import { measures, measureTrend, type MeasureTrend } from '@miam/shared';
import type { BodyMeasurement } from '@/lib/apiTypes';
import { formatShortDate } from '@/lib/format';
import { formatCm } from '@/lib/formatCm';
import { measureLabels } from '@/lib/measureLabels';

// Dernière valeur de chaque mesure et son évolution, sans jugement (ni bien ni mal)
export function MeasureTrends({ entries }: { entries: BodyMeasurement[] }) {
  return (
    <dl className="divide-y divide-accent rounded-[20px] bg-card px-5 py-1">
      {measures.map((measure) => {
        const trend = measureTrend(entries, measure);
        if (!trend) return null;
        return (
          <div key={measure} className="flex items-center justify-between gap-3 py-3">
            <dt className="flex flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{measureLabels[measure]}</span>
              <span className="text-[13px] text-muted-foreground">{describeTrend(trend)}</span>
            </dt>
            <dd className="text-lg font-semibold whitespace-nowrap">{formatCm(trend.valueCm)}</dd>
          </div>
        );
      })}
    </dl>
  );
}

function describeTrend({ valueCm, date, previous }: MeasureTrend): string {
  if (!previous) return `Le ${formatShortDate(date)}`;
  const delta = Math.round((valueCm - previous.valueCm) * 10) / 10;
  const since = `depuis le ${formatShortDate(previous.date)}`;
  if (delta === 0) return `Stable ${since}`;
  return `${delta > 0 ? '+' : '−'}${formatCm(Math.abs(delta))} ${since}`;
}
