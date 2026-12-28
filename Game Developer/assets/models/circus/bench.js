// Where the audience of a plan sits (its `audience`: { rect: [x0, z0, x1, z1], y, face, row }), and what they sit on and behind.
//   benches(mesh, plan.audience)   the bench and the painted board before every group, on the ink sheet, into a mesh of the kit
//   seatsOf(plan.audience)         [{ x, y, z, yaw, row }], one place each half metre: for crowd.seat (crowd.js)
// The board is half a metre high and hides the laps, so the people are drawn from the waist up.  Virgil, AD, 2026-12-28.
import { T } from './kit.js';
const { min, max, round, sin, cos, atan2, PI } = Math;
export function seatsOf(audience) {
  const out = []; for (const { rect: [x0, z0, x1, z1], y, face, row = 0 } of audience ?? []) { const X = face === 0 || face === 180, L = X ? x1 - x0 : z1 - z0, n = max(1, round(L / 0.5)), a = (face * PI) / 180, yaw = (atan2(-sin(a), -cos(a)) * 180) / PI; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; out.push({ x: X ? x0 + L * u : (x0 + x1) / 2, y: y + 0.36, z: X ? (z0 + z1) / 2 : z0 + L * u, yaw, row }); } } return out;
}
export function benches(m, audience, colors = [T.deep, T.plum]) {
  for (const { rect: [x0, z0, x1, z1], y, face, row = 0 } of audience ?? []) { const X = face === 0 || face === 180, s = face === 0 || face === 90 ? -1 : 1, tint = colors[row % colors.length];
    const box = (a0, a1, d0, d1, y0, y1, mat, o) => (X ? m.box(a0, y0, min(d0, d1), a1, y1, max(d0, d1), mat, o) : m.box(min(d0, d1), y0, a0, max(d0, d1), y1, a1, mat, o)), [a0, a1, d, e] = X ? [x0, x1, s < 0 ? z0 : z1, s < 0 ? z1 : z0] : [z0, z1, s < 0 ? x0 : x1, s < 0 ? x1 : x0];
    box(a0 - 0.1, a1 + 0.1, d, d + s * 0.05, y, y + 0.5, 'bead', { tint, split: 1.4 }); box(a0 - 0.12, a1 + 0.12, d - 0.06, d + 0.06, y + 0.5, y + 0.55, 'wood', { tint: T.gold, split: 1.6 }); box(a0, a1, d - s * 0.1, e, y + 0.3, y + 0.36, 'wood', { tint: T.brown, split: 1.6 }); }
}
