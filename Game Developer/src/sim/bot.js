// A bot that plays a level the way a sensible player would, for the tests and the balance: it goes for the guns
// that lie about, shoots what it can see, fetches a key when a locked door is in the way, and walks to the next
// outlaw. It only presses what a player can press (it gives stepGame the same input the keyboard does), so a
// level it clears can be cleared, and where it gets stuck is worth a look. Pure, like the rest of src/sim.

import { clearLine, blockedAt, gather, raycast } from './collide.js';
import { PLAYER as P } from '../data/player.js';
import { findPath, standAt, nearestOpen } from './nav.js';
import { goalDown } from './game.js';
import { starOf } from './stars.js';
import { turnToward } from './enemies.js';
import { steamBetween } from './bosses.js';
import { riding, pullAt } from './lifts.js';
import { placesIn } from './way.js';
import { makeRng, next } from './rand.js';
import { WEAPONS } from '../data/weapons.js';
import { held } from './weapons.js';
import { ENEMY_BODY as B } from '../data/enemies.js';
import { PICKUPS } from '../data/pickups.js';
import { FIGHTS } from '../data/bosses.js';

export function makeBot(skill = {}) {
  // A fair hand, not a machine's: it turns at a person's pace, needs a moment to take a new target in, and its aim wanders a little.
  return { yaw: null, pitch: 0, targetId: null, lastTarget: null, seenT: 0, lookT: 0, path: null, pathI: 0, repathT: 0, goalKey: '', useT: 0, strafe: 1, strafeT: 0, stuckT: 0, low: 0, sx: 0, sz: 0, jumpT: 0, turn: skill.turn ?? 5, steady: skill.steady ?? 0.02, reaction: skill.reaction ?? 0.3, wobble: skill.wobble ?? 0.012, err: [0, 0], errT: 0, avoid: {}, rng: makeRng(skill.seed ?? 9), trail: [] };
}

/** The input for the next step. */
export function botInput(g, bot, dt) {
  const p = g.player;
  const w = g.weapons;
  if (bot.yaw === null) bot.yaw = p.yaw;
  const input = { fwd: 0, strafe: 0, yaw: bot.yaw, pitch: bot.pitch, jump: false, crouch: false, sprint: false, fire: false, firePressed: false, alt: false, altPressed: false, reload: false, use: false, weapon: null, cycle: 0 };
  if (!p.alive || g.status !== 'playing') return input;
  if (w.reload) input.reload = true; // it holds the key until the gun is full
  // In the water over his knees: out of it first, by the nearest beach. He cannot shoot while he swims, and a
  // man who turns to every outlaw he sees swims in circles.
  if (g.world.water && (p.wet > 0.4 || (bot.swim && bot.swim.ladder && p.ladder))) {
    swim(g, bot, input, dt);
    input.yaw = bot.yaw;
    input.pitch = bot.pitch;
    return input;
  }
  bot.swim = null;
  if (boat(g, bot, input, dt)) return input;
  const ex = p.x;
  const ey = p.y + p.eye;
  const ez = p.z;

  // Something in it, or something to put in it. Dynamite and the lasso it leaves in the belt.
  const has = (id) => w.owned[id] && w.mag[id] + (w.reserve[WEAPONS[id].ammo] ?? 0) > 0;

  // Who can be seen? (looked for a few times a second; across a lake only with a rifle: a six-shooter's rounds are lost there)
  bot.lookT -= dt;
  if (bot.lookT <= 0) {
    bot.lookT = 0.1;
    let best = null;
    let bestD = has('rifle') || has('longrifle') ? 90 : 45;
    for (const e of g.enemies) {
      if (!e.alive || e.hid || e.lies !== null || e.peaceful) continue;
      if (e.fight && !e.fight.begun && FIGHTS[e.fight.kind].near) continue; // he waits, a long way off: go there
      const d = Math.hypot(e.x - ex, e.y + 1.2 - ey, e.z - ez);
      if (d < bestD && clearLine(g.world, ex, ey, ez, e.x, e.y + 1.2, e.z) && !(g.clouds.length && steamBetween(g, ex, ey, ez, e.x, e.y + 1.2, e.z))) {
        best = e;
        bestD = d;
      }
    }
    bot.targetId = best ? best.id : null;
  }
  // With nothing left to shoot with, it does not stand and look at him: it goes for rounds.
  // The knife is not counted: it draws that only on a man within a few steps, with nothing left to shoot.
  const GUNS = ['revolver', 'pair', 'heavy', 'rifle', 'longrifle', 'shotgun', 'sawnoff', 'derringer', 'harpoon'];
  const armed = GUNS.some(has);
  const target = armed && bot.targetId ? g.enemies.find((e) => e.id === bot.targetId && e.alive && !e.hid) : null;

  const near = armed || !w.owned.knife || !w.mag.knife ? null : g.enemies.filter((e) => e.alive && !e.peaceful && !(bot.avoid[`knife ${e.id}`] > g.t) && Math.abs(e.y - p.y) < 0.8 && Math.hypot(e.x - p.x, e.z - p.z) < 6 && clearLine(g.world, ex, ey, ez, e.x, e.y + 1.2, e.z)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];

  const mark = target || !armed ? null : starMark(g, bot, ex, ey, ez);
  if (near) {
    // Every gun empty and a man this close: the knife, as anybody would (it stood and looked at him until it fell, 2026-12-28).
    const d = Math.hypot(near.x - ex, near.z - ez);
    if (w.current !== 'knife' && !w.swap) input.weapon = 'knife';
    const wantYaw = Math.atan2(-(near.x - ex), -(near.z - ez));
    bot.yaw = turnToward(bot.yaw, wantYaw, bot.turn * dt);
    bot.pitch = turnToward(bot.pitch, Math.atan2(near.y + 1.2 - ey, d), bot.turn * dt);
    input.fwd = d > 1.1 ? 1 : 0;
    // Behind a counter he is not to be had: after three seconds it leaves him be and goes for rounds (the circus's sweets stall, 2026-12-28).
    bot.rush = d < 1.9 || bot.rushAt !== near.id ? 0 : (bot.rush ?? 0) + dt;
    bot.rushAt = near.id;
    if (bot.rush > 3) bot.avoid[`knife ${near.id}`] = g.t + 20;
    if (d < 1.9 && w.current === 'knife' && Math.abs(turnToward(bot.yaw, wantYaw, 9) - bot.yaw) < 0.2) {
      input.fire = true;
      input.firePressed = w.cool <= 0 && !w.snap;
    }
    bot.path = null;
  } else if (mark) {
    // A gold star that hangs, or the trunk one is in: stand, look at it, shoot.
    const gun = GUNS.find(has);
    if (gun && gun !== w.current && !w.swap) input.weapon = gun;
    const wantYaw = Math.atan2(-(mark[0] - ex), -(mark[2] - ez));
    const wantPitch = Math.atan2(mark[1] - ey, Math.hypot(mark[0] - ex, mark[2] - ez));
    bot.yaw = turnToward(bot.yaw, wantYaw, bot.turn * dt);
    bot.pitch = turnToward(bot.pitch, wantPitch, bot.turn * dt);
    if (Math.abs(turnToward(bot.yaw, wantYaw, 9) - bot.yaw) + Math.abs(wantPitch - bot.pitch) < 0.012 && !w.swap && !w.reload) {
      input.fire = true;
      input.firePressed = w.cool <= 0 && !w.snap;
    }
    if (!w.mag[w.current]) input.reload = true;
    bot.path = null;
    bot.stuckT = 0;
  } else if (target) {
    const d = Math.hypot(target.x - ex, target.z - ez);
    // The gun for the distance, of those with something in them.
    const gun = (d < 9 ? ['shotgun', 'sawnoff', 'pair'] : d > 24 ? ['rifle', 'longrifle'] : []).concat(GUNS).find(has) ?? w.current;
    if (gun !== w.current && !w.swap) input.weapon = gun;
    const aimY = target.y + (d < 20 && !w.current.match(/shotgun|sawnoff/) ? B.bodyTop + 0.14 : 1.05);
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
    // By a lake he looks where he steps: not off the shore in the heat of it (he did, and could not shoot from
    // the water: 2026-12-27).
    if (g.world.water) {
      const [fx, fz] = [-Math.sin(bot.yaw), -Math.cos(bot.yaw)];
      if (!dry(g, p.x - fz * bot.strafe * 0.9, p.z + fx * bot.strafe * 0.9)) {
        bot.strafe = -bot.strafe;
        bot.strafeT = 0.9;
        input.strafe = dry(g, p.x - fz * bot.strafe * 0.9, p.z + fx * bot.strafe * 0.9) ? bot.strafe * (input.alt ? 0.4 : 1) : 0;
      }
      if (input.fwd && !dry(g, p.x + fx * 0.9, p.z + fz * 0.9)) input.fwd = 0;
    }
    bot.path = null;
    // A stick of dynamite on the floor near him: away from it, whatever else he was at.
    fromDynamite(g, bot, input);
  } else {
    const W = WEAPONS[w.current];
    if (w.mag[w.current] < W.mag && (w.reserve[W.ammo] ?? 0) > 0) input.reload = true;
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
        bot.wantLeft = Infinity; // the next walk to it is measured afresh, from wherever he then is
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
        // (Not while he stands on a bed or a stove himself: he steps down from it first, and then looks again. He
        // stood on a bed's footboard for nine minutes and gave the star up every 25 seconds, 2026-12-27.)
        if (!bot.path && goal.id && !(p.onGround && stepDown(g))) bot.avoid[goal.id] = g.t + 25;
        if (!bot.path && goal.door) {
          // From neither side: another door the same key opens may be nearer (a train's car has one at each end).
          if (bot.flip?.[goal.door]) bot.avoid[goal.door] = g.t + 15;
          (bot.flip ??= {})[goal.door] = !bot.flip[goal.door];
        }
        // The way-finder ends at the nearest place it can walk to. A thing whose way ends somewhere else lies
        // up a ladder, behind a hidden door or on a roof: not for him (a man is still walked up to and shot
        // from below). Without this he spent his ten minutes under boxes on the wing's roof (2026-12-27).
        if (bot.path && goal.kind) {
          const end = bot.path[bot.path.length - 1];
          if (Math.hypot(end[0] - goal.x, end[1] - goal.z) > 1.5 || Math.abs(end[2] - goal.y) > 1.5) {
            bot.avoid[goal.id] = g.t + (goal.kind === 'star' ? 25 : 600); // a star can always be walked to: later
            bot.path = null;
          }
        }
        // A man behind a door that is barred from inside: the way ends before it. The others first (the front of the cathedral).
        if (bot.path && goal.alive && !goal.hold && Math.abs(goal.y - p.y) < 3) {
          const end = bot.path[bot.path.length - 1];
          if (Math.hypot(end[0] - goal.x, end[1] - goal.z) > 6) bot.avoid[goal.id] = g.t + 40;
        }
        if (bot.path && goal.kind) {
          let left = 0;
          let [ax, az, ay] = [p.x, p.z, p.y];
          for (const [bx, bz, by] of bot.path) {
            left += Math.hypot(bx - ax, bz - az) + Math.abs(by - ay);
            [ax, az, ay] = [bx, bz, by];
          }
          // A star near by through the rock and a long way round on foot: not now (half way up a stair he turned back for one).
          if (goal.kind === 'star' && left > 90 && !goalDown(g)) {
            (bot.later ??= {})[goal.id] = true; // till the wanted man is down
            bot.path = null;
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
      // Up on a stove or a table he hopped onto, where no way begins: down from it first.
      const down = bot.path || p.ladder || !p.onGround ? null : stepDown(g);
      if (down) [wx, wz] = down;
      if (bot.path && bot.path.length) {
        let wp = bot.path[Math.min(bot.pathI, bot.path.length - 1)];
        const off = Math.hypot(wp[0] - p.x, wp[1] - p.z);
        if (off < 0.45 && bot.pathI < bot.path.length - 1) {
          const on = bot.path[bot.pathI + 1];
          // A hand's breadth beside the point before a doorway the way on is the door's post: right up to it then
          // (he pushed at the inn's post for five minutes, 2026-12-27).
          const l = Math.hypot(on[0] - p.x, on[1] - p.z) || 1;
          const q = Math.min(l, 0.4) / l;
          if (off < 0.2 || !blockedAt(g.world, p.x + (on[0] - p.x) * q, p.y + 0.45, p.z + (on[1] - p.z) * q, 0.3, 1.2)) {
            bot.pathI += 1;
            wp = on;
          }
        }
        wx = wp[0];
        wz = wp[1];
      }
      const by = goal.pull ? Math.hypot(goal.x - p.x, goal.z - p.z) : 9;
      if (by < (clearLine(g.world, p.x, p.y + p.eye, p.z, goal.x, goal.y + 1.35, goal.z) ? 1.6 : 0.8) && Math.abs(goal.y - p.y) < 1.6) {
        // Before the thing he is to pull or take: he stops and looks at it (it may lie on a table he cannot stand on).
        const high = goal.y + 1.35 - p.y - p.eye;
        bot.yaw = turnToward(bot.yaw, Math.atan2(-(goal.x - p.x), -(goal.z - p.z)), 10 * dt);
        bot.pitch = turnToward(bot.pitch, Math.atan2(high, Math.max(by, 0.2)), 6 * dt);
      } else if (Math.hypot(wx - p.x, wz - p.z) > 0.2) {
        bot.yaw = turnToward(bot.yaw, Math.atan2(-(wx - p.x), -(wz - p.z)), 10 * dt);
        bot.pitch = turnToward(bot.pitch, 0, 4 * dt);
        input.fwd = 1;
        // By a lake: never a step off the shore. Where the way itself leads into the water (a thing lies in
        // it, or beyond it with no path), he leaves the thing be for a while.
        if (g.world.water) {
          const l = Math.hypot(wx - p.x, wz - p.z);
          // On a way the way-finder gave he turns first and walks then: the way is dry, a step beside it may not
          // be (a jetty, a bridge). With no way he looks where he steps.
          const turned = Math.abs(turnToward(bot.yaw, Math.atan2(-(wx - p.x), -(wz - p.z)), 9) - bot.yaw) < 0.35;
          if (bot.path && bot.path.length ? !turned : !dry(g, p.x - Math.sin(bot.yaw) * 0.7, p.z - Math.cos(bot.yaw) * 0.7)) input.fwd = 0;
          // (A way the way-finder gave never leads into the water: this is for the straight line to a thing
          // it found no way to.)
          if (!(bot.path && bot.path.length) && !dry(g, p.x + ((wx - p.x) / l) * Math.min(l, 0.7), p.z + ((wz - p.z) / l) * Math.min(l, 0.7))) {
            input.fwd = 0;
            if (goal.id) bot.avoid[goal.id] = g.t + 120;
            bot.path = null;
          }
        }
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
    // Before a drift: the axe in his hand, and blow after blow into the snow.
    if (goal?.dig && Math.hypot(goal.dig.cx - p.x, goal.dig.cz - p.z) < 2.2) {
      const yaw = Math.atan2(-(goal.dig.cx - p.x), -(goal.dig.cz - p.z));
      bot.yaw = turnToward(bot.yaw, yaw, 10 * dt);
      bot.pitch = turnToward(bot.pitch, -0.45, 6 * dt);
      if (w.current !== 'axe') input.weapon = w.swap ? null : 'axe';
      else if (Math.abs(turnToward(bot.yaw, yaw, 9) - bot.yaw) < 0.2) {
        input.fire = true;
        input.firePressed = w.cool <= 0 && !w.snap;
      }
      bot.stuckT = 0;
    }
    // Hanging on a ladder with no way from there to what he wants (he climbed at a man, and wants something
    // else now): down again, with Ctrl.
    if (p.ladder && goal && !bot.path) {
      input.crouch = true;
      input.fwd = 0;
    }
    // A shut door in the way that can be opened: open it.
    bot.useT -= dt;
    if (g.prompt?.can && bot.useT <= 0 && ((g.prompt.kind === 'door' && !g.prompt.door.open) || (g.prompt.kind === 'pull' && goal?.pull === g.prompt.pull.id) || g.prompt.kind === 'box')) {
      input.use = true;
      bot.useT = 0.6;
    }
    // Not getting anywhere: hop, step aside, look for another way.
    bot.stuckT += dt;
    if (bot.stuckT > 1.2) {
      const still = input.fwd && Math.hypot(p.x - bot.sx, p.z - bot.sz) < 0.4;
      if (still && lowAhead(g, bot.yaw)) bot.low = 0.8;
      else if (still) {
        bot.jumpT = 0.5;
        bot.path = null;
        bot.strafe = -bot.strafe;
        // Up against a mirror or a window: he shoots it, as anybody would (he pushed at a mirror's edge for four minutes, 2026-12-28).
        const before = raycast(g.world, p.x, p.y + 1.5, p.z, -Math.sin(bot.yaw), 0, -Math.cos(bot.yaw), 1);
        if (before?.box?.mat === 'glass') {
          bot.pitch = 0;
          input.fire = input.firePressed = true;
        }
        bot.trail.push([Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]);
      }
      bot.stuckT = 0;
      bot.sx = p.x;
      bot.sz = p.z;
    }
    // Boards over his head that he goes under only bent: under the seats of the Grand Tent they lie at 1.80 m, and he walked up and
    // down there for good (2026-12-28).
    if (bot.low > 0) {
      bot.low = lowAhead(g, bot.yaw) ? 0.8 : bot.low - dt;
      input.crouch = true;
    } else if (bot.jumpT > 0) {
      bot.jumpT -= dt;
      input.jump = p.onGround;
      input.strafe = bot.strafe;
      if (g.world.water && !dry(g, p.x + Math.cos(bot.yaw) * bot.strafe * 0.9, p.z - Math.sin(bot.yaw) * bot.strafe * 0.9)) input.strafe = 0; // no hop off a jetty
    }
  }
  if (!target) fromDynamite(g, bot, input);
  // In a cart on its cable he stands and shoots.
  if (g.lifts.length && riding(g)) {
    input.fwd = 0;
    input.strafe = 0;
    input.jump = false;
    bot.stuckT = 0;
  }
  // A bear trap before his feet: round it.
  for (const t of g.traps) {
    if (!t.set || !input.fwd || Math.abs(t.y - p.y) > 0.6) continue;
    const [dx, dz] = [t.x - p.x, t.z - p.z];
    const ahead = -Math.sin(bot.yaw) * dx - Math.cos(bot.yaw) * dz;
    const right = Math.cos(bot.yaw) * dx - Math.sin(bot.yaw) * dz;
    if (ahead < 0 || ahead > 1.6 || Math.abs(right) > 0.85) continue;
    input.strafe = right > 0 ? -1 : 1;
    if (ahead < 0.9) input.fwd = 0;
  }
  input.yaw = bot.yaw;
  input.pitch = bot.pitch;
  return input;
}

/**
 * Where to shoot for a gold star: one that hangs and is in sight, or the trunk or barrel one is in, seen from near.
 * Only what he set out for, or one near by: he does not empty his gun at every star he sees over the roofs.
 */
function starMark(g, bot, ex, ey, ez) {
  if (!held(g.weapons).some((id) => WEAPONS[id].ammo && !WEAPONS[id].hand && !WEAPONS[id].melee && g.weapons.mag[id] + (g.weapons.reserve[WEAPONS[id].ammo] ?? 0) > 0)) return null;
  const over = goalDown(g);
  for (const k of g.pickups) {
    if (k.kind !== 'star' || k.taken) continue;
    const d = Math.hypot(k.x - ex, k.y - ey, k.z - ez);
    if (k.hangs && d < (over ? 30 : 16) && clearLine(g.world, ex, ey, ez, k.x, k.y + 0.85, k.z)) return [k.x, k.y + 0.85, k.z];
    if (k.how !== 'box' || !k.hidden || d > (over ? 5 : 3.5)) continue;
    const t = g.things.find((o) => o.star === k.id && o.alive);
    if (!t) continue;
    const h = raycast(g.world, ex, ey, ez, ...unit(t.x - ex, t.y + t.h * 0.6 - ey, t.z - ez), 8);
    if (h && h.box === t) return [t.x, t.y + t.h * 0.6, t.z];
  }
  return null;
}

const unit = (x, y, z) => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};

/** Dynamite near him (Silas Varn's): he runs from it, looking where he looked. */
function fromDynamite(g, bot, input) {
  const p = g.player;
  for (const o of g.flying) {
    const [dx, dz] = [p.x - o.x, p.z - o.z];
    const d = Math.hypot(dx, dz) || 1;
    if (o.kind !== 'dynamite' || d > 4.6 || Math.abs(o.y - p.y) > 3) continue;
    const ahead = (-Math.sin(bot.yaw) * dx - Math.cos(bot.yaw) * dz) / d;
    const right = (Math.cos(bot.yaw) * dx - Math.sin(bot.yaw) * dz) / d;
    input.fwd = Math.abs(ahead) > 0.35 ? Math.sign(ahead) : 0;
    input.strafe = Math.abs(right) > 0.35 ? Math.sign(right) : 0;
    return;
  }
}

/** From a top that hangs together with nothing (a stove, a wagon's bed): the nearest open step down to the ground the level is walked on. */
function stepDown(g) {
  const p = g.player;
  const nav = g.nav;
  const { x, y, z } = g.level.foot;
  const main = nav.piece[(g.mainPlace ??= nearestOpen(nav, x, y, z))];
  const own = standAt(nav, p.x, p.y, p.z);
  if (own < 0 || nav.piece[own] === main) return null;
  for (let far = 0.6; far < 2.7; far += 0.3) for (let a = 0; a < 16; a++) {
    const [tx, tz] = [p.x + Math.sin((a * Math.PI) / 8) * far, p.z + Math.cos((a * Math.PI) / 8) * far];
    const i = standAt(nav, tx, p.y, tz, 3);
    if (i < 0 || nav.piece[i] !== main || nav.y[i] >= p.y) continue;
    let free = true;
    for (let q = 0.3; q <= far && free; q += 0.3) free = !blockedAt(g.world, p.x + ((tx - p.x) * q) / far, p.y + 0.05, p.z + ((tz - p.z) * q) / far, 0.3, 1.7);
    if (free) return [tx, tz];
  }
  return null;
}

const UNDER = [];

/** By a lake: is there ground to stand on at a place a step away, no deeper than a boot? */
function dry(g, x, z) {
  const p = g.player;
  // Under his middle, as the way-finder stands a man by the water, and counted from the tops of what lies there
  // (a look down from his shins starts inside the bank beside a beach, and finds nothing).
  const lowest = g.world.water.y - 0.35;
  for (const b of gather(g.world, x - 0.05, z - 0.05, x + 0.05, z + 0.05, UNDER)) {
    if (!b.see && b.y1 > lowest && b.y1 <= p.y + P.stepHeight + 0.05 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true;
  }
  return false;
}

/**
 * A swimmer's way out: over a net of metre squares, through the water, to the nearest place where the ground comes
 * up under him (a beach, a ford's end) or a ladder stands in the water (a jetty's, a pier's). Looked for when he
 * falls in; he swims it square by square, and climbs the ladder.
 */
function swim(g, bot, input, dt) {
  const p = g.player;
  const world = g.world;
  const floatY = world.water.y - P.swimDepth;
  const quiet = () => {
    bot.pitch = turnToward(bot.pitch, 0, 4 * dt);
    bot.path = null;
    input.strafe = 0;
    input.fire = false;
    input.firePressed = false;
    input.alt = false;
    input.crouch = false;
  };
  // On the ladder: into it, and up.
  if (bot.swim && bot.swim.ladder && p.ladder) {
    const l = bot.swim.ladder;
    bot.yaw = turnToward(bot.yaw, Math.atan2(-l.nx, -l.nz), 10 * dt);
    input.fwd = 1;
    quiet();
    return;
  }
  if (!bot.swim || (!bot.swim.way.length && g.t > bot.swim.again)) {
    const [bx0, bz0, bx1, bz1] = g.level.bounds;
    const cols = Math.ceil(bx1 - bx0);
    const rows = Math.ceil(bz1 - bz0);
    const nav = g.nav;
    const main = nav.piece[(g.mainPlace ??= nearestOpen(nav, g.level.foot.x, g.level.foot.y, g.level.foot.z))];
    // An edge a little over the water he pulls himself up on (src/sim/player.js). Where he can stand on the bottom he jumps and heaves
    // himself up as on land (the black water of the crypt: one test game in thirteen stood in it for good, 2026-12-30).
    const high = (y) => (y <= floatY + 0.01 ? Math.max(y + 0.42, world.water.y + P.swimOut) : y + 0.9 + P.overReach); // (his jump is a metre)
    // Over a drowned town: not to the nearest balcony but to one from which there is a way to where he is going.
    const shores = g.flood?.stage > 0 ? landsOf(g) : null;
    // Where in its square he passes: another place in it when the first finds no way (between two piles). And an
    // islet nothing leads on from (the ice house's) is no shore, unless there is no other.
    for (const [at, islets] of [[0.37, false], [0.63, false], [0.5, false], [0.15, false], [0.85, false], [0.37, true]]) {
      const from = new Int32Array(cols * rows).fill(-1);
      const feet = new Float32Array(cols * rows);
      const c0 = Math.min(cols - 1, Math.max(0, Math.floor(p.x - bx0)));
      const r0 = Math.min(rows - 1, Math.max(0, Math.floor(p.z - bz0)));
      const start = r0 * cols + c0;
      from[start] = start;
      feet[start] = p.y;
      const queue = [start];
      const near = [];
      let out = -1;
      // The ladders that stand in the water, each with the square a swimmer takes hold of it from.
      const holds = new Map();
      for (const l of world.ladders ?? []) {
        if (l.y0 > floatY + 0.3 || l.y1 < world.water.y) continue;
        const hx = l.x - l.nx * 0.45;
        const hz = l.z - l.nz * 0.45;
        if (hx > bx0 && hx < bx1 && hz > bz0 && hz < bz1) holds.set(Math.floor(hz - bz0) * cols + Math.floor(hx - bx0), { l, hx, hz });
      }
      let ladder = holds.get(start) ?? null;
      if (ladder) out = start;
      for (let q = 0; q < queue.length && out < 0; q++) {
        const k = queue[q];
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const c = (k % cols) + dc;
          const r = Math.floor(k / cols) + dr;
          if (c < 0 || r < 0 || c >= cols || r >= rows || from[r * cols + c] >= 0) continue;
          const x = bx0 + c + at;
          const z = bz0 + r + at;
          // The ground there that he could step up onto from where he is (and that his middle is over, not his
          // rim alone), or the water that carries him.
          let floor = -Infinity;
          let mid = false;
          near.length = 0;
          for (const b of gather(world, x - 0.3, z - 0.3, x + 0.3, z + 0.3, near)) {
            if (b.see || b.y1 > high(feet[k]) || !(x + 0.3 > b.x0 && x - 0.3 < b.x1 && z + 0.3 > b.z0 && z - 0.3 < b.z1)) continue;
            if (b.y1 > floor) floor = b.y1;
            if (b.y1 > floatY && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) mid = true;
          }
          const y = mid ? Math.max(floor, floatY) : floatY;
          if (blockedAt(world, x, y + 0.02, z, 0.3, y <= floatY ? P.swimHeight : P.crouchHeight)) continue;
          // Between the two places too: a wall is thinner than a square, and under a rail or a roof's edge there is no climbing out.
          const up = y > feet[k] + 0.42;
          if (up || shores) {
            const [hx, hz] = [bx0 + (k % cols) + at, bz0 + Math.floor(k / cols) + at];
            const high2 = up || y > floatY ? P.crouchHeight : P.swimHeight;
            if ((up && blockedAt(world, hx, y + 0.02, hz, 0.3, high2)) || [0.25, 0.5, 0.75].some((q) => blockedAt(world, hx + (x - hx) * q, Math.max(y, feet[k]) + 0.02, hz + (z - hz) * q, 0.2, high2))) continue;
          }
          const n = r * cols + c;
          from[n] = k;
          feet[n] = y;
          if (y > world.water.y - 0.3) {
            const land = islets ? -1 : nearestOpen(nav, x, y, z);
            if (land >= 0 && (nav.piece[land] !== main || (shores && !shores[land]))) continue;
            out = n;
            break;
          }
          if (holds.has(n)) {
            out = n;
            ladder = holds.get(n);
            break;
          }
          queue.push(n);
        }
      }
      const way = [];
      for (let k = out; k >= 0 && k !== start; k = from[k]) way.unshift([bx0 + (k % cols) + at, bz0 + Math.floor(k / cols) + at]);
      // To a ladder: the last square is left out for the place he takes hold of it from, and then he pushes into it.
      if (ladder) {
        way.pop();
        way.push([ladder.hx, ladder.hz], [ladder.l.x + ladder.l.nx * 0.2, ladder.l.z + ladder.l.nz * 0.2]);
      }
      bot.swim = { way, up: out >= 0 && from[out] >= 0 && feet[out] > feet[from[out]] + 0.42 && feet[from[out]] > floatY + 0.01, i: 0, ladder: ladder ? ladder.l : null, again: g.t + 1.5, t: 0, x: p.x, z: p.z };
      if (way.length) break;
    }
  }
  const s = bot.swim;
  quiet();
  if (!s.way.length) return;
  let wp = s.way[s.i];
  if (Math.hypot(wp[0] - p.x, wp[1] - p.z) < (s.ladder && s.i >= s.way.length - 2 ? 0.15 : 0.4) && s.i < s.way.length - 1) wp = s.way[++s.i];
  // Not getting on (pushed off his line by a pile, a boat): look for the way again from where he is.
  s.t += dt;
  if (s.t > 2) {
    if (Math.hypot(p.x - s.x, p.z - s.z) < 0.5) bot.swim = null;
    s.t = 0;
    s.x = p.x;
    s.z = p.z;
  }
  bot.yaw = turnToward(bot.yaw, Math.atan2(-(wp[0] - p.x), -(wp[1] - p.z)), 10 * dt);
  input.fwd = 1;
  if (s.up && s.i >= s.way.length - 1 && p.onGround) input.jump = true; // onto the stone at the end
}

/** Where to walk when nobody is in sight. */
function chooseGoal(g, bot) {
  const p = g.player;
  const w = g.weapons;
  // A gate has fallen shut behind him: what lifts it hangs in here somewhere.
  const shut = g.doors.filter((d) => d.locked === 'shut' && !d.open).map((d) => d.id);
  const lifts = shut.length && g.pulls.find((q) => q.opens?.some((id) => shut.includes(id)) && !q.done && Math.hypot(q.x - p.x, q.z - p.z) < 14 && Math.abs(q.y - p.y) < 3 && !(bot.avoid[q.id] > g.t));
  if (lifts) return { id: lifts.id, x: lifts.x, z: lifts.z, y: lifts.y - 1.35, pull: lifts.id };
  // A gun lying about first, then health when hurt.
  let best = null;
  let bestD = Infinity;
  const wanted = (k) => {
    const def = PICKUPS[k.kind];
    return def.star || (def.weapon && !w.owned[def.weapon]) || (def.key && !g.keys[def.key]) || (def.health && p.health < 55) || (def.ammo && def.ammo !== 'sticks' && (w.mag.revolver + w.reserve.rounds < 14 || held(w).some((id) => WEAPONS[id].ammo === def.ammo && w.mag[id] + w.reserve[def.ammo] < 6)));
  };
  // What he set out for he goes on wanting while it is worth having. A man who weighs two boxes anew at every
  // step can walk between them for good: at the veranda's steps one was nearer from the boards and the other
  // from the ground (2026-12-27).
  // With nothing left to shoot he goes for rounds however far they lie, as anybody would (he stood eleven minutes under
  // a man on a tower with an empty gun, with nine boxes on the floors below, 2026-12-27).
  const dry = !held(w).some((id) => WEAPONS[id].ammo && !WEAPONS[id].hand && !WEAPONS[id].melee && w.mag[id] + (w.reserve[WEAPONS[id].ammo] ?? 0) > 0);
  const kept = bot.wantId ? g.pickups.find((k) => k.id === bot.wantId) : null;
  if (kept && !kept.taken && !(kept.hidden && kept.how === 'with') && !(bot.avoid[kept.id] > g.t) && !(bot.later?.[kept.id] && !goalDown(g)) && wanted(kept)) return kept.hangs ? { ...kept, y: kept.to } : kept;
  for (const k of g.pickups) {
    const def = PICKUPS[k.kind];
    // (A key he fetches from any floor and any distance: without it he gets no further.)
    if (k.taken || (k.y > p.y + 1.2 && !def.key) || bot.avoid[k.id] > g.t) continue;
    if (def.star || !wanted(k)) continue;
    const d = (Math.hypot(k.x - p.x, k.z - p.z) + Math.abs(k.y - p.y) * 8) * (def.key || def.weapon ? 0.5 : 1);
    if (d < bestD && (d < 60 || def.key || (dry && def.ammo))) {
      best = k;
      bestD = d;
    }
  }
  if (best) return best;
  // A gold star close by is fetched on the way. Once the wanted man is down they are all that is left to do.
  const over = goalDown(g);
  for (const k of g.pickups) {
    // One an outlaw has in his pocket nobody knows of: it comes with him.
    if (k.kind !== 'star' || k.taken || (k.hidden && k.how === 'with') || bot.avoid[k.id] > g.t || (bot.later?.[k.id] && !over)) continue;
    const d = Math.hypot(k.x - p.x, k.z - p.z) + Math.abs(k.y - p.y) * 8;
    if (d < bestD && (over || d < 18)) {
      best = k.hangs ? { ...k, y: k.to } : k; // to where it will fall, unless he sees it on the way
      bestD = d;
    }
  }
  if (best) return best;
  // The drift he is told to dig through: before it, on his own side.
  const deep = w.owned.axe ? g.doors.find((d) => d.fall === 'snow' && !d.open && [g.level.parts[g.part]?.done ?? {}].flat().some((q) => q.open === d.id)) : null;
  if (deep && !(bot.avoid[deep.id] > g.t)) {
    const side = deep.alongX ? Math.sign(p.z - deep.cz) || 1 : Math.sign(p.x - deep.cx) || 1;
    return { x: deep.cx + (deep.alongX ? 0 : side * 1.4), z: deep.cz + (deep.alongX ? side * 1.4 : 0), y: deep.y0, door: deep.id, dig: deep };
  }
  // A locked door he has the key for: go and stand a step before it, on its own floor (E opens it). Before it:
  // on the side a house's door looks out of, else on one side of its leaf; when no way is found to that side,
  // the other is tried (`bot.flip`). The door's own square is shut to way-finding while it is locked.
  for (const d of g.doors) {
    if (!d.locked || !g.keys[d.locked] || bot.avoid[d.id] > g.t) continue;
    const out = d.side === 'n' ? [0, -1] : d.side === 's' ? [0, 1] : d.side === 'w' ? [-1, 0] : d.side === 'e' ? [1, 0] : d.x1 - d.x0 < d.z1 - d.z0 ? [1, 0] : [0, 1];
    const k = bot.flip?.[d.id] ? -1.2 : 1.2;
    return { x: d.cx + out[0] * k, z: d.cz + out[1] * k, y: d.y0, door: d.id };
  }
  // The rope he is told to pull, once he is close to it or nobody else is left to walk to: he goes to the floor under it
  // and looks at it.
  const part = [g.level.parts[g.part]?.done ?? {}].flat().find((q) => q.pull)?.pull;
  const rope = part ? g.pulls.find((q) => q.id === part && !q.done) : null;
  if (rope && !rope.on && !(bot.avoid[rope.id] > g.t)) return { id: rope.id, x: rope.x, z: rope.z, y: rope.y - 1.35, pull: rope.id };
  if (rope?.go) {
    const l = g.lifts.find((o) => o.id === rope.go);
    return { x: l.x, z: l.z, y: l.y };
  }
  // The nearest outlaw that can be walked to; one with a key before the rest.
  // (Two of them, one over the other with a long way round between: he turned back half way for ever. After four such turns
  // with nobody down in between he makes up his mind. The graveyard, 2026-12-28.)
  const left = g.enemies.filter((e) => e.alive).length;
  if (bot.turns?.left !== left) bot.turns = { left, n: 0 };
  const loyal = bot.turns.n > 4 ? 0.05 : 0.7;
  for (const e of g.enemies) {
    if (!e.alive || e.peaceful) continue;
    // A man on another floor is a long walk off, however near he stands on the map. One no way was found to a
    // moment ago comes after all the others; when he is the last, the bot walks at him all the same (a man on a
    // roof is shot from under it).
    const d = (Math.hypot(e.x - p.x, e.z - p.z) + Math.abs(e.y - p.y) * 8) * (e.carries || (over && starOf(g, e.id)) ? 0.3 : 1) * (bot.manId === e.id ? loyal : 1) + (e.hold ? 40 : 0) + (bot.avoid[e.id] > g.t ? 500 : 0);
    if (d < bestD) {
      best = e;
      bestD = d;
    }
  }
  // The man he set out for stays the nearest until another is a good deal nearer: between two as far off he walked to and
  // fro in a kitchen until the time was up (2026-12-28).
  if (best && bot.manId && best.id !== bot.manId) bot.turns.n++;
  bot.manId = best?.id ?? null;
  // Nobody he can get to from here: where the line in the corner of the screen sends him, as a player would go.
  const to = !best || bestD >= 500 ? [g.level.parts[g.part]?.done ?? {}].flat().find((q) => q.at)?.at : null;
  if (to) {
    // Where a man can stand in it, the nearest to him: the middle of a cellar with many rooms may be rock.
    if (bot.sent?.part === g.part && g.t < bot.sent.until) return { ...bot.sent.to };
    const nav = g.nav;
    let near = null;
    let nearD = Infinity;
    for (const j of placesIn(nav, to)) {
      const [x, z, y] = [nav.px[j], nav.pz[j], nav.y[j]];
      const d = Math.hypot(x - p.x, z - p.z) + Math.abs(y - p.y) * 2;
      if (d < nearD && !nav.blocked[j]) [near, nearD] = [{ x, z, y }, d];
    }
    near ??= { x: (to[0] + to[2]) / 2, z: (to[1] + to[3]) / 2, y: to.length > 4 ? to[4] + 1 : p.y };
    bot.sent = { part: g.part, until: g.t + 6, to: near };
    return { ...near };
  }
  return best;
}

/** Whether there is room a step ahead for a man who bends down, and none for one who stands. */
function lowAhead(g, yaw) {
  const p = g.player;
  if (p.ladder || p.swim) return false;
  const [x, z] = [p.x - Math.sin(yaw) * 0.4, p.z - Math.cos(yaw) * 0.4];
  return !!blockedAt(g.world, x, p.y + 0.02, z, p.r, P.standHeight) && !blockedAt(g.world, x, p.y + 0.02, z, p.r, P.crouchHeight);
}

/** The standing places from which there is a way on foot to what the line in the corner tells him to do: 1 for each, or null for any. */
function landsOf(g) {
  const to = [g.level.parts[g.part]?.done ?? {}].flat();
  const nav = g.nav;
  const from = [];
  for (const q of to) {
    const rope = q.pull && g.pulls.find((o) => o.id === q.pull && !o.done && !o.on);
    if (rope) from.push(nearestOpen(nav, rope.x, rope.y - 1.35, rope.z));
    else if (q.at) from.push(...placesIn(nav, q.at));
  }
  if (goalDown(g) || !from.length) {
    from.length = 0;
    for (const k of g.pickups) if (k.kind === 'star' && !k.taken) from.push(nearestOpen(nav, k.x, k.hangs ? k.to : k.y, k.z));
    const chief = g.enemies.find((e) => e.id === g.level.goal.enemy && e.alive && !e.later);
    if (chief) from.push(...(chief.fight?.posts ?? []).filter((q) => q.y > g.water.y).map((q) => nearestOpen(nav, q.x, q.y, q.z)));
  }
  const seen = new Uint8Array(nav.n);
  const queue = from.filter((j) => j >= 0 && !nav.blocked[j]);
  if (!queue.length) return null;
  for (const j of queue) seen[j] = 1;
  for (let q = 0; q < queue.length; q++) for (let k = 0; k < 8; k++) {
    const j = nav.link[queue[q] * 8 + k];
    if (j < 0 || seen[j] || nav.blocked[j]) continue;
    seen[j] = 1;
    queue.push(j);
  }
  return seen;
}

/** The boat he is to push off: to the edge beside it, over its side, and E. True while he is at it. */
function boat(g, bot, input, dt) {
  const p = g.player;
  const id = [g.level.parts[g.part]?.done ?? {}].flat().find((q) => q.pull)?.pull;
  const q = id && g.pulls.find((o) => o.id === id && o.go && !o.done);
  const l = q && g.lifts.find((o) => o.id === q.go);
  if (!l || g.t < (bot.boatAt ?? 0)) return false;
  const [x0, z0, x1, z1] = l.def.floor;
  const inside = p.x > l.x + x0 && p.x < l.x + x1 && p.z > l.z + z0 && p.z < l.z + z1 && Math.abs(p.y - l.y) < 0.4;
  if (!inside && (Math.hypot(l.x - p.x, l.z - p.z) > 6 || Math.abs(l.y - p.y) > 0.6)) return false;
  const [x, y, z] = pullAt(g, q);
  const [tx, tz] = inside ? [x, z] : [l.x, l.z];
  const d = Math.hypot(tx - p.x, tz - p.z);
  bot.yaw = turnToward(bot.yaw, Math.atan2(-(tx - p.x), -(tz - p.z)), 8 * dt);
  bot.pitch = turnToward(bot.pitch, inside ? Math.atan2(y - p.y - p.eye, Math.max(0.3, d)) : 0, 6 * dt);
  // Not in before the water has her: he would stand in a boat on a hill.
  if (d > 1.2 && g.flood?.stands !== false) input.fwd = 1;
  if (inside && g.prompt?.pull?.id === id && g.prompt.can) input.use = true;
  input.yaw = bot.yaw;
  input.pitch = bot.pitch;
  bot.path = null;
  return true;
}
