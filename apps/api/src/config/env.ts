const DEFAULT_PORT = 3000;

function readPort(value: string | undefined): number {
  if (value === undefined || value === '') {
    return DEFAULT_PORT;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`API_PORT invalide : "${value}" (attendu : un entier entre 1 et 65535)`);
  }

  return port;
}

function readRequired(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new Error(`Variable d'environnement manquante : ${name} (voir .env.example)`);
  }

  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: readPort(process.env.API_PORT),
  databaseUrl: readRequired('DATABASE_URL'),
  // Clé secrète qui signe les cookies de session (32 caractères minimum)
  betterAuthSecret: readRequired('BETTER_AUTH_SECRET'),
  // Adresse publique de l'appli, vue par le navigateur (en local : le front Vite)
  betterAuthUrl: readRequired('BETTER_AUTH_URL'),
  // Nom envoyé à Open Food Facts, qui demande à chaque appli de s'identifier.
  // En production, y ajouter une adresse de contact (voir .env.example)
  foodApiUserAgent: process.env.FOOD_API_USER_AGENT || 'MiamTracker/1.0',
} as const;
