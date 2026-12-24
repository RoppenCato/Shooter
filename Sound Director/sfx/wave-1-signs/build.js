#!/usr/bin/env node
// Wave 1, the signs that hang from iron: a creak when one turns back at the end of a swing, and a ball through the
// board (Hank, SD, 2026-12-24; all "mine" until Robin has heard them). Robin, 2026-12-24, in Virgil, AD's chat: "Do
// some cool designs on the signs that are everywhere, like on the houses etc." Virgil, AD's hanging signs move in the
// wind and a ball sets them swinging; they tell view.onSign(what, [x, y, z], strength) with 'creak' and 'clang'
// (Art Director\out\signs\NOTES.md).
//   node sfx\wave-1-signs\build.js [name ...]     writes work\sfx\wave-1-signs\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// The creak is the same recorded creak the street's bed plays for its far sign (Kenney's, played slower), so the sign
// beside you and the one down the street are one kind of sign. The hit is "a knock with a ring after it" (Virgil, AD:
// the boards are wood on iron, truer than a bell): the ball through a thin board, the iron strap and bracket ringing.
// It has no tail: after a hit the sign swings on and tells its own creaks, each weaker.
// Plain recordings, all CC0 (sfx\ref\README.md); nothing is made from noise.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-signs';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample

const load = (f) => K.load(REF + f);
// a knock from just before its own loudest moment (preMs), lenMs long at `rate`
function knock(file, lenMs, rate, preMs, fallMs) {
  const raw = load(file), r = rate || 1;
  let x = K.cut(raw, Math.max(0, K.peakOf(raw).ms - (preMs === undefined ? 6 : preMs) * r), lenMs * r + 6);
  if (r !== 1) x = K.rate(x, r);
  return K.norm(K.shape(K.fade(K.cut(x, 0, lenMs), 1, 0), 0, lenMs * 0.35, fallMs || lenMs * 0.9), 0);
}
// a piece of a recording (its quiet ends cut off first): fromMs for lenMs (of the result) at `rate`, swelling in and out
function piece(file, fromMs, lenMs, rate, inMs, outMs) {
  let x = K.cut(K.trim(load(file), -45, 2, 30), fromMs, lenMs * rate + 6);
  if (rate !== 1) x = K.rate(x, rate);
  return K.norm(K.fade(K.cut(x, 0, lenMs), inMs === undefined ? 25 : inMs, outMs === undefined ? lenMs * 0.35 : outMs), 0);
}
// a ring: a metal recording from its first sound, played at `rate`, dying over fallMs
const ring = (file, srcMs, rate, holdMs, fallMs) => K.norm(K.shape(K.rate(K.head(load(file), srcMs, 1, 30), rate), 0, holdMs, fallMs), 0);
// a ring that outlives the gun: a metal recording from just before its own knock, played slower (a heavier iron),
// its fall held up (liftDb more at liftToMs than the recording gives). The player's own shot covers a hit for a
// third of a second (measured: the hit's first ring was 15 to 30 dB under the shot's body), so the iron must still
// sound when the shot's body is gone.
function longRing(file, rate, lenMs, liftFromMs, liftToMs, liftDb, outMs) {
  const raw = load(file);
  const x = K.cut(K.rate(K.cut(raw, Math.max(0, K.peakOf(raw).ms - 3), lenMs * rate + 10), rate), 0, lenMs);
  for (let i = 0; i < x.length; i++) { const u = Math.min(1, Math.max(0, (i / 48 - liftFromMs) / (liftToMs - liftFromMs))); x[i] *= Math.pow(10, liftDb * u / 20); }
  return K.norm(K.fade(x, 1, outMs), 0);
}
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 60), lpHz || 8000), -55, PRE, 12), -1), 0, 8); }

const SOUNDS = {
  // A hanging sign turns back at the end of a swing (`creak`: the wind, or the swing after a hit; strength 0 to 1 by
  // how far it swings). The board's wood on its iron: one slow creak of half a second, the strap's small squeak in
  // it, the eye ticking in its hook.
  sign_creak: { count: 4, make(v) {
    const src = [['kenney/creak3.ogg', 0, 0.62, 460], ['kenney/creak1.ogg', 290, 0.58, 470], ['kenney/creak3.ogg', 0, 0.72, 420], ['kenney/creak2.ogg', 480, 0.64, 480]][v - 1];
    const wood = piece(src[0], src[1], src[3], src[2], 25, 160);
    const strap = K.hp(piece('rubberduck/wood_squeak_0' + [2, 1, 2, 1][v - 1] + '.ogg', [60, 120, 100, 150][v - 1], 170, [0.85, 0.8, 0.92, 0.76][v - 1], 20, 80), 1400);
    const tick = K.hp(knock('rubberduck/metal_hit_01.ogg', 40, 1.3, 2), 1500);
    return finish(K.mix([[wood, PRE, 0], [strap, PRE + [140, 170, 120, 190][v - 1], [-7, -12, -7, -12][v - 1]], [tick, PRE + [60, 90, 40, 110][v - 1], -15]]), 6000);
  } },

  // A ball goes through the board (`clang`; strength 0.1 to 1 by how low on the board it struck). The ball through
  // thin wood (a bright crack, the board's own knock, splinters), then the iron it hangs from ringing and its hooks
  // rattling. The knock is the loudest moment; the ring is under it and goes on for two thirds of a second, past the
  // body of the player's own shot.
  sign_clang: { count: 3, make(v) {
    const hole = knock('rubberduck/wood_hit_0' + [1, 6, 2][v - 1] + '.ogg', 70, [1.0, 0.95, 0.9][v - 1], 3, 60);
    const board = knock('rubberduck/wood_hit_0' + [7, 3, 7][v - 1] + '.ogg', 150, [0.95, 0.85, 1.05][v - 1], 5);
    const splint = K.norm(K.shape(K.hp(K.head(load('rubberduck/wood_cracking_0' + [2, 4, 1][v - 1] + '.ogg'), 160, 1, 20), 1500), 2, 30, 120), 0);
    const iron = longRing('kenney/impactMetal_light_003.ogg', [0.6, 0.55, 0.65][v - 1], 740, 150, 520, 22, 220);
    const strap = longRing('rubberduck/metal_hit_03.ogg', [0.56, 0.62, 0.52][v - 1], 660, 200, 480, 20, 220);
    const bracket = K.hp(longRing('rubberduck/metal_sheet_06.ogg', [0.74, 0.68, 0.8][v - 1], [700, 740, 660][v - 1], 250, 600, 19, 200), 600);
    const hooks = K.hp(piece('bsb/bsb_0358.ogg', [40, 180, 300][v - 1], 160, 1, 5, 110), 2500);
    return finish(K.mix([[hole, PRE, 0], [board, PRE + 1, -3], [splint, PRE + 10, -10], [iron, PRE + 4, -4], [strap, PRE + 8, -4], [bracket, PRE + 12, -5], [hooks, PRE + 30, -15]]), 9000);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 60)); }
}
