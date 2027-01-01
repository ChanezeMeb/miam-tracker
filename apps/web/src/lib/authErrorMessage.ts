// Traduit les erreurs de Better Auth en messages clairs pour l'interface
const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Email ou mot de passe incorrect',
  INVALID_PASSWORD: 'Mot de passe incorrect',
  ACCOUNT_DISABLED: 'Ce compte a été désactivé. Contacte une admin si besoin.',
  PASSWORD_TOO_SHORT: 'Le mot de passe doit contenir au moins 8 caractères',
  PASSWORD_TOO_LONG: 'Le mot de passe est trop long',
};

export function authErrorMessage(error: { code?: string; status?: number } | null): string {
  if (error?.status === 429) {
    return 'Trop de tentatives. Réessaie dans une minute.';
  }
  return (error?.code && messages[error.code]) || 'Une erreur est survenue, réessaie.';
}
