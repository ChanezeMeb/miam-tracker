import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Lit le .env à la racine du monorepo pour connaître le port de l'API
  const env = loadEnv(mode, '../..', '');
  const apiPort = env.API_PORT || '3000';

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      // Permet d'écrire `@/components/...` au lieu de `../../components/...` (défini dans tsconfig.json)
      tsconfigPaths: true,
    },
    server: {
      proxy: {
        // En développement, /api/health est transmis à http://localhost:3000/health
        '/api': {
          target: `http://localhost:${apiPort}`,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  };
});
