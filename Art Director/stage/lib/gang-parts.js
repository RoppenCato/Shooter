// The gang's wardrobe: number 1, "Cut from planes" (Robin's pick, 2026-12-24), taken apart into pieces that go together in
// many ways ("Make some variations to them so they dont all look the same when spawned random"): four coats, five hats,
// three faces, sleeves, belts, beards. Every piece is built round the one skeleton (gang-rig.js) and carries no colour of its
// own, only which thing it is (its slot) and how light: the colours are chosen when a man is dressed (outlaws.js).
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Body, V, Frame, DEG, TAU, sleeve, skin, hand, revolver, hat, boot, strap, plate, cut, box, pipe, steps, smooth, lerp, clamp, TRIGGER_HAND, table } from './outlaw-kit.js';
import { MEN, headNet, onFace } from './outlaw-head.js';
import { BIND as J, LEN as LENS, carry } from './gang-rig.js';

import { SLOTS } from './gang-dress.js';
export { SLOTS };
const SLOT = Object.fromEntries(SLOTS.map((s, i) => [s, i]));
const FLESH = new Set(['skin', 'lip', 'socket', 'white', 'iris']);

/** A part being cut: shapes with their slot, their lightness (1 as the slot's colour is), and the bones that carry them. */
export class Part {
  constructor() { this.list = []; }
  /** c: 'slot', ['slot', lightness], or fn(place, facing, triangle) giving either. by: a name of CARRY or a function. */
  add(g, c, by, m = null, o = {}) {
    g = g.index ? g.toNonIndexed() : g.clone();
    if (m) { const M = m instanceof Frame ? m.matrix() : m; g.applyMatrix4(M); if (M.determinant() < 0) for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], n = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let q = 0; q < n; q++) { const t = a.array[i * n + q]; a.array[i * n + q] = a.array[(i + 1) * n + q]; a.array[(i + 1) * n + q] = t; } } }
    if (!o.smooth || !g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count, col = new Float32Array(n * 4), si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), p = V(), q = V();
    if (!g.attributes.uv || o.nouv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    for (let i = 0; i < n; i += 3) {
      p.set(0, 0, 0); q.set(0, 0, 0); for (let k = 0; k < 3; k++) { p.x += pos.getX(i + k) / 3; p.y += pos.getY(i + k) / 3; p.z += pos.getZ(i + k) / 3; q.x += nor.getX(i + k); q.y += nor.getY(i + k); q.z += nor.getZ(i + k); }
      const w = typeof c === 'function' ? c(p, q.normalize(), i / 3) : c, [slot, tone] = Array.isArray(w) ? w : [w, 1]; if (!(slot in SLOT)) throw new Error('no slot ' + slot);
      for (let k = 0; k < 3; k++) { col.set([SLOT[slot] / 255, tone / 2, FLESH.has(slot) ? 1 : 0, 1], (i + k) * 4); const l = carry(by, V(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k))); l.forEach(([b, s], j) => { si[(i + k) * 4 + j] = b; sw[(i + k) * 4 + j] = s; }); }
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    g.clearGroups(); g.morphAttributes = {}; g.userData = { fine: !!o.fine }; this.list.push(g); return this;
  }
  build() { return mergeGeometries(this.list, false); }
  /** Without its small things (buttons, spurs, buckles), for the man far off. */
  plain() { const l = this.list.filter((g) => !g.userData.fine); return l.length ? mergeGeometries(l, false) : null; }
}

const tones = (slot, k = [1, 0.95, 1.05]) => (p, n, i) => [slot, k[[0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 1, 1, 2, 2][i % 14]]];
const knob = (r, h, seg = 6) => cut(pipe(r * 0.85, r, h, seg).rotateX(Math.PI / 2));
/** A flat shape laid on a place that faces `n`. */
const tri = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => v.toArray()), 3)); return g; };

const CHEST = [[0.77, 0.040, 0.020, 0.060, 2, 0], [0.86, 0.158, 0.092, 0.126, 2.6, 0], [0.96, 0.164, 0.110, 0.114, 2.8, 0], [1.06, 0.156, 0.112, 0.100, 2.8, 0], [1.2, 0.172, 0.126, 0.112, 2.8, 0], [1.32, 0.184, 0.130, 0.124, 2.8, -0.004], [1.40, 0.168, 0.112, 0.120, 2.6, -0.008], [1.46, 0.120, 0.082, 0.096, 2.3, -0.012], [1.505, 0.072, 0.058, 0.070, 2, -0.014]];
const COAT = [[0.30, 0.285, 0.235, 0.290, 2.2, -0.02], [0.55, 0.245, 0.200, 0.240, 2.3, -0.01], [0.80, 0.208, 0.160, 0.185, 2.5, -0.004], [0.98, 0.182, 0.134, 0.138, 2.6, 0], [1.08, 0.178, 0.134, 0.128, 2.6, 0], [1.2, 0.190, 0.144, 0.134, 2.7, 0], [1.32, 0.202, 0.148, 0.144, 2.7, -0.004], [1.40, 0.186, 0.130, 0.138, 2.5, -0.008], [1.46, 0.140, 0.100, 0.114, 2.3, -0.012], [1.505, 0.090, 0.078, 0.090, 2, -0.014]];
const B = new Body(J, CHEST), K = new Body(J, COAT);
const by = (a) => 0.945 + 0.030 * Math.sin(a * DEG); // the gun belt: low on the gun's side
const ways = (S, a, y, lift, up = V(0, 1, 0)) => Frame.ways(S.at(a, y, lift), S.out(a, y), up);

const LEG = [[-0.06, 0.082, 0.098, 0.078, 0.072, 2.2], [0.2, 0.090, 0.090, 0.086, 0.076, 2.2], [0.55, 0.076, 0.080, 0.076, 0.072, 2.1], [0.85, 0.070, 0.062, 0.066, 0.064, 2.1], [1.0, 0.072, 0.058, 0.064, 0.062, 2.1], [1.15, 0.062, 0.062, 0.062, 0.060, 2.1], [1.32, 0.060, 0.066, 0.060, 0.058, 2.1]];
const SHAFT = [[1.24, 0.062, 0.066, 0.062, 0.060, 2], [1.25, 0.074, 0.070, 0.070, 0.068, 2.1], [1.45, 0.066, 0.072, 0.066, 0.064, 2.1], [1.75, 0.052, 0.054, 0.052, 0.050, 2.1], [1.93, 0.056, 0.052, 0.050, 0.048, 2.1], [2.05, 0.058, 0.052, 0.048, 0.046, 2.1]];
const LONG = [[1.0, 0.072, 0.058, 0.064, 0.062, 2.1], [1.15, 0.064, 0.064, 0.064, 0.062, 2.1], [1.45, 0.064, 0.068, 0.064, 0.062, 2.1], [1.75, 0.062, 0.062, 0.060, 0.058, 2.1], [1.90, 0.072, 0.064, 0.062, 0.060, 2.1], [2.02, 0.078, 0.068, 0.064, 0.062, 2.1]];
const legs = [['L', J.legL, J.footL, 1], ['R', J.legR, J.footR, -1]], arms = [['L', J.armL, J.handL], ['R', J.armR, J.handR]];

function feet(P, spurs) {
  for (const [s, , F] of legs) {
    const b = boot({ n: 6, flat: true, len: 0.30, wide: 0.98 }), f = 'foot' + s; P.add(b.vamp, tones('boot'), f, F); P.add(b.sole, 'ink', f, F); P.add(b.heel, 'ink', f, F);
    if (!spurs) continue;
    P.add(skin([[-0.050, 0.02], [-0.046, -0.06], [0, -0.115], [0.046, -0.06], [0.050, 0.02]].map(([x, z]) => [V(x * 0.98, 0.052, z), V(x * 1.12, 0.052, z * 1.05), V(x * 1.12, 0.064, z * 1.05), V(x * 0.98, 0.064, z)]), { flat: true }), 'steel', f, F, { fine: true });
    P.add(box(0.008, 0.010, 0.036).translate(0, 0.056, -0.134), 'steel', f, F, { fine: true }); P.add(cut(plate(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, r = i % 2 ? 0.009 : 0.021; return [r * Math.cos(a), r * Math.sin(a)]; }), 0.004)).rotateY(Math.PI / 2).translate(0, 0.056, -0.158), 'brass', f, F, { fine: true });
  }
}
const seat = (P) => P.add(B.cloth(steps(-180, 180, 10), [0.77, 0.81, 0.86, 0.96, 1.03], { flat: true, lift: 0.002 }), tones('trousers'), 'body');

/** The rows of a sleeve laid evenly, so its stripes are of one width. */
const stripes = (rows, t0, t1, n) => steps(t0, t1, n).map((t) => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] < t) i++; const a = rows[i], b = rows[i + 1], k = clamp((t - a[0]) / (b[0] - a[0])); return a.map((v, j) => (j ? lerp(v, b[j], k) : t)); });
const PARTS = {
  // ---- from the belt down
  'legs-boots': (P) => { seat(P); for (const [s, L] of legs) { P.add(sleeve(L, LEG, 7, { flat: true, soft: 0.1, fold: (a, t) => 0.005 * Math.sin(a * 2 + t * 8) }), tones('trousers'), 'leg' + s); P.add(sleeve(L, SHAFT, 7, { flat: true, soft: 0.1 }), tones('boot'), 'leg' + s); } feet(P, true); },
  'legs-long': (P) => { seat(P); for (const [s, L] of legs) P.add(sleeve(L, [...LEG.slice(0, 4), ...LONG], 7, { flat: true, soft: 0.1, fold: (a, t) => 0.005 * Math.sin(a * 2 + t * 8) + (t > 1.7 ? 0.006 * Math.sin(t * 38) : 0) }), (p, n, i) => (p.y < 0.19 ? ['trousers', 1.14] : tones('trousers')(p, n, i)), 'leg' + s); feet(P, false); },
  chaps: (P) => { // hide worn over the legs, its outer edge cut in points
    for (const [s, L, , k] of legs) {
      const rows = [[0.02, 0.100, 0.108, 0.096, 0.086, 2.2], [0.5, 0.092, 0.092, 0.092, 0.084, 2.1], [1.0, 0.086, 0.070, 0.080, 0.076, 2.1], [1.4, 0.086, 0.084, 0.084, 0.076, 2.1], [1.86, 0.092, 0.080, 0.086, 0.078, 2.1]];
      P.add(sleeve(L, rows, 8, { flat: true, soft: 0.1, fold: (a, t) => 0.004 * Math.sin(a * 3 + t * 6) }), tones('leather', [1, 0.93, 1.07]), 'leg' + s);
      for (let i = 0; i < 9; i++) { const y = 0.80 - i * 0.075, x = k * (0.185 + 0.018 * Math.sin(i)), z = 0.012; P.add(tri(V(x - k * 0.02, y + 0.034, z), V(x - k * 0.02, y - 0.034, z), V(x + k * 0.052, y - 0.052, z - 0.006)), ['leather', i % 2 ? 0.84 : 1.0], 'leg' + s, null, { fine: true }); P.add(tri(V(x - k * 0.02, y - 0.034, z), V(x - k * 0.02, y + 0.034, z), V(x + k * 0.052, y - 0.052, z - 0.006)), ['leather', 0.8], 'leg' + s, null, { fine: true }); }
    }
  },
  belt: (P) => {
    P.add(strap(steps(0, 360, 14).slice(0, 14).map((a) => [B.at(a, by(a), 0.014), B.out(a, by(a))]), 0.056, 0.008, { loop: true, flat: true }), 'leather', 'hips');
    const f = ways(B, 0, by(0), 0.025); P.add(cut(plate([[-0.038, -0.018], [-0.03, -0.027], [0.03, -0.027], [0.038, -0.018], [0.038, 0.018], [0.03, 0.027], [-0.03, 0.027], [-0.038, 0.018]], 0.008, 0.003)), 'brass', 'hips', f);
    P.add(cut(plate([[-0.012, 0], [0, -0.014], [0.012, 0], [0, 0.014]], 0.004)).translate(0, 0, 0.005), 'dark', 'hips', f, { fine: true });
    for (const a of [18, 26, 34, 42, 50, -18, -26, -34]) P.add(box(0.010, 0.036, 0.010), 'brass', 'hips', ways(B, a, by(a), 0.026), { fine: true });
  },
  holster: (P) => {
    const f = Frame.ways(B.at(-80, 0.905, 0.042), B.out(-80, 0.93), V(0.06, 1, 0.12)), on = (p) => [['hips', 0.6], ['thighR', 0.4]];
    P.add(cut(plate([[-0.052, 0.05], [-0.01, 0.075], [0.046, 0.058], [0.05, 0.0], [0.034, -0.12], [0.018, -0.205], [-0.018, -0.205], [-0.036, -0.12], [-0.05, -0.02]], 0.042, 0.010)), 'leather', on, f);
    P.add(cut(plate([[-0.056, 0.0], [0.055, 0.006], [0.054, -0.020], [-0.052, -0.026]], 0.050, 0.004)), 'dark', on, f, { fine: true });
  },
  bandolier: (P) => { // a belt of cartridges from his left shoulder to his right hip
    const line = steps(0, 1, 9).map((t) => { const a = lerp(38, -62, t), y = lerp(1.455, 1.04, t); return [K.at(a, y, 0.010), K.out(a, y)]; }), back = steps(0, 1, 9).map((t) => { const a = lerp(142, 242, t), y = lerp(1.455, 1.04, t); return [K.at(a, y, 0.010), K.out(a, y)]; });
    P.add(strap(line, 0.050, 0.007, { flat: true }), 'leather', 'body'); P.add(strap(back, 0.050, 0.007, { flat: true }), 'leather', 'body');
    for (let t = 0.1; t < 0.95; t += 0.075) { const a = lerp(38, -62, t), y = lerp(1.455, 1.04, t), q = lerp(38, -62, t + 0.02), r = lerp(1.455, 1.04, t + 0.02), w = K.at(q, r).sub(K.at(a, y)); P.add(box(0.012, 0.044, 0.012), 'brass', 'body', Frame.ways(K.at(a, y, 0.022), K.out(a, y), K.out(a, y).cross(w)), { fine: true }); }
  },

  // ---- a prisoner's: no gun, no belt, no hat; county stripes round the whole of him
  'shirt-jail': (P) => { P.add(B.cloth(steps(-180, 180, 14), steps(0.835, 1.495, 12), { flat: true, lift: (a, y, i, j) => 0.012 + 0.012 * smooth(y, 0.98, 0.84) + (i % 2 ? 0.004 : 0) + (j % 2 ? 0.005 : -0.002) }), (p, n, i) => [Math.floor((p.y - 0.835) / 0.055) % 2 ? 'stripe' : 'shirt', tones('shirt', [1, 0.94, 1.05])(p, n, i)[1]], 'body'); for (const y of [1.36, 1.24, 1.12]) P.add(knob(0.010, 0.005), 'dark', 'body', ways(B, 0, y, 0.020), { fine: true }); },
  'sleeves-jail': (P) => {
    const arm = [[-0.85, 0.052, 0.052, 0.056, 0.056, 2], [-0.35, 0.066, 0.062, 0.066, 0.066, 2.2], [0.02, 0.070, 0.062, 0.066, 0.066, 2.2], [0.3, 0.063, 0.059, 0.063, 0.063, 2], [0.72, 0.060, 0.057, 0.060, 0.060, 2], [1.2, 0.058, 0.055, 0.059, 0.059, 2], [1.6, 0.060, 0.056, 0.060, 0.060, 2], [1.84, 0.058, 0.054, 0.058, 0.058, 2.1]], rows = [arm[0], ...stripes(arm, -0.35, 1.84, 13), [1.85, 0.040, 0.038, 0.042, 0.042, 2.1]];
    for (const [s, L] of arms) P.add(sleeve(L, rows, 7, { flat: true, soft: 0.14, fold: (a, t) => 0.005 * Math.sin(a * 2 + t * 11) * smooth(t, 0, 0.3) }), (p, n, i) => { const o = V(Math.abs(p.x) - LENS.shoulderW, p.y - LENS.shoulderY, 0), t = (o.x - o.y) * 0.707; return [Math.floor((t + 0.6) / 0.05) % 2 ? 'stripe' : 'shirt', tones('shirt', [1, 0.94, 1.05])(p, n, i)[1]]; }, 'arm' + s);
  },
  'legs-jail': (P) => { const k = tones('trousers'), way = (p, n, i) => [Math.floor((p.y + 0.0) / 0.0555) % 2 ? 'stripe' : 'shirt', k(p, n, i)[1]]; const Q = { add: (g, c, ...r) => P.add(g, way, ...r) }; seat(Q); const all = [...LEG.slice(0, 4), ...LONG]; for (const [s, L] of legs) P.add(sleeve(L, [all[0], ...stripes(all, all[1][0], all.at(-1)[0], 14)], 7, { flat: true, soft: 0.1, fold: (a, t) => 0.005 * Math.sin(a * 2 + t * 8) }), way, 'leg' + s); feet(P, false); },
  'hand-open': (P) => { const { g, m } = hand(J.handR, { f: [[30, 40, 24, 2], [36, 46, 28, 0], [42, 50, 30, -2], [48, 54, 32, -4]], t: [14, 5, 0, 20, 26] }, { elbow: J.armR.b, which: 'cut', flat: true, size: 1.03 }); P.add(g, tones('skin'), 'handR', m); },
  'crown': (P) => { const az = [0, 40, 80, 120, 160, 200, 240, 280, 320, 360], rows = [40, 58, 76].map((el, i) => az.map((a, j) => headNet(MEN.portrait, [a], 1, () => (i ? el : el - (a > 90 && a < 270 ? 12 : j % 2 ? 6 : -3)), [6, 13, 15][i] + (j % 2 ? 3 : 0))[0][0].add(J.head.o))), top = headNet(MEN.portrait, [0], 1, () => 90, 14)[0][0].add(J.head.o); rows.push(az.map(() => top.clone())); P.add(skin(rows, { open: true, flat: true }), tones('hair', [1, 0.86, 1.12]), 'head'); },
  'cap-jail': (P) => { const at = (el, a, off) => headNet(MEN.portrait, [a], 1, () => el, off)[0][0].add(J.head.o), az = [0, 40, 80, 120, 160, 200, 240, 280, 320, 360], rows = [[34, 10], [46, 13], [58, 15], [74, 16]].map(([el, off]) => az.map((a) => at(el + (a > 90 && a < 270 ? 0 : 6), a, off))), top = at(90, 0, 16); rows.push(az.map(() => top.clone())); P.add(skin(rows, { open: true, flat: true }), (p, n, i) => { const e = Math.atan2(p.y - J.head.o.y - 0.06, Math.hypot(p.x, p.z - J.head.o.z)) ; return [Math.floor((e + 1) / 0.22) % 2 ? 'stripe' : 'shirt', tones('shirt', [1, 0.94, 1.05])(p, n, i)[1]]; }, 'hat'); },

  // ---- the chest
  'front': (P) => { // what shows in an open coat
    P.add(B.cloth(() => [-62, -30, -1, 1, 30, 62], [0.99, 1.08, 1.2, 1.30], { flat: true, lift: 0.006, bend: (a, y, i) => (i === 3 ? 1.24 + 0.2 * Math.abs(a) / 62 : i === 0 ? y - (Math.abs(a) > 20 && Math.abs(a) < 40 ? 0.03 : 0) : y) }), tones('vest'), 'body');
    shirtFront(P); buttons(P);
  },
  'vest': (P) => { // the waistcoat alone, all the way round, over a shirt
    const open = (y) => (y < 1.235 ? 1 : 1 + 44 * smooth(y, 1.235, 1.46)), ys = [0.985, 1.08, 1.2, 1.31, 1.40, 1.462];
    P.add(skin(ys.map((y, i) => { const list = [0, 0.09, 0.2, 0.31, 0.42, 0.5, 0.58, 0.69, 0.8, 0.91, 1].map((t) => lerp(open(y), 360 - open(y), t)); return list.map((a, j) => B.at(a, y - (i === 0 && (j === 1 || j === 9) ? 0.036 : 0), 0.012 + (j % 2 ? 0.003 : -0.002))); }), { open: true, flat: true }), (p, n, i) => (p.z < -0.02 ? ['vest', 0.86] : tones('vest')(p, n, i)), 'body');
    P.add(B.cloth(steps(-180, 180, 12), [1.18, 1.30, 1.40, 1.46, 1.50], { flat: true, lift: 0.003 }), tones('shirt'), 'body'); shirtFront(P); buttons(P, 0.018);
    P.add(cut(plate([[-0.03, -0.009], [0.03, -0.009], [0.03, 0.009], [-0.03, 0.009]], 0.005)), 'brass', 'body', ways(B, 180, 1.06, 0.018), { fine: true });
  },
  'shirt': (P) => { // a shirt and braces
    P.add(B.cloth(steps(-180, 180, 14), [0.97, 1.05, 1.13, 1.24, 1.34, 1.41, 1.46, 1.50], { flat: true, lift: (a, y, i, j) => 0.006 + (i % 2 ? 0.006 : 0) + (j % 2 ? 0.004 : -0.002) }), tones('shirt', [1, 0.94, 1.05]), 'body'); shirtFront(P, 0.012);
    for (const s of [1, -1]) { const fr = steps(0, 1, 6).map((t) => { const a = s * lerp(26, 36, t), y = lerp(0.99, 1.45, t); return [B.at(a, y, 0.017), B.out(a, y)]; }), bk = steps(0, 1, 6).map((t) => { const a = s * lerp(172, 142, t), y = lerp(0.99, 1.45, t); return [B.at(a, y, 0.017), B.out(a, y)]; }); for (const l of [fr, bk]) P.add(strap(l, 0.030, 0.005, { flat: true }), 'dark', 'body'); P.add(knob(0.011, 0.006), 'brass', 'body', ways(B, s * 26, 1.0, 0.026), { fine: true }); }
  },
  'neck': (P) => { const ringAt = (y, x, f, b, z) => Array.from({ length: 9 }, (_, j) => { const a = (j / 9) * TAU; return V(Math.sin(a) * x, y, Math.cos(a) * (Math.cos(a) > 0 ? f : b) + z); }); P.add(skin([ringAt(1.43, 0.070, 0.056, 0.070, -0.012), ringAt(1.49, 0.060, 0.050, 0.064, -0.010), ringAt(1.545, 0.058, 0.050, 0.064, -0.006), ringAt(1.60, 0.056, 0.046, 0.062, -0.002)], { flat: true }), tones('skin', [0.94, 0.9, 0.97]), 'neck'); },

  // ---- the coats
  'duster': (P) => coat(P, 0.31),
  'jacket': (P) => coat(P, 0.80),
  'poncho': (P) => {
    const N = 16, ys = [1.50, 1.455, 1.39, 1.28, 1.14, 1.0], w = [0.090, 0.150, 0.232, 0.292, 0.318, 0.330], d = [0.082, 0.118, 0.160, 0.186, 0.200, 0.210];
    for (const over of [false, true]) {
      const rings = ys.map((y, i) => Array.from({ length: N }, (_, j) => { const a = (j / N) * TAU, s = Math.sin(a), c = Math.cos(a), f = 1 + (i > 1 ? (j % 2 ? 0.035 : -0.030) * (i - 1) / 2 : 0), point = i === 5 ? -0.12 * Math.max(0, Math.cos(2 * a)) + 0.05 * Math.abs(s) : 0, k = over ? 0.985 : 1; return V(Math.sign(s) * Math.abs(s) ** 0.86 * w[i] * f * k, y + point, Math.sign(c) * Math.abs(c) ** 0.9 * d[i] * f * k - 0.012); }));
      const at = (p) => { const y = p.y + 0.055 * Math.cos(2 * Math.atan2(p.x, p.z)); return (y > 1.055 && y < 1.10) || (y > 1.175 && y < 1.21) ? 'stripe' : 'blanket'; };
      // cut in more rows where the stripes run, so their edges are straight
      const list = []; for (let i = 0; i < ys.length - 1; i++) { const n = [1, 2, 2, 4, 4][i]; for (let k = 0; k < n; k++) list.push(rings[i].map((p, j) => p.clone().lerp(rings[i + 1][j], k / n))); } list.push(rings[ys.length - 1]);
      P.add(skin(list, { flat: true, over }), over ? ['lining', 0.9] : (p, n, i) => [at(p), tones('blanket')(p, n, i >> 1)[1]], 'cape');
    }
  },

  // ---- the arms
  'sleeves-coat': (P) => {
    const arm = [[-0.85, 0.054, 0.052, 0.058, 0.058, 2], [-0.35, 0.070, 0.066, 0.070, 0.070, 2.2], [0.02, 0.076, 0.066, 0.070, 0.070, 2.2], [0.3, 0.066, 0.060, 0.064, 0.064, 2], [0.45, 0.071, 0.064, 0.068, 0.068, 2], [0.62, 0.060, 0.058, 0.060, 0.060, 2], [0.76, 0.067, 0.062, 0.064, 0.064, 2], [0.95, 0.064, 0.054, 0.060, 0.060, 2], [1.1, 0.062, 0.056, 0.060, 0.060, 2], [1.5, 0.050, 0.048, 0.052, 0.052, 2]];
    const cuff = [[1.46, 0.052, 0.050, 0.052, 0.052, 2], [1.47, 0.066, 0.062, 0.064, 0.064, 2.2], [1.80, 0.070, 0.066, 0.068, 0.068, 2.2], [1.81, 0.050, 0.048, 0.050, 0.050, 2.2]];
    for (const [s, L] of arms) { P.add(sleeve(L, arm, 7, { flat: true, soft: 0.12, fold: (a, t) => 0.006 * Math.sin(a * 2 + t * 9) * smooth(t, 0, 0.3) }), tones('coat'), 'arm' + s); P.add(sleeve(L, cuff, 7, { flat: true, soft: 0.12 }), 'lapel', 'arm' + s); P.add(sleeve(L, [[1.6, 0.036, 0.034, 0.040, 0.040, 2], [1.9, 0.036, 0.034, 0.041, 0.041, 2.2], [1.94, 0.030, 0.028, 0.036, 0.036, 2.2]], 7, { flat: true, soft: 0.12 }), 'shirt', 'arm' + s); }
  },
  'sleeves-shirt': (P) => {
    const arm = [[-0.85, 0.050, 0.050, 0.054, 0.054, 2], [-0.35, 0.064, 0.060, 0.064, 0.064, 2.2], [0.02, 0.068, 0.060, 0.064, 0.064, 2.2], [0.3, 0.060, 0.056, 0.060, 0.060, 2], [0.5, 0.066, 0.060, 0.063, 0.063, 2], [0.72, 0.056, 0.054, 0.056, 0.056, 2], [0.95, 0.060, 0.052, 0.058, 0.058, 2], [1.2, 0.054, 0.052, 0.056, 0.056, 2], [1.45, 0.056, 0.054, 0.058, 0.058, 2], [1.72, 0.046, 0.044, 0.050, 0.050, 2.1], [1.75, 0.036, 0.035, 0.042, 0.042, 2.2], [1.92, 0.037, 0.035, 0.042, 0.042, 2.2]];
    for (const [s, L] of arms) { P.add(sleeve(L, arm, 7, { flat: true, soft: 0.14, fold: (a, t) => 0.006 * Math.sin(a * 2 + t * 11) * smooth(t, 0, 0.3) }), tones('shirt', [1, 0.94, 1.05]), 'arm' + s); P.add(sleeve(L, [[0.55, 0.064, 0.060, 0.063, 0.063, 2], [0.63, 0.063, 0.060, 0.062, 0.062, 2]], 7, { flat: true }), 'dark', 'arm' + s, null, { fine: true }); }
  },
  'sleeves-rolled': (P) => {
    const up = [[-0.85, 0.050, 0.050, 0.054, 0.054, 2], [-0.35, 0.064, 0.060, 0.064, 0.064, 2.2], [0.02, 0.068, 0.060, 0.064, 0.064, 2.2], [0.3, 0.060, 0.056, 0.060, 0.060, 2], [0.5, 0.064, 0.060, 0.062, 0.062, 2], [0.8, 0.057, 0.055, 0.057, 0.057, 2]], roll = [[0.78, 0.054, 0.052, 0.054, 0.054, 2], [0.80, 0.068, 0.062, 0.065, 0.065, 2], [1.0, 0.066, 0.060, 0.064, 0.064, 2], [1.01, 0.046, 0.044, 0.046, 0.046, 2]], bare = [[0.8, 0.042, 0.040, 0.043, 0.043, 2], [1.0, 0.045, 0.041, 0.046, 0.046, 2.1], [1.18, 0.045, 0.042, 0.048, 0.048, 2.1], [1.5, 0.036, 0.036, 0.041, 0.041, 2.1], [1.8, 0.026, 0.027, 0.033, 0.033, 2.2], [2.02, 0.022, 0.023, 0.031, 0.030, 2.3]];
    for (const [s, L] of arms) { P.add(sleeve(L, up, 7, { flat: true, soft: 0.14, fold: (a, t) => 0.006 * Math.sin(a * 2 + t * 11) * smooth(t, 0, 0.3) }), tones('shirt', [1, 0.94, 1.05]), 'arm' + s); P.add(sleeve(L, roll, 7, { flat: true, soft: 0.14 }), ['shirt', 1.1], 'arm' + s); P.add(sleeve(L, bare, 7, { flat: true, soft: 0.14 }), tones('skin'), 'arm' + s); }
  },
  'hand-gun': (P) => { const { g, m } = hand(J.handR, TRIGGER_HAND, { elbow: J.armR.b, which: 'cut', flat: true, size: 1.03 }); P.add(g, tones('skin'), 'handR', m); },
  'hand-loose': (P) => { const { g, m } = hand(J.handL, { f: [[34, 44, 24, 2], [40, 50, 28, 0], [46, 54, 30, -2], [52, 58, 32, -4]], t: [14, 5, 0, 20, 26] }, { left: true, elbow: J.armL.b, which: 'cut', flat: true, size: 1.03 }); P.add(g, tones('skin'), 'handL', m); },
  'hand-grip': (P) => { const { g, m } = hand(J.handL, { f: [[52, 62, 30, 1], [55, 64, 32, 0], [58, 66, 34, -1], [62, 68, 36, -2]], t: [34, 4, -30, 18, 22] }, { left: true, elbow: J.armL.b, which: 'cut', flat: true, size: 1.03 }); P.add(g, tones('skin'), 'handL', m); },

  // ---- the head
  'face-broad': (P) => face(P, MEN.portrait), 'face-lean': (P) => face(P, MEN.lean),
  'mask': (P) => {
    const who = { ...MEN.portrait, bent: 0 }, RM = [-180, -140, -104, -74, -50, -32, -15, 0, 15, 32, 50, 74, 104, 140, 180], top = (az) => { const a = Math.abs(az); return a < 20 ? -10.5 - a * 0.14 : a < 60 ? -13.3 - (a - 20) * 0.02 : -14.1 - (a - 60) * 0.13; };
    const net = headNet(who, RM, 5, (i, az) => [top(az), -20, -31, -44, -58][i] - (i ? Math.max(0, Math.abs(az) - 60) * 0.1 : 0), 6.5).map((r) => r.map((p) => p.add(J.head.o)));
    net.forEach((r, i) => r.forEach((p, j) => { if (i && i < 4) p.addScaledVector(p.clone().sub(J.head.at(0, 0.09, 0)).setY(0).normalize(), (j % 2 ? 0.0045 : -0.002) * (Math.abs(RM[j]) > 40 ? 2 : 1)); }));
    const hang = (y, r, z, tip) => RM.map((az, j) => { const a = az * DEG, f = Math.max(0, Math.cos(a)); return J.chest.at(Math.sin(a) * r * (1 - tip * 0.55 * f), y - tip * 0.115 * f ** 3, Math.cos(a) * r + z * f + (j % 2 ? 0.006 : -0.004)); });
    P.add(skin([...net, hang(0.262, 0.084, 0.018, 0), hang(0.226, 0.104, 0.030, 0.55), hang(0.212, 0.108, 0.034, 1)].reverse(), { flat: true }), tones('scarf'), 'mask'); knot(P);
  },
  'scarf': (P) => { // round the neck, its point on the chest
    const RM = steps(-180, 180, 14), ringAt = (y, r, z, tip) => RM.map((az, j) => { const a = az * DEG, f = Math.max(0, Math.cos(a)); return J.chest.at(Math.sin(a) * r * (1 - tip * 0.5 * f), y - 0.02 * f - tip * 0.13 * f ** 3, Math.cos(a) * r * (Math.cos(a) > 0 ? 0.98 : 1.05) - 0.010 + z * f + (j % 2 ? 0.005 : -0.003)); });
    P.add(skin([ringAt(0.285, 0.064, 0, 0), ringAt(0.288, 0.082, 0, 0), ringAt(0.262, 0.096, 0.004, 0), ringAt(0.236, 0.100, 0.018, 0.5), ringAt(0.218, 0.098, 0.034, 1)].reverse(), { flat: true }), tones('scarf'), 'neck'); knot(P);
  },
  'moustache': (P) => { for (const s of [1, -1]) { const at = (x, y, o) => onFace(MEN.portrait, s * x, y, o).add(J.head.o), a = [[-1, 60, 5], [12, 61, 7], [24, 55, 7], [34, 44, 6], [40, 30, 4]], b = [[-1, 49, 7], [12, 47, 10], [22, 42, 9], [30, 34, 7], [40, 30, 4]], g = []; for (let i = 0; i < 4; i++) { const [p, q, r, t] = [at(...a[i]), at(...a[i + 1]), at(...b[i]), at(...b[i + 1])]; g.push(...(s > 0 ? [tri(p, r, q), tri(q, r, t)] : [tri(p, q, r), tri(q, t, r)])); } g.forEach((x, i) => P.add(x, ['hair', i % 2 ? 0.86 : 1.1], 'head')); } },
  'beard': (P) => { // a full beard, cut as four rows of planes
    const RM = [-100, -76, -52, -30, -12, 12, 30, 52, 76, 100], rows = [(a) => -17 - 7 * smooth(Math.abs(a), 60, 0) - (Math.abs(a) < 20 ? 0 : 0), () => -33, () => -48, () => -64];
    const net = headNet(MEN.portrait, RM, 4, (i, az) => rows[i](az), 7).map((r, i) => r.map((p, j) => { const q = p.add(J.head.o); if (i > 0) q.z += (j % 2 ? 0.006 : -0.001) + i * 0.004; if (i === 3) q.y -= 0.03 * smooth(Math.abs(RM[j]), 90, 10) + (j % 2 ? 0.012 : 0); return q; }));
    P.add(skin(net.reverse(), { open: true, flat: true }), (p, n, i) => ['hair', [1, 0.86, 1.12][i % 3]], 'head'); PARTS.moustache(P);
  },
  'hair-short': (P) => P.add(skin([48, 8, -26].map((el) => [96, 128, 158, 180, 202, 232, 264].map((az) => headNet(MEN.portrait, [az], 1, () => el, 4)[0][0].add(J.head.o))).reverse(), { open: true, flat: true }), tones('hair', [1, 0.86, 1.1]), 'head'),
  'hair-long': (P) => { const net = [48, 8, -28, -52].map((el, i) => [84, 112, 146, 180, 214, 248, 276].map((az, j) => { const p = headNet(MEN.portrait, [az], 1, () => Math.max(el, -34), 5 + i * 3)[0][0].add(J.head.o); if (i === 3) { p.y = 1.475 + (j % 2 ? 0.02 : 0); p.z = Math.min(p.z, 0) * 1.02 - 0.012; } return p; })); P.add(skin(net.reverse(), { open: true, flat: true }), tones('hair', [1, 0.86, 1.1]), 'neck'); },

  // ---- the hats
  'hat-wide': (P) => lid(P, { reach: (a) => 2.18 + 0.10 * Math.cos(a) ** 2, lift: (a, k) => 0.012 * k * k * Math.abs(Math.sin(a)) ** 3 - 0.012 * k * Math.max(0, Math.cos(a)) ** 2 - 0.010 * k * Math.max(0, -Math.cos(a)), pinch: 0.42, pit: 0.036, crown: [[0.004, 1.0, 1.0], [0.04, 0.98, 0.98], [0.09, 0.92, 0.93], [0.125, 0.80, 0.84, 0.02]] }),
  'hat-tall': (P) => lid(P, { reach: () => 1.72, lift: (a, k) => 0.050 * k * k * Math.abs(Math.sin(a)) ** 2 - 0.016 * k * Math.cos(a) ** 2, pinch: 0.30, pit: 0.045, crown: [[0.004, 1.0, 1.0], [0.05, 0.99, 0.99], [0.115, 0.96, 0.96], [0.160, 0.82, 0.86, 0.028]] }),
  'hat-bowler': (P) => lid(P, { reach: () => 1.36, lift: (a, k) => 0.022 * k * k + 0.012 * k * Math.abs(Math.sin(a)), pinch: 0, pit: -0.012, crown: [[0.004, 1.0, 1.0], [0.04, 1.03, 1.02], [0.082, 0.92, 0.92], [0.112, 0.60, 0.62]] }),
  'hat-slouch': (P) => lid(P, { reach: (a) => 2.02 + 0.16 * Math.max(0, Math.cos(a - 0.5)), lift: (a, k) => -0.050 * k * k * (0.45 + 0.55 * Math.cos(a - 0.5) ** 2) + 0.028 * k * Math.max(0, -Math.sin(a)) ** 2, pinch: 0.2, pit: 0.03, crown: [[0.004, 1.0, 1.0], [0.045, 0.99, 0.98], [0.085, 0.86, 0.90], [0.106, 0.62, 0.70, 0.012]] }),
  'hat-peak': (P) => lid(P, { reach: () => 2.42, lift: (a, k) => 0.046 * k ** 3 + 0.010 * k * Math.abs(Math.sin(a)), pinch: 0.12, pit: -0.02, crown: [[0.004, 1.0, 1.0], [0.05, 0.92, 0.92], [0.12, 0.66, 0.68], [0.170, 0.40, 0.42]] }),
};

function shirtFront(P, lift = 0) {
  P.add(B.cloth([-58, -26, 0, 26, 58], [1.18, 1.30, 1.42, 1.50], { flat: true, lift: 0.001 + lift }), tones('shirt'), 'body');
  P.add(B.cloth([-3.4, 3.4], [1.22, 1.30, 1.40], { flat: true, lift: 0.005 + lift }), ['shirt', 0.76], 'body', null, { fine: true });
}
function buttons(P, o = 0.010) {
  for (const y of [1.03, 1.105, 1.18]) P.add(knob(0.0095, 0.006), 'brass', 'body', ways(B, 0, y, o), { fine: true });
  P.add(strap(steps(0, 1, 5).map((t) => { const a = lerp(3, 44, t), y = lerp(1.105, 1.08, t) - 0.036 * Math.sin(Math.PI * t); return [B.at(a, y, o + 0.004), B.out(a, y)]; }), 0.007, 0.004, { flat: true }), 'brass', 'body', null, { fine: true });
}
function knot(P) { const kn = J.chest.at(0, 0.245, -0.122); for (const s of [1, -1]) { const o = [[0, 0.012], [s * 0.035, 0.028], [s * 0.075, -0.045], [s * 0.05, -0.06], [0, -0.012]]; P.add(cut(plate(s > 0 ? o : o.reverse(), 0.012, 0.002)), ['scarf', 0.94], 'chest', new Frame(kn)); } }

/** The coat: open in front, slit behind, deeper folds towards the hem. foot: how low it reaches. */
function coat(P, foot) {
  const long = foot < 0.6, deep = (y) => (long ? 0.030 * (1 - smooth(y, 0.35, 1.0)) : 0.010 * (1 - smooth(y, 0.8, 1.0))) + 0.003;
  const panel = (a0, a1, n, ys, o = {}) => skin(ys.map((y, i) => steps(a0(y), a1(y), n).map((a, j) => K.at(a, y + (o.hem && i === 0 ? o.hem(j) : 0), (j % 2 ? 1 : -1) * deep(y) * (o.k ?? 1) * (j === 0 || j === n ? 0.3 : 1) + (o.lift ?? 0)))), { open: true, flat: true, over: o.over });
  const edge = (y) => 31 - 6 * smooth(y, 0.98, 1.2) + 24 * smooth(y, 1.24, 1.5), edgeR = (y) => edge(y) + (long ? 30 : 14) * (1 - smooth(y, 0.62, 1.0)), low = long ? [0.31, 0.44, 0.57, 0.70, 0.83, 0.93, 0.99] : [0.80, 0.88, 0.94, 0.99], high = [0.99, 1.09, 1.2, 1.31, 1.40, 1.46, 1.505];
  const hem = (j) => [0, 0.025, -0.01, 0.03, 0.005, 0.02, -0.015][j % 7] * (long ? 1 : 0.35);
  for (const over of [false, true]) {
    const c = over ? tones('lining') : tones('coat'), lift = over ? -0.004 : 0;
    P.add(panel(edge, () => 177, 9, low, { hem, over, lift }), c, 'coat'); P.add(panel(() => 183, (y) => 360 - edgeR(y), 8, low, { hem, over, lift }), c, 'coat');
    if (!over) P.add(panel(edge, (y) => 360 - edge(y), 16, high, { over, lift, k: 0.8 }), c, 'body');
  }
  P.add(skin([0, 1].map((k) => steps(50, 310, 8).map((a) => K.at(a, 1.488, 0.004 + k * 0.022).add(V(0, k * (0.052 + 0.02 * Math.cos((a - 180) * DEG)), 0)))), { open: true, flat: true }), tones('lapel'), 'chest');
  P.add(skin([0, 1].map((k) => steps(50, 310, 8).map((a) => K.at(a, 1.488, k * 0.018).add(V(0, k * (0.052 + 0.02 * Math.cos((a - 180) * DEG)), 0)))), { open: true, flat: true, over: true }), 'lining', 'chest');
  for (const s of [1, -1]) {
    const p = (a, y, l) => K.at(s * a, y, l), T = (a, b, c) => (s > 0 ? tri(a, b, c) : tri(a, c, b)), e = (y) => edge(y) - 1, A = p(e(1.06), 1.06, 0.010), D = p(e(1.30), 1.30, 0.016), E = p(e(1.44), 1.44, 0.014), F = p(e(1.33) + 32, 1.335, 0.022), G = p(e(1.37) + 25, 1.375, 0.018), H = p(e(1.42) + 34, 1.43, 0.022), I = p(e(1.49) + 5, 1.49, 0.012);
    P.add(T(A, F, D), 'lapel', 'body'); P.add(T(D, F, G), ['lapel', 1.06], 'body'); P.add(T(D, G, E), ['lapel', 0.94], 'body'); P.add(T(E, H, I), ['lapel', 1.16], 'body');
    for (const y of [1.0, 1.12]) P.add(knob(0.013, 0.007), 'brass', 'body', ways(K, s * (edge(y) + 9), y, 0.008), { fine: true });
    if (s > 0 || !long) P.add(cut(plate([[-0.062, 0.02], [0.062, 0.026], [0.056, -0.03], [0, -0.042], [-0.056, -0.034]], 0.010, 0.003)), 'lapel', 'coat', Frame.ways(K.at(s * 64, long ? 0.86 : 0.90, 0.020), K.out(s * 66, 0.86), V(0, 1, 0.2)), { fine: true });
  }
  // the marks of the gouge: long dark slivers where the cloth pulls
  for (const [a0, y0, a1, y1, w] of [[70, 1.34, 38, 1.12, 5], [-70, 1.34, -40, 1.12, 5], [120, 1.36, 160, 1.12, 5], [112, 1.24, 150, 1.0, 4], [-120, 1.36, -160, 1.12, 5], [-112, 1.24, -150, 1.0, 4], [172, 1.42, 178, 1.05, 3]]) { const m = K.at((a0 + a1) / 2 + w, (y0 + y1) / 2, 0.011), n = K.at((a0 + a1) / 2 - w, (y0 + y1) / 2, 0.011), a = K.at(a0, y0, 0.010), b = K.at(a1, y1, 0.010), out = K.out((a0 + a1) / 2, 1.2); for (let [x, y, z] of [[a, m, n], [b, n, m]]) { if (y.clone().sub(x).cross(z.clone().sub(x)).dot(out) < 0) [y, z] = [z, y]; P.add(tri(x, y, z), ['lapel', 0.62], 'body', null, { fine: true }); } }
}

/** A whole face in planes; what covers it lies over it. */
function face(P, man) {
  const who = { ...man, bent: man.bent * 0.6 }, O = J.head.o, R = [-135, -96, -66, -44, -30, -17, -7, 7, 17, 30, 44, 66, 96, 135], T = [44, 28, 17, 11, 4, -4, -11, -17, -23, -29, -36, -46, -60];
  const net = headNet(who, R, T.length, (i) => T[i]).map((r) => r.map((p) => p.add(O)));
  P.add(skin(net.reverse(), { open: true, flat: true }), (p, n, i) => { const y = (p.y - O.y) * 1000, z = p.z - O.z, x = Math.abs(p.x) * 1000; if (z < 0.004 && y > 58) return ['hair', 0.95]; const k = tones('skin')(p, n, i)[1]; return ['skin', y < 62 && y > 4 && z > 0.01 ? k * 0.84 : x > 24 && x < 52 && y > 74 && y < 98 ? k * 0.93 : k]; }, 'head');
  P.add(skin([44, 0, -28, -50].map((el) => [135, 158, 180, 202, 225].map((az) => headNet(who, [az], 1, () => el)[0][0].add(O))).reverse(), { open: true, flat: true }), (p) => (p.y - O.y < 0.045 ? ['skin', 0.88] : ['hair', 0.92]), 'head');
  for (const s of [1, -1]) { const e = cut(plate([[-0.012, 0.030], [0.006, 0.033], [0.013, 0.016], [0.004, -0.018], [-0.008, -0.016]], 0.010, 0.002)); P.add(e, ['skin', 0.9], 'head', Frame.ways(V(s * 0.066 * who.wide, 0.100, -0.006).add(O), V(s, 0, 0.35), V(0, 1, 0)), { fine: true }); }
  const lay = (pts, off, c, fine = true, both = true) => { for (const s of both ? [1, -1] : [1]) { const q = pts.map(([x, y]) => onFace(who, s * x, y, off).add(O)), l = []; for (let i = 1; i < q.length - 1; i++) l.push(...(s > 0 ? [q[0], q[i], q[i + 1]] : [q[0], q[i + 1], q[i]])); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap((v) => v.toArray()), 3)); g.computeVertexNormals(); const n = g.attributes.normal; let z = 0; for (let i = 0; i < n.count; i++) z += n.getZ(i); if (z < 0) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; } } P.add(g, c, 'head', null, { fine }); } };
  // the eye wide enough to be awake: the first ones looked sleepy
  lay([[14, 110], [24, 104], [40, 105], [50, 113], [46, 121.5], [30, 125], [17, 121.5]], 1.6, 'socket', false);
  lay([[16.5, 112], [25, 106.6], [38, 107], [47, 114], [38, 120.4], [24, 119.6]], 2.8, 'white');
  lay([[26, 107.2], [35, 107.4], [37.4, 113.4], [35.4, 120.0], [26.4, 119.6], [24.4, 112.8]], 4.6, 'iris'); lay([[28.4, 109.4], [33.0, 109.4], [34.0, 113.6], [32.6, 118], [28.6, 118], [27.6, 113.6]], 6.2, 'ink'); lay([[26.6, 114.6], [29.4, 114.6], [29.4, 117.2], [26.6, 117.2]], 7.6, 'white');
  lay([[13.5, 113.4], [24, 120.4], [38, 121.4], [50.5, 115.2], [48, 119.6], [37, 124.4], [23, 123.4]], 8.6, 'ink');
  lay([[7, 118.5], [21, 125], [38, 130], [55, 122.5], [53, 132], [37, 139], [20, 135], [7, 128.5]], 6.4, 'hair', false); // the brow
  lay([[-24, 43], [-10, 45.2], [0, 44], [10, 45.2], [24, 42.6], [12, 40.6], [0, 41], [-12, 40.8]], 3.2, 'ink', true, false); lay([[-15, 38.5], [0, 39], [15, 38.5], [9, 33.5], [-9, 33.5]], 3.0, 'lip', true, false); // the mouth
  lay([[16, 80], [19, 74], [33, 50], [30, 47]], 2.2, ['skin', 0.72]); // the fold beside it
}
function lid(P, o) {
  const f = new Frame(J.head.at(0, 0.147, -0.012), new THREE.Quaternion().setFromEuler(new THREE.Euler(-2 * DEG, 0, 2 * DEG))), H = hat({ n: 12, flat: true, rx: 0.088, rz: 0.106, under: [0.5], over: [0.4], ...o });
  P.add(H.g, tones('hat', [1, 0.94, 1.07]), 'hat', f); const w = o.crown[1];
  P.add(skin([[0.004, 1.035], [0.034, 1.0 + (w[1] - 1) * 0.8 + 0.025]].map(([h, s]) => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * TAU; return V(0.088 * s * Math.sin(a), h, 0.106 * s * Math.cos(a)); })), { flat: true }), 'band', 'hat', f);
}

export const NAMES = Object.keys(PARTS);
/**
 * A light copy for far off: points nearer to each other than `cell` metres become one, and what falls flat is left out.
 * A triangle keeps its own colour. At 24 m a cell of 4 cm is one point on the screen.
 */
export function thin(g, cell = 0.04) {
  const P = g.attributes.position, S = g.attributes.skinIndex, W = g.attributes.skinWeight, n = P.count, sums = new Map(), key = new Array(n);
  for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = key[i] = `${Math.round(x / cell)},${Math.round(y / (cell * 1.5))},${Math.round(z / cell)},${S.getX(i)}`; let c = sums.get(k); if (!c) sums.set(k, (c = { p: V(), n: 0, i })); c.p.x += x; c.p.y += y; c.p.z += z; c.n++; }
  const keep = [], seen = new Set(); for (const c of sums.values()) c.p.multiplyScalar(1 / c.n);
  for (let i = 0; i < n; i += 3) { const k = [key[i], key[i + 1], key[i + 2]]; if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) continue; const [a, b, c] = k.map((q) => sums.get(q).p), ar = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2; if (ar < cell * cell * 0.10) continue; const id = [k.join('|'), k.slice(1).concat(k[0]).join('|'), [k[2], k[0], k[1]].join('|')].sort()[0]; if (seen.has(id)) continue; seen.add(id); keep.push(i); }
  if (keep.length < 4) return null;
  const out = new THREE.BufferGeometry(); for (const [name, at] of Object.entries(g.attributes)) { const q = at.itemSize, A = new at.array.constructor(keep.length * 3 * q); keep.forEach((i, t) => { for (let k = 0; k < 3; k++) { const src = name === 'skinIndex' || name === 'skinWeight' ? sums.get(key[i + k]).i : i + k; for (let j = 0; j < q; j++) A[(t * 3 + k) * q + j] = at.array[src * q + j]; if (name === 'position') { const p = sums.get(key[i + k]).p; A.set([p.x, p.y, p.z], (t * 3 + k) * q); } } }); out.setAttribute(name, new THREE.BufferAttribute(A, q, at.normalized)); }
  out.computeVertexNormals(); return out;
}
/** Every part of the wardrobe: { name: { near, far } } as geometries in the bind stance. */
export function cutAll(names = NAMES) { const out = {}; for (const n of names) { const P = new Part(); PARTS[n](P); const near = P.build(), plain = P.plain(); out[n] = { near, far: (plain && thin(plain, /hand|face|mask|scarf|hair|beard|moust/.test(n) ? 0.030 : 0.045)) ?? plain ?? near }; } return out; }
export { table, clamp };

// ------------------------------------------------------------------------------------------------- the guns they carry
/** The guns, low, in the space of the 'gun' bone: metres, the bore along +z, y up, the hand behind the zero. muzzle: how far the end of the barrel is. */
export function cutGuns() {
  const C = { steel: '#39424e', edge: '#7f8a96', dark: '#0e0c10', wood: '#5a3320', brass: '#a8803c' }, out = {};
  const make = (name, muzzle, build) => { const l = [], add = (g, c) => { g = cut(g); const n = g.attributes.position.count, col = new Float32Array(n * 4), k = new THREE.Color(); for (let i = 0; i < n; i += 3) { const nz = g.attributes.normal.getZ(i), h = typeof c === 'function' ? c(nz) : c; k.set(C[h] ?? h); for (let j = 0; j < 3; j++) col.set([k.r, k.g, k.b, 0], (i + j) * 4); } for (const a of Object.keys(g.attributes)) if (!['position', 'normal'].includes(a)) g.deleteAttribute(a); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); l.push(g); }; build(add); const g = mergeGeometries(l, false); g.scale(0.001, 0.001, 0.001); out[name] = { g, muzzle }; };
  const S = (outline, w) => plate(outline, w, 1).rotateY(-Math.PI / 2), tube = (r, z0, z1, y = 0, x = 0, n = 6, r1 = r) => new THREE.CylinderGeometry(r1, r, z1 - z0, n).rotateX(Math.PI / 2).translate(x, y, (z0 + z1) / 2);
  make('six-shooter', 0.165, (add) => {
    const list = []; revolver({ add: (p, g, c, m) => list.push([g, c, m]) }, 'x', new Frame(V()), C);
    for (const [g0, c, m] of list) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.computeVertexNormals(); const f = typeof c === 'function' ? (nz) => c(null, { z: nz }) : c; add(g, f); }
  });
  const stock = (add, end, drop, w = 30) => { add(S([[-40, 10], [-70, 6], [-120, -14], [end, -14 - drop * 0.25], [end - 6, -20 - drop], [-150, -62 - drop * 0.2], [-92, -44], [-52, -36], [-40, -30]], w), 'wood'); };
  const guard = (add, z0 = -98) => { const o = [[-2, -34], [-12, -62], [-36, -66], [-52, -58], [z0, -72], [z0 - 22, -62], [z0 - 14, -54]], i = [[-10, -36], [-17, -56], [-35, -59], [-50, -44]]; add(S([...o, [-52, -46], [-44, -34]], 9), 'steel'); void i; };
  make('rifle', 0.62, (add) => { // a lever gun with its magazine under the barrel
    add(S([[62, 16], [-40, 16], [-52, 4], [-52, -34], [54, -34], [62, -26]], 27), 'brass'); add(S([[60, 21], [-30, 21], [-40, 15], [60, 15]], 20), 'steel'); add(S([[-40, 14], [-52, 30], [-60, 30], [-54, 8]], 9), 'edge');
    stock(add, -372, 58); add(S([[-366, -30], [-380, -30], [-386, -82], [-372, -82]], 32), 'brass'); guard(add);
    add(tube(10.5, 60, 620, 3, 0, 6, 9), (z) => (z > 0.6 ? 'edge' : 'steel')); add(tube(8, 60, 560, -17), 'steel'); add(S([[60, 6], [60, -27], [320, -25], [324, 4]], 33), 'wood'); add(tube(16, 318, 332, -8, 0, 6), 'brass'); add(S([[596, 12], [600, 24], [612, 24], [614, 12]], 4), 'edge');
  });
  make('sawn-off', 0.27, (add) => { // two barrels cut off short, the stock cut to a grip
    add(S([[30, 16], [-34, 18], [-48, 6], [-48, -34], [26, -36], [36, -20]], 38), 'steel'); for (const s of [1, -1]) { add(tube(13.5, 30, 270, 2, s * 13, 7, 12.5), (z) => (z > 0.6 ? 'edge' : 'steel')); add(new THREE.CircleGeometry(9.6, 7).translate(s * 13, 2, 270.6), 'dark'); add(S([[-34, 16], [-48, 34], [-56, 32], [-50, 8]], 8).translate(s * 10, 0, 0), 'edge'); }
    add(S([[34, -2], [34, -34], [150, -28], [176, -6]], 40), 'wood'); add(S([[-36, 8], [-70, 6], [-112, -14], [-152, -52], [-176, -98], [-152, -112], [-112, -78], [-74, -44], [-46, -34], [-36, -30]], 32), 'wood');
    { const o = [[-4, -36], [-12, -60], [-34, -64], [-54, -44], [-46, -34]]; add(S(o, 8), 'steel'); }
  });
  make('sharps', 0.84, (add) => { // one round at a time: a long eight-sided barrel, a block that falls, a glass as long as the barrel, hide round its wrist
    add(S([[64, 17], [-34, 17], [-50, 6], [-52, -34], [56, -36], [66, -22]], 32), 'steel'); add(S([[44, 8], [10, 8], [10, -40], [44, -40]], 34), 'edge'); add(S([[-24, 14], [-34, 40], [-46, 42], [-44, 12]], 9).translate(-17, 0, 0), 'edge');
    stock(add, -392, 66, 34); add(S([[-384, -30], [-399, -30], [-406, -92], [-391, -92]], 36), 'brass'); guard(add, -110);
    add(tube(14.5, 60, 840, 4, 0, 8, 11.5), (z) => (z > 0.6 ? 'edge' : 'steel')); add(new THREE.CircleGeometry(6.4, 7).translate(0, 4, 840.6), 'dark'); add(S([[64, 6], [64, -30], [330, -25], [346, -8], [338, 5]], 38), 'wood'); add(tube(17, 336, 350, -8, 0, 7), 'brass');
    add(tube(8.6, -70, 560, 45, 0, 7), 'brass'); add(tube(12, -92, -66, 45, 0, 7), 'steel'); add(tube(11.5, 552, 580, 45, 0, 7), 'steel'); add(new THREE.CircleGeometry(9, 7).translate(0, 45, 580.6), '#9fd6dc'); for (const z of [-20, 470]) add(S([[z, 14], [z + 16, 14], [z + 14, 54], [z + 2, 54]], 12), 'steel');
    for (const [z, y, r] of [[-86, -22, 25], [-99, -27, 26], [-112, -32, 27], [196, -11, 23.5], [210, -11, 23.5], [224, -11, 23]]) add(tube(r, z - 5, z + 5, y, 0, 8), '#e4d6b4'); // hide, wound on wet
  });
  return out;
}
