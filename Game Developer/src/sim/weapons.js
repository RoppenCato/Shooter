// The guns in the player's hands: Mouse 1 (fire), Mouse 2 (each gun's second way of shooting), loading (R or Mouse 4,
// held: round after round goes in for as long as he holds it. Robin, 2026-12-27), switching. Pure: it asks the game to shoot a ray and tells what happened as events.
// The numbers are in src/data/weapons.js; dynamite and the lasso, which are no guns, are in src/sim/hands.js.
//
// w.free (said by the game, at his ranch): nothing he shoots, throws or lights is used up (Robin, 2026-12-27: "When you are
// your ranch, shooting shouldnt consume ammo").
//
// His bar is w.slots: the place of a weapon in it is the key it answers to, 1 to 9 (Robin, 2026-12-27: "Each weapon should
// be assigned to a key 1-9"). He fills it as he likes before a level (2026-12-30), so a place may be empty: null. What he finds
// takes the first free place; when all nine are full it comes after them (the tenth answers to 0, the rest to the wheel). `held(w)`
// is what hangs there, without the empty places.

import { WEAPONS, WEAPONS_BEAT, BEAT, WEAPON_ORDER, AMMO, START_GUNS, CARRY, isHeld } from '../data/weapons.js';
import { stepDynamite } from './hands.js';
import { stepOil } from './oil.js';
import { stepRocket } from './rockets.js';
import { next } from './rand.js';
import { lookDir } from './player.js';

/** What hangs in his bar, in the order of the keys. */
export const held = (w) => w.slots.filter(Boolean);

/** Puts a weapon in his bar: at `place` if that is free, else in the first free one, else after the ninth. */
function hang(w, id, place = -1) {
  if (place < 0 || w.slots[place]) {
    place = 0;
    while (place < CARRY && w.slots[place]) place += 1;
    if (place === CARRY) place = Math.max(CARRY, w.slots.length);
  }
  while (w.slots.length < place) w.slots.push(null);
  w.slots[place] = id;
}

/** `carry`: what he took along, in the order of the keys; null where a key has nothing. */
export function makeWeapons(carry = START_GUNS) {
  const w = { current: 'knife', past: [], slots: [], owned: {}, mag: {}, reserve: {}, cool: 0, coolL: 0, bloom: 0, aim: 0, hide: 0, lit: null, reload: null, swap: null, swing: null, cuts: 0, idle: 9, kickT: 0, beat: 0, snap: false, want: 0, wantAlt: 0, load: 0, loadHeld: false, due: null, free: false, spent: {} };
  for (const kind of Object.keys(AMMO)) w.reserve[kind] = 0; // spare rounds are kept by their kind: guns share them
  for (const id of WEAPON_ORDER) {
    w.mag[id] = 0;
    w.spent[id] = 0; // fired cases still in the gun: they leave it when the next reload begins
  }
  const mine = carry.some((id) => WEAPONS[id]) ? carry : START_GUNS; // nobody goes with empty hands
  mine.forEach((id, place) => WEAPONS[id] && !w.owned[id] && giveWeapon(w, id, place));
  // The first thing that reaches further than his arm is in his hand, and Q goes to the knife.
  const all = held(w);
  w.current = all.find((id) => !WEAPONS[id].melee && !['axe', 'club'].includes(WEAPONS[id].hand)) ?? all[0];
  w.past = all.filter((id) => id !== w.current);
  return w;
}

/** One more knife in the belt; false when he carries all he can. */
export function giveKnife(w) {
  const W = WEAPONS.knife;
  if (!w.owned.knife) {
    w.owned.knife = true;
    hang(w, 'knife');
  }
  if (w.mag.knife >= W.mag) return false;
  w.mag.knife += 1;
  return true;
}

/** Gives the player a gun (loaded, with its first spare rounds) on the key of `place` or the next free one, or its rounds if he has one already. */
export function giveWeapon(w, id, place = -1) {
  const W = WEAPONS[id];
  const had = !!w.owned[id];
  if (!had) {
    w.owned[id] = true;
    hang(w, id, place);
    w.mag[id] = W.start ?? W.mag;
    if (W.startReserve) giveAmmo(w, W.ammo, W.startReserve);
    if (W.alt.startReserve) giveAmmo(w, W.alt.ammo, W.alt.startReserve);
    return true;
  }
  if (W.melee) giveKnife(w);
  else if (W.ammo) giveAmmo(w, W.ammo, W.mag);
  return false;
}

/** Adds rounds of a kind; returns how many were taken (0 when he is full). A stick of dynamite, a bottle of oil goes straight to the belt. */
export function giveAmmo(w, ammo, amount) {
  const belt = { sticks: 'dynamite', oil: 'oil', rockets: 'rocket' }[ammo];
  if (belt) {
    const took = Math.max(0, Math.min(amount, WEAPONS[belt].mag - (w.mag[belt] ?? 0)));
    w.mag[belt] = (w.mag[belt] ?? 0) + took;
    return took;
  }
  const before = w.reserve[ammo] ?? 0;
  w.reserve[ammo] = Math.min(AMMO[ammo]?.max ?? 0, before + amount);
  return w.reserve[ammo] - before;
}

/**
 * The kind and the count a box of rounds is worth to him. What none of his guns take is worth rounds for the first gun he
 * carries, so nothing he walks over is ever of no use (Robin, 2026-12-27: "some sharing ammo so its not bothersome").
 */
export function ofUse(w, ammo, amount) {
  if (held(w).some((id) => WEAPONS[id].ammo === ammo || WEAPONS[id].alt.ammo === ammo)) return [ammo, amount];
  const kind = held(w).map((id) => WEAPONS[id].ammo).find((k) => AMMO[k]?.max > 0) ?? 'rounds';
  return [kind, kind === 'rounds' ? Math.max(4, amount) : kind === 'shells' ? Math.max(2, Math.ceil(amount / 2)) : Math.max(1, Math.ceil(amount / 3))];
}

/** A gun he has and can take in his hand now (the knife and the dynamite only while he carries one). */
export function usable(w, id) {
  return !!w.owned[id] && !!WEAPONS[id] && (!(WEAPONS[id].melee || WEAPONS[id].hand) || w.mag[id] > 0);
}

/** The gun he had before (Q): the last one used that he can take now. While the hand is still changing, the one it is leaving. */
export function gunBefore(w) {
  if (w.swap && usable(w, w.current)) return w.current;
  return w.past.find((id) => id !== w.current && usable(w, id)) ?? null;
}

/** The spread of the next shot in degrees: what the crosshair shows. */
export function spreadNow(w, player, alt) {
  const W = WEAPONS[w.current];
  const spec = alt && !isHeld(W) && W.alt.mode !== 'blow' ? W.alt : W.primary;
  let s = spec.spread;
  if (spec.aimedSpread !== undefined) s += (spec.aimedSpread - spec.spread) * w.aim;
  const moving = Math.min(1, player.speed / 5.4);
  s += W.moveSpread * moving * (1 - 0.6 * w.aim);
  if (W.melee || W.hand) return s;
  if (!player.onGround) s += 2;
  if (player.crouch > 0.5) s *= 0.75;
  return s + w.bloom;
}

/**
 * input: { fire, firePressed, alt, altPressed (held and pressed-this-step), reload (held), weapon (a key's number, 1 to 10,
 * or an id to switch to, 'last' for the gun before, or null), cycle (+1 / -1 for the wheel), beat (the beat test: 0 off, 1 the
 * guns' times on the music's small step and a press remembered, 2 every time also ends on a step; see BEAT in the
 * data) }.
 * `tick` is the count of the game's steps so far: the music's clock, for setting 2.
 * shoot(origin, dir, weapon, spec) → { kind: 'none'|'world'|'enemy'|'head', point, normal, mat, enemy } is the game's, or a list
 * of them when the ball went through a man.
 * blade: { slash(origin, dir, weapon, spec) → the same kind of hit, throwKnife(origin, dir, weapon, spec) } is the
 * game's too: what the knife does (src/sim/knife.js), { throwStick, layStick, goesOff, throwRope } (src/sim/hands.js), and
 * { knock(id, seconds, shove) }: a man is thrown off his feet, away from him.
 * Events pushed: shot, dry, reloadStart { missing: how many can go in }, reloadRound (one is in; of a gun that breaks open
 * `cut`: no more follow though the clip has more, and `skip` seconds of it are passed over), reloadEnd, weapon, swing (a cut or a throw begins), slash
 * (the cut lands, with its hit; `extra`: one more man the same swing struck).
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
    w.wantAlt = input.altPressed && !isHeld(W) ? BEAT.remember : Math.max(0, w.wantAlt - dt);
  } else {
    w.want = 0;
    w.wantAlt = 0;
  }
  // Loading: a press begins it, now or as soon as a gun is in his hand; let go, he wants no more.
  const loadPressed = !!input.reload && !w.loadHeld;
  w.loadHeld = !!input.reload;
  if (loadPressed) w.load = 1;
  else if (!input.reload) w.load = 0;
  w.coolL = Math.max(0, w.coolL - dt);
  w.bloom = Math.max(0, w.bloom - W.bloomRecover * dt);
  w.kickT = Math.max(0, w.kickT - dt);
  w.idle += dt;

  // Switching
  const asked = typeof input.weapon === 'number' ? w.slots[input.weapon - 1] : input.weapon;
  let want = asked === 'last' ? gunBefore(w) : asked && usable(w, asked) ? asked : null;
  if (!want && input.cycle) {
    const have = held(w).filter((id) => usable(w, id));
    const at = have.indexOf(w.swap ? w.swap.to : w.current);
    want = have[(at + (input.cycle > 0 ? 1 : have.length - 1)) % have.length];
  }
  if (w.lit !== null) want = null; // a lit stick is thrown first
  // The gun he is leaving may be asked for again before the hand has changed: then it comes back up at once.
  if (want && want !== (w.swap ? w.swap.to : w.current)) {
    w.swap = { to: want, t: want === w.current ? 0 : w.beat ? BEAT.holster : 0.16 };
    w.reload = null;
    w.due = null;
    w.swing = null; // a cut or a throw that had not landed yet is not made
  }
  if (w.swap) {
    w.aim = Math.max(0, w.aim - dt / 0.1);
    w.hide = Math.max(0, w.hide - dt / 0.1);
    player.aimSlow = 0;
    w.swap.t -= dt;
    if (!over(w.swap.t)) return;
    if (w.swap.to !== w.current) w.past = [w.current, ...w.past.filter((id) => id !== w.current && id !== w.swap.to)];
    w.current = w.swap.to;
    w.swap = null;
    W = guns[w.current];
    rest(W.draw);
    w.coolL = W.draw;
    w.bloom = 0;
    w.cuts = 0;
    events.push({ type: 'weapon', weapon: w.current });
    return;
  }

  /** The last knife or stick is gone: back to the gun he held before. */
  const putAway = () => {
    const to = gunBefore(w) ?? held(w).find((id) => id !== w.current && usable(w, id));
    if (to) w.swap = { to, t: w.beat ? 2 * BEAT.step : 0.3 };
  };

  // The knife: a cut or a throw that was begun lands a moment later, where he looks then.
  if (w.swing) {
    w.swing.t -= dt;
    if (w.swing.t <= 1e-9) {
      const s = w.swing;
      w.swing = null;
      const origin = [player.x, player.y + player.eye, player.z];
      const fwd = lookDir(player.yaw, player.pitch);
      if (!s.throw) {
        const hit = blade?.slash ? blade.slash(origin, fwd, W, s.blow ? W.alt : W.primary) : { kind: 'none', point: origin };
        const more = hit.more ?? [];
        delete hit.more;
        events.push({ type: 'slash', weapon: w.current, back: s.back, blow: !!s.blow, origin, dir: fwd, hit });
        for (const h of more) events.push({ type: 'slash', weapon: w.current, back: s.back, blow: !!s.blow, origin, dir: fwd, hit: h, extra: true });
        const kick = (s.blow ? W.alt : W.primary).kick;
        if (kick && hit.kind !== 'none') w.kickT = 0.12;
      } else if (w.mag[w.current] > 0 && blade?.throwKnife) {
        if (!w.free) w.mag[w.current] -= 1;
        blade.throwKnife(origin, fwd, W, W.alt);
        if (w.mag[w.current] <= 0) {
          putAway();
        }
      }
    }
  }

  // Mouse 2 on the rifles: the sights, the glass
  const aiming = W.alt.mode === 'aim' && !!input.alt && !w.reload;
  const da = dt / (W.alt.time ?? 0.15);
  w.aim += Math.max(-da, Math.min(da, (aiming ? 1 : 0) - w.aim));
  player.aimSlow = W.alt.mode === 'aim' ? w.aim * (1 - W.alt.moveFactor) : 0;

  // Mouse 2 on the lady's pistol: behind his back.
  const dh = dt / (W.alt.mode === 'hide' ? W.alt.time : 0.1);
  w.hide += Math.max(-dh, Math.min(dh, (W.alt.mode === 'hide' && input.alt && !w.reload && !resting ? 1 : 0) - w.hide));

  // The shot that broke a reload off leaves as soon as the gun is up again, however short the click was.
  if (w.due && !resting) {
    input = w.due === 'alt' ? { ...input, alt: true, altPressed: true } : { ...input, fire: true, firePressed: true };
    w.due = null;
  }

  const id = w.current;
  const wantAlt = !!input.alt && !isHeld(W);
  const pressed = !!input.firePressed || (!!input.altPressed && !isHeld(W));

  // Dynamite and the lasso (src/sim/hands.js).
  if (W.hand) {
    if (W.hand === 'dynamite') {
      const t = stepDynamite(w, W, input, dt, !resting, [player.x, player.y + player.eye, player.z], lookDir(player.yaw, player.pitch), blade, events);
      if (t) {
        rest(t);
        if (w.mag[id] <= 0) putAway();
      }
    } else if (W.hand === 'oil') {
      const t = stepOil(w, W, input, dt, !resting, [player.x, player.y + player.eye, player.z], lookDir(player.yaw, player.pitch), blade, events);
      if (t) {
        rest(t);
        if (w.mag[id] <= 0) putAway();
      }
    } else if (W.hand === 'rocket') {
      const t = stepRocket(w, W, input, dt, !resting, [player.x, player.y + player.eye, player.z], lookDir(player.yaw, player.pitch), blade, events);
      if (t) {
        rest(t);
        if (w.mag[id] <= 0) putAway();
      }
    } else if (W.hand === 'axe' || W.hand === 'club') {
      // The ice axe: Mouse 1 chops, held it keeps chopping. Mouse 2 hooks a man, or holds in the ice before him: then the
      // hand is busy (src/sim/player.js). The broom, the hayfork, the hook and the anchor go the same way: a stroke, and a second one.
      const hook = !!input.altPressed && !input.firePressed && !player.ladder;
      if (resting || w.swing || player.bite || !(hook || input.fire || w.want > 0)) return;
      w.want = 0;
      w.wantAlt = 0;
      const S = hook ? W.alt : W.primary;
      w.swing = { t: S.at, throw: false, back: false, blow: hook };
      rest(S.interval);
      const back = !hook && w.idle < S.interval + 0.5 && w.cuts % 2 === 1; // from the other side, turn about
      if (!hook) w.cuts = back ? 0 : 1;
      w.idle = 0;
      if (S.rush) blade?.rush?.(S.rush, S.time);
      events.push({ type: 'swing', weapon: id, throw: false, back, blow: hook });
    } else if (!resting && (input.firePressed || input.altPressed) && blade.throwRope(!input.firePressed)) rest(input.firePressed ? W.primary.interval : W.alt.interval);
    return;
  }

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

  /** One shot, of one barrel or two, from the eye the way he looks. */
  const fire = (spec, alt, shells) => {
    const pellets = spec.pellets * Math.max(1, shells); // (0: from a barrel with a shell of its own)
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
      for (const h of [shoot(origin, [dx, dy, dz], W, spec)].flat()) hits.push(h);
    }
    // Free of cost the gun stays full; one that takes a single round is still loaded after each shot, from what never ends.
    if (!w.free || W.reload.auto) {
      w.mag[id] -= shells;
      w.spent[id] = Math.min(W.mag, w.spent[id] + shells);
    }
    w.bloom = Math.min(8, w.bloom + spec.bloom);
    w.kickT = 0.12;
    // Both barrels of the sawn-off: who is near and still alive is thrown off his feet.
    if (spec.down && shells === 2) {
      const men = new Set(hits.filter((h) => h.enemy && !h.killed && Math.hypot(h.point[0] - origin[0], h.point[2] - origin[2]) <= spec.near).map((h) => h.enemy));
      for (const man of men) blade?.knock?.(man, spec.down, spec.shove);
    }
    events.push({ type: 'shot', weapon: id, alt, shells, origin, dir: fwd, hits, kick: spec.kick * (shells === 2 || !alt || W.alt.mode !== 'both' ? 1 : 0.5), noise: W.noise });
  };

  // Loading (Robin, 2026-12-27: "Reloading should be while holding, reloading one by one"). Held, round after round goes in;
  // let go, the one in his fingers goes in and the gun is shut: a quick press is one round ("mine"). A gun that takes one
  // round (the scoped rifle) loads by itself once the shot is over.
  const spare = w.reserve[W.ammo] ?? 0;
  const byItself = !!W.reload.auto && !resting && w.mag[id] <= 0 && !player.pull; // (not while the harpoon's line draws him)
  if (!w.reload) {
    if (w.mag[id] >= W.mag) w.load = 0;
    // 2: a shot broke it off and he still holds the key: on with it when he has shot.
    const now = w.load === 1 || (w.load === 2 && !w.due && !resting && !input.fire);
    if ((now || byItself) && w.mag[id] < W.mag && spare > 0) {
      startReload(w, W, events);
      if (w.beat) w.reload.t += dt; // on the beat the count starts on the next step, so the first round is whole steps from the sound of the start
    }
  } else if (loadPressed) w.reload.more = true; // pressed again: one more
  if (w.reload) {
    const r = w.reload;
    const rounds = W.reload.style === 'rounds';
    // A shot breaks off a round-by-round reload, if there is a round in.
    if (pressed && rounds && w.mag[id] > 0 && r.phase !== 'start') {
      w.reload = null;
      w.due = input.firePressed ? 'fire' : 'alt';
      w.load = input.reload ? 2 : 0;
      rest(w.beat ? BEAT.afterBrokenReload : 0.18);
      events.push({ type: 'reloadEnd', weapon: id, broken: true });
      return;
    }
    // Does another go in after this one? The trigger held on the empty gun counts as the key.
    const on = !!input.reload || r.more || !!W.reload.all || (r.trigger && (!!input.fire || !!input.alt));
    const by = W.reload.by ?? 1; // the thirty-shot takes three at a time
    r.last = w.mag[id] + by >= W.mag || spare <= by || !on; // for the picture, which begins the last one's own move ahead
    r.t -= dt;
    const oneIn = () => {
      const n = Math.min(by, W.mag - w.mag[id], w.reserve[W.ammo]);
      w.mag[id] += n;
      if (!w.free) w.reserve[W.ammo] -= n;
      r.more = false;
    };
    if (!rounds) {
      const T = W.reload;
      const at = T.late ? T.in.slice(-r.missing) : T.in;
      while (r.done < r.missing && 1 - r.t / T.time >= at[r.done] - 1e-9) {
        oneIn();
        r.done += 1;
        let skip = 0;
        const cut = r.done < r.missing && !on;
        if (cut) r.missing = r.done;
        if (r.done === r.missing) {
          // No more: straight on to where the last would have gone in, and shut.
          skip = Math.max(0, r.t - (1 - T.in[T.in.length - 1]) * T.time);
          r.t -= skip;
        }
        events.push({ type: 'reloadRound', weapon: id, cut: cut || skip > dt, skip });
      }
    }
    if (over(r.t)) {
      if (!rounds) {
        w.reload = null;
        rest(w.beat ? BEAT.afterBreakShut : 0.12);
        events.push({ type: 'reloadEnd', weapon: id });
      } else if (r.phase === 'start') {
        r.phase = 'round';
        r.t = W.reload.round;
      } else if (r.phase === 'round') {
        oneIn();
        events.push({ type: 'reloadRound', weapon: id });
        r.phase = r.last ? 'end' : 'round';
        r.t = r.last ? W.reload.end : W.reload.round;
      } else {
        w.reload = null;
        events.push({ type: 'reloadEnd', weapon: id });
        if (r.more && w.mag[id] < W.mag && spare > 0) startReload(w, W, events); // pressed again as he shut it
      }
    }
    return;
  }

  // Shooting
  // A press remembered (the beat test): a click a moment too early still fires, on the step the gun is ready.
  const remembered = w.want > 0 || w.wantAlt > 0;
  // A blow with the barrel of the heavy revolver.
  if (W.alt.mode === 'blow' && (input.altPressed || w.wantAlt > 0) && !input.fire) {
    if (resting || w.swing) return;
    w.wantAlt = 0;
    w.swing = { t: W.alt.at, throw: false, back: false, blow: true };
    rest(W.alt.interval);
    events.push({ type: 'swing', weapon: id, throw: false, back: false, blow: true });
    return;
  }
  // The harpoon with a line on it: it is shot, and the line draws him (src/sim/hands.js).
  if (W.alt.mode === 'line' && (input.altPressed || w.wantAlt > 0) && !input.fire && w.mag[id] > 0) {
    if (resting || !blade?.throwRope(true, id)) return;
    w.wantAlt = 0;
    if (!w.free) w.mag[id] -= 1;
    w.kickT = 0.12;
    rest(W.alt.interval);
    return;
  }
  // The barrel of shot under the nine-shooter's: a shell of its own each time, and a while until the thumb has the next one in.
  if (W.alt.mode === 'under' && (input.altPressed || w.wantAlt > 0) && !input.fire) {
    if (resting || w.coolL > 0) return;
    w.wantAlt = 0;
    if (!((w.reserve[W.alt.ammo] ?? 0) > 0)) {
      events.push({ type: 'dry', weapon: id, alt: true });
      rest(w.beat ? BEAT.afterDry : 0.2);
      return;
    }
    fire(W.alt, true, 0);
    if (!w.free) w.reserve[W.alt.ammo] -= 1;
    w.coolL = W.alt.again;
    rest(W.alt.interval);
    return;
  }
  // Two guns: the left hand has its own time, so both may go at once.
  if (W.alt.mode === 'pair') {
    if (w.mag[id] <= 0) {
      if (!resting && (pressed || remembered)) {
        events.push({ type: 'dry', weapon: id, alt: !input.firePressed && !(w.want > 0) });
        rest(w.beat ? BEAT.afterDry : 0.2);
        if (spare > 0) startReload(w, W, events, true);
      }
      return;
    }
    if (!resting && (input.fire || w.want > 0)) {
      w.want = 0;
      fire(W.primary, false, 1);
      rest(W.primary.interval);
    }
    if (w.coolL <= 0 && w.mag[id] > 0 && (input.alt || w.wantAlt > 0)) {
      w.wantAlt = 0;
      fire(W.alt, true, 1);
      w.coolL = W.alt.interval;
    }
    return;
  }
  const altNow = W.alt.mode !== 'blow' && W.alt.mode !== 'line' && W.alt.mode !== 'under' && (wantAlt || (w.wantAlt > 0 && !input.fire));
  if (resting || !(input.fire || altNow || remembered)) return;
  w.want = 0;
  w.wantAlt = 0;
  if (w.mag[id] <= 0) {
    if (pressed || remembered) {
      events.push({ type: 'dry', weapon: id });
      rest(w.beat ? BEAT.afterDry : 0.2);
      if (spare > 0) startReload(w, W, events, true);
    }
    return;
  }
  const alt = altNow;
  const spec = alt ? W.alt : W.primary;
  const shells = alt && W.alt.mode === 'both' ? Math.min(2, w.mag[id]) : 1;
  fire(spec, alt, shells);
  rest(alt && W.alt.mode === 'both' && shells < 2 ? W.primary.interval : spec.interval);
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

/** `trigger`: begun by the trigger of an empty gun, not by the key. */
function startReload(w, W, events, trigger = false) {
  const missing = Math.min(W.mag - w.mag[W.id], w.reserve[W.ammo]);
  w.reload = { phase: 'start', t: W.reload.start, missing, done: 0, more: false, last: false, trigger };
  if (W.reload.style === 'break') Object.assign(w.reload, { phase: 'break', t: W.reload.time });
  w.load = 0;
  // The sights drop at once; the eye comes off a telescope in its own time, so the picture does not jump.
  if (!W.alt.scope) w.aim = 0;
  // `empties`: how many fired cases leave the gun now, so the picture and the sound show the same number.
  events.push({ type: 'reloadStart', weapon: W.id, style: W.reload.style, empties: w.spent[W.id], missing });
  w.spent[W.id] = 0;
}
