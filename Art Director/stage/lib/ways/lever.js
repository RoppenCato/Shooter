// The iron lever, the same in every level: a round pale target with a dark arrow that says which way, two toothed cheeks of brass, a bright bar with a turned grip of ash.
// What stands still is drawn round the pull's own place, the wall behind it at z -0.045; the bar round its hinge (0, -0.1, 0.09), pointing up.   Virgil, AD, 2026-12-28.
import { dim, lerp, sin, cos, PI, TAU } from '../ranch/bits.js';

const CREAM = '#f0dfb4', DARK = '#2f3a42', BRASS = '#d9a548', STEEL = '#a7b0b2', IRON = '#4a5157', ASH = '#e2bd84';
/** A flat ring piece in the plane of x and y at height z. */
const arc = (m, r0, r1, a0, a1, n, z, L, o) => { const P = (r, a) => [sin(a) * r, cos(a) * r, z]; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n); m.quad(P(r0, a), P(r0, b), P(r1, b), P(r1, a), L, o); } };

/** The part that stands still. down: how far down the wall its rod goes. */
export function stand(m, down = 0.95) {
  const Y = -0.1, W = -0.045;
  // the target: a turned board on the wall, its rim dark, its face pale
  m.push(0, Y, W, 0, PI / 2); m.lathe(0, 0, 0, [[0.3, 0], [0.3, 0.03], [0.275, 0.045]], 20, 'metal', { tint: DARK }); m.lathe(0, 0, 0, [[0.275, 0.045], [0.268, 0.038]], 20, 'metal', { tint: DARK }); m.disc(0, 0.038, 0, 0.268, 20, 'plaster', { tint: CREAM }); m.pop();
  // the arrow: from the top, round the right side, down
  const z = W + 0.041; arc(m, 0.165, 0.222, 0.32, 2.2, 9, z, 'plaster', { tint: DARK }); { const a = 2.2, P = (r, b) => [sin(b) * r, cos(b) * r, z]; m.tri(P(0.12, a), P(0.194, a + 0.52), P(0.262, a), 'plaster', { tint: DARK }); m.tri(P(0.262, a), P(0.194, a + 0.52), P(0.12, a), 'plaster', { tint: DARK }); }
  // the seat of the hinge, bolted through
  m.box(-0.085, Y - 0.17, W + 0.03, 0.085, Y + 0.1, W + 0.085, 'metal', { tint: IRON, faces: 'sewud' }); for (const [x, y] of [[-0.06, -0.14], [0.06, -0.14], [-0.06, 0.07], [0.06, 0.07]]) m.box(x - 0.013, Y + y - 0.013, W + 0.085, x + 0.013, Y + y + 0.013, W + 0.1, 'metal', { tint: STEEL, edge: false, faces: 'sewud' });
  // two cheeks of brass, cut with teeth: they stand out from the wall, the bar runs between them
  const C = [Y, 0.09], P = (r, a) => [C[0] + cos(a) * r, C[1] + sin(a) * r]; for (const s of [-1, 1]) { const x = s * 0.052, w = 0.011, n = 11, a0 = 0.02, a1 = 2.45; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 0.72) / n), e = lerp(a0, a1, (i + 1) / n), q = (r, t, k) => { const [y, zz] = P(r, t); return [x + k * w, y, zz]; }, tint = dim(BRASS, 0.92 + 0.12 * (i % 2));
      for (const k of [-1, 1]) { const f = (A, B, D, E) => (k > 0 ? m.quad(A, B, D, E, 'metal', { tint }) : m.quad(B, A, E, D, 'metal', { tint })); f(q(0.235, a, k), q(0.18, a, k), q(0.18, e, k), q(0.235, e, k)); f(q(0.262, a, k), q(0.235, a, k), q(0.235, b, k), q(0.262, b, k)); } m.quad(q(0.262, a, -1), q(0.262, a, 1), q(0.262, b, 1), q(0.262, b, -1), 'metal', { tint: '#f0c46a' }); }
    m.box(x - w, Y - 0.012, 0.03, x + w, Y + 0.2, 0.052, 'metal', { tint: BRASS, faces: 'sew' }); }
  // the hinge's pin, and the rod that carries the pull down the wall
  m.push(0, Y, 0.09, 0, 0, PI / 2); m.lathe(0, -0.085, 0, [[0.032, 0], [0.032, 0.17]], 8, 'metal', { tint: STEEL, cap: true, foot: true }); m.pop();
  m.rod([0, Y - 0.12, 0.05], [0, Y - 0.3 - down, 0.0], 0.017, 0.017, 5, 'metal', { tint: STEEL }); m.box(-0.07, Y - 0.38 - down, W, 0.07, Y - 0.26 - down, 0.05, 'metal', { tint: IRON, faces: 'sewu' }); m.box(-0.05, Y - 0.62, W, 0.05, Y - 0.57, 0.065, 'metal', { tint: IRON, faces: 'sewud' });
}
/** The bar. Its foot is the hinge. */
export function bar(m) {
  m.box(-0.036, -0.055, -0.03, 0.036, 0.16, 0.03, 'metal', { tint: IRON, grain: 'y' }); m.box(-0.025, 0.16, -0.021, 0.025, 0.56, 0.021, 'metal', { tint: STEEL, grain: 'y', faces: 'nsew' });
  // the grip: ash, turned, brass at both ends; before it the small handle that lifts the catch
  m.lathe(0, 0.54, 0, [[0.036, 0], [0.036, 0.035], [0.029, 0.036]], 8, 'metal', { tint: BRASS, foot: true }); m.lathe(0, 0.575, 0, [[0.029, 0], [0.042, 0.06], [0.036, 0.13], [0.041, 0.19]], 8, 'wood', { tint: ASH }); m.lathe(0, 0.765, 0, [[0.041, 0], [0.047, 0.02], [0.035, 0.056], [0, 0.068]], 8, 'metal', { tint: BRASS });
  m.rod([0, 0.26, 0.032], [0, 0.6, 0.045], 0.008, 0.008, 4, 'metal', { tint: DARK }); m.rod([0, 0.6, 0.045], [0, 0.73, 0.088], 0.013, 0.011, 5, 'metal', { tint: STEEL, caps: true }); m.box(-0.045, 0.235, 0.012, 0.045, 0.27, 0.045, 'metal', { tint: BRASS });
}
