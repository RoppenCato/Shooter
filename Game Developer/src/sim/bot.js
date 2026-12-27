// A bot that plays a level the way a sensible player would, for the tests and the balance: it goes for the guns
// that lie about, shoots what it can see, fetches a key when a locked door is in the way, and walks to the next
// outlaw. It only presses what a player can press (it gives stepGame the same input the keyboard does), so a
// level it clears can be cleared, and where it gets stuck is worth a look. Pure, like the rest of src/sim.

import { clearLine } from './collide.js';
import { findPath } from './nav.js';
import { turnToward } from './enemies.js';
import { makeRng, next } from './rand.js';
import { WEAPONS } from '../data/weapons.js';
import { ENEMY_BODY as B } from '../data/enemies.js';
import { PICKUPS } from '../data/pickups.js';

export function makeBot(skill = {}) {
  // A fair hand, not a machine's: it turns at a person's pace, needs a moment to take a new target in, and its aim wanders a little.
  return { yaw: null, pitch: 0, targetId: null, lastTarget: null, seenT: 0, lookT: 0, path: null, pathI: 0, repathT: 0, goalKey: '', useT: 0, strafe: 1, strafeT: 0, stuckT: 0, sx: 0, sz: 0, jumpT: 0, turn: skill.turn ?? 5, steady: skill.steady ?? 0.02, reaction: skill.reaction ?? 0.3, wobble: skill.wobble ?? 0.012, err: [0, 0], errT: 0, avoid: {}, rng: makeRng(skill.seed ?? 9), trail: [] };
}

/** The input for the next step. */
export function botInput(g, bot, dt) {
  const p = g.player;
  const w = g.weapons;
  if (bot.yaw === null) bot.yaw = p.yaw;
  const input = { fwd: 0, strafe: 0, yaw: bot.yaw, pitch: bot.pitch, jump: false, crouch: false, sneak: false, fire: false, firePressed: false, alt: false, altPressed: false, reload: false, use: false, weapon: null, cycle: 0 };
  if (!p.alive || g.status !== 'playing') return input;
  const ex = p.x;
  const ey = p.y + p.eye;
  const ez = p.z;

  // Who can be seen? (looked for a few times a second)
  bot.lookT -= dt;
  if (bot.lookT <= 0) {
    bot.lookT = 0.1;
    let best = null;
    let bestD = 90;
    for (const e of g.enemies) {
      if (!e.alive || e.peaceful) continue;
      const d = Math.hypot(e.x - ex, e.y + 1.2 - ey, e.z - ez);
      if (d < bestD && clearLine(g.world, ex, ey, ez, e.x, e.y + 1.2, e.z)) {
        best = e;
        bestD = d;
      }
    }
    bot.targetId = best ? best.id : null;
  }
  // With nothing left to shoot with, it does not stand and look at him: it goes for rounds.
  // The knife is not counted: the bot does not use it.
  const armed = ['revolver', 'rifle', 'shotgun'].some((id) => w.owned[id] && w.mag[id] + w.reserve[id] > 0);
  const target = armed && bot.targetId ? g.enemies.find((e) => e.id === bot.targetId && e.alive) : null;

  if (target) {
    const d = Math.hypot(target.x - ex, target.z - ez);
    // The gun for the distance, of those with something in them.
    const has = (id) => w.owned[id] && w.mag[id] + w.reserve[id] > 0;
    let gun = has('revolver') ? 'revolver' : null;
    if (d < 9 && has('shotgun')) gun = 'shotgun';
    else if (d > 24 && has('rifle')) gun = 'rifle';
    gun = gun ?? ['rifle', 'shotgun', 'revolver'].find(has) ?? w.current;
    if (gun !== w.current && !w.swap) input.weapon = gun;
    const aimY = target.y + (d < 20 && w.current !== 'shotgun' ? B.bodyTop + 0.14 : 1.05);
    if (target.id !== bot.lastTarget) {
      bot.lastTarget = target.id;
      bot.seenT = 0;
    }
    bot.seenT += dt;
    bot.errT -= dt;
    if (bot.errT <= 0) {
      bot.errT = 0.25;
      bot.err = [(next(bot.rng) - 0.5) * 2 * bot.wobble, (next(bot.rng) - 0.5) * 2 * bot.wobble];
    }
    const wantYaw = Math.atan2(-(target.x - ex), -(target.z - ez)) + bot.err[0];
    const wantPitch = Math.atan2(aimY - ey, d) + bot.err[1];
    bot.yaw = turnToward(bot.yaw, wantYaw, bot.turn * dt);
    bot.pitch = turnToward(bot.pitch, wantPitch, bot.turn * dt);
    const off = Math.abs(turnToward(bot.yaw, wantYaw, 9) - bot.yaw) + Math.abs(wantPitch - bot.pitch);
    const W = WEAPONS[w.current];
    if (W.alt.mode === 'aim' && d > 18) input.alt = true;
    if (off < bot.steady + 0.25 / Math.max(4, d) && !w.swap && bot.seenT > bot.reaction) {
      input.fire = true;
      input.firePressed = w.cool <= 0 && !w.snap;
    }
    // Never stand still in a fight: step from side to side.
    bot.strafeT -= dt;
    if (bot.strafeT <= 0) {
      bot.strafe = -bot.strafe;
      bot.strafeT = 0.9;
    }
    input.strafe = bot.strafe * (input.alt ? 0.4 : 1);
    if (d > 30 && w.current !== 'rifle') input.fwd = 1;
    bot.path = null;
  } else {
    const W = WEAPONS[w.current];
    if (w.mag[w.current] < W.mag && w.reserve[w.current] > 0 && !w.reload) input.reload = true;
    const goal = chooseGoal(g, bot);
    // A thing it has walked at for a long while and come no nearer to (it cuts a doorway's corner now and then):
    // leave it for a minute and want something else. A long walk that gets shorter is no reason to give up: in
    // a big house the key is three floors and a minute away.
    if (goal && goal.kind) {
      if (bot.wantId !== goal.id) {
        bot.wantId = goal.id;
        bot.wantT = 0;
        bot.wantLeft = Infinity;
      }
      bot.wantT += dt;
      if (bot.wantT > 20) {
        // Longer each time it is given up: a box that fell where no man can reach is not worth a third walk.
        const times = ((bot.gaveUp ??= {})[goal.id] = (bot.gaveUp[goal.id] ?? 0) + 1);
        bot.avoid[goal.id] = g.t + 60 * 2 ** (times - 1);
        bot.wantT = 0;
      }
    }
    if (goal) {
      bot.repathT -= dt;
      const key = `${Math.round(goal.x)},${Math.round(goal.z)}`;
      if (!bot.path || bot.repathT <= 0 || key !== bot.goalKey) {
        // A level on land that climbs is long and on many floors: its ways take more looking for.
        bot.path = findPath(g.nav, p.x, p.y, p.z, goal.x, goal.y ?? p.y, goal.z, g.level.land ? 250000 : 60000);
        // Something behind a locked door or up on a roof, or a man on a floor no stair leads to: leave it for
        // now and want something else.
        if (!bot.path && goal.id) bot.avoid[goal.id] = g.t + 25;
        if (!bot.path && goal.door) (bot.flip ??= {})[goal.door] = !bot.flip[goal.door];
        // The way-finder ends at the nearest place it can walk to. A thing whose way ends somewhere else lies
        // up a ladder, behind a hidden door or on a roof: not for him (a man is still walked up to and shot
        // from below). Without this he spent his ten minutes under boxes on the wing's roof (2026-12-27).
        if (bot.path && goal.kind) {
          const end = bot.path[bot.path.length - 1];
          if (Math.hypot(end[0] - goal.x, end[1] - goal.z) > 1.5 || Math.abs(end[2] - goal.y) > 1.5) {
            bot.avoid[goal.id] = g.t + 600;
            bot.path = null;
          }
        }
        if (bot.path && goal.kind) {
          let left = 0;
          let [ax, az, ay] = [p.x, p.z, p.y];
          for (const [bx, bz, by] of bot.path) {
            left += Math.hypot(bx - ax, bz - az) + Math.abs(by - ay);
            [ax, az, ay] = [bx, bz, by];
          }
          if (left < (bot.wantLeft ?? Infinity) - 1) {
            bot.wantLeft = left;
            bot.wantT = 0;
          }
        }
        bot.pathI = 0;
        bot.repathT = 1.2;
        bot.goalKey = key;
      }
      let wx = goal.x;
      let wz = goal.z;
      if (bot.path && bot.path.length) {
        let wp = bot.path[Math.min(bot.pathI, bot.path.length - 1)];
        if (Math.hypot(wp[0] - p.x, wp[1] - p.z) < 0.45 && bot.pathI < bot.path.length - 1) {
          bot.pathI += 1;
          wp = bot.path[bot.pathI];
        }
        wx = wp[0];
        wz = wp[1];
      }
      if (Math.hypot(wx - p.x, wz - p.z) > 0.2) {
        bot.yaw = turnToward(bot.yaw, Math.atan2(-(wx - p.x), -(wz - p.z)), 10 * dt);
        bot.pitch = turnToward(bot.pitch, 0, 4 * dt);
        input.fwd = 1;
      } else if (goal.door) {
        // Before the locked door with its key: turn to the door, so that E finds it (walking up along the
        // corridor he stood beside it looking down the corridor, for good: 2026-12-27).
        const d = g.doors.find((q) => q.id === goal.door);
        if (d) bot.yaw = turnToward(bot.yaw, Math.atan2(-(d.cx - p.x), -(d.cz - p.z)), 10 * dt);
        bot.pitch = turnToward(bot.pitch, 0, 4 * dt);
      } else if (p.ladder && Number.isFinite(goal.y) && goal.y > p.y + 0.5) {
        // On a ladder right under the place: keep climbing (he hung there for good, under the bell, 2026-12-27).
        bot.pitch = turnToward(bot.pitch, 0, 4 * dt);
        input.fwd = 1;
      }
    }
    // Hanging on a ladder with no way from there to what he wants (he climbed at a man, and wants something
    // else now): down again, with Ctrl.
    if (p.ladder && goal && !bot.path) {
      input.crouch = true;
      input.fwd = 0;
    }
    // A shut door in the way that can be opened: open it.
    bot.useT -= dt;
    if (g.prompt?.kind === 'door' && !g.prompt.door.open && g.prompt.can && bot.useT <= 0) {
      input.use = true;
      bot.useT = 0.6;
    }
    // Not getting anywhere: hop, step aside, look for another way.
    bot.stuckT += dt;
    if (bot.stuckT > 1.2) {
      if (input.fwd && Math.hypot(p.x - bot.sx, p.z - bot.sz) < 0.4) {
        bot.jumpT = 0.5;
        bot.path = null;
        bot.strafe = -bot.strafe;
        bot.trail.push([Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]);
      }
      bot.stuckT = 0;
      bot.sx = p.x;
      bot.sz = p.z;
    }
    if (bot.jumpT > 0) {
      bot.jumpT -= dt;
      input.jump = p.onGround;
      input.strafe = bot.strafe;
    }
  }
  input.yaw = bot.yaw;
  input.pitch = bot.pitch;
  return input;
}

/** Where to walk when nobody is in sight. */
function chooseGoal(g, bot) {
  const p = g.player;
  const w = g.weapons;
  // A gun lying about first, then health when hurt.
  let best = null;
  let bestD = Infinity;
  const wanted = (k) => {
    const def = PICKUPS[k.kind];
    return (def.weapon && !w.owned[def.weapon]) || (def.key && !g.keys[def.key]) || (def.health && p.health < 55) || (def.ammo && w.owned[def.ammo] && w.mag[def.ammo] + w.reserve[def.ammo] < 14);
  };
  // What he set out for he goes on wanting while it is worth having. A man who weighs two boxes anew at every
  // step can walk between them for good: at the veranda's steps one was nearer from the boards and the other
  // from the ground (2026-12-27).
  const kept = bot.wantId ? g.pickups.find((k) => k.id === bot.wantId) : null;
  if (kept && !kept.taken && !(bot.avoid[kept.id] > g.t) && wanted(kept)) return kept;
  for (const k of g.pickups) {
    if (k.taken || k.y > p.y + 1.2 || bot.avoid[k.id] > g.t) continue;
    const def = PICKUPS[k.kind];
    if (!wanted(k)) continue;
    const d = (Math.hypot(k.x - p.x, k.z - p.z) + Math.abs(k.y - p.y) * 8) * (def.key || def.weapon ? 0.5 : 1);
    if (d < bestD && d < 60) {
      best = k;
      bestD = d;
    }
  }
  if (best) return best;
  // A locked door he has the key for: go and stand a step before it, on its own floor (E opens it). Before it:
  // on the side a house's door looks out of, else on one side of its leaf; when no way is found to that side,
  // the other is tried (`bot.flip`). The door's own square is shut to way-finding while it is locked.
  for (const d of g.doors) {
    if (!d.locked || !g.keys[d.locked]) continue;
    const out = d.side === 'n' ? [0, -1] : d.side === 's' ? [0, 1] : d.side === 'w' ? [-1, 0] : d.side === 'e' ? [1, 0] : d.x1 - d.x0 < d.z1 - d.z0 ? [1, 0] : [0, 1];
    const k = bot.flip?.[d.id] ? -1.2 : 1.2;
    return { x: d.cx + out[0] * k, z: d.cz + out[1] * k, y: d.y0, door: d.id };
  }
  // The nearest outlaw that can be walked to; one with a key before the rest.
  for (const e of g.enemies) {
    if (!e.alive || e.peaceful) continue;
    // A man on another floor is a long walk off, however near he stands on the map. One no way was found to a
    // moment ago comes after all the others; when he is the last, the bot walks at him all the same (a man on a
    // roof is shot from under it).
    const d = (Math.hypot(e.x - p.x, e.z - p.z) + Math.abs(e.y - p.y) * 8) * (e.carries ? 0.3 : 1) + (e.hold ? 40 : 0) + (bot.avoid[e.id] > g.t ? 500 : 0);
    if (d < bestD) {
      best = e;
      bestD = d;
    }
  }
  return best;
}
