// The small shapes every plant is cut from: blades, leaves, stems, lumps, ribbed columns. A plant is a heap of them in flat
// colours, dark at the root and light at the tips, with the light of the whole plant on every leaf (a round bush is lit as
// one round thing, not as a hundred scraps). Virgil, AD, 2026-12-24.
import * as THREE from 'three';
const { sin, cos, PI, min, max, sqrt, hypot } = Math, TAU = PI * 2;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const C = new THREE.Color(); const known = new Map();
/** '#aabbcc' as linear numbers. */
export const ink = (h) => { let c = known.get(h); if (!c) { C.set(h); c = [C.r, C.g, C.b]; known.set(h, c); } return c; };
export const blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const dim = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
export function dice(key) { let h = 1779033703; for (const c of String(key)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); } const r = () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; r.in = (a, b) => a + (b - a) * r(); r.of = (l) => l[Math.floor(r() * l.length)]; return r; }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const V = { sub, add, cross, unit };

export class Plant {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.way = []; this.core = []; this.w = 1; this.leaves = []; }
  tri(a, b, c, ca, cb, cc, n) { const f = n ?? unit(cross(sub(b, a), sub(c, a))); this.pos.push(...a, ...b, ...c); this.col.push(...ca, ...(cb ?? ca), ...(cc ?? ca)); if (Array.isArray(f[0])) this.nor.push(...f[0], ...f[1], ...f[2]); else this.nor.push(...f, ...f, ...f); this.way.push(this.w, this.w, this.w); return this; }
  quad(a, b, c, d, ca, cb, n) { this.tri(a, b, c, ca, ca, cb ?? ca, n); return this.tri(a, c, d, ca, cb ?? ca, cb ?? ca, n); }
  /** A leaf: a kite from p along d, l long and w wide, its flat side to `face`; n: the light on it. */
  leaf(p, d, l, w, c0, c1, n, face = [0, 1, 0], fat = 0.42) { let s = cross(d, face); if (hypot(...s) < 1e-3) s = cross(d, [1, 0, 0]); s = unit(s); const m = add(p, d, l * fat), t = add(p, d, l), a = add(m, s, w / 2), b = add(m, s, -w / 2), cm = blend(c0, c1, 0.5); this.leaves.push([this.pos.length / 9, 2]); this.tri(p, a, t, c0, cm, c1, n); return this.tri(p, t, b, c0, c1, cm, n); }
  /** A blade of grass: rises along d and bends over by `bend`. */
  blade(p, d, l, w, c0, c1, bend = 0.3, n = [0, 1, 0]) { const s = unit(cross(d, [d[2], 0, -d[0] || 1e-3])), out = unit([d[0], -0.2, d[2]]), side = unit([-d[2] || 1e-3, 0, d[0]]), m = add(p, d, l * 0.55), t = add(add(m, d, l * 0.45), out, l * bend); t[1] -= l * bend * 0.3; const cm = blend(c0, c1, 0.55); const a = add(p, side, w / 2), b = add(p, side, -w / 2), e = add(m, side, w * 0.36), f = add(m, side, -w * 0.36); this.leaves.push([this.pos.length / 9, 3]); this.tri(a, e, f, c0, cm, cm, n); this.tri(a, f, b, c0, cm, c0, n); return this.tri(e, t, f, cm, c1, cm, n); }
  /** A stem or a branch through the points, r0 thick at its foot and r1 at its end, k sides. */
  stem(pts, r0, r1, c0, c1, k = 3, lit = true) {
    const ring = pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], d = unit(sub(b, a)); let s = cross(d, [0.31, 0.2, 0.93]); s = unit(s); const u = cross(d, s), r = mix(r0, r1, i / (pts.length - 1)); return Array.from({ length: k }, (_, j) => { const q = j / k * TAU, n = add([s[0] * cos(q), s[1] * cos(q), s[2] * cos(q)], u, sin(q)); return { p: add(p, n, r), n }; }); });
    for (let i = 0; i < ring.length - 1; i++) { const ca = blend(c0, c1, i / (pts.length - 1)), cb = blend(c0, c1, (i + 1) / (pts.length - 1)); for (let j = 0; j < k; j++) { const a = ring[i][j], b = ring[i][(j + 1) % k], c = ring[i + 1][(j + 1) % k], d = ring[i + 1][j]; if (lit) { this.tri(a.p, c.p, b.p, ca, cb, ca); this.tri(a.p, d.p, c.p, ca, cb, cb); } else { this.tri(a.p, c.p, b.p, ca, cb, ca, [a.n, c.n, b.n]); this.tri(a.p, d.p, c.p, ca, cb, cb, [a.n, d.n, c.n]); } } } return this;
  }
  /** A lump: a ball of few faces, squashed by s, rough by `rough`; core: it is the body that throws the shadow. */
  lump(c, r, s, colour, { detail = 0, rough = 0, rnd = () => 0.5, core = false, only = false, soft = true, top = null } = {}) {
    const g = detail < 0 ? new THREE.OctahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position, seen = new Map(), at = (i) => { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(3)).join(); let q = seen.get(k); if (q === undefined) { q = 1 + (rnd() - 0.5) * rough; seen.set(k, q); } const y = c[1] + P.getY(i) * r * s[1] * q; return [c[0] + P.getX(i) * r * s[0] * q, max(c[1] < r && !this.free ? 0 : -1e9, y), c[2] + P.getZ(i) * r * s[2] * q]; }, nn = (i) => unit([P.getX(i) / s[0], P.getY(i) / s[1], P.getZ(i) / s[2]]);
    for (let i = 0; i < P.count; i += 3) { const a = at(i), b = at(i + 1), d = at(i + 2); if (core) this.core.push(...a, ...b, ...d); if (only) continue; const k = (i) => (top ? blend(colour, top, clamp(P.getY(i) * 0.6 + 0.4)) : colour); this.tri(a, b, d, k(i), k(i + 1), k(i + 2), soft ? [nn(i), nn(i + 1), nn(i + 2)] : undefined); } g.dispose(); return this;
  }
  /** A ribbed column (a cactus) up through the points; r(t) its thickness from foot to top, closed with a dome. */
  ribs(pts, r, n, c0, c1, { deep = 0.80, spines = null, cap = true } = {}) {
    const N = n * 2, M = pts.length, rings = pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(M - 1, i + 1)], d = unit(sub(b, a)); let s = unit(cross(d, [0.12, 0.1, 0.98])); const u = cross(d, s), R = r(i / (M - 1)); return Array.from({ length: N }, (_, j) => { const q = j / N * TAU, k = R * (j % 2 ? deep : 1); return add(add(p, s, cos(q) * k), u, sin(q) * k); }); });
    for (let i = 0; i < M - 1; i++) for (let j = 0; j < N; j++) { const j1 = (j + 1) % N, a = rings[i][j], b = rings[i][j1], c = rings[i + 1][j1], d = rings[i + 1][j], ca = j % 2 ? c0 : c1, cb = j1 % 2 ? c0 : c1; const f = unit(cross(sub(d, a), sub(b, a))); this.tri(a, c, b, ca, cb, cb, f); this.tri(a, d, c, ca, ca, cb, f); }
    if (cap) { const e = rings[M - 1], d = unit(sub(pts[M - 1], pts[M - 2])), t = add(pts[M - 1], d, r(1) * 0.35); for (let j = 0; j < N; j++) this.tri(e[j], t, e[(j + 1) % N], j % 2 ? c0 : c1, c1, j % 2 ? c1 : c0); } return this;
  }
  /** Takes another plant in, moved, turned and scaled. */
  take(o, x, y, z, turn = 0, k = 1, tint = null, lean = 0) { const c = cos(turn), s = sin(turn), cl = cos(lean), sl = sin(lean), put = (A, out, i, v, m) => { let px = A[i] * m, py = A[i + 1] * m, pz = A[i + 2] * m; [px, py] = [px * cl - py * sl, px * sl + py * cl]; out.push(px * c + pz * s + (v ? x : 0), py + (v ? y : 0), -px * s + pz * c + (v ? z : 0)); }; for (let i = 0; i < o.pos.length; i += 3) { put(o.pos, this.pos, i, true, k); put(o.nor, this.nor, i, false, 1); this.col.push(o.col[i] * (tint?.[0] ?? 1), o.col[i + 1] * (tint?.[1] ?? 1), o.col[i + 2] * (tint?.[2] ?? 1)); this.way.push(o.way[i / 3]); } for (let i = 0; i < o.core.length; i += 3) put(o.core, this.core, i, true, k); return this; }
  /** The same plant with only `keep` of its leaves (0 to 1), each grown so that together they cover as much: for a little way off. */
  thin(keep) {
    const o = new Plant(), k = min(1.6, 1 / sqrt(keep)), off = new Set(), big = new Map(); let sum = 0; for (const [at, n] of this.leaves) { sum += keep; const on = sum >= 1; if (on) sum -= 1; for (let i = at; i < at + n; i++) if (on) big.set(i, at); else off.add(i); }
    for (let i = 0; i < this.pos.length / 9; i++) { if (off.has(i)) continue; const at = big.get(i), a = at === undefined ? null : this.pos.slice(at * 9, at * 9 + 3); for (let j = i * 9; j < i * 9 + 9; j++) { o.pos.push(a ? a[j % 3] + (this.pos[j] - a[j % 3]) * k : this.pos[j]); o.nor.push(this.nor[j]); o.col.push(this.col[j]); } o.way.push(...this.way.slice(i * 3, i * 3 + 3)); } o.core = this.core; return o;
  }
  /** The same plant from far off, eight triangles: eight pointed leaves, as long as it is that way, in its own colours. */
  speck() {
    const n = this.pos.length / 9, q = [], c = [[0, 0, 0, 0], [0, 0, 0, 0]], top = max(...this.pos.filter((_, i) => i % 3 === 1)), o = new Plant(); o.w = 0;
    for (let i = 0; i < n; i++) { const P = [0, 1, 2].map((k) => this.pos.slice(i * 9 + k * 3, i * 9 + k * 3 + 3)), a = hypot(...cross(sub(P[1], P[0]), sub(P[2], P[0]))), y = (P[0][1] + P[1][1] + P[2][1]) / 3; q.push(...P.map((v) => [hypot(v[0], v[2]), v[1]])); for (const [h, w] of [[0, clamp(1.4 - y / top * 1.6)], [1, clamp(y / top * 1.6 - 0.4)]]) { for (let k = 0; k < 9; k++) c[h][k % 3] += this.col[i * 9 + k] / 3 * a * w; c[h][3] += a * w; } }
    const [c0, c1] = c.map((v) => (v[3] ? [v[0] / v[3], v[1] / v[3], v[2] / v[3]] : c[1].slice(0, 3)));
    const reach = (e) => { const d = [cos(e), sin(e)], far = q.map((v) => v[0] * d[0] + v[1] * d[1]).sort((x, y) => y - x); return far[Math.floor(far.length * 0.03)]; };
    for (let i = 0; i < 8; i++) { const a = i * 2.4 + 0.3, e = 0.3 + (i * 3 % 8) / 7 * 0.75, r = reach(e) * (1.04 - (i % 3) * 0.05), out = [cos(a) * cos(e), sin(e), sin(a) * cos(e)], w = r * 0.31, s = [-sin(a) * w, w * (i % 2 ? 0.5 : -0.1), cos(a) * w], f = [cos(a) * r * 0.22, r * 0.12, sin(a) * r * 0.22]; o.tri(add(f, s, -1), add(f, s, 1), add([0, 0, 0], out, r), c0, c0, c1, unit([out[0], out[1] + 0.35, out[2]])); }
    return o;
  }
  get triangles() { return this.pos.length / 9; }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nor), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.col.map((v) => Math.round(clamp(sqrt(max(0, v))) * 255))), 3, true)); g.setAttribute('way', new THREE.BufferAttribute(new Float32Array(this.way), 1)); return g; }
  shade() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.core), 3)); g.computeVertexNormals(); return g; }
}
