// The crooked church of All Souls from outside: black timber, roof over roof, held up by whole trunks. Robin picked it on 2026-12-29: "The crooked church."
// It stands on Wade, GD's walls (src/data/souls.js, CHURCH): x east, z south, y 0 is the hill's top (22). Its front is at z -6, its doors are his.
// All of it is over a man's head, or outside the railing where nobody walks: nothing here stops a man or a ball.   Virgil, AD, 2026-12-29.
import { dim, each, lancet, rose, cross, lantern, glow, beam, arch, hip, crow, some, noise, lerp, max, min, abs, floor, cos, sin, PI } from './kit.js';
import { MOONLIT } from './nave.js';
export const WOOD = '#8d827a', WOOD2 = '#766c66', ROOF = '#9a959c', TIMBER = '#a39282', GLASS = ['#7f9a5c', '#d4dc9a'];
const round = Math.round;

/** Upright boards with a batten over every joint, on the plane z 0, from y0 up to `top(x)`. */
function clad(m, x0, x1, y0, top, tint = WOOD, o = {}) {
  const f = typeof top === 'function' ? top : () => top, X = [x0, ...(o.at ?? []).filter((x) => x > x0 && x < x1), x1]; for (let i = 0; i < X.length - 1; i++) { const [a, b] = [X[i], X[i + 1]]; m.quad([a, y0, 0], [b, y0, 0], [b, f(b), 0], [a, f(a), 0], 'boards', { tint, turn: true, split: o.split ?? 4, uv: [some(a, y0) * 9, 0] }); }
  const n = max(1, round((x1 - x0) / (o.gap ?? 0.66))); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y1 = f(x); if (y1 - y0 > 0.3) m.box(x - 0.05, y0, 0, x + 0.05, y1, 0.065, 'wood', { tint: dim(TIMBER, 0.66 + 0.14 * some(i, x0)), faces: 'sew', edge: '' }); }
}
const pane = (m, x, y, w, h, power = 95, o = {}) => lancet(m, x, y, w, h, { L: 'wood', tint: '#b0a294', trim: TIMBER, power, glass: GLASS, bars: 1, rung: 1.1, e: 1.5, t: 0.14, d: 0.12, b: 0.035, eye: false, ...o });
/** A slope of shingles between an eave and a ridge that both sag a little. A, B the eave (left to right as one looks at it), C, D the ridge over B and A. */
function slope(m, A, B, C, D, o = {}) {
  const w = Math.hypot(B[0] - A[0], B[2] - A[2]), h = Math.hypot(D[0] - A[0], D[1] - A[1], D[2] - A[2]), nu = max(1, round(w / (o.step ?? 3.4))), nv = max(1, round(h / (o.step ?? 3.4))), s = o.seed ?? 1, sag = o.sag ?? 0.32;
  const P = (i, j) => { const u = i / nu, v = j / nv, p = [0, 1, 2].map((k) => lerp(lerp(A[k], B[k], u), lerp(D[k], C[k], u), v)); if (i % nu) p[1] -= sag * (sin(PI * u) * 0.7 + (some(i + s * 7, j) - 0.5) * 0.9) * (j === 0 ? 0.5 : 1) + 0.22 * w * 0.02 * sin(PI * v); return p; };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) m.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), 'shingle', { tint: dim(o.tint ?? ROOF, 0.9 + 0.2 * some(i + s, j)), uv: [(w * i) / nu, (h * j) / nv] });
  if (o.under !== false) m.quad([B[0], B[1] - 0.16, B[2]], [A[0], A[1] - 0.16, A[2]], [D[0], D[1] - 0.16, D[2]], [C[0], C[1] - 0.16, C[2]], 'boards', { tint: WOOD2 });
  if (o.lip !== false) { const e = 0.24; m.quad([A[0], A[1] - e, A[2]], [B[0], B[1] - e, B[2]], B, A, 'wood', { tint: TIMBER, edge: 'b' }); }
}
/** A storey with its own roof: a body w by d with a wall wallH high, over it a steep roof whose foot sweeps out. */
function tier(m, w, d, y, wallH, roofH, o = {}) {
  each(m, w, d, (n, hh) => { if (o.skip?.includes(n)) return; m.push(0, 0, 0); clad(m, -hh, hh, y, y + wallH, o.tint ?? WOOD); for (const [x, yy, ww, h, p] of o.wins?.(n, hh) ?? []) pane(m, x, y + yy, ww, h, p); m.pop(); });
  if (roofH) hip(m, -w / 2 - 0.5, -d / 2 - 0.5, w / 2 + 0.5, d / 2 + 0.5, y + wallH - 0.1, y + wallH + roofH, o.ix ?? w * 0.24, o.iz ?? d * 0.24, 'shingle', ROOF, { flare: o.flare ?? 0.9, trim: TIMBER });
}
/** A pointed helm that is not quite straight: it bends as it climbs. r: half its foot; bend: how far its tip hangs over [x, z]. */
function helm(m, r, h, bend, o = {}) {
  const rows = [[1.16, -0.5], [0.84, h * 0.1], [0.44, h * 0.46], [0.2, h * 0.76], [0.012, h]], at = (k, i) => { const [q, y] = rows[k], a = PI / 4 + (i * PI) / 2, t = max(0, y / h) ** 1.8, R = r * 1.414 * q; return [cos(a) * R + bend[0] * t, y, -sin(a) * R + bend[1] * t]; };
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < 4; i++) m.quad(at(k, i), at(k, i + 1), at(k + 1, i + 1), at(k + 1, i), 'shingle', { tint: dim(ROOF, 0.92 + 0.16 * some(i, k)), split: 3.4 });
  for (let i = 0; i < 4; i++) for (let k = 0; k < rows.length - 1; k++) m.rod(at(k, i), at(k + 1, i), 0.09, 0.07, 3, 'wood', { tint: dim(TIMBER, 0.8) });
  for (let k = 1; k < 6; k++) for (let i = 0; i < 4; i++) { const u = k / 6.3, y = u * h, j = u < 0.1 ? 0 : u < 0.46 ? 1 : u < 0.76 ? 2 : 3, [q0, y0] = rows[j], [q1, y1] = rows[j + 1], q = lerp(q0, q1, (y - y0) / (y1 - y0)), a = PI / 4 + (i * PI) / 2, t = u ** 1.8, p = [cos(a) * r * 1.414 * q + bend[0] * t, y, -sin(a) * r * 1.414 * q + bend[1] * t]; m.rod(p, [p[0] + cos(a) * 0.5, y + 0.12, p[2] - sin(a) * 0.5], 0.045, 0.02, 3, 'wood', { tint: TIMBER }); }
  cross(m, bend[0], h - 0.25, bend[1], o.cross ?? 1.9, 0.1, { L: 'wood', tint: '#3c3634', lean: o.lean ?? 0.12, w: 0.5 });
}
/** A little house that pushes out of a roof, its window lit. */
function dormer(m, w, h, deep, power) {
  clad(m, -w / 2, w / 2, -1.5, (x) => h + (w * 0.95) * (1 - abs(x) / (w / 2)), WOOD2, { at: [0], gap: 0.55 }); pane(m, 0, 0.35, w * 0.3, h * 0.72, power, { z: 0.02, sill: false });
  for (const s of [-1, 1]) { const E = [s * (w / 2 + 0.45), h - 0.8, 0.5], T = [0, h + w * 1.02, 0.5]; m.rod(E, [s * -0.28, T[1] + 0.5, 0.5], 0.12, 0.09, 4, 'wood', { tint: TIMBER }); const D = [E[0], E[1], -deep], U = [0, T[1], -deep]; if (s > 0) slope(m, E, D, U, T, { sag: 0.1, lip: false }); else slope(m, D, E, T, U, { sag: 0.1, lip: false }); }
}

export function churchOutside(c) {
  const { m } = c, E = 14.6, EY = 8.6, RY = 31.6, at = (x) => RY - ((RY - EY) * abs(x)) / E; // the great roof: its eaves, its ridge
  m.push(0, 22, 0);
  // ---- the front, between the towers: a gable as high as the great roof, a wheel of small panes, narrow windows, beams across and aslant
  m.push(0, 0, -5.95); clad(m, -11.9, -1.72, 0, (x) => at(x) - 0.15, WOOD); clad(m, 1.72, 11.9, 0, (x) => at(x) - 0.15, WOOD); clad(m, -1.72, 1.72, 5.05, (x) => at(x) - 0.15, WOOD, { at: [0] });
  for (const [x0, y0, x1, y1, t] of [[-11.9, 9.2, 11.9, 9.2, 0.42], [-8.3, 18.7, 8.3, 18.7, 0.4], [-4.5, 24.6, 4.5, 24.6, 0.3], [-11.6, 0.4, -7.2, 9.0, 0.3], [11.6, 0.4, 7.2, 9.0, 0.3], [-10.4, 9.5, -6.2, 18.5, 0.28], [10.4, 9.5, 6.2, 18.5, 0.28], [-4.2, 18.9, -1.2, 24.4, 0.24], [4.2, 18.9, 1.2, 24.4, 0.24]]) beam(m, x0, y0, x1, y1, t, 0.24, TIMBER, 'wood', 0.05);
  rose(m, 0, 14.6, 0.16, 3.0, { n: 14, tint: '#8a7c70', glass: ['#dfe6a6', '#a9b872', '#6f8a4e', '#c4d088'], power: 150 }); for (const s of [-1, 1]) { pane(m, s * 5.1, 10.4, 1.0, 3.6, 105, { z: 0.02 }); pane(m, s * 5.2, 3.2, 1.0, 3.8, 90, { z: 0.02 }); } pane(m, 0, 20.2, 0.95, 2.7, 95, { z: 0.02 });
  // the two edges of the great roof, crossed over the ridge; the beam a rope once hung from
  for (const s of [-1, 1]) m.rod([s * (E + 0.1), EY - 0.25, 0.95], [s * -1.0, RY + 1.5, 0.95], 0.3, 0.22, 5, 'wood', { tint: TIMBER }); m.rod([0, RY - 1.6, -1], [0.1, RY - 1.75, 3.1], 0.19, 0.15, 5, 'wood', { tint: TIMBER }); m.rod([0.1, RY - 1.8, 2.85], [0.14, RY - 7.4, 2.9], 0.03, 0.03, 3, 'wood', { tint: '#8a7a60' });
  // the hood over the doors: it hangs on knees from the wall, over a man's head
  // the way in: boards along the thickness of the wall, as far as the doors and behind them
  { const m = c.way; m.push(0, 22, -5.95); for (const s of [-1, 1]) { const x = s * 1.7, A = [x, 0.36, 0.04], B = [x, 0.36, -0.98], C = [x, 5.05, -0.98], D = [x, 5.05, 0.04]; m.quad(...(s > 0 ? [B, A, D, C] : [A, B, C, D]), 'boards', { tint: WOOD, turn: true, split: 1.2 }); } m.quad([-1.72, 5.0, -0.98], [1.72, 5.0, -0.98], [1.72, 5.0, 0.04], [-1.72, 5.0, 0.04], 'boards', { tint: WOOD2 }); m.box(-1.72, 0, -0.98, 1.72, 0.404, 0.06, 'plank', { tint: '#80786e', grain: 'x', faces: 'su' }); m.pop(); }
  for (const s of [-1, 1]) { m.rod([s * 2.5, 3.0, 0], [s * 2.75, 5.8, 2.9], 0.17, 0.15, 5, 'wood', { tint: TIMBER }); m.rod([s * 2.75, 5.85, -0.2], [s * 2.75, 5.85, 3.3], 0.18, 0.16, 5, 'wood', { tint: TIMBER }); m.box(s * 1.72 - (s > 0 ? 0 : 0.42), 0, 0, s * 1.72 + (s > 0 ? 0.42 : 0), 5.0, 0.1, 'wood', { tint: TIMBER, grain: 'y' }); const A = [s * 3.5, 5.3, 3.4], T = [0, 11.2, 3.4], D = [s * 3.5, 5.3, -0.1], U = [0, 11.2, -0.1]; if (s > 0) slope(m, A, D, U, T, { sag: 0.12, step: 2 }); else slope(m, D, A, T, U, { sag: 0.12, step: 2 }); m.rod([A[0] * 1.03, A[1] - 0.2, 3.42], [s * -0.55, T[1] + 0.85, 3.42], 0.18, 0.13, 5, 'wood', { tint: TIMBER }); }
  m.box(-2.2, 4.72, 0, 2.2, 5.1, 0.34, 'wood', { tint: TIMBER, grain: 'x' }); beam(m, -2.9, 6.1, 2.9, 6.1, 0.3, 0.26, TIMBER, 'wood', 3.1); beam(m, 0, 6.2, 0, 10.8, 0.2, 0.2, TIMBER, 'wood', 3.1); for (const s of [-1, 1]) beam(m, s * 2.7, 6.2, s * 0.1, 8.7, 0.17, 0.18, TIMBER, 'wood', 3.1);
  m.rod([0, 5.9, 2.2], [0, 5.35, 2.2], 0.015, 0.015, 3, 'metal', { tint: '#33383f' }); lantern(m, 0, 4.72, 2.2, 1.9, { power: 220, tint: '#e6e6a0' }); c.halos.push([...m.at([0, 4.85, 2.25]), 3.6]); c.lamps.push([...m.at([0, 4.7, 2.3]), 1.3, 6.5]);
  m.box(-3.4, 0, -0.05, 3.4, 0.2, 0.95, 'plank', { tint: '#7a6c60', grain: 'x', faces: 'sewu' }); m.pop();

  // ---- the great roof over nave and aisles, whole at its two ends, broken off in the middle where the next storey stands up out of it; at the front only as far as the towers, for one climbs in there
  for (const s of [-1, 1]) for (const [z0, z1, X] of [[-13, -4.6, 0], [-36, -13, 7.4], [-44, -36, 0]]) { const F = z1 > -6 ? 11.9 : E, A = [s * F, at(F), z1], B = [s * F, at(F), z0], C = [s * X, at(X), z0], D = [s * X, at(X), z1]; if (s > 0) slope(m, A, B, C, D, { seed: z0, under: z1 > -6 }); else slope(m, B, A, D, C, { seed: z0 + 3, under: z1 > -6 }); }
  for (const s of [-1, 1]) for (const [z, p] of [[-18.4, 120], [-25.4, 60], [-32.2, 100]]) { m.push(s * 12.5, 12.2, z, (s * PI) / 2 + (some(z, s) - 0.5) * 0.14, 0, (some(z, s + 4) - 0.5) * 0.06); dormer(m, 3.3, 2.9, 4.5, p); m.pop(); }
  // the long sides, and the walk along them that nobody comes to
  for (const s of [-1, 1]) { m.push(s * 13.02, 0, -28.2, (s * PI) / 2); clad(m, -14.8, 14.8, 0, 9.3, WOOD); for (const z of [-20, -26, -32, -38]) pane(m, s * (-28.2 - z) * -1, 5.2, 1.1, 1.9, 80 + 50 * some(z, s)); m.pop();
    for (let k = 0; k < 4; k++) for (let z = -43.1; z < -13; z += 5.1) m.box(s * (12.95 + k * 0.53), -0.1, z, s * (13.46 + k * 0.53), 0.05 + 0.02 * some(k, z), min(-12.9, z + 5.06), 'plank', { tint: dim('#7a6c60', 0.85 + 0.3 * some(z, k + s)), grain: 'z' }); // the boards of that walk
    for (let i = 0; i <= 8; i++) { const z = -14.2 - i * 3.5; m.rod([s * 17.2, -0.2, z], [s * (17.1 + 0.3 * (some(i, s) - 0.5)), 3.7, z], 0.17, 0.14, 5, 'wood', { tint: TIMBER }); } const A = [s * 17.8, 3.4, -14], B = [s * 17.8, 3.4, -42.6], C = [s * 13, 5.0, -42.6], D = [s * 13, 5.0, -14]; if (s > 0) slope(m, A, B, C, D, { step: 4.5 }); else slope(m, B, A, D, C, { step: 4.5 }); }

  // ---- storey on storey, each a little askew
  m.push(0.2, 18.4, -24.5, 0.03, 0, 0.012); tier(m, 14.8, 22.6, 0, 7.4, 7.2, { ix: 3.6, iz: 5.4, wins: (n, hh) => (n === 'n' ? [] : Array.from({ length: n === 's' ? 4 : 5 }, (_, i, k = n === 's' ? 4 : 5) => [-hh + (2 * hh * (i + 0.5)) / k, 2.2, 0.85, 2.6, some(i, hh) < 0.2 ? 26 : 95])) });
  m.push(-0.4, 12.2, 1.2, -0.06, 0.008, -0.03); tier(m, 9.4, 12.8, 0, 7.2, 5.4, { ix: 2.1, iz: 3.7, tint: WOOD2, wins: (n, hh) => (n === 'n' ? [] : [-1, 0, 1].map((i) => [i * hh * 0.6, 2.8, 0.75, 2.4, some(i, hh + 2) < 0.3 ? 30 : 90])) });
  m.push(0.2, 10.4, 0.8, 0.12, 0.012, 0.045); tier(m, 5.2, 5.2, 0, 7.4, 0, { wins: () => [[-1.0, 3.2, 0.72, 2.3, 150], [1.0, 3.2, 0.72, 2.3, 150]] }); m.push(0, 7.3, 0); helm(m, 2.75, 21, [1.5, 0.4], { cross: 3.0, lean: -0.1 }); m.pop(); m.pop(); m.pop(); m.pop();

  // ---- the arms of the cross, and what stands behind them
  for (const s of [-1, 1]) {
    m.push(s * 21.02, 0, -50, (s * PI) / 2); clad(m, -7.1, 7.1, 0, (x) => 18.5 + 10.6 * (1 - abs(x) / 7.1), WOOD, { at: [0] }); for (const z of [-3, 0, 3]) pane(m, z, 5.4, 1.2, 8.4, 95); pane(m, 0, 19.6, 0.9, 2.4, 70); for (const e of [-1, 1]) m.rod([e * 8.1, 16.9, 0.7], [e * -0.6, 30.2, 0.7], 0.22, 0.17, 5, 'wood', { tint: TIMBER }); beam(m, -7.1, 18.3, 7.1, 18.3, 0.4, 0.25, TIMBER, 'wood', 0.05); m.pop();
    m.push(s * 17.2, 0, -42.98); clad(m, -4.0, 4.0, 0, 18.3, WOOD); pane(m, s * 1.2, 11.4, 1.0, 3.0, 80); m.pop();
    const A = [s * 7.5, 17.2, -42.2], B = [s * 21.8, 17.2, -42.2], C = [s * 21.8, 29.4, -50], D = [s * 7.5, 29.4, -50]; if (s > 0) slope(m, A, B, C, D); else slope(m, B, A, D, C); const N = -57.8; if (s > 0) slope(m, [s * 21.8, 17.2, N], [0, 17.2, N], [0, 29.4, -50], [s * 21.8, 29.4, -50], { step: 7 }); else slope(m, [0, 17.2, N], [s * 21.8, 17.2, N], [s * 21.8, 29.4, -50], [0, 29.4, -50], { step: 7 });
    const Q = [s * 9.6, 17.6, -57], R = [s * 9.6, 17.6, -81.6], S = [0, 28.4, -77], T = [0, 28.4, -57]; if (s > 0) slope(m, Q, R, S, T, { step: 7 }); else slope(m, R, Q, T, S, { step: 7 });
    m.push(s * 15, 0, -57.03, PI); clad(m, -6.1, 6.1, 0, 17.3, WOOD, { gap: 1.6 }); m.pop();
    m.push(s * 9.02, 0, -69, (s * PI) / 2); clad(m, -12, 12, 0, 17.8, WOOD, { gap: 1.6 }); for (const z of [-5, 3, 7]) pane(m, z, 6.4, 1.2, 7.4, 85); m.pop();
  }
  m.push(0, 0, -81.0, PI); clad(m, -9, 9, 0, 17.8, WOOD, { gap: 1.8 }); for (const [x, y, w, h] of MOONLIT) pane(m, -x, y, w, h, 80); m.pop(); m.push(0, 25.6, -50, 0.2, 0.02, -0.05); tier(m, 3.6, 3.6, 0, 6, 0, { wins: () => [[0, 3.2, 0.7, 1.7, 110]] }); m.push(0, 5.9, 0); helm(m, 1.95, 12, [-0.9, 0.2], {}); m.pop(); m.pop();

  // ---- the west tower, thin and tall, with the bell; and the east one, which has sunk
  const tower = (s, h1, h2, lean, h3, bend, turn) => {
    m.push(s * 15.75, 0, -9.6); tier(m, 7.9, 7.84, 0, h1, 0, { skip: s < 0 ? 'en' : 'wn', wins: (n) => (n === 'n' ? [] : [[0, h1 * 0.28, 0.8, 2.2, 60], [0.3 * s, h1 - 7.6, 0.95, 2.9, 100]]) });
    const inner = s < 0 ? 'e' : 'w', LOWEST = 12.2; // the side towards the church stands inside its aisle: nothing of it below the great roof
    each(m, 7.9, 7.84, (n, hh) => { if (n === 'n') clad(m, -hh + (s < 0 ? 0.42 : 0), hh - (s > 0 ? 0.42 : 0), 0, h1, WOOD); if (n === inner) { clad(m, -hh, hh, LOWEST, h1, WOOD); if (h1 - 7.6 > LOWEST + 1) pane(m, 0.3 * s, h1 - 7.6, 0.95, 2.9, 100); } });
    each(m, 7.9, 7.84, (n, hh) => { if (n === inner) { for (const e of [-1, 1]) m.box(e * hh - 0.2, LOWEST, -0.06, e * hh + 0.2, h1, 0.14, 'wood', { tint: TIMBER, grain: 'y', edge: '' }); if (h1 * 0.54 > LOWEST) beam(m, hh - 0.1, h1 * 0.54, -hh + 0.5, h1 - 0.2, 0.26, 0.16, dim(TIMBER, 0.9), 'wood', 0.05); return; } beam(m, -hh + (n === 'n' && s < 0 ? 0.42 : 0), h1 * 0.52, hh - (n === 'n' && s > 0 ? 0.42 : 0), h1 * 0.52, 0.34, 0.2, TIMBER, 'wood', 0.05); if (n !== 'n') beam(m, -hh + 0.1, 0.3, hh - 0.6, h1 * 0.5, 0.26, 0.16, dim(TIMBER, 0.9), 'wood', 0.05); if (n !== 'n') beam(m, hh - 0.1, h1 * 0.54, -hh + 0.5, h1 - 0.2, 0.26, 0.16, dim(TIMBER, 0.9), 'wood', 0.05); for (const e of [-1, 1]) m.box(e * hh - 0.2, n === 'n' && e === s ? LOWEST : 0, -0.06, e * hh + 0.2, h1, 0.14, 'wood', { tint: TIMBER, grain: 'y', edge: '' }); });
    hip(m, -4.35, -4.32, 4.35, 4.32, h1 - 0.2, h1 + 1.7, 1.25, 1.25, 'shingle', ROOF, { flare: 0.75, trim: TIMBER }); // the skirt under its last storey
    m.push(0, h1 + 0.4, 0, turn, lean[0], lean[1]); { const w = 5.6, k = w / 2, p = 0.62; // the bell's storey: four posts, slats between them, and dark
      each(m, w, w, (n, hh) => { m.quad([-hh, 0, -0.5], [hh, 0, -0.5], [hh, h2, -0.5], [-hh, h2, -0.5], 'plaster', { tint: '#14181a' }); clad(m, -hh, hh, 0, 1.6, WOOD2); for (const e of [-1, 0, 1]) m.box(e * (hh - 0.2) - 0.2, 1.5, -0.42, e * (hh - 0.2) + 0.2, h2, 0.03, 'wood', { tint: TIMBER, grain: 'y' }); for (let i = 0; i < floor((h2 - 2) / 0.62); i++) { const y = 1.9 + i * 0.62, q = (some(i, s * hh + 3) - 0.5) * 0.1; if (some(i, hh * 3 + s) > 0.93) continue; m.push(0, y, -0.2, 0, 0.62, q); m.box(-hh + 0.2, -0.02, -0.25, hh - 0.2, 0.03, 0.25, 'boards', { tint: WOOD2, grain: 'x', edge: '' }); m.pop(); } m.box(-hh - 0.1, h2 - 0.3, -0.3, hh + 0.1, h2, 0.14, 'wood', { tint: TIMBER, grain: 'x' }); });
      m.push(0, h2, 0); helm(m, k + 0.12, h3, bend, { cross: 2.2, lean: s * 0.2 }); m.pop(); } m.pop(); m.pop(); };
  tower(-1, 26.6, 7.2, [0.012, 0.035], 18.5, [1.7, 0.6], 0.05); tower(1, 17.6, 6.0, [0.03, -0.07], 15, [-1.9, 0.9], -0.09);
  // ---- whole trunks that hold it up, all of them beyond the railing
  for (const [x, z, y, dx, dz] of [[-19.7, -11, 17, -9, -1.4], [-19.7, -9, 25.5, -13, 1.6], [-14.6, -20, 9.4, -9, 2], [-14.8, -30, 9.6, -8.5, -1], [-21.2, -47, 17.6, -9, 1], [19.7, -11.4, 15.5, 8.5, -1], [19.7, -8.6, 9, 6.5, 0.6], [14.6, -19, 9.4, 9.5, 1.5], [14.8, -31, 9.6, 8.5, -2], [21.2, -46, 17.6, 9.5, 1]]) { const F = [x + dx, -0.6, min(z + dz, -7.4)], T = [x, y, z]; m.rod(F, T, 0.42, 0.3, 7, 'wood', { tint: TIMBER }); m.rod([lerp(F[0], T[0], 0.5), lerp(F[1], T[1], 0.5), lerp(F[2], T[2], 0.5)], [x, y * 0.36, z], 0.2, 0.18, 5, 'wood', { tint: dim(TIMBER, 0.85) }); }
  for (const [x, y, z, t, k] of [[-0.9, RY + 1.55, -4.9, 0.6, 1.5], [2.75, 6.05, -2.62, 2.2, 1.2], [-8.4, 19.05, -5.5, -0.5, 1.4]]) crow(m, x, y, z, t, k);
  m.pop();
}
