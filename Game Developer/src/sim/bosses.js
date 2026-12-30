// The wanted men's own fights (Robin, 2026-12-27; the numbers and who does what: src/data/bosses.js). An outlaw with a
// `fight` is first asked here what he wants to do in this step; when this says nothing he fights as any outlaw does
// (src/sim/enemies.js). And what they throw: dynamite and barrels in the air (g.flying), steam (g.clouds). Pure, as
// the rest of the rules.
//
// What he is doing stands on the man himself, for the picture: e.act (a word or null: duel, reload, throw, snuff,
// valve, whistle, raise, charge, spent, lift, slam, laugh) and e.actK (0 to 1, how far it has come).
//
// Events pushed: boss { what, id, x, y, z, text }, blast { kind, x, y, z, r }, steam { x, y, z, r, time },
// lampsOut { x, y, z, r }, slam { x, y, z, r }, thrown { id, kind, x, y, z }.

import { meetsMan, spill, stepFires } from './oil.js';
import { rocketMeets, stepStanding } from './rockets.js';
import { raycast, clearLine, moveBody } from './collide.js';
import { findPath } from './nav.js';
import { range } from './rand.js';
import { damageThing, shootSoft } from './things.js';
import { FIGHTS, FLYING, STEAM } from '../data/bosses.js';
import { ENEMIES, ENEMY_BODY as B, DIFFICULTY } from '../data/enemies.js';
import { WEAPONS } from '../data/weapons.js';
import { layTrap } from './snow.js';
import { springOpen } from './doors.js';
import { openSluice, waterTo } from './flood.js';

const harm = (g) => (DIFFICULTY[g.difficulty] ?? DIFFICULTY.normal).damage;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** His fight as it stands at the start, from the level's `fight` ({ kind, posts }), or null. */
export function makeFight(spec) {
  if (!spec) return null;
  return { kind: spec.kind, posts: spec.posts ?? [], via: spec.via ?? null, opens: spec.opens ?? [], to: spec.to ?? 'the next house', phase: 0, due: false, hold: null, begun: false, run: null, at: -1, been: [], cool: 0, slamCool: 0, rounds: 0, left: 0, more: 0, dark: false, inside: false, room: null, laughT: 0, mark: 0, way: [0, 0], struck: false, where: null };
}

/** What a hit does to a wanted man: more while he is open, and never past the next thing he has to show. */
export function fightHurt(e, damage) {
  const f = e.fight;
  const F = FIGHTS[f.kind];
  if (e.act === 'reload' || e.act === 'spent' || e.act === 'duel' || e.act === 'step' || e.act === 'drip' || e.under) damage *= F.open;
  if (F.most && f.begun && !e.under) damage = Math.min(damage, Math.max(0, e.health - (f.left - F.most))); // no more than this while he is up, however near one stands
  const next = f.hold ?? F.phases[f.phase];
  if (next === undefined) return damage;
  const room = e.health - next * e.max;
  if (damage < room) return damage;
  if (f.hold === null) {
    if (F.keep) f.hold = F.phases[f.phase] - F.keep; // until he has done it, and is where he wants to be
    f.phase += 1;
    f.due = true;
  }
  return Math.max(0, room);
}

/** He has fired: the next of the row follows at once, or his gun is empty. */
export function fightFired(e, events) {
  const f = e.fight;
  if (f.kind === 'snow' || f.kind === 'coffins' || f.kind === 'diver') {
    begin(e, 'reload', FIGHTS[f.kind].reload);
    tell(e, 'load', events);
  }
  if (f.kind !== 'duel') return;
  const F = f.phase > 0 ? { ...FIGHTS.duel, ...FIGHTS.duel.late } : FIGHTS.duel;
  f.rounds -= 1;
  f.left = f.left > 0 ? f.left - 1 : F.burst - 1;
  if (f.left > 0 && f.rounds > 0) {
    e.aiming = true;
    e.aimT = F.gap;
  } else f.left = 0;
}

/** How good this shot is against his first: a row of shots strays. */
export const fightAim = (e) => (e.fight.kind === 'duel' && e.fight.left > 0 ? FIGHTS.duel.follow : 1);

function begin(e, name, len) {
  e.act = name;
  e.actT = 0;
  e.actK = 0;
  e.actLen = len;
  e.aiming = false;
}

function end(e) {
  e.act = null;
  e.actK = 0;
  e.cool = Math.max(e.cool, 0.4);
}

function tell(e, what, events) {
  const text = FIGHTS[e.fight.kind].says?.[what];
  events.push({ type: 'boss', what, id: e.id, x: e.x, y: e.y, z: e.z, text: text ? words(e, text) : null });
}

const words = (e, text) => text.replace('%s', e.name).replace('%to', e.fight.to);

/** Off to another of his places: from now on that is his post. */
function runTo(e, i, via = null) {
  const f = e.fight;
  f.run = { t: 0, via };
  f.at = i;
  f.been[i] = (f.been[i] ?? 0) + 1;
  const q = f.posts[i];
  e.homeX = q.x;
  e.homeY = q.y;
  e.homeZ = q.z;
  e.homeYaw = q.yaw;
  e.leash = FIGHTS[f.kind].leash;
  e.aiming = false;
  e.path = null;
  e.repathT = 0;
}

const sees = (g, x, y, z) => clearLine(g.world, g.player.x, g.player.y + g.player.eye, g.player.z, x, y + 1.2, z);

/** On his way there: the order for his legs, or null when he has come. One who is stuck is put there, out of sight. */
function running(g, e, F, dt) {
  const r = e.fight.run;
  const q = e.fight.posts[e.fight.at];
  r.t += dt;
  // First by the way round he likes (out behind the curtain), then on to the place itself.
  if (r.via && (Math.hypot(r.via.x - e.x, r.via.z - e.z) < 1 || r.t > F.lost * 0.6)) r.via = null;
  const late = r.t > F.lost * 2.5 || (r.t > F.lost && !sees(g, e.x, e.y, e.z) && !sees(g, q.x, q.y, q.z));
  if (late) {
    e.x = e.px = q.x;
    e.y = e.py = q.y;
    e.z = e.pz = q.z;
    e.vy = 0;
  }
  if (late || (Math.hypot(q.x - e.x, q.z - e.z) < 0.6 && Math.abs(q.y - e.y) < 1)) {
    e.fight.run = null;
    e.fight.hold = null;
    e.path = null;
    return null;
  }
  const to = r.via ?? q;
  return { tx: to.x, tz: to.z, ty: to.y, speed: F.run, byPath: true, keep: true };
}

const lengthOf = (path, x, z) => {
  let n = 0;
  for (const [bx, bz] of path) {
    n += Math.hypot(bx - x, bz - z);
    [x, z] = [bx, bz];
  }
  return n;
};

/** Farther than this from the player, along the way there, a place is worth less with every metre: he hides, he does not leave (Robin, 2026-12-28). */
const REACHED = 16;

/** Of his places, the one that is out of the player's reach but not far, near for him, not past the player, and where he has not been. */
function nextPost(g, e) {
  const f = e.fight;
  const p = g.player;
  let best = f.at;
  let top = -Infinity;
  for (let i = 0; i < f.posts.length; i++) {
    if (i === f.at) continue;
    const q = f.posts[i];
    const his = findPath(g.nav, e.x, e.y, e.z, q.x, q.y, q.z, 60000);
    const theirs = findPath(g.nav, p.x, p.y, p.z, q.x, q.y, q.z, 60000);
    if (!his) continue;
    let past = 0;
    let [ax, az] = [e.x, e.z];
    for (const [bx, bz] of his) {
      const l2 = (bx - ax) ** 2 + (bz - az) ** 2;
      const k = l2 > 0 ? clamp(((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / l2, 0, 1) : 0;
      if (Math.hypot(ax + (bx - ax) * k - p.x, az + (bz - az) * k - p.z) < 1.6 && Math.abs(p.y - e.y) < 2) past = 30;
      [ax, az] = [bx, bz];
    }
    const off = theirs ? lengthOf(theirs, p.x, p.z) : REACHED;
    const score = Math.min(REACHED, off) - Math.max(0, off - REACHED) * 0.8 - lengthOf(his, e.x, e.z) * 0.3 - past - (f.been[i] ?? 0) * 7;
    if (score > top) {
      top = score;
      best = i;
    }
  }
  return best;
}

/** Which coffin he comes out of: not the one he went into, not under the player's nose, one of the three best. */
function lidFor(g, e) {
  const f = e.fight;
  const p = g.player;
  const list = f.posts.map((q, i) => {
    const d = Math.hypot(q.x - p.x, q.z - p.z);
    // Behind him rather than before him, and where he can be shot from.
    const ahead = (-Math.sin(p.yaw) * (q.x - p.x) - Math.cos(p.yaw) * (q.z - p.z)) / (d || 1);
    return { i, bad: (i === f.at ? 50 : 0) + (d < 3.5 ? 40 : 0) + Math.max(0, d - 13) * 2 + ahead * 3 + (sees(g, q.x, q.y, q.z) ? 0 : 8) + (f.been[i] ?? 0) };
  });
  list.sort((a, b) => a.bad - b.bad || a.i - b.i);
  const { i } = list[Math.min(list.length - 1, Math.floor(range(g.rng, 0, 2.999)))];
  f.been[i] = (f.been[i] ?? 0) + 2;
  return i;
}

/** Which roof he comes up on: over where the water will stand, in the player's sight, neither under his nose nor far off. */
function roofFor(g, e) {
  const f = e.fight;
  const p = g.player;
  const top = waterTo(g) + 0.15;
  const list = [];
  f.posts.forEach((q, i) => {
    if (q.y < top) return;
    const d = Math.hypot(q.x - p.x, q.z - p.z);
    list.push({ i, bad: (i === f.at ? 60 : 0) + (d < 5 ? 40 : 0) + Math.max(0, d - 16) * 2 + (sees(g, q.x, q.y, q.z) ? 0 : 12) + (f.been[i] ?? 0) * 3 });
  });
  list.sort((a, b) => a.bad - b.bad || a.i - b.i);
  const { i } = list[Math.min(list.length - 1, Math.floor(range(g.rng, 0, 2.5)))];
  f.been[i] = (f.been[i] ?? 0) + 1;
  return i;
}

/** Throws a thing from over his head to a place, in a bow that comes down there. */
function launch(g, e, kind, tx, ty, tz, events, dropped = false) {
  const K = FLYING[kind];
  g.flyN += 1;
  const x = e.x - Math.sin(e.yaw) * 0.45;
  const z = e.z - Math.cos(e.yaw) * 0.45;
  const y = e.y + (dropped ? 1 : 1.95);
  const flat = Math.hypot(tx - x, tz - z);
  const t = clamp(flat / K.speed, 0.35, K.most);
  const k = dropped ? 0 : 1 / t;
  const o = { id: `f${g.flyN}`, kind, by: e.id, x, y, z, px: x, py: y, pz: z, vx: (tx - x) * k, vy: dropped ? 0.5 : (ty - y + 0.5 * K.g * t * t) / t, vz: (tz - z) * k, t: 0, fuse: dropped ? K.fuse * 0.55 : K.fuse, lies: false };
  g.flying.push(o);
  events.push({ type: 'thrown', id: o.id, kind, x, y, z });
}

/** The player's stick leaves his hand, `fuse` seconds before it goes off. */
export function throwStick(g, origin, dir, fuse, events) {
  const S = WEAPONS.dynamite.primary;
  g.flyN += 1;
  const p = g.player;
  const x = origin[0] + dir[0] * 0.3;
  const y = origin[1] - 0.1 + dir[1] * 0.3;
  const z = origin[2] + dir[2] * 0.3;
  // His own run goes with it.
  const o = { id: `f${g.flyN}`, kind: 'stick', by: 'player', x, y, z, px: x, py: y, pz: z, vx: dir[0] * S.speed + p.vx * 0.6, vy: dir[1] * S.speed + S.up, vz: dir[2] * S.speed + p.vz * 0.6, t: FLYING.stick.fuse - fuse, fuse: FLYING.stick.fuse, lies: false };
  g.flying.push(o);
  events.push({ type: 'thrown', id: o.id, kind: 'stick', x, y, z });
  return o;
}

/** He lays one down before his feet, not lit: it waits for a ball or another blast. */
export function layStick(g, events) {
  const p = g.player;
  g.flyN += 1;
  const d = p.r + 0.35;
  let x = p.x - Math.sin(p.yaw) * d;
  let z = p.z - Math.cos(p.yaw) * d;
  if (raycast(g.world, p.x, p.y + 0.3, p.z, -Math.sin(p.yaw), 0, -Math.cos(p.yaw), d + 0.1)) {
    x = p.x;
    z = p.z;
  }
  const y = p.y + 0.35;
  g.flying.push({ id: `f${g.flyN}`, kind: 'stick', by: 'player', x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, t: 0, fuse: Infinity, lies: false, laid: true });
  events.push({ type: 'stickLaid', id: `f${g.flyN}`, x, y: p.y, z });
}

const FIGHT = {
  duel(g, e, f, F, dt, events, api, s, done) {
    if (!f.begun) {
      f.begun = true;
      f.rounds = F.rounds;
      if (e.health === e.max && e.hasLos && s.flat < F.near) {
        begin(e, 'duel', F.wait);
        tell(e, 'duel', events);
      }
    }
    if (e.act === 'duel') {
      const drawn = g.noise && g.noise.step === g.step;
      if (!done() && !drawn && e.health === e.max && e.hasLos) return { face: s.face };
      end(e);
      e.aiming = true;
      e.aimT = F.draw;
    }
    if (f.due) {
      f.due = false;
      f.rounds = F.rounds;
      f.left = 0;
      if (e.act) end(e);
      tell(e, 'angry', events);
    }
    if (f.rounds <= 0 && !e.act) {
      begin(e, 'reload', F.reload);
      tell(e, 'reload', events);
    }
    if (e.act === 'reload') {
      if (!done()) return { face: s.face };
      end(e);
      f.rounds = F.rounds;
    }
    return null;
  },

  dynamite(g, e, f, F, dt, events, api, s, done) {
    if (!f.begun) {
      f.begun = true;
      f.cool = F.first;
    }
    f.cool -= dt;
    if (f.run) {
      const order = running(g, e, F, dt);
      if (order) return order;
    }
    if (e.act === 'throw') {
      // Struck with his arm back: it falls at his feet.
      if (e.health < f.mark) {
        launch(g, e, 'dynamite', e.x, e.y, e.z, events, true);
        tell(e, 'drops', events);
        end(e);
        f.cool = range(g.rng, ...F.every);
      } else if (!done()) return { face: s.lastFace };
      else {
        launch(g, e, 'dynamite', e.lastX, e.lastY + 0.2, e.lastZ, events);
        end(e);
        f.cool = range(g.rng, ...F.every);
      }
    }
    if (e.act === 'snuff') {
      if (!done()) return { face: s.face };
      end(e);
      f.dark = true;
      events.push({ type: 'lampsOut', x: e.x, y: e.y + 1.4, z: e.z, r: F.dark });
      if (f.posts.length) {
        runTo(e, nextPost(g, e));
        return running(g, e, F, dt);
      }
      f.hold = null;
    }
    if (f.due) {
      f.due = false;
      begin(e, 'snuff', F.snuff);
      tell(e, 'snuff', events);
      return { face: s.face };
    }
    // A stick lies near him: away from it.
    for (const o of g.flying) {
      const d = Math.hypot(o.x - e.x, o.z - e.z);
      if (o.kind === 'dynamite' && d < FLYING.dynamite.r + 0.4 && Math.abs(o.y - e.y) < 2.5 && o.t > 0.35) return { tx: e.x + ((e.x - o.x) / (d || 1)) * 3, tz: e.z + ((e.z - o.z) / (d || 1)) * 3, speed: F.run, face: s.face };
    }
    const flat = Math.hypot(e.lastX - e.x, e.lastZ - e.z);
    if (f.cool <= 0 && e.lostT < 5 && flat > F.near && flat < F.far && Math.abs(e.lastY - e.y) < 4) {
      f.mark = e.health;
      begin(e, 'throw', F.throw);
      return { face: s.lastFace };
    }
    return null;
  },

  snow(g, e, f, F, dt, events, api, s, done) {
    if (!f.begun) {
      f.begun = true;
      e.hold = true; // between two places he stands still
      f.cool = F.first;
    }
    f.cool -= dt;
    f.mark += dt; // since he last was gone
    if (f.run) {
      const order = running(g, e, F, dt);
      if (order) return order;
    }
    if (e.act === 'whirl') {
      if (!done()) return { face: s.face };
      end(e);
      g.clouds.push({ x: e.x, y: e.y + 1, z: e.z, r: F.cloud.r, t: 0, time: F.cloud.time, hurt: 0, snow: true });
      events.push({ type: 'steam', snow: true, x: e.x, y: e.y + 1, z: e.z, r: F.cloud.r, time: F.cloud.time });
      if (e.onGround && g.traps.length - g.level.traps.length < F.traps) layTrap(g, e.x, e.y, e.z);
      f.cool = range(g.rng, ...F.every);
      f.mark = 0;
      for (const id of f.opens) springOpen(g, id, e.id, events); // his own gates fly open before him
      if (f.posts.length) {
        runTo(e, nextPost(g, e));
        return running(g, e, F, dt);
      }
      f.hold = null;
    }
    if (f.due || (f.posts.length && e.hasLos && f.mark > F.rest && (f.cool <= 0 || (s.flat < F.close && Math.abs(s.up) < 2)))) {
      if (f.due || f.phase === 0) tell(e, 'whirl', events);
      f.due = false;
      begin(e, 'whirl', F.whirl);
      return { face: s.face };
    }
    if (e.act === 'reload') {
      if (!done()) return { face: s.face };
      end(e);
    }
    // He does not come nearer: he waits at his place till he sees somebody.
    if (e.hasLos) return Math.hypot(e.homeX - e.x, e.homeZ - e.z) > 0.8 ? { tx: e.homeX, tz: e.homeZ, ty: e.homeY, speed: ENEMIES.boss.speed, face: s.face } : null;
    return Math.hypot(e.homeX - e.x, e.homeZ - e.z) > 0.7 ? { tx: e.homeX, tz: e.homeZ, ty: e.homeY, speed: ENEMIES.boss.speed, byPath: true } : { face: s.lastFace };
  },

  coffins(g, e, f, F, dt, events, api, s, done) {
    const p = g.player;
    if (!f.begun) {
      f.begun = true;
      f.cool = F.first;
      f.lid = null; // the coffin whose lid creaks: { i, t }
    }
    f.cool -= dt;
    if (e.hid) {
      // Behind them all runs a way only he knows. Then a lid creaks somewhere, and light shows under it.
      f.gone -= dt;
      if (f.gone <= 0 && !f.lid) {
        const i = lidFor(g, e);
        f.lid = { i, t: 0 };
        const q = f.posts[i];
        events.push({ type: 'boss', what: 'creak', id: e.id, x: q.x, y: q.y, z: q.z, text: null });
      }
      if (!f.lid) return { face: e.yaw };
      f.lid.t += dt;
      if (f.lid.t < F.creak) return { face: e.yaw };
      const q = f.posts[f.lid.i];
      f.at = f.lid.i;
      f.lid = null;
      e.x = e.px = q.x;
      e.y = e.py = q.y;
      e.z = e.pz = q.z;
      e.yaw = q.yaw;
      e.homeX = q.x;
      e.homeY = q.y;
      e.homeZ = q.z;
      e.homeYaw = q.yaw;
      e.leash = F.leash;
      e.path = null;
      e.hid = false;
      e.lastX = p.x;
      e.lastY = p.y;
      e.lastZ = p.z;
      e.lostT = 0;
      begin(e, 'step', F.step);
      tell(e, 'step', events);
      f.cool = range(g.rng, ...F.every);
      return { face: s.face };
    }
    if (f.run) {
      const order = running(g, e, F, dt);
      if (order) return order;
      begin(e, 'enter', F.enter);
    }
    if (e.act === 'enter') {
      if (!done()) return { face: f.posts[f.at].yaw };
      end(e);
      e.hid = true;
      f.gone = range(g.rng, ...F.gone);
      tell(e, 'enter', events);
      return { face: e.yaw };
    }
    if (e.act === 'step') {
      if (!done()) return { face: s.face };
      end(e);
      e.aiming = true;
      e.aimT = F.draw;
    }
    if (f.due) {
      f.due = false;
      if (e.act) end(e);
      events.push({ type: 'lampsOut', x: e.x, y: e.y + 1.4, z: e.z, r: F.dark });
      p.gutter = Math.max(p.gutter ?? 0, F.snuff);
      tell(e, 'dark', events);
      f.cool = 0;
    } else if (e.act === 'reload') {
      if (!done()) return { face: s.face };
      end(e);
    }
    if (f.cool <= 0 && f.posts.length) {
      // Into the nearest of them.
      let i = 0;
      f.posts.forEach((q, k) => {
        if (Math.hypot(q.x - e.x, q.z - e.z) < Math.hypot(f.posts[i].x - e.x, f.posts[i].z - e.z)) i = k;
      });
      runTo(e, i);
      return { face: s.face };
    }
    return null;
  },

  // The diver: from a roof into the water, unseen but for his bubbles, and up on another roof with a wet gun.
  diver(g, e, f, F, dt, events, api, s, done) {
    const p = g.player;
    if (!f.begun) {
      e.hold = true;
      // He waits for him: nobody shoots it out with him over half the town.
      if (s.flat > F.near && e.health >= e.max) return { face: s.face };
      f.begun = true;
      f.left = e.health;
      f.cool = F.first;
      f.mark = 0;
      f.nip = 0;
      if (f.at < 0) f.at = f.posts.reduce((b, q, i) => (Math.hypot(q.x - e.x, q.z - e.z) < Math.hypot(f.posts[b].x - e.x, f.posts[b].z - e.z) ? i : b), 0);
    }
    f.cool -= dt;
    f.nip = Math.max(0, f.nip - dt);
    f.mark += dt;
    /** In a bow through the air from a to b; true when he is there. */
    const leap = (a, b, len, high) => {
      const k = Math.min(1, e.actT / len);
      e.x = a[0] + (b[0] - a[0]) * k;
      e.y = a[1] + (b[1] - a[1]) * k + high * 4 * k * (1 - k);
      e.z = a[2] + (b[2] - a[2]) * k;
      e.yaw = Math.atan2(a[0] - b[0], a[2] - b[2]);
      return k >= 1;
    };
    if (e.under) {
      const q = f.posts[f.at];
      const [tx, tz] = q.edge;
      const d = Math.hypot(tx - e.x, tz - e.z);
      const go = Math.min(d, F.swim * dt);
      f.gone -= dt;
      if (d > 1e-6) {
        e.x += ((tx - e.x) / d) * go;
        e.z += ((tz - e.z) / d) * go;
        e.yaw = Math.atan2(e.x - tx, e.z - tz);
      }
      e.y = g.water.y - F.deep;
      // He is at home down there: a swimmer he passes he cuts.
      if (p.alive && p.swim && f.nip <= 0 && Math.hypot(p.x - e.x, p.z - e.z) < F.cut.r) {
        f.nip = F.cut.every;
        api.hurtPlayer(Math.round(F.cut.damage * harm(g)), e.x, e.z);
        tell(e, 'cut', events);
      }
      if (d > 0.05 || f.gone > 0) return { face: e.yaw };
      e.under = false;
      e.hid = false;
      f.from = [e.x, g.water.y - 0.9, e.z];
      begin(e, 'rise', F.rise);
      tell(e, 'up', events);
      return { face: e.yaw };
    }
    if (e.act === 'rise') {
      const q = f.posts[f.at];
      if (!leap(f.from, [q.x, q.y, q.z], F.rise, 0.7)) return { face: e.yaw };
      done();
      Object.assign(e, { fly: false, vy: 0, onGround: true, homeX: q.x, homeY: q.y, homeZ: q.z, homeYaw: q.yaw, leash: F.leash, path: null, lastX: p.x, lastY: p.y, lastZ: p.z, lostT: 0 });
      begin(e, 'drip', F.drip); // the water runs out of his gun: now is the time
      f.cool = range(g.rng, ...F.every);
      f.mark = 0;
      f.left = e.health;
      return { face: s.face };
    }
    if (e.act === 'dive') {
      const q = f.posts[f.at];
      const over = e.actT >= F.crouch;
      if (over && !e.fly) {
        e.fly = true;
        f.from = [e.x, e.y, e.z];
        tell(e, 'leap', events);
      }
      if (over) {
        e.actT -= F.crouch;
        const there = leap(f.from, [q.edge[0], g.water.y - 0.9, q.edge[1]], F.dive, 0.9);
        e.actT += F.crouch;
        if (there) {
          end(e);
          e.under = true;
          e.hid = true;
          f.gone = range(g.rng, ...F.gone);
          tell(e, 'dive', events);
          f.at = roofFor(g, e);
        }
      }
      return { face: e.yaw };
    }
    if (e.act === 'drip') {
      if (!done()) return { face: s.face };
      end(e);
      e.cool = F.draw;
    }
    if (e.act === 'whistle') {
      if (!done()) return { face: s.face };
      end(e);
      openSluice(g, events);
      f.cool = 0;
      f.hold = null;
    }
    if (f.due) {
      f.due = false;
      begin(e, 'whistle', F.whistle);
      tell(e, 'sluice', events);
      return { face: s.face };
    }
    if (e.act === 'reload') {
      if (!done()) return { face: s.face };
      end(e);
    }
    if (f.cool <= 0 || (f.left > 0 && f.left - e.health > F.bite) || (f.mark > F.rest && s.flat < F.close && Math.abs(s.up) < 2) || e.y < g.water.y - 0.25) {
      begin(e, 'dive', F.crouch + F.dive);
      return { face: s.face };
    }
    return e.hasLos ? null : { face: s.lastFace };
  },

  steam(g, e, f, F, dt, events, api, s, done) {
    if (f.run) {
      const order = running(g, e, F, dt);
      if (order) return order;
    }
    if (e.act === 'valve') {
      if (!done()) return { face: s.face };
      end(e);
      g.clouds.push({ x: e.x, y: e.y + 1.1, z: e.z, r: STEAM.r, t: 0, time: STEAM.time, hurt: 0 });
      events.push({ type: 'steam', x: e.x, y: e.y + 1.1, z: e.z, r: STEAM.r, time: STEAM.time });
      if (f.posts.length) {
        runTo(e, (f.phase - 1) % f.posts.length);
        return running(g, e, F, dt);
      }
      f.hold = null;
    }
    if (f.due) {
      f.due = false;
      begin(e, 'valve', F.valve);
      tell(e, 'valve', events);
      return { face: s.face };
    }
    return null;
  },

  sabre(g, e, f, F, dt, events, api, s, done) {
    const p = g.player;
    if (!f.begun) {
      f.begun = true;
      f.cool = F.first;
    }
    f.cool -= dt;
    if (e.act === 'whistle') {
      if (!done()) return { face: s.face };
      end(e);
      f.hold = null;
    }
    if (e.act === 'raise') {
      if (!done()) return { face: s.face };
      // He runs where the player stands now, and does not turn on the way.
      f.way = [s.dx / (s.flat || 1), s.dz / (s.flat || 1)];
      f.struck = false;
      begin(e, 'charge', F.charge);
      tell(e, 'charge', events);
    }
    if (e.act === 'charge') {
      if (s.flat < F.reach && Math.abs(s.up) < 1.3 && !f.struck) {
        f.struck = true;
        api.hurtPlayer(Math.round(F.damage * harm(g)), e.x, e.z);
        for (let i = 0; i < 8; i++) moveBody(g.world, p, (f.way[0] * F.push) / 8, 0, (f.way[1] * F.push) / 8, 0, false);
        tell(e, 'cut', events);
      }
      const blocked = e.actT > 0.25 && e.moving < F.speed * 0.3;
      if (!done() && !blocked && !f.struck) return { tx: e.x + f.way[0] * 3, tz: e.z + f.way[1] * 3, speed: F.speed, face: Math.atan2(-f.way[0], -f.way[1]) };
      begin(e, 'spent', F.spent);
      tell(e, f.struck ? 'spent' : 'miss', events);
    }
    if (e.act === 'spent') {
      if (!done()) return { face: null };
      end(e);
      f.cool = range(g.rng, ...F.every);
    }
    if (f.due) {
      f.due = false;
      begin(e, 'whistle', F.whistle);
      // The nearest of those still alive, whatever they were doing; from now on they stand by him.
      const men = g.enemies.filter((o) => o !== e && o.alive && !o.peaceful && !o.hold && Math.hypot(o.x - e.x, (o.y - e.y) * 2, o.z - e.z) < F.call).sort((a, b) => Math.hypot(a.x - e.x, (a.y - e.y) * 2, a.z - e.z) - Math.hypot(b.x - e.x, (b.y - e.y) * 2, b.z - e.z)).slice(0, F.guards);
      for (const o of men) api.call(o, e);
      tell(e, men.length ? 'whistle' : 'alone', events);
      return { face: s.face };
    }
    if (f.cool <= 0 && e.hasLos && s.flat > F.near && s.flat < F.far && Math.abs(s.up) < 0.8) {
      begin(e, 'raise', F.raise);
      tell(e, 'raise', events);
      return { face: s.face };
    }
    return null;
  },

  casks(g, e, f, F, dt, events, api, s, done) {
    const p = g.player;
    if (!f.begun) {
      f.begun = true;
      f.cool = F.first;
    }
    f.cool -= dt;
    f.slamCool -= dt;
    if (e.act === 'lift') {
      if (!done()) return { face: s.lastFace };
      launch(g, e, 'cask', e.lastX, e.lastY + 0.9, e.lastZ, events);
      if (f.more > 0) {
        f.more -= 1;
        begin(e, 'lift', F.again);
        return { face: s.lastFace };
      }
      end(e);
      f.cool = range(g.rng, ...F.every);
    }
    if (e.act === 'slam') {
      if (!done()) return { face: s.face };
      end(e);
      f.slamCool = F.slam.every;
      events.push({ type: 'slam', x: e.x, y: e.y, z: e.z, r: F.slam.r });
      // It goes through the boards: a man in the air feels nothing.
      if (s.flat < F.slam.r && Math.abs(s.up) < 1 && p.onGround) api.hurtPlayer(Math.round(F.slam.damage * harm(g)), e.x, e.z);
    }
    if (f.due) {
      f.due = false;
      f.cool = 0;
      tell(e, 'angry', events);
    }
    if (e.hasLos && s.flat < F.slam.near && Math.abs(s.up) < 1 && f.slamCool <= 0) {
      begin(e, 'slam', F.slam.raise);
      tell(e, 'slam', events);
      return { face: s.face };
    }
    if (f.cool <= 0 && e.hasLos && s.flat > F.near && s.flat < F.far) {
      f.more = f.phase > 0 ? 1 : 0;
      begin(e, 'lift', F.lift);
      tell(e, 'lift', events);
      return { face: s.lastFace };
    }
    return null;
  },

  clown(g, e, f, F, dt, events, api, s, done) {
    if (e.act === 'laugh') {
      if (!done()) return { face: s.face };
      end(e);
      // Out of the tent by the back, unless the player stands nearer to that way than he does.
      const v = f.inside ? null : f.via;
      runTo(e, f.inside ? nextPost(g, e) : 0, v && Math.hypot(v.x - g.player.x, v.z - g.player.z) > Math.hypot(v.x - e.x, v.z - e.z) ? v : null);
    }
    if (f.run) {
      const order = running(g, e, F, dt);
      if (order) return order;
      // He is in: from here on he can be brought down.
      f.inside = true;
      f.room = { t: 0, health: e.health };
      f.laughT = 1.2;
      f.where = words(e, F.goal);
      e.cool = Math.max(e.cool, 0.7);
    }
    if (f.due) {
      f.due = false;
      if (f.posts.length) {
        for (const id of f.opens) springOpen(g, id, e.id, events); // the doors on his way
        f.where = words(e, F.chase);
        begin(e, 'laugh', F.laugh);
        tell(e, 'flees', events);
        return { face: s.face };
      }
      f.hold = null; // nowhere to run to
    }
    if (!f.inside) return null; // on his stage he fights as he always did
    if (e.hasLos) f.room.t += dt;
    if (e.health > F.last * e.max && (f.room.health - e.health >= F.part * e.max || f.room.t > F.stay || (e.hasLos && s.flat < F.close && f.room.t > 1))) {
      begin(e, 'laugh', F.laugh * 0.6);
      tell(e, 'laugh', events);
      return { face: s.face };
    }
    if (e.hasLos || e.lostT < 0.4) return null;
    // He waits in his room, and laughs.
    f.laughT -= dt;
    if (f.laughT <= 0) {
      f.laughT = F.again;
      tell(e, 'laugh', events);
    }
    if (Math.hypot(e.homeX - e.x, e.homeZ - e.z) > 0.7) return { tx: e.homeX, tz: e.homeZ, ty: e.homeY, speed: ENEMIES.boss.speed, byPath: true };
    return { face: e.homeYaw };
  },
};

/**
 * What a wanted man wants in this step: { tx, tz, ty, speed, byPath, keep (his way is not looked for again and again),
 * face }, or null: he fights as any outlaw does.
 */
export function stepFight(g, e, dt, events, api) {
  const f = e.fight;
  const p = g.player;
  const midway = e.under || e.fly || e.act === 'rise'; // in the water or in a leap he goes on, whatever happens
  if (!midway && (!p.alive || (e.state !== 'combat' && !e.act && !f.run))) return null;
  if (e.act) {
    e.actT += dt;
    e.actK = Math.min(1, e.actT / e.actLen);
  }
  const dx = p.x - e.x;
  const dz = p.z - e.z;
  const s = { dx, dz, flat: Math.hypot(dx, dz), up: p.y - e.y, face: Math.atan2(-dx, -dz), lastFace: Math.atan2(-(e.lastX - e.x), -(e.lastZ - e.z)) };
  return FIGHT[f.kind](g, e, f, FIGHTS[f.kind], dt, events, api, s, () => !!e.act && e.actT >= e.actLen);
}

/** Is there steam between two places? The outlaws do not see through it either. */
export function steamBetween(g, ax, ay, az, bx, by, bz) {
  for (const c of g.clouds) {
    if (c.t > c.time - 1) continue;
    const l2 = (bx - ax) ** 2 + (by - ay) ** 2 + (bz - az) ** 2;
    const k = l2 > 0 ? clamp(((c.x - ax) * (bx - ax) + (c.y - ay) * (by - ay) + (c.z - az) * (bz - az)) / l2, 0, 1) : 0;
    if (Math.hypot(ax + (bx - ax) * k - c.x, ay + (by - ay) * k - c.y, az + (bz - az) * k - c.z) < c.r * 0.7) return true;
  }
  return false;
}

/** A ball's way: the nearest thing in the air it meets, [how far, which], or null. */
export function flyingHit(g, ox, oy, oz, dx, dy, dz, maxT) {
  let best = null;
  for (const o of g.flying) {
    // A stick of dynamite is a small mark: a hand's breadth beside it is a hit too.
    const r = FLYING[o.kind].size + (o.kind === 'cask' ? 0.04 : 0.1);
    const t = (o.x - ox) * dx + (o.y - oy) * dy + (o.z - oz) * dz;
    if (t < 0 || t > maxT || (best && t >= best[0])) continue;
    if (Math.hypot(ox + dx * t - o.x, oy + dy * t - o.y, oz + dz * t - o.z) < r) best = [t, o];
  }
  return best;
}

/**
 * It goes off, or bursts: whoever and whatever stands near it. `by`: 'outlaw', or 'shot' when the player hit it. The event
 * says whose it was (`mine`) and which men it ended (`killed`).
 */
export function burst(g, o, events, api, by = 'outlaw') {
  if (o.kind === 'oil') return void spill(g, o, events, api);
  const K = FLYING[o.kind];
  const p = g.player;
  o.gone = true;
  const mine = o.kind === 'stick' || o.kind === 'rocket';
  if (mine) by = 'blast';
  const told = { type: 'blast', kind: o.kind === 'stick' ? 'dynamite' : o.kind, id: o.id, mine, ...(o.up ? { up: true } : {}), killed: [], x: o.x, y: o.y, z: o.z, r: K.r };
  events.push(told);
  if (o.kind === 'cask') events.push({ type: 'smash', cask: true, id: o.id, kind: 'barrel', mat: 'wood', x: o.x, y: o.y - 0.4, z: o.z, w: 0.6, h: 0.8, d: 0.6, by });
  if (!g.noise || g.noise.step !== g.step || g.noise.r < K.noise) g.noise = { x: o.x, y: o.y, z: o.z, r: K.noise, step: g.step };
  const y = o.y + 0.25; // looked at from a hand over it, so the floor it lies on does not hide it
  // Behind a wall a fifth of it is felt.
  const at = (x, z, foot, tall) => {
    const d = Math.hypot(x - o.x, z - o.z, Math.max(0, foot - o.y, o.y - foot - tall));
    if (d >= K.r) return 0;
    const free = clearLine(g.world, o.x, y, o.z, x, foot + tall * 0.6, z) || clearLine(g.world, o.x, y, o.z, x, foot + 0.3, z);
    return (1 - (d / K.r) * 0.8) * (free ? 1 : 0.2);
  };
  if (p.alive) {
    const k = at(p.x, p.z, p.y, p.h);
    if (k > 0) {
      api.hurtPlayer(Math.max(1, Math.round(K.damage * k * harm(g))), o.x, o.z);
      if (K.push && k > 0.25) {
        const d = Math.hypot(p.x - o.x, p.z - o.z) || 1;
        p.vx += ((p.x - o.x) / d) * K.push * k * 2;
        p.vz += ((p.z - o.z) / d) * K.push * k * 2;
      }
    }
  }
  for (const e of g.enemies) {
    if (!e.alive || e.hid || e.peaceful || (o.kind === 'cask' && e.id === o.by)) continue;
    const k = at(e.x, e.z, e.y, B.h);
    if (k > 0 && api.hurtEnemy(e, K.men * k)) told.killed.push(e.id);
  }
  for (const t of g.things) {
    if (!t.alive || t.held) continue;
    const d = Math.hypot(t.x - o.x, t.y + t.h / 2 - o.y, t.z - o.z);
    if (d < K.r) damageThing(g, t, K.things * (1 - (d / K.r) * 0.7), events, api, by, null, d > 0.05 ? [(t.x - o.x) / d, (t.y + t.h / 2 - o.y) / d, (t.z - o.z) / d] : null);
  }
  // Rock that has come down over a way (a level's gate with `fall`) is blown out of it.
  for (const d of g.doors) {
    if (!d.fall || d.open) continue;
    const off = Math.hypot(Math.max(d.x0 - o.x, 0, o.x - d.x1), Math.max(d.y0 - o.y, 0, o.y - d.y1), Math.max(d.z0 - o.z, 0, o.z - d.z1));
    if (off < K.r * 0.6) springOpen(g, d.id, by, events);
  }
  // Another stick near it goes off a moment after: a row of them runs along.
  if (o.kind !== 'cask') {
    for (const s of g.flying) {
      if (s === o || s.gone || s.kind === 'cask' || Math.hypot(s.x - o.x, s.y - o.y, s.z - o.z) > K.r * 0.8) continue;
      s.fuse = Math.min(s.fuse, s.t + 0.12);
      s.laid = false;
    }
  }
}

/** What is in the air, and the steam: one step on. */
export function stepFlying(g, dt, events, api) {
  const p = g.player;
  if (g.flying.length) {
    for (const o of g.flying) {
      if (o.gone) continue;
      const K = FLYING[o.kind];
      o.px = o.x;
      o.py = o.y;
      o.pz = o.z;
      o.t += dt;
      if (!o.lies) {
        o.vy -= K.g * dt;
        const l = Math.hypot(o.vx, o.vy, o.vz) * dt;
        const n = l || 1;
        const [dx, dy, dz] = [(o.vx * dt) / n, (o.vy * dt) / n, (o.vz * dt) / n];
        const h = l > 0 ? raycast(g.world, o.x, o.y, o.z, dx, dy, dz, l + K.size * 0.6) : null;
        // A window, a bottle in its way: it goes through and takes them along.
        if (l > 0) shootSoft(g, o.x, o.y, o.z, dx, dy, dz, h ? h.t : l, 90, events, api, o.by === 'player' ? 'throw' : 'outlaw');
        if (!h) {
          o.x += o.vx * dt;
          o.y += o.vy * dt;
          o.z += o.vz * dt;
        } else {
          const go = Math.max(0, h.t - K.size * 0.6);
          o.x += dx * go;
          o.y += dy * go;
          o.z += dz * go;
          if (o.kind === 'cask' || o.kind === 'oil' || o.kind === 'rocket') {
            burst(g, o, events, api);
            continue;
          }
          const into = o.vx * h.nx + o.vy * h.ny + o.vz * h.nz;
          o.vx = (o.vx - h.nx * into * (1 + K.bounce)) * 0.6;
          o.vy = (o.vy - h.ny * into * (1 + K.bounce)) * 0.6;
          o.vz = (o.vz - h.nz * into * (1 + K.bounce)) * 0.6;
          if (-into > 1.5 && !o.laid) events.push({ type: 'boss', what: 'knock', id: o.by, x: o.x, y: o.y, z: o.z, text: null });
          if (h.ny > 0.7 && Math.hypot(o.vx, o.vy, o.vz) < 0.9) o.lies = true;
        }
        if ((o.kind === 'oil' && meetsMan(g, o)) || (o.kind === 'rocket' && rocketMeets(g, o))) {
          burst(g, o, events, api);
          continue;
        }
        // A barrel that meets the player has come where it was going.
        if (o.kind === 'cask' && p.alive && Math.hypot(p.x - o.x, p.z - o.z) < p.r + K.size && o.y > p.y - 0.2 && o.y < p.y + p.h + 0.3) {
          burst(g, o, events, api);
          continue;
        }
      }
      if (o.stands !== undefined) stepStanding(g, o, events);
      if (o.t >= o.fuse) burst(g, o, events, api);
    }
    if (g.flying.some((o) => o.gone)) g.flying = g.flying.filter((o) => !o.gone);
  }
  stepFires(g, dt, events, api, harm(g), (o) => burst(g, o, events, api, 'blast'));
  if (g.clouds.length) {
    for (const c of g.clouds) {
      c.t += dt;
      c.hurt -= dt;
      if (c.snow || c.hurt > 0 || c.t > c.time - 1.2 || !p.alive) continue;
      if (Math.hypot(p.x - c.x, p.y + 1 - c.y, p.z - c.z) < c.r * 0.8) {
        c.hurt = STEAM.every;
        api.hurtPlayer(Math.max(1, Math.round(STEAM.damage * harm(g))), c.x, c.z);
      }
    }
    if (g.clouds.some((c) => c.t >= c.time)) g.clouds = g.clouds.filter((c) => c.t < c.time);
  }
}
