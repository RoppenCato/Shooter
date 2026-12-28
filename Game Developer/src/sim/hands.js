// The two things in his hand that are no guns: dynamite and the lasso (Robin, 2026-12-27: "Do dynamite, lasso ..."). Pure,
// as the rest of the rules. The numbers are in src/data/weapons.js (WEAPONS.dynamite and WEAPONS.lasso); what a stick
// does once it is out of his hand is with the other things that fly (src/sim/bosses.js, kind "stick").
//
// Dynamite: w.lit is how long the stick in his hand has burnt, or null. The lasso: g.rope is the rope while it is out:
//   { mode: 'swing' (about to leave the hand), 'out' (the loop flies), 'man', 'thing', 'load' (a box or a weapon that
//     lies about), 'post' (it holds and pulls him), 'home', t, climb, x, y, z (the loop), px, py, pz, dx, dy, dz, far, who }
// Events pushed: lit, stickThrown { id }, stickLaid { id }, and { type: 'rope', what: 'throw' | 'man' | 'thing' | 'load' |
// 'post' | 'miss' | 'free', x, y, z }.

import { raycast, blockedAt } from './collide.js';
import { shapeOf } from './shape.js';
import { lift } from './things.js';
import { WEAPONS, ROPE_SLIDES } from '../data/weapons.js';
import { THINGS } from '../data/things.js';
import { PICKUPS } from '../data/pickups.js';

/** One step with a stick in his hand. hand: { throwStick(origin, dir, fuse), layStick(), goesOff() }. `ready`: he is not resting. */
export function stepDynamite(w, W, input, dt, ready, origin, dir, hand, events) {
  const P = W.primary;
  if (w.lit !== null) {
    w.lit += dt;
    if (w.lit >= P.fuse) {
      w.lit = null;
      if (!w.free) w.mag.dynamite -= 1;
      hand.goesOff();
      return P.interval;
    }
    if (!input.fire && w.lit >= P.at) {
      const left = P.fuse - w.lit;
      w.lit = null;
      if (!w.free) w.mag.dynamite -= 1;
      hand.throwStick(origin, dir, left);
      return P.interval;
    }
    return 0;
  }
  if (!ready || w.mag.dynamite <= 0) return 0;
  if (input.firePressed) {
    w.lit = 0;
    events.push({ type: 'lit', weapon: W.id });
  } else if (input.altPressed) {
    if (!w.free) w.mag.dynamite -= 1;
    hand.layStick();
    return W.alt.interval;
  }
  return 0;
}

/** He throws the loop: at a man or a thing, or (`climb`) at something that holds. */
export function throwRope(g, climb, events, by = 'lasso') {
  if (g.rope) return false;
  g.rope = { mode: 'swing', by, t: 0, climb, x: g.player.x, y: g.player.y + g.player.eye, z: g.player.z, px: 0, py: 0, pz: 0, dx: 0, dy: 0, dz: 0, far: 0, who: null, stuck: 0 };
  events.push({ type: 'swing', weapon: by, throw: true, climb });
  return true;
}

export function dropRope(g) {
  if (g.rope?.mode === 'post') g.player.pull = null;
  g.rope = null;
}

/** The rope while it is out, one step on. dir: the way he looks. api: the game's (trip, hurtEnemy). */
export function stepRope(g, dir, dt, events, api) {
  const r = g.rope;
  if (!r) return;
  const p = g.player;
  const W = WEAPONS[r.by];
  const S = r.climb ? W.alt : W.primary;
  const tell = (what) => events.push({ type: 'rope', what, by: r.by, x: r.x, y: r.y, z: r.z });
  const miss = () => {
    tell('miss');
    r.mode = 'home';
    r.t = 0;
  };
  // His hands are full, he swims, he is down, or another weapon came up: the rope is let go.
  if (!p.alive || (p.swim && !W.wet) || g.weapons.current !== r.by || (g.carry !== null && r.mode !== 'home')) {
    dropRope(g);
    return;
  }
  r.t += dt;
  r.px = r.x;
  r.py = r.y;
  r.pz = r.z;
  if (r.mode === 'swing') {
    r.x = r.px = p.x;
    r.y = r.py = p.y + p.eye - 0.15;
    r.z = r.pz = p.z;
    if (r.t < S.at) return;
    r.mode = 'out';
    r.t = 0;
    [r.dx, r.dy, r.dz] = dir;
    tell('throw');
    return;
  }
  if (r.mode === 'out') {
    const len = S.speed * dt;
    const wall = raycast(g.world, r.x, r.y, r.z, r.dx, r.dy, r.dz, len);
    const go = wall ? wall.t : len;
    if (!r.climb) {
      const got = caught(g, r, go, S.wide);
      if (got) {
        r.who = got.who;
        r.mode = got.mode;
        r.t = 0;
        r.x = got.x;
        r.y = got.y;
        r.z = got.z;
        tell(got.mode);
        if (got.mode === 'man') {
          // A wanted man stands: the rope burns him, and that is all.
          if (!api.trip(got.man, S.down, S.drag, S.near)) r.mode = 'home';
          api.hurtEnemy(got.man, S.damage);
        }
        return;
      }
    }
    r.x += r.dx * go;
    r.y += r.dy * go;
    r.z += r.dz * go;
    r.far += go;
    if (wall) {
      if (!r.climb || ROPE_SLIDES.includes(wall.box.mat) || wall.box.thing) return miss();
      r.mode = 'post';
      r.t = 0;
      p.pull = hold(g, r, wall, S.pull);
      tell('post');
      return;
    }
    if (r.far >= S.reach) miss();
    return;
  }
  if (r.mode === 'man') {
    const e = g.enemies.find((o) => o.id === r.who);
    if (!e || r.t > 0.9 || !(e.drag > 0)) {
      r.mode = 'home';
      r.t = 0;
      return;
    }
    r.x = e.x;
    r.y = e.y + 0.4;
    r.z = e.z;
    return;
  }
  if (r.mode === 'thing') {
    // It comes along the rope for a moment, then it is in his arms.
    const t = g.things[r.who];
    if (!t || !t.alive || t.held) return void miss();
    if (r.t >= 0.16) {
      lift(g, t, events);
      r.mode = 'home';
      r.t = 0;
    }
    return;
  }
  if (r.mode === 'load') {
    const k = g.pickups.find((o) => o.id === r.who);
    if (!k || k.taken) {
      r.mode = 'home';
      r.t = 0;
      return;
    }
    const dx = p.x - k.x;
    const dy = p.y + 0.4 - k.y;
    const dz = p.z - k.z;
    const d = Math.hypot(dx, dy, dz);
    const m = Math.min(1, (13 * dt) / (d || 1));
    k.x += dx * m;
    k.y += dy * m;
    k.z += dz * m;
    r.x = k.x;
    r.y = k.y + 0.1;
    r.z = k.z;
    if (r.t > 1.2) miss();
    return;
  }
  if (r.mode === 'post') {
    if (!p.pull) {
      tell('free');
      r.mode = 'home';
      r.t = 0;
    }
    return;
  }
  // Home: the loop comes back to his hand.
  const k = Math.min(1, dt * 14);
  r.x += (p.x - r.x) * k;
  r.y += (p.y + p.eye - 0.3 - r.y) * k;
  r.z += (p.z - r.z) * k;
  if (r.t > 0.3) g.rope = null;
}

/** What the loop meets on this step: the nearest man, thing or load beside its way. */
function caught(g, r, go, wide) {
  let best = null;
  let bt = go + 0.001;
  const near = (x, y, z, w) => {
    const t = Math.max(0, Math.min(go, (x - r.x) * r.dx + (y - r.y) * r.dy + (z - r.z) * r.dz));
    return t < bt && Math.hypot(r.x + r.dx * t - x, r.y + r.dy * t - y, r.z + r.dz * t - z) < w ? t : -1;
  };
  for (const e of g.enemies) {
    if (!e.alive || e.hid || e.peaceful || e.down > 0) continue;
    const top = shapeOf(e).top;
    // Anywhere from his knees to his hat: the nearest height on him to the loop's own as it passes him.
    const past = Math.max(0, Math.min(go, ((e.x - r.x) * r.dx + (e.z - r.z) * r.dz) / (r.dx * r.dx + r.dz * r.dz || 1)));
    const y = Math.max(e.y + 0.4, Math.min(e.y + top + 0.2, r.y + r.dy * past));
    const t = near(e.x, y, e.z, wide);
    if (t >= 0) {
      bt = t;
      best = { mode: 'man', who: e.id, man: e, x: e.x, y: e.y + 1.1, z: e.z };
    }
  }
  for (const o of g.things) {
    if (!o.alive || o.held || !THINGS[o.kind].carry) continue;
    const y = o.y + o.h / 2;
    const t = near(o.x, y, o.z, 0.28 + o.r);
    if (t >= 0) {
      bt = t;
      best = { mode: 'thing', who: o.i, x: o.x, y, z: o.z };
    }
  }
  for (const k of g.pickups) {
    if (k.taken || PICKUPS[k.kind].star) continue; // a gold star is walked to
    const t = near(k.x, k.y + 0.25, k.z, 0.5);
    if (t >= 0) {
      bt = t;
      best = { mode: 'load', who: k.id, x: k.x, y: k.y + 0.2, z: k.z };
    }
  }
  return best;
}

/**
 * What the rope would do if he threw it now, for the ring round the crosshair ("mine", 2026-12-28: he could only find out by
 * throwing it). { catches: Mouse 1 would bring something back, holds: Mouse 2 would hold and pull him there }, or null with
 * neither rope in his hand.
 */
export function ropeSees(g, dir) {
  const W = WEAPONS[g.weapons.current];
  const line = W.alt.mode === 'line';
  if (W.hand !== 'lasso' && !line) return null;
  const p = g.player;
  if (g.rope || g.weapons.swap || !p.alive || g.carry !== null || (p.swim && !W.wet) || (line && !g.weapons.mag[W.id])) return { catches: false, holds: false };
  const r = { x: p.x, y: p.y + p.eye - 0.15, z: p.z, dx: dir[0], dy: dir[1], dz: dir[2] };
  const wall = raycast(g.world, r.x, r.y, r.z, r.dx, r.dy, r.dz, Math.max(W.alt.reach, W.primary.reach ?? 0));
  return {
    catches: !line && !!caught(g, r, Math.min(wall ? wall.t : Infinity, W.primary.reach), W.primary.wide),
    holds: !!wall && wall.t <= W.alt.reach && !ROPE_SLIDES.includes(wall.box.mat) && !wall.box.thing,
  };
}

/** Where the rope pulls him: onto what it holds, when there is room to stand on it near over the loop, else up to it. */
function hold(g, r, wall, speed) {
  const p = g.player;
  const b = wall.box;
  const flat = Math.hypot(r.dx, r.dz) || 1;
  const [ix, iz] = [r.dx / flat, r.dz / flat];
  const top = b.y1;
  if (top - r.y < 1.7 && top > p.y + 0.6) {
    for (const d of [0.45, 0.8, 1.2]) {
      const x = r.x + ix * d;
      const z = r.z + iz * d;
      if (blockedAt(g.world, x, top + 0.05, z, p.r, p.h) || !raycast(g.world, x, top + 0.3, z, 0, -1, 0, 0.6)) continue;
      return { over: top + 0.12, x, y: top + 0.05, z, wx: r.x - ix * (p.r + 0.12), wz: r.z - iz * (p.r + 0.12), ix, iz, speed, stuck: 0, t: 0, up: false };
    }
  }
  return { over: null, ix, iz, up: false, x: r.x + wall.nx * (p.r + 0.1) - ix * 0.1, y: r.y + Math.min(0, wall.ny) * p.h - 1.1, z: r.z + wall.nz * (p.r + 0.1) - iz * 0.1, wx: null, wz: null, speed, stuck: 0, t: 0 };
}
