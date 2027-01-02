import type { ActivityLevel } from '@miam/shared';

// Décrit toute la semaine, sans juger : « légère » pour 3 séances de sport était trompeur
export const activityLabels: Record<ActivityLevel, string> = {
  sedentary: 'Assis·e, peu ou pas de sport',
  light: 'Assis·e, 1 à 3 séances de sport',
  moderate: 'Souvent debout, ou 4 à 5 séances',
  active: 'Travail qui bouge, ou 6 à 7 séances',
  very_active: 'Métier physique, ou sport intense',
};
