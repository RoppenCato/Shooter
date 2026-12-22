import { defineConfig } from 'vite';

// The page is index.html at the root of this folder. The levels are plain data in src/data/levels and are bundled.
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    // Three.js is about 650 kB of script (170 kB gzipped). Warn above the budget (test/budget.test.js has the number).
    chunkSizeWarningLimit: 1000,
  },
  // Every game on Robin's PC has its own port (Zite 5173, MrDriver 5174, Drok 5178, Shooter 5180).
  // hmr off: the page never reloads itself when a file changes. Robin may be playing on it; a new build is taken
  // with F5 when he chooses (the rule: never reload a page he is playing on).
  server: { port: 5180, strictPort: true, host: true, hmr: false },
  preview: { port: 4180, strictPort: true, host: true },
});
