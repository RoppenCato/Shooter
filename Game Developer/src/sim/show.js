// The show in the great tent: swings to fly on, rings that burn, and the rope that starts it all. A pure step, as the
// rest of the rules; the numbers are in src/data/show.js. Everything here is Wade, GD's way ("mine") of Robin's wish
// of 2026-12-28 ("swings comjng down feom the roof, flaming rings etc").
//
// A level says "show": { pull: the id of the rope (level.pulls), opens: [doors that spring open when it is pulled], behind: [x0, z0, x1,
// z1, how high], the stage and what is round it }. Whoever is behind the curtain before it goes up, by whatever way, or has struck the wanted man
// there, has begun the show with that: nobody can be shut in, and the wanted man never fights before his time (Robin, 2026-12-30).
// The swings and rings are the plans' own (p.show), in the house's metres:
//   swings: { id, x, z, along: 'x' | 'z', top (where its ropes hang from), rope (their length), wide (degrees it is held
//             back at either end), lit: true (it hangs there from the start) }
//   fires:  { id, x, y, z, r (to the hoop's middle), along: 'x' | 'z' (the way one goes through it), hang: true (no stand),
//             lit: true (it burns from the start) }
// A swing rests hooked at one of its ends, where a platform is. Whoever stands at the other end gets it sent over. He
// takes it with E, or in the air when it comes near his hands; Space lets go; at the far end he steps off by himself.
//
// Events pushed: show { x, y, z }, hoop { id, x, y, z, r }, trapeze { what: 'take' | 'low' | 'off' | 'step' | 'bump', id, x, y, z,
// speed, in: seconds until the lowest point (low) }, burn { id, x, y, z }.

import { SHOW as S } from '../data/show.js';
import { PLAYER as P } from '../data/player.js';
import { blockedAt } from './collide.js';
import { springOpen } from './doors.js';

export function makeShow(level) {
  return {
    on: false,
    t: 0,
    swings: (level.show?.swings ?? []).map((d) => ({ id: d.id, th: -d.wide, pth: -d.wide, w: 0, hook: -1, up: d.lit ? 0 : 1, pup: d.lit ? 0 : 1 })),
    fires: (level.show?.fires ?? []).map((d) => ({ id: d.id, lit: !!d.lit, cool: 0 })),
  };
}

const ease = (k) => k * k * (3 - 2 * k);

/** Where a swing's bar is: [x, y, z]. `up`: 0 in its place, 1 under the roof. */
export function barAt(d, th, up = 0) {
  const out = Math.sin(th) * d.rope;
  return [d.x + (d.along === 'x' ? out : 0), d.top - Math.cos(th) * d.rope + ease(up) * S.high, d.z + (d.along === 'z' ? out : 0)];
}

/** The rope is pulled: the rings catch fire one after another, the swings come down, the curtain opens. */
export function startShow(g, events) {
  if (g.show.on) return;
  g.show.on = true;
  g.show.t = 0;
  events.push({ type: 'show', x: g.player.x, y: g.player.y + 2, z: g.player.z });
  for (const id of g.level.show.opens) springOpen(g, id, 'show', events);
}

/** The swing whose bar is within his reach, or null: for E. */
export function swingSeen(g) {
  const p = g.player;
  if (p.swing || !p.onGround) return null;
  for (let i = 0; i < g.show.swings.length; i++) {
    const s = g.show.swings[i];
    if (s.up > 0) continue;
    const [x, y, z] = barAt(g.level.show.swings[i], s.th);
    if (Math.hypot(x - p.x, y - p.y - S.hang, z - p.z) < S.reach) return { i, id: s.id };
  }
  return null;
}

export function takeSwing(g, i, events) {
  const p = g.player;
  const d = g.level.show.swings[i];
  const s = g.show.swings[i];
  const [x, y, z] = barAt(d, s.th);
  // In the air he brings his own speed to it.
  if (s.hook !== 0) s.w = 0;
  else s.w = (s.w + (d.along === 'x' ? p.vx : p.vz) / d.rope) / 2;
  p.swing = { i, t: 0, ox: p.x - x, oy: p.y - (y - S.hang), oz: p.z - z, side: s.hook, step: null };
  s.hook = 0;
  p.leap = false;
  p.onGround = false;
  p.crouching = false;
  p.crouch = 0;
  p.h = P.standHeight;
  p.eye = P.standEye;
  p.vy = 0;
  events.push({ type: 'trapeze', what: 'take', id: s.id, x, y, z, speed: 0 });
}

/** One step of the pendulum. Returns 1 or -1 when it turns at that end of its way. */
function sway(d, s, dt) {
  const k = P.gravity / d.rope;
  // It always comes up to its ends again: what it lost it gets back, what it has too much of it loses.
  const full = k * (1 - Math.cos(d.wide));
  const has = 0.5 * s.w * s.w + k * (1 - Math.cos(s.th));
  s.w *= 1 + Math.max(-1, Math.min(1, (full - has) / full)) * 2 * dt;
  s.w -= k * Math.sin(s.th) * dt;
  const was = s.th;
  s.th += s.w * dt;
  const turned = Math.abs(s.th) >= d.wide - 0.01 || (Math.abs(s.th) > d.wide * 0.88 && Math.sign(s.w) !== Math.sign(s.th));
  if (!turned || Math.sign(s.th) !== Math.sign(s.th - was || s.th)) return turned && Math.abs(s.th) > d.wide ? Math.sign(s.th) : 0;
  return Math.sign(s.th);
}

/** He hangs on a swing: it carries him in place of his feet. */
export function hangOn(g, input, dt, events) {
  const p = g.player;
  const h = p.swing;
  const d = g.level.show.swings[h.i];
  const s = g.show.swings[h.i];
  p.px = p.x;
  p.py = p.y;
  p.pz = p.z;
  p.peye = p.eye;
  p.yaw = input.yaw ?? p.yaw;
  p.pitch = Math.max(-1.5, Math.min(1.5, input.pitch ?? p.pitch));
  p.noise = 0;
  p.sprinting = false;
  h.t += dt;
  const go = (x, y, z) => {
    p.vx = (x - p.x) / dt;
    p.vy = (y - p.y) / dt;
    p.vz = (z - p.z) / dt;
    p.x = x;
    p.y = y;
    p.z = z;
    p.speed = Math.hypot(p.vx, p.vz);
  };
  const off = (what) => {
    p.swing = null;
    p.lastSwing = h.i; // not the same one again before his feet have been down
    p.offSwing = S.off;
    p.air = P.coyote; // no jump out of the air
    p.jumpBuf = 0;
    events.push({ type: 'trapeze', what, id: s.id, x: p.x, y: p.y, z: p.z, speed: Math.hypot(p.vx, p.vy, p.vz) });
  };
  // The end of the way: over the platform's edge, and down on his feet.
  if (h.step) {
    const k = Math.min(1, (h.step.t += dt) / S.step);
    const [a, b] = [h.step.from, h.step.to];
    const e = ease(k);
    go(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * k + 0.22 * Math.sin(Math.PI * k), a[2] + (b[2] - a[2]) * e);
    if (k < 1) return;
    p.vx = p.vy = p.vz = 0;
    off('step');
    return;
  }
  s.pth = s.th;
  const end = sway(d, s, dt);
  // On the way in: how long until the lowest point. It is told once a pass, a moment ahead.
  const beat = Math.sqrt(P.gravity / d.rope);
  const low = s.th * s.w < 0 ? Math.atan2(beat * Math.abs(s.th), Math.abs(s.w)) / beat : Infinity;
  if (low === Infinity) h.told = false;
  else if (!h.told && low <= S.early) {
    h.told = true;
    events.push({ type: 'trapeze', what: 'low', id: s.id, in: low, x: p.x, y: p.y + S.hang, z: p.z, speed: Math.hypot(s.w, beat * s.th) * d.rope });
  }
  const [bx, by, bz] = barAt(d, s.th);
  const k = Math.max(0, 1 - h.t / S.take) ** 2;
  const [x, y, z] = [bx + h.ox * k, by - S.hang + h.oy * k, bz + h.oz * k];
  // Something in the way (while he has only just taken it he may still brush the platform).
  if (h.t > S.take + 0.1 && blockedAt(g.world, x, y, z, p.r, p.h)) {
    p.vx = p.vz = 0;
    p.vy = Math.min(0, p.vy);
    off('bump');
    return;
  }
  go(x, y, z);
  if (input.jump || input.crouch) {
    if (input.jump) {
      p.vy += S.hop;
      p.leap = true;
    }
    off('off');
    return;
  }
  if (!end || h.t < 0.6) return;
  // At an end with a floor to stand on he gets off; without one he swings back.
  const [tx, tz] = [x + (d.along === 'x' ? end * S.aside : 0), z + (d.along === 'z' ? end * S.aside : 0)];
  const floor = blockedAt(g.world, tx, y - 0.75, tz, p.r, 0.75);
  if (!floor || floor.see || blockedAt(g.world, tx, floor.y1 + 0.02, tz, p.r, p.h)) return;
  s.hook = end;
  s.w = 0;
  s.th = end * d.wide;
  h.step = { t: 0, from: [p.x, p.y, p.z], to: [tx, floor.y1, tz] };
}

/** How far a man's body is from a burning hoop's fire, at the nearest. */
function nearHoop(d, p) {
  let least = Infinity;
  for (let k = 0; k <= 4; k++) {
    const y = p.y + 0.15 + ((p.h - 0.3) * k) / 4;
    const [along, side] = d.along === 'x' ? [p.x - d.x, p.z - d.z] : [p.z - d.z, p.x - d.x];
    least = Math.min(least, Math.hypot(along, Math.hypot(side, y - d.y) - d.r));
  }
  return least;
}

/** Is he behind the curtain already, or is the man who waits there hurt? */
function tooSoon(g) {
  const b = g.level.show.behind;
  if (!b) return false;
  const p = g.player;
  if (p.x > b[0] && p.x < b[2] && p.z > b[1] && p.z < b[3] && p.y < b[4]) return true;
  const chief = g.enemies.find((e) => e.id === g.level.goal.enemy);
  return !!chief && chief.health < chief.max;
}

export function stepShow(g, dt, events, api) {
  const show = g.show;
  const p = g.player;
  const L = g.level.show;
  if (!show.on && tooSoon(g)) {
    g.pulls.find((q) => q.id === L.pull).done = true;
    startShow(g, events);
  }
  if (show.on) show.t += dt;
  show.fires.forEach((f, i) => {
    const d = L.fires[i];
    if (!f.lit && show.on && show.t > S.first + (d.after ?? i) * S.spread) {
      f.lit = true;
      events.push({ type: 'hoop', id: f.id, x: d.x, y: d.y, z: d.z, r: d.r });
    }
    f.cool -= dt;
    if (!f.lit || f.cool > 0 || !p.alive || Math.hypot(p.x - d.x, p.z - d.z) > d.r + 1.5 || nearHoop(d, p) > S.fire.thick + p.r * 0.4) return;
    f.cool = S.fire.every;
    events.push({ type: 'burn', id: f.id, x: p.x, y: p.y + 1, z: p.z });
    api.hurtPlayer(S.fire.hurt, d.x, d.z);
  });
  p.offSwing = Math.max(0, (p.offSwing ?? 0) - dt);
  if (p.onGround) p.lastSwing = null;
  show.swings.forEach((s, i) => {
    s.pup = s.up;
    if (s.up > 0) {
      if (show.on) s.up = Math.max(0, s.up - dt / S.down);
      s.pth = s.th;
      return;
    }
    if (p.swing?.i === i) return;
    const d = L.swings[i];
    s.pth = s.th;
    if (s.hook !== 0) {
      // Somebody stands at its other end: it is sent over to him.
      const [x, y, z] = barAt(d, -s.hook * d.wide);
      if (p.alive && p.onGround && Math.hypot(x - p.x, z - p.z) < 3 && Math.abs(y - S.hang - p.y) < 1.2) s.hook = 0;
      return;
    }
    const end = sway(d, s, dt);
    if (end) {
      s.hook = end;
      s.th = end * d.wide;
      s.w = 0;
      return;
    }
    // In the air, his hands free, and it comes by: he has it.
    if (!p.alive || p.onGround || p.swing || p.lastSwing === i || p.ladder || p.pull || p.offSwing > 0 || g.carry !== null) return;
    const [x, y, z] = barAt(d, s.th);
    if (Math.hypot(x - p.x, y - p.y - S.hang, z - p.z) < S.catch) takeSwing(g, i, events);
  });
  // One that is hooked is caught in the air too.
  if (p.alive && !p.onGround && !p.swing && !p.ladder && !p.pull && !(p.offSwing > 0) && g.carry === null) {
    show.swings.forEach((s, i) => {
      if (p.swing || s.up > 0 || s.hook === 0 || p.lastSwing === i) return;
      const [x, y, z] = barAt(L.swings[i], s.th);
      if (Math.hypot(x - p.x, y - p.y - S.hang, z - p.z) < S.catch) takeSwing(g, i, events);
    });
  }
}
