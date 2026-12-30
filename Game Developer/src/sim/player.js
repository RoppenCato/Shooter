// The player's body: running, sprinting (Shift), crouching (Ctrl), jumping (Space; over what is chest high he climbs while he pushes
// at it in the air), falling, climbing a ladder (walk
// into it; back off it or Ctrl to go down; Space lets go), and in a level with water (world.water: { y }, the
// height of its surface) wading and swimming. A pure step: the same
// body and the same keys give the same next body. The felt numbers are in src/data/player.js.

import { moveBody, blockedAt, gather, hits } from './collide.js';
import { PLAYER as P } from '../data/player.js';
import { SHOW } from '../data/show.js';

const NET = SHOW.net;

export function makePlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    z: spawn.z,
    px: spawn.x, // where he stood one step ago: the picture is drawn between the two
    py: spawn.y,
    pz: spawn.z,
    peye: P.standEye,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: spawn.yaw ?? 0,
    pitch: 0,
    r: P.radius,
    h: P.standHeight,
    eye: P.standEye,
    crouch: 0, // 0 standing to 1 crouched
    crouching: false,
    sprinting: false,
    onGround: true,
    ground: null,
    air: 0, // seconds since the feet left the ground
    jumpBuf: 0,
    speed: 0,
    stride: 0,
    noise: 0, // how far away he is heard right now, in metres
    health: P.health,
    alive: true,
    aim: 0, // 0 to 1: the rifle at the shoulder slows the feet
    aimSlow: 0,
    burden: 0, // 0 to 1: what he carries slows his feet
    ladder: false, // he is on a ladder
    offLadder: 0, // seconds until he takes hold of a ladder again
    rung: 0, // how far he has climbed since the last rung was heard
    wet: 0, // how deep his feet are under the water, in metres (0: dry)
    swim: false, // he swims: the water carries him, and his hands are full of it
    float: 0, // 0 upright to 1 lying in the water
    axe: false, // the ice axe is in his hand and Mouse 2 held: ice holds him as a ladder does
    bite: false, // it holds in the ice now
    snared: 0, // seconds a bear trap still holds him
    seat: null, // the cart on rails he sits in (src/sim/lifts.js)
    seatOff: null, // how far he still is from its seat as he gets in
    seatTurn: 0, // and how far he still has to turn to its front
    pull: null, // the lasso holds and pulls him: where to (src/sim/hands.js)
    swing: null, // he hangs on a swing in the great tent (src/sim/show.js)
    bend: 0, // seconds he keeps his head down by himself: through a window
    over: null, // he climbs over an edge: { y (its height), dx, dz (which way), t }
    leap: false, // he let go of one and flies: he falls slower until his feet are down
    offSwing: 0, // seconds until he can take hold of one again
    weigh: 0, // the part of his speed that what he has in his hands takes (the anchor)
    rush: null, // he runs at somebody with the hayfork: { t (seconds left), speed, dx, dz }
    lantern: false, // the lantern on his belt burns (src/sim/night.js)
    gutter: 0, // seconds it is blown out
  };
}

/**
 * input: { fwd, strafe (-1..1), yaw, pitch (radians, where he looks), jump (pressed this step), crouch, sprint (held) }.
 * Events pushed: jump, over { mat } (his hands on an edge), land { speed, hurt, mat }, footstep { quiet, mat }, rung (a hand and a foot on a ladder), and in
 * water: splash { x, y, z, speed } (he comes into it from above), stroke (a swimmer's arm), footstep with mat "water".
 */
export function stepPlayer(world, p, input, dt, events) {
  p.px = p.x;
  p.py = p.y;
  p.pz = p.z;
  p.peye = p.eye;
  if (!p.alive) {
    p.vx = 0;
    p.vz = 0;
    // Carried off by the land beside a train (src/sim/game.js): he lies as he is.
    if (!p.swept) {
      p.vy = Math.max(-P.maxFall, p.vy - P.gravity * dt);
      moveBody(world, p, 0, p.vy * dt, 0, P.stepHeight, false);
      if (p.onGround) p.vy = 0;
    }
    p.eye = Math.max(0.25, p.eye - dt * 2.2); // he sinks to the ground
    p.noise = 0;
    return;
  }
  p.yaw = input.yaw ?? p.yaw;
  p.pitch = Math.max(-1.5, Math.min(1.5, input.pitch ?? p.pitch));

  // Water: how deep his feet are. Deeper than the depth he floats at he swims, unless his feet are on a ladder.
  const water = world.water ?? null;
  const floatY = water ? water.y - P.swimDepth : -Infinity;
  const wetBefore = p.wet;
  p.wet = water ? Math.max(0, water.y - p.y) : 0;
  p.swim = !!water && !p.ladder && (p.onGround ? p.y < floatY - 0.03 : p.y <= floatY + 0.05);
  if (water && wetBefore === 0 && p.wet > 0 && p.vy < -2.5) events.push({ type: 'splash', x: p.x, y: water.y, z: p.z, speed: -p.vy });

  // Crouching: down at once, up only where there is room to stand. Not in water over the knee: his head stays out.
  p.bend = Math.max(0, p.bend - dt);
  if ((input.crouch || p.bend > 0) && p.wet <= P.wadeCrouch) p.crouching = true;
  else if (p.crouching && !blockedAt(world, p.x, p.y, p.z, p.r, P.standHeight)) p.crouching = false;
  const target = p.crouching ? 1 : p.seat ? 0.42 : 0; // in a cart he sits: his eyes over its side
  const dc = dt / P.crouchTime;
  p.crouch += Math.max(-dc, Math.min(dc, target - p.crouch));
  p.h = P.standHeight + (P.crouchHeight - P.standHeight) * p.crouch;
  p.eye = P.standEye + (P.crouchEye - P.standEye) * p.crouch;
  // A swimmer lies in the water: his body is low and his eyes a hand over the surface, so he goes under a bridge
  // or a jetty. He stands up again where there is room to.
  const lying = p.swim || (p.float > 0 && !!blockedAt(world, p.x, p.y, p.z, p.r, p.h));
  p.float = Math.max(0, Math.min(1, (p.float ?? 0) + (lying ? dt : -dt) / 0.3));
  if (p.float > 0) {
    p.h += (Math.min(p.h, P.swimHeight) - p.h) * p.float;
    p.eye += (Math.min(p.eye, P.swimEye) - p.eye) * p.float;
  }

  // In the cart on its rails: it takes him along (src/sim/lifts.js).
  if (p.seat) {
    p.pull = null;
    p.ladder = null;
    p.vx = p.vy = p.vz = 0;
    p.onGround = true;
    p.noise = 0;
    return;
  }

  // The rope pulls him: his keys do nothing but let go of it (Space, Ctrl).
  if (p.pull) {
    onRope(world, p, input, dt);
    return;
  }

  // Where the keys want him to go.
  let f = input.fwd || 0;
  let s = input.strafe || 0;
  const len = Math.hypot(f, s);
  if (len > 1) {
    f /= len;
    s /= len;
  }
  // He sprints forward, on his feet, with the gun off his shoulder and no crate in his arms. In the air he keeps the sprint
  // he jumped with and cannot begin one.
  p.sprinting = !!input.sprint && f > 0.3 && !p.crouching && !p.swim && !p.burden && p.aimSlow < 0.05 && !(p.snared > 0) && (p.onGround || p.sprinting);
  let top = p.crouching ? P.crouchSpeed : p.sprinting ? P.sprintSpeed : P.runSpeed;
  top *= (1 - p.aimSlow) * (1 - p.burden) * (1 - p.weigh);
  if (p.snared > 0) top = 0; // a trap holds his leg
  if (p.swim) top = Math.min(top, P.swimSpeed);
  else if (p.wet > 0.15) top *= 1 - P.wadeSlow * Math.min(1, p.wet / P.swimDepth);
  const sin = Math.sin(p.yaw);
  const cos = Math.cos(p.yaw);
  const wx = (-sin * f + cos * s) * top;
  const wz = (-cos * f - sin * s) * top;
  const maxDv = (p.swim ? P.swimAccel : p.onGround || p.ladder ? P.accel : P.airAccel) * dt;
  let ax = wx - p.vx;
  let az = wz - p.vz;
  const al = Math.hypot(ax, az);
  if (al > maxDv) {
    ax *= maxDv / al;
    az *= maxDv / al;
  }
  p.vx += ax;
  p.vz += az;
  if (p.rush) {
    p.rush.t -= dt;
    if (p.rush.t <= 0 || !p.onGround || p.swim || p.ladder || p.snared > 0) p.rush = null;
    else {
      p.vx = p.rush.dx * p.rush.speed;
      p.vz = p.rush.dz * p.rush.speed;
    }
  }

  // Jumping: a press a moment before landing still counts, and so does one a moment after walking off an edge.
  p.jumpBuf = input.jump && !p.swim && !(p.snared > 0) ? P.jumpBuffer : Math.max(0, p.jumpBuf - dt);
  // On a ladder Space lets go of it.
  p.offLadder = Math.max(0, p.offLadder - dt);
  if (p.ladder && !p.onGround && input.jump) {
    p.offLadder = P.ladderOff;
    p.jumpBuf = 0;
  }
  p.air = p.onGround ? 0 : p.air + dt;
  let jumped = false;
  if (p.jumpBuf > 0 && (p.onGround || (p.air < P.coyote && p.vy <= 0))) {
    p.vy = P.jumpSpeed;
    p.onGround = false;
    p.jumpBuf = 0;
    p.air = P.coyote;
    jumped = true;
    events.push({ type: 'jump' });
  }
  // A ladder holds him: no falling while he is on it. Pushing into it climbs; backing off it or Ctrl goes down, and
  // so does pushing into it while looking well down. At its top he walks off it onto the floor. Not with a crate or
  // a barrel in both arms.
  const lad = jumped || p.offLadder > 0 || p.burden > 0 ? null : ladderAt(world, p);
  p.ladder = false;
  const bitten = !!lad?.ice;
  if (bitten && !p.bite) events.push({ type: 'bite', x: p.x, y: p.y + p.eye, z: p.z });
  p.bite = bitten;
  if (lad) {
    const push = top > 0 ? (wx * lad.nx + wz * lad.nz) / top : 0;
    let way = 0;
    if (push > 0.3) way = p.pitch < -0.7 ? -1 : 1;
    else if (push < -0.3 || input.crouch) way = -1;
    if (way > 0 && p.y >= lad.y1) way = 0;
    if (way < 0 && p.onGround) way = 0;
    if (way !== 0 || !p.onGround) {
      p.ladder = true;
      p.vy = way > 0 ? Math.min(P.climbSpeed, (lad.y1 + 0.02 - p.y) / dt) : way * P.climbSpeed;
      // While he climbs, his push goes into climbing: he does not walk through the ladder or away from it. To
      // the side he can still step off.
      if (way !== 0) {
        const vn = p.vx * lad.nx + p.vz * lad.nz;
        p.vx -= vn * lad.nx;
        p.vz -= vn * lad.nz;
        // His head meets the boards the ladder goes up past (he swam in from under the jetty): he leans out from
        // it until he is clear of them. He hung there for good (2026-12-27).
        if (way > 0 && blockedAt(world, p.x, p.y + 0.1, p.z, p.r, p.h)) {
          for (let d = 0.1; d < 1.05; d += 0.1) {
            if (blockedAt(world, p.x - lad.nx * d, p.y + 0.1, p.z - lad.nz * d, p.r, p.h)) continue;
            p.vx -= lad.nx * 1.5;
            p.vz -= lad.nz * 1.5;
            p.vy = Math.min(0, p.vy);
            break;
          }
        }
      }
    }
  }
  // Over an edge: his feet come up to it, and he goes on.
  if (p.over) {
    const k = p.over;
    k.t += dt;
    if (p.ladder || k.t > 0.5 || p.y >= k.y) p.over = null;
    else {
      p.vy = Math.min(P.overSpeed, (k.y + 0.02 - p.y) / dt);
      const along = p.vx * k.dx + p.vz * k.dz;
      if (along < P.overPush) {
        p.vx += k.dx * (P.overPush - along);
        p.vz += k.dz * (P.overPush - along);
      }
    }
  }
  if (!p.ladder && !p.over) {
    // Deeper than he floats the water carries him: it takes the speed he came in with and lifts him to where
    // his shoulders are out. Above that he falls and stands as on land.
    if (water && p.y < floatY + 0.02) {
      const want = Math.max(-0.5, Math.min(P.swimRise, (floatY - p.y) * 6));
      p.vy += (want - p.vy) * Math.min(1, 9 * dt);
    } else p.vy = Math.max(-P.maxFall, p.vy - P.gravity * (p.leap ? SHOW.light : 1) * dt);
  }

  if (p.onGround) p.leap = false;
  const wasGround = p.onGround;
  // A swimmer comes out where the ground rises to him: a beach, a step, a low stone (as a walker steps up).
  if (p.swim) p.onGround = true;
  const fallSpeed = -p.vy;
  const x0 = p.x;
  const z0 = p.z;
  moveBody(world, p, p.vx * dt, p.vy * dt, p.vz * dt, P.stepHeight, wasGround && !jumped && !p.swim);
  if (p.hitWall) {
    p.vx = (p.x - x0) / dt;
    p.vz = (p.z - z0) / dt;
  }
  if (p.hitHead && p.vy > 0) p.vy = 0;
  if (p.over) {
    if (p.y >= p.over.y) p.vy = 0;
    if (p.y >= p.over.y || p.hitHead) {
      // He is up: he goes on over it as he was going, even if a thin rail would hold him for a step.
      if (!p.hitHead) {
        p.vx = p.over.dx * Math.max(P.overPush, Math.abs(wx));
        p.vz = p.over.dz * Math.max(P.overPush, Math.abs(wz));
      }
      p.over = null;
    }
  } else if (p.swim && p.hitWall && !p.ladder && !p.burden && top > 0) {
    // Out of the water, over the edge of a jetty, a balcony, a raft: what lies no more than an arm over it.
    p.over = edgeBefore(world, p, wx / top, wz / top, water.y + P.swimOut - p.y, p.h);
    if (p.over) events.push({ type: 'over', mat: p.over.mat, wet: true });
  } else if (p.hitWall && !p.onGround && !p.swim && !p.ladder && !p.burden && !(p.snared > 0) && p.offLadder <= 0 && p.vy > -6 && top > 0) {
    p.over = edgeBefore(world, p, wx / top, wz / top);
    if (p.over) events.push({ type: 'over', mat: p.over.mat });
  }
  let landed = 0;
  let up = 0;
  if (p.onGround && !jumped) {
    if (!wasGround && !p.swim) {
      landed = fallSpeed;
      const net = p.ground?.mat === 'net';
      const hurt = fallSpeed > P.fallHurtSpeed && !net ? Math.round((fallSpeed - P.fallHurtSpeed) * P.fallHurtPerSpeed * (world.soft ? P.fallSoft : 1)) : 0;
      events.push({ type: 'land', speed: fallSpeed, hurt, mat: p.ground?.mat ?? 'ground' });
      // A net takes the fall and throws him up again.
      if (net && fallSpeed > NET.least) up = Math.min(NET.most, fallSpeed * NET.give);
    }
    p.vy = up;
    if (up) p.onGround = false;
  }

  if (p.ladder) {
    p.rung += Math.abs(p.y - p.py);
    if (p.rung >= 0.32) {
      p.rung = 0;
      events.push({ type: 'rung' });
    }
  }

  // Footsteps, and how far away he is heard.
  p.speed = Math.hypot(p.vx, p.vz);
  const quiet = p.crouching;
  if (p.swim && !p.ladder) {
    if (p.speed > 0.5) {
      p.stride += p.speed * dt;
      if (p.stride >= P.swimStroke) {
        p.stride = 0;
        events.push({ type: 'stroke' });
      }
    }
  } else if (p.onGround && p.speed > 0.6) {
    p.stride += p.speed * dt;
    const pace = p.crouching ? 1.15 : p.sprinting ? 2.55 : 2.15;
    if (p.stride >= pace) {
      p.stride = 0;
      events.push({ type: 'footstep', quiet, mat: p.wet > 0.12 ? 'water' : p.ground?.mat ?? 'ground' });
    }
  } else if (p.speed <= 0.6) p.stride = 0;
  if (p.swim) p.noise = p.speed > 0.5 ? P.noiseSwim : 0;
  else if (landed > 4) p.noise = P.noiseLand;
  else if (!p.onGround || p.speed < 1) p.noise = 0;
  else if (p.crouching) p.noise = P.noiseCrouch;
  else if (p.sprinting) p.noise = P.noiseSprint;
  else p.noise = P.noiseRun;
}

const BEFORE = [];

/**
 * The edge he pushes at in the air, near enough over his feet to climb over, with room for him on it (bent, if he must), or
 * null. Not where a wall nobody sees stands on it, and not one of glass.
 */
function edgeBefore(world, p, dx, dz, reach = P.overReach, high = P.crouchHeight) {
  // Square to the wall, as his body is: the side he pushes at more.
  const [sx, sz] = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)];
  if (Math.abs(dx * sx + dz * sz) < 0.5) return null;
  const x = p.x + sx * 0.25;
  const z = p.z + sz * 0.25;
  const near = gather(world, x - p.r, z - p.r, x + p.r, z + p.r, BEFORE);
  let y = p.y;
  let mat = null;
  for (let again = true; again; ) {
    again = false;
    for (const b of near) {
      if (!hits(b, x - p.r, y, z - p.r, x + p.r, y + (mat === null ? high : P.crouchHeight), z + p.r)) continue;
      if (b.mat === 'edge' || b.mat === 'glass' || b.air || b.y1 - p.y > reach) return null;
      y = b.y1;
      mat = b.mat;
      again = true;
    }
  }
  if (mat === null) return null;
  // Not where he would knock his head on the way up; where there is no room to stand (a window) he bends first.
  if (blockedAt(world, p.x, y, p.z, p.r, P.crouchHeight)) return null;
  if (blockedAt(world, x, y, z, p.r, P.standHeight) || blockedAt(world, p.x, y, p.z, p.r, P.standHeight)) p.bend = 0.3;
  if (blockedAt(world, x, y, z, p.r, p.h) || blockedAt(world, p.x, y, p.z, p.r, p.h)) return null;
  return { y, dx: sx, dz: sz, t: 0, mat };
}

/** One step on the rope: up to over what it holds, then onto it; or straight up to it, where there is nothing to stand on. */
function onRope(world, p, input, dt) {
  const k = p.pull;
  k.t += dt;
  const up = k.over !== null && p.y < k.over - 0.04 && !k.up;
  if (k.over !== null && !up) k.up = true;
  const [tx, ty, tz] = up ? [k.wx, k.over, k.wz] : [k.x, k.over !== null ? p.y : k.y, k.z];
  const dx = tx - p.x;
  const dy = ty - p.y;
  const dz = tz - p.z;
  const d = Math.hypot(dx, dy, dz) || 1e-6;
  const go = Math.min(d, Math.min(k.speed, 3 + k.t * 30) * dt);
  const [x, y, z] = [p.x, p.y, p.z];
  moveBody(world, p, (dx / d) * go, (dy / d) * go, (dz / d) * go, k.up ? P.stepHeight : 0, false);
  // His head meets the edge from under it: he swings out from it.
  if (up && p.hitHead) {
    k.wx -= k.ix * dt * 3;
    k.wz -= k.iz * dt * 3;
  }
  const went = Math.hypot(p.x - x, p.y - y, p.z - z);
  k.stuck = went < go * 0.3 ? k.stuck + dt : 0;
  p.vx = (p.x - x) / dt;
  p.vy = (p.y - y) / dt;
  p.vz = (p.z - z) / dt;
  p.onGround = false;
  p.ground = null;
  p.air = P.coyote;
  p.jumpBuf = 0;
  p.speed = 0;
  p.stride = 0;
  p.noise = 0;
  const there = !up && d < (k.over !== null ? 0.12 : 0.35);
  if (!there && !input.jump && !input.crouch && k.stuck < 0.35 && k.t < 3) return;
  p.pull = null;
  if (there && k.over !== null) {
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
  } else {
    // Let go of: some of the pull stays with him, and a hop.
    p.vx *= 0.6;
    p.vz *= 0.6;
    p.vy = Math.max(-1, Math.min(4.5, p.vy * 0.6 + (input.jump ? 1.5 : 0)));
  }
}

/**
 * The ladder a body is on: its space is as wide as the ladder and reaches a little way out towards the climber.
 */
function ladderAt(world, p) {
  const list = world.ladders;
  if (!list) return null;
  for (let k = 0; k < list.length; k++) {
    const l = list[k];
    if (l.ice && !p.axe) continue; // too smooth for bare hands
    if (p.x + p.r > l.x0 && p.x - p.r < l.x1 && p.z + p.r > l.z0 && p.z - p.r < l.z1 && p.y <= l.y1 + 0.05 && p.y + p.h > l.y0) return l;
  }
  return null;
}

/** Where the player's eye is, and the way he looks, as plain numbers. */
export function eyeOf(p) {
  return [p.x, p.y + p.eye, p.z];
}

export function lookDir(yaw, pitch) {
  const cp = Math.cos(pitch);
  return [-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp];
}
