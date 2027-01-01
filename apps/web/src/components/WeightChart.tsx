import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { WeightEntry } from '@/lib/apiTypes';
import { formatKg, formatShortDate } from '@/lib/format';

const chartConfig = {
  weightKg: { label: 'Poids', color: 'var(--chart-1)' },
} satisfies ChartConfig;

// Courbe du poids sur la période choisie
export function WeightChart({ entries }: { entries: WeightEntry[] }) {
  const weights = entries.map((entry) => entry.weightKg);
  const min = Math.floor(Math.min(...weights) - 0.5);
  const max = Math.ceil(Math.max(...weights) + 0.5);

  return (
    <ChartContainer
      config={chartConfig}
      className="aspect-auto h-40 w-full"
      aria-label={`Courbe du poids : de ${formatKg(weights[0] ?? 0)} à ${formatKg(weights.at(-1) ?? 0)}`}
    >
      <LineChart data={entries} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="date"
          tickFormatter={formatShortDate}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
        />
        <YAxis
          domain={[min, max]}
          orientation="right"
          tickLine={false}
          axisLine={false}
          width={36}
          tickFormatter={(value: number) => `${value}`}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => formatShortDate(String(payload[0]?.payload.date))}
              formatter={(value) => formatKg(Number(value))}
            />
          }
        />
        <Line
          dataKey="weightKg"
          type="monotone"
          stroke="var(--color-weightKg)"
          strokeWidth={2.5}
          dot={entries.length <= 31}
        />
      </LineChart>
    </ChartContainer>
  );
}
