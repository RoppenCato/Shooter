// One level being played, as a state and a step. stepGame(game, input, dt) moves everything one sixtieth of a
// second on and returns what happened as a list of events; the screen and the sound only ever read the state and
// the events. The same level, seed and inputs always play the same game, so a test or a bot can play it in Node.
//
// The input is what the player means, never a result: where he looks, which keys are down, what was pressed.

import { raycast, rayBox, moveBody } from './collide.js';
import { cloneNav } from './nav.js';
import { makeRng, next } from './rand.js';
import { makePlayer, stepPlayer, lookDir } from './player.js';
import { makeWeapons, stepWeapons, giveAmmo, giveWeapon } from './weapons.js';
import { makeEnemy, stepEnemy, startCombat, startle } from './enemies.js';
import { PLAYER as P } from '../data/player.js';
import { AMBUSH, WEAPONS, falloff } from '../data/weapons.js';
import { ENEMIES, ENEMY_BODY as B } from '../data/enemies.js';
import { PICKUPS, BOUNTY } from '../data/pickups.js';
import { SKIES } from '../data/skies.js';

export const STEP = 1 / 60;

export function createGame(level, opts = {}) {
  const g = {
    level,
    world: level.world,
    nav: cloneNav(level.nav),
    rng: makeRng((opts.seed ?? level.seed ?? 1) >>> 0),
    difficulty: opts.difficulty ?? 'normal',
    sightScale: SKIES[level.sky]?.sightScale ?? 1,
    t: 0,
    step: 0,
    status: 'playing', // playing, cleared, dead
    player: makePlayer(level.spawn),
    weapons: makeWeapons(),
    enemies: level.enemies.map((e, i) => makeEnemy(e, i)),
    doors: level.doors.map((d) => ({ ...d })),
    pickups: level.pickups.map((p) => ({ ...p, taken: false })),
    secrets: level.secrets.map((s) => ({ ...s, found: false })),
    keys: {},
    noise: null,
    prompt: null, // what E would do right now, for the screen
    drops: 0,
    stats: { time: 0, shots: 0, hits: 0, kills: 0, headshots: 0, damageTaken: 0, secrets: 0, bounty: 0 },
  };
  g.world.dyn = g.doors;
  for (const id of level.loadout ?? []) if (WEAPONS[id]) giveWeapon(g.weapons, id);
  return g;
}

export function stepGame(g, input, dt = STEP) {
  const events = [];
  g.world.dyn = g.doors;
  g.step += 1;
  g.t += dt;
  const p = g.player;
  const api = {
    hurtPlayer: (amount, x, z) => hurtPlayer(g, amount, x, z, events),
    openDoorAt: (x, z, body) => openDoorAt(g, x, z, body, events),
  };

  const before = events.length;
  stepPlayer(g.world, p, g.status === 'playing' ? input : {}, dt, events);
  for (let k = before; k < events.length; k++) if (events[k].type === 'land' && events[k].hurt > 0) hurtPlayer(g, events[k].hurt, p.x, p.z, events);

  if (g.status === 'playing') {
    g.stats.time = g.t;
    pushApart(g);
    takePickups(g, events);
    findSecrets(g, events);
    g.prompt = findUse(g);
    if (input.use && g.prompt) useDoor(g, g.prompt.door, events);
    for (const e of g.enemies) e.wasUnaware = e.state !== 'combat';
    stepWeapons(g.weapons, p, input, dt, g.rng, (origin, dir, W, spec) => shoot(g, origin, dir, W, spec, events, api), events, g.step);
    for (const ev of events) {
      if (ev.type !== 'shot') continue;
      g.stats.shots += 1;
      if (ev.hits.some((h) => h.kind === 'enemy' || h.kind === 'head')) g.stats.hits += 1;
      g.noise = { x: p.x, z: p.z, r: ev.noise, step: g.step };
    }
  } else g.prompt = null;

  for (const e of g.enemies) stepEnemy(g, e, dt, events, api);

  if (g.status === 'playing') {
    const goal = g.level.goal;
    const done = goal.type === 'boss' ? !g.enemies.find((e) => e.id === goal.enemy)?.alive : g.enemies.every((e) => !e.alive);
    if (done) {
      g.status = 'cleared';
      g.stats.bounty = bountyOf(g);
      events.push({ type: 'cleared', stats: { ...g.stats } });
    }
  }
  return events;
}

/** What is left to do, for the screen. */
export function outlawsLeft(g) {
  let n = 0;
  for (const e of g.enemies) if (e.alive) n += 1;
  return n;
}

export function bountyOf(g) {
  let sum = 0;
  for (const e of g.enemies) if (!e.alive) sum += ENEMIES[e.type].bounty;
  sum += g.stats.headshots * BOUNTY.headshot + g.stats.secrets * BOUNTY.secret;
  if (g.status === 'cleared' && g.t <= g.level.par) sum += BOUNTY.underPar;
  return sum;
}

const BOX = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0 };

function shoot(g, origin, dir, W, spec, events, api) {
  const [ox, oy, oz] = origin;
  const [dx, dy, dz] = dir;
  const wall = raycast(g.world, ox, oy, oz, dx, dy, dz, W.range);
  let best = wall ? wall.t : W.range;
  let who = null;
  let head = false;
  for (const e of g.enemies) {
    if (!e.alive) continue;
    BOX.x0 = e.x - B.bodyHalf;
    BOX.x1 = e.x + B.bodyHalf;
    BOX.z0 = e.z - B.bodyHalf;
    BOX.z1 = e.z + B.bodyHalf;
    BOX.y0 = e.y;
    BOX.y1 = e.y + B.bodyTop;
    let t = rayBox(BOX, ox, oy, oz, dx, dy, dz, best, null);
    if (t >= 0 && t < best) {
      best = t;
      who = e;
      head = false;
    }
    BOX.x0 = e.x - B.headHalf;
    BOX.x1 = e.x + B.headHalf;
    BOX.z0 = e.z - B.headHalf;
    BOX.z1 = e.z + B.headHalf;
    BOX.y0 = e.y + B.bodyTop;
    BOX.y1 = e.y + B.headTop;
    t = rayBox(BOX, ox, oy, oz, dx, dy, dz, best, null);
    if (t >= 0 && t < best) {
      best = t;
      who = e;
      head = true;
    }
  }
  const point = [ox + dx * best, oy + dy * best, oz + dz * best];
  if (who) {
    let damage = spec.damage * falloff(W, best) * (head ? W.head : 1);
    if (who.wasUnaware) damage *= AMBUSH;
    const killed = hurtEnemy(g, who, damage, head, events, api);
    return { kind: head ? 'head' : 'enemy', point, enemy: who.id, killed, damage };
  }
  if (wall) return { kind: 'world', point, normal: [wall.nx, wall.ny, wall.nz], mat: wall.box.mat };
  return { kind: 'none', point };
}

function hurtEnemy(g, e, damage, head, events, api) {
  e.health -= damage;
  e.hurtT = 0.25;
  if (e.health > 0) {
    events.push({ type: 'enemyHurt', id: e.id, head });
    startCombat(g, e, events, api);
    return false;
  }
  e.alive = false;
  e.state = 'dead';
  e.deadT = 0;
  e.aiming = false;
  e.vx = 0;
  e.vz = 0;
  g.stats.kills += 1;
  if (head) g.stats.headshots += 1;
  const T = ENEMIES[e.type];
  if (e.carries) drop(g, e.carries, e.x, e.y, e.z);
  if (T.drop && (e.type === 'boss' || next(g.rng) < 0.7)) drop(g, T.drop, e.x + 0.5, e.y, e.z + 0.3);
  events.push({ type: 'enemyDied', id: e.id, head, name: e.name });
  // The ones near him know now.
  for (const o of g.enemies) if (o.alive && o.state !== 'combat' && Math.hypot(o.x - e.x, o.z - e.z) < 10) startle(g, o, events);
  return true;
}

function drop(g, kind, x, y, z) {
  g.drops += 1;
  g.pickups.push({ id: `d${g.drops}`, kind, x, y, z, taken: false, dropped: true });
}

function hurtPlayer(g, amount, x, z, events) {
  const p = g.player;
  if (!p.alive || g.status !== 'playing') return;
  p.health -= amount;
  g.stats.damageTaken += amount;
  // The way the shot came from, as an angle round the player: 0 ahead, a quarter turn to the right is +90°.
  const a = Math.atan2(-(x - p.x), -(z - p.z)) - p.yaw;
  events.push({ type: 'playerHurt', amount, angle: -a });
  if (p.health <= 0) {
    p.health = 0;
    p.alive = false;
    g.status = 'dead';
    events.push({ type: 'died' });
  }
}

function takePickups(g, events) {
  const p = g.player;
  const w = g.weapons;
  for (const k of g.pickups) {
    if (k.taken) continue;
    if (Math.hypot(p.x - k.x, p.z - k.z) > 0.95 || p.y > k.y + 1.6 || p.y + p.h < k.y - 0.2) continue;
    const def = PICKUPS[k.kind];
    let took = false;
    if (def.ammo) took = giveAmmo(w, def.ammo, def.amount) > 0;
    else if (def.health) {
      if (p.health < P.health) {
        p.health = Math.min(P.health, p.health + def.health);
        took = true;
      }
    } else if (def.weapon) {
      took = true;
      if (giveWeapon(w, def.weapon)) {
        w.swap = { to: def.weapon, t: 0.16 };
        w.reload = null;
      }
    } else if (def.key) {
      g.keys[def.key] = true;
      took = true;
    }
    if (took) {
      k.taken = true;
      events.push({ type: 'pickup', id: k.id, kind: k.kind, text: def.text });
    }
  }
}

function findSecrets(g, events) {
  const p = g.player;
  for (const s of g.secrets) {
    if (s.found || p.x < s.x0 || p.x > s.x1 || p.z < s.z0 || p.z > s.z1 || p.y < s.y0 || p.y > s.y1) continue;
    s.found = true;
    g.stats.secrets += 1;
    events.push({ type: 'secret', id: s.id, name: s.name });
  }
}

/** The door E would work right now: the nearest one within reach that the player is turned towards. */
function findUse(g) {
  const p = g.player;
  if (!p.alive) return null;
  const f = lookDir(p.yaw, 0);
  let best = null;
  let bestScore = Infinity;
  for (const d of g.doors) {
    const dx = d.cx - p.x;
    const dz = d.cz - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist > P.useReach || p.y > d.y1 || p.y + p.h < d.y0) continue;
    const dot = dist > 0.01 ? (dx * f[0] + dz * f[2]) / dist : 1;
    if (dist > 0.7 && dot < 0.3) continue;
    const score = dist - dot;
    if (score < bestScore) {
      bestScore = score;
      best = d;
    }
  }
  if (!best) return null;
  let text = best.open ? 'Close the door' : 'Open the door';
  let can = true;
  if (best.locked) {
    can = !!g.keys[best.locked];
    text = can ? `Unlock the door with the ${best.locked} key` : `Locked. It needs the ${best.locked} key`;
  }
  return { kind: 'door', door: best, id: best.id, text, can };
}

function useDoor(g, d, events) {
  if (d.locked) {
    if (!g.keys[d.locked]) {
      events.push({ type: 'locked', id: d.id, key: d.locked });
      return;
    }
    d.locked = null;
    for (const c of d.cells) g.nav.blocked[c] = 0;
    events.push({ type: 'unlocked', id: d.id });
  }
  if (d.open) {
    // Shut only when nobody stands in the doorway.
    if (inDoorway(d, g.player) || g.enemies.some((e) => e.alive && inDoorway(d, e))) return;
    d.open = false;
  } else d.open = true;
  d.solid = !d.open;
  events.push({ type: 'door', id: d.id, open: d.open });
}

function inDoorway(d, b) {
  return b.x + b.r > d.x0 - 0.05 && b.x - b.r < d.x1 + 0.05 && b.z + b.r > d.z0 - 0.05 && b.z - b.r < d.z1 + 0.05 && b.y < d.y1 && b.y + b.h > d.y0;
}

/** An outlaw who walks into a shut, unlocked door opens it. */
function openDoorAt(g, x, z, body, events) {
  for (const d of g.doors) {
    if (d.open || d.locked) continue;
    if (Math.hypot(d.cx - x, d.cz - z) > 1.3 || body.y > d.y1 || body.y + body.h < d.y0) continue;
    d.open = true;
    d.solid = false;
    events.push({ type: 'door', id: d.id, open: true, by: body.id });
    return true;
  }
  return false;
}

/** Nobody stands inside anybody: the living are pushed apart, along the ground and round the walls. */
function pushApart(g) {
  const p = g.player;
  const list = g.enemies;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a.alive) continue;
    if (p.alive && Math.abs(a.y - p.y) < 1.6) {
      const dx = p.x - a.x;
      const dz = p.z - a.z;
      const d = Math.hypot(dx, dz);
      const min = a.r + p.r + 0.05;
      if (d < min && d > 1e-4) moveBody(g.world, p, (dx / d) * (min - d), 0, (dz / d) * (min - d), 0, false);
    }
    if (a.hold) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (!b.alive || b.hold || Math.abs(a.y - b.y) > 1.6) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.62 && d > 1e-4) {
        const push = (0.62 - d) / 2;
        moveBody(g.world, a, (-dx / d) * push, 0, (-dz / d) * push, 0, false);
        moveBody(g.world, b, (dx / d) * push, 0, (dz / d) * push, 0, false);
      }
    }
  }
}
