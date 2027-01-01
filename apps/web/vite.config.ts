import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defaultClientConditions, defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Lit le .env à la racine du monorepo pour connaître le port de l'API
  const env = loadEnv(mode, '../..', '');
  const apiPort = env.API_PORT || '3000';

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      // Permet d'écrire `@/components/...` au lieu de `../../components/...` (défini dans tsconfig.json)
      tsconfigPaths: true,
      // Lit @miam/shared directement depuis src/ (sans build), comme l'API
      conditions: ['@miam/source', ...defaultClientConditions],
    },
    server: {
      proxy: {
        // En développement, toutes les requêtes /api/... sont transmises à l'API
        '/api': `http://localhost:${apiPort}`,
      },
    },
  };
});
