// The guest book of the grand hotel: a great open book on its rest, a pen in the ink, a lamp that hangs over it. The one lit thing on a long dark desk, so it is seen from the door.
// The frame: y 0 is the desk's top, +z looks to the one who reads, x runs along the lines.                                  Virgil, AD, 2026-12-28.
import { dim, sin, PI } from '../ranch/bits.js';
const LEATHER = '#4f6a5a', PAGE = '#f1e4c2', PAGE2 = '#d8c79b', INK = '#4a3a30', BRASS = '#d3a44c', WOOD = '#6a452e';
/** Where the flame of its lamp hangs, in the book's frame. */
export const BULB = [-0.02, 0.5, -0.1];
export function book(m) {
  // the rest, sloping to the reader, with a lip that holds the book
  for (const s of [-1, 1]) m.sheet([s * 0.36, 0, 0.24], [s * 0.36, 0, -0.24], [s * 0.36, 0.2, -0.24], [s * 0.36, 0.025, 0.24], 'wood', { tint: dim(WOOD, 0.8) }); m.sheet([-0.36, 0, -0.24], [0.36, 0, -0.24], [0.36, 0.2, -0.24], [-0.36, 0.2, -0.24], 'wood', { tint: dim(WOOD, 0.7) });
  m.push(0, 0.03, 0.235, 0, 0.352); m.box(-0.4, -0.012, -0.5, 0.4, 0.006, 0.02, 'wood', { tint: WOOD, faces: 'nsewu' }); m.box(-0.38, 0.006, -0.008, 0.38, 0.03, 0.018, 'wood', { tint: dim(WOOD, 1.25), faces: 'nsewu' });
  // the covers, the leaves in their two bent halves
  m.box(-0.345, 0.006, -0.475, 0.345, 0.018, -0.012, 'cloth', { tint: LEATHER, faces: 'nsewu' }); for (const s of [-1, 1]) for (const z of [-0.455, -0.075]) m.box(s * 0.31 - 0.036, 0.018, z, s * 0.31 + 0.036, 0.0215, z + 0.044, 'metal', { tint: BRASS, faces: 'nsewu' });
  const N = 6, H = (q) => 0.02 + 0.05 * Math.pow(sin(Math.min(1, q * 1.7 + 0.12) * PI * 0.5), 0.7) * (1 - 0.55 * q * q), za = -0.458, zb = -0.03, W = 0.325, at = (s, q, z) => [s * q * W, H(q), z];
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const q = i / N, r = (i + 1) / N, t = i === 0 ? dim(PAGE, 0.72) : i === 1 ? dim(PAGE, 0.92) : PAGE, f = (a, b, c, d) => (s > 0 ? [a, b, c, d] : [b, a, d, c]); m.quad(...f(at(s, q, zb), at(s, r, zb), at(s, r, za), at(s, q, za)), 'plaster', { tint: t }); m.quad(...f([s * q * W, 0.018, zb], [s * r * W, 0.018, zb], at(s, r, zb), at(s, q, zb)), 'plaster', { tint: PAGE2 }); if (i === N - 1) m.quad(...(s > 0 ? [[s * W, 0.018, zb], [s * W, 0.018, za], at(s, 1, za), at(s, 1, zb)] : [[s * W, 0.018, za], [s * W, 0.018, zb], at(s, 1, zb), at(s, 1, za)]), 'plaster', { tint: PAGE2 }); }
  // the names of the guests, one after another; the last of them ringed
  const line = (s, a, b, z, h, tint) => { const n = 3, up = 0.0025; for (let i = 0; i < n; i++) { const q = a + ((b - a) * i) / n, r = a + ((b - a) * (i + 1)) / n, P = (k, zz) => { const p = at(s, k, zz); p[1] += up; return p; }, Q = [P(q, z + h), P(r, z + h), P(r, z), P(q, z)]; m.quad(...(s > 0 ? Q : [Q[1], Q[0], Q[3], Q[2]]), 'plaster', { tint, edge: false }); } };
  for (const s of [-1, 1]) { line(s, 0.3, 0.86, -0.432, 0.02, INK); for (let i = 0; i < (s < 0 ? 7 : 4); i++) { const a = s < 0 ? 0.94 - [0.62, 0.5, 0.7, 0.55, 0.66, 0.44, 0.6][i] : 0.24, b = s < 0 ? 0.94 : 0.24 + [0.6, 0.48, 0.66, 0.54][i]; line(s, a, b, -0.386 + i * 0.047, 0.011, s > 0 && i === 3 ? '#2f6070' : '#6f5a48'); } } line(1, 0.2, 0.84, -0.222, 0.006, '#2f6070'); line(1, 0.2, 0.84, -0.264, 0.006, '#2f6070');
  m.box(-0.008, 0.03, -0.03, 0.012, 0.034, 0.075, 'cloth', { tint: '#3f7a80', faces: 'nsewu' }); m.pop(); // its ribbon
  // ink, and a white goose's feather in it
  m.lathe(0.5, 0, -0.04, [[0.045, 0], [0.05, 0.03], [0.022, 0.055], [0.027, 0.066]], 8, 'metal', { tint: '#3f5a66', cap: true }); m.rod([0.5, 0.03, -0.04], [0.56, 0.2, -0.09], 0.004, 0.004, 3, 'plaster', { tint: '#e9dcbc' }); const F = [[0.52, 0.09, -0.057, 0.004], [0.55, 0.17, -0.082, 0.03], [0.585, 0.26, -0.11, 0.034], [0.63, 0.34, -0.14, 0.004]]; for (let i = 0; i < 3; i++) { const [a, b] = [F[i], F[i + 1]]; m.sheet([a[0] - a[3], a[1], a[2]], [a[0] + a[3], a[1], a[2]], [b[0] + b[3], b[1], b[2]], [b[0] - b[3], b[1], b[2]], 'plaster', { tint: i === 1 ? '#fbf3df' : '#e6dac0' }); }
  // the lamp: a foot of brass behind, a neck bent over, a green shade
  m.lathe(0, 0, -0.36, [[0.1, 0], [0.09, 0.02], [0.03, 0.035], [0.016, 0.06]], 9, 'metal', { tint: BRASS }); const P = [[0, 0.05, -0.36], [0, 0.52, -0.38], [0, 0.63, -0.33], [0, 0.66, -0.22], [0, 0.6, -0.1]]; for (let i = 0; i < 4; i++) m.rod(P[i], P[i + 1], 0.012, 0.012, 5, 'metal', { tint: BRASS });
  const S = [[0.17, -0.1], [0.12, -0.035], [0.05, 0.01], [0.022, 0.045]]; m.lathe(0, 0.56, -0.1, S, 10, 'metal', { tint: '#3f7a62' }); m.lathe(0, 0.556, -0.1, [...S].reverse().slice(1), 10, 'metal', { tint: '#ffe9b4' }); m.lathe(0, 0.44, -0.1, [[0, 0], [0.032, 0.03], [0.03, 0.07], [0.012, 0.1]], 7, 'metal', { tint: '#fff3cc' });
}
