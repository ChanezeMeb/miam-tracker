import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.port, (error) => {
  if (error) {
    console.error(`Impossible de démarrer l'API sur le port ${env.port} :`, error.message);
    process.exit(1);
  }

  console.log(`API démarrée sur http://localhost:${env.port} (${env.nodeEnv})`);
});
