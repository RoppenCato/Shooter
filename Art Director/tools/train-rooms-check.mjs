// Is the middle of every car free, 0.4 m either side, from door to door (Wade, GD's rule)? And how many triangles is each room?
//   node tools/train-rooms-check.mjs                                                                       Virgil, AD, 2026-12-26
import { ROOMS } from '../stage/lib/train/rooms.js';
for (const [name, make] of Object.entries(ROOMS)) {
  const c = make(), m = c.m, hits = new Map(), mid = name === 'sleeper' ? 1.72 : 0; // the sleeping car's way runs down its east side
  for (let i = 0; i < m.idx.length; i += 3) { const P = [0, 1, 2].map((k) => m.idx[i + k] * 3), x = P.map((p) => m.pos[p] - mid), y = P.map((p) => m.pos[p + 1]), z = P.map((p) => m.pos[p + 2]);
    if (Math.max(...y) < 1.26 || Math.min(...y) > 3.1 || Math.max(...x) < -0.395 || Math.min(...x) > 0.395 || Math.max(...z) < c.z0 + 0.1 || Math.min(...z) > c.z1 - 0.1) continue; if (name === 'sleeper' && (Math.max(...z) < c.z0 + 1.2 || Math.min(...z) > c.z1 - 1.2)) continue;
    const k = `z ${z[0].toFixed(1)}`; hits.set(k, Math.max(hits.get(k) ?? 0, 0.4 - Math.min(...x.map(Math.abs)))); }
  console.log(name.padEnd(8), `${Math.round(m.idx.length / 3)} triangles`, hits.size ? `NOT FREE: ${[...hits].map(([k, v]) => `${k} (${v.toFixed(2)})`).join(', ')}` : 'the middle is free');
}
