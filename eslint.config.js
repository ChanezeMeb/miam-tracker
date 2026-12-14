// @ts-check
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  // Dossiers générés : jamais analysés
  globalIgnores(['**/dist/', '**/build/', '**/coverage/', '**/generated/']),

  // Règles recommandées pour JavaScript, puis pour TypeScript
  js.configs.recommended,
  tseslint.configs.recommended,

  // Règles propres au projet
  {
    rules: {
      // Un paramètre inutilisé est accepté s'il commence par _ (ex. `_next` dans Express)
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  // Code qui tourne dans Node : l'API et les fichiers de configuration à la racine
  {
    files: ['apps/api/**/*.ts', '*.js'],
    languageOptions: { globals: globals.node },
  },

  // Toujours en dernier : désactive les règles de mise en forme gérées par Prettier
  prettier,
);
