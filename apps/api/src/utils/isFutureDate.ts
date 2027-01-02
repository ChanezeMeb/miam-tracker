import { fromIsoDate, todayIsoDate } from './isoDate.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Un jour de marge : il peut déjà être demain dans le fuseau horaire de la personne
export function isFutureDate(isoDate: string): boolean {
  return fromIsoDate(isoDate).getTime() > fromIsoDate(todayIsoDate()).getTime() + ONE_DAY_MS;
}
