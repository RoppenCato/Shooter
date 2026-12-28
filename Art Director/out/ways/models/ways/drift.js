// Snow that the wind has packed against a door: one shape with a sharp crest, a long hollow slope before it, a short one behind, and boards that show over it.
// And what a slide leaves of it: two ridges at the sides, broken lumps, a board.                                             Virgil, AD, 2026-12-28.
import { dim, some, lerp, sin, cos, abs, min, max, hypot, PI, TAU } from '../ranch/bits.js';
import { chunk } from '../mine/inside.js';
const WHITE = '#f4f7fc', HOLLOW = '#cfdcf2', wood = (i, s) => ['#8a7462', '#9c8570', '#77644f'][Math.floor(some(i, s) * 3)];
/**
 * A slope of the drift from its crest down to the ground, `to` +1 or -1 along z, `out` far. It has a spine, sharp as the wind leaves it, that runs from the
 * highest point of the crest forward and bends over: one side of it lies in the sun, the other in blue. Both sides are hollow.
 */
function slope(m, W, H, s, to, out, z0, full) {
  const nu = 7, nv = 9, X = W / 2 + 0.5, spine = (v) => s * (0.34 - 0.62 * v * v), line = (u) => 0.16 * sin(u * 2.2 * s + 0.4) + 0.1 * u * s;
  for (const k of [-1, 1]) { // the two sides of the spine
    const at = (i, j) => { const v = j / nv, q = i / nu, c = spine(v), e = k * (1 + 0.1 * v), u = lerp(c, e, q), wide = abs(e - c), f = full * (1 - q ** 3) + (1 - full) * (1 - q) ** 1.6, w = 1 - 0.22 * q * (1 - min(1, wide)), h = H * (1 - v) ** (to > 0 ? 1.2 : 1.05) * f * w, len = out * (0.72 + 0.28 * (1 - q)), r = 0.03 * sin(v * 20 + u * 6 * s) * (1 - v) * v * 4 * q; return [u * X, max(-0.05, h + r - (v > 0.99 || q > 0.99 ? 0.05 : 0)), z0 + line(u) * (1 - v * 0.5) + to * v * len]; };
    const nor = (i, j) => { const a = at(max(0, i - 1), j), b = at(min(nu, i + 1), j), c = at(i, max(0, j - 1)), d = at(i, min(nv, j + 1)), x = b.map((q, n) => q - a[n]), y = d.map((q, n) => q - c[n]), n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = hypot(...n) * (n[1] < 0 ? -1 : 1) || 1; return n.map((q) => q / l); };
    const tint = (i, j) => (i === 0 || j === 0 ? '#ffffff' : i > nu - 2 || j > nv - 2 ? WHITE : i < 4 ? HOLLOW : WHITE);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], q = k * to > 0 ? [c[3], c[2], c[1], c[0]] : [c[2], c[3], c[0], c[1]], P = q.map(([a, b]) => at(a, b)); m.quad(...P, 'plaster', { normals: q.map(([a, b]) => nor(a, b)), tints: q.map(([a, b]) => tint(a, b)), uv: [5 + P[0][0] * k * to, 5 - P[0][2] * to] }); }
  }
}
const lump = (m, x, z, k, i) => chunk(m, x, -0.05, z, k * 1.3, k * 0.9, k * 1.1, i, pick3(i), { low: true }), pick3 = (i) => ['#f4f7fc', '#e6edf8', '#d9e4f5'][i % 3];
/** The drift. W, H: the gate it stands for; s: which way the wind came; door: 'behind' (a wall with its own door stands there) or 'frame' (nothing does: a snow shed's doorway is drawn). */
export function drift(m, W, H, s, door) {
  if (door === 'frame') m.push(0, 0, 0, PI); // the track runs out over nothing on its far side: the long slope lies this way, on the deck
  const wall = door === 'behind'; slope(m, W, H, s, 1, 1.9, wall ? -0.15 : -0.02, 0.66); slope(m, W, H, s, -1, wall ? 0.5 : 0.6, wall ? -0.15 : -0.02, 0.66);
  if (door === 'frame') { const T = H + 0.3; for (const k of [-1, 1]) { m.box(k * (W / 2 + 0.08) - 0.08, -0.05, -0.1, k * (W / 2 + 0.08) + 0.08, T, 0.06, 'wood', { tint: '#6d5a4a', grain: 'y' }); m.rod([k * (W / 2 + 0.05), T - 0.6, -0.02], [k * (W / 2 - 0.5), T - 0.04, -0.02], 0.045, 0.045, 4, 'wood', { tint: '#7d6856' }); } m.box(-W / 2 - 0.42, T - 0.02, -0.13, W / 2 + 0.42, T + 0.17, 0.09, 'wood', { tint: '#77634f', grain: 'x' }); cap(m, W, T + 0.17); const n = 9; for (let i = 0; i < n; i++) { const a = -W / 2 + 0.02 + (i / n) * (W - 0.02), b = a + (W - 0.02) / n - 0.012, t = T - 0.06 - (some(i, 4) > 0.75 ? 0.5 * some(i, 5) : 0.03 * some(i, 6)); m.box(a, 0.4, -0.05, b, t, -0.012, 'wood', { tint: wood(i, 2), grain: 'y', faces: 'nsewu' }); } for (const z of [-0.085, 0.024]) m.box(-W / 2, T - 0.42, z - 0.012, W / 2, T - 0.3, z + 0.012, 'wood', { tint: '#6d5a4a', grain: 'x' }); }
  for (let i = 0; i < 9; i++) { const a = some(i, 11) * 2 - 1; lump(m, a * (W / 2 + 0.3), 1.35 + 0.5 * some(i, 12), 0.12 + 0.16 * some(i, 13), i + 30); }
  // a shovel somebody left in it
  m.push(-s * W * 0.3, 0.66, 0.78, 0.4, 0.38, 0.16 * s); m.rod([0, -0.4, 0], [0, 0.78, 0], 0.017, 0.016, 5, 'wood', { tint: '#c39a62' }); m.rod([-0.065, 0.79, 0], [0.065, 0.79, 0], 0.017, 0.017, 5, 'wood', { tint: '#a87d4c', caps: true }); m.pop();
  if (door === 'frame') m.pop();
}
/** Snow along a beam: a soft bar, higher in the middle. */
function cap(m, W, y) { const n = 6, X = (i) => lerp(-W / 2 - 0.4, W / 2 + 0.4, i / n), h = (i) => (i === 0 || i === n ? 0.02 : 0.1 + 0.05 * some(i, 7)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = [X(i), y - 0.02, s * 0.13], b = [X(i + 1), y - 0.02, s * 0.13], c = [X(i + 1), y + h(i + 1), 0], d = [X(i), y + h(i), 0]; m.quad(...(s > 0 ? [a, b, c, d] : [b, a, d, c]), 'plaster', { tint: WHITE, normals: Array(4).fill([0, 0.8, s * 0.6]) }); } }
/** A low bank of snow along z at x: l long to each side, w wide to each side, h high, with a crest that wanders. */
function bank(m, x, z, l, w, h, e) {
  const nu = 9, nv = 3, C = (t) => 0.12 * w * sin(t * 4 + e), at = (i, j, d) => { const t = i / nu, v = j / nv, r = sin(t * PI) ** 0.7; return [x + C(t) * r + d * w * v * (0.35 + 0.65 * r), max(-0.05, h * r * (0.85 + 0.3 * some(i, e)) * (1 - v) ** 1.35 - (v > 0.99 || r < 0.05 ? 0.05 : 0)), z + lerp(-l, l, t)]; };
  for (const d of [-1, 1]) { const nor = (i, j) => { const a = at(max(0, i - 1), j, d), b = at(min(nu, i + 1), j, d), c = at(i, max(0, j - 1), d), q = at(i, min(nv, j + 1), d), X = b.map((p, n) => p - a[n]), Y = q.map((p, n) => p - c[n]), n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], L = hypot(...n) * (n[1] < 0 ? -1 : 1) || 1; return n.map((p) => p / L); };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], q = d < 0 ? [c[3], c[2], c[1], c[0]] : [c[2], c[3], c[0], c[1]], P = q.map(([a, b]) => at(a, b, d)); m.quad(...P, 'plaster', { normals: q.map(([a, b]) => nor(a, b)), tint: WHITE, uv: [3 + P[0][2] * d, 3 + P[0][0] * d] }); } }
}
/** What is left. The frame of the snow shed stands on, its boards gone. */
export function gone(m, W, H, s, door) {
  if (door === 'frame') m.push(0, 0, 0, PI);
  for (const k of [-1, 1]) { const g = k === s ? 1 : 0.72; bank(m, k * (W / 2 + 0.14), 1.0, 1.2 * g, 0.5, 0.62 * g, k); bank(m, k * (W / 2 + 0.36), 1.5 + 0.4 * k, 0.75, 0.4, 0.3, k + 3); }
  for (let i = 0; i < 16; i++) { const k = i % 2 ? 1 : -1; lump(m, k * (W / 2 - 0.05 - 0.35 * some(i, 21) ** 2), 0.1 + some(i, 22) * 2.3, 0.1 + 0.2 * some(i, 23), i + 50); }
  if (door === 'frame') { const T = H + 0.3; for (const k of [-1, 1]) { m.box(k * (W / 2 + 0.08) - 0.08, -0.05, -0.1, k * (W / 2 + 0.08) + 0.08, T, 0.06, 'wood', { tint: '#6d5a4a', grain: 'y' }); m.rod([k * (W / 2 + 0.05), T - 0.6, -0.02], [k * (W / 2 - 0.5), T - 0.04, -0.02], 0.045, 0.045, 4, 'wood', { tint: '#7d6856' }); } m.box(-W / 2 - 0.42, T - 0.02, -0.13, W / 2 + 0.42, T + 0.17, 0.09, 'wood', { tint: '#77634f', grain: 'x' }); for (const [x, l] of [[-W / 2 + 0.12, 0.5], [W / 2 - 0.3, 0.32]]) m.box(x - 0.1, T - l, -0.05, x + 0.1, T - 0.04, -0.012, 'wood', { tint: wood(x, 2), grain: 'y' }); }
  m.push(W / 2 + 0.1, 0.12, 1.5, 0.5, 0.1, 0.08); m.box(-0.75, -0.02, -0.09, 0.75, 0.02, 0.09, 'wood', { tint: '#8a7462', grain: 'x' }); m.pop();
  if (door === 'frame') m.pop();
}
