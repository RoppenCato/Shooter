// The freight office of Bitter Wells, where Josiah Crane waits: what its hall has that no other room has. Heavy timbers from wall to wall, a hoist
// with a crate in its slings, the shelf of parcels, the bays with their numbers, his corner with the map of all he carries.
// In its own metres: the front looks to +z (in the town: south), the floor is the ground.                                       Virgil, AD, 2026-12-27.
import { dim } from '../houses/mesh.js';
import { wheel, coil, line, some, pick, lerp, sin, cos, PI, TAU, abs, min, max, IRON, ROPE } from '../ranch/bits.js';
import { beam } from '../ranch/barn.js';
import { cut } from '../houses/layers.js';

export const H = 4.6, SHELF = [10.15, -6, 10.65, -2], LOAD = [-6.6, 2.35, -1.6, 0.62]; // the crate in the slings: x, its foot, z, half its width
export const HIGH = { w: [-3.4, 3.4], s: [-3.5, 3.5] };
export const LAMPS = [[2.6, 2.75, -3.7, 1.5], [-6.6, 3.1, 3.4, 1.0], [6.6, 3.1, 3.2, 1.0], [-6.8, 3.1, -4.4, 0.8], [0, 3.3, 3.6, 0.8]];
const T = '#8a6a4a', D = '#6f5239', OAK = '#b08a5c', BRASS = '#d0a552', BENTS = [-9.4, -4.7, 0, 4.7, 9.4], w = (tint, o = {}) => ({ tint, ...o });

function timbers(m) {
  for (const x of BENTS) {
    const door = x === 0; for (const s of [-1, 1]) { if (!(door && s > 0)) m.box(x - 0.13, 0, s > 0 ? 6.6 : -6.78, x + 0.13, 3.75, s > 0 ? 6.78 : -6.6, 'wood', w(T, { split: 0.9 })); else m.box(x - 0.13, 2.45, 6.6, x + 0.13, 3.75, 6.78, 'wood', w(T)); beam(m, [x, 2.75, s * 6.66], [x, 3.8, s * 5.45], 0.15, 0.17, dim(T, 0.92)); }
    m.box(x - 0.15, 3.74, -6.78, x + 0.15, 4.08, 6.78, 'wood', w(T, { split: 0.9 })); for (const z of [-2.3, 2.3]) m.box(x - 0.08, 4.08, z - 0.08, x + 0.08, 4.36, z + 0.08, 'wood', w(D)); for (const z of [-4.2, 0, 4.2]) for (const q of [-1, 1]) m.box(x + q * 0.152 - 0.004, 3.87, z - 0.03, x + q * 0.152 + 0.004, 3.93, z + 0.03, 'metal', w(IRON, { edge: false }));
  }
  for (const z of [-2.3, 2.3]) m.box(-10.78, 4.34, z - 0.1, 10.78, 4.6, z + 0.1, 'wood', w(dim(T, 0.9), { split: 0.9 })); for (let i = 0; i < 19; i++) { const x = -10.2 + i * 1.133; m.box(x - 0.045, 4.42, -6.78, x + 0.045, 4.6, 6.78, 'wood', w(D, { split: 1.2, faces: 'ewd' })); }
  // the bays along the back wall have numbers, painted once and rubbed since
  const n = [1, 2, 3, 4]; n.forEach((k, i) => { const x = (BENTS[i] + BENTS[i + 1]) / 2, y = 3.42; if (i === 2) return; m.push(x, y, -6.775); const W = [[0], [-0.1, 0.1], [-0.2, 0, 0.2], [-0.24]][i], bar = (p, r = 0) => { m.push(p, 0, 0, 0, 0, r); m.quad([-0.035, -0.24, 0], [0.035, -0.24, 0], [0.035, 0.24, 0], [-0.035, 0.24, 0], 'plaster', { tint: '#4f6a6c' }); m.pop(); }; W.forEach((p) => bar(p)); if (i === 3) { bar(0.0, 0.32); bar(0.17, -0.32); } for (const q of [-1, 1]) m.quad([-0.38, q * 0.31 - 0.018, 0], [0.38, q * 0.31 - 0.018, 0], [0.38, q * 0.31 + 0.018, 0], [-0.38, q * 0.31 + 0.018, 0], 'plaster', { tint: '#4f6a6c' }); m.pop(); });
}

/** A crate with a frame of boards, its middle at (0, 0), its foot at 0. */
function crate(m, h, tint) { for (let i = 0; i < 4; i++) m.box(-h, (i * h) / 2 + 0.006, -h, h, ((i + 1) * h) / 2 - 0.006, h, 'wood', w(dim(tint, 0.9 + 0.16 * some(i, 7)), { grain: 'x', split: 1.2 })); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * h - 0.05, -0.012, b * h - 0.05, a * h + 0.05, 2 * h + 0.012, b * h + 0.05, 'wood', w(D)); for (const y of [0, 2 * h - 0.1]) for (const s of [-1, 1]) { m.box(-h, y, s * h - 0.03, h, y + 0.1, s * h + 0.03, 'wood', w(D)); m.box(s * h - 0.03, y, -h, s * h + 0.03, y + 0.1, h, 'wood', w(D)); } }

function hoist(m) {
  const [x, y, z, h] = LOAD, top = 4.34; m.box(x - 0.09, 4.12, -6.78, x + 0.09, 4.34, 6.78, 'metal', w('#4a4f52', { split: 1.2 })); m.box(x - 0.15, 4.1, -6.78, x + 0.15, 4.125, 6.78, 'metal', w('#5a6063', { split: 1.2 }));
  m.box(x - 0.16, 3.86, z - 0.2, x + 0.16, 4.1, z + 0.2, 'metal', w(IRON)); for (const s of [-1, 1]) for (const q of [-1, 1]) { m.push(x + s * 0.2, 4.17, z + q * 0.13, PI / 2, PI / 2); m.lathe(0, -0.02, 0, [[0, 0], [0.07, 0], [0.07, 0.04], [0, 0.04]], 9, 'metal', { tint: '#5a6063' }); m.pop(); }
  for (let i = 0; i < 4; i++) m.rod([x, 3.86 - i * 0.075, z], [x, 3.8 - i * 0.075, z], 0.02 + 0.012 * (i % 2), 0.02 + 0.012 * (i % 2), 5, 'metal', { tint: '#6b7276' }); const hook = [x, y + 2 * h + 0.32, z]; for (let i = 0; i < 7; i++) { const f = (k) => { const a = (k / 7) * PI * 1.5; return [x + 0.075 * sin(a), hook[1] + 0.1 - 0.075 + 0.075 * cos(a), z]; }; m.rod(f(i), f(i + 1), 0.019, 0.016, 5, 'metal', { tint: IRON }); }
  m.push(x, y, z, 0.32); crate(m, h, '#a98555'); m.pop(); const c = cos(0.32), s = sin(0.32), P = (a, yy, b) => [x + a * c + b * s, yy, z - a * s + b * c]; for (const a of [-1, 1]) for (const b of [-1, 1]) { const f = P(a * h * 0.96, y + 2 * h, b * h * 0.55), g = P(a * (h + 0.055), y - 0.02, b * h * 0.55); m.rod(f, [hook[0], hook[1], hook[2]], 0.017, 0.017, 5, 'cloth', { tint: ROPE }); m.rod(P(a * (h + 0.055), y + 2 * h + 0.01, b * h * 0.55), g, 0.017, 0.017, 5, 'cloth', { tint: ROPE }); m.rod(g, P(0, y - 0.03, b * h * 0.55), 0.017, 0.017, 5, 'cloth', { tint: ROPE }); }
  // the hand chain that runs it, down to where a man can reach
  for (const q of [-0.07, 0.07]) line(m, [x + 0.24, 4.0, z + q], [x + 0.72, 1.3, z + 0.3 + q], 0.009, { sag: -0.1, tint: '#6b7276', n: 7 }); m.rod([x + 0.72, 1.3, z + 0.23], [x + 0.72, 1.3, z + 0.37], 0.009, 0.009, 4, 'metal', { tint: '#6b7276' });
}

function parcels(m) {
  const [x0, z0, x1, z1] = SHELF; for (const y of [0.08, 0.56, 1.04, 1.52, 2.0]) m.box(x0, y, z0 + 0.06, x1 - 0.055, y + 0.04, z1 - 0.06, 'wood', w(OAK, { faces: 'wud', split: 1 })); m.box(x1 - 0.055, 0, z0, x1, 2.2, z1, 'wood', w(D, { faces: 'w', split: 0.8 })); for (const z of [z0, z1 - 0.06]) m.box(x0, 0, z, x1, 2.2, z + 0.06, 'wood', w(T, { split: 0.8 })); m.box(x0 + 0.02, 0.12, -4.03, x1, 2.0, -3.97, 'wood', w(T, { faces: 'nsw' }));
  // brown paper and string, tins, a hat box, strongboxes low down
  for (const [r, y] of [0.12, 0.6, 1.08, 1.56, 2.04].entries()) { let z = z0 + 0.12, i = 0; while (z < z1 - 0.35) { const k = some(i, r * 5 + 2), l = 0.2 + 0.3 * some(i, r * 5 + 3), h = min(0.4, 0.13 + 0.24 * some(i, r * 5 + 4)), d = 0.2 + 0.12 * some(i, r * 5 + 6), zz = z + l; if (zz > z1 - 0.1) break; const mid = (z + zz) / 2; if (abs(mid + 4) < l / 2 + 0.06) { z = zz + 0.05; i++; continue; }
      if (r < 2 && k < 0.5) { m.box(x0 + 0.05, y, z, x0 + 0.05 + d + 0.08, y + h, zz, 'metal', w('#56605f')); m.box(x0 + 0.04, y + h * 0.45, mid - 0.04, x0 + 0.05, y + h * 0.45 + 0.07, mid + 0.04, 'metal', w(BRASS)); }
      else if (k < 0.78) { m.push(x0 + 0.06 + d / 2, y, mid, 0.12 * (some(i, 8) - 0.5)); m.box(-d / 2, 0, -l / 2, d / 2, h, l / 2, 'plaster', w(pick(['#b99868', '#c9ab7a', '#a88a5e', '#d8c79c'], i, r + 9))); m.box(-d / 2 - 0.004, -0.0, -0.01, d / 2 + 0.004, h + 0.004, 0.01, 'cloth', w('#efe6d0', { edge: false })); m.box(-d / 2 - 0.004, h * 0.5 - 0.008, -l / 2 - 0.004, d / 2 + 0.004, h * 0.5 + 0.008, l / 2 + 0.004, 'cloth', w('#efe6d0', { edge: false })); m.pop(); }
      else for (let q = 0; q < 2; q++) m.lathe(x0 + 0.17, y, lerp(z, zz, 0.27 + q * 0.46), [[l * 0.21, 0], [l * 0.21, h * 0.8]], 9, 'metal', { tint: pick(['#7f9474', '#6c909c', '#c7a45c'], i, q + r) }); z = zz + 0.03 + 0.14 * some(i, r + 12); i++; } }
}

function corner(m) {
  // the map of all he carries, on boards, with pins and a thread along the road; the lists beside it
  const map = cut('map'), z = -6.77; m.mark('paper', () => { m.box(1.16, 1.42, z, 4.0, 3.26, z + 0.04, 'wood', w(D)); m.card(2.58, 2.34, z + 0.044, 2.62, 1.64, map.L, map.sub); }); for (const [a, b] of [[1.62, 2.62], [2.06, 2.5], [2.62, 2.66], [3.02, 2.24], [3.56, 2.4]]) m.lathe(a, b, z + 0.075, [[0, 0], [0.022, 0.02], [0, 0.04]], 6, 'plaster', { tint: '#e9c46a' });
  for (const [n, a, b, q, h] of [['timetable', 5.65, 2.3, 1.15, 1.02], ['notices', 7.0, 2.25, 1.0, 0.9]]) { const c = cut(n); m.mark('paper', () => { m.box(a - q / 2 - 0.05, b - h / 2 - 0.05, z, a + q / 2 + 0.05, b + h / 2 + 0.05, z + 0.03, 'wood', w(T)); m.card(a, b, z + 0.034, q, h, c.L, c.sub); }); }
  // the pigeonholes, a letter here and there
  const [x0, x1, y0, y1] = [7.95, 9.2, 1.35, 2.25]; m.box(x0, y0, z, x1, y1, z + 0.02, 'wood', w(D, { faces: 's' })); for (let i = 0; i <= 5; i++) { const x = lerp(x0, x1, i / 5); m.box(x - 0.014, y0, z, x + 0.014, y1, z + 0.24, 'wood', w(OAK, { faces: 'ews' })); } for (let i = 0; i <= 4; i++) { const y = lerp(y0, y1, i / 4); m.box(x0 - 0.014, y - 0.014, z, x1 + 0.014, y + 0.014, z + 0.25, 'wood', w(OAK, { faces: 'uds' + (i % 4 ? '' : 'ew') })); }
  for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) if (some(a, b + 20) < 0.62) { const x = lerp(x0, x1, (a + 0.2) / 5), y = lerp(y0, y1, b / 4) + 0.016, n = 1 + Math.floor(3 * some(a, b)); for (let k = 0; k < n; k++) m.box(x, y + k * 0.022, z + 0.03, x + 0.14, y + k * 0.022 + 0.018, z + 0.2 + 0.03 * some(a, k), 'plaster', w(pick(['#efe6cc', '#dccfa8', '#cfdadb'], a, b + k), { edge: false })); }
  // on the safe: what he has counted
  for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { const h = 0.03 + 0.07 * some(i, k); m.lathe(1.52 + i * 0.085, 1.23, -6.42 + k * 0.1 + 0.02 * some(i, 9), [[0.028, 0], [0.028, h], [0, h]], 8, 'metal', { tint: '#e0b04a' }); } m.box(1.94, 1.23, -6.6, 2.1, 1.35, -6.3, 'plaster', w('#c9ab7a'));
}

function walls(m) {
  // west and north: what a freight yard hangs up. Wheels, ropes, straps, a hook or two
  const W = (z, y, fn) => { m.push(-10.77, y, z, PI / 2); fn(); m.pop(); }, N = (x, y, fn) => { m.push(x, y, -6.77); fn(); m.pop(); };
  for (const [z, y, r, t] of [[-5.75, 1.6, 0.55, '#8a6547'], [-2.4, 1.75, 0.66, '#7a5b41']]) W(z, y, () => { m.push(0, 0, 0.06, 0, 0, z); wheel(m, r, { tint: t }); m.pop(); }); W(2.1, 0, () => { m.box(-0.75, 2.0, 0, 0.75, 2.1, 0.05, 'wood', w(D)); for (const x of [-0.55, -0.1, 0.4]) { m.rod([x, 2.05, 0.04], [x, 2.08, 0.16], 0.016, 0.014, 5, 'wood', { tint: OAK }); coil(m, x, 2.08, 0.05, 0.2 + 0.05 * some(x, 1)); } });
  for (const x of [-10.1, -7.9]) N(x, 0, () => { m.box(-0.6, 2.05, 0, 0.6, 2.14, 0.05, 'wood', w(D)); for (let i = 0; i < 4; i++) { const a = -0.45 + i * 0.3, l = 0.7 + 0.5 * some(i, x); m.box(a - 0.02, 2.06, 0.04, a + 0.02, 2.1, 0.12, 'metal', w(IRON)); if (i % 2) { m.quad([a - 0.03, 2.08 - l, 0.07], [a + 0.03, 2.08 - l, 0.07], [a + 0.03, 2.08, 0.09], [a - 0.03, 2.08, 0.09], 'plaster', { tint: '#6b4a38' }); m.box(a - 0.045, 2.0 - l, 0.06, a + 0.045, 2.08 - l, 0.08, 'metal', w(BRASS)); } else { line(m, [a, 2.08, 0.08], [a, 2.08 - l, 0.07], 0.012, { tint: '#6b7276' }); m.rod([a, 2.08 - l, 0.07], [a + 0.05, 2.0 - l, 0.1], 0.014, 0.01, 5, 'metal', { tint: IRON }); } } });
  // tarpaulins folded over a beam, a long ladder on the east wall
  m.push(10.76, 0, 3.6, -PI / 2); for (const y of [2.55, 2.95]) m.rod([-1.9, y, 0.07], [1.9, y, 0.07], 0.035, 0.032, 6, 'wood', { tint: '#b3956c', caps: true }); for (let k = 0; k < 11; k++) m.rod([-1.75 + k * 0.35, 2.55, 0.07], [-1.75 + k * 0.35, 2.95, 0.07], 0.02, 0.02, 5, 'wood', { tint: '#c4a67a' }); for (const x of [-1.2, 1.2]) m.box(x, 2.47, 0, x + 0.05, 2.52, 0.14, 'metal', w(IRON)); m.pop();
  for (const [x, z, l, t, d] of [[-9.4, 1.6, 1.7, '#d3bf8c', 0.62], [4.7, 0.6, 2.1, '#b98f58', 0.7]]) { const n = 8, off = (i) => 0.17 + 0.035 * (i % 2 ? 0 : 1), low = (i, s) => 4.09 - d - 0.05 * sin((i / n) * PI) - (s > 0 ? 0.12 : 0); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = z - l / 2 + (l * i) / n, b = a + l / n; m.sheet([x + s * off(i), low(i, s), a], [x + s * off(i + 1), low(i + 1, s), b], [x + s * 0.16, 4.1, b], [x + s * 0.16, 4.1, a], 'cloth', { tint: dim(t, i % 2 ? 0.94 : 1.02) }); } m.box(x - 0.165, 4.085, z - l / 2, x + 0.165, 4.1, z + l / 2, 'cloth', w(t, { edge: false })); }
}

export function drawFreight(c) { const m = c.f0; timbers(m); hoist(m); parcels(m); corner(m); walls(m); }
