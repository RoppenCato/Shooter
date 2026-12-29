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
// THE GLASS IS REAL GLASS since 2026-12-23, later (Robin's yes to the download the same day): bottles thrown into a
// glass bin, a champagne glass, a drinking glass bursting on a floor, a pane, a mirror, a bottle set on a table and
// bottles clinking, all Joseph Sardin's recordings (BigSoundBank, CC0). Each sound is a plain cut from one of them;
// only the window is laid from more than one. The first cut (everything from one Christmas ball) is in the git history.
// THE CART'S ROLL IS TWO RECORDINGS: a wheelbarrow rolling (the weight, the wheel's bumps, a squeak of the axle) and a
// hand truck on a path (the grit), the same man's, CC0. The first cut was shaped noise.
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

// ---- the glass: real recordings, cut plain ------------------------------------------------------------------
const cache = {};
const rec = (file) => cache[file] || (cache[file] = K.load(REF + file));
// one event out of a long recording: it begins near `atS` seconds (its first sound is found from 5 ms before), runs
// lenMs at `rate` (lower is bigger, thicker glass) and falls away over fallMs at its end
function ev(file, atS, lenMs, rate, fallMs) {
  rate = rate || 1;
  const x = K.head(K.cut(rec(file), Math.max(0, atS * 1000 - 5), lenMs * rate + 60), lenMs * rate + 8, 0.5, 20);
  return K.norm(K.fade(K.cut(rate === 1 ? x : K.rate(x, rate), 0, lenMs), 0.3, fallMs || lenMs * 0.35), 0);
}
const BIN = 'glass/bsb_0649.ogg', PANE = 'glass/bsb_0771.wav', CLINK = 'glass/bsb_0487.ogg', TABLE = 'glass/bsb_0214.ogg';

// ---- the cart's roll: a loop of LEN ms, its tail folded under its head --------------------------------------
const LEN = 4800, FOLD = 600;
function fold(w) {
  const y = new Float32Array(K.n(LEN)), f = K.n(FOLD), N = K.n(LEN);
  for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i];
  return y;
}
// the loudest knocks pulled down toward the rest (over thrDb, by `ratio`), so that no single knock sticks out of a
// loop and is heard coming round again
function squash(x, thrDb, ratio, relMs) {
  const y = new Float32Array(x.length), thr = K.lin(thrDb), rel = Math.exp(-1 / K.n(relMs)); let e = 0;
  for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); e = v > e ? v : e * rel + v * (1 - rel); y[i] = x[i] * (e > thr ? Math.pow(e / thr, 1 / ratio - 1) : 1); }
  return y;
}
function cartRoll() {
  const ms = LEN + FOLD;
  const even = (x, db) => K.gain(x, db - K.toDb(K.rms(x)));                                                  // by its average level, not its one loudest knock
  const barrow = squash(K.norm(K.hp(K.cut(rec('cart/bsb_2516.ogg'), BARROW_AT, ms), 70), 0), -12, 3, 60);     // a wheelbarrow rolling: the weight, the wheel's bumps, the axle
  const truck = squash(K.norm(K.lp(K.rate(K.cut(rec('cart/bsb_1317.ogg'), TRUCK_AT, ms * TRUCK_RATE + 10), TRUCK_RATE), 4500), 0), -20, 5, 60);   // a hand truck on a path, slower, its rattles pulled down: the grit under iron tyres
  const w = K.mix([[even(barrow, -24 + BARROW_DB), 0, 0], [even(truck, -24 + TRUCK_DB), 0, 0]], ms);
  return K.norm(fold(K.lp(w, 6000)), -1);          // the low-pass before the fold, so the end runs into the start
}
const BARROW_AT = 2750, TRUCK_AT = 6300, TRUCK_RATE = 0.8, BARROW_DB = -2, TRUCK_DB = 0;   // measured: a third of it under 250 Hz, two fifths 250 Hz to 1 kHz, a quarter above (a laptop keeps it)

const SOUNDS = {
  // ---- glass (`smash` with kind bottle, glass, pane; `crack`) ----
  // A bottle shot or thrown: a real bottle breaking among others (three throws into a glass bin), cut plain from its
  // first sound, half a second with its own pieces. The bin's thump is taken off below 220 Hz.
  smash_bottle: { count: 3, make(v) {
    const [at, len] = pick([[44.085, 480], [22.965, 460], [7.915, 480]], v);   // the three throws that measure most like a break (noise-like, pieces after), not the ones that ring whole
    return finish(ev(BIN, at, len), 14000, 220);
  } },
  // A drinking glass: thinner, higher, shorter. A champagne glass breaking; a glass bursting on a floor, a third
  // slower and made to fall away as a break does (the recording goes on scattering); a small bottle's break out of the
  // bin, a quarter faster, so smaller.
  smash_glass: { count: 3, make(v) {
    const x = v === 1 ? ev('glass/bsb_1591.flac', 0.085, 380) : v === 2 ? K.shape(ev('glass/bsb_0148.wav', 0, 330, 0.7), 0, 70, 420) : ev(BIN, 51.96, 320, 1.25);
    return finish(x, 13000, 350);
  } },
  // A window's first ball: the glass cracks and stays. The first tick of a real pane giving, and the small ticks that
  // follow it in the recording. Nothing falls.
  crack_pane: { replaced: true, count: 2, make(v) {   // by sfx\wave-21-glass, 2026-12-29; built only when asked for by name
    const [at, len] = pick([[6.245, 190], [3.88, 170]], v);
    return finish(ev(PANE, at, len, 1, 60), 14000, 500);
  } },
  // A window breaking, most of a second. The first is a mirror bursting, whole (its pieces land with some weight). The
  // other two are a pane's breaks laid on each other, slowed (a window is bigger than the pane recorded), with real
  // pieces falling after: a glass's pieces scattering over a floor, a bottle's settling in a bin. The frame's knock under all.
  smash_pane: { replaced: true, count: 3, make(v) {   // the same
    const frame = take('kenney/impactWood_medium_00' + pick([0, 2, 4], v) + '.ogg', 110, 0.8);
    const scatter = K.norm(K.fade(K.cut(rec('glass/bsb_0148.wav'), 800, 800), 20, 350), 0);
    const land = K.norm(K.fade(K.cut(rec('glass/bsb_0387.wav'), 560, 420), 3, 200), 0);         // the mirror's own pieces landing: the weight under the other two
    const L = v === 1 ? [[ev('glass/bsb_0387.wav', 0.05, 980, 1, 300), PRE, 0]]
      : v === 2 ? [[ev(PANE, 1.965, 520, 0.8), PRE, 0], [ev(PANE, 0.18, 300, 0.7), PRE + 30, -4], [scatter, 140, -9], [land, 380, -7]]
        : [[ev(PANE, 3.88, 420, 0.72), PRE, 0], [ev(PANE, 1.965, 520, 0.9), PRE + 45, -2], [ev(BIN, 38.13, 760, 1.1), 120, -8], [land, 300, -8]];
    return finish(K.mix([...L, [frame, PRE, v === 1 ? -12 : -6]]), 13000, 180);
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
  // A bottle or a glass taken up: a small clink of the glass, a breath of cloth.
  lift_bottle: { count: 2, make(v) {
    const clink = ev(CLINK, pick([1.425, 9.245], v), 110, pick([0.9, 0.85], v), 70);
    return finish(K.mix([[clink, PRE + 30, -3], [take('kenney/cloth' + pick([1, 3], v) + '.ogg', 140, 1.3), PRE, -6]]), 9000, 300);
  } },
  // A crate or a barrel set down: Robin's picked log's thud, lower, with a heavy knock under it.
  putdown_wood: { count: 3, make(v) {
    return finish(K.mix([[whole('library/logthud_v_' + v + '.wav', 0.85), PRE, 0], [take('kenney/impactWood_heavy_00' + pick([0, 2, 3], v) + '.ogg', 150, 0.7), PRE, -6]]), 6000);
  } },
  // A bottle set down: a real bottle on a real table, and a little of its glass.
  putdown_bottle: { count: 2, make(v) {
    const down = ev(TABLE, pick([5.575, 13.925], v), 140, 1, 60), clink = ev(CLINK, pick([3.895, 15.525], v), 90, 0.9, 50);
    return finish(K.mix([[down, PRE, 0], [clink, PRE + 1, -6]]), 9000, 160);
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

  // A bottle or a glass landing whole (`thud` with mat glass): the clink of it, and the bump of a bottle on wood.
  thud_glass: { count: 2, make(v) {
    const clink = ev(CLINK, pick([0.16, 4.715], v), 120, 0.85, 60), bump = ev(TABLE, pick([8.235, 21.505], v), 120, 1.1, 60);
    return finish(K.mix([[clink, PRE, -3], [bump, PRE, 0]]), 9000, 130);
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
  if (s.replaced && !want.includes(name)) continue;
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 30).slice(0, 60)); }
}
if (!want.length || want.includes('cart_roll')) {
  const x = cartRoll(); K.save(`${OUT}/cart_roll_1.wav`, x);
  let line = ''; for (let i = 0; i + K.n(400) <= x.length; i += K.n(400)) line += ' ' + K.toDb(K.rms(x.subarray(i, i + K.n(400)))).toFixed(0);
  console.log('cart_roll'.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  rms every 0.4 s:' + line + `  seam ${x[x.length - 1].toFixed(3)} -> ${x[0].toFixed(3)}`);
}
