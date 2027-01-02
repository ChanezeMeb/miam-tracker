// Date et heure de l'API vers un jour lisible : 2 janvier 2027
export function formatTimestamp(timestamp: string): string {
  return new Date(timestamp).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
