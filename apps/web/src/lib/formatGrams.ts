import { formatNumber } from '@/lib/format';

// Jusqu'à une décimale, sans zéro inutile : 11,3 g · 4 g
export function formatGrams(value: number | null): string {
  if (value === null) return 'non renseigné';
  const rounded = Math.round(value * 10) / 10;
  return `${formatNumber(rounded, Number.isInteger(rounded) ? 0 : 1)} g`;
}
