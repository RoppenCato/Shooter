// The player's body: walking, sneaking (Shift), crouching (Ctrl), jumping (Space), falling, climbing a ladder (walk
// into it; back off it or Ctrl to go down; Space lets go). A pure step: the same
// body and the same keys give the same next body. The felt numbers are in src/data/player.js.

import { moveBody, blockedAt } from './collide.js';
import { PLAYER as P } from '../data/player.js';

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
    sneaking: false,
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
  };
}

/**
 * input: { fwd, strafe (-1..1), yaw, pitch (radians, where he looks), jump (pressed this step), crouch, sneak (held) }.
 * Events pushed: jump, land { speed, hurt }, footstep { quiet, mat }, rung (a hand and a foot on a ladder).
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

  // Crouching: down at once, up only where there is room to stand.
  if (input.crouch) p.crouching = true;
  else if (p.crouching && !blockedAt(world, p.x, p.y, p.z, p.r, P.standHeight)) p.crouching = false;
  const target = p.crouching ? 1 : 0;
  const dc = dt / P.crouchTime;
  p.crouch += Math.max(-dc, Math.min(dc, target - p.crouch));
  p.h = P.standHeight + (P.crouchHeight - P.standHeight) * p.crouch;
  p.eye = P.standEye + (P.crouchEye - P.standEye) * p.crouch;
  p.sneaking = !!input.sneak;

  // Where the keys want him to go.
  let f = input.fwd || 0;
  let s = input.strafe || 0;
  const len = Math.hypot(f, s);
  if (len > 1) {
    f /= len;
    s /= len;
  }
  let top = p.crouching ? P.crouchSpeed : p.sneaking ? P.sneakSpeed : P.runSpeed;
  top *= (1 - p.aimSlow) * (1 - p.burden);
  const sin = Math.sin(p.yaw);
  const cos = Math.cos(p.yaw);
  const wx = (-sin * f + cos * s) * top;
  const wz = (-cos * f - sin * s) * top;
  const maxDv = (p.onGround || p.ladder ? P.accel : P.airAccel) * dt;
  let ax = wx - p.vx;
  let az = wz - p.vz;
  const al = Math.hypot(ax, az);
  if (al > maxDv) {
    ax *= maxDv / al;
    az *= maxDv / al;
  }
  p.vx += ax;
  p.vz += az;

  // Jumping: a press a moment before landing still counts, and so does one a moment after walking off an edge.
  p.jumpBuf = input.jump ? P.jumpBuffer : Math.max(0, p.jumpBuf - dt);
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
      }
    }
  }
  if (!p.ladder) p.vy = Math.max(-P.maxFall, p.vy - P.gravity * dt);

  const wasGround = p.onGround;
  const fallSpeed = -p.vy;
  const x0 = p.x;
  const z0 = p.z;
  moveBody(world, p, p.vx * dt, p.vy * dt, p.vz * dt, P.stepHeight, wasGround && !jumped);
  if (p.hitWall) {
    p.vx = (p.x - x0) / dt;
    p.vz = (p.z - z0) / dt;
  }
  if (p.hitHead && p.vy > 0) p.vy = 0;
  let landed = 0;
  if (p.onGround && !jumped) {
    if (!wasGround) {
      landed = fallSpeed;
      const hurt = fallSpeed > P.fallHurtSpeed ? Math.round((fallSpeed - P.fallHurtSpeed) * P.fallHurtPerSpeed) : 0;
      events.push({ type: 'land', speed: fallSpeed, hurt });
    }
    p.vy = 0;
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
  const quiet = p.sneaking || p.crouching;
  if (p.onGround && p.speed > 0.6) {
    p.stride += p.speed * dt;
    const pace = p.crouching ? 1.15 : p.sneaking ? 1.3 : 2.15;
    if (p.stride >= pace) {
      p.stride = 0;
      events.push({ type: 'footstep', quiet, mat: p.ground?.mat ?? 'ground' });
    }
  } else if (p.speed <= 0.6) p.stride = 0;
  if (landed > 4) p.noise = P.noiseLand;
  else if (!p.onGround || p.speed < 1) p.noise = 0;
  else if (p.sneaking) p.noise = P.noiseSneak;
  else if (p.crouching) p.noise = P.noiseCrouch;
  else p.noise = P.noiseRun;
}

/** The ladder a body is on: its space is as wide as the ladder and reaches a little way out towards the climber. */
function ladderAt(world, p) {
  const list = world.ladders;
  if (!list) return null;
  for (let k = 0; k < list.length; k++) {
    const l = list[k];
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
