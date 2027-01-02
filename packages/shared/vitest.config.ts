import { defineConfig } from 'vitest/config';

// Ne lire que les tests de src/ : un ancien build a pu laisser des tests
// compilés dans dist/, qui tourneraient alors contre du code périmé.
export default defineConfig({
  test: { include: ['src/**/*.test.ts'] },
});
