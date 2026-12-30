// The outlaws: what each one sees and hears, what he does about it, and how he shoots. A pure step over the
// game's own seeded luck. He stands or walks his round until he notices the player (a look takes a moment; a
// sound makes him come and see), then he fights: keeps his distance, stands still to aim (the player's warning)
// and fires. The numbers are in src/data/enemies.js.

import { moveBody, clearLine, raycast } from './collide.js';
import { findPath } from './nav.js';
import { next, range } from './rand.js';
import { makeFight, stepFight, fightFired, fightAim, steamBetween } from './bosses.js';
import { FIGHTS } from '../data/bosses.js';
import { ENEMIES, ENEMY_BODY as B, DIFFICULTY, SHOUT, GO_LOOK, KEEPS, FIRST_AIM, DOWN, RUN_FROM } from '../data/enemies.js';
import { WEAPONS } from '../data/weapons.js';
import { LIE } from '../data/night.js';

export function makeEnemy(spec, i) {
  const T = ENEMIES[spec.type];
  const max = FIGHTS[spec.fight?.kind]?.health ?? T.health;
  return {
    i,
    id: spec.id,
    type: spec.type,
    name: spec.name ?? T.name,
    bounty: spec.bounty ?? null, // what he is worth when the level says so; else his kind's
    peaceful: !!T.peaceful, // a man with no gun: he never fights and is not counted
    fear: 0, // seconds since a shot near a man with no gun: he ducks
    x: spec.x,
    y: spec.y,
    z: spec.z,
    px: spec.x,
    py: spec.y,
    pz: spec.z,
    vx: 0,
    vy: 0,
    vz: 0,
    r: B.r,
    h: B.h,
    yaw: spec.yaw,
    onGround: true,
    max, // his health when nothing has struck him
    health: max,
    alive: true,
    // A wanted man's own fight (src/sim/bosses.js), or null; what he is doing, and how far it has come (0 to 1).
    fight: makeFight(spec.fight),
    act: null,
    actT: 0,
    actLen: 0,
    actK: 0,
    state: 'idle', // idle, alert (something heard: go and look), combat
    notice: 0, // 0 to 1: how sure he is of what he sees
    hasLos: false,
    wasUnaware: true,
    lastX: spec.x, // where he last knew the player to be
    lastY: spec.y,
    lastZ: spec.z,
    lostT: 0,
    homeX: spec.x,
    homeY: spec.y,
    homeZ: spec.z,
    homeYaw: spec.yaw,
    patrol: spec.patrol ?? [],
    patrolI: 0,
    waitT: 1 + (i % 4) * 0.6,
    hold: !!spec.hold,
    leash: spec.leash ?? null,
    keeps: !!spec.keeps, // he keeps to his room: what happens in the street is not his business (KEEPS, src/data/enemies.js)
    stay: false,
    carries: spec.carries ?? null,
    goalX: spec.x,
    goalY: spec.y,
    goalZ: spec.z,
    alertT: 0,
    path: null,
    pathI: 0,
    pathTx: 0,
    pathTy: 0,
    pathTz: 0,
    repathT: 0,
    stuckT: 0,
    senseT: (i % 6) / 60,
    aiming: false,
    aimT: 0,
    cool: 0.6,
    shots: 0,
    strafe: i % 2 ? 1 : -1,
    strafeT: 1,
    walk: 0, // how far his legs have swung: the picture's walk cycle
    moving: 0,
    hurtT: 0,
    deadT: 0,
    down: 0, // seconds he still lies, pulled or knocked off his feet; downLen: how long in all
    downLen: 0,
    drag: 0, // seconds the rope still pulls him, dragV metres a second, until he is dragNear metres from the player
    dragV: 0,
    dragNear: 0,
    shove: null, // a stroke sends him back on his feet: { t (seconds left), vx, vz } (src/sim/knife.js)
    dread: 0, // how long he has had a lit stick by him
    lies: spec.lies ?? null, // he lies among the dead until somebody comes this near (metres), or `wakes` has happened
    wakes: spec.wakes ?? null,
    under: false, // he swims under water, and `fly`: he is in the air by a leap of his own (the diver, src/sim/bosses.js)
    fly: false,
    later: spec.comes ?? null, // he comes with the flood: till then he is nowhere (src/sim/flood.js)
    hid: !!spec.comes, // he is nowhere to be seen or struck: the undertaker behind his coffins (src/sim/bosses.js)
    shotT: 9,
  };
}

/**
 * api: { hurtPlayer(amount, x, z), openDoorAt(x, z, body), soft(ox, oy, oz, dx, dy, dz, maxT, damage) (what a ball
 * goes through: glass, bottles), hitThing(thing, damage) (the thing it stops in) } is the game's.
 */
/**
 * He stands still on firm ground, or lies there: whether the floor still holds him is asked eight times a second and not
 * sixty. In a level of fifty men that was half of what a step of the rules cost (2026-12-28).
 */
const rests = (g, e) => e.onGround && (!e.alive || (Math.abs(e.vx) < 1e-6 && Math.abs(e.vz) < 1e-6)) && !g.lifts.length && (g.step + e.i) % 8 !== 0;

export function stepEnemy(g, e, dt, events, api) {
  e.px = e.x;
  e.py = e.y;
  e.pz = e.z;
  if (e.later) return;
  e.shotT += dt;
  e.hurtT = Math.max(0, e.hurtT - dt);
  const world = g.world;
  if (!e.alive) {
    e.deadT += dt;
    if (e.swept || rests(g, e)) return; // swept: carried off by the land beside a train (src/sim/game.js)
    e.vy = Math.max(-28, e.vy - 20 * dt);
    moveBody(world, e, 0, e.vy * dt, 0, 0.4, false);
    if (e.onGround) e.vy = 0;
    return;
  }
  const T = ENEMIES[e.type];
  const p = g.player;
  if (T.peaceful) {
    // A man with no gun: he stays where he is, looks at who comes near, and ducks at a shot.
    e.fear = Math.max(0, e.fear - dt);
    if (g.noise && g.noise.step === g.step && Math.hypot(g.noise.x - e.x, g.noise.z - e.z) < g.noise.r) e.fear = 4;
    if (p.alive && Math.hypot(p.x - e.x, p.z - e.z) < 9 && Math.abs(p.y - e.y) < 2) e.yaw = turnToward(e.yaw, Math.atan2(-(p.x - e.x), -(p.z - e.z)), dt * 2.5);
    e.moving = 0;
    if (rests(g, e)) return;
    e.vy = Math.max(-28, e.vy - 20 * dt);
    moveBody(world, e, 0, e.vy * dt, 0, 0.4, e.onGround);
    if (e.onGround) e.vy = 0;
    return;
  }
  if (e.lies !== null && !stirs(g, e, events)) {
    // As one of them: he does not move a finger.
    e.down = e.downLen = LIE.up + 1;
    e.moving = 0;
    if (rests(g, e)) return;
    e.vy = Math.max(-28, e.vy - 20 * dt);
    moveBody(world, e, 0, e.vy * dt, 0, 0.4, e.onGround);
    if (e.onGround) e.vy = 0;
    return;
  }
  if (e.down > 0) {
    lying(g, e, dt, events, api);
    return;
  }
  const dx = p.x - e.x;
  const dz = p.z - e.z;
  const dy = p.y + p.eye - 0.3 - (e.y + B.eye);
  const flat = Math.hypot(dx, dz);
  const dist = Math.hypot(flat, dy);

  // Eyes (ten times a second, each outlaw on his own beat)
  e.senseT -= dt;
  if (e.senseT <= 0) {
    e.senseT = 0.1;
    let see = false;
    if (p.alive) {
      const fighting = e.state === 'combat';
      // A man in a fight, or one who has heard something, looks harder; a crouching player is harder to make out.
      const sight = T.sight * g.sightScale * (fighting ? 1.3 : (e.state === 'alert' ? 1.25 : 1) * (p.crouch > 0.5 ? 0.7 : 1));
      if (dist < sight) {
        const facing = (-Math.sin(e.yaw) * dx - Math.cos(e.yaw) * dz) / (flat || 1);
        if (fighting || flat < 2.2 || facing > Math.cos((T.fov * Math.PI) / 360)) see = clearLine(world, e.x, e.y + B.eye, e.z, p.x, p.y + p.eye - 0.2, p.z) && !(g.clouds.length && steamBetween(g, e.x, e.y + B.eye, e.z, p.x, p.y + p.eye - 0.2, p.z));
      }
    }
    e.hasLos = see;
  }

  let speed = 0;
  let tx = e.x;
  let tz = e.z;
  let ty = e.y; // the floor he means to get to
  let byPath = false;
  let faceYaw = null;

  if (e.state !== 'combat') {
    if (e.hasLos) {
      // A look takes `react` up close and up to four times that at the edge of what he can see: time to duck back.
      const far = Math.min(1, dist / (T.sight * g.sightScale));
      // A pistol held behind his back: he does not look like a man with a gun.
      const hidden = 1 + ((WEAPONS[g.weapons.current].alt.slow ?? 1) - 1) * g.weapons.hide;
      e.notice += (dt / (T.react * hidden * (1 + 3 * far * far))) * (e.state === 'alert' ? 1.6 : 1);
      faceYaw = Math.atan2(-dx, -dz);
      if (e.notice >= 1) startCombat(g, e, events, api);
    } else e.notice = Math.max(0, e.notice - dt * 0.5);
  }
  if (e.state !== 'combat') {
    // Ears: the player's feet, and a gunshot this very step.
    if (p.alive && p.noise > 0 && Math.hypot(flat, dy * Math.max(1, g.muffle)) < p.noise * T.hearing * g.hear) investigate(e, p.x, p.y, p.z, events, 0.25, true);
    else if (g.noise && g.noise.step === g.step) {
      // A shot: he goes to look only when it was near. Farther off he turns to it and stays at his post, wary;
      // one who saw the flash knows the player the sooner when he comes into view.
      const d = Math.hypot(g.noise.x - e.x, g.noise.z - e.z, ((g.noise.y ?? e.y) - e.y) * g.muffle);
      if (d < g.noise.r * g.hear) {
        const saw = d < T.sight * 1.5 && clearLine(world, e.x, e.y + B.eye, e.z, p.x, p.y + p.eye - 0.2, p.z);
        investigate(e, g.noise.x, g.noise.y ?? e.y, g.noise.z, events, saw ? 0.6 : 0.4, d < GO_LOOK);
      }
    }
  }

  // A wanted man does first what is his own (src/sim/bosses.js).
  const order = e.fight ? stepFight(g, e, dt, events, api) : fromStick(g, e, dt);
  if (e.under || e.fly || e.act === 'rise') {
    e.aiming = false;
    e.moving = 0;
    return;
  }
  if (order) {
    if (e.hasLos) {
      e.lastX = p.x;
      e.lastY = p.y;
      e.lastZ = p.z;
      e.lostT = 0;
    } else e.lostT += dt;
    e.aiming = false;
    tx = order.tx ?? e.x;
    tz = order.tz ?? e.z;
    ty = order.ty ?? e.y;
    speed = order.speed ?? 0;
    byPath = !!order.byPath;
    faceYaw = order.face ?? null;
  } else if (e.state === 'idle') {
    if (!e.hold && e.patrol.length) {
      const stops = e.patrol.length + 1;
      const k = e.patrolI % stops;
      const stop = k === 0 ? [e.homeX, e.homeZ, e.homeY] : e.patrol[k - 1];
      if (e.waitT > 0) e.waitT -= dt;
      else {
        tx = stop[0];
        tz = stop[1];
        ty = stop[2] ?? e.y;
        speed = T.speed * 0.42;
        byPath = true;
        if (Math.hypot(tx - e.x, tz - e.z) < 0.6) {
          e.patrolI += 1;
          e.waitT = 1.6;
          speed = 0;
        }
      }
    } else if (!e.hold && Math.hypot(e.homeX - e.x, e.homeZ - e.z) > 0.8) {
      tx = e.homeX;
      tz = e.homeZ;
      ty = e.homeY;
      speed = T.speed * 0.5;
      byPath = true;
    } else if (faceYaw === null) faceYaw = e.homeYaw;
  } else if (e.state === 'alert') {
    e.alertT -= dt;
    const there = Math.hypot(e.goalX - e.x, e.goalZ - e.z) < 1.3 && Math.abs(e.goalY - e.y) < 1.5;
    if (e.hold || e.stay || there || (e.keeps && offHome(e, e.goalX, e.goalY, e.goalZ) > (e.leash ?? 6))) {
      // Stand and look about.
      if (faceYaw === null) faceYaw = Math.atan2(-(e.goalX - e.x), -(e.goalZ - e.z)) + (there ? Math.sin(g.t * 1.3 + e.i) * 1.2 : 0);
      if (there) e.alertT -= dt;
    } else {
      tx = e.goalX;
      tz = e.goalZ;
      ty = e.goalY;
      speed = T.speed * 0.75;
      byPath = true;
    }
    if (e.alertT <= 0) {
      e.state = 'idle';
      e.path = null;
      e.waitT = 0.5;
    }
  } else if (e.state === 'combat') {
    if (e.hasLos) {
      e.lastX = p.x;
      e.lastY = p.y;
      e.lastZ = p.z;
      e.lostT = 0;
    } else e.lostT += dt;
    if (!p.alive || e.lostT > 9) {
      e.state = 'alert';
      e.goalX = e.lastX;
      e.goalY = e.lastY;
      e.goalZ = e.lastZ;
      e.alertT = 5;
      e.aiming = false;
      e.path = null;
    } else {
      if (e.hasLos) faceYaw = Math.atan2(-dx, -dz);
      const standing = e.aiming && e.aimT < 0.32;
      if (!e.hold && !standing) {
        // He does not follow the player across the whole level: past his leash he holds and waits.
        const leash = e.leash ?? T.leash;
        const off = (x, y, z) => offHome(e, x, y, z);
        const strayed = off(e.x, e.y, e.z) > leash;
        if (!e.hasLos && e.lostT > 0.4) {
          tx = e.lastX;
          tz = e.lastZ;
          ty = e.lastY;
          speed = T.speed;
          byPath = true;
          if (Math.hypot(tx - e.x, tz - e.z) < 1 || off(tx, ty ?? e.y, tz) > leash) speed = 0;
        } else if (e.hasLos && flat > T.far && !strayed) {
          tx = p.x;
          tz = p.z;
          ty = p.y;
          speed = T.speed;
          byPath = true;
        } else if (e.hasLos && flat < T.near) {
          tx = e.x - (dx / (flat || 1)) * 3;
          tz = e.z - (dz / (flat || 1)) * 3;
          speed = T.speed * 0.7;
        } else if (e.hasLos) {
          e.strafeT -= dt;
          if (e.strafeT <= 0) {
            e.strafe = next(g.rng) < 0.5 ? -1 : 1;
            e.strafeT = range(g.rng, 0.7, 1.8);
            if (next(g.rng) < 0.3) e.strafe = 0;
          }
          tx = e.x + (-dz / (flat || 1)) * e.strafe * 3;
          tz = e.z + (dx / (flat || 1)) * e.strafe * 3;
          speed = e.strafe ? T.speed * 0.5 : 0;
        }
      }
      // The shot: wait, then stand and aim (the warning), then fire.
      if (e.hasLos && dist < T.range) {
        if (!e.aiming) {
          e.cool -= dt;
          if (e.cool <= 0) {
            // Only so many stand and aim at once (the difficulty says how many): the others wait their turn.
            if (aimingNow(g) >= (DIFFICULTY[g.difficulty] ?? DIFFICULTY.normal).shooters) e.cool = range(g.rng, 0.2, 0.5);
            else {
              e.aiming = true;
              e.aimT = shotOf(e)?.aim ?? T.aim;
              events.push({ type: 'aim', id: e.id });
            }
          }
        } else {
          e.aimT -= dt;
          if (e.aimT <= 0) fire(g, e, T, dist, flat, dx, dz, events, api);
        }
      } else {
        e.aiming = false;
        e.cool = Math.max(0.25, e.cool - dt);
      }
    }
  }

  // Legs
  if (speed > 0) {
    let wx = tx;
    let wz = tz;
    let onPath = false;
    if (byPath) {
      e.repathT -= dt;
      const gone = Math.hypot(e.pathTx - tx, e.pathTz - tz) > 2.5 || Math.abs(e.pathTy - ty) > 1.2;
      // On a long run to one place (a wanted man's flight) the way is looked for once, not over and over.
      if (gone || (order?.keep ? !e.path && e.repathT <= 0 : !e.path || e.repathT <= 0)) {
        e.path = findPath(g.nav, e.x, e.y, e.z, tx, ty, tz, order?.keep ? 250000 : 30000);
        e.pathI = 0;
        e.pathTx = tx;
        e.pathTy = ty;
        e.pathTz = tz;
        e.repathT = 0.9 + (e.i % 5) * 0.12;
      }
      if (e.path && e.path.length) {
        let wp = e.path[Math.min(e.pathI, e.path.length - 1)];
        if (Math.hypot(wp[0] - e.x, wp[1] - e.z) < 0.4 && Math.abs(wp[2] - e.y) < 1 && e.pathI < e.path.length - 1) {
          e.pathI += 1;
          wp = e.path[e.pathI];
        }
        wx = wp[0];
        wz = wp[1];
        onPath = true;
      } else if (Math.abs(ty - e.y) > 1.2) speed = 0; // no way to that floor: he does not walk at the wall under it
    }
    const ddx = wx - e.x;
    const ddz = wz - e.z;
    const d = Math.hypot(ddx, ddz);
    if (d > 0.08) {
      e.vx = (ddx / d) * speed;
      e.vz = (ddz / d) * speed;
      // Off the path (backing away, a step to the side) he looks where he puts his feet: never over an edge with
      // no floor under it.
      // And never into the water: nobody but the player goes in deeper than a boot (the level's "water").
      const under = !onPath && speed > 0 ? raycast(world, e.x + (ddx / d) * 0.45, e.y + 0.3, e.z + (ddz / d) * 0.45, 0, -1, 0, 1) : null;
      if (!onPath && speed > 0 && (!under || (world.water && e.y + 0.3 - under.t < world.water.y - 0.3))) {
        e.vx = 0;
        e.vz = 0;
        e.strafe = -e.strafe;
      }
      if (faceYaw === null) faceYaw = Math.atan2(-ddx, -ddz);
    } else {
      e.vx = 0;
      e.vz = 0;
    }
  } else {
    e.vx = 0;
    e.vz = 0;
  }
  const ox = e.x;
  const oz = e.z;
  if (!rests(g, e)) {
    e.vy = Math.max(-28, e.vy - 20 * dt);
    moveBody(world, e, e.vx * dt, e.vy * dt, e.vz * dt, 0.4, e.onGround);
    if (e.onGround) e.vy = 0;
  }
  if (e.shove) {
    // Never over an edge: he stops at it.
    const s = e.shove;
    if (raycast(world, e.x + Math.sign(s.vx) * 0.3 + s.vx * dt, e.y + 0.4, e.z + Math.sign(s.vz) * 0.3 + s.vz * dt, 0, -1, 0, 1)) moveBody(world, e, s.vx * dt, 0, s.vz * dt, 0.4, true);
    s.t -= dt;
    e.cool = Math.max(e.cool, 0.35); // and his aim goes with it
    if (s.t <= 0) e.shove = null;
  }
  e.moving = Math.hypot(e.x - ox, e.z - oz) / dt;
  e.walk += e.moving * dt;
  if (speed > 0 && e.hitWall) {
    api.openDoorAt(e.x, e.z, e);
    e.strafe = -e.strafe;
  }
  if (speed > 0.5 && e.moving < speed * 0.25) {
    e.stuckT += dt;
    if (e.stuckT > 0.8) {
      e.path = null;
      e.repathT = 0;
      e.stuckT = 0;
      e.strafeT = 0;
    }
  } else e.stuckT = 0;

  if (faceYaw !== null) e.yaw = turnToward(e.yaw, faceYaw, dt * (e.state === 'combat' ? 9 : 3.5));
}

/** A lit stick of the player's near him: when he has seen it he runs from it, and does not shoot. */
function fromStick(g, e, dt) {
  let o = null;
  for (const s of g.flying) if (s.kind === 'stick' && !s.laid && Math.hypot(s.x - e.x, s.y - e.y, s.z - e.z) < (e.dread > RUN_FROM.see ? RUN_FROM.far : RUN_FROM.near)) o = s;
  if (!o || e.hold) {
    e.dread = 0;
    return null;
  }
  e.dread += dt;
  if (e.dread <= RUN_FROM.see) return null;
  const d = Math.hypot(e.x - o.x, e.z - o.z) || 1;
  // Away from it, bending to the side where a wall is in the way.
  const a = Math.atan2(e.x - o.x, e.z - o.z);
  for (const turn of [0, 0.7, -0.7, 1.3, -1.3]) {
    const [ux, uz] = [Math.sin(a + turn), Math.cos(a + turn)];
    if (!raycast(g.world, e.x, e.y + 0.6, e.z, ux, 0, uz, 1.4)) return { tx: e.x + ux * 3, tz: e.z + uz * 3, ty: e.y, speed: ENEMIES[e.type].speed * RUN_FROM.speed, face: d < 1 ? null : Math.atan2(-ux, -uz) };
  }
  return null;
}

/** Does the one who lies there stir now? He is struck, somebody is near, or what he waited for has come. Event: rises { id, x, y, z }. */
function stirs(g, e, events) {
  const p = g.player;
  const near = p.alive && Math.abs(p.y - e.y) < LIE.high && Math.hypot(p.x - e.x, p.z - e.z) < e.lies;
  const called = e.wakes && (g.frights.some((f) => f.id === e.wakes && f.done) || g.pulls.some((q) => q.id === e.wakes && q.done));
  if (!near && !called && e.health >= e.max) return false;
  e.lies = null;
  e.down = e.downLen = LIE.up;
  e.state = 'combat';
  e.notice = 1;
  e.shots = 0;
  e.cool = range(g.rng, FIRST_AIM[0], FIRST_AIM[1]);
  e.lastX = p.x;
  e.lastY = p.y;
  e.lastZ = p.z;
  e.lostT = 0;
  e.path = null;
  events.push({ type: 'rises', id: e.id, x: e.x, y: e.y, z: e.z });
  return true;
}

/** He is off his feet: the rope pulls him, he falls where nothing is under him, he lies, and he gets up. */
function lying(g, e, dt, events, api) {
  const p = g.player;
  e.down -= dt;
  e.aiming = false;
  e.moving = 0;
  e.hasLos = false;
  let mx = 0;
  let mz = 0;
  if (e.drag > 0) {
    e.drag -= dt;
    const d = Math.hypot(p.x - e.x, p.z - e.z);
    if (d <= e.dragNear) e.drag = 0;
    else {
      mx = ((p.x - e.x) / d) * e.dragV * dt;
      mz = ((p.z - e.z) / d) * e.dragV * dt;
    }
  }
  e.vy = Math.max(-28, e.vy - 20 * dt);
  const fall = -e.vy;
  const flew = !e.onGround;
  moveBody(g.world, e, mx, e.vy * dt, mz, 0.4, e.onGround && !mx && !mz);
  if (e.onGround) {
    e.vy = 0;
    if (flew && fall > DOWN.safe) {
      e.down = Math.max(e.down, 1);
      api.hurtEnemy(e, (fall - DOWN.safe) * DOWN.per);
    }
  } else e.down = Math.max(e.down, 0.4);
  if (!e.alive || e.down > 0) return;
  e.down = 0;
  e.drag = 0;
  e.cool = Math.max(e.cool, 0.5);
  e.path = null;
  events.push({ type: 'enemyUp', id: e.id });
}

/**
 * Pulls or knocks him off his feet for `seconds`; with `speed` the rope drags him to within `near` metres of the player, below nought it throws him away. He
 * knows the player from now on, but he has no breath to shout. A wanted man stands: false.
 */
export function tripEnemy(g, e, seconds, events, speed = 0, near = 0) {
  if (!e.alive || e.peaceful || e.fight) return false;
  const p = g.player;
  e.down = seconds;
  e.downLen = seconds;
  e.drag = speed > 0 ? 1.4 : speed ? 0.35 : 0; // (a rope draws him, a blast throws him the other way)
  e.dragV = speed;
  e.dragNear = near;
  e.aiming = false;
  e.vx = 0;
  e.vz = 0;
  e.vy = speed ? 1.5 : 0;
  e.onGround = false;
  e.yaw = Math.atan2(-(p.x - e.x), -(p.z - e.z));
  if (e.state !== 'combat') {
    e.state = 'combat';
    e.notice = 1;
    e.shots = 0;
    e.cool = range(g.rng, FIRST_AIM[0], FIRST_AIM[1]);
  }
  e.lastX = p.x;
  e.lastY = p.y;
  e.lastZ = p.z;
  e.lostT = 0;
  e.path = null;
  events.push({ type: 'enemyDown', id: e.id, x: e.x, y: e.y, z: e.z, rope: speed > 0 });
  return true;
}

/** How many outlaws stand and aim at this moment. */
function aimingNow(g) {
  let n = 0;
  for (const o of g.enemies) if (o.alive && o.aiming) n += 1;
  return n;
}

/** Something heard. `go`: he walks over to look; otherwise he turns to it and stays where he is, wary. */
/** How far a place is from his post. A floor up or down counts three times its height: a man posted upstairs does not come
 * down into the room under his post (in the grand hotel the men of two floors met in the lobby: 2026-12-27). */
const offHome = (e, x, y, z) => Math.hypot(x - e.homeX, z - e.homeZ) + Math.abs(y - (e.homeY ?? y)) * 3;

function investigate(e, x, y, z, events, notice, go) {
  if (e.peaceful) return;
  if (e.keeps) {
    const far = offHome(e, x, y, z);
    if (far > (e.leash ?? 6) + KEEPS) return;
    if (far > (e.leash ?? 6)) go = false; // he turns to it, and waits for who comes in at the door
  }
  if (e.state === 'idle') events.push({ type: 'alert', id: e.id });
  if (e.state === 'alert' && !e.stay && !go) return; // already on his way to look: a far shot does not call him back
  e.state = 'alert';
  e.stay = !go;
  e.goalX = x;
  e.goalY = y;
  e.goalZ = z;
  e.alertT = go ? 8 : 12;
  e.notice = Math.max(e.notice, notice);
  e.path = null;
}

/** A friend fell close by: he comes to see, knowing roughly where from. */
export function startle(g, e, events) {
  if (e.alive && !e.later && e.state !== 'combat') investigate(e, g.player.x, g.player.y, g.player.z, events, 0.7, true);
}

export function startCombat(g, e, events, api) {
  if (e.state === 'combat' || !e.alive || e.peaceful || e.later) return;
  e.state = 'combat';
  e.notice = 1;
  e.lastX = g.player.x;
  e.lastY = g.player.y;
  e.lastZ = g.player.z;
  e.lostT = 0;
  e.shots = 0;
  e.aiming = false;
  e.cool = range(g.rng, FIRST_AIM[0], FIRST_AIM[1]);
  e.path = null;
  events.push({ type: 'spotted', id: e.id });
  // His friends hear him.
  for (const o of g.enemies) {
    if (o === e || !o.alive || o.state === 'combat') continue;
    if (Math.hypot(o.x - e.x, (o.y - e.y) * Math.max(1, g.muffle), o.z - e.z) < SHOUT) investigate(o, g.player.x, g.player.y, g.player.z, events, 0.6, true);
  }
}

/** A wanted man's own ball, if he has one: how long he aims, how hard it hits. */
const shotOf = (e) => (e.fight ? FIGHTS[e.fight.kind].shot : null);

function fire(g, e, T, dist, flat, dx, dz, events, api) {
  const p = g.player;
  const diff = DIFFICULTY[g.difficulty] ?? DIFFICULTY.normal;
  let chance = T.accuracy * diff.accuracy * (0.25 + 0.75 * Math.max(0, 1 - dist / T.range));
  if (p.speed > 3) chance *= 0.7;
  if (p.crouch > 0.5) chance *= 0.8;
  if (!p.onGround) chance *= 0.8;
  if (e.shots === 0) chance *= 0.5;
  if (e.fight) chance *= fightAim(e);
  const hit = next(g.rng) < chance;
  const from = [e.x - Math.sin(e.yaw) * 0.45, e.y + B.muzzle, e.z - Math.cos(e.yaw) * 0.45];
  let to;
  let mat = null; // what a miss struck, if anything
  let normal = null;
  let on = null;
  let damage = 0;
  if (hit) {
    to = [p.x, p.y + p.eye - 0.35, p.z];
    damage = Math.max(1, Math.round((shotOf(e)?.damage ?? T.damage) * diff.damage * range(g.rng, 0.8, 1.2)));
    const ax = to[0] - from[0];
    const ay = to[1] - from[1];
    const az = to[2] - from[2];
    const l = Math.hypot(ax, ay, az) || 1;
    api.soft?.(from[0], from[1], from[2], ax / l, ay / l, az / l, l, T.damage);
  } else {
    // A miss goes close by and on into whatever is behind.
    const side = (next(g.rng) < 0.5 ? -1 : 1) * range(g.rng, 0.5, 1.5);
    const up = range(g.rng, -0.5, 0.6);
    const f = flat || 1;
    const ax = p.x + (-dz / f) * side - from[0];
    const ay = p.y + p.eye - 0.35 + up - from[1];
    const az = p.z + (dx / f) * side - from[2];
    const l = Math.hypot(ax, ay, az) || 1;
    const h = raycast(g.world, from[0], from[1], from[2], ax / l, ay / l, az / l, 140);
    const t = h ? h.t : 140;
    mat = h ? (h.box.mat ?? null) : null;
    to = [from[0] + (ax / l) * t, from[1] + (ay / l) * t, from[2] + (az / l) * t];
    api.soft?.(from[0], from[1], from[2], ax / l, ay / l, az / l, t, T.damage);
    if (h) {
      // The mark it leaves, and the thing it wears away: cover does not last for ever.
      normal = [h.nx, h.ny, h.nz];
      on = h.box.id ?? null;
      if (h.box.thing && api.hitThing?.(h.box, T.damage)) on = null;
    }
  }
  e.shots += 1;
  e.shotT = 0;
  e.aiming = false;
  e.cool = range(g.rng, T.interval[0], T.interval[1]);
  const empty = T.loads && e.shots % T.loads[0] === 0;
  if (empty) e.cool += T.loads[1];
  events.push({ type: 'enemyShot', id: e.id, weapon: shotOf(e)?.weapon ?? T.weapon, from, to, hit, damage, mat, normal, on });
  if (empty) events.push({ type: 'enemyLoad', id: e.id });
  if (e.fight) fightFired(e, events);
  if (hit) api.hurtPlayer(damage, e.x, e.z);
}

/** The colonel's whistle: this man comes, wherever he was, and from now on stands by the one who called. */
export function callTo(g, o, e, events, api) {
  o.homeX = e.homeX;
  o.homeY = e.homeY;
  o.homeZ = e.homeZ;
  o.patrol = [];
  o.leash = 14;
  o.state = o.state === 'combat' ? o.state : 'idle';
  startCombat(g, o, events, api);
  o.lastX = g.player.x;
  o.lastY = g.player.y;
  o.lastZ = g.player.z;
  o.lostT = 0.5;
}

/** Turns an angle towards another by at most `step`, the short way round. */
export function turnToward(a, b, step) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + Math.max(-step, Math.min(step, d));
}
