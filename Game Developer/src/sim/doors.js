// A door that springs open with no hand on it: a row of targets lies (src/sim/cards.js), a rope is pulled
// (src/sim/show.js), a wanted man runs through it (src/sim/bosses.js). From then on the outlaws know the way through it.

export function springOpen(g, id, by, events) {
  const d = g.doors.find((o) => o.id === id);
  if (!d || d.open) return null;
  d.locked = null;
  d.found = true;
  d.open = true;
  d.solid = false;
  for (const c of d.cells) g.nav.blocked[c] = 0;
  events.push({ type: 'door', id: d.id, open: true, by, kind: d.kind });
  return d;
}
