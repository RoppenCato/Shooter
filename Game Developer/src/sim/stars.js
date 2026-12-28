// The gold stars, three to a level (Robin, 2026-12-27). Until 2026-12-28 all of them lay on a floor somewhere; then he
// wrote: "the stars placement should be more varied, and have hints to them. The hints should turn up when the boss is
// killed." So a star has one of four ways to be hidden, and a hint each. The four ways and the numbers are Wade, GD's ("mine").
//
//   { at | in + at | post, y, hint }                it lies there (it floats, as before)
//   { ..., hangs: true }                            it hangs where no hand reaches: a ball knocks it down to the floor under it
//   { ..., box: 'trunk' }                           it is in a trunk, a crate, a barrel standing there, its light under the lid: E opens it, two balls break it
//   { with: 'an outlaw's id', hint }                he has it in his pocket: bring him down
//
// In the game a star is a thing to pick up (src/data/pickups.js) with `how`, and `hidden` while nobody can see it. Events:
// starOut { id, how, x, y, z } when it comes into sight, starDown { id, x, y, z } when it has fallen to the floor.

import { standAt } from './nav.js';

/** How near a ball must pass its middle, and how high over its foot that is (as the picture floats it). */
const MARK = 0.36;
const MIDDLE = 0.85;
/** The least height over the floor for one that hangs: he must not reach it with a jump. */
export const HIGH = 3;

/** A hidden star comes into sight at a place; where nobody could fetch it (off a train, in a canyon) it lies where it was hidden. */
export function freeStar(g, k, x, y, z, events) {
  if (!k?.hidden || k.taken) return;
  k.hidden = false;
  if (standAt(g.nav, x, y, z) >= 0) Object.assign(k, { x, y, z });
  events.push({ type: 'starOut', id: k.id, how: k.how, x: k.x, y: k.y, z: k.z });
}

/** The star an outlaw has on him, or null. */
export const starOf = (g, id) => g.pickups.find((k) => k.with === id && k.hidden) ?? null;

/** A ball on its way: a star it passes near enough is knocked loose. The ball flies on. */
export function shootStars(g, ox, oy, oz, dx, dy, dz, maxT, events) {
  for (const k of g.pickups) {
    if (!k.hangs || k.taken || k.fall !== null) continue;
    const [px, py, pz] = [k.x - ox, k.y + MIDDLE - oy, k.z - oz];
    const t = px * dx + py * dy + pz * dz;
    if (t < 0 || t > maxT || Math.hypot(px - dx * t, py - dy * t, pz - dz * t) > MARK) continue;
    k.hangs = false;
    k.fall = 0;
    events.push({ type: 'starOut', id: k.id, how: 'hangs', x: k.x, y: k.y + MIDDLE, z: k.z });
  }
}

/** The ones that fall. */
export function stepStars(g, dt, events) {
  for (const k of g.pickups) {
    if (typeof k.fall !== 'number') continue;
    k.fall += 9.8 * dt;
    k.y -= k.fall * dt;
    if (k.y > k.to) continue;
    k.y = k.to;
    k.fall = false;
    events.push({ type: 'starDown', id: k.id, x: k.x, y: k.y, z: k.z });
  }
}

/** What the screen says of the stars once the wanted man is down: [{ hint, found }]. */
export const hints = (g) => g.pickups.filter((k) => k.kind === 'star').map((k) => ({ hint: k.hint, found: k.taken }));
