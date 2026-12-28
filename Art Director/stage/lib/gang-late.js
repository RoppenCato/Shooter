// The two wanted men of the last levels, as far down as a printed bill shows them: Lazarus Pell, the undertaker of All
// Souls (coffins, a coach gun), and Enoch Tarr, the river man of Low Water (a diver, a harpoon gun). On the wanted man's body
// and face like the others (gang-bosses.js), for the engraving first (stage/engrave.html). The figures themselves wait for
// Robin's pick of the two towns; what is here is where they begin.   The looks are mine.   Virgil, AD, 2026-12-28.
//   pell   a stovepipe hat with crape round it and its ends down his back, lank grey hair, sockets like holes, a dead man's
//          collar, a black frock coat, and round his neck the tape he measures with; a white lily on his lapel
//   tarr   a sou'wester, an oilskin with a cape and its collar up, a beard in wet strings, the line across his chest and two
//          irons on his back; the water still runs off the brim
import * as THREE from 'three';
import { V, Frame, DEG, TAU, skin, lock, strap, cut, box, pipe, steps, smooth, lerp } from './outlaw-kit.js';
import { MEN, SKIN } from './outlaw-head.js';
import { button, coat, flat, fullBeard, longHair, sleeves } from './gang-bosses.js';
import { ironShape } from './harpoon/iron.js';

const { sin, cos, abs, sign, PI } = Math;
/** A cape on the shoulders, open in front from `a0` degrees: rings of [y, half its width, half its depth]. */
function cape(X, { c, lining, a0, rows, fold = 0.03, n = 9, tag = 'cape' }) {
  const N = 28; X.pile.tag = tag;
  for (const over of [false, true]) X.pile.add('cloth', skin(rows.map(([y, w, d], i) => steps(a0, 360 - a0, N).map((A) => { const a = A * DEG, s = sin(a), q = cos(a), f = (over ? 0.984 : 1) + (i > 1 ? fold * sin(a * n) * ((i - 1) / (rows.length - 2)) : 0); return V(sign(s) * abs(s) ** 0.86 * w * f, y, sign(q) * abs(q) ** 0.86 * d * f - 0.010); })), { open: true, crease: 32, over: !over }), over ? lining : c);
}

function pell(X) {
  const { pile, K, C, J, who } = X, c = '#2d2833', silk = '#19161d', ivory = '#e9e2d0', e = (y) => 26 - 2 * smooth(y, 0.98, 1.2) + 22 * smooth(y, 1.22, 1.5);
  coat(X, { c, lapel: silk, lining: '#3f3546', foot: 0.34, edge: e, tails: (y) => e(1) + 22 * (1 - smooth(y, 0.5, 1.0)), fold: 0.022 }); sleeves(X, { c, lapel: silk, linen: ivory });
  longHair(X, who, C.hair, C.hairLight, 0.13);
  // the collar: stiff, to the jaw, its two points standing; a black cravat tied broad and flat
  pile.tag = 'chest'; const high = (a) => 0.058 + 0.016 * Math.exp(-(((Math.min(a, 360 - a) - 16) / 13) ** 2));
  for (const over of [false, true]) pile.add('cloth', skin([0, 1].map((k) => steps(11, 349, 26).map((a) => K.at(a, 1.496, -0.004 - k * 0.010 + (over ? -0.004 : 0)).add(V(0, k * high(a), 0)))), { open: true, crease: 30, over }), over ? '#cfc6b2' : ivory);
  { const f = Frame.ways(K.at(0, 1.488, 0.018), V(0, 0.12, 1).normalize(), V(0, 1, 0)), put = (pts, col, z = 0) => pile.add('cloth', flat(pts.slice(1, -1).map((_, i) => [pts[0], pts[i + 1], pts[i + 2]].map(([x, y, q = 0]) => f.at(x, y, z + q))), V(0, 0, 1)), col);
    for (const s of [1, -1]) { put([[0, 0, 0.014], [s * 0.030, 0.024, 0.020], [s * 0.084, 0.032, 0.002], [s * 0.092, 0.002, 0], [s * 0.080, -0.030, 0.002], [s * 0.030, -0.018, 0.020]], silk); put([[s * 0.004, -0.008, 0.008], [s * 0.034, -0.014, 0.010], [s * 0.052, -0.118, -0.006], [s * 0.026, -0.104, -0.002], [s * 0.006, -0.122, -0.004]], '#221e28'); }
    pile.add('cloth', cut(new THREE.SphereGeometry(0.018, 8, 6).scale(1, 1.15, 0.8)).translate(0, 0.002, 0.018), '#2b2632', f); }
  // the tape he measures them with: round the neck, down both sides, a stroke at every inch
  const down = (s) => [[168, 1.505, 0.030], [120, 1.505, 0.030], [78, 1.492, 0.030], [52, 1.45, 0.034], [40, 1.38, 0.036], [34, 1.28, 0.034], [32, 1.18, 0.030], [31, 1.05, 0.028]].map(([a, y, l]) => [K.at(s * a, y, l), a > 70 ? V(0, 1, 0).lerp(K.out(s * a, y), 0.4).normalize() : K.out(s * a, y)]);
  pile.tag = 'body'; for (const s of [1, -1]) { const P = down(s), fine = steps(0, P.length - 1, 44).map((t) => { const i = Math.min(P.length - 2, Math.floor(t)), u = t - i; return [P[i][0].clone().lerp(P[i + 1][0], u), P[i][1].clone().lerp(P[i + 1][1], u).normalize()]; });
    pile.add('cloth', strap(fine, 0.024, 0.003), '#e6d8a8'); fine.slice(14).forEach(([p, o], i, all) => { if (i >= all.length - 1) return; const d = all[i + 1][0].clone().sub(p).normalize(), f = Frame.ways(p.clone().addScaledVector(o, 0.003), o, d), w = i % 4 ? 0.010 : 0.020; pile.add('cloth', box(w, 0.0034, 0.002).translate(0.012 - w / 2, 0, 0), '#1d1820', f); }); }
  // one white lily of the kind laid on a coffin, on his left lapel: a rolled leaf with a lip and a point, seen from its side
  { const f = Frame.ways(K.at(56, 1.345, 0.050), K.out(40, 1.33), V(0.30, 1, 0)), M = 12, row = [[0, 0.0045], [0.022, 0.0085], [0.046, 0.015], [0.066, 0.025], [0.078, 0.037], [0.080, 0.044]], at = (i, j, k) => { const a = (j / M) * TAU, [y, r] = row[i], u = i / 5; return V(cos(a) * r * k, y + 0.034 * u ** 3 * Math.max(0, cos(a - 0.7)) ** 2 - 0.012 * u ** 4 * Math.max(0, -cos(a - 0.7)), sin(a) * r * k * 0.9); };
    for (const over of [false, true]) pile.add('cloth', skin(row.map((_, i) => Array.from({ length: M }, (_, j) => at(i, j, over ? 0.94 : 1))), { over, crease: 40 }), over ? '#b9b09c' : '#f4efe0', f);
    pile.add('cloth', cut(pipe(0.0045, 0.0055, 0.058, 6)).translate(0, 0.064, 0), '#c09a45', f); pile.add('cloth', pipe(0.0045, 0.0045, 0.12, 5).translate(0, -0.058, 0), '#6d7c55', f);
    for (const over of [false, true]) pile.add('cloth', skin(steps(0, 1, 6).map((t) => [-1, 0, 1].map((u) => V(-0.010 - 0.062 * t + u * 0.004, -0.085 + 0.115 * t - 0.03 * t * t + u * 0.020 * sin(PI * Math.min(1, 0.1 + 0.9 * t)), 0.004 + (u ? 0 : -0.006)))), { open: true, over, flat: true }), '#46543a', f); }
  // crape round the hat, half its height, tied behind; its two ends hang to his shoulder blades
  { pile.tag = 'hat'; const f = X.hatFrame, at = (a, h, k) => V(0.0845 * k * sin(a), h, 0.104 * k * cos(a)); pile.add('cloth', skin([[0.030, 1.03], [0.036, 1.055], [0.070, 1.045], [0.092, 1.06], [0.124, 1.03]].map(([h, k], i) => Array.from({ length: 24 }, (_, j) => at((j / 24) * TAU, h + 0.004 * sin(j * 1.9 + i), k)))), (p, n, i) => (i % 7 < 2 ? '#2e2935' : '#1b1820'), f);
    for (const [x, w, long, t] of [[0.026, 0.050, 0.40, 0.3], [-0.030, 0.046, 0.32, -0.2]]) { const rows = steps(0, 1, 8).map((k) => { const y = 0.085 - long * k, z = -0.118 - 0.075 * sin(PI * Math.min(1, k * 0.85)) - 0.012 * sin(k * 9); return [-1, 0, 1].map((u) => V(x + (0.075 * k) * sign(x) + u * w * (0.5 + 0.25 * k), y + (k === 1 && u ? -0.03 * u * sign(t) : 0), z + (u ? 0 : -0.010) + 0.006 * sin(k * 7 + u))); }); for (const over of [false, true]) pile.add('cloth', skin(rows, { open: true, over, crease: 20 }), (p, n, i) => (i % 5 < 2 ? '#2e2935' : '#1b1820'), f); } }
}

function tarr(X) {
  const { pile, K, C, J, who } = X, oil = '#8d783c', dark = '#5f4f2a', e = (y) => (y < 1.44 ? -5 : -5 + 14 * smooth(y, 1.44, 1.5)), shade = (p, n, i) => (i % 13 === 4 ? '#a18b4b' : i % 7 === 2 ? '#7b6734' : oil);
  coat(X, { c: oil, lapel: dark, lining: '#4a4030', foot: 0.36, edge: (y) => e(y) + 0.01, tails: (y) => 3 + 16 * (1 - smooth(y, 0.5, 0.98)), fold: 0.018, collar: 'stand', trim: dark }); sleeves(X, { c: oil, lapel: dark, linen: '#4b5358' });
  longHair(X, who, C.hair, C.hairLight, 0.10);
  cape(X, { c: shade, lining: '#4a4030', a0: 9, rows: [[1.515, 0.104, 0.098], [1.47, 0.164, 0.128], [1.405, 0.240, 0.170], [1.32, 0.280, 0.188], [1.235, 0.296, 0.198]], fold: 0.022, n: 7 });
  // the collar turned up round his jaw, open in front
  pile.tag = 'chest'; for (const over of [false, true]) pile.add('cloth', skin([0, 0.5, 1].map((k) => steps(24, 336, 20).map((a) => K.at(a, 1.500, 0.010 + k * (0.030 + 0.016 * cos((a - 180) * DEG)) + (over ? -0.005 : 0)).add(V(0, k * (0.086 - 0.018 * cos((a - 180) * DEG)), 0)))), { open: true, crease: 30, over }), over ? '#4a4030' : (p, n, i) => (i % 9 < 2 ? '#a18b4b' : oil));
  // toggles of bone on their loops
  pile.tag = 'body'; for (const y of [1.195, 1.085]) for (const s of [1]) { const f = Frame.ways(K.at(2, y, 0.022), K.out(2, y), V(0, 1, 0)); pile.add('cloth', cut(pipe(0.0075, 0.0075, 0.062, 7).rotateZ(PI / 2)), '#e2d6b8', f); for (const q of [1, -1]) pile.add('cloth', box(0.034, 0.0065, 0.005).translate(q * 0.046, 0.004 * q, -0.004), '#3a2c22', f); }
  // the beard in wet strings, and his hair stuck to his cheeks
  fullBeard(X, who, C.hair, C.hairLight, { down: 0.045, square: 0.35, out: 0.012 });
  { const grey = [C.hair, C.hairLight, '#6b665c']; pile.tag = 'head'; [[3, 2, 118, 13], [15, -2, 92, 12], [-11, 0, 104, 12], [28, -9, 74, 11], [-25, -6, 86, 12], [39, -20, 52, 10], [-38, -18, 58, 10], [-3, 7, 84, 9], [21, 4, 66, 8]].forEach(([x, z, len, w], i) => pile.add('cloth', lock([[x, 30, 86 + z], [x * 1.1, 2, 104 + z], [x * 1.02, -len * 0.5, 103 + z], [x * 0.92 + (i % 2 ? 4 : -3), -len, 94 + z * 1.4]], [[0, w * 0.5, w * 0.8], [0.35, w * 0.42, w * 0.72], [0.7, w * 0.26, w * 0.42], [1, 0.8, 0.8]], 1, { n: 6, steps: 7, strands: 0.8, crease: 36 }), (p, n, k) => grey[k % 8 === 2 ? 1 : i % 3], J.head)); }
  // the line: three turns over his right shoulder and across to his left hip, an iron hook on it
  const over = (k) => [[-172, 1.30, 0.034], [-168, 1.42, 0.034], [-120, 1.512, 0.044], [-74, 1.50, 0.050], [-46, 1.44, 0.060], [-24, 1.355, 0.066], [0, 1.27, 0.066], [26, 1.175, 0.060], [52, 1.08, 0.050], [74, 1.0, 0.044]].map(([a, y, l], i) => { const d = (k - 1) * 0.024; return K.at(a, y - d * (i > 2 ? 0.9 : 0.2), l + (k === 1 ? 0.006 : 0)).add(V(i < 4 ? -d : 0, 0, i < 4 ? d * 0.6 : 0)); });
  pile.tag = 'body'; for (let k = 0; k < 3; k++) { const path = new THREE.CatmullRomCurve3(over(k)); pile.add('cloth', new THREE.TubeGeometry(path, 60, 0.0115, 6), (p, n, i) => ((Math.floor(i / 12) + (i >> 1) % 6) % 3 ? '#cbb27a' : '#8a7447')); }
  // two irons on his back, their barbs over his left shoulder
  { pile.tag = 'chest'; const G = ironShape(THREE, 6), col = G.attributes.color, k = new THREE.Color(), tint = (p, n, i) => '#' + k.fromBufferAttribute(col, i * 3).getHexString(); for (const [x, y, z, lean, back] of [[0.225, 1.925, -0.175, 0.20, 0.10], [0.115, 1.865, -0.190, 0.07, 0.10]]) pile.add('cloth', G.clone().rotateZ(0.5), tint, Frame.ways(V(x, y, z), V(lean, 1, -back).normalize(), V(0, 0, 1))); }
  // what runs off the brim
  { pile.tag = 'hat'; const f = X.hatFrame, R = C.brim; for (const [a, s] of [[0.55, 0.85], [-0.95, 0.9], [1.9, 0.9], [-1.75, 0.7]]) { const w = 1 + (R.reach(a) - 1), x = 0.0845 * w * sin(a), z = 0.104 * w * cos(a), y = R.lift(a, 1); pile.add('cloth', cut(new THREE.SphereGeometry(0.0062 * s, 7, 5).scale(1, 1, 1)).translate(x, y - 0.024 * s, z), '#e8f0ee', f); pile.add('cloth', cut(new THREE.ConeGeometry(0.0056 * s, 0.018 * s, 7)).translate(x, y - 0.012 * s, z), '#e8f0ee', f); } }
}

const SOU = { reach: (a) => 1.42 + 0.98 * ((1 - cos(a)) / 2) ** 1.25, lift: (a, k) => { const b = (1 - cos(a)) / 2; return 0.012 * k * (1 - b) - (0.030 + 0.085 * b) * k * k * smooth(b, 0.02, 0.6) - 0.012 * k * abs(sin(a)); } };
export const LATE = [
  { name: 'pell', who: { ...MEN.lean, wide: 0.80, jaw: 0.72, noseLong: 9, nose: 0.98, bent: 0, brow: 1.3, chin: 0.86, squint: 1.02, gaunt: 1, muzzle: 0.86, hollow: 1.15 }, tone: { ...SKIN.lean, base: '#a39a90', light: '#b9b1a6', warm: '#988a84', dark: '#3b333f', line: '#1c1622', lip: '#6b5a60', stubble: '#a0978f', hair: '#8f8b88', white: '#d8d4c8', iris: '#a9b8b6' }, C: { hair: '#8b8784', hairLight: '#b9b5ae', shirt: '#e6dfcf', vest: '#231f29', vestBack: '#1b1820', trousers: '#2b2731', hat: '#1b1820', band: '#1b1820', brass: '#b9a06a', chain: '#b9a06a', boot: '#17141a' },
    hat: { opts: { reach: () => 1.50, lift: (a, k) => 0.026 * k ** 1.5 * sin(a) ** 2 - 0.010 * k * cos(a) ** 2, under: [0.5], over: [0.55], pit: 0, pinch: 0, crown: [[0.004, 1.0, 1.0], [0.036, 0.99, 0.99], [0.040, 0.98, 0.98], [0.12, 0.965, 0.965], [0.20, 0.97, 0.97], [0.262, 1.0, 1.0], [0.268, 0.98, 0.98]] } }, wear: pell, sleeves: false, scarf: false, lip: false, girth: 1.02, slim: [0.90, 0.92, 0.92] },
  { name: 'tarr', who: { ...MEN.portrait, wide: 1.0, jaw: 1.08, chin: 1.12, nose: 1.14, bent: -3, brow: 1.35, squint: 0.80, gaunt: 0.2 }, tone: { ...SKIN.portrait, base: '#97806f', light: '#aa9382', warm: '#957468', hair: '#4d483f', stubble: '#8a7c6e', white: '#cfcabb', iris: '#7fa3a0' }, C: { hair: '#575147', hairLight: '#8b8474', shirt: '#4b5358', vest: '#4b5358', trousers: '#4c4a3a', hat: '#8d783c', band: '#5f4f2a', boot: '#2f2a24', brim: SOU },
    hat: { opts: { ...SOU, under: [0.35, 0.7], over: [0.35, 0.7], pit: -0.008, pinch: 0, crown: [[0.004, 1.02, 1.02], [0.036, 1.03, 1.02], [0.040, 1.02, 1.01], [0.080, 0.94, 0.93], [0.108, 0.70, 0.71], [0.120, 0.36, 0.38]] } }, wear: tarr, sleeves: false, scarf: false, vest: false, girth: 1.2, slim: [1.02, 1.06, 1.04] },
];
