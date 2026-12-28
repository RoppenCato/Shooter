#!/usr/bin/env node
// Wave 1, the town's small things that answer the player: a clay pot breaking, a pumpkin bursting, washing snapping
// on its line, the water jar, a can going over, a bush shaken, the windmill's creak (Hank, SD, 2026-12-24; all "mine" until Robin has heard them). Robin, 2026-12-24, in Virgil, AD's
// chat: "Work on updating the surroundjng graphics that add to immersion. Like decorations, plants, pots. Things that
// would exist during that era." and 2026-12-23: "I want the enviroment to feel interactable." Virgil, AD's things
// tell view.onSmall(what, [x, y, z], strength, by): 'pot', 'pumpkin', 'flap', 'hens', 'tin', 'jar', 'bush', 'mill'
// (Art Director\out\land\NOTES.md).
//   node sfx\wave-1-land\build.js [name ...]     writes work\sfx\wave-1-land\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// The library first. The washing is the Survival game's sail flapping, a flag in the wind, which Robin picked there
// (2026-10-23); the pot starts from its stone breaking, which he picked too. That game found no free recording of a
// clay pot; the stones are the nearest, with a glass's break played at half speed under them for the hollow of
// fired clay. A pot is mostly broken by the player's own ball, so its pieces and its earth fall for half a second
// after the gun (docs\sfx-notes.md, "Under the player's own shot"). The hens are not made: they need a recording of
// hens. The bush is a first try made without leaves (cloth, a path's grit, twigs of wood): a stand-in until there
// is a recording of dry leaves. Plain recordings, all CC0 (sfx\ref\README.md); nothing is made from noise.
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
// a recording from just before its own loudest moment: lenMs of the result at `rate`, fading out
function fromPeak(file, preMs, lenMs, rate, outMs) {
  const raw = load(file);
  return K.norm(K.fade(K.cut(K.rate(K.cut(raw, Math.max(0, K.peakOf(raw).ms - preMs), lenMs * rate + 10), rate), 0, lenMs), 1, outMs), 0);
}
// a twig: the first of a wood crack, its top only
const twig = (n) => K.norm(K.shape(K.hp(K.head(load('rubberduck/wood_cracking_0' + n + '.ogg'), 60, 1, 10), 2000), 0, 10, 40), 0);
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

  // The water jar breaks (`jar`; one in the town, by the adobe house's door; strength 1.2). The pot's knock and
  // shards without the earth, and its water: the library's puddle splash (the Survival game's, "play"), then the
  // rest running out.
  smash_jar: { count: 2, make(v) {
    const hit = knock('stone/stone_' + [3, 1][v - 1] + '.flac', 90, [0.82, 0.88][v - 1], 3);
    const shards = piece('library/stone_break_a_' + [3, 1][v - 1] + '.wav', 0, [600, 560][v - 1], [0.9, 0.94][v - 1], 1, 170);
    const clay = K.lp(piece('glass/bsb_112' + [2, 3][v - 1] + '.flac', 0, 360, [0.5, 0.54][v - 1], 1, 220), 4500);
    const water = piece('library/splash_a_' + [1, 3][v - 1] + '.wav', 0, [460, 520][v - 1], 0.9, 5, 200);
    const run = K.hp(piece('library/splash_a_4.wav', 0, 380, [0.8, 0.85][v - 1], 30, 200), 500);
    return finish(K.mix([[hit, PRE, -2], [shards, PRE, 0], [clay, PRE + 3, -3], [water, PRE + 35, -3], [run, PRE + [330, 360][v - 1], -10]]), 9000);
  } },

  // A can of flowers goes over (`tin`; none stands in the town yet; the game looks for tin_over). Thin metal
  // falling and coming to rest, played at two thirds of its speed (the recording is a small thin piece; a can of
  // earth is bigger and duller), and a little earth out of it.
  tin_over: { count: 2, make(v) {
    const can = fromPeak('rubberduck/metal_falling_01.ogg', 20, [680, 620][v - 1], [0.66, 0.74][v - 1], 260);   // the other recording of metal falling is a thin tinkle, nine tenths of it over 4 kHz: not a can
    const earth = K.lp(K.hp(piece('cart/bsb_1317.ogg', [7300, 8100][v - 1], 300, 1, 40, 200), 400), 3500);
    return finish(K.mix([[can, PRE, 0], [earth, PRE + 80, -12]]), 7000);
  } },

  // A bush shaken (`bush`; a ball through it, or the player going through; strength 0 to 1; a run through a
  // thicket gives a row of them, never two closer than 0.22 s). Real since 2026-12-27 (Robin: "Download sounds you need"):
  // a foot through dry leaves (BigSoundBank 2889), a little slower, for the leaves; a cloth's sweep under it for the
  // branches, two twigs.
  bush_shake: { count: 4, make(v) {
    const leaves = K.lp(piece('leaves/bsb_2889.flac', [230, 1370, 9540, 10770][v - 1], [420, 380, 460, 400][v - 1], 0.72, 30, 200), 7500);
    const sweep = K.hp(piece('kenney/cloth' + [2, 4, 2, 4][v - 1] + '.ogg', 0, [330, 300, 360, 320][v - 1], [1.15, 1.25, 1.05, 1.35][v - 1], 40, 180), 500);
    return finish(K.mix([[leaves, PRE, 0], [sweep, PRE + 10, -6], [twig([1, 2, 4, 3][v - 1]), PRE + [90, 140, 70, 120][v - 1], -13], [twig([4, 3, 1, 2][v - 1]), PRE + [210, 240, 190, 260][v - 1], -17]]), 9000);
  } },

  // The hens scatter (`hens`): a real frightened hen (BigSoundBank 1040; the second a henhouse, 0282), a bird's wings
  // beating away (2892 to 2894), and the clucking after (0453).
  hens_scatter: { count: 3, make(v) {
    const cry = [['animals/bsb_1040.ogg', 2680, 460], ['animals/bsb_0282.flac', 130, 760], ['animals/bsb_1040.ogg', 5390, 480]][v - 1];
    const wings = piece('animals/bsb_289' + [4, 2, 3][v - 1] + '.ogg', [170, 170, 380][v - 1], [820, 780, 640][v - 1], 1, 8, 220);
    const cluck = piece('animals/bsb_0453.ogg', [60, 890, 1970][v - 1], [480, 420, 400][v - 1], 1, 5, 60);
    return finish(K.mix([[piece(cry[0], cry[1], cry[2], 1, 12, 160), PRE, 0], [wings, PRE + 60, -5], [cluck, PRE + [760, 900, 780][v - 1], -11]]), 9000);
  } },

  // The windmill's wheel comes round (`mill`; once each turn of 3 to 6 s, only within 25 m; strength 0.2 to 1 by
  // the wind; the wheel is 7.75 m up). A long groan of wood and iron: the library's hull creaking (Robin's pick in
  // the Survival game) played slower, an iron hinge's squeal low under it, and the pump rod's clunk at the end.
  mill_creak: { count: 3, make(v) {
    const groan = piece('library/creak_b_' + [1, 2, 1][v - 1] + '.wav', [150, 0, 0][v - 1], [900, 880, 940][v - 1], [0.8, 0.72, 0.7][v - 1], 60, 250);
    const iron = K.lp(K.hp(piece('rubberduck/metal_open_01.ogg', 0, 600, [0.6, 0.55, 0.65][v - 1], 80, 250), 500), 5000);
    const rod = knock('kenney/impactMetal_medium_00' + [0, 3, 0][v - 1] + '.ogg', 220, [0.5, 0.55, 0.46][v - 1], 4);
    return finish(K.mix([[groan, PRE, 0], [iron, PRE + 120, -11], [rod, PRE + [760, 740, 800][v - 1], -8]]), 6000);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 60)); }
}
