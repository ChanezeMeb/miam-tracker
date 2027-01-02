import type { Measure, MeasurementInput } from './measurementInput.js';

type DatedMeasurement = MeasurementInput & { date: string };

export type MeasureTrend = {
  valueCm: number;
  date: string;
  previous: { valueCm: number; date: string } | null;
};

// Dernière valeur d'une mesure et celle d'avant. Les jours où elle n'a pas été
// prise sont ignorés. entries : de la plus ancienne à la plus récente.
export function measureTrend(entries: DatedMeasurement[], measure: Measure): MeasureTrend | null {
  const values = entries.flatMap((entry) => {
    const valueCm = entry[measure];
    return valueCm === null ? [] : [{ valueCm, date: entry.date }];
  });
  const latest = values.at(-1);
  return latest ? { ...latest, previous: values.at(-2) ?? null } : null;
}
