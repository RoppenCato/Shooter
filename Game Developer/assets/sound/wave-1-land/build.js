#!/usr/bin/env node
// Wave 1, the town's small things that answer the player: a clay pot breaking, a pumpkin bursting, washing snapping
// on its line (Hank, SD, 2026-12-24; all "mine" until Robin has heard them). Robin, 2026-12-24, in Virgil, AD's
// chat: "Work on updating the surroundjng graphics that add to immersion. Like decorations, plants, pots. Things that
// would exist during that era." and 2026-12-23: "I want the enviroment to feel interactable." Virgil, AD's things
// tell view.onSmall(what, [x, y, z], strength): 'pot', 'pumpkin', 'flap', 'hens', 'tin' (Art Director\out\land\NOTES.md).
//   node sfx\wave-1-land\build.js [name ...]     writes work\sfx\wave-1-land\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// The library first. The washing is the Survival game's sail flapping, a flag in the wind, which Robin picked there
// (2026-10-23); the pot starts from its stone breaking, which he picked too. That game found no free recording of a
// clay pot; the stones are the nearest, with a glass's break played at half speed under them for the hollow of
// fired clay. A pot is mostly broken by the player's own ball, so its pieces and its earth fall for half a second
// after the gun (docs\sfx-notes.md, "Under the player's own shot"). The hens are not made: they need a recording of
// hens. Plain recordings, all CC0 (sfx\ref\README.md); nothing is made from noise.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-land';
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
// a piece of a recording (its quiet ends cut off first): fromMs for lenMs (of the result) at `rate`, fading in and out
function piece(file, fromMs, lenMs, rate, inMs, outMs) {
  let x = K.cut(K.trim(load(file), -45, 2, 30), fromMs, lenMs * rate + 6);
  if (rate !== 1) x = K.rate(x, rate);
  return K.norm(K.fade(K.cut(x, 0, lenMs), inMs === undefined ? 25 : inMs, outMs === undefined ? lenMs * 0.35 : outMs), 0);
}
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 60), lpHz || 8000), -55, PRE, 12), -1), 0, 8); }

const SOUNDS = {
  // A clay pot breaks (`pot`; strength 0.5 to 1.4 by its size, 0.2 to 0.55 m high; most hold earth and a plant). A
  // ball's knock, the pot cracking open and its shards landing, the hollow of fired clay, the earth spilling out.
  smash_pot: { count: 3, make(v) {
    const hit = knock('stone/stone_' + [1, 3, 5][v - 1] + '.flac', 90, [0.85, 0.8, 0.9][v - 1], 3);
    const shards = piece('library/stone_break_a_' + v + '.wav', 0, [620, 700, 640][v - 1], [0.92, 0.88, 0.95][v - 1], 1, 170);
    const clay = K.lp(piece('glass/bsb_112' + v + (v === 1 ? '.ogg' : '.flac'), 0, [400, 380, 340][v - 1], [0.55, 0.52, 0.58][v - 1], 1, 220), 4500);
    const earth = K.lp(K.hp(piece('cart/bsb_1317.ogg', [6900, 7600, 8300][v - 1], 440, 1, 40, 300), 400), 3500);
    const rattle = K.hp(piece('library/stone_break_a_' + [2, 3, 1][v - 1] + '.wav', [240, 200, 210][v - 1], 300, 1.15, 5, 160), 900);   // more shards, smaller, landing later
    return finish(K.mix([[hit, PRE, -2], [shards, PRE, 0], [clay, PRE + 3, -3], [earth, PRE + 40, -7], [rattle, PRE + [330, 380, 300][v - 1], -9]]), 9000);
  } },

  // A pumpkin bursts (`pumpkin`; strength about 1; four in the town). A hollow thock, the rind cracking, the wet
  // inside, two pieces dropping in the dirt. More thock and crunch than wet: it is a vegetable.
  smash_pumpkin: { count: 2, make(v) {
    const thock = knock('library/logthud_v_' + [1, 3][v - 1] + '.wav', 170, [0.8, 0.74][v - 1], 4);
    const rind = K.norm(K.shape(K.hp(K.head(load('rubberduck/wood_cracking_0' + [3, 1][v - 1] + '.ogg'), 200, 1, 20), 700), 2, 50, 160), 0);
    const wet = K.lp(piece('flesh/splat_' + [3, 6][v - 1] + '.flac', [60, 0][v - 1], 300, 0.9, 5, 190), 5000);
    const drop = (f, r) => K.hp(knock('kenney/impactSoft_heavy_00' + f + '.ogg', 150, r, 5), 110);
    return finish(K.mix([[thock, PRE, 0], [rind, PRE + 4, -6], [wet, PRE + 10, -8], [drop([1, 3][v - 1], 1.1), PRE + [250, 230][v - 1], -11], [drop([4, 0][v - 1], 1.25), PRE + [410, 380][v - 1], -15]]), 8000);
  } },

  // A sheet snaps in the wind on its line (`flap`; only within 14 m, every 2.5 to 7 s; strength 0 to 1). The
  // library's sail flapping: the shortest luffs of a flag in the wind, as recorded, a tenth faster and without
  // the lowest of it, because a bed sheet is lighter than a sail.
  washing_flap: { count: 4, make(v) {
    return finish(K.hp(K.rate(load('library/sail_flap_b_' + v + '.wav'), 1.1), 110), 7000);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 60)); }
}
