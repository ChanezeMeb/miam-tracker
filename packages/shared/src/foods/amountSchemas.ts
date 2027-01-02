import { z } from 'zod';

// Nombre saisi ou reçu : accepte la virgule, et un champ vide devient null (jamais 0)
function toNumber(value: unknown): unknown {
  if (value === undefined) return null;
  if (typeof value !== 'string') return value;
  const text = value.trim().replace(',', '.');
  return text === '' ? null : Number(text);
}

export function requiredAmount(min: number, max: number, message: string, emptyMessage: string) {
  return z.preprocess(
    toNumber,
    z
      .number({ error: (issue) => (issue.input === null ? emptyMessage : message) })
      .min(min, message)
      .max(max, message),
  );
}

export function optionalAmount(min: number, max: number, message: string) {
  return z.preprocess(
    toNumber,
    z.number({ error: message }).min(min, message).max(max, message).nullable(),
  );
}
