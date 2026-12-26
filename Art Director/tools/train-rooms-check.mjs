// The train's rooms against the game's plans: triangles; is anything of mine in the air a man walks through (nothing solid of the plan
// there); does it reach out of the car; what stands on a thing that can break.   node tools/train-rooms-check.mjs [cars.js]   Virgil, AD, 2026-12-26
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { THINGS } from '../work/houses/game/src/data/things.js';
import { trainPlans } from '../stage/lib/train/plans.js';
const { CARS } = await import(pathToFileURL(resolve(process.argv[2] ?? 'work/houses/game/src/data/cars.js'))), P = trainPlans(CARS), IN = 2.36, F = 1.2;
for (const [name, p] of Object.entries(P)) {
  const c = p.car(), m = c.m, S = [...p.boxes.filter((b) => !['air', 'rail'].includes(b[7])), ...p.things.flatMap((t) => t.boxes ?? [])], hits = new Map(), out = new Map(), on = new Map(), T = p.things.map((t) => { const K = THINGS[t.kind], q = t.rot === 90 || t.rot === 270; return { ...t, w: q ? K.d : K.w, d: q ? K.w : K.d, h: K.h }; });
  // how far a point sticks out of everything solid: 0 when it is in a box or within a hand of one, a wall or the floor
  const free = (x, y, z) => { let best = Math.min(IN - Math.abs(x), y - F, c.z1 - Math.abs(z)); for (const b of S) { const d = Math.max(b[0] - x, x - b[3], b[2] - z, z - b[5], (b[1] - y) * 1, y - b[4]); best = Math.min(best, Math.max(0, d)); } return best; };
  for (let i = 0; i < m.idx.length; i += 3) { const A = [0, 1, 2].map((k) => [0, 1, 2].map((a) => m.pos[m.idx[i + k] * 3 + a])), mid = [0, 1, 2].map((a) => (A[0][a] + A[1][a] + A[2][a]) / 3);
    for (const q of [...A, mid]) { const [x, y, z] = q; if (Math.abs(x) > 2.55 || Math.abs(z) > c.h - 0.8 + 0.02 || y < F - 0.05 || y > 4.52) out.set(`${x.toFixed(1)},${y.toFixed(1)},${z.toFixed(1)}`, 1); if (y < F + 0.12 || y > F + 1.95) continue; const v = free(x, y, z); if (v > 0.26) { const k = `(${x.toFixed(1)}, ${z.toFixed(1)})`; hits.set(k, Math.max(hits.get(k) ?? 0, v)); } }
    for (const t of T) if (!t.boxes && THINGS[t.kind].h > 0.3 && Math.abs(mid[0] - t.x) < t.w / 2 && Math.abs(mid[2] - t.z) < t.d / 2 && mid[1] > t.y + 0.05 && mid[1] < t.y + t.h + 0.12) on.set(`${t.kind} (${t.x}, ${t.z})`, (on.get(`${t.kind} (${t.x}, ${t.z})`) ?? 0) + 1); }
  const doors = p.build().far0.idx.length / 3; console.log(`${name.padEnd(8)} ${Math.round(m.idx.length / 3)} triangles, blinds ${doors}`); for (const [w, M] of [['in the air away from the plan', hits], ['out of the car', out], ['in or on a loose thing', on]]) if (M.size) console.log(`   ${w}: ${[...M].slice(0, 14).map(([k, v]) => `${k} ${v.toFixed ? v.toFixed(2) : v}`).join('; ')}${M.size > 14 ? ` and ${M.size - 14} more` : ''}`);
}
