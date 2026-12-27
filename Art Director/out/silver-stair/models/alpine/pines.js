// Pines with snow on their boughs, in three shapes and a plain one for far off. One tree stands 1 high; the instance makes it 4 to 11 m.   Virgil, AD, 2026-12-27.
import { PI, TAU, sin, cos, abs, hypot, some } from './bits.js';
const GREEN = ['#2c4a48', '#3d605a', '#35544f'], SNOW = '#eef3ff', TRUNK = '#4a3f3c';
/** tiers: [foot, radius, top]; n: how many boughs round; bare: how many boughs carry no snow. */
export const SHAPES = {
  pine: { n: 8, bare: 0.2, tiers: [[0.08, 0.2, 0.36], [0.24, 0.17, 0.52], [0.4, 0.135, 0.68], [0.56, 0.1, 0.83], [0.72, 0.065, 1]] },
  tall: { n: 7, bare: 0.32, tiers: [[0.14, 0.115, 0.34], [0.26, 0.125, 0.46], [0.39, 0.108, 0.59], [0.52, 0.088, 0.72], [0.65, 0.066, 0.85], [0.78, 0.042, 1]] },
  laden: { n: 7, bare: 0.04, tiers: [[0.03, 0.29, 0.4], [0.25, 0.24, 0.62], [0.47, 0.17, 0.82], [0.68, 0.1, 1]] },
  far: { n: 5, bare: 0.1, tiers: [[0.08, 0.2, 0.46], [0.36, 0.145, 0.74], [0.62, 0.085, 1]] },
};
export function pineShape(T, S, seed = 0) {
  const pos = [], nor = [], col = [], K = new T.Color(), N = S.n, put = (p, q, r, t) => { const u = q.map((v, k) => v - p[k]), w = r.map((v, k) => v - p[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...n) || 1; K.set(t); for (const v of [p, q, r]) { pos.push(...v); nor.push(n[0] / l, abs(n[1] / l), n[2] / l); col.push(K.r, K.g, K.b); } };
  S.tiers.forEach(([y, r, y1], j) => { const lean = [(some(j, seed) - 0.5) * 0.03, (some(seed, j) - 0.5) * 0.03], at = (a, R, h) => [sin(a) * R + lean[0] * h, h, cos(a) * R + lean[1] * h]; for (let i = 0; i < N; i++) { const a = (i / N) * TAU + j * 0.4 + seed, b = ((i + 1) / N) * TAU + j * 0.4 + seed, c = (a + b) / 2, R = r * (0.82 + 0.42 * some(i + seed, j)), A = at(a, r * 0.62, y + 0.035), B = at(b, r * 0.62, y + 0.035), M = at(c, R, y - 0.02 - 0.02 * some(j, i + seed)), P = at(0, 0, y1); put(A, M, P, GREEN[(i + j) % 3]); put(M, B, P, GREEN[(i + j + 1) % 3]);
    if (some(i + seed, j + 5) > S.bare) { const lift = 0.018, q = (v) => [v[0] * 1.06, v[1] + lift, v[2] * 1.06], M2 = [M[0] * 0.86, M[1] + 0.05, M[2] * 0.86]; put(q(A), q(M2), q(P), SNOW); put(q(M2), q(B), q(P), SNOW); } } });
  const m = N > 5 ? 4 : 3; for (let i = 0; i < m; i++) { const a = (i / m) * TAU, b = ((i + 1) / m) * TAU; put([sin(a) * 0.025, -0.12, cos(a) * 0.025], [sin(b) * 0.025, -0.12, cos(b) * 0.025], [0, 0.3, 0], TRUNK); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('skyVis', new T.Float32BufferAttribute(new Float32Array(pos.length / 3).fill(0.9), 1)); return g;
}
/** Where they stand: on the rock's own faces, in stands with bare snow between. list out: [x, y, z, height, distance from what is walked]. */
export function plant(g, o) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, F = [], W = []; let all = 0;
  for (let i = 0; i < P.length; i += 9) { const ny = N[i + 1], x = (P[i] + P[i + 3] + P[i + 6]) / 3, y = (P[i + 1] + P[i + 4] + P[i + 7]) / 3, z = (P[i + 2] + P[i + 5] + P[i + 8]) / 3; if (ny < (o.flat ?? 0.6) || y < o.low || y > o.high) continue; const d = o.near(x, y, z); if (d < o.clear || d > o.reach) continue; const a = 0.5 * hypot((P[i + 4] - P[i + 1]) * (P[i + 8] - P[i + 2]) - (P[i + 5] - P[i + 2]) * (P[i + 7] - P[i + 1]), (P[i + 5] - P[i + 2]) * (P[i + 6] - P[i]) - (P[i + 3] - P[i]) * (P[i + 8] - P[i + 2]), (P[i + 3] - P[i]) * (P[i + 7] - P[i + 1]) - (P[i + 4] - P[i + 1]) * (P[i + 6] - P[i])); all += a / (1 + d / 60); F.push(i, d); W.push(all); }
  const out = []; for (let k = 0; k < o.tries && out.length < o.many; k++) { const w = some(k, 1) * all; let a = 0, b = W.length - 1; while (a < b) { const m = (a + b) >> 1; if (W[m] < w) a = m + 1; else b = m; } const i = F[a * 2]; let u = some(k, 2), v = some(k, 3); if (u + v > 1) { u = 1 - u; v = 1 - v; } const at = [0, 1, 2].map((c) => P[i + c] + (P[i + 3 + c] - P[i + c]) * u + (P[i + 6 + c] - P[i + c]) * v); if (o.grove(at[0], at[2]) < some(k, 4)) continue; const d = o.near(...at); if (d < o.clear || o.keep?.(at) === false) continue; const h = 4 + 6.5 * some(k, 5) ** 1.4; if (out.some((q) => hypot(q[0] - at[0], q[2] - at[2]) < 0.24 * (h + q[3]))) continue; out.push([at[0], at[1] - 0.25, at[2], h, d]); } return out;
}
/** The trees as instances: three shapes near by, the plain one beyond `far` metres. Four draws. */
export function pines(T, skyLit, list, far = 120) {
  const m = skyLit(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.defines = { ...(m.defines ?? {}), NO_SNOW: 1 }; const names = ['pine', 'tall', 'laden', 'far'], sort = names.map(() => []); list.forEach((q, i) => sort[q[4] > far ? 3 : [0, 0, 1, 2, 1][Math.floor(some(i, 9) * 5)]].push(q));
  const group = new T.Group(), M = new T.Matrix4(), Q = new T.Quaternion(), U = new T.Vector3(0, 1, 0); group.name = 'alpine:pines';
  sort.forEach((L, k) => { if (!L.length) return; const q = new T.InstancedMesh(pineShape(T, SHAPES[names[k]], k), m, L.length); L.forEach(([x, y, z, h], i) => { const w = h * (0.9 + 0.35 * some(i, 71)); q.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(U, some(i, 72) * TAU), new T.Vector3(w, h, w))); }); q.name = `alpine:${names[k]}`; q.castShadow = k < 3; q.receiveShadow = k < 3; q.computeBoundingSphere(); group.add(q); }); return group;
}
