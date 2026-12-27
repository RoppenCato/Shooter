// The plans of the old houses of Bitter Wells (the boxes a body feels), written into out\bitter-wells by tools\town-export.mjs.   Virgil, AD, 2026-12-27.
import { Plan, D, W } from './houses/plan.js';
import { S, STALLS, LAMPS, BUGGY, LADDER, NEST, roofAt } from './town/stable.js';
import * as SA from './town/saloon.js';
import * as FR from './town/freight.js';
import * as ST from './town/store.js';
import * as BA from './town/bank.js';
import * as AS from './town/assay.js';
const { min, max } = Math;
export function stable() {
  const own = { style: 'boards', shine: 'own', day: 2.3, base: 0.17, lamp: ['#ffdcb4', 2.1] }, p = new Plan('bw-stable', { name: 'The livery stable', ext: 0.2, mat: 'planks', paint: own }), X = { ext: true, h: S.side };
  const f = p.floor(0, S.side, { stable: [-4.4, -4.9, 4.4, 4.9, { lamp: false }] }), g = p.floor(S.side, 2.4, { loft: [-2, -4.9, 2, 4.9, { lamp: false }] });
  p.wx(f, 4.9, -4.4, 4.4, [D(0, { w: 2.4, h: 2.5, open: true, kind: 'barn', swing: -1 })], X); p.wx(f, -4.9, -4.4, 4.4, [], X); p.wz(f, 4.4, -4.9, 4.9, [], X); p.wz(f, -4.4, -4.9, 4.9, [W(0, { w: 1.4, sill: 0.95, top: 2.05 })], X);
  p.wx(g, -4.9, -2, 2, [W(0, { w: 1.2, sill: 0.05, top: 0.93 })], { ext: true, h: 1.35 }); // high in the back gable: the evening sun
  for (const z of [-4.9, 4.9]) for (let i = -9; i < 9; i++) { const a = i * 0.5, b = a + 0.5; p.solid([a, z < 0 && i > -5 && i < 4 ? S.side + 1.35 : S.side, z - 0.1, b, max(S.side + 0.02, min(roofAt(a), roofAt(b)) - 0.1), z + 0.1], 'planks', null); }
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const a = i * 0.5, b = a + 0.5; p.solid([min(s * a, s * b), roofAt(b) - 0.1, -5.5, max(s * a, s * b), roofAt(a), 5.5], 'roof', null); }
  p.slab(S.loft, 0.12, [-4.3, -4.8, 4.3, S.edge]); p.ladder(...LADDER, 'n', 0, S.loft); p.solid([-1.21, S.loft, -4.6, -0.69, S.loft + 0.36, -4.24], 'wood', null).solid([-4.2, S.loft, -4.7, NEST[0], S.loft + 0.8, -2.1], 'hay', null).solid([0.7, S.loft, -4.7, 4.0, S.loft + 0.6, -2.1], 'hay', null);
  for (const z of [-1.85, 1.35]) for (const s of [-1, 1]) p.solid([s * S.post - 0.1, 0, z - 0.1, s * S.post + 0.1, 5, z + 0.1], 'wood', null);
  for (const [x0, z, x1] of STALLS) p.solid([x0, 0, z - 0.05, x1, 1.6, z + 0.05], 'planks', null); p.solid([1.55, 0, 1.4, 1.65, 1.3, 4.8], 'planks', null).solid([1.55, 0, -0.2, 1.65, 1.3, 1.3], 'planks', null);
  p.solid([-4.3, 0, -1.2, -3.62, 0.87, 1.15], 'planks', null).solid([3.65, 0, -4.6, 4.3, 0.9, -2.3], 'planks', null).solid([0.85, 0, -4.8, 2.3, 0.4, -4.25], 'cloth', null).solid([-4.3, 0, -4.8, -3.1, 0.7, -3.85], 'hay', null);
  const [bx, bz] = BUGGY; p.solid([bx - 0.75, 0, bz - 1.2, bx + 0.75, 1.0, bz + 1.42], 'wood', null).solid([bx - 0.5, 1.0, bz - 0.75, bx + 0.5, 2.12, bz + 0.1], 'cloth', null);
  for (const [x, y, z, k] of LAMPS) p.lamp(x, y, z, { power: k, own: true });
  const q = p.finish(); q.doors = q.doors.map((d) => ({ ...d, tint: '#4f6a55', turn: 1.62, beam: 0.33 })); q.look = { ...own, pieces: [], walls: [], hard: q.look.hard }; return q;
}
/** What the plain wooden houses of this town share: a flat roof behind a false front, a porch on posts. o: size [along the front, deep], h, ff, coat, trim, porch. */
function street(id, name, o) {
  const X = o.size[0] / 2, Z = o.size[1] / 2, F = o.floor ?? 0.3, p = new Plan(id, { name, mat: o.mat ?? 'planks', paint: { style: o.style ?? 'siding', trim: o.trim, tint: [1, 3, 5].map((i) => parseInt(o.coat.slice(i, i + 2), 16) / 255) } }), f = p.floor(F, o.h, o.rooms(X - 0.11, Z - 0.11)), top = F + o.h;
  p.shell(f, -X + 0.11, -Z + 0.11, X - 0.11, Z - 0.11, o.holes); if (F) p.slab(F, F, [-X, -Z, X, Z]); p.slab(top + 0.2, 0.2, [-X - 0.25, -Z - 0.25, X + 0.25, Z + 0.25], [], { roof: true });
  for (const q of [[-X - 0.25, Z, X + 0.25, Z + 0.25], [-X - 0.25, -Z - 0.25, X + 0.25, -Z], [-X - 0.25, -Z, -X, Z], [X, -Z, X + 0.25, Z]]) p.solid([q[0], top - 0.03, q[1], q[2], top, q[3]], 'roof', 'eave'); // under the edge of the roof
  if (o.ff) p.solid([-X, top, Z - 0.22, X, top + o.ff, Z], o.mat ?? 'planks', o.front ?? 'falsefront');
  if (o.porch) { const d = Z + o.porch; p.slab(F, F, [-X, Z, X, d], [], { porch: true }); p.slab(F + 2.72, 0.12, [-X - 0.15, Z, X + 0.15, d + 0.15], [], { mat: 'roof', skin: 'porchroof', porchroof: true }); const n = max(2, Math.round((2 * X) / 3.2) + 1); for (let k = 0; k < n; k++) { const x = -X + 0.12 + (k / (n - 1)) * (2 * X - 0.24); p.solid([x - 0.07, F, d - 0.17, x + 0.07, F + 2.6, d - 0.03], 'post', 'turned'); } }
  return { p, f, F, X, Z, top };
}
export function saloon() {
  const win = { w: 1.1, sill: 0.95, top: 2.05, curtain: 'cloth' }, high = { w: 1.3, sill: 2.62, top: 3.3 };
  const { p, f, F } = street('bw-saloon', 'The saloon', { size: [16, 12], h: SA.H, ff: 2.0, porch: 2.2, coat: '#9db4bd', trim: '#f2e0c0', rooms: (x, z) => ({ saloon: [-x, -z, x, z, { wall: 'paperB', dado: 'dark', floor: ['oak', '#c4b3a4'], ceil: ['tin', '#a98a62'], lamp: false }] }),
    holes: { s: [D(0, { w: 1.8, open: true, kind: 'batwing', swing: -1 }), W(-5, win), W(5, win)], n: [D(5, { w: 1.1 }), ...SA.HIGH.map((x) => W(x, high))], e: [W(2, win)] } });
  const [a, b, c, d] = SA.BAR; p.solid([a, F, b, c, F + SA.TOP, d], 'wood', null);
  // the back bar as the level's shelf was: its back, its ends, its boards, so a ball goes between them to the bottles
  const [x0, z0, x1, z1] = SA.SHELF; p.solid([x0, F, z0, x1, F + 2, z0 + 0.055], 'wood', null).solid([x0, F, z0, x0 + 0.06, F + 2, z1], 'wood', null).solid([x1 - 0.06, F, z0, x1, F + 2, z1], 'wood', null); for (const y of [0.08, 0.56, 1.04, 1.52]) p.solid([x0, F + y, z0, x1, F + y + 0.04, z1], 'wood', null);
  const R = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; let i = 0;
  for (const y of [1.56, 1.08]) for (let u = x0 + 0.24; u < x1 - 0.18; u += 0.24 + 0.2 * R(i, 1)) { i++; if (R(i, 2) < 0.12 || p.things.length >= 34) continue; p.things.push({ kind: 'bottle', x: u, y: F + y, z: z0 + 0.3, rot: 0, shelved: true }); }
  for (let u = a + 0.9; u < c - 0.3; u += 0.42 + 0.42 * R(i, 5)) { i++; if (u > 0.45 && u < 1.5) continue; p.things.push({ kind: R(i, 6) < 0.35 ? 'bottle' : 'glass', x: u, y: F + SA.TOP, z: -4.0 + 0.55 * (R(i, 7) - 0.5), rot: Math.round(360 * R(i, 8)) }); }
  p.at(f, 'potbelly', ...SA.STOVE, 0); p.at(f, 'piano', ...SA.PIANO, 180 + 90);
  for (const [x, z] of [[-5.2, -3.1], [2.2, -3.1], [6.9, -4.2]]) p.at(f, 'spittoon', x, z); p.put(f, 'saloon', 'picture', 'w', -1.6, { v: 3, big: 1.5 }); p.put(f, 'saloon', 'picture', 'w', 0.2, { v: 2 }); p.put(f, 'saloon', 'papers', 'e', 4.6, { v: 1 }); p.put(f, 'saloon', 'deer', 'w', 4.1); p.put(f, 'saloon', 'picture', 's', 2.3, { v: 1 }); p.put(f, 'saloon', 'pegs', 's', -2.2); p.put(f, 'saloon', 'mirror', 'e', 0.2);
  SA.LAMPS.forEach(([x, y, z, k], j) => p.lamp(x, F + y, z, { power: k, room: 'saloon', f: 0, ...(j ? { hang: SA.H - y } : { own: true, unseen: true }) }));
  return p.finish();
}
/** A floor on the ground is drawn a little above it, or the ground shows through; what a body feels stays at 0. */
const lift = (q, d) => { for (const r of q.rooms) { r.y += d; r.h -= d; } for (const k of q.look.pieces) k.y += d; };
export function freight() {
  const win = { w: 1.4, sill: 0.95, top: 2.05, curtain: 'none' }, high = { w: 1.4, sill: 3.0, top: 3.65, curtain: 'none' };
  const { p, f } = street('bw-freight', 'The freight office', { size: [22, 14], floor: 0, h: FR.H, ff: 1.8, coat: '#a69a83', trim: '#5f7a7c', rooms: (x, z) => ({ freight: [-x, -z, x, z, { wall: ['boards', '#f2ead6'], floor: ['plank', '#c2bbb0'], ceil: ['boards', '#b7a48a'], lamp: false }] }),
    holes: { s: [D(0, { w: 2.2, lock: 'iron', kind: 'barn', swing: -1 }), W(-6.5, win), W(6.5, win), ...FR.HIGH.s.map((x) => W(x, high))], w: [W(0, win), ...FR.HIGH.w.map((z) => W(z, high))], e: [W(0, win)] } });
  const [x0, z0, x1, z1] = FR.SHELF; p.solid([x1 - 0.055, 0, z0, x1, 2.2, z1], 'wood', null).solid([x0, 0, z0, x1, 2.2, z0 + 0.06], 'wood', null).solid([x0, 0, z1 - 0.06, x1, 2.2, z1], 'wood', null); for (const y of [0.08, 0.56, 1.04, 1.52, 2.0]) p.solid([x0, y, z0, x1, y + 0.04, z1], 'wood', null);
  const [a, y, b, h] = FR.LOAD; p.solid([a - h, y, b - h, a + h, y + 2 * h, b + h], 'wood', null);
  p.at(f, 'rug', 2.6, -4.1, 0, { w: 3.4, d: 2.4, v: 0 }); p.put(f, 'freight', 'deer', 'n', 0.55 - 1.15);
  for (const [k, x, z, r] of [['sack', -10.4, 5.9, 20], ['sack', -9.95, 6.3, 70], ['sack', -10.45, 5.4, 140], ['case', -8.9, -6.5, 0], ['bag', -8.1, -6.45, 10], ['case', 9.7, 6.4, 180], ['basket', 10.3, 5.9, 0], ['bucket', -2.0, 6.4, 0]]) p.at(f, k, x, z, r);
  for (const [x, yy, z, k] of FR.LAMPS) p.lamp(x, yy, z, { power: k, room: 'freight', f: 0, hang: FR.H - yy });
  p.at(f, 'safe', 1.75, -6.4, 0); const q = p.finish(); Object.assign(q.rooms[0].paint, { wood: '#6d8c90', dado: ['bead', '#7fa3aa', '#7fa3aa'], high: 1.2 }); lift(q, 0.018); return q;
}
export function store() {
  const win = { w: 1.1, sill: 0.95, top: 2.05, curtain: 'none' };
  const { p, f, F } = street('bw-store', 'The general store', { size: [10, 12], h: ST.H, ff: 1.5, porch: 2.2, coat: '#d3b67c', trim: '#f5e2c4', rooms: (x, z) => ({ store: [-x, -z, x, z, { wall: 'cream', dado: 'green', floor: ['plank', '#cdbfa8'], ceil: ['bead', '#a9b6ab'], lamp: false }] }),
    holes: { s: [D(0, { w: 1.3 }), W(-3, win), W(3, win)], n: [D(-2, { w: 1.1 })], w: [W(0, win)] } });
  const [a, b, c, d] = ST.BAR; p.solid([a, F, b, c, F + ST.TOP, d], 'wood', null);
  // the shelves as the level's own were: a back, ends, boards; a ball goes between them
  const [x0, z0, x1, z1] = ST.SHELF; p.solid([x1 - 0.055, F, z0, x1, F + 2, z1], 'wood', null); for (const z of [z0, z1 - 0.06]) p.solid([x0, F, z, x1, F + 2, z + 0.06], 'wood', null); for (const y of [...ST.ROWS, 1.96]) p.solid([x0, F + y, z0, x1, F + y + 0.04, z1], 'wood', null);
  const [q0, r0, q1, r1] = ST.BACK; p.solid([q0, F, r0, q1, F + 2.1, r1], 'wood', null);
  const R = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; let i = 0;
  for (const y of [1.56, 1.08]) for (let u = 2.2; u < 3.86; u += 0.2 + 0.12 * R(i, 1)) { i++; p.things.push({ kind: 'bottle', x: x0 + 0.24, y: F + y, z: u, rot: 0, shelved: true }); }
  for (const [z, x] of [[-4.2, 2.45], [-0.62, 2.35], [-0.42, 2.5]]) p.things.push({ kind: 'bottle', x, y: F + ST.TOP, z, rot: 40 });
  p.at(f, 'sacks', -4.2, -5.42, 0); for (const [k, x, z, t] of [['basket', -4.5, 1.2, 0], ['bucket', -4.5, 1.62, 0], ['bucket', -4.48, 2.02, 30], ['hatbox', 1.2, 5.5, 0], ['case', 4.4, 5.4, 90]]) p.at(f, k, x, z, t);
  for (const [x, y, z, k] of ST.LAMPS) p.lamp(x, F + y, z, { power: k, room: 'store', f: 0, hang: ST.H - y });
  const q = p.finish(); Object.assign(q.rooms[0].paint, { wood: '#7f9b86', high: 1.1 }); return q;
}
export function bank() {
  const win = { w: 1.1, sill: 0.95, top: 2.05, curtain: 'drape' };
  const { p, f } = street('bw-bank', 'The bank', { size: [12, 11], floor: 0, h: BA.H, ff: 1.0, mat: 'stone', style: 'stone', front: 'parapet', coat: '#f2e8d6', trim: '#5b4636', rooms: (x, z) => ({ bank: [-x, -z, x, z, { wall: ['plaster', '#a3b7ae'], dado: 'dark', ceil: ['plaster', '#d3cfbd'], lamp: false }] }),
    holes: { s: [D(0, { w: 1.3 }), W(-3.6, win), W(3.6, win)] } });
  const [a, b, c, d] = BA.BAR; p.solid([a, 0, b, c, BA.TOP, d], 'wood', null); p.solid([BA.VAULT[0], 0, BA.VAULT[1], BA.VAULT[2], 2.8, BA.VAULT[3] + 0.16], 'iron', null).solid([BA.BOXES[0], 0, BA.BOXES[1], BA.BOXES[2], 2.5, BA.BOXES[3]], 'wood', null).solid([BA.STAND[0], 0, BA.STAND[1], BA.STAND[2], 1.1, BA.STAND[3]], 'wood', null);
  p.at(f, 'desk', 3.75, -4.86, 0); p.at(f, 'clock', 5.6, -1.7, 270); p.at(f, 'safe', 5.35, -4.85, 0); p.at(f, 'palm', -5.35, 4.8); p.at(f, 'palm', 5.35, 4.8); p.at(f, 'bench', 5.52, 2.6, 270); p.at(f, 'spittoon', 5.5, 1.5);
  p.put(f, 'bank', 'picture', 'w', 0.2, { v: 2, big: 1.4 }); p.put(f, 'bank', 'papers', 'w', 2.6, { v: 0 }); p.put(f, 'bank', 'picture', 'e', 2.6, { v: 0, big: 1.5 }); p.put(f, 'bank', 'picture', 'n', 3.75, { v: 3 }); p.put(f, 'bank', 'papers', 'w', -3.0, { v: 1 });
  BA.LAMPS.forEach(([x, y, z, k], j) => p.lamp(x, y, z, { power: k, room: 'bank', f: 0, ...(j ? { hang: BA.H - y } : { own: true, unseen: true }) }));
  const q = p.finish(); lift(q, 0.018); Object.assign(q.rooms[0].paint, { wood: '#6a4431' }); return q;
}
export function assay() {
  const win = { w: 1.0, sill: 0.95, top: 2.05, curtain: 'none' };
  const { p, f, F } = street('bw-assay', 'The assay office', { size: [8, 8], h: AS.H, ff: 1.2, porch: 2.2, coat: '#a3a892', trim: '#f0dfc2', rooms: (x, z) => ({ assay: [-x, -z, x, z, { wall: 'cream', dado: 'green', floor: ['plank', '#b9b0a0'], ceil: ['bead', '#b4bbb2'], lamp: false }] }),
    holes: { s: [D(0, { w: 1.2 }), W(-2.6, win), W(2.6, win)], n: [W(2.2, { w: 1.5, sill: 1.95, top: 2.6, curtain: 'none' })] } }); // the high one: the evening sun
  const box = ([a, b, c, d], h, mat = 'wood') => p.solid([a, F, b, c, F + h, d], mat, null); box(AS.FIRE, 1.1, 'stone'); box(AS.BENCH, 0.92); box(AS.SHELF, 2.2); box(AS.MILL, 1.0, 'iron');
  const dk = p.at(f, 'flatdesk', 2.72, 2.35, 180); p.on(dk, ['lamp', 0.55, 0.1], ['register', -0.1, 0], ['bottle', -0.6, 0.1]); p.thing(f, 'chair', 2.72, 3.2, { rot: 175 }); p.at(f, 'sacks', 1.55, 3.45, 90); p.at(f, 'stool', -2.65, 0.4, 20); p.at(f, 'bucket', -2.0, -3.45, 0);
  for (const [x, y, z, k] of AS.LAMPS) p.lamp(x, F + y, z, { power: k, room: 'assay', f: 0, hang: AS.H - y }); p.lamp((AS.FIRE[0] + AS.FIRE[2]) / 2, F + 0.58, AS.FIRE[3] - 0.2, { kind: 'fire', room: 'assay', f: 0 });
  const q = p.finish(); Object.assign(q.rooms[0].paint, { wall: ['plaster', '#d3d6c8'], wood: '#4a6e73', dado: ['bead', '#4d7378', '#4d7378'], high: 1.05 }); return q;
}
export const MAKERS = { 'bw-stable': stable, 'bw-saloon': saloon, 'bw-freight': freight, 'bw-store': store, 'bw-bank': bank, 'bw-assay': assay };
export const plans = () => Object.fromEntries(Object.entries(MAKERS).map(([id, make]) => [id, { ...make(), drawn: true }]));
