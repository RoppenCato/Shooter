// Full sacks: one lying, a stack of them inside a box, and three of grain that stand together.            Virgil, AD, 2026-12-29.
import { dim } from './mesh.js';
const { PI, sin, cos, abs, max } = Math, TAU = 2 * PI, some = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };

/** A full sack lying along x: round in the middle, flat where it lies, its two corners tied into ears. */
export function pocket(m, x0, x1, y, z, R, tint, k) {
  const n = 8, l = x1 - x0, r = (a) => some(a, k * 1.9), U = [[0, 0.42], [0.05, 0.68], [0.2, 0.97], [0.5, 1.05], [0.8, 0.98], [0.95, 0.7], [1, 0.42]], P = (i, j) => { const [u, q] = U[i], a = (j / n) * TAU + PI / 8, w = R * q * (1 + 0.07 * (r(i * 9 + (j % n)) - 0.5)), h = sin(a) * w * (sin(a) < 0 ? 0.86 : 0.94) - 0.018 * sin(u * 3 * PI + k); return [x0 + u * l, y + R * 0.9 + max(-R * 0.88, h), z + cos(a) * w]; };
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < n; j++) m.quad(P(i, j + 1), P(i, j), P(i + 1, j), P(i + 1, j + 1), 'cloth', { tint: dim(tint, 0.94 + 0.1 * r(i * 3 + j)), edge: '' });
  for (const [i, q] of [[0, -1], [U.length - 1, 1]]) { const c = [x0 + (i ? l : 0) + q * 0.012, y + R * 0.9, z]; for (let j = 0; j < n; j++) m.tri(...(q > 0 ? [c, P(i, j + 1), P(i, j)] : [c, P(i, j), P(i, j + 1)]), 'cloth', { tint: dim(tint, 0.9) }); for (const w of [-1, 1]) { const A = [c[0] - q * 0.02, c[1] + 0.02, z + w * R * 0.08], B = [c[0] - q * 0.02, c[1] - 0.02, z + w * R * 0.42], C = [c[0] + q * 0.075, c[1] + 0.045, z + w * R * 0.5]; m.tri(A, B, C, 'cloth', { tint }); m.tri(B, A, C, 'cloth', { tint: dim(tint, 0.9) }); } }
  for (let i = 1; i < 5; i++) { const [a, b] = [P(i, 1), P(i + 1, 1)]; m.quad([a[0], a[1] + 0.004, a[2] + 0.006], [b[0], b[1] + 0.004, b[2] + 0.006], [b[0], b[1] + 0.006, b[2] - 0.006], [a[0], a[1] + 0.006, a[2] - 0.006], 'cloth', { tint: '#6d5338', edge: '' }); }
}
/** A stack of full sacks inside a box w wide (x), d deep (z) and h high, laid along its longer side, each row over the seams of the one below; two or three more on top. */
export function stack(m, w, d, h, tint, s) {
  const turn = d > w, L = turn ? d : w, D = turn ? w : d, rows = max(1, Math.round(h / 0.42)), R = h / rows / 1.7, n = max(1, Math.round(L / 0.98)), c = max(1, Math.round(D / (R * 2.1))), l = L / n; let k = s; if (turn) m.push(0, 0, 0, PI / 2);
  for (let r = 0; r <= rows; r++) { const top = r === rows, off = r % 2 ? 0.5 : 0; for (let i = 0; i < n - (off ? 1 : 0); i++) for (let j = 0; j < c; j++) { k += 1; if (r < rows - 1 && j > 0 && j < c - 1 && i > 0 && i < n - 1) continue; if (top && some(k, 3) < 0.5) continue; const x = -L / 2 + (i + off) * l, q = 0.02 * (some(k, 1) - 0.5), z = -D / 2 + (j + 0.5) * (D / c) + q; pocket(m, x + 0.02 + q, x + l - 0.02 + q, r * R * 1.68, z, R * (top ? 0.82 : 1), dim(tint, 0.88 + 0.2 * some(k, 5)), k); } if (off && !top) for (const e of [-1, 1]) for (let j = 0; j < c; j++) { k += 1; const x = e < 0 ? -L / 2 : L / 2 - l / 2; pocket(m, x + 0.02, x + l / 2 - 0.02, r * R * 1.68, -D / 2 + (j + 0.5) * (D / c), R * 0.97, dim(tint, 0.88 + 0.2 * some(k, 5)), k); } }
  if (turn) m.pop();
}
/** Two that stand and one that has fallen: round, slack at the shoulder, tied at the neck. In a box 1.0 by 0.62, its middle at the origin. */
export function grain(m) {
  const sack = (x, y, z, w, h, d, t, k) => { const n = 9, R = [[0, 0.8], [0.09, 0.98], [0.4, 1.04], [0.7, 0.96], [0.86, 0.66], [0.93, 0.26], [1.06, 0.4]], P = (i, j) => { const a = (j / n) * 2 * Math.PI + k, q = R[i][1] * (1 + (i < 5 ? 0.12 : 0.3) * (some(j % n, i + k * 7) - 0.5)); return [x + Math.cos(a) * q * w / 2 + 0.03 * R[i][0] * (some(k, 1) - 0.5), y + R[i][0] * h, z - Math.sin(a) * q * d / 2]; }; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) m.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), 'cloth', { tint: dim(t, (i === 5 ? 0.86 : 1) * (0.95 + 0.1 * some(i, j + k))), edge: '', turn: true }); m.lathe(x, y + h * 0.91, z, [[w * 0.14, 0], [w * 0.14, 0.02]], 7, 'cloth', { tint: '#7a5a38' }); };
  sack(-0.27, 0, 0.02, 0.42, 0.52, 0.38, '#bba88c', 1); sack(0.17, 0, -0.08, 0.42, 0.47, 0.36, '#ad9a80', 2); m.push(-0.12, 0.13, 0.25, -0.12, 0, -Math.PI / 2 + 0.04); sack(0, 0, 0, 0.26, 0.58, 0.24, '#c6b497', 3); m.pop();
}
