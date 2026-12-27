// The guns in the player's hands: Mouse 1 (fire), Mouse 2 (each gun's second way of shooting), reloading
// (R or Mouse 4), switching. Pure: it asks the game to shoot a ray and tells what happened as events.
// The numbers are in src/data/weapons.js.

import { WEAPONS, WEAPONS_BEAT, BEAT, WEAPON_ORDER, AMMO_MAX } from '../data/weapons.js';
import { next } from './rand.js';
import { lookDir } from './player.js';

export function makeWeapons() {
  const w = { current: 'revolver', past: ['knife'], owned: { revolver: true, knife: true }, mag: {}, reserve: {}, cool: 0, bloom: 0, aim: 0, reload: null, swap: null, swing: null, cuts: 0, idle: 9, kickT: 0, beat: 0, snap: false, want: 0, wantAlt: 0, spent: {} };
  for (const id of WEAPON_ORDER) {
    w.mag[id] = 0;
    w.reserve[WEAPONS[id].ammo] = 0; // spare rounds are kept by their kind: two guns may take the same
    w.spent[id] = 0; // fired cases still in the gun: they leave it when the next reload begins
  }
  w.mag.revolver = WEAPONS.revolver.mag;
  w.reserve.revolver = WEAPONS.revolver.startReserve;
  w.mag.knife = WEAPONS.knife.mag; // he starts with his knives
  return w;
}

/** One more knife in the belt; false when he carries all he can. */
export function giveKnife(w) {
  const W = WEAPONS.knife;
  w.owned.knife = true;
  if (w.mag.knife >= W.mag) return false;
  w.mag.knife += 1;
  return true;
}

/** Gives the player a gun (loaded, with its first spare rounds), or its rounds if he has one already. */
export function giveWeapon(w, id) {
  const W = WEAPONS[id];
  if (W.melee) {
    giveKnife(w);
    return false;
  }
  if (w.owned[id]) {
    w.reserve[W.ammo] = Math.min(AMMO_MAX[W.ammo], w.reserve[W.ammo] + W.mag);
    return false;
  }
  w.owned[id] = true;
  w.mag[id] = W.mag;
  w.reserve[W.ammo] = Math.min(AMMO_MAX[W.ammo], w.reserve[W.ammo] + W.startReserve);
  return true;
}

/** Adds rounds of a kind; returns how many were taken (0 when he is full). */
export function giveAmmo(w, ammo, amount) {
  const before = w.reserve[ammo] ?? 0;
  w.reserve[ammo] = Math.min(AMMO_MAX[ammo] ?? 0, before + amount);
  return w.reserve[ammo] - before;
}

/** A gun he has and can take in his hand now (the knife only while he carries one). */
export function usable(w, id) {
  return !!w.owned[id] && !!WEAPONS[id] && (!WEAPONS[id].melee || w.mag[id] > 0);
}

/** The gun he had before (Q): the last one used that he can take now. While the hand is still changing, the one it is leaving. */
export function gunBefore(w) {
  if (w.swap && usable(w, w.current)) return w.current;
  return w.past.find((id) => id !== w.current && usable(w, id)) ?? null;
}

/** The spread of the next shot in degrees: what the crosshair shows. */
export function spreadNow(w, player, alt) {
  const W = WEAPONS[w.current];
  const spec = alt && W.alt.mode !== 'aim' ? W.alt : W.primary;
  let s = spec.spread;
  if (spec.aimedSpread !== undefined) s += (spec.aimedSpread - spec.spread) * w.aim;
  const moving = Math.min(1, player.speed / 5.4);
  s += W.moveSpread * moving * (1 - 0.6 * w.aim);
  if (W.melee) return s;
  if (!player.onGround) s += 2;
  if (player.crouch > 0.5) s *= 0.75;
  return s + w.bloom;
}

/**
 * input: { fire, firePressed, alt, altPressed (held and pressed-this-step), reload (pressed), weapon (an id to
 * switch to, 'last' for the gun before, or null), cycle (+1 / -1 for the wheel), beat (the beat test: 0 off, 1 the
 * guns' times on the music's small step and a press remembered, 2 every time also ends on a step; see BEAT in the
 * data) }.
 * `tick` is the count of the game's steps so far: the music's clock, for setting 2.
 * shoot(origin, dir, weapon, spec) → { kind: 'none'|'world'|'enemy'|'head', point, normal, mat, enemy } is the game's.
 * blade: { slash(origin, dir, weapon, spec) → the same kind of hit, throwKnife(origin, dir, weapon, spec) } is the
 * game's too: what the knife does (src/sim/knife.js).
 * Events pushed: shot, dry, reloadStart, reloadRound, reloadEnd, weapon, swing (a cut or a throw begins), slash
 * (the cut lands, with its hit).
 */
export function stepWeapons(w, player, input, dt, rng, shoot, events, tick = 0, blade = null) {
  w.beat = input.beat === 2 ? 2 : input.beat ? 1 : 0;
  const lock = w.beat === 2;
  const guns = w.beat ? WEAPONS_BEAT : WEAPONS;
  // On the beat a time must end on its own step. Off the beat the old way is kept to the step: there a time that
  // divides evenly (0.40 s) runs one step longer than its number, from the rounding of the sums.
  const done = w.beat ? 1e-9 : 0;
  // Locked: a time ends on the music's small step nearest to its own end, up to half a step sooner or later.
  const per = Math.round(BEAT.step / dt);
  const onStep = tick % per === 0;
  const half = Math.floor(per / 2) * dt + 1e-9;
  const over = (t) => (lock ? onStep && t <= half : t <= done);
  /** The gun rests this long. */
  const rest = (t) => {
    w.cool = Math.max(w.cool, t);
    w.snap = lock;
  };
  let W = guns[w.current];
  w.cool = Math.max(0, w.cool - dt);
  if (lock && w.snap) {
    if (over(w.cool)) {
      w.cool = 0;
      w.snap = false;
    }
  } else {
    if (w.cool <= done) w.cool = 0;
    w.snap = false;
  }
  const resting = w.cool > 0 || w.snap;
  if (w.beat) {
    w.want = input.firePressed ? BEAT.remember : Math.max(0, w.want - dt);
    w.wantAlt = input.altPressed && W.alt.mode !== 'aim' ? BEAT.remember : Math.max(0, w.wantAlt - dt);
  } else {
    w.want = 0;
    w.wantAlt = 0;
  }
  w.bloom = Math.max(0, w.bloom - W.bloomRecover * dt);
  w.kickT = Math.max(0, w.kickT - dt);
  w.idle += dt;

  // Switching
  let want = input.weapon === 'last' ? gunBefore(w) : input.weapon && usable(w, input.weapon) ? input.weapon : null;
  if (!want && input.cycle) {
    const have = WEAPON_ORDER.filter((id) => usable(w, id));
    const at = have.indexOf(w.swap ? w.swap.to : w.current);
    want = have[(at + (input.cycle > 0 ? 1 : have.length - 1)) % have.length];
  }
  // The gun he is leaving may be asked for again before the hand has changed: then it comes back up at once.
  if (want && want !== (w.swap ? w.swap.to : w.current)) {
    w.swap = { to: want, t: want === w.current ? 0 : w.beat ? BEAT.holster : 0.16 };
    w.reload = null;
    w.swing = null; // a cut or a throw that had not landed yet is not made
  }
  if (w.swap) {
    w.aim = Math.max(0, w.aim - dt / 0.1);
    player.aimSlow = 0;
    w.swap.t -= dt;
    if (!over(w.swap.t)) return;
    if (w.swap.to !== w.current) w.past = [w.current, ...w.past.filter((id) => id !== w.current && id !== w.swap.to)];
    w.current = w.swap.to;
    w.swap = null;
    W = guns[w.current];
    rest(W.draw);
    w.bloom = 0;
    w.cuts = 0;
    events.push({ type: 'weapon', weapon: w.current });
    return;
  }

  // The knife: a cut or a throw that was begun lands a moment later, where he looks then.
  if (w.swing) {
    w.swing.t -= dt;
    if (w.swing.t <= 1e-9) {
      const s = w.swing;
      w.swing = null;
      const origin = [player.x, player.y + player.eye, player.z];
      const fwd = lookDir(player.yaw, player.pitch);
      if (!s.throw) {
        const hit = blade?.slash ? blade.slash(origin, fwd, W, W.primary) : { kind: 'none', point: origin };
        events.push({ type: 'slash', weapon: w.current, back: s.back, origin, dir: fwd, hit });
      } else if (w.mag[w.current] > 0 && blade?.throwKnife) {
        w.mag[w.current] -= 1;
        blade.throwKnife(origin, fwd, W, W.alt);
        if (w.mag[w.current] <= 0) {
          // The last one is gone: back to the gun he held before.
          const to = gunBefore(w) ?? WEAPON_ORDER.find((id) => id !== w.current && usable(w, id));
          if (to) w.swap = { to, t: w.beat ? 2 * BEAT.step : 0.3 };
        }
      }
    }
  }

  // Mouse 2 on the rifles: the sights, the glass
  const aiming = W.alt.mode === 'aim' && !!input.alt && !w.reload;
  const da = dt / (W.alt.time ?? 0.15);
  w.aim += Math.max(-da, Math.min(da, (aiming ? 1 : 0) - w.aim));
  player.aimSlow = W.alt.mode === 'aim' ? w.aim * (1 - W.alt.moveFactor) : 0;

  const id = w.current;
  const wantAlt = !!input.alt && W.alt.mode !== 'aim';
  const pressed = !!input.firePressed || (!!input.altPressed && W.alt.mode !== 'aim');

  // The knife in the hand: Mouse 1 cuts (held, it keeps cutting), a press of Mouse 2 throws.
  if (W.melee) {
    const throwNow = (!!input.altPressed || w.wantAlt > 0) && !input.firePressed;
    const cutNow = !!input.fire || w.want > 0;
    if (resting || w.swing || !(throwNow || cutNow)) return;
    w.want = 0;
    w.wantAlt = 0;
    if (throwNow) {
      w.swing = { t: W.alt.at, throw: true, back: false };
      rest(W.alt.interval);
      events.push({ type: 'swing', weapon: id, throw: true, back: false });
    } else {
      // Forehand, then backhand; after a pause it begins with the forehand again.
      if (w.idle > 0.9) w.cuts = 0;
      const back = w.cuts % 2 === 1;
      w.cuts += 1;
      w.idle = 0;
      w.swing = { t: W.primary.at, throw: false, back };
      rest(W.primary.interval);
      events.push({ type: 'swing', weapon: id, throw: false, back });
    }
    return;
  }

  // Reloading. A gun that takes one round (the buffalo rifle) reloads by itself once the shot is over.
  const spare = w.reserve[W.ammo] ?? 0;
  const byItself = !!W.reload.auto && !resting && w.mag[id] <= 0;
  if ((input.reload || byItself) && !w.reload && w.mag[id] < W.mag && spare > 0) {
    startReload(w, W, events);
    if (w.beat) w.reload.t += dt; // on the beat the count starts on the next step, so the first round is whole steps from the sound of the start
  }
  if (w.reload) {
    const r = w.reload;
    // A shot breaks off a round-by-round reload, if there is a round in.
    if (pressed && W.reload.style === 'rounds' && w.mag[id] > 0 && r.phase !== 'start') {
      w.reload = null;
      rest(w.beat ? BEAT.afterBrokenReload : 0.18);
      events.push({ type: 'reloadEnd', weapon: id, broken: true });
      return;
    }
    r.t -= dt;
    if (over(r.t)) {
      if (W.reload.style === 'break') {
        const take = Math.min(W.mag - w.mag[id], w.reserve[W.ammo]);
        w.mag[id] += take;
        w.reserve[W.ammo] -= take;
        w.reload = null;
        rest(w.beat ? BEAT.afterBreakShut : 0.12);
        events.push({ type: 'reloadEnd', weapon: id });
      } else if (r.phase === 'start') {
        r.phase = 'round';
        r.t = W.reload.round;
      } else if (r.phase === 'round') {
        w.mag[id] += 1;
        w.reserve[W.ammo] -= 1;
        events.push({ type: 'reloadRound', weapon: id });
        if (w.mag[id] >= W.mag || w.reserve[W.ammo] <= 0) {
          r.phase = 'end';
          r.t = W.reload.end;
        } else r.t = W.reload.round;
      } else {
        w.reload = null;
        events.push({ type: 'reloadEnd', weapon: id });
      }
    }
    return;
  }

  // Shooting
  // A press remembered (the beat test): a click a moment too early still fires, on the step the gun is ready.
  const remembered = w.want > 0 || w.wantAlt > 0;
  const altNow = wantAlt || (w.wantAlt > 0 && !input.fire);
  if (resting || !(input.fire || altNow || remembered)) return;
  w.want = 0;
  w.wantAlt = 0;
  if (w.mag[id] <= 0) {
    if (pressed || remembered) {
      events.push({ type: 'dry', weapon: id });
      rest(w.beat ? BEAT.afterDry : 0.2);
      if (spare > 0) startReload(w, W, events);
    }
    return;
  }
  const alt = altNow;
  const spec = alt ? W.alt : W.primary;
  const shells = alt && W.alt.mode === 'both' ? Math.min(2, w.mag[id]) : 1;
  const pellets = spec.pellets * shells;
  const spread = (spreadNow(w, player, alt) * Math.PI) / 180;
  const origin = [player.x, player.y + player.eye, player.z];
  const fwd = lookDir(player.yaw, player.pitch);
  // Two directions across the line of sight, to lay the spread in.
  const rx = Math.cos(player.yaw);
  const rz = -Math.sin(player.yaw);
  const ux = fwd[1] * rz;
  const uy = fwd[2] * rx - fwd[0] * rz;
  const uz = -fwd[1] * rx;
  const hits = [];
  for (let k = 0; k < pellets; k++) {
    const ang = Math.tan(spread * Math.sqrt(next(rng)));
    const phi = next(rng) * Math.PI * 2;
    const a = Math.cos(phi) * ang;
    const b = Math.sin(phi) * ang;
    let dx = fwd[0] + rx * a + ux * b;
    let dy = fwd[1] + uy * b;
    let dz = fwd[2] + rz * a + uz * b;
    const l = Math.hypot(dx, dy, dz);
    dx /= l;
    dy /= l;
    dz /= l;
    hits.push(shoot(origin, [dx, dy, dz], W, spec));
  }
  w.mag[id] -= shells;
  w.spent[id] = Math.min(W.mag, w.spent[id] + shells);
  rest(alt && W.alt.mode === 'both' && shells < 2 ? W.primary.interval : spec.interval);
  w.bloom = Math.min(8, w.bloom + spec.bloom);
  w.kickT = 0.12;
  events.push({ type: 'shot', weapon: id, alt, shells, origin, dir: fwd, hits, kick: spec.kick * (shells === 2 || !alt || W.alt.mode !== 'both' ? 1 : 0.5), noise: W.noise });
}

/**
 * For the picture and the sound, which start a move of the gun a little before its moment so that the two meet:
 * the step of the game on which a count with `t` seconds left runs out, seen from step `tick`. With the beat test
 * on it is the music's small step nearest to that, which is where the small sounds of the gun are laid.
 */
export function landsOn(w, tick, t, dt) {
  const n = tick + Math.max(0, Math.ceil(t / dt - 1e-9));
  if (!w.beat) return n;
  const per = Math.round(BEAT.step / dt);
  return Math.round(n / per) * per;
}

function startReload(w, W, events) {
  w.reload = W.reload.style === 'break' ? { phase: 'break', t: W.reload.time } : { phase: 'start', t: W.reload.start };
  // The sights drop at once; the eye comes off a telescope in its own time, so the picture does not jump.
  if (!W.alt.scope) w.aim = 0;
  // `empties`: how many fired cases leave the gun now, so the picture and the sound show the same number.
  events.push({ type: 'reloadStart', weapon: W.id, style: W.reload.style, empties: w.spent[W.id] });
  w.spent[W.id] = 0;
}
