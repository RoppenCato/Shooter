// The guns in the player's hands: Mouse 1 (fire), Mouse 2 (each gun's second way of shooting), reloading
// (R or Mouse 4), switching. Pure: it asks the game to shoot a ray and tells what happened as events.
// The numbers are in src/data/weapons.js.

import { WEAPONS, WEAPONS_BEAT, BEAT, WEAPON_ORDER } from '../data/weapons.js';
import { next } from './rand.js';
import { lookDir } from './player.js';

export function makeWeapons() {
  const w = { current: 'revolver', last: 'revolver', owned: { revolver: true }, mag: {}, reserve: {}, cool: 0, bloom: 0, aim: 0, reload: null, swap: null, kickT: 0, beat: 0, snap: false, want: 0, wantAlt: 0, spent: {} };
  for (const id of WEAPON_ORDER) {
    w.mag[id] = 0;
    w.reserve[id] = 0;
    w.spent[id] = 0; // fired cases still in the gun: they leave it when the next reload begins
  }
  w.mag.revolver = WEAPONS.revolver.mag;
  w.reserve.revolver = WEAPONS.revolver.startReserve;
  return w;
}

/** Gives the player a gun (loaded, with its first spare rounds), or its rounds if he has one already. */
export function giveWeapon(w, id) {
  const W = WEAPONS[id];
  if (w.owned[id]) {
    w.reserve[id] = Math.min(W.maxReserve, w.reserve[id] + W.mag);
    return false;
  }
  w.owned[id] = true;
  w.mag[id] = W.mag;
  w.reserve[id] = Math.min(W.maxReserve, w.reserve[id] + W.startReserve);
  return true;
}

/** Adds rounds; returns how many were taken (0 when he is full). */
export function giveAmmo(w, ammo, amount) {
  const W = WEAPONS[ammo];
  const before = w.reserve[ammo];
  w.reserve[ammo] = Math.min(W.maxReserve, before + amount);
  return w.reserve[ammo] - before;
}

/** The spread of the next shot in degrees: what the crosshair shows. */
export function spreadNow(w, player, alt) {
  const W = WEAPONS[w.current];
  const spec = alt && W.alt.mode !== 'aim' ? W.alt : W.primary;
  let s = spec.spread;
  if (spec.aimedSpread !== undefined) s += (spec.aimedSpread - spec.spread) * w.aim;
  const moving = Math.min(1, player.speed / 5.4);
  s += W.moveSpread * moving * (1 - 0.6 * w.aim);
  if (!player.onGround) s += 2;
  if (player.crouch > 0.5) s *= 0.75;
  return s + w.bloom;
}

/**
 * input: { fire, firePressed, alt, altPressed (held and pressed-this-step), reload (pressed), weapon (an id to
 * switch to, or null), cycle (+1 / -1 for the wheel), beat (the beat test: 0 off, 1 the guns' times on the music's
 * small step and a press remembered, 2 every time also ends on a step; see BEAT in the data) }.
 * `tick` is the count of the game's steps so far: the music's clock, for setting 2.
 * shoot(origin, dir, weapon, spec) → { kind: 'none'|'world'|'enemy'|'head', point, normal, mat, enemy } is the game's.
 * Events pushed: shot, dry, reloadStart, reloadRound, reloadEnd, weapon.
 */
export function stepWeapons(w, player, input, dt, rng, shoot, events, tick = 0) {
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

  // Switching
  let want = input.weapon && w.owned[input.weapon] ? input.weapon : null;
  if (!want && input.cycle) {
    const have = WEAPON_ORDER.filter((id) => w.owned[id]);
    const at = have.indexOf(w.swap ? w.swap.to : w.current);
    want = have[(at + (input.cycle > 0 ? 1 : have.length - 1)) % have.length];
  }
  if (want && want !== w.current && (!w.swap || w.swap.to !== want)) {
    w.swap = { to: want, t: w.beat ? BEAT.holster : 0.16 };
    w.reload = null;
  }
  if (w.swap) {
    w.aim = Math.max(0, w.aim - dt / 0.1);
    player.aimSlow = 0;
    w.swap.t -= dt;
    if (!over(w.swap.t)) return;
    w.last = w.current;
    w.current = w.swap.to;
    w.swap = null;
    W = guns[w.current];
    rest(W.draw);
    w.bloom = 0;
    events.push({ type: 'weapon', weapon: w.current });
    return;
  }

  // Mouse 2 on the rifle: the sights
  const aiming = W.alt.mode === 'aim' && !!input.alt && !w.reload;
  const da = dt / (W.alt.time ?? 0.15);
  w.aim += Math.max(-da, Math.min(da, (aiming ? 1 : 0) - w.aim));
  player.aimSlow = W.alt.mode === 'aim' ? w.aim * (1 - W.alt.moveFactor) : 0;

  const id = w.current;
  const wantAlt = !!input.alt && W.alt.mode !== 'aim';
  const pressed = !!input.firePressed || (!!input.altPressed && W.alt.mode !== 'aim');

  // Reloading
  if (input.reload && !w.reload && w.mag[id] < W.mag && w.reserve[id] > 0) {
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
        const take = Math.min(W.mag - w.mag[id], w.reserve[id]);
        w.mag[id] += take;
        w.reserve[id] -= take;
        w.reload = null;
        rest(w.beat ? BEAT.afterBreakShut : 0.12);
        events.push({ type: 'reloadEnd', weapon: id });
      } else if (r.phase === 'start') {
        r.phase = 'round';
        r.t = W.reload.round;
      } else if (r.phase === 'round') {
        w.mag[id] += 1;
        w.reserve[id] -= 1;
        events.push({ type: 'reloadRound', weapon: id });
        if (w.mag[id] >= W.mag || w.reserve[id] <= 0) {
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
      if (w.reserve[id] > 0) startReload(w, W, events);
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
  w.aim = 0;
  // `empties`: how many fired cases leave the gun now, so the picture and the sound show the same number.
  events.push({ type: 'reloadStart', weapon: W.id, style: W.reload.style, empties: w.spent[W.id] });
  w.spent[W.id] = 0;
}
