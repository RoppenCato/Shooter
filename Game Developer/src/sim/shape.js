// Where a man can be hit: his body and his head as two boxes, for a ball, a thrown knife and the loop of a rope. They
// follow him down: a man pulled off his feet is a low, long mark without a head of his own, and the colonel, bent over
// his knee when his charge has missed, has his head where it is seen (Virgil, AD's measure, 2026-12-27). Pure.

import { ENEMY_BODY as B } from '../data/enemies.js';

/** [half as wide as, how high] his body is now, and [from, to] his head, or null when it has no box of its own. */
export function shapeOf(e) {
  if (e.down > 0) return LOW;
  if (e.act === 'spent' && e.actK > 0.08 && e.actK < 0.85) return BENT;
  return UP;
}
const UP = { half: B.bodyHalf, top: B.bodyTop, head: [B.bodyTop, B.headTop], ahead: 0 };
const LOW = { half: 0.62, top: 0.5, head: null, ahead: 0 };
const BENT = { half: B.bodyHalf, top: 1.15, head: [1.15, 1.46], ahead: 0.3 };

/** Lays his body's box into `out`. */
export function bodyBox(e, out) {
  const s = shapeOf(e);
  out.x0 = e.x - s.half;
  out.x1 = e.x + s.half;
  out.z0 = e.z - s.half;
  out.z1 = e.z + s.half;
  out.y0 = e.y;
  out.y1 = e.y + s.top;
  return out;
}

/** Lays his head's box into `out`; false when it has none now. */
export function headBox(e, out) {
  const s = shapeOf(e);
  if (!s.head) return false;
  const x = e.x - Math.sin(e.yaw) * s.ahead;
  const z = e.z - Math.cos(e.yaw) * s.ahead;
  out.x0 = x - B.headHalf;
  out.x1 = x + B.headHalf;
  out.z0 = z - B.headHalf;
  out.z1 = z + B.headHalf;
  out.y0 = e.y + s.head[0];
  out.y1 = e.y + s.head[1];
  return true;
}
