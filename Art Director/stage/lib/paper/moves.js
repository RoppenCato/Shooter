// How a card moves, as plain numbers: about its own pin, along its slide, and with the card it hangs on.  Virgil, AD, 2026-12-27.
const TAU = Math.PI * 2, rot = (q) => (q?.pin && (q.swing || q.turn) ? [q.pin[0], q.pin[1], ((q.swing?.deg ?? 0) * Math.PI) / 180, q.swing?.phase ?? 0, q.swing ? 1 / q.swing.every : 0, q.turn ? 1 / q.turn.every : 0] : [0, 0, 0, 0, 0, 0]);
/** own and on: [pin x, pin y, how far (radians), when (0 to 1), how often a second, whole turns a second]; slide: [x, y, how often a second]. */
export function moves(p) {
  const slide = p.slide ? [p.slide.x ?? 0, p.slide.y ?? 0, 1 / p.slide.every] : [0, 0, 0];
  if (p.in === 'wheel' && p.pin && p.turn) return { own: [p.pin[0], p.pin[1], 0.09, p.pin[0] / TAU, 1.3 / TAU, -1 / p.turn.every], on: [0, 0, 0, 0, 0, 1 / p.turn.every], slide }; // a car of the great wheel hangs upright
  return { own: rot(p), on: rot(p.on), slide };
}
