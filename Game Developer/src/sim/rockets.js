// Fireworks from the circus (Robin, 2026-12-30: "Cool with some unusual weapons"; the weapon is "mine"). Pure, as the rest of the
// rules. The numbers are in src/data/weapons.js (WEAPONS.rocket) and src/data/bosses.js (FLYING.rocket: how it flies and bursts).
// In the air, or stood in the ground, it is one of g.flying, kind "rocket".
//
// Mouse 1: the fuse, a moment, and it shoots off from the hand the way he looks. It bursts on what it meets or when it has
// burnt out. Mouse 2: one is stood in the ground, its fuse lit: a little later it goes straight up and bursts high over the
// place, and the men who hear it go to look there.

import { raycast } from './collide.js';
import { WEAPONS } from '../data/weapons.js';
import { FLYING } from '../data/bosses.js';

/** One step with a rocket in his hand. Returns how long the hand rests, or 0. */
export function stepRocket(w, W, input, dt, ready, origin, dir, hand, events) {
  if (w.lit !== null) {
    w.lit += dt;
    if (w.lit < W.primary.at) return 0;
    w.lit = null;
    if (!w.free) w.mag.rocket -= 1;
    w.kickT = 0.12;
    hand.shootRocket(origin, dir);
    return W.primary.interval;
  }
  if (!ready || w.mag.rocket <= 0) return 0;
  if (input.firePressed) {
    w.lit = 0;
    events.push({ type: 'lit', weapon: W.id });
  } else if (input.altPressed) {
    if (!w.free) w.mag.rocket -= 1;
    hand.standRocket();
    return W.alt.interval;
  }
  return 0;
}

const put = (g, o) => {
  g.flyN += 1;
  const b = { id: `f${g.flyN}`, kind: 'rocket', by: 'player', px: o.x, py: o.y, pz: o.z, t: 0, fuse: FLYING.rocket.fuse, lies: false, ...o };
  g.flying.push(b);
  return b;
};

export function shootRocket(g, origin, dir, events) {
  const v = WEAPONS.rocket.primary.speed;
  const [x, y, z] = [origin[0] + dir[0] * 0.4, origin[1] - 0.08 + dir[1] * 0.4, origin[2] + dir[2] * 0.4];
  const o = put(g, { x, y, z, vx: dir[0] * v, vy: dir[1] * v + 0.6, vz: dir[2] * v });
  events.push({ type: 'thrown', id: o.id, kind: 'rocket', x, y, z });
}

/** He stands one before his feet: `wait` seconds later it goes up. */
export function standRocket(g, events) {
  const p = g.player;
  const d = p.r + 0.4;
  const [sx, sz] = [-Math.sin(p.yaw), -Math.cos(p.yaw)];
  const open = !raycast(g.world, p.x, p.y + 0.3, p.z, sx, 0, sz, d + 0.1);
  const [x, z] = open ? [p.x + sx * d, p.z + sz * d] : [p.x, p.z];
  const under = raycast(g.world, x, p.y + 0.4, z, 0, -1, 0, 6);
  const y = (under ? p.y + 0.4 - under.t : p.y) + 0.3;
  const o = put(g, { x, y, z, vx: 0, vy: 0, vz: 0, lies: true, stands: WEAPONS.rocket.alt.wait, fuse: Infinity });
  events.push({ type: 'stickLaid', kind: 'rocket', id: o.id, x, y: p.y, z });
}

/** One that stands in the ground: is it time to go up? */
export function stepStanding(g, o, events) {
  if (o.stands === undefined || o.t < o.stands) return;
  o.stands = undefined;
  o.lies = false;
  o.up = true; // it goes up, not at anybody: high over the place it hurts nobody
  o.t = 0;
  o.fuse = FLYING.rocket.fuse;
  // Up and a little askew, never the same way twice.
  const a = g.rng ? (g.flyN * 2.4) % 6.28 : 0;
  o.vx = Math.cos(a) * 1.6;
  o.vz = Math.sin(a) * 1.6;
  o.vy = 21;
  events.push({ type: 'thrown', id: o.id, kind: 'rocket', x: o.x, y: o.y, z: o.z, up: true });
}

/** Does a rocket in the air meet a man on this step? */
export function rocketMeets(g, o) {
  return !o.up && g.enemies.some((e) => e.alive && !e.hid && !e.peaceful && Math.hypot(e.x - o.x, e.z - o.z) < 0.55 && o.y > e.y && o.y < e.y + 1.9);
}
