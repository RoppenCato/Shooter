// The church on the square of Silver Stair, so that one look says church (Robin, 2026-12-28: "i couldnt find a church"): a steep spire in the snow with a gilt
// cross, pointed windows with coloured heads, a round window with a cross in it on three sides of the tower, a hood with a lantern over its door, and a bell that
// swings when it is rung. It is laid over Wade, GD's house: no wall, no opening, nothing a man or a ball meets.                Virgil, AD, 2026-12-28.
//   const church = makeChurch({ paint: houses.own });
//   const c = church.build(level); group.add(c.group);     null where the level has no such church
//   c.update(eye, t, g); c.dispose();                      g: the game as it stands (its pulls: the bell's rope)
import * as T from 'three';
import { Mesh, shapeOf, glow, dim, some, lerp, PI, TAU, sin, cos, abs, min, max, floor, hypot, sqrt } from '../ranch/bits.js';

const WHITE = '#fbf5e6', SNOW = '#e3ecff', BLUE = '#bccfef', TEAL = '#4d7478', SLATE = ['#a9c3dc', '#b9d2e8', '#98b2cb'], GILT = '#ffc24e', GILTD = '#d8942f', BRONZE = '#e0a24a', IRON = '#34383f', ROPE = '#c9ad78';
const GLASS = ['#ffb84a', '#5fb7ad', '#f0a03a', '#8fc06a', '#ffcf6c'];
/** The church's own measures, in its plan (src/data/lake.js): the nave, the tower, the heights. */
const N = { x: 3.6, z0: -7, z1: 4, eave: 4.55 }, W = { x: 1.9, z0: 4, z1: 7.4, mid: 5.7, band: 6.5, loft: 7.75, top: 9.4 };

/** The height of a pointed arch over its spring at x, h half as wide as it is. */
const point = (x, h, rise) => rise * sqrt(max(0, 1 - ((abs(x) + h) / (2 * h)) ** 2)) / 0.866;
/** A flat piece over a pointed arch, in the plane of x and y: from the arch up to `top`; d: how thick. */
function over(m, h, spring, rise, top, z, d, L, tint) { const n = 10; for (let i = 0; i < n; i++) { const a = lerp(-h, h, i / n), b = lerp(-h, h, (i + 1) / n), ya = spring + point(a, h, rise), yb = spring + point(b, h, rise); m.quad([a, ya, z], [b, yb, z], [b, top, z], [a, top, z], L, { tint, uv: [a, ya] }); m.quad([b, yb, z - d], [a, ya, z - d], [a, top, z - d], [b, top, z - d], L, { tint: dim(tint, 0.8), uv: [a, ya] }); m.quad([a, ya, z - d], [b, yb, z - d], [b, yb, z], [a, ya, z], L, { tint: dim(tint, 0.72) }); } }
/** The moulding round a pointed window, standing off the wall: w wide, d deep. */
function mould(m, h, y0, spring, rise, w, d, tint) {
  const n = 12, P = [[-h, y0]], Q = [[-h - w, y0]]; for (let i = 0; i <= n; i++) { const x = lerp(-h, h, i / n), k = (h + w) / h; P.push([x, spring + point(x, h, rise)]); Q.push([x * k, spring + point(x * k, h + w, rise + w * 1.25)]); } P.push([h, y0]); Q.push([h + w, y0]);
  for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], [c, e] = [Q[i + 1], Q[i]]; if (hypot(b[0] - a[0], b[1] - a[1]) < 1e-4) continue; const s = i === 0 || i === P.length - 2; m.quad([a[0], a[1], d], [b[0], b[1], d], [c[0], c[1], d], [e[0], e[1], d], 'wood', { tint, turn: false, edge: 'bt' }); m.quad([c[0], c[1], 0], [e[0], e[1], 0], [e[0], e[1], d], [c[0], c[1], d], 'wood', { tint: dim(tint, 0.86) }); m.quad([b[0], b[1], 0], [b[0], b[1], d], [a[0], a[1], d], [a[0], a[1], 0], 'wood', { tint: dim(tint, 0.7) });
    if (!s && (a[1] + b[1]) / 2 > spring + rise * 0.5) { const u = (q) => [q[0], q[1] + 0.07 * (1 - (abs(q[0]) / (h + w)) ** 2), q[2]]; const A = [e[0], e[1], d + 0.03], B = [c[0], c[1], d + 0.03]; m.quad(A, B, u(B), u(A), 'plaster', { tint: SNOW }); m.quad(u(A), u(B), u([c[0], c[1], 0]), u([e[0], e[1], 0]), 'plaster', { tint: SNOW }); } }
}
/** A pointed window: its wall looks along +z, its middle at x 0. The panes under the spring are the game's own and can be shot; the coloured head is mine. */
function lancet(m, h, y0, spring, rise, o = {}) {
  mould(m, h, y0 - 0.02, spring, rise, o.w ?? 0.13, 0.11, WHITE);
  m.box(-h - 0.2, y0 - 0.13, 0, h + 0.2, y0 - 0.01, 0.2, 'wood', { tint: WHITE }); m.cushion(-h - 0.19, y0 - 0.02, 0.0, h + 0.19, y0 + 0.07, 0.21, 0.035, 'plaster', { tint: SNOW });
  const n = 6, c = [0, spring + rise * 0.28, 0.035], R = [[-h, spring]]; for (let i = 1; i < n; i++) { const x = lerp(-h, h, i / n); R.push([x, spring + point(x, h, rise)]); } R.push([h, spring]);
  glow(m, o.power ?? 150, () => { for (let i = 0; i < R.length - 1; i++) m.tri(c, [...R[i + 1], 0.03], [...R[i], 0.03], 'plaster', { tint: GLASS[i % 5] }); m.tri(c, [-h, spring, 0.03], [h, spring, 0.03], 'plaster', { tint: GLASS[4] }); });
  const lead = (a, b, r = 0.013) => m.rod([a[0], a[1], 0.05], [b[0], b[1], 0.05], r, r, 4, 'metal', { tint: IRON }); for (let i = 1; i < R.length - 1; i++) lead(c, R[i]); lead([-h, spring], [h, spring], 0.03);
  lead([0, y0], [0, spring], 0.02); const rows = max(2, Math.round((spring - y0) / 0.52)); for (let i = 1; i < rows; i++) { const y = lerp(y0, spring, i / rows); lead([-h, y], [h, y], 0.014); }
}
/** The round window with a cross in it. */
function rose(m, y, r) {
  const n = 20, C = (i, k) => { const a = (i / n) * TAU; return [cos(a) * k, y + sin(a) * k]; }; m.push(0, 0, 0);
  // the glass: a ring of blue and green panes, warm in the middle, leaded
  glow(m, 150, () => { for (let i = 0; i < n; i++) { const a = C(i, r), b = C(i + 1, r), c = C(i + 1, r * 0.52), e = C(i, r * 0.52), t = floor(i / 2.5) % 2; m.quad([...a, 0.05], [...b, 0.05], [...c, 0.05], [...e, 0.05], 'plaster', { tint: t ? '#3c8f9c' : '#5fae9c' }); m.tri([0, y, 0.05], [...e, 0.05], [...c, 0.05], 'plaster', { tint: '#ffbe58' }); } });
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; m.rod([cos(a) * r * 0.52, y + sin(a) * r * 0.52, 0.055], [cos(a) * r, y + sin(a) * r, 0.055], 0.014, 0.014, 4, 'metal', { tint: IRON }); } for (let i = 0; i < n; i++) m.rod([...C(i, r * 0.52), 0.055], [...C(i + 1, r * 0.52), 0.055], 0.014, 0.014, 4, 'metal', { tint: IRON });
  for (let i = 0; i < n; i++) { const a = C(i, r), b = C(i + 1, r), c = C(i + 1, r + 0.15), e = C(i, r + 0.15); m.quad([...a, 0.13], [...e, 0.13], [...c, 0.13], [...b, 0.13], 'wood', { tint: WHITE, edge: 'lr' }); m.quad([...e, 0], [...c, 0], [...c, 0.13], [...e, 0.13], 'wood', { tint: dim(WHITE, 0.86) }); m.quad([...a, 0.13], [...b, 0.13], [...b, 0.02], [...a, 0.02], 'wood', { tint: dim(WHITE, 0.7) }); if (e[1] > y + r * 0.45 && c[1] > y + r * 0.45) { const u = (p) => [p[0], p[1] + 0.07 * (1 - (p[0] / (r + 0.15)) ** 2)]; m.quad([...c, 0.17], [...e, 0.17], [...u(e), 0.17], [...u(c), 0.17], 'plaster', { tint: SNOW }); m.quad([...u(c), 0.17], [...u(e), 0.17], [...u(e), 0], [...u(c), 0], 'plaster', { tint: SNOW }); } }
  const k = r * 0.12; m.box(-k, y - r - 0.02, 0.04, k, y + r + 0.02, 0.12, 'wood', { tint: WHITE, grain: 'y' }); m.box(-r - 0.02, y + r * 0.1 - k, 0.04, r + 0.02, y + r * 0.1 + k, 0.119, 'wood', { tint: WHITE }); m.pop();
}
/** A cross: h high from its foot, its arms w wide, beams 2 b thick; the ends flare. */
function cross(m, x, y, z, h, w, b, own = 40) {
  glow(m, own, () => { const q = y + h * 0.68, e = b * 1.55; m.box(x - b, y, z - b, x + b, y + h, z + b, 'metal', { tint: GILT }); m.box(x - w / 2, q - b, z - b * 0.96, x + w / 2, q + b, z + b * 0.96, 'metal', { tint: GILT });
    for (const [cx, cy, sx, sy] of [[x, y + h, e, b * 0.7], [x - w / 2, q, b * 0.7, e], [x + w / 2, q, b * 0.7, e]]) m.box(cx - sx, cy - sy, z - b * 1.2, cx + sx, cy + sy, z + b * 1.2, 'metal', { tint: GILT }); });
  for (const s of [-1, 1]) m.cushion(x + s * (b + 0.01), y + h * 0.68 + b - 0.01, z - b, x + s * (w / 2), y + h * 0.68 + b + 0.06, z + b, 0.02, 'plaster', { tint: SNOW }); m.cushion(x - b * 1.5, y + h + b * 0.6, z - b, x + b * 1.5, y + h + b * 0.6 + 0.08, z + b, 0.03, 'plaster', { tint: SNOW });
}
/** Icicles under an edge from p to q. */
function drops(m, p, q, n, long, seed) { for (let i = 0; i < n; i++) { const t = (i + some(seed, i)) / n, l = long * (0.35 + 0.65 * some(seed, i + 40) ** 2), x = lerp(p[0], q[0], t), y = lerp(p[1], q[1], t), z = lerp(p[2], q[2], t); m.rod([x, y + 0.02, z], [x, y - l, z], 0.022 + 0.05 * l, 0.003, 5, 'plaster', { tint: '#cfe4f4' }); } }
/** The snow that hangs over an eave along z at x: a soft roll, lower in one place than the next. s: which way it hangs out. */
function eave(m, x, y, z0, z1, s, seed) { const n = 12, Z = (i) => lerp(z0, z1, i / n), d = (i) => 0.13 + 0.17 * some(seed, i), o = (i) => 0.08 + 0.09 * some(seed, i + 30);
  for (let i = 0; i < n; i++) { const R = (k) => [[x - s * 0.5, y + 0.36, Z(k)], [x + s * o(k) * 0.6, y + 0.13, Z(k)], [x + s * o(k), y - 0.01, Z(k)], [x + s * 0.03, y - d(k), Z(k)], [x - s * 0.05, y - 0.05, Z(k)]], A = R(i), B = R(i + 1), c = [SNOW, SNOW, BLUE, BLUE]; for (let j = 0; j < 4; j++) { const q = [A[j], B[j], B[j + 1], A[j + 1]]; m.quad(...(s > 0 ? q : [q[3], q[2], q[1], q[0]]), 'plaster', { tint: c[j] }); } }
  drops(m, [x + s * 0.03, y - 0.14, z0 + 0.4], [x + s * 0.03, y - 0.14, z1 - 0.4], 15, 0.42, seed); }

function spire(m) {
  const y = W.top + 0.14, z = W.mid; m.push(0, y, z);
  // the cornice
  m.box(-2.18, -0.2, -1.98, 2.18, 0.02, 1.98, 'wood', { tint: WHITE }); for (const [r, s] of [[0, 1], [PI / 2, 1], [PI, 1], [-PI / 2, 1]]) { m.push(0, 0, 0, r); for (let i = -4; i <= 4; i++) m.box(i * 0.44 - 0.06, -0.42, 1.72 * s + (r % PI ? 0.18 : 0), i * 0.44 + 0.06, -0.2, 1.94 + (r % PI ? 0.18 : 0), 'wood', { tint: WHITE }); m.pop(); }
  // courses of slate, each a little over the next; the foot sweeps out
  const R = [[2.3, 0], [1.78, 0.42], [1.5, 0.98], [1.26, 1.56], [1.03, 2.16], [0.8, 2.78], [0.57, 3.42], [0.34, 4.06], [0.1, 4.74]], c = (r, h, i) => [[-r, h, r * 0.93], [r, h, r * 0.93], [r, h, -r * 0.93], [-r, h, -r * 0.93]][i % 4];
  for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < 4; i++) { const [r0, h0] = R[k], [r1, h1] = R[k + 1], e = k ? 0.045 : 0, a = c(r0 + e, h0 - e, i), b = c(r0 + e, h0 - e, i + 1); m.quad(a, b, c(r1, h1, i + 1), c(r1, h1, i), 'shingle', { tint: SLATE[(k + i) % 3], edge: 'lrb' }); }
  for (let i = 0; i < 4; i++) for (let k = 1; k < R.length - 1; k++) m.rod(c(R[k][0] + 0.03, R[k][1], i), c(R[k + 1][0] + 0.02, R[k + 1][1], i), 0.05, 0.05, 4, 'wood', { tint: WHITE });
  // the snow: it lies on the sweep of the foot and hangs over the edge, and creeps up the slope in ragged tongues, highest on the side away from the sun
  for (let i = 0; i < 4; i++) { const n = 20, up = [0.6, 0.85, 1.9, 1.35][i], at = (h) => { let k = 0; while (k < R.length - 2 && R[k + 1][1] < h) k += 1; const [a, p] = R[k], [b, q] = R[k + 1]; return lerp(a, b, (h - p) / (q - p)); }, P = (u, h, o) => { const r = at(h) + o, A = c(r, h + o * 0.6, i), B = c(r, h + o * 0.6, i + 1); return A.map((v, j) => lerp(v, B[j], u)); };
    const T0 = (j) => { const u = j / n, e = 0.55 + 0.45 * max(0, 1 - 3.2 * min(u, 1 - u)); return up * e * (0.72 + 0.34 * sin(u * 8.6 + i * 1.9) + 0.2 * sin(u * 19 + i * 4.1)) + 0.12; }; /* it lies highest along the ridges */ let last = null;
    for (let j = 0; j <= n; j++) { const u = j / n, h = T0(j), low = 0.12 + 0.12 * some(i + 9, j), A = c(2.3 + 0.1, 0, i), B = c(2.4, 0, i + 1), foot = A.map((v, q) => lerp(v, B[q], u)), now = [[foot[0], -low, foot[2]], [foot[0], 0.07, foot[2]], P(u, 0.42, 0.09), P(u, 0.42 + (h - 0.1) * 0.55, 0.07), P(u, 0.42 + h, 0.012)]; if (last) for (let q = 0; q < 4; q++) m.quad(last[q], now[q], now[q + 1], last[q + 1], 'plaster', { tint: q ? SNOW : BLUE }); last = now; }
    const A = c(2.36, -0.14, i), B = c(2.36, -0.14, i + 1); drops(m, A, B, 9, 0.5, i + 3); }
  // the ball and the cross
  m.lathe(0, 4.62, 0, [[0.14, 0], [0.17, 0.1], [0.06, 0.2]], 8, 'metal', { tint: GILTD }); glow(m, 30, () => m.lathe(0, 4.8, 0, [[0.03, 0], [0.18, 0.09], [0.2, 0.2], [0.14, 0.32], [0.03, 0.38]], 10, 'metal', { tint: GILT }));
  m.push(0, 0, 0, 1.12); cross(m, 0, 5.12, 0, 1.75, 1.25, 0.09); m.pop(); m.pop(); /* it looks at the square */
}
/** The loft: a pointed arch between its posts on the three sides that are open. */
function belfry(m) {
  for (const [x, z, r, h] of [[W.x + 0.02, W.mid, PI / 2, 1.3], [-W.x - 0.02, W.mid, -PI / 2, 1.3], [0, W.z0 - 0.02, PI, 1.5]]) { m.push(x, 0, z, r); over(m, h, W.loft + 0.35, 1.02, W.top - 0.05, 0, 0.12, 'siding', WHITE); m.pop(); }
  for (const sx of [-1, 1]) for (const [a, b] of [[W.z0, W.z0 + 0.4], [W.z1 - 0.4, W.z1]]) m.box(sx * (W.x + 0.03), W.loft, a - 0.03, sx * (W.x - 0.43), W.top - 0.05, b + 0.03, 'wood', { tint: WHITE, grain: 'y' });
  // the parapet's rail with snow on it, and the band under the loft
  const rail = (x0, z0, x1, z1, y, h, tint) => m.box(x0, y, z0, x1, y + h, z1, 'wood', { tint });
  for (const s of [-1, 1]) { rail(s * (W.x - 0.3), W.z0 + 0.4, s * (W.x + 0.09), W.z1 - 0.4, W.loft - 0.02, 0.09, WHITE); m.cushion(min(s * (W.x - 0.28), s * (W.x + 0.08)), W.loft + 0.05, W.z0 + 0.42, max(s * (W.x - 0.28), s * (W.x + 0.08)), W.loft + 0.17, W.z1 - 0.42, 0.05, 'plaster', { tint: SNOW }); }
  const e = 0.12; for (const [y, h, d] of [[W.band - 0.02, 0.34, e], [W.band + 0.32, 0.09, e + 0.09]]) { m.box(-W.x - d, y, W.z0 - 0.02, W.x + d, y + h, W.z1 + d, 'wood', { tint: WHITE }); }
  m.cushion(-W.x - 0.2, W.band + 0.4, W.z1, W.x + 0.2, W.band + 0.5, W.z1 + 0.2, 0.04, 'plaster', { tint: SNOW }); for (const s of [-1, 1]) m.cushion(min(s * W.x, s * (W.x + 0.2)), W.band + 0.4, W.z0, max(s * W.x, s * (W.x + 0.2)), W.band + 0.5, W.z1, 0.04, 'plaster', { tint: SNOW });
}
/** The hood over the door: two brackets, a small roof with snow on it, a lantern under it that burns. */
function porch(m) {
  m.push(0, 0, W.z1); const h = 1.42, y = 3.12, top = 4.22, out = 1.25;
  for (const s of [-1, 1]) { const x = s * 1.16; m.box(x - 0.07, 2.12, 0, x + 0.07, y, 0.14, 'wood', { tint: TEAL }); m.box(x - 0.07, y - 0.13, 0, x + 0.07, y + 0.02, out, 'wood', { tint: TEAL }); let l = null; for (let i = 0; i <= 5; i++) { const a = (i / 5) * (PI / 2), p = [x, 2.2 + 0.78 * sin(a), 0.1 + 0.95 * (1 - cos(a))]; if (l) m.rod(l, p, 0.05, 0.05, 5, 'wood', { tint: TEAL }); l = p; }
    // the slope and the snow on it
    const e = [s * h, y - 0.02], q = [0, top], z0 = 0, z1 = out + 0.16, S = (a, b, c, d) => (s > 0 ? [a, b, c, d] : [b, a, d, c]), up = 0.17, ins = 0.05; m.quad(...S([e[0], e[1], z1], [e[0], e[1], z0], [q[0], q[1], z0], [q[0], q[1], z1]), 'shingle', { tint: SLATE[0] }); m.quad(...S([e[0], e[1] - 0.08, z0], [e[0], e[1] - 0.08, z1], [q[0], q[1] - 0.08, z1], [q[0], q[1] - 0.08, z0]), 'boards', { tint: '#c9b79c' });
    const n = 6, P = (t, z, k) => [lerp(e[0] * 1.03, 0, t), lerp(e[1], q[1], t) + k * (t === 0 ? 0.03 : up * (0.8 + 0.35 * some(t * 9, z))), z]; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, zf = (t) => z1 + 0.05 + 0.05 * sin(t * 17 + s); m.quad(...S(P(a, zf(a), 1), P(a, z0, 1), P(b, z0, 1), P(b, zf(b), 1)), 'plaster', { tint: SNOW }); m.quad(...S(P(b, zf(b), 1), P(b, zf(b), -0.2), P(a, zf(a), -0.2), P(a, zf(a), 1)), 'plaster', { tint: BLUE }); }
    // the barge board
    m.quad(...S([q[0], q[1] - 0.24, z1 + 0.02], [e[0], e[1] - 0.2, z1 + 0.02], [e[0], e[1] + 0.04, z1 + 0.02], [q[0], q[1] + 0.02, z1 + 0.02]), 'wood', { tint: WHITE, edge: 'bt' }); drops(m, [e[0], e[1], 0.15], [e[0], e[1], z1], 5, 0.34, s + 7); }
  // its gable, a pointed arch cut out of it, and the cross
  { const z = out; for (let i = 0; i < 12; i++) { const a = lerp(-1.1, 1.1, i / 12), b = lerp(-1.1, 1.1, (i + 1) / 12), f = (x) => y + (top - y) * (1 - abs(x) / h) - 0.06, g = (x) => min(f(x), 2.98 + point(x, 1.1, 0.62)); m.quad([a, g(a), z], [b, g(b), z], [b, f(b), z], [a, f(a), z], 'siding', { tint: TEAL, uv: [a, g(a)] }); } }
  // round the door
  for (const s of [-1, 1]) { m.box(s * 0.78, 0.3, 0, s * 1.02, 2.72, 0.09, 'wood', { tint: TEAL, grain: 'y' }); m.box(s * 0.74, 0.3, 0, s * 1.06, 0.62, 0.13, 'wood', { tint: WHITE }); } m.box(-1.08, 2.7, 0, 1.08, 2.88, 0.14, 'wood', { tint: WHITE });
  // the lantern
  m.rod([0, 3.62, 0.72], [0, 3.02, 0.72], 0.012, 0.012, 4, 'metal', { tint: IRON }); m.lathe(0, 2.6, 0.72, [[0.12, 0], [0.13, 0.03]], 6, 'metal', { tint: IRON, foot: true, cap: true }); glow(m, 235, () => m.lathe(0, 2.63, 0.72, [[0.085, 0], [0.115, 0.12], [0.1, 0.25]], 6, 'plaster', { tint: '#ffc766', smooth: false })); m.lathe(0, 2.88, 0.72, [[0.16, 0], [0.05, 0.12], [0.02, 0.17]], 6, 'metal', { tint: IRON });
  m.pop();
}
/** What stands on the nave and the tower: corner boards, windows, snow. */
function walls(m) {
  for (const [x, z, y] of [[N.x, N.z0, N.eave], [-N.x, N.z0, N.eave], [N.x, N.z1, N.eave], [-N.x, N.z1, N.eave], [W.x, W.z1, W.band], [-W.x, W.z1, W.band]]) { const sx = Math.sign(x), t = z === W.z1 || z === N.z1 ? 1 : -1; m.box(x + sx * 0.05, 0.25, z + t * 0.05, x - sx * 0.2, y, z - t * 0.0, 'wood', { tint: WHITE, grain: 'y', faces: 'nsew' }); m.box(x + sx * 0.05, 0.25, z + t * 0.05, x, y, z - t * 0.2, 'wood', { tint: WHITE, grain: 'y', faces: 'nsew' }); }
  for (const s of [-1, 1]) { m.box(s * W.x, N.eave, W.z0, s * (W.x + 0.05), W.band, W.z0 + 0.2, 'wood', { tint: WHITE, grain: 'y', faces: 'nsew' });
    for (const z of [-5, -2, 1]) { m.push(s * (N.x + 0.02), 0, z, (s * PI) / 2); lancet(m, 0.45, 1.6, 3.76, 0.56); m.pop(); }
    m.push(s * (W.x + 0.02), 0, W.mid, (s * PI) / 2); lancet(m, 0.3, 3.3, 4.66, 0.42, { w: 0.11 }); rose(m, 5.78, 0.44); m.pop();
    eave(m, s * 4.0, 4.64, N.z0 - 0.4, s > 0 ? N.z1 + 0.4 : N.z1 + 0.4, s, s + 5); m.box(s * N.x, 4.28, N.z0, s * (N.x + 0.12), 4.5, N.z1, 'wood', { tint: WHITE }); }
  m.push(0, 0, W.z1 + 0.02); rose(m, 5.4, 0.62); m.pop();
}
/** The bell about its own axle (y 0): it hangs under it. */
function bell(m) {
  glow(m, 10, () => m.lathe(0, -0.92, 0, [[0.58, 0], [0.54, 0.07], [0.41, 0.28], [0.33, 0.54], [0.25, 0.71], [0.06, 0.79]], 16, 'metal', { tint: BRONZE, tints: ['#f0bb62', '#d39a45', '#b98238', '#c78f40', '#a97533'] })); m.lathe(0, -0.9, 0, [[0.46, 0.3], [0.56, 0]], 16, 'metal', { tint: dim(BRONZE, 0.42) }); m.lathe(0, -0.77, 0, [[0.51, 0], [0.5, 0.035]], 16, 'metal', { tint: '#ffd07a' });
  m.rod([0, -0.2, 0], [0, -0.88, 0], 0.02, 0.025, 5, 'metal', { tint: IRON }); m.lathe(0, -1.03, 0, [[0.02, 0], [0.07, 0.05], [0.06, 0.12], [0.02, 0.15]], 7, 'metal', { tint: IRON }); m.box(-0.36, -0.14, -0.09, 0.36, 0.06, 0.09, 'wood', { tint: '#6d4c34' }); for (const s of [-1, 1]) m.box(s * 0.2 - 0.02, -0.2, -0.1, s * 0.2 + 0.02, 0.08, 0.1, 'metal', { tint: IRON });
  // the arm its rope is tied to
  m.rod([0.3, 0.02, 0], [0.86, 0.02, 0.3], 0.035, 0.03, 5, 'wood', { tint: '#6d4c34' }); m.rod([-1.5, 0, 0], [1.5, 0, 0], 0.03, 0.03, 6, 'metal', { tint: IRON });
}

export function makeChurch({ paint }) {
  return { build(level) {
    const h = level.view.houses.find((q) => q.plan === 'cliff-church'); if (!h) return null;
    const group = new T.Group(); group.name = 'church'; group.position.set(h.at[0], h.y ?? 0, h.at[1]); group.rotation.y = ((h.deg ?? 0) * PI) / 180;
    const m = new Mesh(); walls(m); belfry(m); spire(m); porch(m);
    const rope = level.pulls?.find((q) => q.id === 'bell'), own = [], add = (q, into, name, lamps = [], roofs = []) => { const g = shapeOf(T, q, lamps, roofs), o = new T.Mesh(g, paint); o.name = `church:${name}`; o.castShadow = o.receiveShadow = true; own.push(g); into.add(o); return o; };
    add(m, group, 'shell', [[0, 2.7, W.z1 + 0.72, 1.0, 4.5], [0, 8.2, W.mid, 0.5, 3]], [[-1.6, W.z1, 1.6, W.z1 + 1.3, 0, 4, 0.45]]);
    const swing = new T.Group(), b = new Mesh(); bell(b); swing.position.set(0, 9.3, 6.0); group.add(swing); add(b, swing, 'bell', [], [[-9, -9, 9, 9, -9, 9, 0.6]]);
    if (rope) { const r = new Mesh(); for (let i = 0; i < 7; i++) r.rod([0.82 + 0.08 * (i / 7), lerp(9.3, 1.25, i / 7), 0.3 * (1 - i / 7)], [0.82 + 0.08 * ((i + 1) / 7), lerp(9.3, 1.25, (i + 1) / 7), 0.3 * (1 - (i + 1) / 7)], 0.016, 0.016, 5, 'cloth', { tint: ROPE }); r.lathe(0.9, 1.16, 0, [[0.02, 0], [0.05, 0.04], [0.05, 0.1], [0.02, 0.16]], 7, 'cloth', { tint: ROPE }); for (let i = 0; i < 5; i++) r.lathe(0.9, 1.5 + i * 0.05, 0, [[0.03, 0], [0.034, 0.02], [0.03, 0.045]], 7, 'cloth', { tint: '#7f9a94' }); const hold = new T.Group(); hold.position.set(0, 0, 6.0); group.add(hold); add(r, hold, 'rope', [], [[-9, -9, 9, 9, -9, 9, 0.35]]); }
    // rung: it swings wide and comes to rest in ten seconds
    let from = null, rung = 0, was = 0;
    return { group, triangles: own.reduce((n, g) => n + g.index.count / 3, 0), update(eye, t, g) {
      const q = g?.pulls?.find((o) => o.id === 'bell'), n = q ? (q.times ?? (q.done ? 1 : 0)) : 0; if (n > was) from = t; if (n !== was) was = n;
      if (from !== null) { const s = t - from; rung = s > 11 ? 0 : 0.95 * Math.exp(-s * 0.3) * sin(s * TAU * 0.62); if (s > 11) from = null; swing.rotation.x = rung; }
    }, dispose() { for (const g of own) g.dispose(); group.clear(); } };
  } };
}
