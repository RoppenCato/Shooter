// Abel Marten, the trapper of Silver Stair (Wade, GD's name): the seventh wanted man, on the body and the bones of the others
// (gang-wanted.js, gang-rig.js). White on white, so that he can be gone in the snow, and dark where you must find him again:
//   a coat of white pelts to his shins, row over row; a grey wolf over his head, its ears up, its mask over his brow
//   two snowshoes crossed on his back, traps on a chain at his belt, frost in a black beard, the one red thing round his neck
//   a long buffalo rifle that takes one round at a time ('sharps', cut in gang-parts.js)
// The look is mine.   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { V, Frame, DEG, TAU, skin, sleeve, limb, ring, lock, strap, plate, cut, box, pipe, steps, smooth, lerp } from './outlaw-kit.js';
import { MEN, SKIN } from './outlaw-head.js';
import { CARRY } from './gang-rig.js';
import { flat, fullBeard, shortHair } from './gang-bosses.js';

const { sin, cos, abs, max, PI } = Math, any = (n) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const PELT = { root: ['#959fb6', '#959fb6', '#8791ab'], fur: ['#d9d7d3', '#d9d7d3', '#d9d7d3', '#c9cbd2'], tip: ['#e6e3dc', '#cfd0d4'] };
const WOLF = { root: ['#3f4254', '#484b5d'], fur: ['#6a6d7d', '#6a6d7d', '#5e6172', '#7a7d8b'], tip: ['#343746', '#3e4151', '#9b9daa'] };
const DARK = { root: ['#3a2a24', '#443129'], fur: ['#5b4234', '#4d382d', '#6b4f3c'], tip: ['#7d5f47', '#5b4234'] };
const deal = (l, k) => l[Math.floor(any(k) * l.length)];

/** One row of fur: at(j, t) is the place of hair j (0 to n) at t: 0 its root, 1 its tip; every second hair is longer. */
function fur(X, tag, n, at, o = {}) {
  const T = [0, 0.52, 1], C = o.c ?? PELT, seed = (o.seed ?? 1) * 97, long = (j) => (j % 2 ? 0.74 + 0.16 * any(seed + j) : 1 + 0.26 * any(seed + j + 0.5));
  const rows = T.map((t, i) => Array.from({ length: n + 1 }, (_, j) => at(j, i === 2 ? long(j) : t + (i === 1 ? 0.10 * (any(seed + j * 3) - 0.5) : 0), i)));
  X.pile.tag = tag; const w = n, two = (p, m, i) => { const row = Math.floor(i / (2 * w)), k = seed + i; return row === 0 ? deal(C.root, k) : any(k + 0.3) > 0.8 ? deal(C.tip, k) : deal(C.fur, k); };
  X.pile.add('cloth', skin(o.turn ? rows.map((r) => [...r].reverse()) : rows, { open: true, crease: 62, over: o.over }), two);
}
const hide = (X, rows, c, over = true) => X.pile.add('cloth', skin(rows, { open: true, crease: 34, over }), c);

function wear(X) {
  const { pile, K, B, J, C } = X, P = (a, y, l) => K.at(a, y, l);
  // ---- the coat: nine rows, closed to the belt, open below it so that he can run
  const gap = (y) => 1.5 + 3 * (1 - smooth(y, 0.62, 0.97)), TOP = [1.33, 1.225, 1.12, 1.03, 0.915, 0.80, 0.685, 0.57, 0.455], LONG = 0.150;
  TOP.forEach((y0, r) => { const tag = y0 > 0.97 ? 'body' : 'coat', wide = 0.020 + 0.010 * smooth(y0, 1.0, 0.45);
    for (const s of [1, -1]) { const n = 14; fur(X, tag, n, (j, t, i) => { const y = y0 - LONG * t, a = lerp(gap(y), 180, j / n) * s; return P(a, y, [0.010, wide + 0.014, wide + 0.004][i] + 0.004 * sin(a * DEG * 9 + r * 2)); }, { seed: 3 + r * 2 + (s > 0 ? 0 : 1), over: s > 0 }); } });
  // its hide, seen from within when it swings
  for (const s of [1, -1]) { pile.tag = 'coat'; const ys = [0.99, 0.85, 0.70, 0.55, 0.42]; hide(X, ys.map((y) => steps(gap(y), 180, 9).map((a) => P(a * s, y, 0.004))), '#8d7a68', s < 0); }
  // dark fur down the front where it closes, three pegs of horn in loops
  for (const s of [1, -1]) { const n = 11; for (const [tag, y0, y1] of [['body', 1.42, 0.985], ['coat', 0.985, 0.36]]) fur(X, tag, n, (j, t, i) => { const y = lerp(y0, y1, j / n); return P(s * (gap(y) - 1 + 13 * t), y - 0.02 * t, [0.030, 0.050, 0.034][i]); }, { c: DARK, seed: 41 + (s > 0 ? 0 : 5) + (tag === 'body' ? 0 : 9), over: s < 0 }); }
  pile.tag = 'body'; for (const y of [1.30, 1.19, 1.08]) { const f = Frame.ways(P(1, y, 0.062), K.out(0, y), V(0, 1, 0)); pile.add('cloth', cut(pipe(0.006, 0.010, 0.082, 5).rotateZ(PI / 2 + 0.18)), '#efe2c0', f); for (const s of [1, -1]) pile.add('cloth', strap([[P(s * 5, y, 0.058), K.out(0, y)], [P(s * 17, y + 0.004, 0.052), K.out(s * 17, y)]], 0.013, 0.006), '#3b2820'); }
  // ---- the sleeves, row over row, dark at the wrist
  for (const [tag, L, left] of [['armL', J.armL, true], ['armR', J.armR, false]]) {
    const at = limb(L, 0.14), S = [-0.62, -0.30, 0.02, 0.34, 0.66, 0.98, 1.27, 1.56], n = 14; S.forEach((s0, r) => { const last = r === S.length - 1; fur(X, tag, n, (j, t, i) => { const f = at(s0 + (last ? 0.30 : 0.44) * t), k = (j / n) * TAU, w = lerp(0.074, 0.060, smooth(s0, 0.1, 1.5)) + [0, 0.014, 0.010][i] + (last ? 0.006 : 0); return f.c.clone().addScaledVector(f.u, cos(k) * w).addScaledVector(f.v, sin(k) * w * 0.94); }, { seed: 60 + r * 3 + (left ? 0 : 1), c: last ? DARK : PELT, over: true }); });
    pile.tag = tag; pile.add('cloth', sleeve(L, [[1.55, 0.046, 0.044, 0.048, 0.048, 2], [1.95, 0.036, 0.034, 0.042, 0.042, 2.2], [1.97, 0.024, 0.022, 0.030, 0.030, 2.2]], 10, { soft: 0.12, crease: 40 }), '#8a5f3a');
  }
  // ---- the wolf's skin over his shoulders, two rows of grey with dark tips
  const mw = [[1.505, 0.100, 0.094], [1.46, 0.165, 0.132], [1.40, 0.246, 0.170], [1.32, 0.290, 0.198], [1.22, 0.312, 0.212], [1.12, 0.322, 0.220]], round = (a, y, l) => { let i = 0; while (i < mw.length - 2 && mw[i + 1][0] > y) i++; const [y0, w0, d0] = mw[i], [y1, w1, d1] = mw[i + 1], t = (y0 - y) / (y0 - y1), s = sin(a), c = cos(a), w = lerp(w0, w1, t) + l, d = lerp(d0, d1, t) + l; return V(Math.sign(s) * abs(s) ** 0.88 * w, y, Math.sign(c) * abs(c) ** 0.88 * d - 0.012); };
  for (const [y0, y1, seed] of [[1.395, 1.225, 80], [1.500, 1.335, 83]]) { const n = 30; fur(X, 'cape', n, (j, t, i) => { const a = (j / n) * TAU, drop = 0.045 * (cos(a) > 0 ? cos(a) ** 6 : 0.6 * (-cos(a)) ** 3); return round(a, lerp(y0, y1 - drop, t), [0.004, 0.026, 0.020][i]); }, { c: WOLF, seed, over: true }); }
  // ---- the one red thing: a scarf twice round, one end down his front, one over his shoulder
  { pile.tag = 'chest'; const red = '#a3262b', dark = '#7f1c24', N = 20, turnAt = (y, r, k) => Array.from({ length: 7 }, (_, i) => { const b = (i / 6) * TAU; return Array.from({ length: N }, (_, j) => { const a = (j / N) * TAU; return V(sin(a) * (r + 0.028 * cos(b)), y + 0.030 * sin(b) + 0.008 * sin(a * 2 + k) - 0.012 * cos(a), cos(a) * (r * 0.98 + 0.028 * cos(b)) - 0.012); }); });
    for (const [y, r, k] of [[1.468, 0.128, 0], [1.503, 0.108, 2]]) pile.add('cloth', skin(turnAt(y, r, k), { crease: 34 }), (p, n, i) => (i % 9 === 3 ? dark : red));
    const end = (pts, tag) => { pile.tag = tag; pile.add('cloth', strap(pts, (t) => 0.056 + 0.016 * t, 0.018), (p, n, i) => (i % 8 < 2 ? dark : red)); const [a] = pts.at(-1), [b] = pts.at(-2), d = a.clone().sub(b).normalize(), out = pts.at(-1)[1], s = d.clone().cross(out).normalize(); for (let k = -2; k <= 2; k++) { const m = a.clone().addScaledVector(s, k * 0.016); pile.add('cloth', flat([[m.clone().addScaledVector(s, 0.007), m.clone().addScaledVector(s, -0.007), m.clone().addScaledVector(d, 0.045)]], out), dark); pile.add('cloth', flat([[m.clone().addScaledVector(s, 0.007), m.clone().addScaledVector(s, -0.007), m.clone().addScaledVector(d, 0.045)]], out.clone().negate()), dark); } };
    const F = (a, y, l) => { const q = a * DEG; return [round(q, y, l), V(sin(q), 0.1, cos(q))]; }; end([F(16, 1.47, 0.040), F(17, 1.41, 0.042), F(18, 1.34, 0.032), F(20, 1.25, 0.032), F(21, 1.16, 0.040), F(23, 1.08, 0.050)], 'body'); end([F(160, 1.49, 0.04), F(168, 1.42, 0.045), F(172, 1.34, 0.05), F(170, 1.27, 0.06)], 'chest'); }
  // ---- the wolf's head: its mask over his brow, the ears up
  { const f = X.hatFrame, sec = [[-0.150, -0.052, 0.050, 0.048, 0.040], [-0.128, -0.030, 0.090, 0.088, 0.050], [-0.070, -0.004, 0.112, 0.112, 0.030], [0.000, 0.004, 0.114, 0.108, 0.018], [0.062, 0.004, 0.100, 0.090, 0.012], [0.100, -0.002, 0.074, 0.064, 0.010], [0.120, -0.006, 0.054, 0.046, 0.010], [0.160, -0.012, 0.043, 0.036, 0.012], [0.196, -0.018, 0.034, 0.029, 0.012], [0.208, -0.020, 0.018, 0.018, 0.010]];
    pile.tag = 'hat'; const inv = f.q.clone().invert(), here = (p) => p.clone().sub(f.o).applyQuaternion(inv);
    pile.add('cloth', skin(sec.map(([z, y, r, up, dn]) => ring(V(0, y + 0.018, z), V(1, 0, 0), V(0, 1, 0), [r, r, up, dn, 2.1], 14)), { capA: true, capB: true, crease: 22 }), (p, n, i) => { const q = here(p), x = abs(q.x), top = q.y > 0.040 - q.z * 0.12; return top && x < 0.016 + 0.018 * smooth(q.z, 0.12, 0) ? deal(WOLF.root, i) : q.z > 0.09 && !top ? '#d2cfca' : x > 0.07 && !top ? '#adafb9' : deal(WOLF.fur, i); }, f);
    pile.add('cloth', cut(new THREE.OctahedronGeometry(0.0185, 1).scale(1.05, 0.72, 0.8)), '#1c1a22', new Frame(f.at(0, 0.014, 0.206), f.q));
    for (const s of [1, -1]) {
      const e = new Frame(f.at(s * 0.066, 0.108, -0.012), f.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.10, s * -0.25, s * -0.30))));
      pile.add('cloth', cut(new THREE.ConeGeometry(0.036, 0.104, 5).scale(1, 1, 0.5).translate(0, 0.046, 0)), (p, n, i) => (i % 3 ? '#494c5d' : '#5e6172'), e); pile.add('cloth', flat([[V(-0.020, 0.008, 0.0175), V(0.020, 0.008, 0.0175), V(0, 0.082, 0.0075)]], V(0, 0, 1)), '#3a3540', e);
      const o = (x, y, z) => V(s * x, y, z); // the shut eye, the brow over it, the teeth
      pile.add('cloth', flat([[o(0.050, 0.050, 0.1185), o(0.078, 0.066, 0.092), o(0.066, 0.048, 0.106)], [o(0.050, 0.050, 0.1185), o(0.066, 0.048, 0.106), o(0.054, 0.041, 0.117)]], V(s * 0.6, 0.1, 1)), '#17141c', f); pile.add('cloth', flat([[o(0.036, 0.062, 0.1255), o(0.084, 0.082, 0.088), o(0.056, 0.0585, 0.1155)]], V(s * 0.5, 0.5, 1)), '#f4f2ee', f);
      for (const [x, z, h] of [[0.021, 0.196, 0.032], [0.033, 0.172, 0.016], [0.037, 0.152, 0.014], [0.041, 0.132, 0.013]]) pile.add('cloth', cut(new THREE.ConeGeometry(h * 0.24, h, 4).rotateX(PI)), '#f3ead0', new Frame(f.at(s * x, -0.004 - h / 2 - (z > 0.19 ? 0.004 : 0), z), f.q));
    }
    // the skin of its neck: long locks down both sides of his face and behind
    const locks = [[[88, 168, 44], [99, 128, 50], [97, 72, 52], [86, 8, 58], [74, -52, 66]], [[96, 164, 12], [109, 120, 14], [108, 58, 16], [100, -14, 22], [92, -74, 32]], [[96, 160, -24], [110, 112, -28], [110, 44, -30], [106, -30, -26], [100, -90, -16]], [[84, 158, -58], [94, 104, -72], [94, 34, -82], [88, -40, -84], [80, -104, -76]], [[52, 156, -92], [58, 98, -110], [56, 26, -120], [52, -50, -122], [46, -116, -112]], [[16, 154, -108], [18, 96, -126], [18, 22, -136], [16, -56, -138], [14, -126, -128]]];
    for (const s of [1, -1]) locks.forEach((l, i) => pile.add('cloth', lock(l, [[0, 9, 22], [0.35, 13, 27], [0.72, 10, 22], [1, 1, 2]], s, { n: 7, steps: 6, strands: 1.8, crease: 24, up: i < 3 ? [1, 0.1, 0.2] : [0.2, 0.1, -1] }), (p, n, k) => (k % 7 === 2 ? deal(WOLF.root, k + i) : k > 62 ? deal(WOLF.tip, k + i) : i < 2 ? '#adafb9' : deal(WOLF.fur, k * 3 + i + s)), J.head)); }
  // ---- his own hair and beard, black, and the frost in it
  shortHair(X, X.who, C.hair, C.hairLight); fullBeard(X, X.who, C.hair, '#b9c3d0', { down: 0.070, square: 0.35, out: 0.020 });
  pile.tag = 'head'; for (const [x, y, z, h] of [[-26, -22, 100, 20], [-9, -44, 106, 26], [12, -46, 106, 22]]) pile.add('cloth', cut(new THREE.ConeGeometry(0.0038, h * 0.001, 4).rotateX(PI)).translate(x * 0.001, y * 0.001, z * 0.001), '#cfe0ee', J.head); // ice
  // ---- a wide belt over the coat; at his left hip two traps on a chain, at his right a skinning knife
  pile.tag = 'hips'; const by = (a) => 0.975 + 0.012 * sin(a * DEG); pile.add('cloth', strap(steps(0, 360, 26).slice(0, 26).map((a) => [P(a, by(a), 0.030), K.out(a, by(a))]), 0.066, 0.010, { loop: true }), (p, n, i) => (i % 11 === 4 ? '#4b2f21' : '#5b3a27'));
  { const f = Frame.ways(P(0, by(0), 0.046), K.out(0, by(0)), V(0, 1, 0)); pile.add('cloth', cut(new THREE.TorusGeometry(0.036, 0.007, 4, 10)), '#8c94a2', f); pile.add('cloth', box(0.008, 0.066, 0.008).translate(0, 0, 0.006), '#5a606e', f); }
  for (const [a, y, k, t] of [[70, 0.745, 1, 10], [106, 0.690, 0.86, -14]]) { const o = P(a, y + 0.03, 0); pile.tag = () => CARRY.coat(o); trap(X, Frame.ways(P(a, y, 0.098), K.out(a, y), V(sin(t * DEG) * 0.3, 1, 0)), k, 0.945 - y); } pile.tag = 'hips';
  { const a = -96, f = Frame.ways(P(a, 0.86, 0.052), K.out(a, 0.86), V(0.05, 1, 0.16)); pile.add('cloth', cut(plate([[-0.022, 0.05], [0.022, 0.05], [0.026, -0.05], [0.008, -0.155], [-0.012, -0.12], [-0.022, -0.04]], 0.018, 0.004)), '#7a5334', f); pile.add('cloth', cut(plate([[-0.012, 0.045], [0.012, 0.045], [0.015, 0.145], [0.004, 0.165], [-0.012, 0.15]], 0.022, 0.005)), '#efe2c0', f); for (const h of [0.02, -0.03]) pile.add('cloth', box(0.054, 0.010, 0.022).translate(0, h, 0), '#efe2c0', f); }
  // ---- boots of hide, bound crosswise, fur at the knee
  for (const [tag, L, k] of [['legL', J.legL, 1], ['legR', J.legR, -1]]) { pile.tag = tag; pile.add('cloth', sleeve(L, [[1.08, 0.070, 0.068, 0.066, 0.066, 2.1], [1.45, 0.070, 0.078, 0.069, 0.067, 2.1], [1.78, 0.058, 0.062, 0.058, 0.056, 2.1], [2.04, 0.070, 0.063, 0.062, 0.062, 2.1]], 12, { soft: 0.12, crease: 36 }), (p, n, i) => (i % 7 === 2 ? '#7a5a40' : '#8b6849'));
    const at = limb(L, 0.12); for (const w of [0, PI]) { const pts = steps(0, 1, 15).map((t) => { const f = at(lerp(1.26, 1.96, t)), a = t * TAU * 1.75 + w, r = 0.075 - 0.010 * smooth(t, 0.1, 0.7), o = f.u.clone().multiplyScalar(cos(a)).addScaledVector(f.v, sin(a)); return [f.c.clone().addScaledVector(o, r), o]; }); pile.add('cloth', strap(pts, 0.012, 0.006), '#e0cfa6'); }
    fur(X, tag, 14, (j, t, i) => { const f = at(1.02 + 0.30 * t), a = (j / 14) * TAU, r = [0.070, 0.098, 0.092][i]; return f.c.clone().addScaledVector(f.u, cos(a) * r).addScaledVector(f.v, sin(a) * r); }, { c: DARK, seed: 120 + k, over: true }); }
  // ---- the snowshoes, crossed on his back, their toes over his shoulders
  for (const s of [1, -1]) { const f = Frame.ways(V(s * 0.035, 1.265, s > 0 ? -0.292 : -0.262), V(0, 0.10, -1).normalize(), V(s * 0.40, 1, 0.10)); snowshoe(X, f); }
  pile.tag = 'chest'; pile.add('cloth', strap([[V(-0.06, 1.30, -0.245), V(0, 0, -1)], [V(0, 1.27, -0.315), V(0, 0, -1)], [V(0.06, 1.24, -0.245), V(0, 0, -1)]], 0.040, 0.008), '#3b2820');
}

/** A trap, shut, hanging by its chain. The Frame's z looks away from him. */
function trap(X, f, k, up) {
  const { pile } = X, iron = (p, n, i) => (i % 5 === 1 ? '#7d8797' : i % 3 ? '#3f4654' : '#525b6b'), put = (g, c = iron) => pile.add('cloth', cut(g.scale(k, k, k)), c, f);
  for (const s of [1, -1]) { put(new THREE.TorusGeometry(0.086, 0.0075, 4, 9, PI).rotateZ(PI).rotateX(s * 0.16).translate(0, 0.01, s * 0.008)); for (let i = 1; i < 8; i++) { const a = PI + (i / 8) * PI; put(new THREE.ConeGeometry(0.008, 0.026, 3).translate(0, -0.013, 0).rotateZ(a + PI / 2 + PI).translate(cos(a) * 0.074, sin(a) * 0.074 + 0.01, s * 0.006), '#8f99a8'); } }
  put(new THREE.BoxGeometry(0.230, 0.016, 0.026).translate(0, 0.012, 0)); for (const s of [1, -1]) put(new THREE.TorusGeometry(0.024, 0.006, 4, 7).translate(s * 0.112, 0.012, 0));
  for (let i = 0, n = Math.round((up - 0.02) / 0.030); i < n; i++) pile.add('cloth', new THREE.TorusGeometry(0.0125, 0.0036, 3, 6).scale(0.8, 1.35, 1).rotateY(i % 2 ? PI / 2 : 0).translate(0, 0.032 * k + 0.012 + i * 0.030, 0), i % 2 ? '#525b6b' : '#6c7686', f);
}
/** A snowshoe: a bent frame like a drop, two bars, a web of hide. y runs to its toe. */
function snowshoe(X, f) {
  const { pile } = X, N = 18, H = 0.56, half = (t) => 0.150 * sin(PI * t ** 0.66) ** 0.62 * (1 - 0.12 * t), y = (t) => lerp(-H, 0.44, t), wood = (p, n, i) => (i % 9 < 2 ? '#c08a4c' : '#a06c38'); pile.tag = 'chest';
  const edge = [...steps(0, 1, N).map((t) => V(half(t), y(t), 0)), ...steps(1, 0, N).slice(1, -1).map((t) => V(-half(t), y(t), 0))], M = edge.length;
  const rings = edge.map((p, i) => { const T = edge[(i + 1) % M].clone().sub(edge[(i + M - 1) % M]).normalize(), o = V(T.y, -T.x, 0); return Array.from({ length: 4 }, (_, j) => { const a = (j / 4) * TAU + 0.78; return p.clone().addScaledVector(o, cos(a) * 0.0145).add(V(0, 0, sin(a) * 0.0145)); }); }); rings.push(rings[0].map((p) => p.clone()));
  pile.add('cloth', skin(rings, { crease: 20 }), wood, f); pile.add('cloth', box(0.022, 0.18, 0.020).translate(0, -H - 0.08, 0), wood, f);
  for (const t of [0.40, 0.78]) pile.add('cloth', box(half(t) * 2, 0.022, 0.014).translate(0, y(t), 0), wood, f);
  const web = (a, b, w) => { const d = b.clone().sub(a), l = d.length(); pile.add('cloth', new THREE.BoxGeometry(w, l, 0.004).rotateZ(-Math.atan2(d.x, d.y)).translate((a.x + b.x) / 2, (a.y + b.y) / 2, 0), '#e6d3a4', f); };
  for (const t of steps(0.16, 0.92, 9)) for (const s of [1, -1]) { const t2 = Math.min(0.97, t + 0.11 + half(t) * 0.35); web(V(-s * half(t), y(t), 0), V(s * half(t2), y(t2), 0), 0.0065); }
}

export const MARTEN = { name: 'marten', boots: 1.05, belt: false, who: { ...MEN.portrait, wide: 0.98, cheek: 0.85, gaunt: 0.55, brow: 1.35, squint: 0.56, bent: -1.6, nose: 1.08 }, tone: { ...SKIN.portrait, warm: '#9a5c50', iris: '#a9cbd8', white: '#c9c8c0', hair: '#26202a', stubble: '#55484a' },
  C: { hair: '#41353a', hairLight: '#98a3b3', shirt: '#6c6258', vest: '#3a3038', trousers: '#4a4046', hat: '#c5c8d0', band: '#b3b8c4', boot: '#7a5a40', sole: '#2b1f1b', red: '#a3262b', redDark: '#7f1c24', redLight: '#b8393c' },
  hat: { cap: true }, wear, sleeves: false, gloves: '#8a5f3a', grips: true, vest: false, scarf: false, girth: 1.26, slim: [1.06, 1.10, 1.06], gun: 'sharps', tall: 1.03 };
