// Dates « calendrier » (sans heure) : AAAA-MM-JJ côté API, minuit UTC en base

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function fromIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

// Jour courant à Paris : le front raisonne dans le fuseau de l'appareil. En UTC,
// les deux ne seraient pas d'accord entre minuit et 1h (2h l'été).
const parisDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' });

export function todayIsoDate(): string {
  return parisDay.format(new Date());
}
