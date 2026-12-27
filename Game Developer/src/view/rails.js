// A track with a cart on it (a level's "rails" and the lift with "rail": true): the irons, the sleepers and the frames it stands on.
// Robin, 2026-12-27: "Would be cool with a cart that goes into the mountain also." The cart itself is Virgil, AD's
// (assets/models/alpine/carts.js). Irons 0.75 m apart, the cart 1.3 by 1.9 m, its sides 0.9 m over the rails.

import { beam } from './beam.js';

const BEAM = [0.78, 0.6, 0.48];
const DARK = [0.6, 0.46, 0.38];
const WORN = [3.4, 3.4, 3.6];

export function buildRails(level, batch) {
  for (const [id, R] of Object.entries(level.rails ?? {})) {
    const l = level.lifts.find((o) => o.id === id);
    if (!l) continue;
    const P = l.wayOf.points;
    const side = P.map((p, i) => {
      const [a, b] = [P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)]];
      const d = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return [-(b.z - a.z) / d, (b.x - a.x) / d];
    });
    const at = (i, s, y) => [P[i].x + side[i][0] * s, P[i].y - R.under + y, P[i].z + side[i][1] * s];
    for (let i = 1; i < P.length; i++) {
      for (const s of [-0.375, 0.375]) {
        beam(batch, 'iron', at(i - 1, s, -0.05), at(i, s, -0.05), 0.06, 0.1, WORN);
        beam(batch, 'darkWood', at(i - 1, s * 1.35, -0.3), at(i, s * 1.35, -0.3), 0.16, 0.24, DARK);
      }
      const lean = ((i * 7919) % 13) / 130 - 0.05;
      beam(batch, 'darkWood', at(i, -0.78 - lean, -0.14), at(i, 0.78 - lean, -0.14), 0.2, 0.1, i % 3 ? BEAM : DARK);
    }
    // The frames: two legs that spread, a cap over them, and crosses between.
    for (const b of R.bents) {
      const [sx, sz] = [Math.cos(b.yaw), -Math.sin(b.yaw)];
      const spread = Math.min(b.spread ?? 0.5, 0.05 * (b.y - b.foot));
      const leg = (s, y) => [b.x + s * sx * (0.7 + (spread * (b.y - y)) / Math.max(0.1, b.y - b.foot)), y, b.z + s * sz * (0.7 + (spread * (b.y - y)) / Math.max(0.1, b.y - b.foot))];
      beam(batch, 'darkWood', [b.x - sx * 1.05, b.y - 0.02, b.z - sz * 1.05], [b.x + sx * 1.05, b.y - 0.02, b.z + sz * 1.05], 0.26, 0.26, BEAM);
      for (const s of [-1, 1]) beam(batch, 'darkWood', leg(s, b.y - 0.1), leg(s, b.foot - 0.1), 0.24, 0.24, BEAM);
      const tall = b.foot < 0; // out over the cloud: taller bays, crossed both ways
      const n = Math.max(1, Math.round((b.y - b.foot) / (tall ? 5 : 2.4)));
      for (let i = 0; i < n; i++) {
        const [hi, lo] = [b.y - 0.2 - ((b.y - b.foot - 0.4) * i) / n, b.y - 0.2 - ((b.y - b.foot - 0.4) * (i + 1)) / n];
        if (hi - lo < 0.8) continue;
        beam(batch, 'darkWood', leg(i % 2 ? 1 : -1, hi), leg(i % 2 ? -1 : 1, lo), 0.12, 0.16, DARK);
        if (tall) beam(batch, 'darkWood', leg(i % 2 ? -1 : 1, hi), leg(i % 2 ? 1 : -1, lo), 0.12, 0.16, DARK);
        if (i) beam(batch, 'darkWood', leg(-1.12, hi), leg(1.12, hi), 0.14, 0.18, DARK);
      }
    }
    // Timbers along, from one tall frame to the next.
    for (let i = 1; i < R.bents.length; i++) {
      const [a, b] = [R.bents[i - 1], R.bents[i]];
      if (Math.hypot(a.x - b.x, a.z - b.z) > 6 || Math.min(a.y - a.foot, b.y - b.foot) < 12) continue;
      const on = (c, s, y) => {
        const out = 0.7 + (Math.min(c.spread ?? 0.5, 0.05 * (c.y - c.foot)) * (c.y - y)) / (c.y - c.foot);
        return [c.x + s * Math.cos(c.yaw) * out, y, c.z - s * Math.sin(c.yaw) * out];
      };
      for (let y = Math.min(a.y, b.y) - 5, n = 0; y > Math.max(a.foot, b.foot, 6) + 2; y -= 5, n++) for (const s of [-1, 1]) {
        beam(batch, 'darkWood', on(a, s, y), on(b, s, y), 0.14, 0.2, DARK);
        if (n % 2) beam(batch, 'darkWood', on(a, s, y), on(b, s, y + 5), 0.1, 0.14, DARK);
      }
    }
    // The timber it stops before.
    const e = P[P.length - 1];
    beam(batch, 'darkWood', [e.x - 1.9, e.y - R.under + 0.6, e.z - 0.7], [e.x - 1.9, e.y - R.under + 0.6, e.z + 0.7], 0.3, 0.3, BEAM);
  }
}
