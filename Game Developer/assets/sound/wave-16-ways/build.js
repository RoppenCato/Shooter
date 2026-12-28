#!/usr/bin/env node
// The ways that open in the four other longer levels. Built offline (Hank, SD, 2026-12-28; all "mine" until Robin has heard it).
//     node sfx\wave-16-ways\build.js [name ...]
//
// Robin, 2026-12-28, in Wade, GD's chat: "Make the other levels longer. THis was a great change." Amber Lake has a steam engine that he starts and a
// gate that it lifts; Silver Stair a drift that the slide takes along; the Canyon Queen a guest book; the Noon Train a cab with iron doors; and two gates are bolted
// on the inside. Each sound comes once in a level, so each is one file (the bolt has two).
//
// Real recordings, all CC0: an iron gate grinding (ways\bsb_0303, 0304), a trailer's handbrake (mine\bsb_1231), a barn's lock (wells\bsb_1539, 1540), a heavy chain
// (snow\bsb_0359), a chain hoist (circus\bsb_1133), a pressure cooker let go (ways\bsb_0805_let), a barn door (barn\bsb_0539), a book (library\, Robin's picks from
// his Survival game; kenney\), wood and metal (kenney\, rubberduck\). The engine's strokes are cut from its own loop (wave-5-lake, steam_engine).
'use strict';
const fs = require('fs');
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-16-ways', REF = 'sfx/ref/', PRE = 2;
fs.mkdirSync(OUT, { recursive: true });
const load = (f) => K.load(REF + f), even = (x, db) => K.gain(x, db - K.toDb(K.rms(x)));
const part = (file, fromMs, lenMs, rate, inMs, outMs) => K.norm(K.fade(K.cut(K.rate(K.cut(load(file), fromMs, lenMs * rate + 10), rate), 0, lenMs), inMs, outMs), 0);
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
const finish = (x, lpHz, tailDb, outMs, hpHz) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 60), lpHz || 10000), tailDb || -48, PRE, 10), -1), 0, outMs || 10);
const line = (x, pts) => { const y = new Float32Array(x.length); for (let i = 0, k = 0; i < x.length; i++) { const t = i / 48; while (k < pts.length - 2 && t > pts[k + 1][0]) k++; const [a, b] = [pts[k], pts[k + 1]], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); y[i] = x[i] * (a[1] + (b[1] - a[1]) * u); } return y; };
const thud = (i, len, r, lp) => K.lp(hit('kenney/impactSoft_heavy_00' + (i % 5) + '.ogg', len, r, len * 0.85), lp);
// what comes back from the walls round a yard: two soft answers and a short wash
const yard = (x, seed) => K.mix([[K.lp(x, 1700), 74, -13], [K.lp(x, 1300), 131, -17], [K.convolve(K.lp(x, 2000), K.shape(K.glide(K.noise(700, 'white', seed), 2400, 500, 'lp', 0.7), 5, 0, 480)), 30, -40]], x.length / 48 + 700);

// ---- the steam engine starts ----------------------------------------------------------------------------------------------
// Started in the same instant as lever_throw; at 0.33 s the valve opens. Steam lets go, the wheel groans and takes hold; five strokes, slow and hard, then lighter and closer,
// until they are as far apart and as loud as in the engine's own loop. IT ENDS AT 5.000 S EXACTLY, and there the loop begins from its start: the next stroke is the loop's
// first. Everything is mixed at the loop's own scale, so with the gain in work\sfx\wave-16-ways\engine.json both are one engine.
const HAND = 5000, BEAT = 4000 / 6, STROKES = [[760, 1, 0.7, 9], [1870, 0, 0.76, 8], [2810, 1, 0.84, 6], [3610, 2, 0.91, 4], [4320, 5, 1, 0.8]];   // ms, which of the loop's strokes, its speed, dB over the loop
function engineStart() {
  const loop = K.load('out/wave-5-lake/steam_engine_1.wav'), L = [];
  for (const [t, k, r, db] of STROKES) { const next = STROKES.find((s) => s[0] > t), room = (next ? next[0] : HAND) - t; L.push([K.fade(K.cut(K.rate(K.cut(loop, k * BEAT, BEAT), r), 0, room), 4, 30), t, db]); }
  // the weight of the first strokes: iron that has stood all night
  STROKES.slice(0, 3).forEach(([t], i) => L.push([K.lp(hit('rubberduck/metal_slam_01.ogg', 420, 0.5 + 0.06 * i, 320), 700), t + 6, -8 - 4 * i], [K.shape(K.sweep(330, 72, 42), 6, 60, 260), t, -9 - 4 * i]));
  // steam: the valve opens, it roars out of the cocks, and is shut off as the wheel takes hold
  const let_ = K.lp(K.hp(K.rate(load('ways/bsb_0805_let.flac'), 0.62), 380), 5200), roar = K.cut(let_, 480, 2700);
  L.push([line(K.norm(roar, 0), [[0, 0], [25, 1], [420, 0.8], [900, 0.34], [1700, 0.13], [2700, 0]]), 330, 1], [line(K.norm(K.lp(K.hp(K.noise(1500, 'pink', 1601), 160), 1100), 0), [[0, 0], [30, 1], [380, 0.6], [1500, 0]]), 330, -4]);
  for (const [t] of STROKES.slice(0, 4)) L.push([line(K.norm(K.cut(let_, 900 + t / 9, 420), 0), [[0, 0], [30, 1], [420, 0]]), t + 10, -9 - t / 420]);   // the cocks spit with every stroke, less and less
  // the wheel: a long dry groan as it comes off its rest, a shorter one half a turn on
  const B = 'mine/bsb_1231.ogg', groan = (from, len, rate) => K.lp(K.hp(part(B, from, len, rate, 90, len * 0.5), 90), 1900);
  L.push([groan(280, 820, 0.4), 620, -5], [groan(4290, 560, 0.46), 1820, -11], [K.lp(K.hp(hit('kenney/impactMetal_medium_002.ogg', 160, 0.6, 120), 200), 3000), 338, -5]);
  // the flywheel's hum comes up to what the loop has under its strokes
  const hum = K.lp(K.hp(K.noise(HAND, 'brown', 1602), 45), 120); L.push([line(even(hum, -36.5), [[0, 0], [700, 0], [4300, 1], [HAND, 1]]), 0, 0]);
  const x = K.cut(K.lp(K.mix(L, HAND), 7500), 0, HAND), p = K.toDb(K.peakOf(x).peak);
  fs.writeFileSync(OUT + '/engine.json', JSON.stringify({ over: +(p + 1).toFixed(3) }));   // how far the start's peak lies over the loop's own scale
  return K.fade(K.norm(x, -1), 0, 4);
}

// ---- the gate of the malt loft goes up on its chains ------------------------------------------------------------------------
// Heard from the yard, up under the roof of the brewhouse. The engine hauls it: five strokes, as far apart as the loop's, so it can begin with the loop. Iron grinds in its slots with
// each, the chain runs over its wheel; at 3.34 s it strikes home at the top, and the chain hangs and swings.
function gateChains() {
  const L = [], C = 'snow/bsb_0359.ogg', G = ['ways/bsb_0303.ogg', 'ways/bsb_0304.ogg'];
  const chain = K.lp(K.hp(K.rate(load('circus/bsb_1133.flac'), 0.34), 260), 3600), haul = (from, len) => K.norm(K.shape(K.cut(chain, from, len), 60, len * 0.35, len * 0.6), 0);
  for (let k = 0; k < 5; k++) { const t = 40 + k * BEAT;
    L.push([haul(2300 + 2900 * k, 520), t, -9 - (k % 2)], [K.lp(K.hp(part(G[0], 60 + 45 * k, 430, [0.5, 0.56, 0.53, 0.6, 0.57][k], 50, 260), 130), 2600), t + 20, [-4, -7, -5, -8, -6][k]],
      [K.lp(part(C, k % 2 ? 3330 : 2236, 330, [0.42, 0.5, 0.46, 0.54, 0.44][k], 1, 260), 4200), t + 8, -4 - (k % 2) * 2], [K.lp(hit('rubberduck/metal_hit_0' + [1, 3, 2, 1, 3][k] + '.ogg', 120, 0.6, 90), 2400), t + 5, -10]); }
  const top = 3340; L.push([K.lp(hit('rubberduck/metal_slam_01.ogg', 480, 0.62, 380), 1800), top, 1], [K.lp(hit('kenney/impactWood_heavy_002.ogg', 220, 0.55, 170), 1300), top + 1, -1], [K.lp(K.hp(hit('kenney/impactMetal_medium_004.ogg', 260, 0.5, 220), 200), 3400), top, -3], [K.lp(part(C, 2236, 420, 0.46, 1, 330), 3600), top + 110, -9], [K.lp(part(C, 3334, 300, 0.5, 1, 240), 3000), top + 420, -16]);
  const dry = K.mix(L, 4300); return finish(K.cut(K.mix([[K.lp(dry, 4200), 0, 0], [yard(dry, 1611), 0, 0]], 4700), 0, 4500), 4800, -40, 300, 90);
}

// ---- a bolt drawn, from the inside ----------------------------------------------------------------------------------------------
// A square bar of iron as long as his arm. It rattles as he takes hold, runs through its staples, iron on iron, and is stopped at 0.36 s.
function bolt(v) {
  const i = v - 1, HOME = 360, grind = K.lp(K.hp(part(['ways/bsb_0303.ogg', 'ways/bsb_0304.ogg'][0], [40, 210][i], 270, [0.92, 0.8][i], 25, 60), 260), 4600), run = K.lp(K.hp(part('wells/bsb_1540.ogg', 690, 280, [0.9, 0.84][i], 8, 50), 200), 5200);
  const clack = part('wells/bsb_1540.ogg', [1292, 1338][i], 180, [0.86, 0.78][i], 0.5, 130), tick = (n, r) => K.hp(hit('rubberduck/metal_hit_0' + n + '.ogg', 70, r, 50), 450);
  return finish(K.mix([[tick(3, 1.05), 0, -9], [tick(1, 0.9), [42, 55][i], -12], [run, 78, -3], [grind, 84, -7], [clack, HOME, 0], [K.lp(K.hp(hit('kenney/impactMetal_medium_00' + [2, 0][i] + '.ogg', 200, [0.74, 0.68][i], 150), 160), 4200), HOME, -4], [K.lp(hit('kenney/impactWood_heavy_00' + [4, 2][i] + '.ogg', 170, 0.7, 120), 1100), HOME + 1, -5], [tick(2, 0.85), HOME + [92, 110][i], -14]], 800), 8000, -46, 90, 80);
}

// ---- the cab's iron doors ----------------------------------------------------------------------------------------------------------
// Two leaves of boiler plate, in the wind of a train at full speed, so nearly all of it lies between 300 Hz and 4 kHz. The latch springs up, both leaves grind round on dry hinges, and strike
// the cab's sides at 1.45 and 1.79 s: the times of gate_open, for the picture's leaves take 1.8 s.
function cabDoors() {
  const latch = part('wells/bsb_1540.ogg', 1292, 200, 0.7, 0.5, 150), grind = (f, from, len, r) => K.lp(K.hp(part('ways/bsb_030' + f + '.ogg', from, len, r, 120, len * 0.45), 180), 4200), B = 'mine/bsb_1231.ogg';
  const clang = (r, n) => K.mix([[K.lp(hit('rubberduck/metal_slam_01.ogg', 620, r, 480), 3800), 0, 0], [K.lp(K.hp(hit('rubberduck/metal_sheet_0' + n + '.ogg', 520, r * 0.8, 400), 220), 4200), 1, -3], [K.peak(K.lp(K.hp(hit('kenney/impactMetal_medium_00' + (n - 1) + '.ogg', 420, r * 0.85, 360), 300), 4600), 720 * r, 5, 3), 0, -2]], 700);
  return finish(K.mix([[latch, 0, -7], [K.lp(hit('rubberduck/metal_hit_03.ogg', 110, 0.8, 80), 4200), 62, -12], [grind(3, 40, 880, 0.62), 170, -3], [grind(4, 300, 420, 0.42), 560, -9], [K.lp(K.hp(part(B, 280, 760, 0.52, 120, 380), 200), 3200), 640, -6], [grind(3, 120, 620, 0.74), 1010, -6], [clang(0.86, 2), 1450, -1], [clang(0.72, 5), 1790, 2]], 2700), 6500, -44, 220, 90);
}

// ---- a heavy book ------------------------------------------------------------------------------------------------------------------
// The guest book of a grand hotel, as big as a tray. The cover is lifted and laid over on the desk (0.36 s); two broad leaves go after it, and a hand smooths the second.
function book() {
  const leaf = (n, r) => K.lp(K.hp(K.rate(load('library/book_page_b_' + n + '.wav'), r), 220), 6500), flip = (f, from, len, r) => K.lp(K.hp(part('kenney/' + f + '.ogg', from, len, r, 20, len * 0.4), 180), 6000);
  const laid = K.mix([[K.norm(K.lp(K.rate(load('library/book_open_b_1.wav'), 0.62), 3800), 0), 0, 0], [K.lp(hit('kenney/bookPlace1.ogg', 240, 0.62, 170), 2200), 18, -3], [K.lp(hit('kenney/impactWood_medium_002.ogg', 130, 0.55, 90), 700), 22, -11]], 320);
  return finish(K.mix([[K.lp(hit('kenney/handleSmallLeather2.ogg', 280, 0.82, 240), 3600), 0, -13], [flip('bookFlip1', 240, 300, 0.7), 90, -13], [laid, 330, 0], [K.norm(leaf(1, 0.78), 0), 700, -2], [flip('bookFlip2', 0, 420, 0.8), 712, -6], [K.norm(leaf(3, 0.72), 0), 1230, -1], [flip('bookFlip1', 360, 420, 0.86), 1250, -5], [K.norm(K.shape(K.lp(K.hp(K.noise(330, 'pink', 1641), 1200), 4200), 90, 60, 170), 0), 1690, -19]], 2150), 8500, -46, 80, 70);
}

// ---- the drift goes ----------------------------------------------------------------------------------------------------------------
// Snow as high as a door is pushed off all at once. No roar (that is the slide's own): one deep soft blow, the mass going over itself for half a second, boards behind it that are let go of, lumps, powder.
function drift() {
  const r = K.rng(1651), L = [], N = 2300, snow = (n, len, rate) => K.norm(K.shape(K.cut(K.rate(load('library/step_snow_b_' + n + '.wav'), rate), 0, len), 6, len * 0.3, len * 0.6), 0);
  const push = K.lp(K.sat(K.norm(K.noise(900, 'brown', 1652), 0), 2), 210); L.push([line(K.norm(push, 0), [[0, 0], [45, 1], [230, 0.7], [900, 0]]), 0, -9], [thud(0, 520, 0.55, 1300), 12, -2], [thud(2, 460, 0.62, 1600), 95, -3], [thud(4, 420, 0.58, 1300), 230, -5]);
  const mass = K.wobble(K.glide(K.noise(1100, 'pink', 1653), 2600, 500, 'lp', 0.7, 900), 0.6, 17, 1654); L.push([line(K.norm(K.hp(mass, 260), 0), [[0, 0], [70, 1], [420, 0.7], [1100, 0]]), 10, -3]);
  for (let i = 0; i < 16; i++) { const t = 30 + 900 * Math.pow(r(), 1.3), g = -4 - 9 * t / 900; L.push([snow(1 + i % 4, 260, 0.5 + 0.25 * r()), t, g + 3 - 3 * r()], [K.hp(thud(i, 170, 0.7 + 0.5 * r(), 1900), 180), t + 8, g + 1 - 3 * r()]); }
  L.push([K.lp(K.hp(part('barn/bsb_0539.ogg', 13440, 420, 0.7, 60, 220), 180), 2200), 330, -11], [K.lp(hit('kenney/impactPlank_medium_001.ogg', 190, 0.6, 140), 1800), 610, -9]);
  [[1080, -9], [1290, -12], [1390, -16], [1700, -17]].forEach(([t, g], i) => L.push([K.hp(thud(i + 1, 150, 1 + 0.3 * r(), 1700), 120), t, g], [snow(1 + i, 220, 0.8), t, g + 1]));
  L.push([line(K.norm(K.wobble(K.lp(K.hp(K.noise(N, 'white', 1655), 1500), 5200), 0.5, 23, 1656), 0), [[0, 0], [260, 1], [900, 0.5], [N, 0]]), 0, -18]);
  return finish(K.mix(L, N), 6500, -46, 500, 45);
}

const SOUNDS = {
  engine_start: { count: 1, raw: true, make: engineStart },
  gate_chains: { count: 1, make: gateChains },
  bolt_draw: { count: 2, make: bolt },
  cab_doors: { count: 1, make: cabDoors },
  page_turn: { count: 1, make: book },
  drift_go: { count: 1, make: drift },
};
module.exports = { SOUNDS };
if (require.main === module) { const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
    for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
      console.log((name + '_' + v).padEnd(15) + (x.length / 48000).toFixed(3).padStart(6) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' rms ' + K.toDb(K.rms(x)).toFixed(1) + '  ' + K.envLine(x, x.length / 48 / 60).slice(0, 62)); } } }
