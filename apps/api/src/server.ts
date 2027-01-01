import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './db/prisma.js';

try {
  await prisma.$queryRaw`SELECT 1`;
} catch (error) {
  console.error(
    'Impossible de se connecter à la base de données. Est-elle démarrée ? (npm run db:up)',
  );
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

const app = createApp();

app.listen(env.port, (error) => {
  if (error) {
    console.error(`Impossible de démarrer l'API sur le port ${env.port} :`, error.message);
    process.exit(1);
  }

  console.log(`API démarrée sur http://localhost:${env.port} (${env.nodeEnv})`);
});
