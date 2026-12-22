import { defineConfig } from 'vitest/config';

// silent: false, so the numbers the tests print are shown (a green run with a broken game is the old mistake).
export default defineConfig({
  test: { include: ['test/**/*.test.js'], silent: false, testTimeout: 60000 },
});
