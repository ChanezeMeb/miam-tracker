// Seules informations d'un compte qu'une admin peut lire : jamais de données de santé
// (profil, pesées, repas), ni le nom de famille. Ne rien ajouter ici sans en parler.
export const accountSelect = {
  id: true,
  firstName: true,
  pseudo: true,
  email: true,
  role: true,
  createdAt: true,
  consentAt: true,
  disabledAt: true,
} as const;
