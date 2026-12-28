#!/usr/bin/env node
// What takes a ball and what falls (Hank, SD, 2026-12-27; all "mine" until Robin has heard it).
// Asked by Wade, GD the same day, after Virgil, AD's art went in: things now take more balls and show them, lamps go
// out when shot, and a carried thing is put down. Five small sounds for every level, so they go into the first load:
// under 0.15 MB in all.     node sfx\wave-6-things\build.js [name ...]   writes work\sfx\wave-6-things\<name>_<n>.wav
//
// The names follow the game's own: `worn` is its event for a thing that took a ball and stands (worn_wood,
// worn_cloth), as smash_<kind> is for a thing that breaks (smash_lamp) and thud_<what> for a thing that lands
// (thud_metal, thud_case).
//
// Every one is plain recordings, layered (all CC0, sfx\ref\README.md): Kenney's impacts, cloth, leather and a book
// set down; rubberduck's wood, metal and keys; BigSoundBank's thin glass (three Christmas balls breaking: the nearest
// thing to a lamp's chimney) and a drinking glass's pieces. Only two small puffs are noise: the dust out of a sofa
// and the flame going out.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-6-things';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample

const load = (f) => K.load(REF + f);
// a strike from a recording: from 2 ms before its onset, lenMs of the result at `rate`, dying over fallMs
function hit(file, lenMs, rate, fallMs) {
  const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs);
  return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0);
}
// a strike whose recording starts soft (a hand, a slide): cut from leadMs before its loudest moment
function fromPeak(file, leadMs, lenMs, rate, fallMs) {
  const src = load(file), r = rate || 1, x = K.cut(K.rate(K.cut(src, Math.max(0, K.peakOf(src).ms - leadMs * r), lenMs * r + 30), r), 0, lenMs);
  return K.norm(K.shape(K.fade(x, leadMs * 0.7, 4), 0, lenMs * 0.3, fallMs || lenMs), 0);
}
// a stretch of a recording as it is: fromMs for lenMs (of the result) at `rate`, fading in and out
function part(file, fromMs, lenMs, rate, inMs, outMs) {
  let x = K.cut(load(file), fromMs, lenMs * rate + 6);
  if (rate !== 1) x = K.rate(x, rate);
  return K.norm(K.fade(K.cut(x, 0, lenMs), inMs, outMs), 0);
}
function finish(x, lpHz, tailDb) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 50), lpHz || 9000), tailDb || -50, PRE, 12), -1), 0, 8); }

const SOUNDS = {
  // A ball into wood that stands and does not break: a crate, a barrel, a table, a wardrobe, a desk, the piano's
  // case. Not the ball into a plank wall (bullet_wood: a crack and splinters): here a box of wood takes it. The ball
  // tears in (a real crack, short, and a small hard tick), the knock, the hollow of the thing answering (a heavy blow on wood, lowered, with
  // the box's own note lifted), then it jumps and sits back on its feet, and a chip lands.
  worn_wood: { count: 3, make(v) {
    const crack = K.lp(K.hp(hit('rubberduck/wood_cracking_0' + [4, 2, 4][v - 1] + '.ogg', 70, [1.0, 1.1, 0.9][v - 1], 50), 700), 5500);
    const knock = hit('rubberduck/wood_hit_0' + [5, 7, 3][v - 1] + '.ogg', 120, [0.86, 0.7, 0.6][v - 1], 100);
    const body = K.peak(K.lp(K.hp(hit('kenney/impactWood_heavy_00' + [1, 4, 2][v - 1] + '.ogg', 200, [1.9, 1.7, 2.1][v - 1], 160), 150), 1800), [360, 310, 420][v - 1], 7, 3);
    const tick = hit('rubberduck/wood_hit_0' + [3, 3, 6][v - 1] + '.ogg', 45, [1.1, 0.92, 0.8][v - 1], 30);                 // the front a small speaker has
    const feet = K.lp(hit('kenney/impactWood_medium_00' + [0, 2, 4][v - 1] + '.ogg', 90, 0.8, 70), 1500);
    const chip = K.hp(hit('kenney/impactPlank_medium_00' + [3, 0, 2][v - 1] + '.ogg', 50, 1.5, 35), 1800);
    return finish(K.mix([[crack, PRE, [-3, -2, -8][v - 1]], [tick, PRE, [-5, -1, -12][v - 1]], [knock, PRE, 0], [body, PRE + 2, -4], [feet, PRE + 74 + 8 * v, -14], [chip, PRE + 150 + 20 * v, -20]]), 8000);
  } },

  // A ball into a sofa, an easy chair, a bag, a sack, a bedroll: stuffing under cloth. Lower and heavier than the
  // ball into hung cloth (bullet_cloth). The stuffing takes it (a soft heavy blow, its top off), the cover is struck
  // (a step on carpet) and tears (cloth, quick), the frame under it knocks far down, and a puff of dust and
  // horsehair comes out.
  worn_cloth: { count: 3, make(v) {
    const thump = K.lp(K.hp(hit('kenney/impactSoft_heavy_00' + [2, 4, 1][v - 1] + '.ogg', 200, [0.9, 0.84, 0.96][v - 1], 170), 130), 900);
    const pat = K.lp(K.hp(hit('kenney/footstep_carpet_00' + [1, 3, 0][v - 1] + '.ogg', 110, 0.9, 90), 200), 2600);
    const rip = K.hp(hit('kenney/cloth' + [2, 1, 3][v - 1] + '.ogg', 90, [1.5, 1.4, 1.6][v - 1], 70), 1500);
    const frame = K.lp(hit('kenney/impactWood_medium_00' + [1, 3, 2][v - 1] + '.ogg', 90, 0.6, 70), 500);
    const puff = K.norm(K.shape(K.lp(K.hp(K.noise(130, 'white', 800 + v), 1500), 4200), 6, 20, 100), 0);
    return finish(K.mix([[thump, PRE, -4], [pat, PRE, 0], [rip, PRE + 3, -5], [frame, PRE + 4, -16], [puff, PRE + 8, -11]]), 7000);
  } },

  // A spittoon falling over, or landing after a throw; it does as well for a bucket, a pan, a copper pot. A real
  // thing of metal falling and coming to rest (rubberduck's two recordings: 1 the short one whole, 2 the long one's
  // last heavy turns, 3 its first tumble), a little slower so it is brass and not tin, with a bowl's two notes
  // lifted and the floor under it.
  thud_metal: { count: 3, make(v) {
    const rate = [0.5, 0.55, 0.6][v - 1];
    const fall = v === 1 ? part('rubberduck/metal_falling_02.ogg', 190, 820, rate, 1, 420)
      : v === 2 ? part('rubberduck/metal_falling_01.ogg', 585, 900, rate, 2, 460)
        : part('rubberduck/metal_falling_01.ogg', 340, 760, rate, 1, 380);
    const bowl = K.peak(K.peak(fall, [560, 610, 530][v - 1], 5, 6), [1350, 1480, 1260][v - 1], 4, 7);
    const floor = K.lp(hit('kenney/impactWood_medium_00' + [3, 1, 4][v - 1] + '.ogg', 130, 0.7, 110), 420);
    const clang = K.lp(hit('rubberduck/metal_sheet_0' + [3, 6, 1][v - 1] + '.ogg', 420, [0.55, 0.6, 0.5][v - 1], 360), 3200);
    return finish(K.mix([[K.lp(bowl, 5500), PRE, 0], [clang, PRE, -5], [floor, PRE + 2, -9]]), 7000, -44);
  } },

  // A suitcase landing: leather over board, packed. The flat side meets the floor (a real book set down, lowered: a
  // flat thing of board and paper), the weight packed in it (a soft heavy blow, low), the board under the leather,
  // the leather giving, the two catches and the handle's rings, and one small second touch as it settles.
  thud_case: { count: 3, make(v) {
    const flat = K.lp(K.hp(fromPeak('kenney/bookPlace' + v + '.ogg', 9, 190, [0.82, 0.78, 0.86][v - 1], 160), 140), 3000);
    const weight = K.lp(K.hp(hit('kenney/impactSoft_heavy_00' + [3, 0, 2][v - 1] + '.ogg', 240, 0.8, 200), 90), 420);
    const board = K.lp(hit('kenney/impactWood_medium_00' + [4, 1, 3][v - 1] + '.ogg', 120, 0.7, 100), 1200);
    const leather = K.hp(hit('kenney/handleSmallLeather' + (v === 2 ? '2' : '') + '.ogg', 220, 0.9, 200), 500);
    const latch = K.hp(hit('rubberduck/keys_0' + [3, 5, 2][v - 1] + '.ogg', 90, 1.1, 70), 2500);
    const again = K.lp(fromPeak('kenney/bookPlace' + (1 + v % 3) + '.ogg', 6, 110, 0.7, 90), 1800);
    return finish(K.mix([[flat, PRE, 0], [weight, PRE, -10], [board, PRE + 3, -4], [latch, PRE + 22, -13], [leather, PRE + 30, -10], [again, PRE + 138 + 14 * v, -12]]), 7500);
  } },

  // A lamp going out when shot: an oil lamp's thin chimney bursts (BigSoundBank's thin glass: a Christmas ball
  // breaking, three of them), the brass burner is struck and rings small, the flame goes out with one soft puff, and
  // the pieces come down (a drinking glass's pieces, far down). Thinner and higher than the drinking glass
  // (smash_glass), with brass in it.
  smash_lamp: { count: 3, make(v) {
    const glass = hit('glass/bsb_112' + v + (v === 1 ? '.ogg' : '.flac'), 560, [1.22, 1.12, 1.26][v - 1], 430);
    const ting = K.hp(hit('rubberduck/metal_hit_0' + [5, 2, 3][v - 1] + '.ogg', 200, 1.25, 180), 1200);
    const out = K.norm(K.shape(K.bp(K.noise(170, 'pink', 810 + v), 420, 0.8), 25, 30, 110), 0);
    const pieces = K.hp(part('glass/bsb_0148.wav', 800 + 150 * v, 420, 1.2, 10, 300), 1500);
    return finish(K.mix([[glass, PRE, 0], [ting, PRE + 2, -8], [out, PRE + 10, -17], [pieces, PRE + 150, -9]]), 10000, -46);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) {
    const x = s.make(v);
    K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log((name + '_' + v).padEnd(20) + (x.length / 48000).toFixed(3) + ' s  peak ' + K.toDb(K.peakOf(x).peak).toFixed(1) + ' at ' + K.peakOf(x).ms.toFixed(0) + ' ms  loud ' + K.loud(x).toFixed(1));
  }
}
