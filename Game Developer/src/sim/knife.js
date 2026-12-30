// The bowie knife: a cut at arm's length, and the knife thrown (Robin, 2026-12-24: "knife (throw with right
// click)"). Pure, as the rest of the rules. The numbers are in src/data/weapons.js (WEAPONS.knife and KNIFE).
//
// A thrown knife is a small thing with a place and a speed. It flies where he looked, drops a little, breaks the
// glass in its way, and ends in a man (it stays in him until he is down, then lies by him), in wood or dirt (it
// sticks), or against stone, adobe or iron (it rings off and falls). Where it sticks or lies it is taken back by
// walking over it. If what it sticks in or lies on moves, opens or breaks, it falls to what is under it.
//
// g.knives: [{ id, state: 'fly' | 'in' | 'stuck' | 'lie', x, y, z (its point), dx, dy, dz (the way its point
// looks), nx, ny, nz (the face it is in), on (the door or thing it is in or on), in (the outlaw it is in) }].
// Events pushed: knifeThrown { id, origin, dir }, knifeHit { id, kind: 'enemy' | 'head' | 'world', point, dir,
// normal, mat, on, stuck, enemy, killed, damage }, knifeFell { id, x, y, z }, pickup (taken back).

import { raycast, rayBox, clearLine } from './collide.js';
import { shootSoft, damageThing } from './things.js';
import { dig } from './snow.js';
import { shapeOf, bodyBox, headBox } from './shape.js';
import { AMBUSH, KNIFE, WEAPONS } from '../data/weapons.js';
import { ENEMY_BODY as B } from '../data/enemies.js';
import { PICKUP_REACH } from '../data/things.js';

const BOX = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function noise(g, x, z, r) {
  if (!r) return;
  if (!g.noise || g.noise.step !== g.step || g.noise.r < r) g.noise = { x, z, r, step: g.step };
}

/** A stroke with a broom or an anchor sends a man who stays on his feet a step back (src/sim/enemies.js moves him). */
function push(e, x, z, speed) {
  if (e.fight || e.peaceful) return;
  const d = Math.hypot(e.x - x, e.z - z) || 1;
  e.shove = { t: 0.22, vx: ((e.x - x) / d) * speed, vz: ((e.z - z) / d) * speed };
}

/** The men within reach of a stroke and within its arc, the one nearest the middle of the look first: [{ e, at }]. */
function before(g, origin, dir, spec) {
  const [ox, oy, oz] = origin;
  const [dx, dy, dz] = dir;
  const level = Math.hypot(dx, dz) || 1e-6;
  const least = Math.cos((spec.arc * Math.PI) / 180);
  const men = [];
  for (const e of g.enemies) {
    if (!e.alive || e.hid) continue;
    const fx = e.x - ox;
    const fz = e.z - oz;
    const flat = Math.hypot(fx, fz);
    if (flat - B.bodyHalf > spec.reach) continue;
    // The height at which the line of the look meets him, kept on his body.
    const ty = clamp(oy + (dy / level) * flat, e.y + 0.25, e.y + shapeOf(e).top - 0.03);
    const fy = ty - oy;
    const d = Math.hypot(flat, fy) || 1e-6;
    if (d - B.bodyHalf > spec.reach) continue;
    const dot = (fx * dx + fy * dy + fz * dz) / d;
    if (dot < least) continue;
    if (!clearLine(g.world, ox, oy, oz, e.x, ty, e.z)) continue;
    const k = Math.max(0, flat - B.bodyHalf) / (flat || 1);
    men.push({ e, dot, at: [ox + fx * k, ty, oz + fz * k] });
  }
  return men.sort((a, b) => b.dot - a.dot);
}

/** The anchor comes down: everybody within its ring, on his floor and with no wall between, whichever way he looks. */
function round(g, origin, spec) {
  const [ox, , oz] = origin;
  const p = g.player;
  const men = [];
  for (const e of g.enemies) {
    if (!e.alive || e.hid || Math.abs(e.y - p.y) > 1.2) continue;
    const d = Math.hypot(e.x - ox, e.z - oz);
    if (d > spec.ring || !clearLine(g.world, ox, p.y + 0.6, oz, e.x, e.y + 0.6, e.z)) continue;
    const k = Math.max(0, d - B.bodyHalf) / (d || 1);
    men.push({ e, dot: -d, at: [ox + (e.x - ox) * k, e.y + 0.8, oz + (e.z - oz) * k] });
  }
  return men.sort((a, b) => b.dot - a.dot);
}

/**
 * A cut, a stab, a sweep. The man within reach who stands nearest the middle of the look is struck, or all of them (`spec.all`,
 * `spec.ring`: then the others are in `more`); with nobody there, the glass, the bottle or the thing the blade meets. A cut is a
 * cut: it does the same high or low (looking level he would always cut at the head). What a man who lives does then: `down` seconds
 * on the ground, drawn here (`drag`) or thrown back (`shove`). api.strike(enemy, damage, head, quiet, unseen) → killed is the game's.
 * Returns a hit in the shape of a ball's: { kind: 'none' | 'world' | 'enemy' | 'head', point, ..., more: [hits] }.
 */
export function slash(g, origin, dir, W, spec, events, api) {
  const [ox, oy, oz] = origin;
  const [dx, dy, dz] = dir;
  if (spec.noise) noise(g, ox, oz, spec.noise);
  const men = spec.ring ? round(g, origin, spec) : before(g, origin, dir, spec);
  const hits = (spec.all || spec.ring ? men : men.slice(0, 1)).map(({ e, at }) => {
    // A man on the ground is as easy as one who looks the other way.
    const easy = e.wasUnaware || e.down > 0;
    const damage = spec.damage * (easy ? spec.ambush : 1);
    const killed = api.strike(e, damage, false, true, easy);
    if (!killed && spec.down) api.trip(e, spec.down, spec.drag ?? (spec.shove ? -spec.shove : undefined), spec.near);
    else if (!killed && spec.shove) push(e, ox, oz, spec.shove);
    return { kind: 'enemy', point: at, enemy: e.id, killed, damage };
  });
  // A stroke that takes everybody before him goes on into the things among them.
  if (hits.length && !spec.ring && !(spec.all && spec.things > 100)) return hits.length > 1 ? { ...hits[0], more: hits.slice(1) } : hits[0];
  if (spec.ring || hits.length) for (const t of g.things) if (t.alive && !t.held && Math.abs(t.y - g.player.y) < 1.2 && Math.hypot(t.x - ox, t.z - oz) < (spec.ring ?? spec.reach) * 0.75 && (spec.ring || (t.x - ox) * dx + (t.z - oz) * dz > 0)) damageThing(g, t, spec.things, events, api, 'cut', [t.x, t.y + t.h / 2, t.z]);
  if (hits.length) return hits.length > 1 ? { ...hits[0], more: hits.slice(1) } : hits[0];
  const wall = raycast(g.world, ox, oy, oz, dx, dy, dz, spec.reach);
  // A drift is struck as high as it once lay: half dug away, a blow over its top still goes into it.
  const deep = spec.digs ? driftBefore(g, ox, oy, oz, dx, dy, dz, wall && wall.box.fall !== 'snow' ? wall.t + 0.05 : spec.reach + 0.8) : null; // (its soft foot lies nearer than its middle)
  if (deep) {
    const point = [ox + dx * deep.t, Math.min(oy + dy * deep.t, deep.d.y1), oz + dz * deep.t];
    dig(g, deep.d, events, point);
    const side = Math.sign(deep.d.alongX ? oz - deep.d.cz : ox - deep.d.cx) || 1;
    return { kind: 'world', point, normal: deep.d.alongX ? [0, 0.4, side] : [side, 0.4, 0], mat: 'snow', on: deep.d.id, broke: false };
  }
  const t = wall ? wall.t : spec.reach;
  shootSoft(g, ox, oy, oz, dx, dy, dz, t, spec.things, events, api, 'cut');
  const point = [ox + dx * t, oy + dy * t, oz + dz * t];
  if (!wall) return { kind: 'none', point };
  const b = wall.box;
  const broke = b.thing ? damageThing(g, b, spec.things, events, api, 'cut', point) : false;
  return { kind: 'world', point, normal: [wall.nx, wall.ny, wall.nz], mat: b.mat, on: b.id ?? null, broke };
}

function driftBefore(g, ox, oy, oz, dx, dy, dz, reach) {
  for (const d of g.doors) {
    if (d.fall !== 'snow' || d.open) continue;
    Object.assign(BOX, { x0: d.x0, x1: d.x1, y0: d.y0, y1: d.y0 + d.height, z0: d.z0, z1: d.z1 });
    const t = rayBox(BOX, ox, oy, oz, dx, dy, dz, reach, null);
    if (t >= 0) return { d, t };
  }
  return null;
}

/** The knife leaves the hand, from the eye, the way he looks. */
export function throwKnife(g, origin, dir, W, spec, events) {
  g.knifeN += 1;
  if (g.weapons.free && g.knives.length >= 12) g.knives[0].state = 'gone'; // where they cost nothing the oldest goes
  const k = {
    id: `k${g.knifeN}`,
    state: 'fly',
    t: 0, // seconds in the air
    wait: 0, // seconds until it can be taken back
    x: origin[0],
    y: origin[1] - 0.1,
    z: origin[2],
    px: origin[0],
    py: origin[1] - 0.1,
    pz: origin[2],
    vx: dir[0] * KNIFE.speed,
    vy: dir[1] * KNIFE.speed + KNIFE.lift,
    vz: dir[2] * KNIFE.speed,
    dx: dir[0],
    dy: dir[1],
    dz: dir[2],
    nx: 0,
    ny: 1,
    nz: 0,
    on: null,
    ax: 0, // where the thing it is in stood, to know when it has moved
    ay: 0,
    az: 0,
    in: null,
    lx: 0, // where it is in a man, in his own measure, so it turns as he turns
    ly: 0,
    lz: 0,
    ldx: 0,
    ldy: 0,
    ldz: 1,
    damage: spec.damage,
  };
  g.knives.push(k);
  events.push({ type: 'knifeThrown', id: k.id, origin: [k.x, k.y, k.z], dir: [dir[0], dir[1], dir[2]] });
}

/** Every knife out of the hand, one step on. */
export function stepKnives(g, dt, events, api) {
  if (!g.knives.length) return;
  const p = g.player;
  const w = g.weapons;
  let gone = false;
  for (const k of g.knives) {
    k.px = k.x;
    k.py = k.y;
    k.pz = k.z;
    if (k.state === 'fly') fly(g, k, dt, events, api);
    else if (k.state === 'in') ride(g, k, events);
    else if (k.on !== null) hold(g, k, events);
    if (k.state === 'stuck' || k.state === 'lie') {
      k.wait -= dt;
      const near = Math.hypot(p.x - k.x, p.z - k.z) <= PICKUP_REACH && k.y < p.y + KNIFE.high && k.y > p.y - 0.4;
      if (k.wait <= 0 && p.alive && near && w.mag.knife < WEAPONS.knife.mag) {
        k.state = 'taken';
        w.mag.knife += 1;
        w.owned.knife = true;
        events.push({ type: 'pickup', id: k.id, kind: 'knife', text: WEAPONS.knife.name });
      }
    }
    if (k.state === 'taken' || k.state === 'gone') gone = true;
  }
  if (gone) g.knives = g.knives.filter((k) => k.state !== 'taken' && k.state !== 'gone');
}

function fly(g, k, dt, events, api) {
  k.t += dt;
  if (k.t > KNIFE.life) {
    k.state = 'gone';
    return;
  }
  k.vy -= (k.t < KNIFE.flat ? KNIFE.drop : KNIFE.fall) * dt;
  const sx = k.vx * dt;
  const sy = k.vy * dt;
  const sz = k.vz * dt;
  const len = Math.hypot(sx, sy, sz) || 1e-6;
  const dx = sx / len;
  const dy = sy / len;
  const dz = sz / len;
  k.dx = dx;
  k.dy = dy;
  k.dz = dz;
  const wall = raycast(g.world, k.x, k.y, k.z, dx, dy, dz, len);
  let best = wall ? wall.t : len;
  let who = null;
  let head = false;
  for (const e of g.enemies) {
    if (!e.alive || e.hid) continue;
    let t = rayBox(bodyBox(e, BOX), k.x, k.y, k.z, dx, dy, dz, best, null);
    if (t >= 0 && t < best) {
      best = t;
      who = e;
      head = false;
    }
    if (!headBox(e, BOX)) continue;
    t = rayBox(BOX, k.x, k.y, k.z, dx, dy, dz, best, null);
    if (t >= 0 && t < best) {
      best = t;
      who = e;
      head = true;
    }
  }
  // A pane of glass or a bottle in its way breaks, and it flies on.
  shootSoft(g, k.x, k.y, k.z, dx, dy, dz, best, KNIFE.soft, events, api, 'throw');
  const point = [k.x + dx * best, k.y + dy * best, k.z + dz * best];
  if (who) {
    let damage = k.damage * (head ? WEAPONS.knife.head : 1);
    const unseen = who.state !== 'combat';
    if (unseen) damage *= AMBUSH;
    // In his own measure, before he is struck and turns.
    const c = Math.cos(who.yaw);
    const s = Math.sin(who.yaw);
    const ox = point[0] - who.x;
    const oz = point[2] - who.z;
    k.lx = ox * c - oz * s;
    k.lz = ox * s + oz * c;
    k.ly = point[1] - who.y;
    k.ldx = dx * c - dz * s;
    k.ldz = dx * s + dz * c;
    k.ldy = dy;
    k.in = who.id;
    k.state = 'in';
    k.x = point[0];
    k.y = point[1];
    k.z = point[2];
    const killed = api.strike(who, damage, head, true, unseen);
    events.push({ type: 'knifeHit', id: k.id, kind: head ? 'head' : 'enemy', point, dir: [dx, dy, dz], enemy: who.id, killed, damage });
    return;
  }
  if (wall) {
    const b = wall.box;
    // Into the land beside a train: it is gone with the land.
    if (Number.isFinite(g.level.gone) && point[1] < g.level.gone) {
      k.state = 'gone';
      return;
    }
    const normal = [wall.nx, wall.ny, wall.nz];
    const stuck = KNIFE.sticks.includes(b.mat);
    const on = b.id ?? null;
    k.x = point[0];
    k.y = point[1];
    k.z = point[2];
    noise(g, k.x, k.z, stuck ? KNIFE.noiseWood : KNIFE.noiseHard);
    events.push({ type: 'knifeHit', id: k.id, kind: 'world', point, dir: [dx, dy, dz], normal, mat: b.mat, on, stuck });
    if (stuck) {
      k.state = 'stuck';
      k.nx = normal[0];
      k.ny = normal[1];
      k.nz = normal[2];
      k.on = on;
      if (on !== null) {
        k.ax = b.x0;
        k.ay = b.y0;
        k.az = b.z0;
      }
      k.wait = KNIFE.wait;
    } else lie(g, k, point[0] + normal[0] * 0.15, point[1] + Math.max(0, normal[1]) * 0.05, point[2] + normal[2] * 0.15, events);
    return;
  }
  k.x += sx;
  k.y += sy;
  k.z += sz;
}

/** In a man: it goes where he goes. When he is down it lies by him. */
function ride(g, k, events) {
  const e = g.enemies.find((o) => o.id === k.in);
  if (!e || !e.alive) {
    if (e) lie(g, k, e.x + 0.35, e.y + 0.3, e.z + 0.2, events);
    else lie(g, k, k.x, k.y, k.z, events);
    return;
  }
  const c = Math.cos(e.yaw);
  const s = Math.sin(e.yaw);
  k.x = e.x + k.lx * c + k.lz * s;
  k.z = e.z - k.lx * s + k.lz * c;
  k.y = e.y + k.ly;
  k.dx = k.ldx * c + k.ldz * s;
  k.dz = -k.ldx * s + k.ldz * c;
  k.dy = k.ldy;
}

/** What it sticks in or lies on has moved, opened or broken: it falls. */
function hold(g, k, events) {
  const b = g.dyn.find((o) => o.id === k.on);
  if (b && b.solid && (b.alive ?? true) && !b.held && Math.abs(b.x0 - k.ax) + Math.abs(b.y0 - k.ay) + Math.abs(b.z0 - k.az) < 0.01) return;
  lie(g, k, k.x + k.nx * 0.12, k.y, k.z + k.nz * 0.12, events);
}

/** It falls to whatever is under (x, y, z) and lies there, flat. */
function lie(g, k, x, y, z, events) {
  const under = raycast(g.world, x, y + 0.05, z, 0, -1, 0, 40);
  k.x = x;
  k.z = z;
  k.y = under ? y + 0.05 - under.t : y;
  if (Number.isFinite(g.level.gone) && k.y < g.level.gone) {
    k.state = 'gone';
    return;
  }
  k.state = 'lie';
  k.in = null;
  k.on = under && under.box.id !== undefined ? under.box.id : null;
  if (k.on !== null) {
    k.ax = under.box.x0;
    k.ay = under.box.y0;
    k.az = under.box.z0;
  }
  k.wait = KNIFE.wait;
  k.nx = 0;
  k.ny = 1;
  k.nz = 0;
  const f = Math.hypot(k.dx, k.dz);
  if (f > 0.05) {
    k.dx /= f;
    k.dz /= f;
  } else {
    k.dx = 1;
    k.dz = 0;
  }
  k.dy = 0;
  events.push({ type: 'knifeFell', id: k.id, x: k.x, y: k.y, z: k.z });
}
