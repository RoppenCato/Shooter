// What stands and floats round Amber Lake, outside the ground he walks: painted houses out on their piles with walks between them, a boathouse, boats
// at their moorings, and the great wheel that turns in the race. One turn of the wheel in eight seconds (Hank, SD's sound).      Virgil, AD, 2026-12-27.
import { Mesh, still } from '../queen/build.js';
import { roof, gableWall, each, glow, dim, pick, boat, lantern, IRON } from './parts.js';
import { waterWheel } from './works.js';
import { PI, TAU, sin, cos, abs, hypot, some, lerp } from './bits.js';

const COATS = ['#5fa39c', '#d9a648', '#7f9cc4', '#e6d3ac', '#8fa86a', '#c98f5a', '#a99bc4', '#4f8a94'], TR = '#efe3c6', PILE = '#6c5a4c', ROOFS = ['#b9aebc', '#c4b2a8', '#a4b0b8'];
/** [x, z, turn, wide, deep, storeys]: three small groups, each on its own piece of open water; the turn shows the lit front to the lake. */
const HOMES = [
  [-41, -84, 0.25, 7.2, 5.8, 2], [-30, -90, 0.1, 6.2, 5.4, 1], [-19, -85, -0.15, 7.4, 6, 2], [-8, -92, 0, 6.4, 5.6, 2], [-29, -102, 0.2, 8.6, 6.4, 2],
  [62, 118, PI + 0.2, 7, 5.8, 2], [74, 124, PI + 0.05, 6.4, 5.4, 1], [86, 119, PI - 0.2, 7.6, 6, 2], [97, 127, PI - 0.3, 6.2, 5.4, 2],
  [129, 42, -PI / 2 + 0.2, 7, 5.8, 1], [134, 54, -PI / 2, 7.4, 6, 2], [130, 67, -PI / 2 - 0.2, 6.2, 5.4, 2],
], WALKS = [[0, 1], [1, 2], [2, 3], [1, 4], [5, 6], [6, 7], [7, 8], [9, 10], [10, 11]];
/** Boats: [x, z, turn, long, tint, a mast?]. All of them lie where nobody swims. */
export const BOATS = [[-36, -76, 0.8, 4.4, '#d9a648', 0], [-13, -78, 2.4, 6.6, '#4f8a94', 1], [8, -84, 1.2, 7.4, '#e6d3ac', 1], [30, -98, 2.9, 5.0, '#c98f5a', 0], [69, 110, 0.4, 4.6, '#7f9cc4', 0], [92, 111, 2.1, 6.8, '#d9a648', 1], [54, 134, 1.0, 7.2, '#5fa39c', 1], [121, 50, 1.4, 4.6, '#e6d3ac', 0], [118, 12, 0.5, 7.0, '#a99bc4', 1], [123, 62, 2.6, 6.4, '#8fa86a', 1]];

/** One house seen from sixty metres and more: its piles, its gallery, warm windows, a steep roof. */
function home(m, lamps, smoke, [x, z, turn, w, d, st], i, Y) {
  const F = 1.35, h = 2.6, top = F + h * st, P = pick(COATS, i, 12), B = 1.25, side = i % 2 === 0, warm = (a, b, ww, hh, on) => { m.box(a - ww / 2 - 0.12, b - 0.12, 0, a + ww / 2 + 0.12, b + hh + 0.14, 0.06, 'wood', { tint: TR, faces: 'sewud' }); glow(m, on ? 150 : 0, () => m.quad([a - ww / 2, b, 0.07], [a + ww / 2, b, 0.07], [a + ww / 2, b + hh, 0.07], [a - ww / 2, b + hh, 0.07], 'plaster', on ? { tints: ['#ffb861', '#ffb861', '#f09a48', '#f09a48'] } : { tint: '#46606c' })); m.box(a - 0.03, b, 0.07, a + 0.03, b + hh, 0.085, 'wood', { tint: TR, faces: 's' }); m.box(a - ww / 2, b + hh * 0.52, 0.07, a + ww / 2, b + hh * 0.52 + 0.06, 0.085, 'wood', { tint: TR, faces: 's' }); };
  m.push(x, Y, z, turn); const px = w / 2 + B - 0.2, pz = d / 2 + B - 0.2;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const u = lerp(-px, px, a / 3), v = lerp(-pz, pz, b / 2); m.rod([u * 1.04, -4, v * 1.04], [u, F - 0.2, v], 0.16, 0.14, 5, 'wood', { tint: dim(PILE, 0.85 + 0.3 * some(a + i, b)) }); }
  m.box(-px - 0.3, F - 0.28, -pz - 0.3, px + 0.3, F, pz + 0.3, 'plank', { tint: '#a88f72', grain: 'z', faces: 'nsewu' });
  for (const [n, a, b] of [['s', px, pz], ['n', px, -pz], ['e', pz, px], ['w', pz, -px]]) { const along = n === 's' || n === 'n', N = 5; for (let k = 0; k <= N; k++) { const u = lerp(-a, a, k / N), q = along ? [u, b] : [b, u]; m.box(q[0] - 0.05, F, q[1] - 0.05, q[0] + 0.05, F + 1.0, q[1] + 0.05, 'wood', { tint: TR, faces: 'nsew' }); } for (const y of [0.5, 0.95]) along ? m.box(-a, F + y, b - 0.035, a, F + y + 0.07, b + 0.035, 'wood', { tint: TR, faces: 'nsu' }) : m.box(b - 0.035, F + y, -a, b + 0.035, F + y + 0.07, a, 'wood', { tint: TR, faces: 'ewu' }); }
  each(m, w, d, (n, q) => { m.quad([-q, F, 0], [q, F, 0], [q, top, 0], [-q, top, 0], 'siding', { tint: P }); for (const s of [-1, 1]) m.box(s * q - 0.1, F, -0.02, s * q + 0.1, top, 0.05, 'wood', { tint: TR, faces: 'sew' }); for (let f = 0; f < st; f++) { const N = q > 3 ? 3 : 2; for (let k = 0; k < N; k++) { const u = -q + (2 * q * (k + 0.5)) / N; if (n === 's' && f === 0 && k === (N === 3 ? 1 : 0)) { m.box(u - 0.62, F, 0, u + 0.62, F + 2.2, 0.05, 'wood', { tint: TR, faces: 'sewu' }); m.box(u - 0.5, F, 0.05, u + 0.5, F + 2.08, 0.07, 'boards', { tint: dim(P, 0.55), faces: 's' }); } else warm(u, F + 0.8 + f * h, 1.0, 1.25, some(i * 5 + k, f + (n === 's' ? 3 : 8)) > (n === 's' ? 0.12 : 0.4)); } } });
  const [rw, rd] = side ? [d, w] : [w, d], rh = rd * 0.56; m.push(0, 0, 0, side ? PI / 2 : 0); for (const s of [1, -1]) { m.push((s * rw) / 2, 0, 0, (s * PI) / 2); gableWall(m, rd, top - 0.02, rh, 'shingle', dim(P, 0.95)); warm(0, top + rh * 0.12, 0.9, rh * 0.32, true); m.pop(); } roof(m, rw, rd, top, rh, { over: 0.7, end: 0.55, tint: pick(ROOFS, i, 7), trim: TR, sag: 0.1, lift: 0.16, nx: 3, ny: 2, board: 0.26 }); m.pop();
  { const s = some(i, 21) > 0.5 ? 1 : -1; m.rod([s * w * 0.28, top, -d * 0.14], [s * w * 0.28, top + rh + 1.0, -d * 0.14], 0.16, 0.15, 6, 'tin', { tint: '#6d747c' }); smoke.push([...m.at([s * w * 0.28, top + rh + 1.1, -d * 0.14]), 0.55]); }
  for (const s of [-1, 1]) { m.rod([s * px, F + 0.9, pz], [s * px, F + 2.3, pz], 0.05, 0.05, 4, 'wood', { tint: TR }); lantern(m, s * px, F + 1.95, pz + 0.16, 1.2, { n: 5, power: 215 }); lamps.push([...m.at([s * px * 0.9, F + 1.7, pz - 0.2]), 0.9, 4.5]); }
  m.pop();
}
/** A walk on piles from one house to the next. */
function walk(m, A, B, Y) { const L = hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(L / 2.6); m.push(A[0], Y, A[1], Math.atan2(-(B[1] - A[1]), B[0] - A[0])); m.box(0, 1.05, -0.65, L, 1.22, 0.65, 'plank', { tint: '#9c856a', grain: 'z', faces: 'nsu' }); for (let i = 1; i < n; i++) for (const s of [-1, 1]) m.rod([(i * L) / n, -4, s * 0.72], [(i * L) / n, i % 2 ? 1.05 : 2.0, s * 0.6], 0.1, 0.09, 4, 'wood', { tint: dim(PILE, 0.85 + 0.3 * some(i, s)) }); m.pop(); }
/** A boat with a mast laid ready: the sail rolled on its boom, a lamp at the head. */
function sailor(m, L, tint) { boat(m, 0, 0, 0, 0, { long: L, wide: L * 0.17, tint, band: TR }); const H = L * 1.02; m.rod([0, 0.1, -L * 0.1], [0, H, -L * 0.14], 0.07, 0.035, 6, 'wood', { tint: '#c9a070' }); m.rod([0, 1.0, -L * 0.1], [0, 1.25, L * 0.42], 0.045, 0.035, 5, 'wood', { tint: '#c9a070' }); m.rod([0, 1.14, -L * 0.05], [0, 1.36, L * 0.4], 0.13, 0.09, 6, 'cloth', { tint: '#e8dcc2' }); for (const [x, y, z] of [[0, 0.55, -L * 0.5], [0.16 * L, 0.5, L * 0.05], [-0.16 * L, 0.5, L * 0.05], [0, 1.24, L * 0.42]]) m.rod([0, H * 0.96, -L * 0.137], [x, y, z], 0.012, 0.012, 3, 'metal', { tint: IRON }); lantern(m, 0, 1.75, -L * 0.1 + 0.2, 1.1, { n: 5, power: 215 }); }

export const shapeOf = (T, m, lamps = []) => { const k = m.pack(still(m, [], lamps)), G = new T.BufferGeometry(), a = (n, arr, c, norm) => G.setAttribute(n, new T.BufferAttribute(arr, c, norm)); a('position', k.position, 3); a('normal', k.normal, 4, true); a('uv', k.uv, 2); a('paint', k.paint, 4); a('edge', k.edge, 4); a('still', k.light, 4); G.setIndex(new T.BufferAttribute(k.index, 1)); G.computeBoundingSphere(); G.computeBoundingBox(); return G; };
/**
 * y: the water; wheel: { at, r, wide, turn } of the level. Gives { group, smoke: [[x, y, z, size]], own, update(t) }.
 * `lamps` near the wheel throw their light on it: [[x, y, z, power, reach]] in the wheel's own place.
 */
export function round(T, paint, { y: Y, wheel, lamps = [] }) {
  const group = new T.Group(), own = [], smoke = [], put = (name, m, L, shade = false) => { const G = shapeOf(T, m, L), o = new T.Mesh(G, paint); own.push(G); o.name = `lake:${name}`; o.receiveShadow = true; o.castShadow = shade; return o; }; group.name = 'lake:round';
  for (const [name, a, b] of [['north', 0, 5], ['south', 5, 9], ['east', 9, 12]]) { const m = new Mesh(), L = []; for (let i = a; i < b; i++) home(m, L, smoke, HOMES[i], i, Y); for (const [p, q] of WALKS) if (p >= a && p < b) walk(m, HOMES[p], HOMES[q], Y); group.add(put(name, m, L)); }
  const boats = BOATS.map(([x, z, turn, L, tint, mast], i) => { const m = new Mesh(); if (mast) sailor(m, L, tint); else boat(m, 0, 0, 0, 0, { long: L, wide: L * 0.17, tint, band: TR, oars: true }); const o = put(`boat${i}`, m, mast ? [[0, 1.7, -L * 0.1 + 0.2, 0.9, 3.5]] : []); o.position.set(x, Y, z); o.rotation.order = 'YXZ'; o.rotation.y = turn; group.add(o); return o; });
  let spin = null; if (wheel) { const m = new Mesh(); waterWheel(m, wheel.r, wheel.wide); spin = put('wheel', m, lamps, true); const hold = new T.Group(); hold.position.set(...wheel.at); if (wheel.axis !== 'x') hold.rotation.y = -PI / 2; hold.add(spin); group.add(hold); }
  return { group, smoke, own, spin, update(t) { if (spin) spin.rotation.x = (t * (wheel.turn ?? TAU / 8)) % TAU; boats.forEach((o, i) => { o.rotation.z = 0.035 * sin(t * 0.9 + i * 1.7); o.rotation.x = 0.018 * sin(t * 0.7 + i * 2.3); o.position.y = Y + 0.04 * sin(t * 0.8 + i * 1.1); }); } };
}
