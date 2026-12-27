#!/usr/bin/env node
// Level 6, the papercut circus by night: its sounds, built offline (Hank, SD, 2026-12-27).
//     node sfx\wave-7-circus\build.js [name ...]
//
// Robin, 2026-12-27, in Wade, GD's chat: "Oh do the circus. I want it to have lots of those "papercut figures" style
// if you know what i mean. With moving parts and layers". Wade, GD made it a deserted circus on a flat at night,
// everything driven by clockwork: card beasts nodding, a shooting gallery running, a carousel, a big wheel, a paper
// theatre with a sea.
//
// What is heard (mine): nobody is here, so everything heard is paper, tin, a small bell, wood that creaks, cogs and
// canvas. Dry and small: stiff card has no ring, a tin target has a little, the bell is the only thing that sings.
// The guns stay the loudest thing by far. The barrel organ is a song and has its own source (music\circus\).
//
// Real recordings (Robin, 2026-12-27: "Download sounds you need"): from BigSoundBank, CC0, in sfx\ref\circus\: a
// wooden swing under a heavy and a light load (the big wheel, the carousel), a chain hoist, a clock, a pendulum's
// works and a ratchet (the clockwork), a large spring, tin cans falling, a counter bell, arrows into a straw target,
// paper torn, a flag in the wind (the tent). From the common library (Robin, 2026-11-01): a book closing and a page
// (book_close_c, book_page_b: his picks in the Survival game), a cast (fish_cast_a), a sail filling (sail_fill_a: his
// pick). Nothing here is made from nothing but the low grumble under the big wheel.
//
// Loops are stored at 16 or 24 kHz (_loops.js); the tent's bed has one side and the game plays it twice at once.
'use strict';
const fs = require('fs');
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-7-circus';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every one-shot's first sample
fs.mkdirSync(OUT, { recursive: true });

const load = (f) => K.load(REF + f);
const even = (x, db) => K.gain(x, db - K.toDb(K.rms(x)));                 // by its average level
// a loop of lenMs from lenMs + foldMs of sound: the tail folded under the head, so the end runs into the start
function fold(w, lenMs, foldMs) {
  const N = K.n(lenMs), f = K.n(foldMs), y = new Float32Array(N);
  for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i];
  return y;
}
// a loop of lenMs from a longer timeline: what runs over the end is laid on the start
function wrap(x, lenMs) {
  const N = K.n(lenMs), y = Float32Array.from(x.subarray(0, N));
  for (let i = N; i < x.length; i++) y[(i - N) % N] += x[i];
  return y;
}
// a strike from 2 ms before its own first sound: lenMs long at `rate`, falling away over fallMs
function hit(file, lenMs, rate, fallMs) {
  const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs);
  return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0);
}
// a strike whose recording starts soft (a hand, a cover): cut from leadMs before its loudest moment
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
// a whole recording, its quiet ends cut off, at `rate`
function whole(file, rate) { let x = K.trim(load(file), -45, 2, 30); if (rate && rate !== 1) x = K.rate(x, rate); return K.norm(x, 0); }
function finish(x, lpHz, tailDb) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 60), lpHz || 9000), tailDb || -50, PRE, 12), -1), 0, 8); }
function report(name, x) {
  const st = K.n(1000); let line = '';
  for (let i = 0; i + st <= x.length && line.length < 80; i += st) line += ' ' + K.toDb(K.rms(x.subarray(i, i + st))).toFixed(0);
  console.log(name.padEnd(16) + (x.length / 48000).toFixed(2).padStart(6) + ' s  peak ' + K.toDb(K.peakOf(x).peak).toFixed(1) + '  rms ' + K.toDb(K.rms(x)).toFixed(1) + '  loud ' + K.loud(x).toFixed(1) + '  by second:' + line);
}
// a line of N samples made of bumps: [[atMs, widthMs, height]...], each a raised cosine, laid round the loop
function bumps(lenMs, list, floor) {
  const N = K.n(lenMs), y = new Float32Array(N).fill(floor || 0);
  for (const [at, width, h] of list) { const w = K.n(width), o = K.n(at) - (w >> 1); for (let i = 0; i < w; i++) y[((o + i) % N + N) % N] += h * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / w)); }
  return y;
}
const times = (x, c) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * c[i % c.length]; return y; };
// a sound made to shiver: its level beaten hz times a second, dying over its length (a card quivering on its spring)
function shiver(x, hz, depth) { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * (1 - depth * (0.5 + 0.5 * Math.cos(2 * Math.PI * hz * i / K.SR))); return y; }

// The bell: a counter bell (an all-metal one, as on a hotel's desk). What rings on is its note at 988 Hz; it is
// played at the speed that puts that note on hz. The notes used are E, G, A and C: they belong to all three of the
// organ's tunes. Its strike is very sharp (7500 Hz), so the top is taken off.
const BELL = 988, E5 = 659.3, G5 = 784, A5 = 880, C6 = 1046.5, E6 = 1318.5, G6 = 1568, A6 = 1760;
const ding = (hz, lenMs, fallMs) => { const x = hit('circus/bsb_2531.ogg', lenMs, hz / BELL, fallMs); return K.norm(K.lp(K.lp(K.lp(x, 3.2 * hz), 3.2 * hz), 4.5 * hz), 0); };
// a strike inside a recording: found by its loudest moment within 80 ms of fromMs, and cut from 4 ms before it
const evp = (file, fromMs, lenMs, rate, fallMs) => { const w = K.cut(load(file), fromMs, 80), p = K.peakOf(w).ms; return ev(file, Math.max(0, fromMs + p - 4 * rate), lenMs, rate, fallMs); };
// one event of a recording: lenMs of the result from fromMs, at `rate`, falling away
const ev = (file, fromMs, lenMs, rate, fallMs) => K.norm(K.shape(K.fade(K.cut(K.rate(K.cut(load(file), fromMs, lenMs * rate + 20), rate), 0, lenMs), 1, 5), 0, lenMs * 0.3, fallMs || lenMs), 0);
// stiff card struck: a book closing (the library's), cut from its loudest moment and played quicker, so it is a
// small flat "pok" with no ring
const card = (v, lenMs, rate, fallMs) => K.lp(K.hp(fromPeak('library/book_close_c_' + v + '.wav', 6, lenMs, rate, fallMs), 220), 2800);

// ---- the clockwork --------------------------------------------------------------------------------------------------
// Cogs and a chain, for every machine of the circus: heard only near one. A real clock's tick, four a second, tick
// then tock, no two alike; a ratchet's click an eighth of a second, lowered, as a chain's links going over a wheel;
// once in two seconds a cam goes over (the works of a pendulum clock as it gets ready to strike); under all of it a
// real chain hoist, at less than half its speed, so the chain is heavy and slow.
const CLK = 6000;
function clockwork() {
  const r = K.rng(701), L = [];
  for (let k = 0; k < 24; k++) {
    const tock = k % 2, n = (k * 5 + (k >> 2)) % 9;
    L.push([K.hp(ev('circus/bsb_0007.ogg', 218 + n * 998, 90, tock ? 0.74 + 0.04 * r() : 0.92 + 0.05 * r(), 70), 400), 40 + k * 250 + (r() - 0.5) * 6, tock ? -4 - r() : -2 - 2 * r()]);
  }
  const clicks = [80, 1230, 1890, 2530, 3180, 3930, 4650, 5330];
  for (let k = 0; k < 48; k++) L.push([K.lp(ev('circus/bsb_0795.flac', clicks[(k * 3) % 8] - 15, 75, 0.36 + 0.06 * r(), 60), 5000), 100 + k * 125 + (r() - 0.5) * 14, -13 - 5 * r()]);
  for (let k = 0; k < 3; k++) L.push([K.lp(ev('circus/bsb_3357.ogg', 445, 170, [0.62, 0.7, 0.58][k], 130), 3200), 1100 + k * 2000, -7]);
  const events = wrap(K.mix(L, CLK + 600), CLK);
  const chain = fold(K.lp(K.hp(K.cut(K.rate(load('circus/bsb_1133.flac'), 0.42), 100, CLK + 1600), 250), 3200), CLK, 1500);
  return K.mix([[even(events, -24), 0, 0], [even(chain, -34), 0, 0]], CLK);
}

// ---- the carousel ---------------------------------------------------------------------------------------------------
// A carousel turning with nobody on it. The cranks that lift the horses are a real wooden swing with a light load,
// slowed: one creak up, one creak down, two seconds each, so a horse rises and falls in four. The platform is a
// squeaky wheelbarrow rolled on a path, slower, far under it; a pole's foot knocks each second, high then low; a
// joint in the track goes under the rollers twice in the loop; the drive's chain far down. No music in it: the organ
// is its own sound.
const CAR = 8000, CFOLD = 1200;
function carousel() {
  const ms = CAR + CFOLD, r = K.rng(721), L = [], SW = 5480 / CAR;                       // two whole swings (2.74 s each) in the loop
  const cranks = fold(K.lp(K.hp(K.cut(K.rate(load('circus/bsb_1094.flac'), SW), 0, ms), 180), 4200), CAR, CFOLD);
  const rec = K.norm(K.rate(K.cut(load('cart/bsb_2516.ogg'), 2900, ms * 0.7 + 50), 0.7), 0);
  const roll = K.mix([[even(K.lp(K.hp(rec, 280), 1600), -20), 0, 0], [even(K.peak(K.lp(K.hp(rec, 80), 300), 160, 4, 2), -24), 0, 0]], ms);
  for (let k = 0; k < 8; k++) L.push([K.lp(hit('rubberduck/wood_hit_0' + (k % 2 ? 7 : 5) + '.ogg', 120, k % 2 ? 0.8 : 0.95, 90), 1800), 120 + k * 1000 + (r() - 0.5) * 20, -5 - 2 * r()]);
  for (const t of [1650, 5650]) {
    L.push([K.lp(hit('kenney/impactWood_medium_00' + (t > 4000 ? 3 : 1) + '.ogg', 150, 0.8, 110), 1500), t, -1]);
    L.push([K.lp(hit('kenney/impactWood_medium_00' + (t > 4000 ? 0 : 4) + '.ogg', 130, 0.86, 100), 1500), t + 170, -4]);
  }
  const events = wrap(K.mix(L, CAR + 1200), CAR);
  const drive = fold(K.lp(K.hp(K.cut(K.rate(load('circus/bsb_1133.flac'), 0.4), 100, ms), 200), 1400), CAR, CFOLD);
  return K.mix([[even(cranks, -21), 0, 0], [fold(even(roll, -27), CAR, CFOLD), 0, 0], [even(events, -30), 0, 0], [even(drive, -38), 0, 0]], CAR);
}

// ---- the big wheel --------------------------------------------------------------------------------------------------
// A big wheel turning slowly with nobody in it: a real wooden swing under a heavy load at two thirds of its speed, so
// the timber is larger: six long creaks in the loop, one every two seconds, no two alike. A pawl falls into the
// ratchet twice, a gondola's chain moves once. Far under them the axle's grumble, made from noise.
const WHL = 12000, WFOLD = 1500;
function wheelCreak() {
  const SW = 8010 / WHL;                                                                   // three whole swings (2.67 s each)
  const timber = fold(K.lp(K.hp(K.cut(K.rate(load('circus/bsb_1093.flac'), SW), 0, WHL + WFOLD), 120), 3200), WHL, WFOLD);
  const L = [
    [K.lp(hit('rubberduck/wood_hit_07.ogg', 160, 0.7, 120), 1600), 3650, -2],
    [K.lp(ev('circus/bsb_3357.ogg', 445, 150, 0.5, 120), 2200), 3665, -9],
    [K.lp(part('rubberduck/keys_03.ogg', 40, 520, 0.6, 20, 300), 4200), 7500, -9],
    [K.lp(hit('rubberduck/wood_hit_05.ogg', 160, 0.7, 120), 1600), 9650, -3],
  ];
  const grumble = times(K.lp(K.hp(K.noise(WHL, 'brown', 741), 60), 190), bumps(WHL, [[1000, 2600, 0.6], [5000, 2600, 0.6], [9000, 2600, 0.6]], 0.35));
  return K.mix([[even(timber, -22), 0, 0], [even(K.mix(L, WHL), -36), 0, 0], [even(grumble, -40), 0, 0]], WHL);
}

// ---- the tent -------------------------------------------------------------------------------------------------------
// Inside the big tent at night: the canvas breathing. A real flag in the wind at six tenths of its speed, so the
// cloth is large and heavy: it bellies and flaps by itself, twice in the loop; between the two a sail fills (Robin's
// pick in the Survival game), slower still. Behind it the night wind through cloth (the library's real gusts, only
// their low part); a guy rope creaks once, a pole ticks once.
const TENT = 14000, TFOLD = 2500;
function canvas() {
  const flag = fold(K.lp(K.hp(K.cut(K.rate(load('circus/bsb_1632.flac'), 0.62), 0, TENT + TFOLD), 130), 3200), TENT, TFOLD);
  const wind = wrap(K.mix([3, 1, 4].map((v, k) => [K.norm(K.rate(load('library/gust_a_' + v + '.wav'), [0.72, 0.78, 0.7][k]), 0), k * TENT / 3, 0]), TENT + 8000), TENT);
  const air = times(K.lp(K.hp(wind, 110), 650), bumps(TENT, [[3200, 4400, 1], [7800, 3600, 0.7], [12800, 4000, 0.9]], 0.25));
  const L = [
    [whole('library/sail_fill_a_2.wav', 0.6), 6600, 0],
    [K.lp(whole('library/creak_b_3.wav', 0.66), 2400), 8600, -9],
    [K.lp(hit('rubberduck/wood_hit_05.ogg', 140, 0.75, 100), 1300), 10400, -11],
  ];
  const cloth = wrap(K.mix(L, TENT + 2500), TENT);
  return K.mix([[even(K.sat(even(flag, -22), 3), -25), 0, 0], [even(air, -33), 0, 0], [even(K.hp(cloth, 140), -33), 0, 0]], TENT);
}

// ---- the sounds -----------------------------------------------------------------------------------------------------
const SOUNDS = {
  // A ball through stiff card: the commonest sound of the level, dry, short and soft. A real arrow going into a straw
  // target (a small dull punch), the card's flat (a book closing, quicker), the hole tearing (real paper torn, a
  // tenth of a second of it). No ring: card has none.
  paper_hit: { count: 3, make: (v) => {
    const i = v - 1;
    const punch = K.hp(evp('circus/bsb_0548.ogg', [150, 1620, 820][i], 70, [1.1, 1.25, 1.0][i], 55), 180);
    const pok = card([1, 3, 4][i], 130, [1.25, 1.4, 1.15][i], 100);
    const tear = K.lp(K.hp(ev('circus/bsb_0018.ogg', [4640, 3720, 4700][i], 120, [1.05, 1.0, 1.15][i], 95), 1200), 7500);
    return finish(K.mix([[punch, 2, 0], [pok, 0, -4], [tear, 3, -8]], 220), 9000, -50);
  } },

  // A tin-and-card target knocked flat, with a small bell in it. A real tin struck, the card behind it, the bell (1 E,
  // 2 G, 3 A: three targets, three notes), and a sixth of a second later the target against its stop: the tin's own
  // second fall, lower, and the card's flat.
  target_down: { count: 3, make: (v) => {
    const i = v - 1;
    const tin = evp('circus/bsb_024' + [6, 7, 9][i] + '.ogg', 10, 130, [0.86, 0.94, 0.8][i], 100);
    const pok = card([2, 1, 3][i], 120, [1.1, 1.2, 1.05][i], 90);
    const bell = ding([E6, G6, A6][i], 520, 460);
    const stop = K.lp(evp('circus/bsb_0246.ogg', [460, 630, 460][i], 120, [0.8, 0.85, 0.72][i], 95), 4500);
    const flat = card([4, 2, 1][i], 120, [0.95, 1.0, 0.9][i], 90);
    const at = [165, 150, 180][i];
    return finish(K.mix([[tin, 2, -1], [pok, 0, -5], [bell, 12, -6], [stop, at, -6], [flat, at + 4, -6]], 700), 10000, -46);
  } },

  // All of them down: the gallery's own prize. The mechanism trips (a real ratchet), the clapper hammers the counter
  // bell five times on one note (A), then three notes go up (E, G, C) and the last one rings. Nobody's tune: a clapper
  // and a rising three. An octave under the targets' bells: the prize bell is the larger one.
  gallery_won: { count: 1, make: () => {
    const L = [];
    for (let k = 0; k < 6; k++) L.push([K.lp(ev('circus/bsb_0795.flac', [1230, 1890, 2530, 3180, 3930, 5330][k] - 15, 60, 0.45, 50), 5500), k * 42, -9]);
    for (let k = 0; k < 5; k++) L.push([ding(A5, 300, 220), 270 + k * 78, -7 + k * 0.6]);
    L.push([ding(E5, 460, 380), 730, -4], [ding(G5, 460, 380), 865, -3], [ding(C6, 1500, 1500), 1000, 0]);
    L.push([K.lp(ev('circus/bsb_0246.ogg', 462, 120, 0.72, 95), 4200), 2000, -16]);
    return finish(K.mix(L, 2600), 11000, -44);
  } },

  // A card man snapping up on a spring, about a third of a second. It should make the player look round, not jump:
  // so it is not a bang. A real large spring let go, quicker; the card through the air (a real cast); then the card
  // against its stop, which is the loudest moment, and it shivers there.
  card_up: { count: 2, make: (v) => {
    const i = v - 1;
    const tick = K.lp(ev('circus/bsb_0795.flac', [1215, 3915][i], 40, 0.5, 30), 5000);
    const twang = K.hp(ev('circus/bsb_0206.flac', [1322, 72][i], 260, [1.7, 1.9][i], 230), 260);
    const top = K.lp(K.hp(hit('rubberduck/metal_spring_0' + v + '.ogg', 170, [0.62, 0.7][i], 120), 900), 6000);
    const swish = K.hp(hit('library/fish_cast_a_' + [1, 3][i] + '.wav', 170, [1.7, 1.9][i], 140), 400);
    const stop = card([2, 4][i], 110, [1.5, 1.35][i], 80);
    const quiver = shiver(K.hp(hit('library/book_page_b_' + [3, 1][i] + '.wav', 130, 0.9, 120), 1500), 31, 0.85);
    const at = [182, 196][i];
    return finish(K.mix([[tick, 0, -10], [twang, 5, -7], [top, 5, -14], [swish, 12, -11], [stop, at, 0], [quiver, at + 6, -9]], 380), 9000, -44);
  } },

  clockwork: { count: 1, loop: true, make: clockwork },
  carousel: { count: 1, loop: true, make: carousel },
  wheel_creak: { count: 1, loop: true, make: wheelCreak },
  canvas: { count: 1, loop: true, make: canvas },
};

// ---- build ----------------------------------------------------------------------------------------------------------
const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) {
    const x = s.loop ? K.norm(s.make(v), -1) : s.make(v);
    K.save(`${OUT}/${name}_${v}.wav`, x);
    if (s.loop) report(name, x);
    else console.log((name + '_' + v).padEnd(20) + (x.length / 48000).toFixed(3) + ' s  peak ' + K.toDb(K.peakOf(x).peak).toFixed(1) + ' at ' + K.peakOf(x).ms.toFixed(0) + ' ms  loud ' + K.loud(x).toFixed(1));
  }
}
