import { formatNumber } from '@/lib/format';

// Jusqu'à une décimale, sans zéro inutile : 72,5 cm · 98 cm
export function formatCm(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${formatNumber(rounded, Number.isInteger(rounded) ? 0 : 1)} cm`;
}
