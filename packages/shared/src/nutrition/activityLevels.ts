// Coefficients d'activité appliqués au métabolisme de base (CLAUDE.md)
export const activityFactors = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
} as const;

export type ActivityLevel = keyof typeof activityFactors;

export const activityLevels = Object.keys(activityFactors) as [ActivityLevel, ...ActivityLevel[]];
