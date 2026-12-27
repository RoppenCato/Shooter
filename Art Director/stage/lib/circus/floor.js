// The circus' trodden ground: one net of corners, close where one walks, and the plain beyond it.  Virgil, AD, 2026-12-27.
import { Mesh } from './kit.js';
/** R: half its size in metres. */
export function floor(R, st = 0.8) {
  const g = new Mesh(), far = 380; g.quad([-R, 0, R], [R, 0, R], [R, 0, -R], [-R, 0, -R], 'ground', { uv: [0, 0], split: st });
  for (const [a, b, c, d] of [[-far, -far, far, -R], [-far, R, far, far], [-far, -R, -R, R], [R, -R, far, R]]) g.quad([a, 0, d], [c, 0, d], [c, 0, b], [a, 0, b], 'ground', { uv: [a + 400, -d + 400] });
  return g;
}
