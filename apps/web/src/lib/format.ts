// Mise en forme à la française : 68,4 kg · 1 750 kcal · jeudi 11 décembre

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatKg(value: number): string {
  return `${formatNumber(value, 1)} kg`;
}

// Date du jour dans le fuseau de l'appareil, au format AAAA-MM-JJ
export function todayIsoDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function parseIsoDate(isoDate: string): Date {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatLongDate(isoDate: string): string {
  if (isoDate === todayIsoDate()) return "Aujourd'hui";
  const label = parseIsoDate(isoDate).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatShortDate(isoDate: string): string {
  return parseIsoDate(isoDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((parseIsoDate(toIso).getTime() - parseIsoDate(fromIso).getTime()) / 86_400_000);
}
