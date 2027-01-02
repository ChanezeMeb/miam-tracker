import type { MacroTotal } from '@miam/shared';
import { formatNumber } from '@/lib/format';

type MacroProgressProps = {
  label: string;
  total: MacroTotal;
  targetG: number;
  color: string;
};

// Avancée d'une macro. « au moins » : un aliment du jour n'a pas cette valeur renseignée.
export function MacroProgress({ label, total, targetG, color }: MacroProgressProps) {
  const percent = targetG > 0 ? Math.min((total.grams / targetG) * 100, 100) : 0;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-3 text-[13px]">
        <span className="font-semibold">{label}</span>
        <span className="text-muted-foreground">
          {total.isPartial && 'au moins '}
          {formatNumber(total.grams)} / {formatNumber(targetG)} g
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
