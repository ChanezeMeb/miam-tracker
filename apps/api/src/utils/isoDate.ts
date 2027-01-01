// Dates « calendrier » (sans heure) : AAAA-MM-JJ côté API, minuit UTC en base

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function fromIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

export function todayIsoDate(): string {
  return toIsoDate(new Date());
}
