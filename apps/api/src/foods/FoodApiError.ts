// Erreur d'Open Food Facts à montrer telle quelle à l'utilisateur
export class FoodApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
