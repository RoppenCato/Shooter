// The night in the graveyard: his lantern, and the frights. Pure, as the rest of the rules; the numbers are in src/data/night.js.
// (The men who lie among the dead and get up are in src/sim/enemies.js: a level's enemy with `lies: metres`, and `wakes: <a
// fright's or a pull's id>` for one whom something else stirs.)
//
// A level says "lantern": true, and "frights": [{ id, what (src/data/night.js), when: an end as a part's `done` has it
// (src/sim/parts.js) or { fright: <another that comes first> }, wait?: seconds after that, at?: [x, height, z] where it is heard,
// from?, to?, time? (a ghost's walk), rect? (candles), shuts? (a gate), says? (a line at the side of the screen), now?: true
// (also in the middle of a fight) }].
// In the game: g.frights[i] = { ...the level's, t (seconds since its moment came, or null), done }, g.calm (seconds since the last).
// Events pushed: lantern { on }, fright { id, what, x, y, z, from, to, time, rect, text }.

import { isDone } from './parts.js';
import { LANTERN, FRIGHTS, APART } from '../data/night.js';

export const makeFrights = (level) => (level.frights ?? []).map((f) => ({ ...f, t: null, done: false }));

/** F lights it and shuts it; what blows it out lets it burn again by itself. It decides how far the outlaws see him. */
export function stepLantern(g, input, dt, events) {
  if (!g.level.lantern) return;
  const p = g.player;
  p.gutter = Math.max(0, p.gutter - dt);
  if (input.lantern && p.alive) {
    p.lantern = !p.lantern;
    events.push({ type: 'lantern', on: p.lantern });
  }
  g.sightScale = g.sight0 * (p.lantern && !(p.gutter > 0) ? LANTERN.seen : 1);
}

export function stepFrights(g, dt, events) {
  g.calm += dt;
  const busy = g.enemies.some((e) => e.alive && e.state === 'combat' && e.hasLos);
  for (const f of g.frights) {
    if (f.done) continue;
    if (f.t === null) {
      const here = f.when.fright ? g.frights.find((o) => o.id === f.when.fright)?.done : isDone(g, f.when);
      if (!here) continue;
      f.t = 0;
    }
    f.t += dt;
    // One bound to a place waits there for its moment: if he has gone on, it may still come when he is back.
    if (f.when.at && !isDone(g, f.when)) {
      f.t = null;
      continue;
    }
    if (f.t < (f.wait ?? 0) || (!f.now && (busy || g.calm < APART)) || (f.shuts && inWay(g, f.shuts))) continue;
    f.done = true;
    g.calm = 0;
    happens(g, f, events);
  }
}

/** Does anybody stand where that gate would fall shut? */
function inWay(g, id) {
  const d = g.doors.find((o) => o.id === id);
  return [g.player, ...g.enemies].some((b) => b.alive && b.x > d.x0 - 0.6 && b.x < d.x1 + 0.6 && b.z > d.z0 - 0.6 && b.z < d.z1 + 0.6 && Math.abs(b.y - d.y0) < 2.5);
}

function happens(g, f, events) {
  const p = g.player;
  const [x, y, z] = f.at ?? f.from ?? [p.x, p.y + 1.4, p.z];
  if (f.shuts) {
    const d = g.doors.find((o) => o.id === f.shuts);
    d.open = false;
    d.solid = true;
    d.locked = 'shut';
    for (const c of d.cells) g.nav.blocked[c] = 1;
  }
  if (f.what === 'breath') p.gutter = LANTERN.gutter;
  events.push({ type: 'fright', id: f.id, what: f.what, x, y, z, from: f.from ?? null, to: f.to ?? null, time: f.time ?? FRIGHTS[f.what], rect: f.rect ?? null, text: f.says ?? null });
}
