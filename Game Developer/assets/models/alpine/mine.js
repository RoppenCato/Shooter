// The silver mine inside the mountain: rock grown round Wade, GD's caves (level.land.caves) as one closed skin. It breaks in blocks, as rock does under a
// pick, lies in cool layers that run through the whole mountain, and a vein of silver goes with him from the mouth down through the hall to the den.
// The rules know plain boxes of air: the walls stand on their sides or up to a foot behind them, the floors are exactly his.
//   const mine = makeMine({ paint }).build(level, world.group);   its stone goes into the world's own group, so a ball's mark finds it (`batch:bedrock:mine`)
//   mine.update(eye); mine.dispose();                             the light of the lamps is laid by rule when it is built, past the corners of the rock
//                                                                                                                        Virgil, AD, 2026-12-29.
import * as T from 'three';
import { Mesh } from '../houses/mesh.js';
import { LAYER } from '../houses/layers.js';
const { abs, min, max, floor, round, hypot, exp, PI, sin, cos } = Math;
const lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const p = typeof a === 'string' ? hex(a) : a, q = typeof b === 'string' ? hex(b) : b; return p.map((v, i) => v + (q[i] - v) * t); }, times = (c, k) => (typeof c === 'string' ? hex(c) : c).map((v) => min(255, v * k));
/** Luck of three whole numbers, 0 to 1; soft: the same over space. */
export const luck = (a, b, c, s = 0) => { let h = (s ^ Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function soft(x, y, z, s = 0) { const i = floor(x), j = floor(y), k = floor(z), f = (v) => v * v * (3 - 2 * v), a = f(x - i), b = f(y - j), c = f(z - k); let r = 0; for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) for (let t = 0; t < 2; t++) r += luck(i + p, j + q, k + t, s) * (p ? a : 1 - a) * (q ? b : 1 - b) * (t ? c : 1 - c); return r; }

const C = { beds: [['#918698', 1.9], ['#6d6684', 0.7], ['#a79a9a', 1.5], ['#7b7390', 1.1], ['#998d9b', 2.3], ['#5f6787', 0.45], ['#b0a49d', 1.0], ['#837a94', 1.6]], quartz: '#dbe9f0', silver: '#a9cfe0', ore: '#5a7a94', rim: '#5d5675', floor: ['#7d7484', '#a2968f'], way: '#b9a893', snow: '#e6eefa', wood: ['#a9855f', '#94724f', '#b8966e'], iron: '#4a4b50', rust: '#8d5a42' };
const B = [1.75, 1.35, 1.75], NEAR = { inside: 60, outside: 26 };

/** The block a place belongs to: how far its face stands back, how it leans. */
function block(x, y, z) { const i = floor(x / B[0]), j = floor(y / B[1]), k = floor(z / B[2]); let best = 1e9, r = null; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const p = i + a, q = j + b, t = k + c, cx = (p + 0.14 + 0.72 * luck(p, q, t, 1)) * B[0], cy = (q + 0.14 + 0.72 * luck(p, q, t, 2)) * B[1], cz = (t + 0.14 + 0.72 * luck(p, q, t, 3)) * B[2], d = (x - cx) ** 2 + 1.7 * (y - cy) ** 2 + (z - cz) ** 2; if (d < best) { best = d; r = [p, q, t, cx, cy, cz]; } } return r; }
const rough = (x, y, z) => { const [p, q, t, cx, cy, cz] = block(x, y, z), L = (s) => luck(p, q, t, s) - 0.5; return max(0, min(0.36, 0.15 + 0.4 * L(4) + 0.42 * (L(5) * (x - cx) + L(6) * (y - cy) + L(7) * (z - cz)))); };

/** Cuts a flat piece { p, f } along f at c: [what lies below, what lies over it]. */
function split(piece, c) { const F = piece.f; let lo = 0, hi = 0; for (const v of F) { if (v < c - 1e-6) lo++; if (v > c + 1e-6) hi++; } if (!hi) return [piece, null]; if (!lo) return [null, piece]; const A = { p: [], f: [] }, D = { p: [], f: [] }, add = (t, p, g) => { t.p.push(p); t.f.push(g); };
  for (let i = 0; i < F.length; i++) { const j = (i + 1) % F.length, a = F[i], b = F[j]; if (a <= c) add(A, piece.p[i], a); if (a >= c) add(D, piece.p[i], a); if ((a < c && b > c) || (a > c && b < c)) { const t = (c - a) / (b - a), p = piece.p[i].map((v, q) => lerp(v, piece.p[j][q], t)); add(A, p, c); add(D, p, c); } } return [A.p.length > 2 ? A : null, D.p.length > 2 ? D : null]; }

/** The rock as flat faces: [{ q: four corners, mid, dir }], and what asks after it. o, for another place than the mountain of Silver Stair: ends (openings: { k: the axis one goes through,
    s: 1 or -1, which way is out, at, r: [x0, z0, x1, z1], y0, y1, dark }), back(place) how far a wall stands behind his line (below 0: before it), floor: false where his own floor is seen, step. */
export function carve(land, gates = [], o1 = {}) {
  const H = o1.step ?? 0.7;
  const caves = land.caves.map((c) => [c.rect[0], c.y, c.rect[1], c.rect[2], c.top, c.rect[3]]), rooms = [...caves], ends = []; // ends: where the rock stops and the day begins
  for (const e of o1.ends ?? []) { ends.push(e); const [a, b, c, d] = e.r, q = [a, e.y0, b, c, e.y1, d]; q[e.k] = e.s > 0 ? e.at - 1 : e.at - 2; q[e.k + 3] = e.s > 0 ? e.at + 2 : e.at + 1; rooms.push(q); }
  for (const m of land.mouths ?? []) { const [a, b, c, d] = m.rect; if (m.up) { const y = caves.find((q) => q[0] <= a + 0.01 && q[3] >= c - 0.01 && q[2] <= b + 0.01 && q[5] >= d - 0.01 && abs(q[4] - m.y1) < 1.2)?.[4] ?? m.y0; ends.push({ k: 1, s: 1, at: y, y0: y, y1: y, r: [a, b, c, d] }); rooms.push([a, y - 1, b, c, y + 2, d]); } else { const z = (b + d) / 2; ends.push({ k: 2, s: 1, at: z, r: [a, b, c, d], y0: m.y0, y1: m.y1 }); rooms.push([a, m.y0, z - 1, c, m.y1, z + 2]); } }
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const r of rooms) for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], r[k]); hi[k] = max(hi[k], r[k + 3]); }
  // the grid: a row of it must fall in the thinnest floor there is, or two caves that lie over each other would run together
  const o = [lo[0] - 1.43, 0, lo[2] - 1.37], rows = []; { let best = -1; for (let t = 0; t < 14; t++) { const y0 = lo[1] - 1.5 + t * 0.05; let w = 9; for (const a of caves) for (const b of caves) { if (a[4] >= b[1] || b[1] - a[4] > 1.2 || a[0] >= b[3] || b[0] >= a[3] || a[2] >= b[5] || b[2] >= a[5]) continue; let near = -1; for (let j = Math.ceil((a[4] - y0) / H); y0 + j * H < b[1]; j++) near = max(near, min(y0 + j * H - a[4], b[1] - y0 - j * H)); w = min(w, near); } for (const y of new Set(caves.map((q) => q[1]))) w = min(w, 0.05 + abs(((((y - y0) / H) % 1) + 1) % 1 - 0.5) < 0.545 ? 9 : 0.01); if (w > best) { best = w; o[1] = y0; } } rows.push(best); }
  const n = [0, 1, 2].map((k) => Math.ceil((hi[k] - o[k]) / H) + 3), at = (i, j, k) => (j * n[2] + k) * n[0] + i, V = new Uint8Array(n[0] * n[1] * n[2]);
  for (const r of rooms) { const a = [0, 1, 2].map((k) => Math.ceil((r[k] - o[k]) / H)), b = [0, 1, 2].map((k) => floor((r[k + 3] - o[k]) / H)); for (let j = a[1]; j <= b[1]; j++) for (let k = a[2]; k <= b[2]; k++) V.fill(1, at(a[0], j, k), at(b[0], j, k) + 1); }
  const within = (r, p, e = 0.001) => p[0] > r[0] - e && p[0] < r[3] + e && p[1] > r[1] - e && p[1] < r[4] + e && p[2] > r[2] - e && p[2] < r[5] + e;
  /** From a place in the air along one way: where the air ends. */
  const exit = (p, k, s) => { let v = p[k]; for (let g = 0; g < 6; g++) { let far = v; const q = [...p]; q[k] = v + s * 0.01; for (const r of rooms) if (within(r, q)) { const e = s > 0 ? r[k + 3] : r[k]; if (s * (e - far) > 0) far = e; } if (abs(far - v) < 1e-6) break; v = far; } return v; };
  /** 0 where the rock must keep to its line (a mouth, a gate), 1 where it is free. */
  const calm = (x, y, z) => { let d = 9; for (const e of ends) { const [a, b, c, f] = e.r; d = min(d, hypot(e.k === 0 ? e.at - x : max(a - x, 0, x - c), e.k === 1 ? e.at - y : max(e.y0 - y, 0, y - e.y1), e.k === 2 ? e.at - z : max(b - z, 0, z - f))); } for (const g of gates) d = min(d, hypot(max(0, abs(x - g[0]) - g[3]), max(0, abs(y - g[1] - 1.5) - 1.8), max(0, abs(z - g[2]) - g[4]))); return smooth(0.1, 1.5, d); };
  const P = new Map(), corner = (i, j, k) => { const key = at(i, j, k); let c = P.get(key); if (c) return c; const S = [0, 0, 0], N = [0, 0, 0]; let air = 0, down = false; for (let q = 0; q < 8; q++) air += V[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))];
    const cx = [o[0] + (i + 0.5) * H, o[1] + (j + 0.5) * H, o[2] + (k + 0.5) * H], free = calm(...cx), list = [];
    for (let ax = 0; ax < 3; ax++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const e = [0, 0, 0], u = (ax + 1) % 3, v = (ax + 2) % 3; e[u] = a; e[v] = b; const f = [...e]; f[ax] = 1; const p = V[at(i + e[0], j + e[1], k + e[2])], q = V[at(i + f[0], j + f[1], k + f[2])]; if (p === q) continue; const w = p ? e : f, s = p ? 1 : -1; if (ax === 1 && s < 0) down = true; list.push([ax, s, [o[0] + (i + w[0]) * H, o[1] + (j + w[1]) * H, o[2] + (k + w[2]) * H]]); }
    for (const [ax, s, p] of list) { const e = exit(p, ax, s); let back = 0; if (!(ax === 1 && s < 0) && !(down && air > 4)) { const q = [...cx]; q[ax] = e; back = (o1.back ?? rough)(...q) * free; } S[ax] += e + s * back; N[ax]++; }
    c = [0, 1, 2].map((q) => (N[q] ? S[q] / N[q] : cx[q] + (luck(i * 3 + q, j, k, 41) - 0.5) * H * 0.55 * free * (down && q === 1 ? 0 : 1))); c.free = free; P.set(key, c); return c; };
  const out = [], put = (q, turn, dir) => { if (dir < 0 && o1.floor === false) return; if (turn) q.reverse(); const mid = [0, 1, 2].map((a) => (q[0][a] + q[1][a] + q[2][a] + q[3][a]) / 4); for (const e of ends) { const [a, b, c, d] = e.r, w = 0.6, over = (e.k === 0 || (mid[0] > a - w && mid[0] < c + w)) && (e.k === 1 || (mid[1] > e.y0 - w && mid[1] < e.y1 + w)) && (e.k === 2 || (mid[2] > b - w && mid[2] < d + w)), t = q.map((p) => e.s * (p[e.k] - e.at)); if (!over || max(...t) <= 0.001 || min(...t) < -2.2) continue; if (min(...t) >= -0.001) return; q = q.map((p, i) => { const v = [...p]; if (t[i] > 0) v[e.k] = e.at; v.free = 0; return v; }); } out.push({ q, mid, dir }); };
  for (let j = 1; j < n[1] - 1; j++) for (let k = 1; k < n[2] - 1; k++) for (let i = 1; i < n[0] - 1; i++) { const a = V[at(i, j, k)];
    if (a !== V[at(i + 1, j, k)]) put([corner(i, j - 1, k - 1), corner(i, j, k - 1), corner(i, j, k), corner(i, j - 1, k)], !!a, 0);
    if (a !== V[at(i, j + 1, k)]) put([corner(i - 1, j, k - 1), corner(i - 1, j, k), corner(i, j, k), corner(i, j, k - 1)], !!a, a ? 1 : -1);
    if (a !== V[at(i, j, k + 1)]) put([corner(i - 1, j - 1, k), corner(i, j - 1, k), corner(i, j, k), corner(i - 1, j, k)], !!a, 0); }
  const cell = (x, y, z) => { const i = round((x - o[0]) / H), j = round((y - o[1]) / H), k = round((z - o[2]) / H); return i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2] ? 0 : V[at(i, j, k)]; };
  /** How much air lies round a place, 0 to 1. */
  const open = (x, y, z) => { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) s += cell(x + a * 0.8, y + b * 0.8, z + c * 0.8); return s / 27; };
  const sees = (p, q, thin = 1) => { const d = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), m = Math.ceil((d - 0.7) / 0.6); let wall = 0; for (let i = 1; i < m; i++) { const t = i / m; if (!cell(lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t))) { if (++wall > thin) return false; } else wall = 0; } return true; };
  const caveAt = (x, y, z) => { for (let i = 0; i < caves.length; i++) if (within(caves[i], [x, y, z], 0.05)) return i; return -1; };
  return { quads: out, open, sees, cell, caveAt, caves, ends, thin: rows[0], grid: n };
}

/** The faces painted: layers, the vein, the trodden floor. on(cave, mid): the mesh a face goes into. */
export function rock(S, on, { veins = [], ways = [], snow = [], beds = C.beds }) {
  const open = []; // where silver lies in the wall, for what grows on it
  const L = LAYER.plaster, cuts = []; { const TALL = beds.reduce((t, b) => t + b[1], 0); let s = -TALL * 3; while (s < TALL * 9) for (const [c, h] of beds) { cuts.push([s, c]); s += h; } }
  const field = (x, y, z) => y + 0.16 * x - 0.12 * z + 1.1 * (soft(x * 0.16, y * 0.2, z * 0.16, 4) - 0.5), face = (m, pts, n, tint, own = 0) => { const a = n.map(abs), b = m.verts; m.shine = own; for (const p of pts) { const [u, v] = a[1] > a[0] && a[1] > a[2] ? [p[0], p[2]] : a[0] > a[2] ? [p[2], p[1]] : [p[0], p[1]]; m.vert(p, n, u / L.metres, v / L.metres, L.i, tint, [15, 15, 15, 15]); } m.shine = 0; for (let i = 1; i < pts.length - 1; i++) m.idx.push(b, b + i, b + i + 1); };
  const tone = (x, z) => mix(C.floor[0], C.floor[1], soft(x * 0.45, 1, z * 0.45, 73)), way = (x, y, z) => { let k = 0; for (const [a, b, c, d, h] of ways) { if (abs(h - y) > 1) continue; const l = (c - a) ** 2 + (d - b) ** 2 || 1, t = min(1, max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); k = max(k, 1 - smooth(0.6, 2.0, hypot(x - a - (c - a) * t, z - b - (d - b) * t))); } return k; }, white = (x, z) => { let k = 0; for (const [a, b, c, d] of snow) k = max(k, 1 - smooth(0, 1.7, hypot(max(a - x, 0, x - c), max(b - z, 0, z - d)) + 1.6 * (soft(x * 0.8, 2, z * 0.8, 8) - 0.4))); return k; };
  for (const { q, mid, dir } of S.quads) {
    const norm = (a, b, c) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...n); return l < 1e-4 ? null : n.map((v) => v / l); };
    const long = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, one = long(q[0], q[2]) <= long(q[1], q[3]), A = one ? [q[0], q[1], q[2]] : [q[0], q[1], q[3]], D = one ? [q[0], q[2], q[3]] : [q[1], q[2], q[3]], nA = norm(...A), nD = norm(...D), flat = nA && nD && nA[0] * nD[0] + nA[1] * nD[1] + nA[2] * nD[2] > 0.998;
    for (const [pts, n] of flat ? [[q, nA]] : [[A, nA], [D, nD]]) {
      if (!n) continue; const c = [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length), m = on(S.caveAt(c[0] + n[0] * 0.5, c[1] + n[1] * 0.5, c[2] + n[2] * 0.5), mid); if (!m) continue; const id = [round(c[0] * 9), round(c[1] * 9), round(c[2] * 9)], bl = block(...c), k0 = 0.88 + 0.22 * luck(bl[0], bl[1], bl[2], 12) + 0.04 * luck(...id, 12);
      if (dir < 0 && n[1] > 0.8) { const w = white(c[0], c[2]), t = mix(tone(c[0], c[2]), C.way, 0.75 * way(c[0], c[1], c[2])); face(m, pts, n, times(w > 0.45 ? C.snow : t, 0.96 + 0.08 * luck(...id, 5))); continue; }
      let pieces = [{ p: pts }]; for (const V of veins) { const v = V.at, F = pts.map(v), e = V.rim, take = (a, b, give) => { const rest = []; for (const w of pieces) { const [x, r] = split({ p: w.p, f: w.p.map(v) }, a); if (x) rest.push(x); if (!r) continue; const [y, z] = split(r, b); if (z) rest.push(z); if (y) give(y); } pieces = rest; }; if (min(...F) < e && max(...F) > -e) { if (V.ore && soft(c[0] * 0.8, c[1] * 0.8, c[2] * 0.8, 31) > 0.5) take(-0.45 + 0.5 * luck(...id, 3), 0.1 + 0.5 * luck(...id, 4), (w) => face(m, w.p, n, times(C.ore, k0), 0)); take(-1, 1, (w) => { face(m, w.p, n, times(mix(C.quartz, C.silver, luck(...id, 21) < 0.4 ? 0.85 : 0.1), 0.94 + 0.12 * luck(...id, 7)), V.shine); if (V.ore) open.push({ p: w.p[0].map((_, k) => w.p.reduce((s, q) => s + q[k], 0) / w.p.length), n, m }); }); take(-e, e, (w) => face(m, w.p, n, hex(C.rim))); } }
      for (const w of pieces) { const f = w.p.map((p) => field(...p)), lo = min(...f), hi = max(...f); let rest = { p: w.p, f }, col = null; for (const [s, t] of cuts) { if (s <= lo + 0.03) { col = t; continue; } if (s >= hi - 0.03) break; const [a, b] = split(rest, s); if (a) face(m, a.p, n, times(col, k0)); rest = b; col = t; if (!rest) break; } if (rest) face(m, rest.p, n, times(col, k0)); }
    }
  }
  return open;
}

/** The light of a mesh, by rule: the day that comes in at the mouths and the pit, the lamps that a place can see, the dark in the corners. */
export function lit(m, S, lamps, o) {
  const k = m.verts, L = new Uint8Array(k * 3), day = S.ends.filter((e) => !e.dark), had = new Map(); for (let i = 0; i < k; i++) { const p = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], n = [m.nor[i * 3], m.nor[i * 3 + 1], m.nor[i * 3 + 2]], key = `${round(p[0] * 20)},${round(p[1] * 20)},${round(p[2] * 20)},${round(n[0] * 6)},${round(n[1] * 6)},${round(n[2] * 6)}`; let v = had.get(key);
    if (!v) { const e = [p[0] + n[0] * 0.45, p[1] + n[1] * 0.45, p[2] + n[2] * 0.45]; let s = o.sky; for (const q of day) { const [a, b, c, d] = q.r, x = min(c, max(a, p[0])), z = min(d, max(b, p[2])); if (q.k === 1) { const r = hypot(p[0] - x, p[2] - z), h = q.at - p[1], see = S.sees(e, [x, q.at - 0.2, z]) ? 1 : 0.35; s += see * (n[1] > 0.5 ? 0.62 : 0.42) * exp(-r / 2.6) * (0.55 + 0.45 * exp(-h / 9)); } else { const r = hypot(q.k === 0 ? q.at - p[0] : p[0] - x, p[1] - min(q.y1, max(q.y0, p[1])), q.k === 2 ? q.at - p[2] : p[2] - z); s += 0.5 * exp(-r / 3); } }
      let l = 0; for (const [a, b, c, P, R] of lamps) { const dx = a - e[0], dy = b - e[1], dz = c - e[2], d = hypot(dx, dy, dz); if (d > R * 2) continue; const f = max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / (d || 1)) * 0.8 + 0.2; if (d > 1 && !S.sees(e, [a, b, c])) continue; l += (P * f * (1 - smooth(R * 1.2, R * 2, d))) / (1 + (d / (R * 0.42)) ** 2); }
      v = [min(255, s * 255), min(255, l * 255), 255 * min(1, 0.3 + 1.35 * S.open(...e))]; had.set(key, v); }
    L[i * 3] = v[0]; L[i * 3 + 1] = v[1]; L[i * 3 + 2] = v[2]; } return L;
}
export function shape(m, L) { const k = m.pack(L), G = new T.BufferGeometry(), a = (n, arr, c, norm) => G.setAttribute(n, new T.BufferAttribute(arr, c, norm)); a('position', k.position, 3); a('normal', k.normal, 4, true); a('uv', k.uv, 2); a('paint', k.paint, 4); a('edge', k.edge, 4); a('still', k.light, 4); G.setIndex(new T.BufferAttribute(k.index, 1)); G.computeBoundingSphere(); G.computeBoundingBox(); return G; }

/** Can the open air be seen from here? Not deep in the mountain: there the pines, the cloud and the peaks need not be drawn. First the coarse grid, then the caves themselves. */
export function seesDay(S, p) {
  if (S.caveAt(...p) < 0) return true; const C = S.caves, e = 0.36; let last = C[0]; const inside = (c, x, y, z) => x > c[0] - e && x < c[3] + e && y > c[1] - 0.01 && y < c[4] + e && z > c[2] - e && z < c[5] + e, air = (x, y, z) => { if (inside(last, x, y, z)) return true; for (const c of C) if (inside(c, x, y, z)) { last = c; return true; } return false; };
  const clear = (q) => { const n = Math.ceil(hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 0.2); for (let i = 1; i < n; i++) { const t = i / n; if (!air(lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t))) return false; } return true; };
  for (const m of S.ends) { const [a, b, c, d] = m.r, up = m.k === 1; if (hypot(max(a - p[0], 0, p[0] - c), up ? max(0, m.at - 4 - p[1]) : max(m.y0 - p[1], 0, p[1] - m.y1), max(b - p[2], 0, p[2] - d)) < 5) return true; for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) { const q = up ? [lerp(a, c, i / 13), m.at - 0.1, lerp(b, d, j / 8)] : [lerp(a, c, i / 13), lerp(m.y0, m.y1, j / 8), m.at - 0.1]; if (S.sees(p, q, 4) && clear(q)) return true; } }
  return false;
}
/** The skin alone, two triangles a face, a foot deeper in the rock (but not at a mouth): so no sun creeps in where a roof meets a wall. */
function shade(quads) { const had = new Map(), pos = [], idx = [], at = (p) => { let i = had.get(p); if (i === undefined) { i = pos.length / 3; had.set(p, i); pos.push(p[0], p[1], p[2]); } return i; }, long = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; for (const { q } of quads) { const [a, b, c, d] = q.map(at); if (long(q[0], q[2]) <= long(q[1], q[3])) idx.push(a, b, c, a, c, d); else idx.push(a, b, d, b, c, d); }
  const nor = new Float32Array(pos.length); for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], u = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]), w = [0, 1, 2].map((k) => pos[c + k] - pos[a + k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const q of [a, b, c]) for (let k = 0; k < 3; k++) nor[q + k] += n[k]; } for (const [p, i] of had) { const l = hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) pos[i * 3 + k] -= (nor[i * 3 + k] / l) * 0.32 * (p.free ?? 0); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeBoundingSphere(); return G; }

/** Where the silver runs in this mountain: a leaning sheet of it, from the stair down through the hall to the den, now a hand wide, now a yard; and two thin threads beside it. */
const SHEET = (p) => (p[0] + 1.32 * (p[1] - 46) + 0.88 * (p[2] + 13) + 5.7) / 1.87 + 2.0 * (soft(p[0] * 0.17, p[1] * 0.17, p[2] * 0.17, 2) - 0.5) + 0.7 * (soft(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8, 6) - 0.5);
const far = (p) => (p[0] > 21 ? 9 : 0), VEINS = [
  { ore: true, shine: 8, rim: 1.22, at: (p) => far(p) + SHEET(p) / (0.05 + (0.3 + 0.4 * smooth(39, 44, p[1])) * max(0, soft(p[0] * 0.42, p[1] * 0.42, p[2] * 0.42, 9) - 0.3) + 0.15 * soft(p[0] * 2.2, p[1] * 2.2, p[2] * 2.2, 10)) },
  ...[[2.1, 14], [-3.4, 15]].map(([d, q]) => ({ shine: 5, rim: 1.7, at: (p) => far(p) + (SHEET(p) - d - 1.1 * (soft(p[0] * 0.3, p[1] * 0.3, p[2] * 0.3, q) - 0.5)) / max(0.012, 0.11 * soft(p[0] * 0.6, p[1] * 0.6, p[2] * 0.6, q + 3) - 0.02) })),
];

// ---------------------------------------------------------------- what grows and lies there
/** A crystal of six sides, standing on p along d. */
function crystal(m, p, d, r, l, tint, own) { const len = hypot(...d), w = d.map((v) => v / len), up = abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], u0 = x(up, w), ul = hypot(...u0), u = u0.map((v) => v / ul), v = x(w, u), P = (i, h, k) => { const a = ((i + 0.3) / 6) * 2 * PI; return [0, 1, 2].map((q) => p[q] + w[q] * h + (u[q] * cos(a) + v[q] * sin(a)) * r * k); }, tip = [0, 1, 2].map((q) => p[q] + w[q] * l + u[q] * r * 0.18); m.shine = own; for (let i = 0; i < 6; i++) { const t = times(tint, 0.76 + (0.3 * ((i * 5) % 6)) / 5); m.quad(P(i, -0.05, 1), P(i + 1, -0.05, 1), P(i + 1, l * 0.66, 0.94), P(i, l * 0.66, 0.94), 'plaster', { tint: css(t) }); m.tri(P(i, l * 0.66, 0.94), P(i + 1, l * 0.66, 0.94), tip, 'plaster', { tint: css(times(t, 1.12)) }); } m.shine = 0; }
const css = (c) => `#${c.map((v) => round(max(0, min(255, v))).toString(16).padStart(2, '0')).join('')}`;
/** A loose stone, low enough to walk over. */
export function pebble(m, x, y, z, w, h, s, tint) { const a0 = luck(s, 1, 2) * 6, R = (k, yy, j) => Array.from({ length: 5 }, (_, i) => { const a = a0 + ((i + 0.4 * (luck(s, i, j) - 0.5)) / 5) * 2 * PI, q = k * (0.8 + 0.35 * luck(s, i, j + 4)); return [x + cos(a) * q * w * 0.5, y + yy * h, z - sin(a) * q * w * 0.42]; }), A = R(1, -0.1, 1), E = R(0.62, 0.8, 2), top = [x, y + h, z]; for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; m.quad(A[i], A[j], E[j], E[i], 'plaster', { tint: css(times(tint, 0.82 + 0.16 * luck(s, i, 9))) }); m.tri(E[i], E[j], top, 'plaster', { tint: css(times(tint, 1.08)) }); } }
/** An icicle that hangs at p. */
function icicle(m, [x, y, z], l, r, s) { const a0 = luck(s, 3, 1) * 6, P = (i, k, h) => { const a = a0 + (i / 4) * 2 * PI; return [x + cos(a) * r * k, y - h, z - sin(a) * r * k]; }; m.shine = 4; for (let i = 0; i < 4; i++) { const t = css(times(i % 2 ? '#a9d2e4' : '#d9eef5', 0.95)); m.quad(P(i, 0.5, l * 0.55), P(i + 1, 0.5, l * 0.55), P(i + 1, 1, -0.06), P(i, 1, -0.06), 'plaster', { tint: t }); m.tri([x, y - l, z], P(i + 1, 0.5, l * 0.55), P(i, 0.5, l * 0.55), 'plaster', { tint: t }); } m.shine = 0; }

function furnish(S, land, on, open) {
  // crystals where the vein is broad and he comes near
  const had = []; open.sort((a, b) => luck(round(a.p[0] * 50), round(a.p[1] * 50), round(a.p[2] * 50), 5) - luck(round(b.p[0] * 50), round(b.p[1] * 50), round(b.p[2] * 50), 5)); for (const { p, n, m } of open) { const c = S.caveAt(p[0] + n[0] * 0.4, p[1] + n[1] * 0.4, p[2] + n[2] * 0.4), C1 = S.caves[c]; if (!C1 || n[1] > 0.6 || (p[1] - C1[1] < 2.1 && C1[3] - C1[0] < 6) || had.length > 30 || had.some((q) => hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1.5)) continue; had.push(p); const s = had.length * 7, big = p[1] - C1[1] > 2.1 ? 1.25 : 0.7; for (let i = 0; i < 8; i++) { const L = (k) => luck(s * 9 + i, k, 3) - 0.5, t = luck(s * 9 + i, 8, 3) ** 1.6; crystal(m, [p[0] + L(1) * 0.34, p[1] + L(2) * 0.34, p[2] + L(3) * 0.34], [n[0] + 1.5 * L(4), n[1] + 1.5 * L(5) + 0.1, n[2] + 1.5 * L(6)], (0.018 + 0.028 * t) * big, (0.09 + 0.26 * t) * big, mix(C.quartz, C.silver, L(9) + 0.5), 16); } }
  // stones along the foot of the walls: under a hand high
  let k = 0; for (const [i, c] of S.caves.entries()) { if (i > 17 || land.caves[i].y !== c[1]) continue; const W = c[3] - c[0], Dp = c[5] - c[2], count = round((W + Dp) * 1.5); for (let j = 0; j < count; j++) { k++; const a = luck(k, 1, 1), side = luck(k, 2, 1) < W / (W + Dp), e = 0.06 + 0.3 * luck(k, 3, 1) ** 2, lo = luck(k, 4, 1) < 0.5, x = side ? lerp(c[0], c[3], a) : lo ? c[0] + e : c[3] - e, z = side ? (lo ? c[2] + e : c[5] - e) : lerp(c[2], c[5], a); if (!S.cell(x, c[1] + 0.5, z) || S.cell(x, c[1] - 0.6, z)) continue; let wall = 0; for (const [dx, dz] of [[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) if (!S.cell(x + dx, c[1] + 0.8, z + dz)) wall++; if (!wall) continue; const w = 0.16 + 0.3 * luck(k, 5, 1); pebble(on(i, [x, c[1], z]), x, c[1], z, w, min(0.17, w * 0.55), k, luck(k, 6, 1) < 0.12 ? C.quartz : C.beds[floor(luck(k, 7, 1) * 5)][0]); } }
  // ice: round the pit's foot, and in the mouths
  for (const e of S.ends) { const [a, b, c, d] = e.r; if (e.k === 1) { const hall = land.caves.find((q) => q.hall && a > q.rect[0] && c < q.rect[2]); if (!hall) continue; for (let i = 0; i < 46; i++) { const u = luck(i, 11, 1), out = 0.12 + 0.9 * luck(i, 12, 1) ** 2, s = floor(luck(i, 13, 1) * 4), x = s < 2 ? lerp(a, c, u) : s === 2 ? a - out : c + out, z = s < 2 ? (s ? d + out : b - out) : lerp(b, d, u), y = hall.top + 0.12; icicle(on(S.caves.findIndex((q) => q[4] === hall.top && q[0] === hall.rect[0]), [x, y, z]), [x, y, z], 0.35 + 1.5 * luck(i, 14, 1) ** 2, 0.05 + 0.06 * luck(i, 15, 1), i); } }
    else { const i0 = S.caves.findIndex((q) => abs(q[5] - e.at) < 0.1 && q[0] <= a + 0.1 && q[3] >= c - 0.1 && q[1] >= e.y0 - 0.1 && q[1] <= e.y0 + 0.6); if (i0 < 0) continue; for (let i = 0; i < 12; i++) { const x = lerp(a + 0.1, c - 0.1, luck(i, 21, round(a * 9))), z = e.at - 0.15 - 0.5 * luck(i, 22, round(a * 9)); icicle(on(i0, [x, e.y1, z]), [x, e.y1 + 0.02, z], min(e.y1 - e.y0 - 2.15, 0.12 + 0.4 * luck(i, 23, round(a * 9))), 0.03 + 0.02 * luck(i, 24, 1), i + 60); } } }
}

/** The mine of a level as geometry, without a screen. lights: [{ x, y, z, kind }]; gates: [[x, y, z, half width, half depth]]. */
export function mine(level, lights, gates = []) {
  const land = level.land, S = carve(land, gates), meshes = new Map(), hall = land.caves.findIndex((c) => c.hall), pit = S.ends.filter((e) => e.k === 1).map((e) => e.r);
  const name = (i, mid) => { if (i < 0) i = 0; const c = land.caves[i]; return i === hall ? `hall:${mid[0] < -5 ? 'w' : mid[0] > 5 ? 'e' : 'm'}${mid[2] < -13 ? 'n' : 's'}` : c.rect[0] > 13 && i > 17 ? `track:${floor(c.rect[1] / 9)}` : c.y > level.land.caves[hall].top - 5 && c.rect[1] < -20 ? 'stair' : c.y > 45 ? `a:${c.rect[0] < 0 ? 'w' : 'e'}` : c.y > 40 ? `b:${c.rect[0] < 0 ? 'w' : 'e'}` : c.rect[0] < -17.6 ? 'down' : 'den'; };
  const on = (i, mid) => { const k = name(i, mid); let m = meshes.get(k); if (!m) meshes.set(k, (m = new Mesh())); return m; };
  const ways = land.caves.filter((c) => !c.hall && c.rect[0] < 21).map((c) => { const [a, b, d, e] = c.rect, X = d - a > e - b; return X ? [a, (b + e) / 2, d, (b + e) / 2, c.y] : [(a + d) / 2, b, (a + d) / 2, e, c.y]; });
  furnish(S, land, on, rock(S, on, { veins: VEINS, ways, snow: pit }));
  const lamps = lights.filter((l) => S.cell(l.x, l.y, l.z) || S.cell(l.x, l.y + 0.7, l.z)).map((l) => (l.kind === 'fire' ? [l.x, l.y + 0.45, l.z, 2.1, 7] : [l.x, l.y, l.z, 1.15, 6.5]));
  return { S, meshes, lamps, light: (m) => lit(m, S, lamps, { sky: 0.25 }) };
}

export function makeMine({ paint }) {
  return { build(level, world) {
    if (!level.land?.caves?.length) return null; let old = null; world.traverse((o) => { if (o.name === 'land-caves') old = o; }); if (!old) return null; const t0 = performance.now();
    const gates = (level.doors ?? []).filter((d) => level.land.caves.some((c) => d.x > c.rect[0] - 0.5 && d.x < c.rect[2] + 0.5 && d.z > c.rect[1] - 0.5 && d.z < c.rect[3] + 0.5 && d.y0 > c.y - 1 && d.y0 < c.top)).map((d) => [d.x, d.y0, d.z, d.alongX ? 1.6 : 0.5, d.alongX ? 0.5 : 1.6]);
    const M = mine(level, level.view.lights ?? [], gates), parts = [], own = []; let triangles = 0;
    for (const [k, m] of M.meshes) { const g = shape(m, M.light(m)), o = new T.Mesh(g, paint); o.name = `batch:bedrock:mine:${k}`; o.receiveShadow = true; o.castShadow = false; world.add(o); own.push(g); parts.push(o); triangles += g.index.count / 3; }
    let was = null, light = true; const day = (eye) => { if (was && abs(eye.x - was[0]) + abs(eye.y - was[1]) + abs(eye.z - was[2]) < 0.2) return light; was = [eye.x, eye.y, eye.z]; return (light = seesDay(M.S, was)); };
    // what keeps the sun out: the plain skin of the rock, seen by the sun only. His stand-in is not drawn any more; its lids stay
    const skin = new T.Mesh(shade(M.S.quads), new T.MeshBasicMaterial()), g0 = old.geometry, count = g0.drawRange.count, all = skin.geometry.drawRange.count, cast = old.castShadow; skin.name = 'mine:shade'; skin.castShadow = true; own.push(skin.geometry, skin.material); world.add(skin);
    skin.onBeforeRender = () => { skin.geometry.setDrawRange(0, 0); }; skin.onAfterRender = () => { skin.geometry.setDrawRange(0, all); }; g0.setDrawRange(0, 0); old.castShadow = false;
    return { parts, triangles, ms: performance.now() - t0, gates: gates.length, lamps: M.lamps.length, day,
      update(eye) { const inn = M.S.caveAt(eye.x, eye.y, eye.z) >= 0, far = inn ? NEAR.inside : NEAR.outside; for (const o of parts) { const b = o.geometry.boundingBox; o.visible = hypot(max(b.min.x - eye.x, 0, eye.x - b.max.x), max(b.min.y - eye.y, 0, eye.y - b.max.y), max(b.min.z - eye.z, 0, eye.z - b.max.z)) < far; } }, dispose() { g0.setDrawRange(0, count); old.castShadow = cast; skin.removeFromParent(); for (const o of parts) o.removeFromParent(); for (const g of own) g.dispose(); } };
  } };
}
