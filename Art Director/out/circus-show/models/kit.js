// The circus' building kit: what is flat is a cut print (paper/), what one walks into is folded out of the same paper. A Place
// gathers its meshes, its lamps, the paper figures that belong to it and the boxes that stop a body. Rooms may lean, swell and
// shrink: they are drawn straight and then moved (push a turned frame, or warp).  Metres, y up, the front to +z.
// Virgil, AD, 2026-12-27.
import { KINDS } from './kinds.js';
import { Mesh, dim } from '../houses/mesh.js';
import { drawPiece } from '../houses/furniture.js';
import { cutRects } from '../houses/shell.js';
export { Mesh, dim, drawPiece };
/** The circus' colours, for what is tinted. */
export const T = { wine: '#8f3042', plum: '#5c3a5a', gold: '#d79a40', gilt: '#efc264', teal: '#46aaa6', deep: '#2a6a76', cream: '#efdfb6', ivory: '#f4e8c8', night: '#343a68', violet: '#9474b8', brown: '#946044', dark: '#5a3b34', rose: '#cc7078', leaf: '#5d8c6a', sky: '#5a94a8', ink: '#2c2a44', orange: '#d6803a' };
/** The lamps' colours. */
export const GLOW = { warm: '#ffb968', gold: '#ffcf8a', teal: '#5fd6cf', rose: '#ff7f8e', violet: '#a98bff', green: '#a5e08a', white: '#ffe9c4' };

export class Place {
  constructor(id) { this.id = id; this.meshes = {}; this.lamps = []; this.bulbs = []; this.figs = []; this.boxes = []; this.turning = []; this.men = []; this.mirrors = []; this.posts = {}; }
  /** A mesh by name; `in..` is a closed room (no lamps from outside), the rest is out of doors. */
  mesh(name = 'out') { return (this.meshes[name] ??= new Mesh()); }
  lamp(x, y, z, o = {}) { this.lamps.push({ x, y, z, ...o }); return this; }
  /** Small glass lamps along a line of points, each `gap` metres. at: [[x, y, z], ..]; c: one colour or a list. */
  row(at, gap = 0.4, o = {}) { let left = gap / 2; const cs = [].concat(o.c ?? GLOW.warm); let k = 0; for (let i = 0; i < at.length - 1; i++) { const [a, b] = [at[i], at[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); let s = left; while (s <= L) { const t = s / L; this.bulbs.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, cs[k++ % cs.length], o.r ?? 0.045]); s += gap; } left = s - L; } return this; }
  fig(name, x, y, z, turn = 0, k = 1, o = {}) { this.figs.push({ name, x, y, z, turn, k, ...o }); return this; }
  /** What stops a body (and a ball, unless word says 'paper'). */
  solid(x0, y0, z0, x1, y1, z1, mat = 'wood', word = null) { this.boxes.push([x0, y0, z0, x1, y1, z1, mat, word]); return this; }
  /** A floor that slopes: thin steps, as the game's slopes are. along 'x' or 'z', from height a to height b. */
  slope(x0, z0, x1, z1, a, b, along = 'x', step = 0.05) { const n = Math.max(1, Math.ceil(Math.abs(b - a) / step)); for (let i = 0; i < n; i++) { const s = i / n, e = (i + 1) / n, y = a + (b - a) * (i + 0.5) / n; if (along === 'x') this.solid(x0 + (x1 - x0) * s, y - 0.4, z0, x0 + (x1 - x0) * e, y, z1, 'floor'); else this.solid(x0, y - 0.4, z0 + (z1 - z0) * s, x1, y, z0 + (z1 - z0) * e, 'floor'); } return this; }
}

/** Moves every corner drawn since v0 through fn([x, y, z]) and works the faces' ways out again. */
export function warp(m, v0, fn, i0 = 0) {
  for (let i = v0; i < m.verts; i++) { const q = fn([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]); m.pos[i * 3] = q[0]; m.pos[i * 3 + 1] = q[1]; m.pos[i * 3 + 2] = q[2]; }
  const N = new Map(); for (let i = i0; i < m.idx.length; i += 3) { const t = [m.idx[i], m.idx[i + 1], m.idx[i + 2]]; if (t[0] < v0) continue; const P = t.map((k) => m.pos.slice(k * 3, k * 3 + 3)), a = P[1].map((v, k) => v - P[0][k]), b = P[2].map((v, k) => v - P[0][k]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; for (const k of t) { const q = N.get(k) ?? [0, 0, 0]; for (let j = 0; j < 3; j++) q[j] += n[j]; N.set(k, q); } }
  for (const [k, n] of N) { const l = Math.hypot(...n) || 1; for (let j = 0; j < 3; j++) m.nor[k * 3 + j] = n[j] / l; } return m;
}
/** Draws with a frame of its own: x, y, z, then turns about y, x, z, then a size. */
export const within = (m, [x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1], draw) => { m.push(x, y, z, ry, rx, rz, s); draw(m); m.pop(); return m; };

/**
 * One face of a wall in the plane z = 0, looking to +z, x from x0 to x1. bands: [[y0, y1, surface, tint, more], ..] from the foot up;
 * holes: [[u0, y0, u1, y1], ..].
 */
export function face(m, x0, x1, bands, holes = [], o = {}) { for (const [y0, y1, L, tint, more = {}] of bands) for (const [a, b, c, d] of cutRects([x0, y0, x1, y1], holes)) if (c - a > 0.004 && d - b > 0.004) { const u = more.whole ? { sub: [(a - x0) / (x1 - x0), (b - y0) / (y1 - y0), (c - x0) / (x1 - x0), (d - y0) / (y1 - y0)] } : { uv: more.turn ? [b, a] : [a, b] }; m.quad([a, b, 0], [c, b, 0], [c, d, 0], [a, d, 0], L, { tint, split: o.split ?? 1.1, ...u, edge: more.edge ?? '', turn: more.turn }); } return m; }
/** The four walls, the floor and the ceiling of a room, seen from within; the origin is the middle of its floor. o: walls (bands, or one list for each of n s e w), holes: { n, s, e, w: [[u0, y0, u1, y1]] } with u along x for n and s, along z for e and w. */
export function room(m, w, d, h, o = {}) {
  const B = (k) => o[k] ?? o.walls, H = o.holes ?? {}, S = o.split ?? 1.1, mir = (l = [], s = -1) => l.map(([a, b, c, e]) => (s < 0 ? [-c, b, -a, e] : [a, b, c, e]));
  if (B('n')) within(m, [0, 0, -d / 2], () => face(m, -w / 2, w / 2, B('n'), H.n, o)); if (B('s')) within(m, [0, 0, d / 2, Math.PI], () => face(m, -w / 2, w / 2, B('s'), mir(H.s), o));
  if (B('w')) within(m, [-w / 2, 0, 0, Math.PI / 2], () => face(m, -d / 2, d / 2, B('w'), mir(H.w), o)); if (B('e')) within(m, [w / 2, 0, 0, -Math.PI / 2], () => face(m, -d / 2, d / 2, B('e'), H.e, o));
  if (o.floor) { const [L, tint, more = {}] = o.floor; m.quad([-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], L, { tint, split: S, uv: [0, 0], ...more }); } if (o.ceil) { const [L, tint, more = {}] = o.ceil; m.quad([-w / 2, h, -d / 2], [w / 2, h, -d / 2], [w / 2, h, d / 2], [-w / 2, h, d / 2], L, { tint, split: S, uv: [0, 0], ...more }); }
  return m;
}
/** The board round a way through, in a wall's plane (z = 0): u0 to u1, up to y1. deep: how far it stands out, both ways when `both`. */
export function casing(m, u0, u1, y0, y1, o = {}) { const w = o.w ?? 0.13, d = o.deep ?? 0.05, b = o.both ? -d - (o.thick ?? 0) : 0, L = o.L ?? 'wood', t = { tint: o.tint ?? T.gold }; m.box(u0 - w, y0, b, u0, y1, d, L, t); m.box(u1, y0, b, u1 + w, y1, d, L, t); m.box(u0 - w - 0.05, y1, b, u1 + w + 0.05, y1 + w * 1.25, d + 0.03, L, t); if (o.sill) m.box(u0 - w - 0.05, y0 - w, b, u1 + w + 0.05, y0, d + 0.05, L, t); if (o.key) m.box((u0 + u1) / 2 - w * 0.7, y1 - 0.03, 0, (u0 + u1) / 2 + w * 0.7, y1 + w * 1.7, d + 0.07, L, { tint: o.keyTint ?? T.wine }); return m; }
/** The short way between two openings: A and B are [foot left, foot right, head right, head left] as one walks from A to B. */
export function sleeve(m, A, B, sides = 'plank', o = {}) { const q = { split: 0.8, tint: o.tint }; m.quad(A[0], A[1], B[1], B[0], o.floor ?? 'plank', { ...q, tint: o.floorTint }); m.quad(A[1], A[2], B[2], B[1], sides, { ...q, turn: true }); m.quad(A[3], A[0], B[0], B[3], sides, { ...q, turn: true }); m.quad(A[2], A[3], B[3], B[2], o.top ?? sides, q); return m; }
/** A roof of four slopes over x0..x1, z0..z1, from y0 to y1, its top drawn in by inX, inZ. */
export function hip(m, x0, z0, x1, z1, y0, y1, inX, inZ, L = 'shingle', o = {}) { const a = [x0, y0, z1], b = [x1, y0, z1], c = [x1, y0, z0], d = [x0, y0, z0], A = [x0 + inX, y1, z1 - inZ], B = [x1 - inX, y1, z1 - inZ], C = [x1 - inX, y1, z0 + inZ], D = [x0 + inX, y1, z0 + inZ], q = { tint: o.tint, split: o.split ?? 1.4, edge: o.edge ?? '' }; for (const f of [[a, b, B, A], [b, c, C, B], [c, d, D, C], [d, a, A, D]]) { const flat = Math.hypot(f[2][0] - f[3][0], f[2][2] - f[3][2]); if (flat < 1e-3) m.tri(f[0], f[1], f[2], L, q); else m.quad(...f, L, q); } if (x1 - x0 - 2 * inX > 0.02 && z1 - z0 - 2 * inZ > 0.02) m.quad(A, B, C, D, o.top ?? L, q); if (o.under) m.quad(d, c, b, a, 'plank', { split: 2 }); return m; }
/** A scalloped hem of cloth along x at z, hanging from y: tongues in turn. */
export function hem(m, x0, x1, y, z, o = {}) { const n = Math.max(1, Math.round((x1 - x0) / (o.wide ?? 0.45))), w = (x1 - x0) / n, h = o.h ?? 0.34, cs = o.c ?? [T.wine, T.cream]; for (let i = 0; i < n; i++) { const a = x0 + i * w, tint = cs[i % cs.length], P = [[0, 0], [0, -h * 0.55], [0.16, -h * 0.82], [0.5, -h], [0.84, -h * 0.82], [1, -h * 0.55], [1, 0]].map(([u, v]) => [a + u * w, y + v, z]); const u0 = m.any(2); for (let k = 1; k < P.length - 1; k++) for (const t of [[P[0], P[k], P[k + 1]], [P[0], P[k + 1], P[k]]]) m.tri(...t, 'canvas', { tint, uvs: t.map((q) => [(u0 + q[0]) / 2.4, q[1] / 2.4]) }); } m.box(x0, y - 0.02, z - 0.02, x1, y + 0.07, z + 0.025, 'wood', { tint: o.bar ?? T.gold }); return m; }
/** Canvas in stripes over a frame: a pent roof from (y0 at z1) up to (y1 at z0). */
export function awning(m, x0, x1, z0, z1, y0, y1, o = {}) { const n = Math.max(2, Math.round((x1 - x0) / (o.wide ?? 0.45))), w = (x1 - x0) / n, cs = o.c ?? [T.wine, T.cream]; for (let i = 0; i < n; i++) { const a = x0 + i * w; m.sheet([a, y0, z1], [a + w, y0, z1], [a + w, y1, z0], [a, y1, z0], 'canvas', { tint: cs[i % cs.length], split: 1 }); } hem(m, x0, x1, y0, z1 + 0.01, { ...o, wide: w }); return m; }
/** A turned post, painted like a stick of candy. */
export function candy(m, x, y0, z, h, r = 0.09, c = [T.wine, T.cream]) { m.lathe(x, y0, z, [[r * 1.7, 0], [r * 1.7, 0.1], [r * 1.1, 0.16]], 8, 'wood', { tint: T.gold }); const n = Math.max(4, Math.round(h / 0.22)); for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const a0 = ((k + i * 1) / 8) * Math.PI * 2, a1 = ((k + 1 + i) / 8) * Math.PI * 2, y = (u) => y0 + 0.16 + ((h - 0.32) * u) / n, P = (a, u) => [x + Math.cos(a) * r, y(u), z - Math.sin(a) * r], N = (a) => [Math.cos(a), 0, -Math.sin(a)], s = Math.PI / 4; m.quad(P(a0, i), P(a1, i), P(a1 + s, i + 1), P(a0 + s, i + 1), 'wood', { tint: c[(k >> 1) % 2], normals: [N(a0), N(a1), N(a1 + s), N(a0 + s)] }); } m.lathe(x, y0 + h - 0.16, z, [[r * 1.1, 0], [r * 1.7, 0.06], [r * 1.7, 0.16]], 8, 'wood', { tint: T.gold }); return m; }
/** A round thing with the picture `L` on its face, looking to +z. */
export function plaque(m, x, y, z, r, L, o = {}) { const n = o.n ?? 32; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, P = (q, R = r) => [x + Math.cos(q) * R, y + Math.sin(q) * R, z], uv = (q) => [0.5 + Math.cos(q) * 0.5, 0.5 + Math.sin(q) * 0.5]; m.tri([x, y, z], P(a), P(b), L, { uvs: [[0.5, 0.5], uv(a), uv(b)], tint: o.tint }); if (o.rim) { const R = r + o.rim, d = o.deep ?? 0.08, F = (q, k, h) => [x + Math.cos(q) * k, y + Math.sin(q) * k, z + h]; m.quad(F(a, r, d), F(a, R, d), F(b, R, d), F(b, r, d), 'wood', { tint: o.rimTint ?? T.gold, edge: 'lr' }); m.quad(F(a, R, -0.02), F(b, R, -0.02), F(b, R, d), F(a, R, d), 'wood', { tint: o.rimTint ?? T.gold }); m.quad(F(a, r, d), F(b, r, d), F(b, r, 0), F(a, r, 0), 'wood', { tint: T.dark }); } } return m; }

/**
 * A round (or longish) tent in the game's own form (src/data/tents.js): { at, r: [x, z], square, eave, peak, peaks: [[x, z], ..], bands,
 * colors, trim, open: [[x, z, half]] }. Outside on `m`, inside on `inn` (lit through by its own lamps). Its foot at y.
 */
export function tent(P, t, o = {}) {
  const m = P.mesh('out'), inn = P.mesh(o.inn ?? 'intent'), n = t.bands ?? 36, pow = 2 / (t.square ?? 2.6), [cx, cz] = t.at, y0 = t.y ?? 0, ringAt = (i, k = 1) => { const a = ((i + 0.5) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [cx + Math.sign(c) * Math.abs(c) ** pow * t.r[0] * k, cz + Math.sign(s) * Math.abs(s) ** pow * t.r[1] * k]; };
  const top = ([x, z]) => t.peaks.length === 1 ? t.peaks[0] : (() => { let best = null, bd = 1e9; const [[ax, az], [bx, bz]] = t.peaks, u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return [ax + (bx - ax) * u, az + (bz - az) * u, u]; })();
  const sag = (u) => u ** 1.55 * 0.9 + u * 0.1, rows = 6, H = t.peak - t.eave, open = (a, b) => (t.open ?? []).some(([x, z, w]) => Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z) < w), hex = (k) => t.colors[k % t.colors.length];
  const roofP = (p, u) => { const q = top(p), ridge = t.peaks.length > 1 ? 1 - 0.1 * Math.sin(Math.PI * q[2]) : 1, R = 1 - u; return [q[0] + (p[0] - q[0]) * R, y0 + t.eave + H * sag(u) * ridge, q[1] + (p[1] - q[1]) * R]; };
  for (let i = 0; i < n; i++) {
    const a = ringAt(i), b = ringAt(i + 1), tint = hex(i), ways = open(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]), W = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], out = [-W[1] * -1, W[0] * -1];
    // every stripe is one breadth of cloth from the pole to the ground: the strokes of the ink run down it and gather at its seams
    const slip = (i * 0.618) % 1, gore = (y0, y1) => (i % 2 ? [1, slip + y0 / (len * 1.9), 0, slip + y1 / (len * 1.9)] : [0, slip + y0 / (len * 1.9), 1, slip + y1 / (len * 1.9)]); let up = t.eave;
    // the wall: foot a little out, as canvas is pegged; the outside is the side away from the middle
    const f = (p, k) => [cx + (p[0] - cx) * k, cz + (p[1] - cz) * k], fa = f(a, 1.012), fb = f(b, 1.012), Q = [[fb[0], y0, fb[1]], [fa[0], y0, fa[1]], [a[0], y0 + t.eave, a[1]], [b[0], y0 + t.eave, b[1]]];
    if (!ways) { m.quad(...Q, 'canvas', { tint, split: 1.3, sub: gore(0, t.eave) }); inn.quad(Q[1], Q[0], Q[3], Q[2], 'canvas', { tint: dim(tint, 0.82), split: 1.3, sub: gore(0, t.eave) }); }
    for (let k = 0; k < rows; k++) { const u0 = k / rows, u1 = (k + 1) / rows, A = roofP(b, u0), B = roofP(a, u0), C = roofP(a, u1), D = roofP(b, u1), wide = Math.hypot(C[0] - D[0], C[2] - D[2]); if (wide < 0.02) { m.tri(A, B, C, 'canvas', { tint }); inn.tri(B, A, C, 'canvas', { tint: dim(tint, 0.82) }); } else { const s = Math.hypot(D[0] - A[0], D[1] - A[1], D[2] - A[2]), q = gore(up, up + s); up += s; m.quad(A, B, C, D, 'canvas', { tint, sub: q }); inn.quad(B, A, D, C, 'canvas', { tint: dim(tint, 0.82), sub: q }); } }
    // the hem, tongue by tongue, and a rope to a peg
    const g = (p, k) => [cx + (p[0] - cx) * k, cz + (p[1] - cz) * k], ha = g(a, 1.03), hb = g(b, 1.03), h = o.hem ?? 0.55, y = y0 + t.eave + 0.08, U = [[0, 0], [0, -0.5], [0.2, -0.82], [0.5, -1], [0.8, -0.82], [1, -0.5], [1, 0]].map(([u, v]) => [hb[0] + (ha[0] - hb[0]) * u, y + v * h, hb[1] + (ha[1] - hb[1]) * u]); for (let k = 1; k < U.length - 1; k++) { m.tri(U[0], U[k], U[k + 1], 'canvas', { tint: hex(i + 1), uv: [i * 0.7, 0] }); m.tri(U[0], U[k + 1], U[k], 'canvas', { tint: hex(i + 1), uv: [i * 0.7, 0] }); }
    m.rod([ha[0], y, ha[1]], [hb[0], y, hb[1]], 0.05, 0.05, 5, 'wood', { tint: t.trim }); if (o.ropes !== 0 && i % 3 === 0 && !open(ringAt(i - 1), a) && !ways) { const e = f(a, 1), out2 = [a[0] - cx, a[1] - cz], L = Math.hypot(...out2), far = [e[0] + (out2[0] / L) * 1.7, e[1] + (out2[1] / L) * 1.7]; m.rod([ha[0], y, ha[1]], [far[0], y0 + 0.1, far[1]], 0.018, 0.018, 4, 'cloth', { tint: T.cream }); m.rod([far[0], y0 - 0.1, far[1]], [far[0] + (out2[0] / L) * 0.12, y0 + 0.4, far[1] + (out2[1] / L) * 0.12], 0.04, 0.03, 5, 'wood', { tint: T.brown }); }
    // lamps up the seams and round the eave
    if (o.lamps !== 0) { P.row([[ha[0], y + 0.1, ha[1]], [hb[0], y + 0.1, hb[1]]], o.gap ?? 0.55, { c: o.lampC ?? GLOW.warm, r: o.r ?? 0.05 }); if (i % (o.seams ?? 4) === 0) P.row(Array.from({ length: 8 }, (_, k) => { const q = roofP(a, k / 7.4); return [q[0], q[1] + 0.09, q[2]]; }), (o.gap ?? 0.55) * 1.7, { c: o.seamC ?? GLOW.gold, r: o.r ?? 0.05 }); }
  }
  for (const [x, z] of t.peaks) { const h = y0 + t.peak; m.lathe(x, h - 0.35, z, [[0.34, 0], [0.26, 0.25], [0.1, 0.42], [0.2, 0.62], [0.24, 0.8], [0.14, 0.98], [0.03, 1.2], [0.028, 3.0]], 8, 'wood', { tint: t.trim }); P.fig('pennant', x, h + 1.55, z, o.flag ?? 0, (o.flagK ?? 1), { print: { s: 90, coarse: 1.3, self: 0.25, args: [o.flagC ?? t.trim] , key: 'pennant' + (o.flagC ?? t.trim) } }); if (o.pole !== 0) inn.rod([x, y0, z], [x, h, z], 0.13, 0.1, 8, 'wood', { tint: T.cream }); }
  return { ringAt, roofP };
}
/** A great printed bill on an outer wall: rays in a frame, the paper figures before it ([kind, right, up, size]), a row of bulbs and a light above. x, z: the wall's face; turn: which way it looks (0 is +z). */
export function bill(P, m, x, z, turn, w, y0, y1, frame, figs, glow = GLOW.warm) { const a = (turn * Math.PI) / 180, S = Math.sin(a), C = Math.cos(a), at = (u, out) => [x + C * u + S * out, z - S * u + C * out];
  within(m, [x + S * 0.07, 0, z + C * 0.07, a], () => { face(m, -w / 2, w / 2, [[y0, y1, 'rays', '#ffffff', { whole: true }]], [], { split: 1.5 }); for (const [l, b, r, t] of [[-w / 2 - 0.09, y0 - 0.09, w / 2 + 0.09, y0], [-w / 2 - 0.09, y1, w / 2 + 0.09, y1 + 0.09], [-w / 2 - 0.09, y0, -w / 2, y1], [w / 2, y0, w / 2 + 0.09, y1]]) m.box(l, b, -0.05, r, t, 0.07, 'wood', { tint: frame }); });
  for (const [kind, u, v, k, more = {}] of figs) { const [name, , print] = KINDS[kind], [X, Z] = at(u, 0.16); P.fig(name, X, v, Z, turn, k, { ...more, print }); }
  const n = Math.round(w / 0.38), [lx, lz] = at(0, 1.3); P.row(Array.from({ length: n }, (_, i) => { const [X, Z] = at(-w / 2 + ((i + 0.5) * w) / n, 0.14); return [X, y1 + 0.14, Z]; }), 0.4, { r: 0.05 }); P.lamp(lx, y1 - 0.5, lz, { c: glow, power: 2.2, reach: 3.4 }); return P; }
