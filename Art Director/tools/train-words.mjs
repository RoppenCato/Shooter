// Cuts the painted words of the Noon Train into triangles: our own letters (stage\lib\signs\letters.js) -> stage\lib\train\words.js.
//   node tools/train-words.mjs        after any change to the list below.                                       Virgil, AD, 2026-12-27
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { text, FACES } from '../stage/lib/signs/letters.js';
const { ShapeUtils, Vector2 } = await import(pathToFileURL('work/ranch/live/node_modules/three/build/three.module.js'));
const LIST = { 'RIO SECO & WESTERN': 'fork', 'RIO SECO': 'fork', NOON: 'fork', 4: 'fork', 'EXPRESS & MAIL': 'fork', 'SAN LUCAS': 'wedge', 'EVENING STAR': 'wedge', 'DINING CAR': 'wedge', 'LONG GONE': 'fork', 'R. S. & W.': 'slab', 1142: 'slab', 318: 'slab', 27: 'slab', 'CABOOSE 13': 'slab',
  'SANTA INES': 'wedge', 'MORNING STAR': 'wedge', 'NORTH MESA': 'slab', 2207: 'slab', 421: 'slab', KEEP: 'slab', OUT: 'slab' }; // the second car of each kind
const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return a / 2; }, within = ([x, y], p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
/** Leaves out the points a line runs through anyway. */
const thin = (p, e = 0.0045) => { const out = []; for (let i = 0; i < p.length; i++) { const a = out[out.length - 1] ?? p[p.length - 1], b = p[i], c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.004) continue; if (Math.abs((c[0] - a[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (c[1] - a[1])) / l < e && i % 6) continue; out.push(b); } return out.length > 2 ? out : p; };
const out = {}; let sum = 0;
for (const [word, face] of Object.entries(LIST)) {
  const L = text(word, FACES[face]), P = [], T = [], put = (q) => { P.push(...q.map((v) => Math.round(v * 500))); return P.length / 2 - 1; };
  const all = L.polys.map((p) => thin(p)), solid = all.filter((p) => area(p) > 0 === area(all[0]) > 0), holes = all.filter((p) => area(p) > 0 !== area(all[0]) > 0);
  for (const s of solid) { const mine = holes.filter((h) => within(h[0], s) && within(h[Math.floor(h.length / 2)], s)), V = (p) => p.map(([x, y]) => new Vector2(x, y)), c = V(s), hs = mine.map(V); if (ShapeUtils.isClockWise(c)) c.reverse(); for (const h of hs) if (!ShapeUtils.isClockWise(h)) h.reverse(); const f = ShapeUtils.triangulateShape(c, hs), pts = [c, ...hs].flat(), at = pts.map((v) => put([v.x, v.y])); for (const [a, b, d] of f) { const A = pts[a], B = pts[b], D = pts[d], w = (B.x - A.x) * (D.y - A.y) - (B.y - A.y) * (D.x - A.x); T.push(at[a], ...(w > 0 ? [at[d], at[b]] : [at[b], at[d]])); } }
  out[word] = { w: +L.w.toFixed(3), p: P, t: T }; sum += T.length / 3; console.log(word, face, 'wide', L.w.toFixed(2), T.length / 3, 'triangles');
}
writeFileSync('stage/lib/train/words.js', `// Made by tools\\train-words.mjs from our own letters: the painted words of the Noon Train as triangles. Do not edit.   Virgil, AD\nexport default ${JSON.stringify(out)};\n`); console.log(sum, 'in all');
