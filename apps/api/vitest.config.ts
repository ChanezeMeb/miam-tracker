import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// Les tests utilisent la base locale : on charge le .env de la racine s'il existe
// (en CI, les variables sont fournies par le workflow)
const envFile = new URL('../../.env', import.meta.url);
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  // Les tests lisent directement le code source de @miam/shared (sans build), comme `npm run dev`
  ssr: { resolve: { conditions: ['@miam/source'] } },
  test: {
    // Les fichiers de tests partagent la même base : on les lance l'un après l'autre
    fileParallelism: false,
  },
});
