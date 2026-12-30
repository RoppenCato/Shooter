// A door that springs open with no hand on it: a row of targets lies (src/sim/cards.js), a rope is pulled
// (src/sim/show.js), a wanted man runs through it (src/sim/bosses.js). From then on the outlaws know the way through it.

export function springOpen(g, id, by, events) {
  const d = g.doors.find((o) => o.id === id);
  if (!d || d.open) return null;
  d.locked = null;
  d.found = true;
  d.open = true;
  const wait = begins(g, d, d.after ?? 0);
  for (const c of d.cells) g.nav.blocked[c] = 0;
  events.push({ type: 'door', id: d.id, open: true, by, kind: d.kind, wait });
  return d;
}

/** He stands on the side its bolt is on (a gate's `bolt`: n, s, e or w): from there it needs no key, and nobody is ever shut in by it. */
export function boltSide(d, p) {
  if (!d.locked || !d.bolt) return false;
  return d.bolt === 'n' ? p.z < d.cz : d.bolt === 's' ? p.z > d.cz : d.bolt === 'e' ? p.x > d.cx : p.x < d.cx;
}

/** Seconds from the key in the lock to the bolt being drawn, as Hank, SD's door_unlocked is heard. */
export const KEY_TURNS = 0.5;

/**
 * An opened gate begins to move `wait` seconds from now: until then it stands in the way and is drawn shut (`from`, in the
 * game's time), so the picture, the sound and the way through agree. Gives the seconds back, for the event.
 */
export function begins(g, d, wait) {
  d.from = g.t + wait;
  d.solid = wait > 0;
  return wait;
}

/** Once a step: a gate whose time has come is no longer in the way. */
export function stepDoors(g) {
  for (const d of g.doors) if (d.open && d.solid && g.t >= d.from) d.solid = false;
}
