import { formatNumber } from '@/lib/format';

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type DayBudgetProps = { budget: number; eaten: number };

// Ce qu'il reste à manger dans la journée. Au-delà du budget : ton neutre, jamais de rouge.
export function DayBudget({ budget, eaten }: DayBudgetProps) {
  const remaining = budget - Math.round(eaten);
  const progress = Math.min(eaten / budget, 1);

  return (
    <section
      aria-label="Budget du jour"
      className="flex flex-wrap items-center justify-center gap-5 rounded-[20px] bg-secondary p-5"
    >
      <div className="relative size-32 shrink-0">
        <svg viewBox="0 0 128 128" className="size-full -rotate-90" aria-hidden>
          <circle cx="64" cy="64" r={RADIUS} fill="none" strokeWidth="12" className="stroke-card" />
          {progress > 0 && (
            <circle
              cx="64"
              cy="64"
              r={RADIUS}
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${progress * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              className="stroke-primary"
            />
          )}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[28px] leading-tight font-semibold">
            {formatNumber(Math.abs(remaining))}
          </span>
          <span className="text-xs leading-tight text-muted-foreground">
            kcal
            <br />
            {remaining >= 0 ? 'restantes' : 'au-dessus'}
          </span>
        </p>
      </div>
      <div className="flex min-w-28 flex-1 flex-col gap-2 text-sm">
        <dl className="flex flex-col gap-2">
          <Line label="Budget" value={budget} />
          <Line label="Mangé" value={eaten} />
        </dl>
        {remaining < 0 && (
          <p className="text-[13px] text-secondary-foreground">
            Pas de souci : c'est l'équilibre sur la semaine qui compte.
          </p>
        )}
      </div>
    </section>
  );
}

function Line({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold whitespace-nowrap">{formatNumber(value)}</dd>
    </div>
  );
}
