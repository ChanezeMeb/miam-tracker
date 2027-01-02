import { formatNumber } from '@/lib/format';

type FoodRowProps = {
  name: string;
  brand: string | null;
  source: string;
  kcal: number;
};

// Une ligne de résultat : nom, marque, source et calories pour 100 g
export function FoodRow({ name, brand, source, kcal }: FoodRowProps) {
  return (
    <span className="flex w-full items-center gap-3 px-4 py-3 text-left text-foreground">
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-semibold break-words">{name}</span>
        <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="rounded-md bg-accent px-1.5 py-0.5 font-semibold text-[#4b3f36]">
            {source}
          </span>
          {brand}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end whitespace-nowrap">
        <span className="text-sm font-semibold">{formatNumber(kcal)} kcal</span>
        <span className="text-xs text-muted-foreground">pour 100 g</span>
      </span>
    </span>
  );
}
