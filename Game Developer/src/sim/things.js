// The things of a level that can be handled: crates and barrels to carry, stack and stand on, bottles and glasses
// to shoot off a bar or to throw, chairs, the glass in the windows, a cart to roll along as cover. A pure step, as
// the rest of the game: the same things and the same keys give the same next things. The numbers are in
// src/data/things.js. A thing is a box that stands on its foot: (x, y, z) is the middle of its foot.
//
// Events pushed: lift, putDown, throw, noRoom, thud { speed }, crack (a window's first ball), smash (a thing
// broke), cartStart, cartStop.

import { moveBody, blockedAt, rayBox, raycast, gather, hits } from './collide.js';
import { mark } from './nav.js';
import { freeStar } from './stars.js';
import { lookDir } from './player.js';
import { THINGS, HANDLE as H } from '../data/things.js';
import { PLAYER as P } from '../data/player.js';
import { ENEMY_BODY as B } from '../data/enemies.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeThings(level) {
  return (level.things ?? []).map((s, i) => {
    const T = THINGS[s.kind];
    const t = {
      i,
      id: `t${i}`,
      thing: true,
      kind: s.kind,
      x: s.x,
      y: s.y,
      z: s.z,
      px: s.x, // where it was one step ago: the picture is drawn between the two
      py: s.y,
      pz: s.z,
      w: s.w,
      h: s.h,
      d: s.d,
      r: Math.min(s.w, s.d) / 2,
      x0: 0,
      y0: 0,
      z0: 0,
      x1: 0,
      y1: 0,
      z1: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      solid: !!T.solid,
      see: !!T.see && !(s.mirror && !s.clear),
      mirror: s.mirror ?? null, // an arch of the mirror house: nobody looks through it until it is broken, and one ball breaks it
      fixed: !!s.fixed, // it stands where it is for good and is drawn with its house: `house` its id, `no` its number in the plan
      house: s.house ?? null,
      no: s.no ?? -1,
      whole: i, // of a piece made of several boxes: the first of them, which has the health
      shelf: !!s.shelved,
      mat: T.mat,
      health: Math.min(T.health ?? 0, s.star ? STARRY : Infinity),
      alive: true,
      held: false,
      rest: true, // it lies still and is not looked at until something near it changes
      still: 0,
      spent: false, // it has struck somebody on this flight
      shelved: !!s.shelved || !!T.hangs, // it stands in a shelf or hangs on a wall: it never falls, it is shot or taken
      holds: s.holds ?? null, // what is inside a crate
      star: s.star ?? null, // the gold star in it (src/sim/stars.js)
      cracked: !!s.mirror, // a window's glass cracks at the first ball and falls at the second; a mirror falls at once
      hit: null, // where the first ball went through a window: [x, y, z]
      alongX: !!s.alongX,
      axis: s.axis ?? null, // a cart rolls along x or along z
      v: 0,
      rolled: 0,
      onGround: true,
      ground: null,
      hitWall: false,
      hitHead: false,
      cells: [], // the squares of the outlaws' way-finding it shuts
      seed: s.seed ?? i,
    };
    sync(t);
    return t;
  }).map((t, i, all) => {
    if (t.fixed) t.whole = all.findIndex((o) => o.fixed && o.house === t.house && o.no === t.no);
    return t;
  });
}

function sync(t) {
  t.x0 = t.x - t.w / 2;
  t.x1 = t.x + t.w / 2;
  t.y0 = t.y;
  t.y1 = t.y + t.h;
  t.z0 = t.z - t.d / 2;
  t.z1 = t.z + t.d / 2;
}

/** At the start of a game: the outlaws walk round what stands in their way. */
export function settle(g) {
  for (const t of g.things) shut(g, t);
}

function shut(g, t) {
  if (!t.alive || t.held || !t.solid || t.see) return;
  // It shuts every standing place where it would be in a man's way between his knee and his head.
  const r = g.nav.r;
  mark(g.nav, t.x0 - r, t.z0 - r, t.x1 + r, t.z1 + r, 1, t.cells, t.y0 - 1.69, t.y1 - 0.47);
}

function open(g, t) {
  if (!t.cells.length) return;
  for (const c of t.cells) g.nav.blocked[c] = 0;
  t.cells.length = 0;
  // The ones beside it keep their squares.
  for (const o of g.things) if (o !== t && o.rest && Math.abs(o.x - t.x) < 5 && Math.abs(o.z - t.z) < 5) shut(g, o);
}

/** Something changed here: what lies near is looked at again (what stood on it falls). */
function wake(g, x, z, r = 1.7) {
  for (const t of g.things) {
    if (!t.alive || !t.rest || t.held || t.shelved || t.fixed || t.kind === 'pane' || t.kind === 'cart') continue;
    if (Math.abs(t.x - x) > r || Math.abs(t.z - z) > r) continue;
    t.rest = false;
    t.still = 0;
  }
}

/** What a plan laid on a thing that is gone (a hat on a chair) falls now. S: where the thing stood and its size. */
function release(g, S) {
  for (const o of g.things) if (o.shelf && o.shelved && Math.abs(o.x - S.x) < S.w / 2 && Math.abs(o.z - S.z) < S.d / 2 && o.y > S.y - 0.05 && o.y < S.y + S.h + 0.1) o.shelved = false;
}

function toRest(g, t) {
  t.rest = true;
  t.still = 0;
  t.spent = false;
  t.vx = 0;
  t.vy = 0;
  t.vz = 0;
  t.px = t.x;
  t.py = t.y;
  t.pz = t.z;
  open(g, t);
  shut(g, t);
}

/** A sound an outlaw hears and goes to look at: the loudest of a step counts. */
function noise(g, x, z, r) {
  if (!r) return;
  if (!g.noise || g.noise.step !== g.step || g.noise.r < r) g.noise = { x, z, r, step: g.step };
}

function overlaps(t, x0, y0, z0, x1, y1, z1) {
  return t.x0 < x1 && t.x1 > x0 && t.y0 < y1 && t.y1 > y0 && t.z0 < z1 && t.z1 > z0;
}

/** api: { drop(kind, x, y, z), hurtEnemy(enemy, damage) } is the game's. Returns true: the thing broke. */
export function breakThing(g, t, events, api, by, at = null, way = null) {
  if (!t.alive) return false;
  // Did it stand still on something that does not move? Then what is left of it can stay where it stood.
  const stood = !t.held && (t.shelved || (t.onGround && Math.abs(t.vx) + Math.abs(t.vy) + Math.abs(t.vz) < 0.5)) && !(t.ground && t.ground.thing);
  t.alive = false;
  t.solid = false;
  if (t.held) {
    t.held = false;
    g.carry = null;
    g.player.burden = 0;
  }
  open(g, t);
  let S = t;
  if (t.fixed) {
    // Every box of it goes at once, and what it was is as big as all of them.
    const parts = g.things.filter((o) => o.fixed && o.whole === t.whole);
    const lo = (k) => Math.min(...parts.map((o) => o[k]));
    const hi = (k) => Math.max(...parts.map((o) => o[k]));
    const b = { x0: lo('x0'), y0: lo('y0'), z0: lo('z0'), x1: hi('x1'), y1: hi('y1'), z1: hi('z1') };
    S = { x: (b.x0 + b.x1) / 2, y: b.y0, z: (b.z0 + b.z1) / 2, w: b.x1 - b.x0, h: b.y1 - b.y0, d: b.z1 - b.z0 };
    for (const o of parts) {
      o.alive = false;
      o.solid = false;
      open(g, o);
    }
  }
  release(g, S);
  wake(g, S.x, S.z, Math.max(1.7, S.w / 2 + 0.5, S.d / 2 + 0.5));
  events.push({ type: 'smash', id: t.id, kind: t.kind, mat: t.mat, x: S.x, y: S.y, z: S.z, w: S.w, h: S.h, d: S.d, alongX: t.alongX, by, stood, ...(t.kind === 'pane' ? { hit: at, way } : {}), ...(t.fixed ? { house: t.house, no: t.no } : {}) });
  if (t.holds || t.star) {
    // What was in it lies on whatever was under it.
    const under = raycast(g.world, t.x, t.y + 0.05, t.z, 0, -1, 0, 12);
    const y = under ? t.y + 0.05 - under.t : t.y;
    if (t.holds) api.drop(t.holds, t.x, y, t.z);
    if (t.star) freeStar(g, g.pickups.find((k) => k.id === t.star), t.x, y, t.z, events);
  }
  noise(g, t.x, t.z, THINGS[t.kind].noise);
  return true;
}

/**
 * A ball, or a blow: `by` is who did it (shot, outlaw, throw, fall), `at` where it struck, `way` a unit along which it
 * went. Returns true when the thing broke.
 */
export function damageThing(g, t, amount, events, api, by, at = null, way = null) {
  if (!t.alive) return false;
  if (t.fixed && t.whole !== t.i) t = g.things[t.whole];
  const T = THINGS[t.kind];
  if (!T.health) return false;
  if (t.kind === 'pane') {
    // One ball, a hole and cracks round it; the next, or a blast close by, and it is out (Robin, 2026-12-29).
    if (!t.cracked && !(!at && amount >= H.blowsOut)) {
      t.cracked = true;
      t.hit = at;
      events.push({ type: 'crack', id: t.id, kind: t.kind, x: at ? at[0] : t.x, y: at ? at[1] : t.y + t.h / 2, z: at ? at[2] : t.z, by, way });
      noise(g, t.x, t.z, T.noise * 0.5);
      return false;
    }
    return breakThing(g, t, events, api, by, at, way);
  }
  t.health -= amount;
  if (t.health <= 0) return breakThing(g, t, events, api, by);
  // It stands, and shows what it has taken: `left` 1 whole, 0 gone.
  events.push({ type: 'worn', id: t.id, kind: t.kind, mat: t.mat, left: t.health / T.health, x: at ? at[0] : t.x, y: at ? at[1] : t.y + t.h / 2, z: at ? at[2] : t.z, by, ...(t.fixed ? { house: t.house, no: t.no } : {}) });
  return false;
}

const PAD = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0 };

/**
 * What a ball goes through on its way: glass, a bottle, a chair. Each is struck; the ball flies on. (dx, dy, dz) is
 * a unit, `maxT` how far the ball goes.
 */
export function shootSoft(g, ox, oy, oz, dx, dy, dz, maxT, damage, events, api, by) {
  let list = null;
  for (const t of g.things) {
    if (!t.alive || t.held || (t.solid && !t.see)) continue;
    // A bottle is a small mark: it is struck a finger's width off as well.
    const pad = t.w < 0.2 && t.d < 0.2 ? 0.035 : 0;
    PAD.x0 = t.x0 - pad;
    PAD.x1 = t.x1 + pad;
    PAD.y0 = t.y0;
    PAD.y1 = t.y1 + pad;
    PAD.z0 = t.z0 - pad;
    PAD.z1 = t.z1 + pad;
    const tt = rayBox(PAD, ox, oy, oz, dx, dy, dz, maxT, null);
    if (tt >= 0 && tt < maxT) (list ??= []).push([tt, t]);
  }
  if (!list) return;
  list.sort((a, b) => a[0] - b[0]);
  for (const [tt, t] of list) damageThing(g, t, damage, events, api, by, [ox + dx * tt, oy + dy * tt, oz + dz * tt], [dx, dy, dz]);
}

/** The thing E would pick up: the one the player looks at, within reach, with nothing in between. */
export function lookedAt(g) {
  const p = g.player;
  if (!p.alive || g.carry !== null) return null;
  const ex = p.x;
  const ey = p.y + p.eye;
  const ez = p.z;
  const [dx, dy, dz] = lookDir(p.yaw, p.pitch);
  const wall = raycast(g.world, ex, ey, ez, dx, dy, dz, H.reach);
  let best = null;
  let bt = wall ? wall.t : H.reach;
  if (wall && wall.box.thing && THINGS[wall.box.kind].carry && p.ground !== wall.box) best = wall.box;
  for (const t of g.things) {
    if (!t.alive || t.held || t.solid || !THINGS[t.kind].carry) continue;
    PAD.x0 = t.x0 - 0.07;
    PAD.x1 = t.x1 + 0.07;
    PAD.y0 = t.y0 - 0.03;
    PAD.y1 = t.y1 + 0.07;
    PAD.z0 = t.z0 - 0.07;
    PAD.z1 = t.z1 + 0.07;
    const tt = rayBox(PAD, ex, ey, ez, dx, dy, dz, bt, null);
    if (tt >= 0 && tt < bt) {
      bt = tt;
      best = t;
    }
  }
  return best ? { thing: best, dist: bt } : null;
}

/**
 * Where a man holds what he carries: in front of him, raised and lowered by where he looks. (x, y, z) his feet.
 * The picture uses it too, with where he is and looks at this very frame.
 */
export function holdAt(t, x, y, z, eye, yaw, pitch, pull = 1, out3 = [0, 0, 0]) {
  const c = H[THINGS[t.kind].carry];
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const out = P.radius + t.r + 0.02 + (c.out - 0.02) * pull;
  out3[0] = x - sin * out + cos * c.side * pull;
  out3[1] = clamp(y + eye - c.drop - t.h / 2 + Math.sin(pitch) * c.lift, y + 0.05, y + c.highest);
  out3[2] = z - cos * out - sin * c.side * pull;
  return out3;
}

function holdPoint(g, t, pull = 1) {
  const p = g.player;
  return holdAt(t, p.x, p.y, p.z, p.eye, p.yaw, p.pitch, pull);
}

function bodyIn(b, x, y, z, r, h) {
  return x + r > b.x - b.r && x - r < b.x + b.r && z + r > b.z - b.r && z - r < b.z + b.r && y < b.y + b.h && y + h > b.y;
}

function freeAt(g, t, x, y, z) {
  if (blockedAt(g.world, x, y, z, t.r, t.h)) return false;
  if (!THINGS[t.kind].solid) return true;
  if (bodyIn(g.player, x, y, z, t.r, t.h)) return false;
  for (const e of g.enemies) if (e.alive && bodyIn(e, x, y, z, t.r, t.h)) return false;
  return true;
}

/** A free place for what he carries: where he holds it, or the first free height above (onto what is there), or nearer to him. */
function findPlace(g, t) {
  for (const pull of [1, 0.5, 0]) {
    const [x, y, z] = holdPoint(g, t, pull);
    for (let up = 0; up <= 1.0001; up += 0.1) if (freeAt(g, t, x, y + up, z)) return [x, y + up, z];
  }
  return null;
}

/** The trunk or the barrel a gold star is in is opened: the star is over it, and the thing is a thing like any other. */
export function openBox(g, t, events) {
  const k = g.pickups.find((q) => q.id === t.star);
  t.star = null;
  events.push({ type: 'boxOpen', id: t.id, kind: t.kind, x: t.x, y: t.y, z: t.z });
  freeStar(g, k, t.x, t.y, t.z, events);
}

export function lift(g, t, events) {
  open(g, t);
  release(g, t);
  wake(g, t.x, t.z);
  t.held = true;
  t.solid = false;
  t.rest = false;
  t.shelved = false;
  t.spent = false;
  t.vx = 0;
  t.vy = 0;
  t.vz = 0;
  g.carry = t.i;
  g.weapons.reload = null; // a reload he was in the middle of is dropped
  g.player.burden = H[THINGS[t.kind].carry].slow;
  events.push({ type: 'lift', id: t.id, kind: t.kind });
}

function letGo(g, t, at) {
  t.held = false;
  t.solid = !!THINGS[t.kind].solid;
  t.rest = false;
  t.still = 0;
  t.x = at[0];
  t.y = at[1];
  t.z = at[2];
  t.px = t.x;
  t.py = t.y;
  t.pz = t.z;
  sync(t);
  g.carry = null;
  g.player.burden = 0;
  g.weapons.cool = Math.max(g.weapons.cool, H.after);
}

/** A crate set down half onto another is squared up on it, so a stack stands true and can be climbed. */
function square(g, t, at) {
  if (THINGS[t.kind].carry !== 'heavy') return at;
  let best = null;
  for (const o of g.things) {
    if (o === t || !o.alive || !o.rest || o.kind === 'cart' || THINGS[o.kind].carry !== 'heavy') continue;
    if (o.y1 > at[1] + 0.02 || o.y1 < at[1] - 0.35) continue;
    const dx = Math.abs(o.x - at[0]);
    const dz = Math.abs(o.z - at[2]);
    if (dx > (o.w + t.w) * 0.46 || dz > (o.d + t.d) * 0.46) continue;
    if (!best || dx + dz < best.d) best = { o, d: dx + dz };
  }
  if (best && freeAt(g, t, best.o.x, best.o.y1, best.o.z)) return [best.o.x, best.o.y1, best.o.z];
  return at;
}

/** E with his arms full: he puts it down. A brittle thing is set down on what is under his hand. */
export function putDown(g, events) {
  const t = g.things[g.carry];
  let at = findPlace(g, t);
  if (!at) {
    events.push({ type: 'noRoom', id: t.id, kind: t.kind });
    return false;
  }
  at = square(g, t, at);
  letGo(g, t, at);
  if (THINGS[t.kind].brittle) {
    moveBody(g.world, t, 0, -H.setDown, 0, 0, false);
    if (t.onGround) sync(t);
    else t.y = at[1];
    t.px = t.x;
    t.py = t.y;
    t.pz = t.z;
  }
  events.push({ type: 'putDown', id: t.id, kind: t.kind });
  return true;
}

/** Mouse 1 with his arms full: he throws it where he looks. */
export function throwIt(g, events) {
  const t = g.things[g.carry];
  const p = g.player;
  const at = findPlace(g, t);
  if (!at) {
    events.push({ type: 'noRoom', id: t.id, kind: t.kind });
    return false;
  }
  const c = H[THINGS[t.kind].carry];
  const [dx, dy, dz] = lookDir(p.yaw, p.pitch);
  letGo(g, t, at);
  t.vx = dx * c.speed + p.vx * 0.5;
  t.vy = dy * c.speed + c.up;
  t.vz = dz * c.speed + p.vz * 0.5;
  events.push({ type: 'throw', id: t.id, kind: t.kind });
  return true;
}

function fly(g, t, dt, events, api) {
  const T = THINGS[t.kind];
  t.px = t.x;
  t.py = t.y;
  t.pz = t.z;
  t.vy = Math.max(-P.maxFall, t.vy - P.gravity * dt);
  const flat = Math.hypot(t.vx, t.vz);
  const fall = -t.vy;
  const speed = Math.hypot(flat, t.vy);
  const fast = speed > H.hurtSpeed;
  if (fast) {
    // A window in its way gives, and so do the bottles, glasses, lamps and plates it flies through.
    const ax = Math.abs(t.vx * dt) + 0.02;
    const ay = Math.abs(t.vy * dt) + 0.02;
    const az = Math.abs(t.vz * dt) + 0.02;
    for (const o of g.things) if (o.alive && o !== t && !o.held && (o.kind === 'pane' || THINGS[o.kind].brittle) && overlaps(o, t.x0 - ax, t.y0 - ay, t.z0 - az, t.x1 + ax, t.y1 + ay, t.z1 + az)) breakThing(g, o, events, api, 'throw', [t.x, t.y + t.h / 2, t.z], [t.vx / speed, t.vy / speed, t.vz / speed]);
  }
  const was = t.solid;
  t.solid = false;
  moveBody(g.world, t, t.vx * dt, t.vy * dt, t.vz * dt, 0, false);
  t.solid = was;
  sync(t);
  if (fast && !t.spent) {
    for (const e of g.enemies) {
      if (!e.alive || !overlaps(t, e.x - B.bodyHalf, e.y, e.z - B.bodyHalf, e.x + B.bodyHalf, e.y + B.headTop, e.z + B.bodyHalf)) continue;
      t.spent = true;
      t.vx *= -0.2;
      t.vz *= -0.2;
      events.push({ type: 'thud', id: t.id, kind: t.kind, mat: t.mat, x: t.x, y: t.y, z: t.z, speed, on: 'outlaw' });
      api.hurtEnemy(e, (T.thrown ?? 0) * Math.min(1, speed / H[T.carry ?? 'heavy'].speed));
      if (T.brittle) return breakThing(g, t, events, api, 'throw');
      break;
    }
  }
  if (t.hitWall) {
    if (T.brittle && flat > H.breakSpeed) return breakThing(g, t, events, api, 'throw');
    if (flat > 1.5) events.push({ type: 'thud', id: t.id, kind: t.kind, mat: t.mat, x: t.x, y: t.y, z: t.z, speed: flat, on: 'wall' });
    t.vx = 0;
    t.vz = 0;
  }
  if (t.hitHead && t.vy > 0) t.vy = 0;
  if (t.onGround) {
    // Beside a train the land takes it away.
    if (Number.isFinite(g.level.gone) && t.y < g.level.gone) {
      t.alive = false;
      t.solid = false;
      events.push({ type: 'lost', id: t.id, kind: t.kind, x: t.x, y: t.y, z: t.z });
      return false;
    }
    if (T.brittle && fall > H.breakSpeed) return breakThing(g, t, events, api, flat > 1 ? 'throw' : 'fall');
    if (fall > 1.5) events.push({ type: 'thud', id: t.id, kind: t.kind, mat: t.mat, x: t.x, y: t.y, z: t.z, speed: fall, on: t.ground?.mat ?? 'ground' });
    t.vy = 0;
    const k = flat > 0 ? Math.max(0, flat - H.slide * dt) / flat : 0;
    t.vx *= k;
    t.vz *= k;
    if (flat * k < 0.05) {
      t.still += dt;
      if (t.still >= 0.2) toRest(g, t);
    } else t.still = 0;
  } else t.still = 0;
  if (t.y < -20) {
    t.alive = false;
    t.solid = false;
  }
  return false;
}

const NEAR = [];

function roll(g, t, input, dt, events) {
  const p = g.player;
  const ax = t.axis === 'x';
  // What stands on it rides along, and is drawn as smoothly as the cart is.
  const riders = [];
  for (const o of g.things) {
    if (o === t || !o.alive || o.held || !o.rest || o.ground !== t) continue;
    o.px = o.x;
    o.pz = o.z;
    riders.push(o);
  }
  // Is he at one of its ends, walking into it?
  let push = 0;
  if (p.alive && g.status === 'playing' && p.y < t.y1 - 0.2 && p.y + p.h > t.y0 + 0.2) {
    const side = ax ? p.z : p.x;
    if (side > (ax ? t.z0 : t.x0) - p.r * 0.4 && side < (ax ? t.z1 : t.x1) + p.r * 0.4) {
      let f = input.fwd || 0;
      let s = input.strafe || 0;
      const len = Math.hypot(f, s);
      if (len > 1) {
        f /= len;
        s /= len;
      }
      const sin = Math.sin(p.yaw);
      const cos = Math.cos(p.yaw);
      const want = ax ? -sin * f + cos * s : -cos * f - sin * s;
      const at = ax ? p.x : p.z;
      if (Math.abs(at - ((ax ? t.x0 : t.z0) - p.r)) < 0.1 && want > 0.3) push = want;
      else if (Math.abs(at - ((ax ? t.x1 : t.z1) + p.r)) < 0.1 && want < -0.3) push = want;
    }
  }
  if (push) t.v += clamp(push * H.cartSpeed * (p.crouching ? 0.75 : 1) - t.v, -H.cartPush * dt, H.cartPush * dt);
  else t.v -= clamp(t.v, -H.cartRoll * dt, H.cartRoll * dt);
  t.px = t.x;
  t.pz = t.z;
  const stop = (hit) => {
    if (hit && Math.abs(t.v) > 0.8) events.push({ type: 'thud', id: t.id, kind: t.kind, mat: t.mat, x: t.x, y: t.y, z: t.z, speed: Math.abs(t.v), on: 'wall' });
    t.v = 0;
    if (t.rest) return;
    t.rest = true;
    shut(g, t);
    events.push({ type: 'cartStop', id: t.id });
  };
  if (Math.abs(t.v) < 0.02) return stop(false);
  const step = t.v * dt;
  const mx = ax ? step : 0;
  const mz = ax ? 0 : step;
  // Is the way free of walls, of things, of people?
  const near = gather(g.world, t.x0 + mx, t.z0 + mz, t.x1 + mx, t.z1 + mz, NEAR);
  for (let k = 0; k < near.length; k++) if (near[k] !== t && hits(near[k], t.x0 + mx, t.y0, t.z0 + mz, t.x1 + mx, t.y1, t.z1 + mz)) return stop(true);
  const inWay = (b) => b.x + b.r > t.x0 + mx && b.x - b.r < t.x1 + mx && b.z + b.r > t.z0 + mz && b.z - b.r < t.z1 + mz && b.y < t.y1 && b.y + b.h > t.y0 + 0.05;
  if (p.alive && inWay(p)) return stop(true);
  for (const e of g.enemies) if (e.alive && inWay(e)) return stop(true);
  if (t.rest) {
    t.rest = false;
    open(g, t);
    events.push({ type: 'cartStart', id: t.id });
  }
  t.x += mx;
  t.z += mz;
  t.rolled += step;
  sync(t);
  for (const o of riders) {
    o.x += mx;
    o.z += mz;
    sync(o);
  }
  if (p.alive && p.ground === t) moveBody(g.world, p, mx, 0, mz, P.stepHeight, false);
}

/** One step of every thing that is not lying still. `input` is the player's keys (he pushes the cart with them). */
export function stepThings(g, input, dt, events, api) {
  const p = g.player;
  if (g.carry !== null) {
    const t = g.things[g.carry];
    if (!p.alive) letGo(g, t, [t.x, t.y, t.z]);
    else {
      t.px = t.x;
      t.py = t.y;
      t.pz = t.z;
      [t.x, t.y, t.z] = holdPoint(g, t);
      sync(t);
    }
  }
  for (const t of g.things) {
    if (!t.alive || t.held || t.kind === 'pane') continue;
    if (t.kind === 'cart') roll(g, t, input, dt, events);
    else if (!t.rest) fly(g, t, dt, events, api);
  }
}
/** What a thing with a gold star in it takes: two balls, not nine (Robin, 2026-12-28, did not find the one in the hotel's trunk). */
const STARRY = 60;

