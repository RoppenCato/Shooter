// The canyon round the grand hotel, three ways (for Robin's pick): rock as great masses with ledges, cut from outlines that wander,
// so every cliff has a firm edge and a lit and a dark side. The walked ground is Wade, GD's and stays; this is what lies beyond it.
//   temples   a painted canyon: stepped buttes in rose and cream, a river far down
//   peaks     high mountains in the last blue light, pines on the ledges, mist lying in the gorges
//   domes     white and gold sandstone, round heads and deep slots, under a storm
// World metres: x east, y up (the mesa's top is 20, the canyon's floor -70), z south.   Virgil, AD, 2026-12-27.
const { PI, sin, cos, abs, min, max, floor, hypot, sqrt } = Math, TAU = 2 * PI, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const h2 = (a, b) => { let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, z) => { const xi = floor(x), zi = floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), a = h2(xi, zi), b = h2(xi + 1, zi), c = h2(xi, zi + 1), d = h2(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
/** Noise that comes round again after one turn; f: how many bumps. */
const ring = (a, f, s) => noise(cos(a) * f + s * 7.31, sin(a) * f + s * 3.17);
/** The same, but folded: sharp ridges between round hollows, as water cuts them. */
const ridge = (a, f, s) => 1 - abs(ring(a, f, s) * 2 - 1);

export const DEEP = -70, TOP = 20;
export class Rock {
  constructor() { this.pos = []; this.nor = []; this.sky = []; }
  /** The corners share their light: round forms (from: the first corner to smooth). */
  smooth(from = 0, near = -1) { const M = new Map(), key = (i) => `${this.pos[i].toFixed(2)},${this.pos[i + 1].toFixed(2)},${this.pos[i + 2].toFixed(2)}`, was = this.nor.slice(); for (let i = from * 3; i < this.pos.length; i += 3) { const l = M.get(key(i)); if (l) l.push(i); else M.set(key(i), [i]); } for (const l of M.values()) for (const i of l) { const q = [0, 0, 0]; for (const j of l) if (was[i] * was[j] + was[i + 1] * was[j + 1] + was[i + 2] * was[j + 2] > near) for (let k = 0; k < 3; k++) q[k] += was[j + k]; const n = hypot(...q); if (n > 0.05) for (let k = 0; k < 3; k++) this.nor[i + k] = q[k] / n; } }
  tri(a, b, c, k) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n); if (l < 1e-6) return; for (const p of [a, b, c]) { this.pos.push(...p); this.nor.push(n[0] / l, n[1] / l, n[2] / l); this.sky.push(k ?? 0.42 + 0.58 * sm(DEEP - 5, 25, p[1])); } }
  quad(a, b, c, d, k) { this.tri(a, b, c, k); this.tri(a, c, d, k); }
  get triangles() { return this.pos.length / 9; }
}
/**
 * A mass of rock. c: its middle; r(a): how far its top edge lies from it, by the angle; prof: from the top down [how much further out, height, how
 * much the edge wanders there]; n: corners round; inside: the rim of a hole looks inwards (the canyon's far wall); lid: close the top (a height over it).
 */
export function mass(k, c, r, prof, n, o = {}) {
  const s = o.seed ?? 1, dir = o.inside ? -1 : 1, f = o.gully ?? 9, a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, whole = a1 - a0 > TAU - 0.01, P = (i, j) => { const a = a0 + ((a1 - a0) * i) / n, [out, y, w = 0] = prof[j], g = ridge(a, f, s) * 0.7 + ridge(a, f * 2.7, s + 5) * 0.3, R = r(a) + dir * (out + w * (0.5 - g) * 2); return [c[0] + sin(a) * R, y + (o.tilt ? o.tilt(a, y) : 0) + (y > DEEP + 1 ? (ring(a, f * 1.3, s + j) - 0.5) * (o.uneven ?? 2.2) : 0), c[1] - cos(a) * R]; };
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const A = P(i, j), B = P(whole ? (i + 1) % n : i + 1, j), C = P(whole ? (i + 1) % n : i + 1, j + 1), D = P(i, j + 1); if (o.inside) k.quad(A, B, C, D); else k.quad(B, A, D, C); }
  if (o.lid !== undefined && !o.inside) { const m = [c[0], prof[0][1] + o.lid, c[1]]; for (let i = 0; i < n; i++) k.tri(m, P(i, 0), P(whole ? (i + 1) % n : i + 1, 0), 1); }
  if (o.inside) for (let i = 0; i < n; i++) { const A = P(i, 0), B = P(whole ? (i + 1) % n : i + 1, 0), far = (p) => { const d = hypot(p[0] - c[0], p[2] - c[1]), g = (d + (o.back ?? 260)) / d; return [c[0] + (p[0] - c[0]) * g, p[1] + (o.rise ?? 6), c[1] + (p[2] - c[1]) * g]; }; k.quad(far(A), far(B), B, A, 1); }
}
/** A natural arch: a rib of rock from the canyon's floor to its floor. (x, z): under its middle; turn: which way it runs; S: half its span; H: how high. */
export function archOf(k, x, z, turn, S, H) {
  const M = 34, N = 14, P = (i, j) => { const t = (PI * j) / M, c = cos(t), cc = Math.sign(c) * abs(c) ** 0.86, y0 = DEEP - 6 + H * max(0, sin(t)) ** 0.5, foot = abs(c) ** 2, r = 8 + 15 * foot + 3.5 * noise(j * 0.45, 4.2), q = (TAU * i) / N, u0 = sin(q), up = [-c * abs(c) ** 0.6, max(0, sin(t)) ** 0.7], w = r * (0.8 + 0.5 * noise(cos(q) * 1.7 + j * 0.37, u0 * 1.7 + 7)), o = cos(q) * w * (1.15 - 0.2 * foot), u = (u0 > 0 ? min(u0 * 1.25, 0.8) : u0 * 0.95) * w, a = -cc * S + up[0] * u, yy = y0 + up[1] * u, bed = 1 + 0.09 * (floor(yy / 7) % 2 ? 1 : -1); return [x + cos(turn) * a - sin(turn) * o * bed, yy, z + sin(turn) * a + cos(turn) * o * bed]; };
  for (let j = 0; j < M; j++) { const mid = [0, 0, 0]; for (let i = 0; i < N; i++) for (let q = 0; q < 3; q++) mid[q] += (P(i, j)[q] + P(i, j + 1)[q]) / (2 * N); for (let i = 0; i < N; i++) { const A = P(i, j), B = P((i + 1) % N, j), C = P((i + 1) % N, j + 1), D = P(i, j + 1), u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], out = n[0] * (A[0] + C[0] - 2 * mid[0]) + n[1] * (A[1] + C[1] - 2 * mid[1]) + n[2] * (A[2] + C[2] - 2 * mid[2]); if (out > 0) k.quad(A, B, C, D); else k.quad(D, C, B, A); } }
}
/** The outline of the mesa the hotel stands on, d metres outside Wade, GD's edges. */
const HX = 50, HZ0 = -84, HZ1 = -4, CZ = (HZ0 + HZ1) / 2;
const mesaR = (a, d) => { const x = HX + d, z = (HZ1 - HZ0) / 2 + d, s = abs(sin(a)), c = abs(cos(a)), p = 5; return (s ** p / x ** p + c ** p / z ** p) ** (-1 / p); };

/** Everything the land of a look is made of. Gives { rock, trees: [x, y, z, height], river: [[x, z, width]..], strata, .. }. */
export function land(kind) {
  const k = new Rock(), trees = [], mid = [0, CZ];
  const skirt = (d, prof, seed, gully, n = 300) => mass(k, mid, (a) => { const south = cos(a - PI) > 0.72 ? 1 : 0; return mesaR(a, south ? 0.6 : 1.2 + d * ring(a, 4, seed)); }, prof.map(([o, y, w]) => [o, y, w]), n, { seed, gully, uneven: 0.8 });
  // the rim of the great canyon: how far off it stands, by the way one looks (0 north, a quarter turn east)
  const near = (a, list) => list.reduce((v, [at, wide, much]) => { let d = abs(a - (at * PI) / 180); d = min(d, TAU - d); return v + much * sm((wide * PI) / 180, 0, d); }, 0);
  if (kind === 'temples') {
    skirt(4, [[0, 19.2], [0.8, 8, 1.2], [4.5, 5, 1.5], [5.5, -10, 2], [12, -15, 3], [13, -30, 3], [24, -40, 5], [25.5, -50, 5], [42, DEEP, 8]], 3, 7);
    const steps = (t, wide = 1) => [[0, t], [1.5, t - 13, 3], [9 * wide, t - 17, 4], [11 * wide, t - 34, 6], [22 * wide, t - 41, 8], [24 * wide, t - 60, 9], [40 * wide, t - 70, 12], [42 * wide, max(DEEP + 8, t - 84), 12], [64 * wide, DEEP, 14]];
    mass(k, mid, (a) => 215 + 90 * ring(a, 2.2, 11) + near(a, [[205, 70, -40], [300, 60, 150], [345, 30, 90], [60, 40, 70], [110, 30, -30]]), steps(34), 420, { inside: true, seed: 21, gully: 15, back: 330, rise: 4 });
    // the temples: great stepped buttes standing in the canyon and behind it
    const temple = (deg, d, R, top, seed, spire = 0) => { const a = (deg * PI) / 180, c = [sin(a) * d, CZ - cos(a) * d], w = 0.55 + R / 90; mass(k, c, (q) => R * (0.7 + 0.6 * ring(q, 2.2, seed)), steps(top, w).slice(spire ? 2 : 0), 84, { seed, gully: 5, lid: spire ? 1 : 3 }); if (spire) mass(k, c, (q) => R * 0.34 * (0.7 + 0.6 * ring(q, 2, seed + 1)), [[0, top + spire], [0.6, top + spire * 0.55, 1], [3, top + spire * 0.45, 1], [4, top - 20, 1.5]], 34, { seed: seed + 3, gully: 4, lid: 1.5 }); };
    temple(318, 175, 20, 30, 31, 12); temple(297, 270, 34, 46, 32); temple(338, 285, 26, 40, 33, 20); temple(281, 190, 12, 12, 34, 16); temple(14, 240, 30, 52, 35); temple(38, 210, 18, 34, 36, 14); temple(66, 190, 24, 28, 37); temple(262, 300, 40, 50, 38); temple(98, 230, 26, 44, 39, 18); temple(326, 430, 60, 74, 40); temple(2, 470, 66, 92, 41); temple(24, 520, 70, 84, 42, 26); temple(346, 640, 90, 120, 43); temple(300, 560, 80, 96, 44, 30); temple(50, 560, 74, 90, 45);
    return { rock: k, trees, river: [[-420, 20, 26], [-300, -20, 24], [-205, -60, 20], [-150, -120, 20], [-120, -190, 22], [-70, -250, 22], [10, -270, 20], [90, -230, 20], [150, -160, 22], [190, -80, 20], [260, 10, 24], [420, 60, 28]], ground: '#ffdcc0', strata: [['#e8c49a', 9], ['#c98a66', 5], ['#d9a37c', 8], ['#efd6ae', 3], ['#b97a63', 7], ['#cf9470', 10], ['#a96d62', 4], ['#e3b78c', 6], ['#c58566', 9], ['#f0dcb8', 2.5], ['#b5776a', 8], ['#d69c77', 6]], sand: '#d8ab7c', dark: '#7a4a52', shade: '#6b4a6e' };
  }
  if (kind === 'peaks') {
    skirt(5, [[0, 19.2], [0.6, 2, 2], [3, -2, 2], [3.6, -26, 3], [8, -31, 3], [9, DEEP, 5]], 4, 9);
    const crag = (t, w = 1) => [[0, t], [2, t - 20, 3], [7 * w, t - 25, 4], [9 * w, t - 52, 5], [20 * w, t - 60, 6], [24 * w, DEEP, 9]];
    mass(k, mid, (a) => 165 + 80 * ring(a, 2.6, 13) + near(a, [[205, 60, -20], [310, 55, 130], [20, 40, 60], [90, 50, 40]]), crag(38), 380, { inside: true, seed: 22, gully: 17, back: 240, rise: 26, uneven: 5 });
    // peaks: a crest that breaks into spurs, steeper towards the head
    const peak = (deg, d, R, H, seed, foot = -10) => { const a = (deg * PI) / 180, c = [sin(a) * d, CZ - cos(a) * d], N = 58, M = 12, P = (i, j) => { const q = (TAU * i) / N, t = j / M, g = ridge(q, 2.3, seed) * 0.62 + ridge(q, 5.3, seed + 3) * 0.38, y = foot + (H - foot) * (1 - t) ** (1.25 - 0.45 * g) * (0.8 + 0.2 * (j === 0 ? 1 : g)) + (j && j < M ? (noise(i * 1.7 + seed, j * 2.3) - 0.5) * H * 0.07 : 0), o = R * t * (0.72 + 0.56 * g); return [c[0] + sin(q) * o, y, c[1] - cos(q) * o]; }; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) k.quad(P((i + 1) % N, j), P(i, j), P(i, j + 1), P((i + 1) % N, j + 1), 1); };
    peak(352, 620, 330, 262, 51); peak(14, 700, 360, 318, 52); peak(332, 760, 330, 236, 53); peak(35, 640, 300, 214, 54); peak(312, 700, 320, 250, 55); peak(292, 820, 340, 224, 56); peak(58, 760, 330, 240, 57); peak(84, 700, 320, 190, 58); peak(268, 760, 320, 196, 59); peak(3, 1080, 460, 420, 60); peak(325, 1150, 480, 380, 61); peak(118, 720, 320, 200, 62); peak(236, 760, 320, 190, 63);
    // towers standing out of the mist, each with its pines
    const tower = (deg, d, R, top, seed) => { const a = (deg * PI) / 180, c = [sin(a) * d, CZ - cos(a) * d]; mass(k, c, (q) => R * (0.7 + 0.6 * ring(q, 2, seed)), [[0, top], [1, top - 9, 1.5], [3.4, top - 12, 2], [4.4, top - 34, 2.4], [8, top - 39, 3], [10, DEEP, 4]], 44, { seed, gully: 4, lid: 2.5 }); for (let i = 0; i < R * 1.4; i++) { const q = h2(i, seed) * TAU, e = sqrt(h2(i, seed + 9)) * R * 0.72; trees.push([c[0] + sin(q) * e, top + 0.6, c[1] - cos(q) * e, 6 + 7 * h2(i, seed + 4)]); } };
    tower(322, 120, 9, 10, 71); tower(304, 155, 14, 22, 72); tower(336, 190, 16, 30, 73); tower(288, 125, 8, 2, 74); tower(18, 150, 13, 24, 75); tower(40, 130, 9, 6, 76); tower(75, 125, 12, 14, 77); tower(350, 130, 7, -4, 78); tower(270, 175, 15, 26, 79); tower(105, 140, 10, 12, 80);
    for (let i = 0; i < 1500; i++) { const a = h2(i, 91) * TAU, R = 165 + 80 * ring(a, 2.6, 13) + near(a, [[205, 60, -20], [310, 55, 130], [20, 40, 60], [90, 50, 40]]) + 5 + h2(i, 92) ** 1.4 * 190; trees.push([sin(a) * R, 38 + ((R - 165) / 240) * 22 - 1, CZ - cos(a) * R, 9 + 12 * h2(i, 93)]); }
    return { rock: k, trees, river: null, ground: '#8f9a86', strata: [['#7d7f8c', 11], ['#6a6d7d', 7], ['#8b8a92', 9], ['#5f6373', 5], ['#77798a', 13], ['#94908f', 4], ['#6d7080', 10]], sand: '#5d6a58', dark: '#33405a', shade: '#2f3f63', snow: 150 };
  }
  // domes
  skirt(5, [[0, 19.4], [1.2, 17, 1], [3.4, 8, 2], [4.6, -14, 3], [6, DEEP, 4]], 5, 6);
  const round = (t, w) => [[0, t], [7 * w, t - 2.2, 2], [13 * w, t - 7, 3], [18 * w, t - 15, 4], [21.5 * w, t - 27, 4], [23 * w, t - 46, 4], [24 * w, DEEP, 5]];
  mass(k, mid, (a) => 175 + 90 * ring(a, 2.4, 14) + near(a, [[205, 60, -30], [305, 60, 150], [350, 40, 80], [70, 50, 60]]), round(40, 1.2), 380, { inside: true, seed: 23, gully: 13, back: 260, rise: 14, uneven: 3 });
  // a hive of old dunes: round at the head, wider with every bed below, a firm ledge where a softer bed has gone
  const hive = (t, w) => [[0, t], [4 * w, t - 1.6 * w, 0.6], [7.5 * w, t - 4.4 * w, 1], [9.5 * w, t - 7.5 * w, 1.2], [10.8 * w, t - 7.9 * w, 1.3], [13.4 * w, t - 13.5 * w, 1.6], [15 * w, t - 19 * w, 1.8], [17 * w, t - 19.6 * w, 1.9], [20 * w, t - 27 * w, 2.4], [22 * w, t - 35 * w, 2.6], [24.6 * w, t - 35.8 * w, 2.8], [28 * w, t - 47 * w, 3.2], [30 * w, min(t - 58 * w, DEEP + 2), 3.4], [36 * w, min(t - 60 * w, DEEP), 4]];
  const dome = (deg, d, R, top, seed, long = 1) => { const a = (deg * PI) / 180, c = [sin(a) * d, CZ - cos(a) * d], turn = h2(seed, 3) * PI, w = R / 30; mass(k, c, (q) => { const e = 1 / sqrt(cos(q - turn) ** 2 / (long * long) + sin(q - turn) ** 2); return R * 0.34 * e * (0.8 + 0.4 * ring(q, 2, seed)); }, hive(top, w), 64, { seed, gully: 2.6, lid: 1.2 * w, uneven: 2.2 }); };
  const first = k.pos.length / 3;
  dome(318, 175, 24, 0, 81, 1.9); dome(300, 235, 34, 24, 82, 1.6); dome(340, 250, 32, 22, 83, 1.4); dome(282, 185, 18, -8, 84, 1.3); dome(2, 330, 42, 44, 85, 1.6); dome(46, 215, 26, 10, 86, 1.4); dome(70, 205, 30, 14, 87, 1.8); dome(262, 250, 36, 26, 88, 1.5); dome(100, 230, 30, 22, 89, 1.6); dome(24, 330, 40, 40, 98, 1.5); archOf(k, 42, -236, 0.3, 58, 95); dome(328, 400, 80, 104, 90, 1.5); dome(356, 430, 90, 134, 91, 1.4); dome(20, 480, 100, 150, 92, 1.7); dome(306, 480, 90, 116, 93, 1.5); dome(46, 470, 90, 118, 94, 1.5); dome(344, 640, 130, 190, 95, 1.5); dome(286, 560, 110, 120, 96, 1.5); dome(76, 520, 100, 110, 97, 1.5);
  k.smooth(0, 0.62);
  for (let i = 0; i < 260; i++) { const a = h2(i, 95) * TAU, R = 185 + 90 * ring(a, 2.4, 14) + near(a, [[205, 60, -30], [305, 60, 150], [350, 40, 80], [70, 50, 60]]) + 28 + h2(i, 96) * 120; trees.push([sin(a) * R, 42, CZ - cos(a) * R, 4 + 4 * h2(i, 97)]); }
  return { rock: k, trees, river: [[-420, 40, 16], [-260, -10, 14], [-170, -70, 12], [-130, -150, 12], [-60, -215, 13], [40, -225, 12], [120, -170, 12], [165, -90, 13], [240, 0, 14], [420, 40, 16]], ground: '#fff0d2', cross: 1, strata: [['#ecdcb6', 14], ['#e2c894', 6], ['#f1e6c8', 11], ['#d8b880', 4], ['#e8d3a6', 13], ['#cfae7c', 3], ['#efe2c2', 9]], sand: '#dcc596', dark: '#8d7a62', shade: '#6a7f88' };
}
