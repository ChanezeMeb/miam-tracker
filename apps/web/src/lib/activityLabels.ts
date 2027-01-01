import type { ActivityLevel } from '@miam/shared';

export const activityLabels: Record<ActivityLevel, string> = {
  sedentary: 'Sédentaire (peu ou pas de sport)',
  light: 'Légère (1 à 3 fois par semaine)',
  moderate: 'Modérée (3 à 5 fois par semaine)',
  active: 'Active (6 à 7 fois par semaine)',
  very_active: 'Très active (sport intense ou métier physique)',
};
