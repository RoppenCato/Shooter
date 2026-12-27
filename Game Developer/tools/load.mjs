// Loads the game's own modules through Vite, as the tests do. The data in src/data uses Vite's own
// `import.meta.glob`, which plain node does not know; so a tool asks for a module here and never imports it itself.
//
//   const game = await open();
//   const { LEVELS } = await game.load('/src/data/levels/index.js');
//   await game.close();
//
// No port is opened and nothing is served. Wade, GD, 2026-12-27.

import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

export async function open() {
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  return { load: (path) => server.ssrLoadModule(path), close: () => server.close() };
}
