// Les poids se manipulent au dixième de kilo : c'est ce qui est affiché, ce qui est
// enregistré, et donc ce qu'on compare (sinon 64,25 revient à 64,3 et ne correspond plus).
export function roundWeightKg(kg: number): number {
  return Math.round(kg * 10) / 10;
}
