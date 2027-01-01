import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Les tests lisent directement le code source de @miam/shared (sans build), comme `npm run dev`
  ssr: { resolve: { conditions: ['@miam/source'] } },
});
