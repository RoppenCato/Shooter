#!/usr/bin/env node
// Wave 1, the things that can be handled (Hank, SD, 2026-12-23; all "mine" until Robin has heard them).
//   node sfx\wave-1-things\build.js [name ...]     writes work\sfx\wave-1-things\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//                                                  and cart_roll_1.wav, a loop ("loop": true in _levels.json: never cut or faded)
//
// Robin, 2026-12-23: "I want the enviroment to feel interactable": a cart to push, windows and bottles to shoot,
// things to break, to pick up, to throw and to stack. Wade, GD's list: `docs\sound-demands.md`, "The things that can be
// handled".
// The library first: a crate breaking is Robin's own pick from the Survival game (`boxbreak_v`, "a nice snappy
// comforting sound"), a thing set down or landing is his picked log's thud (`logthud_v`), the cart's creak his picked
// hull creak (`creak_b`), the air of a throw his picked swings (`swing_e`, `swing_f`). Around them: Independent.nu's
// wood cracks, rubberduck's and Kenney's wood (all CC0), the player's own voice (HaelDB's man number one).
// THE GLASS IS A FIRST CUT: one recording of glass breaking is on this PC (a Christmas ball, BigSoundBank, CC0). The
// bottle, the drinking glass, the window's crack and the window are all cut from it, slower for thicker glass. Real
// bottles and a real pane are listed for Robin to say yes to; these are rebuilt when they are in.
// THE CART'S ROLL IS BUILT, not recorded: shaped noise over a recording of stone grinding. No recording of a wheel on
// dirt is on this PC either.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-things', REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample

// a recording from its own first sound, lenMs long at `rate`, falling away inside its length
function take(file, lenMs, rate, dbUnder) {
  let x = K.head(K.load(REF + file), lenMs * (rate || 1) + 6, 0.5, dbUnder || 26);
  if (rate && rate !== 1) x = K.rate(x, rate);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.45, lenMs * 1.3), 0);
}
// a whole recording, its quiet ends cut off, played at `rate`
function whole(file, rate, thr) {
  let x = K.trim(K.load(REF + file), thr || -45, 2, 30);
  if (rate && rate !== 1) x = K.rate(x, rate);
  return K.norm(x, 0);
}
// grit: a short scuff of noise between 1.2 and 5 kHz, a few grains after it (as under a boot on the street)
function grit(seed, ms) {
  const r = K.rng(seed), scuff = K.shape(K.lp(K.hp(K.noise(ms, 'pink', seed), 1200), 5200), 5, ms * 0.2, ms);
  const grains = [[scuff, 0, 0]];
  for (let i = 0; i < 3; i++) grains.push([K.shape(K.bp(K.noise(14, 'white', seed + 10 + i), 2600 + 1800 * r(), 1.2), 1, 1, 12), ms * (0.35 + 0.3 * i) + 8 * r(), -6 - 3 * i]);
  return K.norm(K.mix(grains), 0);
}
function finish(x, lpHz, hpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 45), lpHz || 9000), -55, PRE, 10), -1), 0, 6); }
const pick = (list, v) => list[(v - 1) % list.length];

// ---- the glass: everything from one break ------------------------------------------------------------------
const GLASS = K.load(REF + 'glass/bsb_1121.ogg');
const G0 = K.peakOf(GLASS).ms - 16;                 // where the break begins (its loudest moment is about 14 ms in)
// the break itself at `rate` (lower is thicker glass), lenMs long
function brk(rate, lenMs) {
  const x = K.rate(K.cut(GLASS, Math.max(0, G0), lenMs * rate + 8), rate);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.4, lenMs), 0);
}
// one piece: a short slice out of the break's own falling pieces
function piece(r, rate, lenMs) {
  const x = K.rate(K.cut(GLASS, G0 + 70 + 330 * r(), lenMs * rate + 4), rate);
  return K.norm(K.shape(K.hp(K.cut(x, 0, lenMs), 1800), 0.4, 2, lenMs), 0);
}
// pieces falling between fromMs and toMs, growing quieter
function pieces(seed, n, fromMs, toMs, db, rateLo, rateHi) {
  const r = K.rng(seed), L = [];
  for (let i = 0; i < n; i++) { const t = fromMs + (toMs - fromMs) * Math.pow((i + r()) / n, 1.3); L.push([piece(r, rateLo + (rateHi - rateLo) * r(), 22 + 30 * r()), t, db - 12 * i / n - 4 * r()]); }
  return L;
}

// ---- the cart's roll: a loop of LEN ms, its tail folded under its head --------------------------------------
const LEN = 3200, FOLD = 500;
function fold(w) {
  const y = new Float32Array(K.n(LEN)), f = K.n(FOLD), N = K.n(LEN);
  for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i];
  return y;
}
function cartRoll() {
  const ms = LEN + FOLD, s = 900;
  const rumble = K.wobble(K.lp(K.hp(K.noise(ms, 'pink', s), 45), 150), 0.45, 3.3, s + 1);                     // the weight on the ground
  const crunch = K.wobble(K.wobble(K.bp(K.noise(ms, 'pink', s + 2), 1300, 0.5), 0.75, 11, s + 3), 0.4, 27, s + 4);   // iron tyres on packed dirt
  const boards = K.wobble(K.bp(K.noise(ms, 'white', s + 5), 480, 2.2), 0.9, 14, s + 6);                       // the bed of the cart rattling
  const stone = K.norm(K.hp(K.cut(K.load(REF + 'stone/grind_1.wav'), 250, ms), 90), 0);                       // a real grind, for the grain of it
  const w = K.mix([[K.norm(rumble, 0), 0, -11], [K.norm(crunch, 0), 0, -5], [K.norm(boards, 0), 0, -8], [stone, 0, -6]], ms);
  return K.norm(fold(K.lp(w, 6000)), -1);          // the low-pass before the fold, so the end runs into the start
}

const SOUNDS = {
  // ---- glass (`smash` with kind bottle, glass, pane; `crack`) ----
  // A bottle shot or thrown: thick glass, so the break is slowed (lower), with its own low half under it, and a few
  // pieces after. Short: six may go in a second along a shelf.
  smash_bottle: { count: 3, make(v) {
    const rate = pick([0.78, 0.84, 0.72], v);
    return finish(K.mix([[brk(rate, 300), PRE, 0], [K.lp(brk(rate * 0.5, 180), 1700), PRE, -7], ...pieces(700 + v, 4, 110, 300, -11, 0.75, 1.2)]), 13000, 250);
  } },
  // A drinking glass: thinner and smaller, so higher and shorter.
  smash_glass: { count: 3, make(v) {
    const rate = pick([1.12, 1.24, 1.04], v);
    return finish(K.mix([[brk(rate, 220), PRE, 0], ...pieces(720 + v, 3, 80, 210, -12, 1.0, 1.5)]), 14000, 400);
  } },
  // A window's first ball: the glass cracks and stays. The first instant of the break, a dry crackle running through
  // the pane (a twig's crack with its low end taken off), two small ticks. Nothing falls.
  crack_pane: { count: 2, make(v) {
    const snap = K.norm(K.shape(K.cut(brk(pick([0.9, 1.0], v), 60), 0, 40), 0, 12, 30), 0);
    const run = K.hp(take('rubberduck/wood_cracking_0' + pick([1, 3], v) + '.ogg', 150, 1.25), 3000);
    const r = K.rng(740 + v);
    return finish(K.mix([[snap, PRE, 0], [K.norm(run, 0), PRE + 8, -8], [piece(r, 1.3, 20), PRE + 62, -14], [piece(r, 1.5, 16), PRE + 118, -17]]), 14000, 500);
  } },
  // A window breaking: three breaks on top of each other, the lowest first (a pane is big), then the glass falling
  // out of the frame for most of a second, and the frame's own knock.
  smash_pane: { count: 3, make(v) {
    const lo = pick([0.6, 0.66, 0.56], v);
    const frame = take('kenney/impactWood_medium_00' + pick([0, 2, 4], v) + '.ogg', 110, 0.8);
    return finish(K.mix([[brk(lo, 520), PRE, 0], [brk(lo * 1.32, 400), PRE + 34, -3], [brk(lo * 1.7, 300), PRE + 85, -6], [frame, PRE, -12],
      ...pieces(760 + v, 14, 160, 900, -9, 0.7, 1.4)]), 13000, 200);
  } },

  // ---- wood breaking (`smash` with kind crate, barrel, chair) ----
  // A crate: Robin's own pick for a box breaking, a touch lower (a crate is bigger than a box), a heavy knock under
  // it, then three boards landing.
  smash_crate: { count: 3, make(v) {
    const r = K.rng(800 + v);
    const box = whole('library/boxbreak_v_' + v + '.wav', 0.92), body = take('kenney/impactWood_heavy_00' + pick([1, 3, 4], v) + '.ogg', 160, 0.75);
    return finish(K.mix([[box, PRE, 0], [body, PRE, -7],
      [take('rubberduck/wood_falling_0' + pick([1, 3, 5], v) + '.ogg', 260, 0.85), 250 + 30 * r(), -9],
      [take('rubberduck/wood_falling_0' + pick([4, 2, 6], v) + '.ogg', 200, 1.0), 430 + 40 * r(), -13],
      [take('kenney/impactPlank_medium_00' + pick([0, 2, 4], v) + '.ogg', 120, 0.9), 600 + 50 * r(), -16]]), 8000);
  } },
  // A barrel: staves bursting (a real, bodyful crack), the hollow of it, staves landing, an iron hoop ringing down.
  smash_barrel: { count: 3, make(v) {
    const r = K.rng(820 + v);
    const burst = whole('woodcrack/crack' + pick(['07', '09', '10'], v) + '.flac', 0.9, -30);
    const hollow = take('kenney/impactPlank_medium_00' + pick([1, 3, 0], v) + '.ogg', 220, 0.6);
    const hoop = K.hp(take('rubberduck/metal_falling_0' + pick([1, 2, 1], v) + '.ogg', 320, pick([0.8, 0.75, 0.9], v)), 500);
    return finish(K.mix([[burst, PRE, 0], [hollow, PRE, -5],
      [take('rubberduck/wood_falling_0' + pick([3, 5, 1], v) + '.ogg', 280, 0.72), 330 + 40 * r(), -8],
      [take('rubberduck/wood_falling_0' + pick([5, 4, 3], v) + '.ogg', 240, 0.8), 520 + 50 * r(), -12],
      [hoop, 400 + 60 * r(), -17]]), 8000);
  } },
  // A chair: light and dry. A real piece of wood breaking, a crack on its front, a knock for its body, two sticks landing.
  smash_chair: { count: 3, make(v) {
    const r = K.rng(840 + v);
    const snap = whole('rubberduck/wood_breaking_0' + pick([1, 2, 1], v) + '.ogg', pick([1.0, 0.9, 1.14], v));
    return finish(K.mix([[snap, PRE, 0], [take('rubberduck/wood_cracking_0' + pick([2, 4, 2], v) + '.ogg', 200, pick([1.0, 1.0, 1.15], v)), PRE, -6],
      [take('kenney/impactWood_medium_00' + pick([1, 3, 0], v) + '.ogg', 150, 1.0), PRE, 0], [take('rubberduck/wood_hit_0' + pick([2, 6, 8], v) + '.ogg', 120, 0.9), PRE + 0.3, -4],
      [take('rubberduck/wood_falling_0' + pick([6, 2, 4], v) + '.ogg', 180, 1.2), 300 + 40 * r(), -12],
      [take('rubberduck/wood_falling_0' + pick([2, 6, 6], v) + '.ogg', 140, 1.3), 450 + 50 * r(), -16]]), 9000, 110);
  } },

  // ---- in the hands (at the ear: `lift`, `putDown`, `throw`, `noRoom`) ----
  // A crate or a barrel taken up: cloth, the boards leaving the ground, and the man's own strain, kept low and dull.
  lift_wood: { count: 3, make(v) {
    const L = [[take('kenney/cloth' + pick([2, 4, 3], v) + '.ogg', 300, 1), PRE, -5], [take('rubberduck/wood_misc_0' + pick([6, 8, 3], v) + '.ogg', 150, 0.8), 45, -7]];
    if (v < 3) L.push([K.norm(K.fade(K.lp(K.cut(whole('yell/1yell' + pick([15, 14], v) + '.flac', 0.96, -30), 0, 330), 2400), 4, 90), 0), 70, -5]);   // the third is cloth and wood alone, so the grunt is not there every time
    return finish(K.mix(L), 6000);
  } },
  // A bottle or a glass taken up: one small tick of glass leaving wood, a breath of cloth.
  lift_bottle: { count: 2, make(v) {
    const r = K.rng(860 + v);
    return finish(K.mix([[piece(r, pick([0.7, 0.8], v), 34), PRE, 0], [take('kenney/impactPlank_medium_00' + pick([3, 1], v) + '.ogg', 40, 1.8), PRE, -9], [take('kenney/cloth' + pick([1, 3], v) + '.ogg', 120, 1.3), PRE + 10, -10]]), 8000, 300);
  } },
  // A crate or a barrel set down: Robin's picked log's thud, lower, with a heavy knock under it.
  putdown_wood: { count: 3, make(v) {
    return finish(K.mix([[whole('library/logthud_v_' + v + '.wav', 0.85), PRE, 0], [take('kenney/impactWood_heavy_00' + pick([0, 2, 3], v) + '.ogg', 150, 0.7), PRE, -6]]), 6000);
  } },
  // A bottle set down: glass on wood, small.
  putdown_bottle: { count: 2, make(v) {
    const r = K.rng(870 + v);
    return finish(K.mix([[piece(r, pick([0.8, 0.9], v), 40), PRE, 0], [take('kenney/impactPlank_medium_00' + pick([2, 4], v) + '.ogg', 60, 1.6), PRE, -6]]), 11000, 200);
  } },
  // A thing thrown: the man's effort, then the air (Robin's picked swings: the heavy one, the light one).
  throw: { count: 3, make(v) {
    const voice = K.fade(K.lp(K.cut(whole('yell/1yell' + pick([16, 1, 15], v) + '.flac', pick([1, 1, 1.08], v), -30), 0, 280), 3000), 3, 80);   // man number one is the player; never 1yell6, an outlaw's "huh"
    const air = whole('library/swing_' + pick(['f', 'e', 'f'], v) + '_1.wav', pick([1.0, 1.0, 1.12], v));
    return finish(K.mix([[K.norm(voice, 0), PRE, -5], [air, 50, 0]]), 7000);
  } },
  // No room to set the thing down: one dull bump, nothing more.
  no_room: { count: 2, make(v) {
    const bump = K.mix([[K.cut(whole('library/logthud_v_' + pick([2, 3], v) + '.wav', 0.7), 0, 120), 0, 0], [take('kenney/impactSoft_heavy_00' + pick([1, 3], v) + '.ogg', 110, 0.8), 0, -3]]);
    return finish(K.shape(bump, 0, 40, 80), 1300, 70);
  } },

  // ---- a thing landing or striking (`thud`: the game turns it down for a slow one) ----
  // Wood on dirt: the picked log's thud, a soft heavy thump, a little grit.
  thud_dirt: { count: 3, make(v) {
    return finish(K.mix([[whole('library/logthud_v_' + pick([2, 3, 1], v) + '.wav', 0.88), PRE, 0], [take('kenney/impactSoft_heavy_00' + pick([0, 2, 4], v) + '.ogg', 130, 0.9), PRE, -7], [grit(880 + v, 90), PRE + 6, -9]]), 7000);
  } },
  // Wood on boards (a floor, a porch, a wall): hollow, the boards answering.
  thud_boards: { count: 3, make(v) {
    return finish(K.mix([[take('kenney/impactPlank_medium_00' + pick([0, 3, 1], v) + '.ogg', 200, 1.0), PRE, 0], [take('kenney/impactWood_heavy_00' + pick([2, 4, 0], v) + '.ogg', 170, 0.85), PRE, -5],
      [take('rubberduck/wood_hit_0' + pick([3, 5, 7], v) + '.ogg', 110, 1.0), PRE + 0.3, -2], [take('rubberduck/wood_misc_0' + pick([3, 4, 8], v) + '.ogg', 120, 1.0), 62, -15]]), 7000);
  } },
  // Wood on a man: a heavy punch with the knock of the wood in it. His own cry is the game's (`enemyHurt`).
  thud_man: { count: 2, make(v) {
    return finish(K.mix([[take('kenney/impactPunch_heavy_00' + pick([1, 3], v) + '.ogg', 170, 0.85), PRE, 0], [take('kenney/impactWood_medium_00' + pick([1, 3], v) + '.ogg', 110, 0.95), PRE + 0.3, -2], [take('rubberduck/wood_hit_0' + pick([4, 9], v) + '.ogg', 90, 1.0), PRE + 0.5, -5],
      [take('kenney/impactSoft_heavy_00' + pick([2, 4], v) + '.ogg', 140, 0.8), PRE, -7]]), 6000);
  } },

  // A bottle or a glass landing whole (`thud` with mat glass): a small dull clink.
  thud_glass: { count: 2, make(v) {
    const r = K.rng(890 + v);
    return finish(K.mix([[piece(r, pick([0.7, 0.8], v), 50), PRE, 0], [take('kenney/impactSoft_heavy_00' + pick([1, 3], v) + '.ogg', 70, 1.2), PRE, -4]]), 9000, 150);
  } },

  // ---- the hand cart ----
  // A wheel's knock on a stone or a rut (the game plays one every 0.85 m): wood, a little iron, the bed rattling.
  cart_knock: { count: 3, make(v) {
    return finish(K.mix([[take('kenney/impactWood_medium_00' + pick([0, 2, 4], v) + '.ogg', 100, 0.9), PRE, 0], [take('kenney/impactPlank_medium_00' + pick([1, 4, 2], v) + '.ogg', 110, 0.85), PRE + 0.3, -4],
      [take('rubberduck/wood_hit_0' + pick([1, 5, 9], v) + '.ogg', 80, 0.95), PRE + 0.3, -3], [K.hp(take('rubberduck/metal_hit_0' + pick([3, 1, 5], v) + '.ogg', 60, 0.6), 500), PRE + 0.5, -10], [take('rubberduck/wood_misc_0' + pick([3, 8, 4], v) + '.ogg', 90, 1.1), 28, -8]]), 6500);
  } },
  // The cart taking the weight (`cartStart`): Robin's picked creak of a hull, with a low knock as the wheels give.
  cart_start: { count: 2, make(v) {
    const creak = v === 1 ? whole('library/creak_b_2.wav', 1.0, -34) : K.mix([[whole('library/creak_b_4.wav', 0.9, -34), 0, 0], [whole('library/creak_b_3.wav', 1.0, -34), 260, -4]]);
    return finish(K.mix([[take('kenney/impactWood_heavy_00' + pick([1, 4], v) + '.ogg', 120, 0.6), PRE, -9], [creak, PRE + 20, 0]]), 7000);
  } },
  // The cart stopping against something (`thud` with kind cart): a heavy stop, the bed and the iron rattling, a short
  // creak as it settles.
  cart_stop: { count: 2, make(v) {
    const settle = K.fade(K.cut(whole('library/creak_b_4.wav', 0.85, -34), 0, 220), 5, 80);
    return finish(K.mix([[take('kenney/impactWood_heavy_00' + pick([3, 0], v) + '.ogg', 200, 0.75), PRE, 0], [take('kenney/impactPlank_medium_00' + pick([2, 0], v) + '.ogg', 180, 0.9), PRE, -2], [take('rubberduck/wood_hit_0' + pick([6, 2], v) + '.ogg', 110, 0.85), PRE + 0.3, -3],
      [K.hp(take('rubberduck/metal_hit_0' + pick([2, 4], v) + '.ogg', 80, 0.7), 400), 18, -9], [take('rubberduck/wood_misc_0' + pick([4, 9], v) + '.ogg', 200, 0.9), 40, -5], [K.norm(settle, 0), 110, -9]]), 6500);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 30).slice(0, 60)); }
}
if (!want.length || want.includes('cart_roll')) {
  const x = cartRoll(); K.save(`${OUT}/cart_roll_1.wav`, x);
  let line = ''; for (let i = 0; i + K.n(400) <= x.length; i += K.n(400)) line += ' ' + K.toDb(K.rms(x.subarray(i, i + K.n(400)))).toFixed(0);
  console.log('cart_roll'.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  rms every 0.4 s:' + line + `  seam ${x[x.length - 1].toFixed(3)} -> ${x[0].toFixed(3)}`);
}
