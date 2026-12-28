// The rock of the silver mine, grown round Wade, GD's rooms (src\data\mine.js, `dug`) as one closed skin: never a hole where two walls meet. It breaks along
// big planes, as rock does under a pick, and lies in layers that run through the whole hill; veins of quartz are cut into it the same way.
// Only plain sums and whole-number luck in here, no sine: the skin must have the same corners in every browser as where its light was worked out.
//   Virgil, AD, 2026-12-28.
import { hex, dim, mix } from '../mission/kit.js';
const { abs, min, max, floor, sqrt, round } = Math;

/** Luck of three whole numbers, 0 to 1. */
export const luck = (a, b, c, s = 0) => { let h = (s ^ Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
/** Soft noise over space, 0 to 1. */
export function soft(x, y, z, s = 0) { const i = floor(x), j = floor(y), k = floor(z), f = (v) => v * v * (3 - 2 * v), a = f(x - i), b = f(y - j), c = f(z - k); let r = 0; for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) for (let t = 0; t < 2; t++) r += luck(i + p, j + q, k + t, s) * (p ? a : 1 - a) * (q ? b : 1 - b) * (t ? c : 1 - c); return r; }

const B = [1.75, 1.3, 1.75]; // how big the blocks are that the rock breaks into
/** The block a place belongs to: how far its face stands back, how it leans, its number. */
function block(x, y, z) {
  const i = floor(x / B[0]), j = floor(y / B[1]), k = floor(z / B[2]); let best = 1e9, r = null;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const p = i + a, q = j + b, t = k + c, cx = (p + 0.14 + 0.72 * luck(p, q, t, 1)) * B[0], cy = (q + 0.14 + 0.72 * luck(p, q, t, 2)) * B[1], cz = (t + 0.14 + 0.72 * luck(p, q, t, 3)) * B[2], d = (x - cx) ** 2 + 1.7 * (y - cy) ** 2 + (z - cz) ** 2; if (d < best) { best = d; r = [p, q, t, cx, cy, cz]; } }
  return r;
}
const boxAt = (b, x, y, z) => { const dx = max(b[0] - x, x - b[3]), dy = max(b[1] - y, y - b[4]), dz = max(b[2] - z, z - b[5]), o = sqrt(max(dx, 0) ** 2 + max(dy, 0) ** 2 + max(dz, 0) ** 2); return o + min(max(dx, dy, dz), 0); };

/** o: { open: [[west, north, east, south, high, how much the upper corners are left standing]], pillars: [[x, z, w, d, high]], fronts: [{ z, from, to, high, faces }], calm(x, y, z): 0 where the rock must keep to its line, 1 where it is free } */
export function skin(o) {
  const H = 0.8, rooms = o.open.map((r) => ({ b: [r[0], -3, r[1], r[2], r[4], r[3]], ch: r[5] ?? 0.45 })), pil = o.pillars.map((p) => [p[0] - p[2] / 2, -3, p[1] - p[3] / 2, p[0] + p[2] / 2, 30, p[1] + p[3] / 2]);
  for (const f of o.fronts) { const s = f.faces === 's'; rooms.push({ b: [f.from - 3, -3, s ? f.z : f.z - 6, f.to + 3, 30, s ? f.z + 6 : f.z], ch: 0, front: true }); rooms.push({ b: [f.from - 3, f.high, s ? f.z - 3 : f.z - 6, f.to + 3, 30, s ? f.z + 6 : f.z + 3], ch: 0, front: true }); }
  /** Below 0 in the air, over it in the rock, as the rules have it (the upper corners cut). */
  const flat = (x, y, z) => { let d = 1e9; for (const { b, ch } of rooms) { let v = boxAt(b, x, y, z); if (ch && v < 0.9) { const e = max(b[0] - x, x - b[3], b[2] - z, z - b[5]); v = max(v, (e + (y - b[4]) + ch) * 0.7071); } if (v < d) d = v; } for (const p of pil) { const v = -boxAt(p, x, y, z); if (v > d) d = v; } return d; };
  const rough = (x, y, z) => { const [p, q, t, cx, cy, cz] = block(x, y, z), L = (s) => luck(p, q, t, s) - 0.5, n = 0.11 + 0.36 * L(4) + 0.42 * (L(5) * (x - cx) + L(6) * (y - cy) + L(7) * (z - cz)); return max(-0.1, min(0.34, n)) * (o.calm ? o.calm(x, y, z) : 1); };
  const X0 = -28.3, Y0 = -1.1, Z0 = -28.3, nx = 72, ny = 21, nz = 72, at = (i, j, k) => (j * nz + k) * nx + i, V = new Float64Array(nx * ny * nz);
  for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const x = X0 + i * H, y = Y0 + j * H, z = Z0 + k * H, d = flat(x, y, z); let v = abs(d) < 1.3 ? d - rough(x, y, z) || 1e-9 : d; if (o.pocket) { const [a, b, c, e, f, g] = o.pocket, q = sqrt(((x - a) / e) ** 2 + ((y - b) / f) ** 2 + ((z - c) / g) ** 2); if (q < 2) v = min(v, (q - 1) * g || 1e-9); } V[at(i, j, k)] = v; }
  const P = new Map(), corner = (i, j, k) => { const key = at(i, j, k); let p = P.get(key); if (p) return p; const S = [0, 0, 0]; let n = 0; const e = (a, b, u, v, w, k3) => { const p0 = V[a], p1 = V[b]; if (p0 < 0 === p1 < 0) return; const t = p0 / (p0 - p1); S[0] += u + (k3 === 0 ? t : 0); S[1] += v + (k3 === 1 ? t : 0); S[2] += w + (k3 === 2 ? t : 0); n++; };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { e(at(i, j + a, k + b), at(i + 1, j + a, k + b), 0, a, b, 0); e(at(i + a, j, k + b), at(i + a, j + 1, k + b), a, 0, b, 1); e(at(i + a, j + b, k), at(i + a, j + b, k + 1), a, b, 0, 2); }
    P.set(key, p = [X0 + (i + S[0] / n) * H, Y0 + (j + S[1] / n) * H, Z0 + (k + S[2] / n) * H]); return p; };
  const out = [], put = (q, turn) => { if (turn) q.reverse(); if (max(q[0][1], q[1][1], q[2][1], q[3][1]) < 0.01) return; const mid = [0, 1, 2].map((a) => (q[0][a] + q[1][a] + q[2][a] + q[3][a]) / 4); if (o.keep && !o.keep(...mid)) return; out.push({ q, mid }); };
  for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) for (let i = 1; i < nx - 1; i++) { const a = V[at(i, j, k)] < 0;
    if (a !== V[at(i + 1, j, k)] < 0) put([corner(i, j - 1, k - 1), corner(i, j, k - 1), corner(i, j, k), corner(i, j - 1, k)], a);
    if (a !== V[at(i, j + 1, k)] < 0) put([corner(i - 1, j, k - 1), corner(i - 1, j, k), corner(i, j, k), corner(i, j, k - 1)], a);
    if (a !== V[at(i, j, k + 1)] < 0) put([corner(i - 1, j - 1, k), corner(i, j - 1, k), corner(i, j, k), corner(i - 1, j, k)], a); }
  /** From a place in or near the rock to one in the air before it: where its light is measured. */
  const free = (p) => { let [x, y, z] = p; for (let n = 0; n < 6; n++) { const d = flat(x, y, z); if (d < -0.06) break; const e = 0.05, g = [flat(x + e, y, z) - d, flat(x, y + e, z) - d, flat(x, y, z + e) - d], l = sqrt(g[0] ** 2 + g[1] ** 2 + g[2] ** 2) || 1, s = d + 0.09; x -= (g[0] / l) * s; y -= (g[1] / l) * s; z -= (g[2] / l) * s; } return [x, max(0.03, y), z]; };
  /** How deep in the hollow a place lies: 0 at its rim, 1 at its bottom. */
  /** How far out from the middle of the hollow: under 1 inside its rim. */
  const rim = (x, y, z) => { if (!o.pocket) return 9; const [a, b, c, e, f, g] = o.pocket; if (z < c - g - 0.6) return 9; return sqrt(((x - a) / e) ** 2 + ((y - b) / f) ** 2) + max(0, z - c - 0.7) * 3 + 0.5 * (soft(x * 1.9, y * 1.9, z * 0.7, 88) - 0.5) + 0.3 * (soft(x * 4.3, y * 4.3, z, 89) - 0.5); };
  const inPocket = (x, y, z) => { if (!o.pocket) return 0; const [a, b, c, e, f, g] = o.pocket; return z > c + 0.05 || sqrt(((x - a) / e) ** 2 + ((y - b) / f) ** 2 + ((z - c) / g) ** 2) > 1.28 ? 0 : min(1, (c + 0.05 - z) / g); };
  return { quads: out, inPocket, rim, flat, free, block, V };
}

/** Cuts a flat piece along a field given at its corners: [what lies below c, what lies over it]. A piece: { p: [[x, y, z], ..], f: { name: [numbers] } }. */
export function split(piece, name, c) {
  const F = piece.f[name], n = F.length; let lo = 0, hi = 0; for (const v of F) { if (v < c - 1e-6) lo++; if (v > c + 1e-6) hi++; } if (!hi) return [piece, null]; if (!lo) return [null, piece];
  const keys = Object.keys(piece.f), A = { p: [], f: {} }, D = { p: [], f: {} }; for (const k of keys) { A.f[k] = []; D.f[k] = []; } const add = (t, p, g) => { t.p.push(p); for (const k of keys) t.f[k].push(g[k]); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = F[i], b = F[j], g = Object.fromEntries(keys.map((k) => [k, piece.f[k][i]])); if (a <= c) add(A, piece.p[i], g); if (a >= c) add(D, piece.p[i], g); if ((a < c && b > c) || (a > c && b < c)) { const t = (c - a) / (b - a), p = piece.p[i].map((v, q) => lerp(v, piece.p[j][q], t)), h = Object.fromEntries(keys.map((k) => [k, k === name ? c : lerp(piece.f[k][i], piece.f[k][j], t)])); add(A, p, h); add(D, p, h); } }
  return [A.p.length > 2 ? A : null, D.p.length > 2 ? D : null];
}
/** The area of a flat piece. */
export const area = (p) => { let s = [0, 0, 0]; for (let i = 1; i < p.length - 1; i++) { const a = p[i].map((v, k) => v - p[0][k]), b = p[i + 1].map((v, k) => v - p[0][k]); s[0] += a[1] * b[2] - a[2] * b[1]; s[1] += a[2] * b[0] - a[0] * b[2]; s[2] += a[0] * b[1] - a[1] * b[0]; } return sqrt(s[0] ** 2 + s[1] ** 2 + s[2] ** 2) / 2; };
export { smooth, lerp, hex, dim, mix };
