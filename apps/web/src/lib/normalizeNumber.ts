// Nombre saisi à la française (« 68,4 ») prêt à envoyer à l'API ; null si le champ est vide.
// Une saisie invalide (« abc ») est envoyée telle quelle : l'API répond avec une erreur claire.
export function normalizeNumber(value: string): string | null {
  return value.replace(',', '.').trim() || null;
}
