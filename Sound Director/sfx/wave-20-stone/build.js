#!/usr/bin/env node
// Wave 20, stone: a boot on stone, his and an outlaw's, dry and wet, a landing, and what a room of stone gives back (Hank, SD, 2026-12-28; asked by Wade, GD; all "mine" until Robin has heard it).
//   node sfx\wave-20-stone\build.js [name ...]     writes work\sfx\wave-20-stone\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// The feet are real: a man in hard shoes on a tile floor (his), and a leather shoe that creaks (theirs), both from the Internet Archive's Red Library (CC0, sfx\ref\steps). In the recording the heel comes first and the
// sole 0.11 s after it; here the sole comes sooner, since he walks faster than that man did. The recordings have next to nothing below 250 Hz, so Kenney's steps on concrete lie under them for the weight.
// THE STEPS ARE DRY. The room is a sound of its own (step_vault, step_nave), so one step serves the crypt, the cathedral and the paving under an open sky.
'use strict';
const P = require('../_parts.js'), { K, PRE, load, clip, part, hit, thud, finish, ride } = P;
const OUT = 'work/sfx/wave-20-stone', AT = 6;                                   // the heel's loudest moment, ms from the file's start

// The floor in both recordings rings between 450 and 700 Hz, just where my boards do (wave 1), and that says wood. It is taken down, and what is over 1.5 kHz, the crack, is brought up.
const stony = (x, hz, cutDb, upDb) => K.hishelf(K.peak(x, hz, cutDb, 0.9), 1500, upDb);
// a foot out of a recording (its heel is at 20 ms): from 17 ms on for lenMs, at `rate`
const heel = (file, lenMs, rate, fallMs, hz, cutDb, upDb) => K.norm(K.shape(K.fade(stony(clip(K.rate(K.cut(load('steps/' + file + '.flac'), 17, lenMs * rate + 6), rate), lenMs), hz, cutDb, upDb), 0.5, 6), 0, lenMs * 0.22, fallMs), 0);
const later = (file, fromMs, lenMs, rate, inMs, fallMs) => K.norm(K.shape(clip(K.rate(K.cut(load('steps/' + file + '.flac'), fromMs, lenMs * rate + 6), rate), lenMs), inMs, lenMs * 0.3, fallMs), 0);
const slabUnder = (i, rate, lpHz) => K.lp(hit('kenney/footstep_concrete_00' + (i % 5) + '.ogg', 100, rate, 85), lpHz);      // the weight on the slab
const chip = (i, rate) => K.hp(hit('stone/stone_' + [1, 2, 3, 5][i % 4] + '.flac', 40, rate, 26), 900);                     // the edge of the heel on stone
const sand = (i, lenMs) => K.norm(K.shape(K.lp(K.hp(part('mine/bsb_1635.flac', 1500 + 730 * i, lenMs, 1.1, 4, lenMs * 0.4), 1700), 6500), 6, lenMs * 0.3, lenMs), 0);   // what lies on every old floor
// a spur's ching, as in wave 1 (wave-1-hits)
const spur = (v, seed) => { const f = ['04', '06', '05', '01'][(v - 1) % 4], raw = load('rubberduck/keys_' + f + '.ogg'), rt = 1.25 + 0.3 * K.rng(seed)(); return K.norm(K.shape(K.hp(K.rate(K.cut(raw, Math.max(0, K.peakOf(raw).ms - 4), 60 * rt + 8), rt), 3000), 1, 10, 48), 0); };

// His own boot, at the ear: heel, sole, a little sand. [the step, where its sole lies in the recording, the speed]
const HIS = [['tile_2', 143, 0.97], ['tile_3', 144, 0.93], ['tile_5', 137, 1.0], ['tile_1', 128, 0.94]];
function his(v) {
  const [f, s, r] = HIS[v - 1];
  return K.mix([K.onPeak(heel(f, 110, r, 85, 560, -9, 5), AT, 0), K.onPeak(slabUnder(v, 0.8 + 0.03 * v, 420), AT + 2, -3), K.onPeak(chip(v, 1.1), AT - 0.5, -6), [K.hp(later(f, s - 8, 62, r * 1.05, 5, 60), 350), AT + 62 + 3 * v, -14], [sand(v, 90), AT + 20, -21]]);
}
// its spikes rounded off: it is heard twice a second for a whole level
const worn = (x) => K.sat(K.norm(x, 0), 1.7);
const stepStone = (v) => finish(worn(his(v)), 7500, -52, 22, 60);

// An outlaw's: another man, heavier, slower in the heel, the shoe's leather after it, and the spur.
// [the step, the speed, where its floor rings]
const THEIRS = [['leather_1', 0.84, 720], ['leather_5', 0.88, 600], ['leather_6', 0.86, 660], ['leather_3', 0.82, 560]];
function theirs(v, dry) {
  const [f, r, hz] = THEIRS[v - 1], seed = 2300 + 7 * v;
  const L = [K.onPeak(heel(f, 130, r, 95, hz, -11, 7), AT, 0), K.onPeak(slabUnder(v + 1, 0.66 + 0.03 * v, 380), AT + 2, -2), K.onPeak(chip(v + 1, 0.92), AT - 0.5, -2), [sand(v + 4, 100), AT + 14, -19], [spur(v, seed), AT + 24, -13]];
  if (dry) L.push([K.hp(later(['leather_3', 'leather_2', 'leather_4', 'leather_5'][v - 1], [150, 215, 135, 130][v - 1], 60, 0.9, 10, 60), 700), AT + 78, -13]);
  return K.mix(L);
}
const outlawStone = (v) => finish(worn(theirs(v, true)), 8500, -52, 22, 50);

// Wet stone: the same foot, duller, a thin film pressed out from under it, and a drop or two that fly.
const film = (i, rate) => K.norm(K.shape(K.hp(K.lp(K.head(load('library/step_wetsand_v_2.wav'), 130 * rate + 4, 1, 14), 7000), 500), 2, 20, 90), 0);
const slap = (i, rate) => { const f = 'library/splash_a_' + [4, 2, 4, 2][i % 4] + '.wav', from = [84, 38, 92, 46][i % 4]; return K.norm(K.shape(K.hp(K.rate(K.cut(load(f), from, 90 * rate + 4), rate), 900), 3, 16, 70), 0); };
const drop = (i) => K.norm(K.shape(K.hp(K.rate(K.head(load(i % 2 ? 'ore/bsb_1387.ogg' : 'ore/bsb_1385.ogg'), 60, 1, 24), 1.5 + 0.2 * (i % 3)), 900), 0, 8, 30), 0);
const wetten = (dry, v, more) => K.mix([[K.lp(dry, 3400), 0, 0], [film(v, 1 + 0.06 * v), AT + 3, -6 + more], [slap(v, 1.2 + 0.07 * v), AT + 6, -4 + more], [drop(v), AT + 92 + 9 * v, -21], [drop(v + 1), AT + 134 - 6 * v, -25]]);
const stepWet = (v) => finish(worn(wetten(his(v), v, 0)), 8000, -52, 24, 60);
const outlawWet = (v) => finish(worn(wetten(theirs(v, false), v + 1, 4)), 8500, -52, 24, 50);

// A landing on stone: both boots, a moment apart, all of him on them. No give in it.
function landStone(v) {
  const a = ['tile_5', 'tile_6', 'tile_3'][v - 1], b = ['tile_7', 'tile_2', 'tile_8'][v - 1], gap = [19, 26, 14][v - 1];
  return finish(K.mix([K.onPeak(heel(a, 150, 0.82, 120, 480, -8, 5), AT, 0), K.onPeak(heel(b, 130, 0.88, 100, 500, -8, 5), AT + gap, -3), K.onPeak(slabUnder(v, 0.66, 420), AT + 2, -5), [thud(v, 170, 0.8, 380), AT - 1, -11], K.onPeak(chip(v, 0.85), AT - 0.5, -2), K.onPeak(chip(v + 1, 0.95), AT + gap - 0.5, -5), [sand(v + 9, 170), AT + 22, -15]]), 8500, -46, 20, 45);
}

// What the room gives back to a step, WITHOUT the step: started with it, at the same moment. The vault (crypts, dungeons, a cellar, a cave): walls near by, 1.4 s to nothing. The nave (the cathedral, a great hall): the first answer
// comes late, 3.4 s to nothing. No low end: steps come twice a second and it must not pile up.
const dull = (x, lpHz, hpHz) => K.lp(K.hp(x, hpHz), lpHz);
const vault = (v) => finish(K.echo(dull(his(v === 1 ? 2 : 3), 5200, 230), { seed: 2340 + v, returns: [[9, -5, 3600], [16, -7, 3000], [23 + 2 * v, -8, 2600], [37, -11, 2200], [52 + 3 * v, -13, 1900]], tail: { startMs: 14, fallMs: 1400, db: -7, fromHz: 3000, toHz: 520, riseMs: 18 } }), 5000, -46, 200, 200);
const nave = (v) => finish(K.echo(dull(his(v === 1 ? 1 : 2), 4600, 230), { seed: 2350 + v, returns: [[43, -8, 2600], [71 + 4 * v, -10, 2200], [96, -12, 1900], [131 + 5 * v, -13, 1600]], tail: { startMs: 48, fallMs: 3400, db: -7, fromHz: 2600, toHz: 420, riseMs: 70 } }), 4200, -44, 500, 200);
// The church of All Souls, since 2026-12-29 (Robin's pick: "The crooked church."): black timber, high and askew. Wood gives back half as long as stone, warmer and without a hard edge: 1.7 s to nothing. With step_planks or with step_stone.
const church = (v) => finish(K.echo(dull(his(v === 1 ? 1 : 2), 3000, 200), { seed: 2360 + v, returns: [[24, -8, 2100], [41 + 3 * v, -10, 1800], [63, -12, 1500], [88 + 4 * v, -14, 1300]], tail: { startMs: 28, fallMs: 1700, db: -7, fromHz: 2000, toHz: 420, riseMs: 45 } }), 3200, -44, 350, 180);

const SOUNDS = {
  step_stone: { count: 4, make: stepStone }, outlaw_step_stone: { count: 4, make: outlawStone }, land_stone: { count: 3, make: landStone },
  step_stone_wet: { count: 4, make: stepWet }, outlaw_step_stone_wet: { count: 4, make: outlawWet },
  step_vault: { count: 2, make: vault }, step_nave: { count: 2, make: nave }, step_church: { count: 2, make: church },
};
module.exports = { SOUNDS };
if (require.main === module) P.run(SOUNDS, OUT);
