// Lamp oil ("mine", for the graveyard at night; docs/plan-two-levels.md): a bottle with a burning rag. It breaks where it
// lands, and the oil burns on the floor for a few seconds: it hurts whoever stands in it, the one who threw it too, and it
// lights up the dark. Pure, as the rest of the rules. The numbers are in src/data/weapons.js (WEAPONS.oil, FIRE) and
// src/data/bosses.js (FLYING.oil: how it flies). In the air, or stood on the floor, it is one of g.flying, kind "oil".
//
// g.fires: { id, x, y, z, r, t, time, tick }. Events pushed: spill { id, x, y, z, r, time }, burntOut { id, x, y, z }, burnt { enemy }
// (a man it ended).

import { raycast } from './collide.js';
import { WEAPONS, FIRE } from '../data/weapons.js';
import { FLYING } from '../data/bosses.js';
import { damageThing } from './things.js';

/** One step with a bottle in his hand: a press lights the rag, let go it is thrown; Mouse 2 stands one down, not lit. */
export function stepOil(w, W, input, dt, ready, origin, dir, hand, events) {
  if (w.lit !== null) {
    w.lit += dt;
    if (input.fire || w.lit < W.primary.at) return 0;
    w.lit = null;
    if (!w.free) w.mag.oil -= 1;
    hand.throwOil(origin, dir);
    return W.primary.interval;
  }
  if (!ready || w.mag.oil <= 0) return 0;
  if (input.firePressed) {
    w.lit = 0;
    events.push({ type: 'lit', weapon: W.id });
  } else if (input.altPressed) {
    if (!w.free) w.mag.oil -= 1;
    hand.layOil();
    return W.alt.interval;
  }
  return 0;
}

const put = (g, o) => {
  g.flyN += 1;
  const b = { id: `f${g.flyN}`, kind: 'oil', by: 'player', px: o.x, py: o.y, pz: o.z, t: 0, fuse: Infinity, lies: false, ...o };
  g.flying.push(b);
  return b;
};

export function throwOil(g, origin, dir, events) {
  const S = WEAPONS.oil.primary;
  const p = g.player;
  const [x, y, z] = [origin[0] + dir[0] * 0.3, origin[1] - 0.1 + dir[1] * 0.3, origin[2] + dir[2] * 0.3];
  const o = put(g, { x, y, z, vx: dir[0] * S.speed + p.vx * 0.6, vy: dir[1] * S.speed + S.up, vz: dir[2] * S.speed + p.vz * 0.6 });
  events.push({ type: 'thrown', id: o.id, kind: 'oil', x, y, z });
  return o;
}

/** He stands one before his feet: a ball, or a fire that reaches it, breaks it. */
export function layOil(g, events) {
  const p = g.player;
  const d = p.r + 0.4;
  const [sx, sz] = [-Math.sin(p.yaw), -Math.cos(p.yaw)];
  const free = !raycast(g.world, p.x, p.y + 0.3, p.z, sx, 0, sz, d + 0.1);
  const [x, z] = free ? [p.x + sx * d, p.z + sz * d] : [p.x, p.z];
  const under = raycast(g.world, x, p.y + 0.4, z, 0, -1, 0, 6);
  const y = (under ? p.y + 0.4 - under.t : p.y) + FLYING.oil.size;
  const o = put(g, { x, y, z, vx: 0, vy: 0, vz: 0, lies: true, laid: true });
  events.push({ type: 'stickLaid', kind: 'oil', id: o.id, x, y: p.y, z });
}

/** Does a bottle in the air meet a man on this step? It breaks on him, and the fire is at his feet. */
export function meetsMan(g, o) {
  if (o.laid) return false;
  return g.enemies.some((e) => e.alive && !e.hid && !e.peaceful && Math.hypot(e.x - o.x, e.z - o.z) < 0.5 && o.y > e.y && o.y < e.y + 1.9);
}

/** The bottle breaks: the oil runs down to the floor under it and burns there. On water it goes out at once. */
export function spill(g, o, events, api) {
  o.gone = true;
  const under = raycast(g.world, o.x, o.y + 0.15, o.z, 0, -1, 0, 9);
  const y = under ? o.y + 0.15 - under.t : o.y;
  const wet = !under || (g.world.water && y < g.world.water.y - 0.05);
  const at = { x: o.x, y: wet ? (g.world.water?.y ?? y) : y, z: o.z };
  events.push({ type: 'spill', id: o.id, ...at, r: wet ? 0 : FIRE.r, time: FIRE.time });
  if (!g.noise || g.noise.step !== g.step || g.noise.r < FIRE.noise) g.noise = { ...at, r: FIRE.noise, step: g.step };
  if (wet) return;
  g.fires.push({ id: o.id, ...at, r: FIRE.r, t: 0, time: FIRE.time, tick: 0 });
  // Whom it breaks on, or beside, takes the first of it.
  for (const e of g.enemies) if (e.alive && !e.hid && !e.peaceful && inside(e, at, FIRE.r * 0.7) && api.hurtEnemy(e, FIRE.first)) events.push({ type: 'burnt', enemy: e.id });
}

const inside = (e, f, r) => Math.hypot(e.x - f.x, e.z - f.z) < r && e.y > f.y - 1 && e.y < f.y + 1.2;

/** The fires on the floor, one step on. `harm`: how hard he is hit at this difficulty. `burst`: another bottle or stick goes. */
export function stepFires(g, dt, events, api, harm, burst) {
  if (!g.fires.length) return;
  const p = g.player;
  for (const f of g.fires) {
    f.t += dt;
    f.tick -= dt;
    if (f.t >= f.time) {
      events.push({ type: 'burntOut', id: f.id, x: f.x, y: f.y, z: f.z });
      continue;
    }
    if (f.tick > 0) continue;
    f.tick = FIRE.every;
    for (const e of g.enemies) if (e.alive && !e.hid && !e.peaceful && inside(e, f, f.r) && api.hurtEnemy(e, FIRE.men)) events.push({ type: 'burnt', enemy: e.id });
    if (p.alive && inside(p, f, f.r * 0.85)) api.hurtPlayer(Math.max(1, Math.round(FIRE.damage * harm)), f.x, f.z);
    for (const t of g.things) if (t.alive && !t.held && Math.hypot(t.x - f.x, t.z - f.z) < f.r && Math.abs(t.y - f.y) < 1) damageThing(g, t, FIRE.things, events, api, 'blast');
    for (const o of g.flying) if (!o.gone && o.lies && f.t > 0.3 && Math.hypot(o.x - f.x, o.z - f.z) < f.r && Math.abs(o.y - f.y) < 1) burst(o);
  }
  if (g.fires.some((f) => f.t >= f.time)) g.fires = g.fires.filter((f) => f.t < f.time);
}
