#!/usr/bin/env node
// Wave 1, the houses with rooms: a ladder's rung, a cell's door of iron bars (and locked), a hatch in a roof (Hank, SD, 2026-12-24;
// all "mine" until Robin has heard them). Asked by Wade, GD after Robin's order of houses with rooms, a jail "with
// prisoners behind bars" and ways in like "a hatch on the roof" (Robin, 2026-12-24, in Virgil, AD's chat).
//   node sfx\wave-1-houses\build.js [name ...]     writes work\sfx\wave-1-houses\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// Every one leads with a plain recording (Robin picks the plain recording nearly every time): rubberduck's wood and
// metal, Kenney's impacts, and the creak Robin picked in the Survival game for a chest's lid (the common library's
// `creak_b`). All CC0 (sfx\ref\README.md). Nothing is made from noise.
//
// What the picture does (Game Developer\src\view\world.js): a door or a lid swings towards open or shut and is nine
// tenths of the way after a third of a second. So what shuts lands its blow about 0.3 s after the press of E, and the
// hinge is heard before it. The blow's moment is in the set's json as peak_ms.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-houses';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample

const load = (f) => K.load(REF + f);
// a whole recording, its quiet ends cut off, played at `rate`
function whole(file, rate) {
  let x = K.trim(load(file), -45, 2, 30);
  if (rate && rate !== 1) x = K.rate(x, rate);
  return K.norm(x, 0);
}
// a recording from its own first sound, lenMs long at `rate`, falling away inside its length
function take(file, lenMs, rate, fallMs) {
  let x = K.head(load(file), lenMs * (rate || 1) + 6, 1, 30);
  if (rate && rate !== 1) x = K.rate(x, rate);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.45, fallMs || lenMs * 0.9), 0);
}
// a knock from just before its own loudest moment (preMs), lenMs long at `rate`
function knock(file, lenMs, rate, preMs, fallMs) {
  const raw = load(file), r = rate || 1;
  let x = K.cut(raw, Math.max(0, K.peakOf(raw).ms - (preMs === undefined ? 6 : preMs) * r), lenMs * r + 6);
  if (r !== 1) x = K.rate(x, r);
  return K.norm(K.shape(K.fade(K.cut(x, 0, lenMs), 1, 0), 0, lenMs * 0.35, fallMs || lenMs * 0.9), 0);
}
// a hinge: a piece of a creak or a squeak, fromMs for lenMs (of the result), played at `rate`, swelling in and out
function hinge(file, fromMs, lenMs, rate, hpHz) {
  let x = K.cut(K.trim(load(file), -45, 2, 30), fromMs, lenMs * rate + 6);
  if (rate !== 1) x = K.rate(x, rate);
  x = K.cut(x, 0, lenMs);
  if (hpHz) x = K.hp(x, hpHz);
  return K.norm(K.fade(x, Math.min(40, lenMs * 0.2), Math.min(90, lenMs * 0.35)), 0);
}
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 45), lpHz || 9000), -55, PRE, 12), -1), 0, 8); }

const SOUNDS = {
  // A hand and a boot on a ladder's rung (`rung`, every 0.32 m climbed: seven a second). A round bar of wood knocked
  // by a boot: shorter and higher than a step on boards, and the ladder giving a little under the weight. A ninth of
  // a second, so seven a second do not pile up; four different recordings, so it does not rattle.
  ladder_rung: { count: 4, make(v) {
    const f = ['wood_misc_06', 'wood_hit_07', 'wood_misc_08', 'wood_hammer_01'][v - 1], rate = [1.04, 1.08, 0.96, 1.12][v - 1];
    const boot = knock('rubberduck/' + f + '.ogg', 115, rate, 6, 95);
    const give = K.lp(take('kenney/footstep_wood_00' + [0, 2, 1, 4][v - 1] + '.ogg', 100, 1.25), 420);
    return finish(K.mix([[boot, PRE, 0], [give, PRE + 3, -11]]), 7000);
  } },

  // A cell's door of iron bars swung open (`door`, kind 'bars', open): the latch lifted (the recorded iron leads), the
  // bars ringing a little as the door starts, the dry squeal of iron hinges while it swings, and it comes to rest.
  cell_open: { count: 2, make(v) {
    const latch = whole('rubberduck/metal_open_01.ogg', [0.8, 0.74][v - 1]);
    const at = K.peakOf(latch).ms;
    const ring = K.shape(K.rate(K.head(load('kenney/impactMetal_medium_00' + [3, 0][v - 1] + '.ogg'), 260, 1, 30), [0.55, 0.5][v - 1]), 0, 120, 420);
    const squeal = hinge('rubberduck/wood_squeak_0' + [1, 2][v - 1] + '.ogg', [40, 20][v - 1], [430, 400][v - 1], [0.66, 0.6][v - 1], 500);
    const rest = K.lp(knock('rubberduck/metal_hit_01.ogg', 120, [0.7, 0.66][v - 1], 4), 3500);
    return finish(K.mix([[latch, PRE, 0], K.onPeak(K.norm(ring, 0), PRE + at + 6, -10), [squeal, PRE + at + 50, -6], K.onPeak(rest, PRE + at + [440, 420][v - 1], -13)]), 8500);
  } },

  // The cell's door shut (`door`, kind 'bars', not open): the hinges squeal for the third of a second it swings, then
  // iron on iron: the clang is the loudest moment, the door's weight under it, the bars ringing on after it, the latch
  // dropping a tenth of a second later.
  cell_close: { count: 2, make(v) {
    const CLANG = PRE + [340, 328][v - 1];            // 0.30 s into the file once its quiet head is cut
    const squeal = hinge('rubberduck/wood_squeak_0' + [2, 1][v - 1] + '.ogg', [30, 90][v - 1], 270, [0.72, 0.78][v - 1], 500);
    const shut = whole('rubberduck/metal_close_01.ogg', [0.82, 0.76][v - 1]);
    const weight = K.lp(whole('rubberduck/metal_slam_01.ogg', [0.9, 0.84][v - 1]), 1400);
    const clang = K.shape(K.rate(K.head(load('kenney/impactMetal_medium_00' + [0, 3][v - 1] + '.ogg'), 320, 1, 30), [0.5, 0.46][v - 1]), 0, 150, 520);
    const bars = K.shape(K.rate(K.head(load('rubberduck/metal_hit_03.ogg'), 420, 1, 30), [0.62, 0.58][v - 1]), 0, 220, 900);
    const latch = K.hp(knock('rubberduck/lock_open_01.ogg', 60, [0.9, 0.84][v - 1], 3), 600);
    const settle = K.lp(knock('rubberduck/metal_hit_01.ogg', 110, [0.8, 0.74][v - 1], 4), 4000);
    return finish(K.mix([[squeal, PRE + 10, -9], K.onPeak(shut, CLANG, 0), K.onPeak(weight, CLANG + 2, -5), K.onPeak(K.norm(clang, 0), CLANG + 1, -4),
      K.onPeak(K.norm(bars, 0), CLANG + 3, -6), K.onPeak(latch, CLANG + [105, 120][v - 1], -8), K.onPeak(settle, CLANG + [190, 215][v - 1], -14)]), 8500);
  } },

  // A locked cell tried (`locked`, kind 'bars'): the door jerked twice against its lock. Iron against its iron frame,
  // the lock rattling, the bars ringing a little after. It does not give. The wooden door's two knocks, made of iron.
  cell_locked: { count: 2, make(v) {
    const jerk = (f, r) => take('kenney/impactMetal_medium_00' + f + '.ogg', 150, r, 170);
    const rattle = K.norm(K.shape(K.hp(K.head(load('rubberduck/metal_spring_02.ogg'), 220, 1, 20), 700), 0, 70, 160), 0);
    const bars = K.norm(K.shape(K.rate(K.head(load('rubberduck/metal_hit_03.ogg'), 330, 1, 30), [0.66, 0.6][v - 1]), 0, 110, 420), 0);
    const weight = K.lp(take('rubberduck/metal_slam_01.ogg', 140, [0.95, 0.9][v - 1]), 900);
    const second = PRE + [128, 142][v - 1];
    return finish(K.mix([[jerk([1, 4][v - 1], [0.72, 0.68][v - 1]), PRE, -2], [jerk([2, 1][v - 1], [0.78, 0.74][v - 1]), second, -3], [weight, PRE + 1, -10],
      [rattle, PRE + 8, -5], [K.gain(rattle, -3), second + 8, -5], [bars, PRE + 4, -7]]), 8500);
  } },

  // A hatch in a roof lifted (`door`, kind 'hatch', open): the lid coming unstuck from its frame, its iron ring in the
  // hand, the creak of the lid going up (Robin's pick from the common library: `creak_b`, a hull's creak that he also
  // took for a chest's lid), and the lid laid back on the roof.
  hatch_open: { count: 2, make(v) {
    const unstick = knock('rubberduck/wood_' + ['hammer_02', 'hit_04'][v - 1] + '.ogg', 110, [0.9, 0.95][v - 1], 5);
    const ringlet = K.hp(knock('rubberduck/metal_hit_01.ogg', 50, 1.35, 3), 1600);
    const creak = hinge('library/creak_b_' + [3, 4][v - 1] + '.wav', 0, [420, 380][v - 1], [0.95, 0.9][v - 1]);
    const laid = K.lp(knock('rubberduck/wood_close_0' + [2, 1][v - 1] + '.ogg', 150, 0.8, 4), 1500);
    const low = K.lp(take('kenney/impactWood_medium_00' + [2, 4][v - 1] + '.ogg', 130, 0.85), 600);
    return finish(K.mix([[unstick, PRE, -3], [ringlet, PRE + 14, -15], [creak, PRE + 50, -2], K.onPeak(laid, PRE + [470, 450][v - 1], -7), K.onPeak(low, PRE + [472, 452][v - 1], -12)]), 8000);
  } },

  // The hatch dropped back (`door`, kind 'hatch', not open): a short creak as the lid comes over, then the lid flat on
  // its frame, the hollow of the room under it, and one small bounce.
  hatch_close: { count: 2, make(v) {
    const SLAM = PRE + [325, 348][v - 1];             // 0.30 s into the file once its quiet head is cut
    const creak = hinge('library/creak_b_' + [4, 3][v - 1] + '.wav', [150, 60][v - 1], 250, [1.05, 1.1][v - 1]);
    const slam = whole('rubberduck/wood_slam_0' + [1, 2][v - 1] + '.ogg', [0.88, 0.92][v - 1]);
    const hollow = take('kenney/impactWood_heavy_00' + [3, 0][v - 1] + '.ogg', 220, 0.95, 200);
    const bounce = knock('rubberduck/wood_hit_08.ogg', 110, [1.12, 1.2][v - 1], 5);
    return finish(K.mix([[creak, PRE + 10, -8], K.onPeak(slam, SLAM, 0), K.onPeak(hollow, SLAM + 2, [-12, -4][v - 1]), K.onPeak(bounce, SLAM + [100, 112][v - 1], -11)]), 8000);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 60)); }
}
