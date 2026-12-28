// Lantern Gulch out of doors and what moves in its mine: the gang's gate in the cleft, the mine's own gate, the rock that has come down over the way with the
// charge before it and what the blast leaves, the heaps and tools of the diggings, and the sparks on the vein. Nothing here stops a man or a ball: Wade, GD's boxes do.
//   const gulch = makeGulch({ skyLit, paint: houses.own });                 once
//   round = gulch.build(level, world.group); if (round) scene.add(round.group);     after the world is built (it hangs its leaves on the game's own hinges)
//   round.update(eye, here, t, gone, g); round.dispose();                g: the game as it stands (its pulls: is the fuse taken, is the charge lit)
// Virgil, AD, 2026-12-28.
import * as T from 'three';
import { Mesh, dim, shapeOf, tuft, line, some, pick, lerp, sin, cos, PI, TAU, abs, min, max, hypot, IRON, OLD, PALE, ROPE } from '../ranch/bits.js';
import { C, chunk, trunk, tool, letters, wood } from '../mine/inside.js';
import { SPARKS } from '../mine/plans.js';
import { townPlans } from '../town/plans.js';

const ROCK = ['#a07462', '#8a6664', '#b38a6e', '#7c626c', '#96695a'], WASTE = ['#8f8189', '#a5959a', '#7d7078', '#b3a39f', '#94807d'];
const lash = (m, x, y, z, r, n = 5) => m.lathe(x, y - 0.045, z, [[r, 0], [r + 0.018, 0.03], [r + 0.004, 0.09]], n, 'cloth', { tint: dim(ROPE, 0.86 + 0.24 * some(x * 9, y * 9)) });

// ---------------------------------------------------------------- the gates
/** One leaf of the gang's: poles side by side, none alike, tied to two crossbars. From its hinge at x 0. */
function poles(m, k, W, H) {
  const n = 9, w = (W - 0.05) / n; for (let i = 0; i < n; i++) { const x = 0.03 + (i + 0.5) * w, r = w * (0.4 + 0.11 * some(i, k + 3)), h = H - 0.42 + 0.4 * some(i, k + 7), l = 0.05 * (some(i, k + 9) - 0.5), t = dim(pick(['#c9ac8c', '#b89c80', '#dcc199', '#ab8f76'], i, k + 5), 0.95 + 0.1 * some(i, 2)); m.rod([x, 0.05 + 0.05 * some(i, 4), 0], [x + l, h, 0.01], r * 1.05, r * 0.9, 5, 'wood', { tint: t }); m.lathe(x + l, h - 0.005, 0.01, [[r * 0.9, 0], [0.008, 0.2]], 5, 'wood', { tint: dim('#d9bb8f', 0.95), smooth: false }); }
  for (const [y, z, r] of [[0.52, 0.085, 0.045], [2.02, 0.085, 0.05]]) { m.rod([0.02, y, z], [W - 0.03, y + 0.05 * (k ? -1 : 1), z], r, r * 0.86, 6, 'wood', { tint: OLD, caps: true, capTint: PALE }); for (let i = y > 1 ? 0 : 1; i < n; i += 2) lash(m, 0.03 + (i + 0.5) * w, y, 0.045, 0.085); }
  m.rod([0.1, 0.56, -0.085], [W - 0.12, 1.98, -0.085], 0.042, 0.036, 6, 'wood', { tint: '#8f6d52', caps: true, capTint: PALE });
  if (k) return; // on the left leaf what they have to say, and the chain
  m.push(0.8, 1.42, 0.13, 0, 0, 0.06); m.box(-0.5, -0.16, 0, 0.52, 0.16, 0.035, 'wood', { tint: '#e6d2a8', grain: 'x' }); letters(m, 'GO HOME', 0.01, -0.075, 0.15, '#33282a', 0.04); m.pop();
  for (let i = 0; i < 5; i++) { const t = i / 4, x = lerp(W - 0.3, W + 0.2, t), y = 1.08 - 0.16 * sin(t * PI); m.box(x - 0.05, y - (i % 2 ? 0.012 : 0.026), 0.1, x + 0.05, y + (i % 2 ? 0.012 : 0.026), 0.122, 'metal', { tint: '#62686c', edge: false }); }
}
/** Its frame: two posts against the rock, a pole over them, and tins on a string, so that nobody comes in unheard. */
function cleft(m) {
  for (const s of [-1, 1]) trunk(m, [s * 1.47, -0.1, -0.2], [s * 1.5, 3.5, -0.22], 0.12, s + 3, { tint: '#8f6d52' }); trunk(m, [-1.75, 3.36, -0.06], [1.75, 3.42, -0.06], 0.09, 9, { tint: '#a68b72' }); for (const s of [-1, 1]) lash(m, s * 1.49, 3.36, -0.2, 0.125);
  const P = (t) => [lerp(-1.42, 1.42, t), 3.3 - 0.34 * sin(t * PI), 0.1]; for (let i = 0; i < 8; i++) m.rod(P(i / 8), P((i + 1) / 8), 0.008, 0.008, 3, 'cloth', { tint: ROPE }); for (let i = 1; i < 7; i++) { const p = P(i / 7), a = (some(i, 5) - 0.5) * 0.7; m.rod(p, [p[0], p[1] - 0.09, p[2]], 0.005, 0.005, 3, 'cloth', { tint: ROPE }); m.push(p[0], p[1] - 0.09, p[2], 0, 0, a); m.lathe(0, -0.13, 0, [[0.046, 0], [0.046, 0.12], [0.02, 0.13]], 6, 'metal', { tint: pick(['#a9b0ae', '#b5a184', '#8d9692'], i), foot: true }); m.quad([-0.03, -0.1, 0.047], [0.03, -0.1, 0.047], [0.03, -0.04, 0.047], [-0.03, -0.04, 0.047], 'plaster', { tint: pick(['#d9b25c', '#5f8a86', '#d9c8a0'], i, 3) }); m.pop(); }
  for (const [x, z] of [[-1.3, 0.35], [1.32, 0.42], [1.25, -0.5]]) tuft(m, x, 0, z, 1.1, x + 5);
}
/** One leaf of the mine's gate: thick boards that were painted once, iron across them. k 1: the right one, its hinge at x 0 too but seen from behind. */
export function heavy(m, k, W, H) {
  const n = 5; for (let i = 0; i < n; i++) { const a = 0.02 + (i / n) * (W - 0.03), b = 0.02 + ((i + 1) / n) * (W - 0.03) - 0.007, t = pick(['#5f7f7b', '#6b8984', '#587571', '#74918a'], i, k + 2), y = 0.03 + 0.03 * some(i, k); m.box(a, y, -0.04, b, H - 0.03 - 0.03 * some(i, k + 5), 0.04 + 0.008 * (i % 2), 'wood', { tint: t, grain: 'y', split: 1.3 }); const f = 0.4 + 0.5 * some(i, k + 8), z = [0.0495, -0.0415]; for (const s of [0, 1]) m.quad(...(s ? [[b - 0.02, y, z[1]], [a + 0.02, y, z[1]], [a + 0.05, y + f, z[1]], [b - 0.06, y + f * 0.6, z[1]]] : [[a + 0.02, y, z[0]], [b - 0.02, y, z[0]], [b - 0.05, y + f * 0.7, z[0]], [a + 0.05, y + f, z[0]]]), 'wood', { tint: '#a08264', turn: true }); }
  for (const s of [-1, 1]) for (const y of [0.42, 1.36, 2.24]) { const z = s * 0.058; m.box(0.0, y - 0.055, min(z, s * 0.04), W - 0.05, y + 0.055, max(z, s * 0.04) + 0.006, 'metal', { tint: '#54565c' }); for (let i = 0; i < 5; i++) { const x = 0.12 + i * (W - 0.3) / 4; m.box(x - 0.018, y - 0.018, s > 0 ? 0.06 : -0.078, x + 0.018, y + 0.018, s > 0 ? 0.078 : -0.058, 'metal', { tint: '#83868d', edge: false, faces: s > 0 ? 'sudew' : 'nudew' }); } }
  for (const s of [-1, 1]) { const x = W - 0.2, z = s * 0.085, N = 7; for (let i = 0; i < N; i++) { const P = (j) => { const a = (j / N) * TAU; return [x + sin(a) * 0.075, 1.12 + cos(a) * 0.075, z]; }; m.rod(P(i), P(i + 1), 0.011, 0.011, 3, 'metal', { tint: '#8d8f95' }); } }
  if (!k) { m.box(W - 0.26, 1.3, 0.05, W + 0.16, 1.42, 0.1, 'metal', { tint: '#6c6f75' }); m.box(W - 0.09, 1.12, 0.1, W + 0.09, 1.32, 0.16, 'metal', { tint: '#94703a' }); m.box(W - 0.015, 1.17, 0.158, W + 0.015, 1.23, 0.163, 'metal', { tint: '#33282a' }); }
}

// ---------------------------------------------------------------- the rock that came down
function fallen(m, W, H) { // about (0, 0, 0), the way running along z
  let n = 0; for (let y = 0; y < H + 0.1; y += 0.62) for (let x = -W / 2 + 0.25; x < W / 2 + 0.35; x += 0.82) { n++; const s = 1.1 + 0.45 * some(n, 1); chunk(m, min(W / 2 + 0.05, max(-W / 2 - 0.05, x + 0.25 * (some(n, 2) - 0.5))), y - 0.22, 0.26 * (some(n, 3) - 0.5), s, s * 0.95, s * 1.05, n + 500, pick(ROCK, n, 3), { n: 6 }); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, y = max(-0.05, -0.5 + 2.1 * some(i, 11)), k = (0.42 + 0.4 * some(i, 12)) * (1 - 0.12 * y); chunk(m, (some(i, 13) - 0.5) * (W - 0.3), y, s * (1.18 - 0.4 * y) * (0.72 + 0.32 * some(i, 14)), k * 1.15, k * 0.85, k, i + 560, pick(ROCK, i, 7), { low: i % 3 === 0 }); }
  for (const [p, q, r, s] of [[[-1.55, -0.05, 1.35], [0.35, 2.35, 0.5], 0.135, 1], [[1.5, 0.1, 1.15], [0.1, 1.75, 0.72], 0.12, 2], [[-1.35, 2.62, 0.62], [1.3, 1.9, 0.78], 0.125, 3], [[1.4, -0.05, -1.35], [-0.5, 2.3, -0.5], 0.13, 4], [[-1.5, 0.4, -1.0], [0.6, 1.5, -0.85], 0.11, 5]]) { trunk(m, p, q, r, s + 300, { tint: wood(s, 55) }); for (let i = 0; i < 4; i++) { const d = [0, 1, 2].map((k) => q[k] - p[k]), l = hypot(...d), a = (i / 4) * TAU, c = [cos(a) * r * 0.6, sin(a) * r * 0.6]; m.rod([q[0] + c[0] * 0.8, q[1] + c[1] * 0.8, q[2]], [q[0] + c[0] + (d[0] / l) * (0.12 + 0.16 * some(i, s)), q[1] + c[1] + (d[1] / l) * (0.12 + 0.16 * some(i, s)), q[2] + (d[2] / l) * 0.12], 0.028, 0.003, 4, 'wood', { tint: '#d9b688' }); } }
}
/** The charge: an open box of dynamite, tied in bundles, its cord on the floor. */
function charge(m, z) {
  m.push(0, 0, z); const w = 0.38, d = 0.23, h = 0.27; for (const s of [-1, 1]) { m.box(-w, 0, s * d - 0.015, w, h, s * d + 0.015, 'wood', { tint: '#cdb48d', grain: 'x' }); m.box(s * w - 0.015, 0, -d, s * w + 0.015, h, d, 'wood', { tint: '#c0a57c', grain: 'z' }); } m.box(-w, 0.0, -d, w, 0.1, d, 'wood', { tint: '#6a5442' }); m.push(0, 0, d + 0.017); letters(m, 'POWDER', 0, 0.09, 0.1, C.ink, 0.002); m.pop();
  for (let i = 0; i < 12; i++) { const x = -0.29 + (i % 6) * 0.116, zz = i < 6 ? -0.1 : 0.09, l = 0.05 * (some(i, 2) - 0.5); m.rod([x, 0.08, zz], [x + l, 0.4 + 0.03 * some(i, 3), zz + 0.02], 0.043, 0.043, 7, 'plaster', { tint: pick(['#d8b57e', '#cfa86c', '#e0c391'], i), caps: true, capTint: '#efe0bd' }); } for (const z1 of [-0.1, 0.09]) m.box(-0.35, 0.29, z1 - 0.05, 0.35, 0.315, z1 + 0.06, 'cloth', { tint: '#6b5138' });
  m.push(0.55, 0, -0.1, 0.5); m.box(-0.36, 0, -0.2, 0.36, 0.03, 0.2, 'wood', { tint: '#c7ac83', grain: 'x' }); m.pop(); m.pop();
}
/** Its cord, there once he has lit it. */
function cord(m, z) {
  m.push(0, 0, z); const P = [[0, 0.42, 0.0], [0.06, 0.5, 0.12], [0.02, 0.36, 0.28], [-0.06, 0.02, 0.36], [0.05, 0.015, 0.6], [-0.03, 0.015, 0.9], [0.02, 0.015, 1.15]]; for (let i = 0; i < P.length - 1; i++) m.rod(P[i], P[i + 1], 0.011, 0.011, 4, 'cloth', { tint: '#e9d9ae' }); m.pop();
}
/** The coil of fuse cord on the table of the powder store: gone when he has taken it. */
function coil(m, x, y, z) { for (let t = 0; t < 5; t++) for (let i = 0; i < 12; i++) { const P = (j) => { const a = (j / 12) * TAU, q = 0.15 - 0.008 * t; return [x + cos(a) * q, y + 0.016 + t * 0.025, z + sin(a) * q]; }; m.rod(P(i), P(i + 1), 0.0135, 0.0135, 4, 'cloth', { tint: dim('#ecdcb0', 0.88 + 0.06 * t) }); } m.rod([x + 0.14, y + 0.1, z + 0.03], [x + 0.27, y + 0.012, z + 0.12], 0.011, 0.011, 4, 'cloth', { tint: '#e9d9ae' }); }
/** What is left when it is blown out: at the sides, and black on the floor. */
function left(m, W) {
  const P = (i, k) => { const a = (i / 18) * TAU, r = k * (0.78 + 0.5 * some(i % 18, k < 1 ? 16 : 6)); return [cos(a) * min(1.5, r * 1.2), k < 1 ? 0.018 : 0.012, 0.3 + sin(a) * r * 1.6]; }; for (let i = 0; i < 18; i++) { m.tri([0, 0.012, 0.3], P(i + 1, 1.15), P(i, 1.15), 'plaster', { tint: '#7a5742' }); m.tri([0, 0.018, 0.3], P(i + 1, 0.62), P(i, 0.62), 'plaster', { tint: '#55403a' }); }
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, k = 0.18 + 0.36 * some(i, 21) ** 1.5; chunk(m, s * (W / 2 + 0.06 - k * (0.2 + 0.3 * some(i, 22))), -0.04, (some(i, 23) - 0.5) * 3.4, k * 1.2, k * 0.85, k, i + 620, i < 5 ? '#4f4245' : pick(ROCK, i, 9), { low: k < 0.3 }); } for (const [x, z, a, l] of [[-1.35, 1.2, 0.35, 0.9], [1.4, -1.1, -0.3, 0.7], [1.3, 1.6, 0.8, 0.5]]) { m.push(x, 0.09, z, a + PI / 2); m.rod([-l / 2, 0, 0], [l / 2, 0.03, 0], 0.075, 0.07, 6, 'wood', { tint: '#4d3c33', caps: true, capTint: '#c39a6b' }); m.pop(); }
}

// ---------------------------------------------------------------- the diggings
/** Is this rock of the level's one of the heaps that were tipped out of the mine? (land.js leaves these to me) */
export const tipped = (level, p) => level.id === 'lantern-gulch' && p.kind === 'rock' && p.size?.[0] >= 4 && p.z < -114 && p.z > -160;
/** A heap of waste, as high and as wide as the box that stops him: slopes of broken rock with loose pieces lying on them. */
function tip(m, p, k) {
  const [w, h, d] = p.size, base = p.y ?? 0, N = Math.round(11 + (w + d) * 1.2), R = [[1.17, -0.08], [1.1, 0.22], [1.0, 0.5], [0.84, 0.76], [0.58, 0.93], [0.28, 1.02]], at = (r, i) => { const a = ((i + (r % 2) * 0.5) / N) * TAU, c = cos(a), s = sin(a), q = (c ** 4 + s ** 4) ** -0.25, j = k * 91 + r * 37 + (i % N), e = R[r][0] * q * (0.95 + 0.1 * some(j, 1)); return [p.x + c * e * w / 2 + 0.24 * (some(j, 2) - 0.5), base + R[r][1] * h * (r ? 0.86 + 0.26 * some(j, 3) : 1), p.z + s * e * d / 2 + 0.24 * (some(j, 4) - 0.5)]; };
  const face = (a, b, c, i) => { const t = pick(WASTE, i, k); m.tri(a, b, c, 'plaster', { tint: dim(t, 0.88 + 0.24 * some(i, k + 9)) }); };
  for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < N; i++) { const o = r % 2, a = at(r, i), b = at(r, i + 1), c = at(r + 1, i + (o ? 1 : 0)), e = at(r + 1, i + (o ? 2 : 1)); face(b, a, c, r * 60 + i * 2); face(b, c, e, r * 60 + i * 2 + 1); } const top = [p.x + 0.2 * (some(k, 5) - 0.5), base + h * 1.06, p.z]; for (let i = 0; i < N; i++) face(at(5, i + 1), at(5, i), top, 400 + i);
  // broken pieces on it and round its foot, the greatest at the bottom where they rolled
  const lie = (i, r, big) => { const a = some(k * 9 + i, 1) * TAU, c = cos(a), s = sin(a), q = (c ** 4 + s ** 4) ** -0.25, e = R.findIndex((x) => x[0] <= r), up = e < 1 ? 0 : lerp(R[e][1], R[e - 1][1], (r - R[e][0]) / (R[e - 1][0] - R[e][0])) * h; chunk(m, p.x + c * r * q * w / 2, base + max(0, up) - big * 0.42, p.z + s * r * q * d / 2, big * 1.35, big, big * 1.1, i + k * 50 + 700, some(k * 9 + i, 4) < 0.12 ? C.quartz : pick(WASTE, i, k), { low: big < 0.36 }); };
  const n = Math.round((w + d) * 3); for (let i = 0; i < n; i++) lie(i, 0.4 + 0.66 * some(k * 9 + i, 2), 0.26 + 0.5 * some(k * 9 + i, 3) ** 1.5); for (let i = 0; i < n * 0.8; i++) lie(i + 200, 1.07 + 0.09 * some(k * 9 + i, 5), 0.36 + 0.5 * some(k * 9 + i, 6) ** 2); for (let i = 0; i < n * 1.4; i++) lie(i + 400, 1.2 + 0.2 * some(k * 9 + i, 7), 0.09 + 0.14 * some(k * 9 + i, 8));
}
/** A barrow: one wheel, two shafts, a box of boards. It stands on its legs, its wheel to +x. */
function barrow(m) { for (const s of [-1, 1]) { m.rod([-0.95, 0.52, s * 0.3], [0.62, 0.26, s * 0.1], 0.026, 0.024, 5, 'wood', { tint: OLD, caps: true }); m.rod([-0.3, 0.42, s * 0.24], [-0.36, 0, s * 0.27], 0.022, 0.02, 5, 'wood', { tint: OLD }); } const A = [[-0.42, 0.46], [0.36, 0.34]], w = 0.22, W = 0.32, h = 0.24; m.quad([A[0][0], A[0][1], w], [A[1][0], A[1][1], w], [A[1][0], A[1][1], -w], [A[0][0], A[0][1], -w], 'wood', { tint: '#8f7458' }); const R = (x, y, z) => [x, y, z], up = (i, s) => R(A[i][0] + (i ? 0.16 : -0.06), A[i][1] + h, s * W), dn = (i, s) => R(A[i][0], A[i][1], s * w); for (const [a, b, c, d] of [[dn(0, 1), dn(1, 1), up(1, 1), up(0, 1)], [dn(1, -1), dn(0, -1), up(0, -1), up(1, -1)], [dn(1, 1), dn(1, -1), up(1, -1), up(1, 1)], [dn(0, -1), dn(0, 1), up(0, 1), up(0, -1)]]) m.sheet(a, b, c, d, 'wood', { tint: '#a98c68' }); m.push(0.68, 0.19, 0); m.push(0, 0, 0, 0, PI / 2); m.lathe(0, -0.03, 0, [[0.19, 0], [0.19, 0.06], [0.04, 0.08]], 12, 'wood', { tint: '#7a5f48', foot: true }); m.pop(); m.pop(); for (let i = 0; i < 5; i++) chunk(m, -0.25 + i * 0.14, 0.42, (some(i, 1) - 0.5) * 0.3, 0.26, 0.26, 0.24, i + 40, pick(WASTE, i, 1), { low: true }); }
/** Leaning on something at (x, z), its head up, turned by a. */
const leans = (m, kind, x, z, a, s, tilt = 0.24) => { m.push(x, 0.02, z, a); m.push(0, 0, 0, 0, 0, PI / 2 - tilt); tool(m, kind, s); m.pop(); m.pop(); };
function diggings(m, level) {
  level.view.props.filter((p) => tipped(level, p)).forEach((p, i) => tip(m, p, i + 1));
  m.push(18.1, 0, -148.6, 2.6); barrow(m); m.pop(); m.push(-20.4, 0, -150.9, 1.2); barrow(m); m.pop();
  leans(m, 'shovel', 4.05, -148.75, -PI / 2, 1); leans(m, 'pick', 4.9, -148.62, -PI / 2 + 0.2, 2); leans(m, 'pick', -9.0, -120.9, -PI / 2 + 0.3, 3); leans(m, 'shovel', 26.6, -115.9, -PI / 2, 4, 0.5); m.push(-3.0, 0.05, -131.2, 0.7); tool(m, 'pick', 5); m.pop(); m.push(1.2, 0.04, -152.6, 2.1); tool(m, 'shovel', 6); m.pop();
  // where the track ends: a log to stop the carts, and what they spilled
  trunk(m, [-0.95, 0.09, -150.1], [0.95, 0.1, -150.05], 0.1, 7); for (let i = 0; i < 16; i++) { const a = some(i, 1) * TAU, r = 0.6 + 1.5 * some(i, 2), k = 0.08 + 0.13 * some(i, 3); chunk(m, cos(a) * r, -0.02, -149.2 + sin(a) * r * 0.7, k * 1.4, k, k * 1.2, i + 60, some(i, 4) < 0.25 ? C.quartz : pick(WASTE, i, 2), { low: true, n: 4 }); }
  // timbers cut for the next set, in a stack by the rock
  for (let i = 0; i < 9; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, u = i < 4 ? i : i < 7 ? i - 3.5 : i - 6; m.push(-7.2 + u * 0.3, 0.13 + row * 0.24, -155.2, 0.05 * (some(i, 1) - 0.5)); trunk(m, [0, 0, -1.25 + 0.2 * some(i, 2)], [0, 0, 1.2 + 0.2 * some(i, 3)], 0.135, i + 20); m.pop(); }
}

/** The three houses of the diggings in coats of their own; their rooms and their light are those of the plans they come from. `all`: the houses' plans by name. */
export function gulchCoats(all) {
  const out = {}, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), A = all['bw-assay'], B = all.barn, D = all.casa;
  if (A) out['bw-assay@office'] = townPlans({ 'bw-assay': { ...A, look: { ...A.look, tint: rgb('#dcc3a8'), trim: '#8a6449' } } })['bw-assay']; // the company's: the colour of sand, brown at the edges
  if (D) out['casa@claim'] = { ...D, look: { ...D.look, tint: rgb('#d99a78') } }; // the first who dug here: clay out of the wash, never whitened
  if (B?.build) out['barn@shed'] = { ...B, build: () => { const c = B.build(), m = c.out; if (m) for (let i = 0; i < m.tint.length; i += 3) { const [r, g, b] = m.tint.slice(i, i + 3), k = 0.3 * r + 0.55 * g + 0.15 * b; m.tint[i] = lerp(r, k * 1.24, 0.72); m.tint[i + 1] = lerp(g, k * 1.22, 0.72); m.tint[i + 2] = lerp(b, k * 1.16, 0.72); } return c; } }; // never painted or oiled: silver from the sun
  return out;
}

// ---------------------------------------------------------------- the sparks on the vein
const SPARK = { vertexShader: `attribute vec4 way; attribute float grade; uniform float high; uniform float time; varying float vK; varying float vA;
void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vec3 e = normalize( cameraPosition - w.xyz ), l = normalize( vec3( 0.12, -0.05, 1.0 ) ); float k = max( dot( normalize( e + l ), way.xyz ), 0.0 ); k = pow( k, 90.0 ) + 0.16 * pow( max( sin( time * 0.9 + way.w * 6.2832 ), 0.0 ), 24.0 );
  vK = min( k, 1.0 ); vA = way.w; vec4 v = viewMatrix * w; gl_Position = projectionMatrix * v; gl_PointSize = vK < 0.03 ? 0.0 : clamp( grade * ( 0.35 + 0.65 * vK ) * projectionMatrix[ 1 ][ 1 ] * high * 0.5 / max( 0.4, - v.z ), 3.0, 90.0 ); }`,
fragmentShader: `varying float vK; varying float vA; void main() { vec2 p = abs( gl_PointCoord * 2.0 - 1.0 ); float s = max( 0.0, 1.0 - ( p.x + p.y + 9.0 * p.x * p.y ) ), c = smoothstep( 0.34, 0.0, length( p ) ); float a = ( pow( s, 2.2 ) + c ) * vK; if ( a < 0.01 ) discard; gl_FragColor = vec4( mix( vec3( 0.62, 0.9, 1.0 ), vec3( 1.0, 0.97, 0.9 ), c ) * 1.9 * a, 1.0 ); }` };
function sparks(list, at) {
  const g = new T.BufferGeometry(), n = list.length, pos = new Float32Array(n * 3), way = new Float32Array(n * 4), big = new Float32Array(n);
  list.forEach((s, i) => { pos.set([s[0] + at[0], s[1], s[2] + at[1]], i * 3); const a = (some(i, 1) - 0.5) * 2.4, b = (some(i, 2) - 0.5) * 1.3 - 0.2, v = [sin(a) * cos(b), sin(b), cos(a) * cos(b)]; way.set([...v, some(i, 3)], i * 4); big[i] = 0.09 + 0.15 * some(i, 4) ** 2; });
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('way', new T.BufferAttribute(way, 4)); g.setAttribute('grade', new T.BufferAttribute(big, 1)); g.computeBoundingSphere();
  const m = new T.ShaderMaterial({ ...SPARK, uniforms: { high: { value: 720 }, time: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), o = new T.Points(g, m), v = new T.Vector2(); o.name = 'gulch:sparks'; o.onBeforeRender = (r) => { const t = r.getRenderTarget(); m.uniforms.high.value = t ? t.height : r.getDrawingBufferSize(v).y; }; return o;
}

export const TRIANGLES = {};
export function makeGulch({ skyLit, paint }) {
  return { build(level, world) {
    const gate = (id) => level.doors.find((q) => q.id === id), A = gate('cleft-gate'), B = gate('mine-gate'), F = gate('rockfall'); if (!(level.view.houses ?? []).some((h) => h.plan === 'mine')) return null; /* another level has a mine-gate too */
    const group = new T.Group(), own = []; group.name = 'gulch'; const add = (g, name, into = group) => { const o = new T.Mesh(g, paint); o.name = `gulch:${name}`; o.castShadow = o.receiveShadow = true; own.push(g); into.add(o); TRIANGLES[name] = g.index.count / 3; return o; };
    const hang = (d, draw, name, lamps, roofs) => { const hung = []; world.traverse((o) => { if (o.name === `door:${d.id}`) hung.push(o); }); hung.forEach((o, k) => { for (const c of o.children) c.visible = false; const m = new Mesh(), W = d.width / 2; draw(m, k, W, d.height); const mine = lamps?.map(([x, y, z, p, r]) => (k ? [W - x, y, -z, p, r] : [W + x, y, z, p, r])); /* both hinges carry the leaf along their own +x; the right one looks the other way */ add(shapeOf(T, m, mine, roofs), `${name}${k}`, o); }); };
    if (A) { const m = new Mesh(); m.push(A.cx, A.y0, A.cz); cleft(m); m.pop(); add(shapeOf(T, m), 'cleft'); hang(A, poles, 'cleft-leaf', []); }
    if (B) hang(B, heavy, 'mine-leaf', [[1.2, 2.0, 0.95, 0.8, 5], [0, 2.2, 2.8, 0.5, 6], [-1.3, 1.8, -1.4, 0.4, 5]], [[-9, -9, 9, 9, -1, 9, 0.22]]);
    let heap = null, was = true, flown = null, burning = null, near = () => {}; if (F) {
      const old = [], roof = [[F.cx - 30, F.cz - 30, F.cx + 30, F.cz + 30, -1, 9, 0.12]], lamps = [[F.cx + 1.2, F.y0 + 1.9, F.cz + 3.4, 0.75, 6], [F.cx - 1.2, F.y0 + 1.9, F.cz - 1.6, 0.75, 6]], lay = (draw, name, into) => { const m = new Mesh(); m.push(F.cx, F.y0, F.cz); draw(m); m.pop(); return add(shapeOf(T, m, lamps, roof), name, into); };
      world.traverse((o) => { if (o.name === `fall:${F.id}` || o.name === `rest:${F.id}`) old.push(o); }); heap = old.find((o) => o.name.startsWith('fall:')) ?? null; const rest = old.find((o) => o.name.startsWith('rest:')); for (const o of old) for (const c of o.children) c.visible = false;
      if (heap) { const deep = [lay((m) => { fallen(m, F.width, F.height); charge(m, F.charge ?? 2); }, 'fallen', heap), lay((m) => left(m, F.width), 'left', rest ?? group)]; deep[1].castShadow = false; burning = lay((m) => cord(m, F.charge ?? 2), 'cord', heap); burning.castShadow = burning.visible = false; was = heap.visible; near = (eye) => { const on = hypot(eye.x - F.cx, eye.z - F.cz) < 44; for (const o of deep) o.visible = on; }; }
      // the stones the blast throws: they fly for a breath, then lie; none lies in his way
      const stones = [0, 1, 2].map((k) => { const m = new Mesh(); chunk(m, 0, -0.5, 0, 1.1, 1, 1, k + 77, ROCK[k]); const g = shapeOf(T, m, [[1.5, 3, 4, 0.8, 9], [-2, 2, -4, 0.6, 9]], [[-9, -9, 9, 9, -9, 9, 0.2]]); own.push(g); return g; }); flown = Array.from({ length: 18 }, (_, i) => { const o = new T.Mesh(stones[i % 3], paint); o.visible = false; o.castShadow = true; o.name = 'gulch:stone'; group.add(o); return { o, r: 0.12 + 0.24 * some(i, 1) }; });
    }
    const dig = level.id === 'lantern-gulch' ? (() => { const m = new Mesh(); diggings(m, level); return add(shapeOf(T, m), 'diggings'); })() : null;
    const house = (level.view.houses ?? []).find((h) => h.plan === 'mine'); let shine = null, last = 0, since = -1, fuse = null;
    if (house && (level.pulls ?? []).some((q) => q.id === 'fuse')) { const m = new Mesh(), [hx, hz] = house.at; coil(m, hx + 20.36, 0.77, hz - 5.22); fuse = add(shapeOf(T, m, [[hx + 21.4, 2.1, hz - 2.8, 1.3, 7]], [[hx - 30, hz - 30, hx + 30, hz + 30, -1, 9, 0.1]]), 'coil'); fuse.castShadow = false; }
    return { group, update(eye, here, t = 0, gone, g = null) {
      const dt = min(0.05, max(0, t - last)); last = t; near(eye); const did = (id) => !!g?.pulls?.find((q) => q.id === id)?.done; if (fuse) fuse.visible = !did('fuse') && eye.z < -150; if (burning) burning.visible = did('charge'); if (dig) dig.visible = eye.z < -84 && eye.z > -168;
      if (!shine && house && SPARKS.length) { shine = sparks(SPARKS, house.at); group.add(shine); } if (shine) { shine.visible = hypot(eye.x - house.at[0] + 17.5, eye.z - house.at[1]) < 24; shine.material.uniforms.time.value = t % 1000; }
      if (heap && flown) { if (was && !heap.visible) { since = 0; flown.forEach((s, i) => { const a = some(i, 2) * TAU, toHim = eye.z > F.cz ? 1 : -1; s.p = [F.cx + (some(i, 3) - 0.5) * 2.4, F.y0 + 0.5 + 1.8 * some(i, 4), F.cz + toHim * 0.6]; s.v = [cos(a) * 1.6, 1.5 + 3.2 * some(i, 5), toHim * (2.5 + 7 * some(i, 6)) * (i % 4 ? 1 : -0.7)]; s.w = [some(i, 7) * 9, some(i, 8) * 9]; s.o.scale.setScalar(s.r * 1.4); s.o.visible = true; }); } was = heap.visible; if (was && since >= 0) { since = -1; for (const s of flown) s.o.visible = false; }
        if (since >= 0 && since < 3.2) { since += dt; for (const s of flown) { s.v[1] -= 9.8 * dt; for (let k = 0; k < 3; k++) s.p[k] += s.v[k] * dt; const lo = F.y0 + s.r * 0.4; if (s.p[1] < lo) { s.p[1] = lo; s.v[1] *= -0.32; s.v[0] *= 0.55; s.v[2] *= 0.55; s.w[0] *= 0.5; s.w[1] *= 0.5; } if (abs(s.p[0] - F.cx) > 1.45 && abs(s.p[2] - F.cz) < 6) { s.p[0] = F.cx + Math.sign(s.p[0] - F.cx) * 1.45; s.v[0] *= -0.4; } s.o.position.set(...s.p); s.o.rotation.x += s.w[0] * dt; s.o.rotation.z += s.w[1] * dt; } } }
    }, dispose() { for (const q of own) q.dispose(); if (shine) { shine.geometry.dispose(); shine.material.dispose(); } group.clear(); } };
  } };
}
