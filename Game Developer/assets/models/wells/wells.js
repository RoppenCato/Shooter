// Out of doors on the way up to the wells: the gate the gang has knocked together out of whatever the town had, with its palisade; and the gully behind
// it: what has come down from the rock, the ruts of the water wagon, the hoofs, the wet it spills. Nothing here stops a man or a ball: Wade, GD's boxes do.
//   const wells = makeWells({ skyLit, paint: houses.own });                 once
//   round = wells.build(level, world.group); if (round) scene.add(round.group);     after the world is built (it hangs its leaves on the game's own hinges)
//   round.update(eye); round.dispose();
// Virgil, AD, 2026-12-28.
import * as T from 'three';
import { Mesh, dim, shapeOf, stone, skull, tuft, line, some, pick, lerp, sin, cos, PI, TAU, abs, min, max, floor, hypot, IRON, OLD, PALE, ROPE } from '../ranch/bits.js';
import { words } from '../mission/kit.js';
import { oldBoxes, oldWalls, shadeOf } from './walls.js';
import { shadeOnly } from '../houses/houses.js';

const DARK = '#8f6d52', GREY = '#c4b297', SAGE = '#93b39c', OCHRE = '#dba848', BLUE = '#86a7ae', CREAM = '#e6d2a8', RUST = ['#c9703f', '#b56239', '#d6884f', '#a35a3e', '#c07a54'];
/** A rope wound round a post. */
const wound = (m, x, y, z, r, n = 3) => { for (let i = 0; i < n; i++) m.lathe(x, y + i * 0.09, z, [[r, 0], [r + 0.026, 0.045], [r, 0.09]], 7, 'cloth', { tint: dim(ROPE, 0.86 + 0.18 * some(i, y)) }); };
/** A pole through its places [x, y, z, how thick], cut off at its last end, or at both. */
const pole = (m, P, n, tint, ends = 1) => { for (let i = 0; i < P.length - 1; i++) m.rod(P[i].slice(0, 3), P[i + 1].slice(0, 3), P[i][3], P[i + 1][3], n, 'wood', { tint: dim(tint, 0.96 + 0.08 * some(i, P[0][0])) }); for (const [a, b] of [[P[P.length - 1], P[P.length - 2]], [P[0], P[1]]].slice(0, ends)) { const d = [0, 1, 2].map((i) => a[i] - b[i]), l = hypot(...d); m.rod(a.slice(0, 3), [0, 1, 2].map((i) => a[i] + (d[i] / l) * 0.012), a[3], a[3] * 0.1, n, 'wood', { tint: dim(tint, 1.2) }); } };
/** Boards side by side from x0 to x1, none like the next: their widths, colours, tops and feet. */
function boards(m, x0, x1, y0, tops, tints, z = 0) { let x = x0, i = 0; const n = tints.length, w = (x1 - x0) / n; for (; i < n; i++) { const a = x, b = i === n - 1 ? x1 : x + w * (0.78 + 0.44 * some(i, tops[0] * 7)), h = tops[i % tops.length], g = 0.008; m.box(a + g, y0 + 0.05 * some(i, 3), z - 0.022, b - g, h, z + 0.022 + 0.008 * (i % 2), 'wood', { tint: tints[i], grain: 'y', split: 1.3 }); x = b; if (x > x1 - 0.06) break; } }
/** One leaf seen from the town, its hinges at the left (k 0) or at the right (k 1); W wide. */
function leaf(m, k, W, H) {
  const a = 0.04, b = W - 0.03;
  if (!k) {
    boards(m, a, b, 0.05, [H - 0.1, H - 0.02, H - 0.24, H - 0.06, H - 0.16, H - 0.01, H - 0.3], [GREY, '#a68b72', '#cdb48d', BLUE, GREY, '#b3967a', '#cdb48d']);
    // the door of somebody's house, nailed across it
    m.push(1.2, 1.32, 0.048, 0, 0, 0.055); m.box(-0.46, -1.0, 0, 0.46, 1.0, 0.045, 'wood', { tint: SAGE, grain: 'y' }); for (const [x, y, w, h] of [[-0.21, 0.5, 0.15, 0.36], [0.21, 0.5, 0.15, 0.36], [-0.21, -0.48, 0.15, 0.4], [0.21, -0.48, 0.15, 0.4]]) { m.quad([x - w, y - h, 0.047], [x + w, y - h, 0.047], [x + w, y + h, 0.047], [x - w, y + h, 0.047], 'wood', { tint: dim(SAGE, 0.72) }); m.box(x - w + 0.05, y - h + 0.06, 0.04, x + w - 0.05, y + h - 0.06, 0.058, 'wood', { tint: dim(SAGE, 1.06), faces: 'sewud' }); } m.pop();
    m.push(1.0, 2.62, 0.05, 0, 0, -0.035); m.box(-0.95, -0.09, 0, 1.08, 0.09, 0.05, 'wood', { tint: DARK, grain: 'x' }); m.pop(); m.push(1.05, 0.32, 0.05, 0, 0, 0.03); m.box(-0.98, -0.09, 0, 1.02, 0.09, 0.05, 'wood', { tint: OLD, grain: 'x' }); m.pop();
    // the chain through both leaves, and its lock
    for (let i = 0; i < 5; i++) { const t = i / 4, x = lerp(W - 0.34, W + 0.06, t), y = 1.5 - 0.17 * sin(t * PI); m.box(x - 0.055, y - (i % 2 ? 0.012 : 0.026), 0.1, x + 0.055, y + (i % 2 ? 0.012 : 0.026), 0.122, 'metal', { tint: '#565c60', edge: false }); } m.box(W - 0.2, 1.1, 0.1, W - 0.04, 1.28, 0.15, 'metal', { tint: '#8a6a34' }); m.box(W - 0.17, 1.27, 0.115, W - 0.15, 1.36, 0.135, 'metal', { tint: IRON }); m.box(W - 0.09, 1.27, 0.115, W - 0.07, 1.36, 0.135, 'metal', { tint: IRON });
  } else {
    boards(m, 0.03, W - 0.04, 0.05, [H - 0.02, H - 0.2, H - 0.08, H - 0.34, H - 0.05, H - 0.14, H - 0.02], ['#cdb48d', GREY, '#ad9074', '#cdb48d', GREY, '#a68b72', BLUE]);
    // the side of a stage coach, and a shutter
    m.push(1.12, 1.62, 0.05, 0, 0, -0.05); m.box(-0.86, -0.36, 0, 0.9, 0.36, 0.04, 'wood', { tint: OCHRE, grain: 'x' }); for (const y of [-0.31, 0.27]) m.quad([-0.82, y, 0.042], [0.86, y, 0.042], [0.86, y + 0.035, 0.042], [-0.82, y + 0.035, 0.042], 'plaster', { tint: '#4b5f5a' }); words(m, 'LINE', 0.0, -0.18, 0.36, '#3f4f4c', 0.046, { thick: 0.17 }); m.pop();
    m.push(0.62, 0.62, 0.05, 0, 0, 0.09); m.box(-0.3, -0.44, 0, 0.3, 0.44, 0.03, 'wood', { tint: '#5f7a6c', grain: 'y' }); for (let i = 0; i < 6; i++) m.box(-0.23, -0.36 + i * 0.125, 0.026, 0.23, -0.28 + i * 0.125, 0.045, 'wood', { tint: dim('#7d9a8a', 0.9 + 0.2 * some(i, 4)), faces: 'sud' }); m.pop();
    m.push(1.1, 2.68, 0.05, 0, 0, 0.04); m.box(-1.02, -0.09, 0, 1.0, 0.09, 0.05, 'wood', { tint: OLD, grain: 'x' }); m.pop(); m.push(1.6, 0.42, 0.05, 0, 0, -0.03); m.box(-0.6, -0.08, 0, 0.52, 0.08, 0.05, 'wood', { tint: DARK, grain: 'x' }); m.pop();
  }
  // behind: two rails, a brace, and iron straps round the post side
  const P = (x0, y0, x1, y1, t) => { const l = hypot(x1 - x0, y1 - y0); m.push((x0 + x1) / 2, (y0 + y1) / 2, -0.055, 0, 0, Math.atan2(y1 - y0, x1 - x0)); m.box(-l / 2, -0.08, -0.03, l / 2, 0.08, 0.03, 'wood', { tint: t, grain: 'x' }); m.pop(); };
  P(0.06, 0.52, W - 0.05, 0.5, DARK); P(0.06, 2.5, W - 0.05, 2.54, OLD); if (k) P(0.2, 2.42, W - 0.16, 0.6, PALE); else P(0.16, 0.6, W - 0.2, 2.42, PALE);
  for (const y of [0.52, 2.5]) { const x0 = k ? W - 0.62 : 0.0, x1 = k ? W : 0.62; m.box(x0, y - 0.035, -0.1, x1, y + 0.035, 0.1, 'metal', { tint: IRON }); }
}
/** The frame and the palisade, about the middle of the way. */
function gate(m) {
  const X = 2.4; for (const s of [-1, 1]) { pole(m, [[s * X, -0.2, 0, 0.23], [s * X + 0.03, 2.1, 0.02, 0.21], [s * X, 4.3, 0, 0.185]], 8, s < 0 ? '#b3967a' : '#bd9f80'); wound(m, s * X, 3.62, 0, 0.2, 3); }
  pole(m, [[-2.95, 3.9, 0.06, 0.165], [-0.9, 3.94, 0.03, 0.155], [1.2, 3.9, 0.06, 0.15], [2.98, 3.93, 0.04, 0.14]], 8, '#c4a888', 2);
  [-3.65, -3.25, -2.85, 2.85, 3.25, 3.65].forEach((x, i) => { const h = 3 + ((i * 5) % 4) * 0.14, t = pick([GREY, '#b3967a', '#cdb48d', '#a68b72'], i, 5), l = 0.03 * (some(i, 6) - 0.5); pole(m, [[x, -0.2, 0, 0.185], [x - l, 1.5, 0.02, 0.18], [x + l, h, 0.02, 0.168]], 6, t, 0); m.lathe(x + l, h - 0.01, 0.02, [[0.168, 0], [0.09, 0.2], [0.012, 0.36]], 6, 'wood', { tint: dim(PALE, 1.12), smooth: false }); });
  for (const s of [-1, 1]) for (const [y, z] of [[1.0, 0.2], [2.35, -0.2]]) pole(m, [[s * 2.45, y, z, 0.06], [s * 3.86, y + 0.08, z, 0.05]], 6, DARK);
  // what the gang takes for it
  m.push(0, 0, 0.23, 0, 0, 0.018); m.box(-1.2, 3.84, 0, 1.16, 4.12, 0.04, 'wood', { tint: CREAM, grain: 'x' }); m.box(-1.14, 3.55, 0.004, 1.22, 3.83, 0.044, 'wood', { tint: dim(CREAM, 0.93), grain: 'x' }); words(m, 'TOLL ROAD', 0, 3.67, 0.33, '#33282a', 0.05, { thick: 0.17, wide: 0.52 }); m.pop();
  m.push(-X, 1.95, 0.235, 0, 0, 0.09); m.box(-0.36, -0.2, 0, 0.38, 0.2, 0.03, 'wood', { tint: CREAM, grain: 'x' }); words(m, '1 DOLLAR', 0.0, 0.02, 0.11, '#33282a', 0.034, { thick: 0.18, wide: 0.55 }); words(m, 'A CUP', 0.0, -0.14, 0.11, '#33282a', 0.034, { thick: 0.18, wide: 0.55 }); m.pop();
  skull(m, 0.1, 4.42, 0.12, 0.95);
  for (const [x, z, k] of [[-2.75, 0.42, 1.3], [2.8, 0.45, 1.5]]) tuft(m, x, 0, z, k, x + 9);
}

// ---------------------------------------------------------------- the gully
const ZONE = [-34, -140.5, 34, -61], WAY = [[24, -60], [24.2, -70], [24.4, -80], [21.5, -92], [14, -101.5], [1, -103.2], [-12, -104.4], [-18, -111], [-18.6, -120], [-10.5, -132], [-3, -141], [-0.5, -150]];
/** The way as a smooth line: its places a step apart, each [x, z, and the way it goes]. */
function track(step = 0.8) { const out = [], P = (i) => WAY[max(0, min(WAY.length - 1, i))], at = (i, t, k) => { const [a, b, c, d] = [P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }; for (let i = 0; i < WAY.length - 1; i++) { const n = max(2, Math.round(hypot(P(i + 1)[0] - P(i)[0], P(i + 1)[1] - P(i)[1]) / step)); for (let j = 0; j < n; j++) out.push([at(i, j / n, 0), at(i, j / n, 1)]); } return out.map((p, i) => { const a = out[max(0, i - 1)], b = out[min(out.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [...p, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }); }
/** What has come down from the rock: along the foot of every cliff he can walk up to. */
function rubble(level, near, far) {
  const box = (p) => [p.x - p.size[0] / 2, p.z - p.size[2] / 2, p.x + p.size[0] / 2, p.z + p.size[2] / 2], C = level.view.props.filter((p) => p.kind === 'cliff' && p.size).map(box), R = level.view.props.filter((p) => p.kind === 'rock' && p.size).map(box), inside = (L, x, z, e = 0) => L.some((b) => x > b[0] - e && x < b[2] + e && z > b[1] - e && z < b[3] + e);
  // where he can come, by metres, from the gate on
  const seen = new Set(), key = (i, j) => i * 1000 + j, todo = [[24, -70]]; seen.add(key(24, -70)); while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b; if (x < ZONE[0] || x > ZONE[2] || z < ZONE[1] || z > ZONE[3] || seen.has(key(x, z)) || inside(C, x, z)) continue; seen.add(key(x, z)); todo.push([x, z]); } } const open = (x, z) => [[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => seen.has(key(floor(x) + a, floor(z) + b)));
  let n = 0; for (const [c, list, tints] of [...C.map((b) => [b, C, RUST]), ...R.map((b) => [b, C, ['#a8826c', '#8f6e64', '#b8947a', '#7d6260']])]) { const small = list === C && tints !== RUST; for (const [x0, z0, x1, z1, nx, nz] of [[c[0], c[3], c[2], c[3], 0, 1], [c[2], c[3], c[2], c[1], 1, 0], [c[2], c[1], c[0], c[1], 0, -1], [c[0], c[1], c[0], c[3], -1, 0]]) { const l = hypot(x1 - x0, z1 - z0); for (let u = 0.2; u < l; u += 0.3) { n++; const X = lerp(x0, x1, u / l), Z = lerp(z0, z1, u / l), heap = sin(X * 0.55 + Z * 0.8) + sin(X * 0.23 - Z * 0.37 + 2) + 0.4 * sin(X * 1.7 + Z * 1.3); if (some(n, 1) > (small ? 0.26 : 0.26 + 0.4 * max(0, heap))) continue;
    const big = some(n, 2) ** 2.4, r = small ? 0.06 + 0.13 * big : 0.08 + (0.24 + 0.36 * max(0, min(1, heap))) * big, off = (small ? 0.1 : 0.08) + r * 0.42 + (r < 0.2 ? (0.5 + 0.8 * max(0, min(1, heap))) * some(n, 3) ** 1.6 : 0.1), x = X + nx * off, z = Z + nz * off; if (z < ZONE[1] || z > -62 || abs(x) > 34 || !open(x, z) || inside(C, x, z) || (abs(x - 24) < 3.9 && abs(z + 66) < 1.2)) continue; const m = z > -94 ? near : far; if (r > 0.13) stone(m, x, 0, z, r, n * 0.37, pick(tints, n, 4)); else chip(m, x, z, r, n, pick(tints, n, 4)); } } }
}
/** A small stone: five sides and a top. */
const chip = (m, x, z, r, s, tint) => { const n = 5, h = r * (0.7 + 0.6 * some(s, 5)), t = dim(tint, 0.86 + 0.3 * some(s, 6)), P = (i, k, y) => { const a = (i / n) * TAU + s, q = r * k * (0.8 + 0.4 * some(s, i + 7)); return [x + cos(a) * q, y, z - sin(a) * q]; }; for (let i = 0; i < n; i++) { const e = (i + 1) % n; m.quad(P(i, 1, -0.02), P(e, 1, -0.02), P(e, 0.68, h), P(i, 0.68, h), 'plaster', { tint: dim(t, 0.88), edge: false }); m.tri(P(i, 0.68, h), P(e, 0.68, h), [x, h * 1.12, z], 'plaster', { tint: dim(t, 1.08), edge: false }); } };
/** The camp: a pot over the fire on three sticks, a saddle, plates, wood for the night. Only small things, close to what stands there. */
function camp(m, level) {
  const F = level.view.props.find((p) => p.kind === 'campfire' && p.z > -112 && p.z < -98); if (!F) return; m.push(F.x, F.y ?? 0, F.z);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; m.rod([cos(a) * 0.62, 0, sin(a) * 0.62], [cos(a) * -0.05, 1.42, sin(a) * -0.05], 0.022, 0.018, 5, 'wood', { tint: OLD }); } m.lathe(0, 1.27, 0, [[0.05, 0], [0.065, 0.03], [0.05, 0.06]], 6, 'cloth', { tint: ROPE }); line(m, [0, 1.3, 0], [0, 0.92, 0], 0.008, { n: 1 }); m.lathe(0, 0.6, 0, [[0.07, 0], [0.15, 0.05], [0.165, 0.17], [0.14, 0.24], [0.155, 0.26]], 9, 'metal', { tint: '#3a3d40' });
  for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.13; m.rod([1.1 + 0.06 * (i % 2), 0.05 + floor(i / 3) * 0.09, a], [1.7, 0.05 + floor(i / 3) * 0.09, a + 0.1 * some(i, 2)], 0.048, 0.042, 6, 'wood', { tint: dim(DARK, 0.9 + 0.3 * some(i, 1)), caps: true, capTint: PALE }); }
  for (const [x, z] of [[0.5, 1.15], [0.85, 0.95]]) { m.lathe(x, 0.005, z, [[0.07, 0], [0.115, 0.022]], 9, 'metal', { tint: '#a7adb0' }); m.disc(x, 0.012, z, 0.1, 9, 'metal', { tint: '#8d9396' }); } m.lathe(0.62, 0, 0.78, [[0.045, 0], [0.045, 0.09]], 8, 'metal', { tint: '#a7adb0' }); m.pop();
  // the saddle he sleeps on, thrown down by his bed
  const B = level.view.props.find((p) => p.kind === 'bedroll' && hypot(p.x - F.x, p.z - F.z) < 6); if (B) { m.push(B.x + 0.12, 0, B.z - 1.35, 0.5); const S = (u, v) => { const x = (u - 0.5) * 0.62, w = 0.3 * (1 - 0.25 * abs(u - 0.5)); return [x, 0.1 + 0.24 * cos(v * 1.35) + 0.5 * (u - 0.5) ** 2 + (u < 0.15 ? 0.05 : 0), sin(v * 1.35) * w * 1.15]; }; for (let i = 0; i < 6; i++) for (let j = -3; j < 3; j++) m.quad(S(i / 6, (j + 1) / 3), S((i + 1) / 6, (j + 1) / 3), S((i + 1) / 6, j / 3), S(i / 6, j / 3), 'cloth', { tint: j === -1 || j === 0 ? '#8a5a36' : '#7a4d30' }); m.rod([-0.3, 0.42, 0], [-0.33, 0.54, 0], 0.028, 0.04, 6, 'cloth', { tint: '#5d3a26', caps: true }); m.pop(); }
}
/** The ground's own marks, one clear colour over the sand: ruts, hoofs, the wet. */
function marks(ground) {
  const pos = [], col = [], idx = [], put = (x, z, a) => { pos.push(x, ground(x, z) + 0.014, z); col.push(0.115, 0.075, 0.075, a); return pos.length / 3 - 1; }, L = track(), side = (p, o) => [p[0] - p[3] * o, p[1] + p[2] * o];
  // two wagons' ruts, each four corners wide: clear at both edges, dark in the middle; they fade and come back
  for (const [o, s, a] of [[-0.72, 1, 0.5], [0.72, 1.4, 0.5], [-0.28, 7, 0.26], [1.12, 7.4, 0.26]]) { let last = null; L.forEach((p, i) => { const off = o + 0.13 * sin(i * 0.18 + s) + 0.07 * sin(i * 0.59 + s * 3), k = a * max(0, min(1, 0.62 + 0.5 * sin(i * 0.3 + s * 5) + 0.35 * sin(i * 0.85 + s))) * min(1, i / 6, (L.length - 1 - i) / 14), w = 0.075 + 0.025 * sin(i * 0.7 + s), row = [[-w * 1.5, 0], [-w * 0.6, k], [w * 0.6, k], [w * 1.5, 0]].map(([d, c]) => put(...side(p, off + d), c)); if (last) for (let q = 0; q < 3; q++) idx.push(last[q], last[q + 1], row[q + 1], last[q], row[q + 1], row[q]); last = row; }); }
  const blot = (x, z, r, a, s, long = 1, w = 0, n = 5) => { const c = put(x, z, a), A = [], B = []; for (let i = 0; i < n; i++) { const t = (i / n) * TAU, q = r * (0.75 + 0.5 * some(s, i)), dx = cos(t) * q * long, dz = sin(t) * q, X = dx * cos(w) + dz * sin(w), Z = -dx * sin(w) + dz * cos(w); A.push(put(x + X * 0.72, z + Z * 0.72, a * 0.9)); B.push(put(x + X, z + Z, 0)); } for (let i = 0; i < n; i++) { const e = (i + 1) % n; idx.push(c, A[e], A[i], A[i], A[e], B[e], A[i], B[e], B[i]); } };
  // the mules' hoofs between the ruts, two and two, and one horse on its own beside them
  for (let j = 8; j < (L.length - 4) * 1.6; j++) { const i = j, p = L[floor(j / 1.6)], w = Math.atan2(-p[3], p[2]); if (some(i, 1) < 0.82) { const [x, z] = side(p, (i % 2 ? 0.17 : -0.17) + 0.12 * (some(i, 2) - 0.5)); blot(x, z, 0.062, 0.42, i, 1.25, w); } if (some(i, 5) < 0.5) { const [x, z] = side(p, 1.75 + 0.35 * sin(i * 0.09) + (i % 2 ? 0.12 : -0.12)); blot(x, z, 0.06, 0.34, i + 500, 1.25, w); } }
  // wet from the casks, more of it the nearer to the wells
  for (let i = 10; i < L.length; i++) if (some(i, 8) < 0.2 + 0.24 * (i / L.length)) { const [x, z] = side(L[i], 0.9 * (some(i, 9) - 0.5)); blot(x, z, 0.1 + 0.3 * some(i, 10) ** 2, 0.36, i + 900, 1.5, some(i, 11) * 3, 9); }
  const G = new T.BufferGeometry(), n = pos.length / 3, up = new Float32Array(n * 3); for (let i = 0; i < n; i++) up[i * 3 + 1] = 1; G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(up, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 4)); G.setAttribute('skyVis', new T.BufferAttribute(new Float32Array(n).fill(1), 1)); G.setIndex(idx); G.computeBoundingSphere(); return G;
}
export const TRIANGLES = {};
export function makeWells({ skyLit, paint }) {
  let sand = null;
  return { build(level, world) {
    const d = level.doors.find((q) => q.id === 'north-gate'); if (!d) return null; const group = new T.Group(), own = [], hung = []; group.name = 'wells';
    const add = (g, name, into = group, material = paint) => { const o = new T.Mesh(g, material); o.name = `wells:${name}`; o.castShadow = material === paint; o.receiveShadow = true; own.push(g); into.add(o); TRIANGLES[name] = g.index.count / 3; return o; };
    const g = new Mesh(); g.push(d.cx, d.y0, d.cz); gate(g); g.pop(); add(shapeOf(T, g), 'gate');
    // my leaves on the game's hinges, in the place of its own
    const W = d.width / 2; world.traverse((o) => { if (o.name === `door:${d.id}`) hung.push(o); }); hung.forEach((o, k) => { for (const c of o.children) c.visible = false; const m = new Mesh(); if (k) m.push(W, 0, 0, PI); leaf(m, k, W, d.height); if (k) m.pop(); add(shapeOf(T, m), `leaf${k}`, o); });
    const near = new Mesh(), far = new Mesh(); rubble(level, near, far); camp(far, level); const a = add(shapeOf(T, near), 'gully'), b = add(shapeOf(T, far), 'camp');
    const old = [], skin = []; /* skin: a ball's mark lies on these, not on the box behind (the game's struck.js) */ for (const [k, L] of Object.entries(oldBoxes(level))) if (L.length) { const o = add(shapeOf(T, oldWalls(new Mesh(), L, k === 'graves')), `wall-${k}`); o.castShadow = false; const h = shadeOnly(add(shapeOf(T, shadeOf(new Mesh(), L)), `shade-${k}`)); h.receiveShadow = false; old.push(o, h); skin.push({ mesh: o }); }
    sand ??= skyLit(new T.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); const c = add(marks(() => 0), 'marks', group, sand);
    // the rock hides all of the gully from the town
    return { group, skin, update(eye) { const on = eye.z < -50 || eye.y > 8; a.visible = b.visible = c.visible = on; for (const o of old) o.visible = on; }, dispose() { for (const q of own) q.dispose(); group.clear(); } };
  } };
}
