// Indice de masse corporelle : poids (kg) / taille (m)²
export function computeBmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}
