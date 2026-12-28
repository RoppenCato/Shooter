// A level in parts (Robin, 2026-12-28: "It felt like the levels were too small. It only takes like 5 min to clear a
// level"). Until then the only thing a level asked for was its wanted man, and he stood 100 to 250 metres from the start.
// A long level is a row of parts, each with its own line of what to do, and he who falls gets up again where the last
// part ended and not at the very start. The form and the numbers are Wade, GD's ("mine").
//
// A level says "parts": [{ "said": what the corner of the screen tells him to do, "done": what ends the part }, ...], where
// "done" is one of
//   { "key": "brass" }                he has that key
//   { "has": "axe" }                  he has that weapon with him
//   { "down": "an outlaw's id" }      that man is down
//   { "open": "a door's id" }         that door is unlocked
//   { "pull": "a rope's id" }         he has pulled it (level.pulls)
//   { "flood": true }                 the dam has broken and the water stands (src/sim/flood.js)
//   { "at": [west, north, east, south] }  he has set foot there (and two heights more, from and to, where places lie over one another)
// or a list of these, any one of which will do (the front door's key, or a way in he found himself).
// A part may also say "way": [ends in the same form], what the gold mark points at on the way there, one after the other (src/sim/way.js).
// After the last part the wanted man is all that is left. The parts are looked at in their order, and one that is
// done already when its turn comes is passed over.

import { cloneNav } from './nav.js';
import { giveAmmo } from './weapons.js';

/** Seconds nobody may be shooting at him before the place is kept: a new try never begins in the middle of a fight. */
const QUIET = 1.5;
/** What he gets up with at the least: health, and rounds for the six-shooter beside what is in it. */
export const GET_UP = { health: 60, rounds: 18 };

export function isDone(g, d) {
  if (Array.isArray(d)) return d.some((q) => isDone(g, q));
  if (d.key) return !!g.keys[d.key];
  if (d.has) return !!g.weapons.owned[d.has];
  if (d.down) return !g.enemies.find((e) => e.id === d.down)?.alive;
  if (d.open) return !g.doors.find((q) => q.id === d.open)?.locked;
  if (d.pull) return !!g.pulls.find((q) => q.id === d.pull)?.done;
  if (d.flood) return !!g.flood && (g.flood.stage > 1 || (g.flood.stage === 1 && g.flood.stands));
  const p = g.player;
  return p.x > d.at[0] && p.x < d.at[2] && p.z > d.at[1] && p.z < d.at[3] && (d.at.length < 6 || (p.y > d.at[4] && p.y < d.at[5]));
}

/** What he is to do now, in a line, or null when the parts are behind him. */
export const partNow = (g) => g.level.parts[g.part]?.said ?? null;

/** Does anything happen to him this moment that a new try should not begin with? */
function busy(g) {
  const p = g.player;
  if (!p.onGround || p.swim || p.ladder || p.swing || g.carry !== null || g.rope || g.flying.length) return true;
  return g.enemies.some((e) => e.alive && e.state === 'combat' && e.hasLos);
}

/** One step: events `part { n, of }` as a part ends, and `rest` when a new try may begin from here (the page keeps the place). */
export function stepParts(g, dt, events) {
  const parts = g.level.parts;
  while (g.part < parts.length && isDone(g, parts[g.part].done)) {
    g.part += 1;
    g.quiet = 0;
    events.push({ type: 'part', n: g.part, of: parts.length, said: partNow(g) });
  }
  if (g.quiet === null) return;
  g.quiet = busy(g) ? 0 : g.quiet + dt;
  if (g.quiet < QUIET) return;
  g.quiet = null;
  events.push({ type: 'rest', n: g.part });
}

/** The game as it stands, kept to begin from again. What never changes (the level, its walls) is left out. */
export function keepPlace(g) {
  const { level, world, nav, ...rest } = g; // eslint-disable-line no-unused-vars
  return { id: level.id, nav: cloneNav(nav), rest: structuredClone(rest) };
}

/** A new game from a kept place, any number of times: whoever is down stays down, and what is found stays found. */
export function fromPlace(level, kept) {
  const g = { ...structuredClone(kept.rest), level, world: level.world, nav: cloneNav(kept.nav) };
  g.world.dyn = g.dyn;
  g.world.cards = g.cards;
  g.world.water = g.water;
  g.world.tide = g.flood?.stage;
  g.player.health = Math.max(g.player.health, GET_UP.health);
  const short = GET_UP.rounds - (g.weapons.reserve.rounds ?? 0);
  if (short > 0) giveAmmo(g.weapons, 'rounds', short);
  g.stats.falls += 1;
  return g;
}
