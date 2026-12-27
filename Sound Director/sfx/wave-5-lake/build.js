#!/usr/bin/env node
// Level 5, the village by the lake (Brandt's Brewery on Amber Lake; the names are Wade, GD's): its sounds, built
// offline (Hank, SD, 2026-12-27).     node sfx\wave-5-lake\build.js [name ...]
//
// Robin, 2026-12-27: "cozy big village by a big lake. Connected over some small island in the lake, with bridges;
// some type of working facility going on (theme of the place)". Wade, GD made the works a brewery, at first light in
// early autumn, mist on the water. A man wades in the shallows and swims in the deep.
//
// What is heard: a still lake (water on stones and piles, far birds), the water a man moves (wading, swimming, a
// jump in, a ball striking it), and a brewery at work (the water wheel, the steam engine's slow beat, a copper on
// the boil, steam let off). Cozy: nothing here is sharp but a ball in the water.
//
// The common library first (Robin, 2026-11-01). It has real water, all from BigSoundBank (Joseph Sardin, CC0): an
// oar's slow stroke (oar_a, "Rowing slowly"), small splashes through a puddle (splash_a), a small stone into a pond
// (fish_plop_a), pond splashes (fish_splash_a), rain on a puddle (rain_water_a); and the Survival game's own: a wave
// on a shore (wave_v, Robin's pick there), a crew's oars (oars_v), heavy rain (rain_heavy_v), a fire's crackle
// (fire_burn_man_a), a step in wet sand (step_wetsand_v), a log's thud (logthud_v, his pick), a hull's creak
// (creak_b, his pick). Made, with no recording: the far birds (but the crow), the steam engine, the copper's
// bubbles, the steam let off. Those are the ones to doubt.
//
// As the hotel's: a bed has one side and the game plays it twice at once; loops are stored at 16 or 24 kHz
// (_loops.js encodes them).
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-5-lake';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every one-shot's first sample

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
// a filter run twice round a loop, the second round kept: the loop's start then carries on from its end
function round(x, fx) { const two = new Float32Array(x.length * 2); two.set(x); two.set(x, x.length); return Float32Array.from(fx(two).subarray(x.length)); }
// a recording from its own first sound, lenMs long at `rate`, falling away inside its length
function take(file, lenMs, rate, dbUnder) {
  let x = K.head(load(file), lenMs * (rate || 1) + 6, 0.5, dbUnder || 26);
  if (rate && rate !== 1) x = K.rate(x, rate);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.45, lenMs * 1.3), 0);
}
// a piece of a recording (its quiet ends cut off first): fromMs for lenMs (of the result) at `rate`, fading in and out
function piece(file, fromMs, lenMs, rate, inMs, outMs) {
  let x = K.cut(K.trim(load(file), -45, 2, 30), fromMs, lenMs * rate + 6);
  if (rate !== 1) x = K.rate(x, rate);
  return K.norm(K.fade(K.cut(x, 0, lenMs), inMs === undefined ? 25 : inMs, outMs === undefined ? lenMs * 0.35 : outMs), 0);
}
// a whole recording, its quiet ends cut off, at `rate`
function whole(file, rate) { let x = K.trim(load(file), -45, 2, 30); if (rate && rate !== 1) x = K.rate(x, rate); return K.norm(x, 0); }
function finish(x, lpHz, tailDb) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 50), lpHz || 8000), tailDb || -55, PRE, 12), -1), 0, 8); }
function report(name, x) {
  const st = K.n(1000); let line = '';
  for (let i = 0; i + st <= x.length && line.length < 80; i += st) line += ' ' + K.toDb(K.rms(x.subarray(i, i + st))).toFixed(0);
  console.log(name.padEnd(16) + (x.length / 48000).toFixed(2).padStart(6) + ' s  peak ' + K.toDb(K.peakOf(x).peak).toFixed(1) + '  rms ' + K.toDb(K.rms(x)).toFixed(1) + '  loud ' + K.loud(x).toFixed(1) + '  by second:' + line);
}
// a smooth line that wanders between 0 and 1, about hz turns a second
function curve(N, hz, seed) {
  const r = K.rng(seed), step = Math.max(1, Math.round(K.SR / hz)), y = new Float32Array(N); let a = r(), b = r();
  for (let i = 0; i < N; i++) { if (i && i % step === 0) { a = b; b = r(); } const k = (i % step) / step; y[i] = a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * k)); }
  return y;
}
// a narrow band whose pitch moves from lo to hi by the line c (0 to 1)
function moan(x, lo, hi, q, c) {
  const y = new Float32Array(x.length), d = 1 / q; let low = 0, band = 0;
  for (let i = 0; i < x.length; i++) { const f = 2 * Math.sin(Math.PI * lo * Math.pow(hi / lo, c[i]) / K.SR); low += f * band; const high = x[i] - low - d * band; band += f * high; y[i] = band; }
  return y;
}
// times a line: x[i] * (floor + (1 - floor) * c[i]^power)
function swell(x, c, floor, power) { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * (floor + (1 - floor) * Math.pow(c[i], power || 1)); return y; }
// Bubbles in water: each a small tone that rises a little and dies fast (the larger the bubble, the lower and the
// longer), laid round a loop of N samples.
function bubble(y, at, f, amp, ring, r) {
  const N = y.length, d = (0.043 * f + 0.0014 * Math.pow(f, 1.5)) / (ring || 1), sig = (0.08 + 0.5 * r()) * d, len = Math.floor(K.SR * 6.9 / d); let ph = 0;
  for (let i = 0; i < len; i++) { const t = i / K.SR; ph += 2 * Math.PI * f * (1 + sig * t) / K.SR; y[(at + i) % N] += amp * Math.min(1, i / 24) * Math.exp(-d * t) * Math.sin(ph); }
}
function bubbles(ms, perSec, fLo, fHi, seed, ring) {
  const N = K.n(ms), y = new Float32Array(N), r = K.rng(seed), count = Math.round(ms / 1000 * perSec);
  for (let k = 0; k < count; k++) { const f = fLo * Math.pow(fHi / fLo, r()); bubble(y, Math.floor(r() * N), f, Math.pow(r(), 2.2) * Math.pow(fLo / f, 0.45), ring || 1, r); }
  return y;
}

// ---- the lake -------------------------------------------------------------------------------------------------------
// A still lake at first light. No wind to speak of: the sound is water touching things. A lap on the stones or
// against a pile every second or so, no two alike and none loud: the library's real oar strokes (the swirl of water,
// with a soft start and their top taken off), its small splashes slowed, now and then the small stone into a pond as
// a drop from a pile. Under them the lake breathing: the Survival game's wave, slowed and far down, three round the
// loop. And a little of the morning's own air, so that between two laps it is not empty.
// Real since 2026-12-27 (Robin: "Download sounds you need"): the ripple of water under a pontoon
// (BigSoundBank 1444), nineteen seconds of it as it is, in place of the laps laid one by one; the morning's thin air
// a long way under it.
const LAKE = 16000, LFOLD = 2500;
function lake() {
  const ms = LAKE + LFOLD;
  const water = fold(K.lp(K.hp(K.cut(load('lake/bsb_1444.flac'), 100, ms), 110), 5000), LAKE, LFOLD);
  const thin = fold(K.wobble(K.lp(K.hp(K.noise(ms, 'white', 504), 2400), 5200), 0.6, 0.3, 505), LAKE, LFOLD);
  return K.mix([[even(water, -25), 0, 0], [even(thin, -48), 0, 0]], LAKE);
}

// ---- the far birds ----------------------------------------------------------------------------------------------------
// One bird's note: a tone that slides from f0 to f1, soft in and out, with the small tremble a bird's voice has.
function chirp(ms, f0, f1, o) {
  o = o || {}; const N = K.n(ms), y = new Float32Array(N), hold = o.hold === undefined ? 0.45 : o.hold; let ph = 0;
  for (let i = 0; i < N; i++) {
    const u = i / N, f = f0 * Math.pow(f1 / f0, Math.pow(u, o.bend || 1)) * (1 + (o.vib || 0) * Math.sin(2 * Math.PI * (o.vibHz || 28) * i / K.SR));
    ph += 2 * Math.PI * f / K.SR;
    const up = Math.sin(Math.PI / 2 * Math.min(1, u * (o.in || 5))), down = Math.cos(Math.PI / 2 * Math.max(0, (u - hold) / (1 - hold)));
    y[i] = up * up * down * down * (1 - (o.trem || 0) * (0.5 + 0.5 * Math.sin(2 * Math.PI * (o.tremHz || 34) * i / K.SR))) * (Math.sin(ph) + (o.h2 === undefined ? 0.1 : o.h2) * Math.sin(2 * ph));
  }
  return y;
}
// far over water: the top and the bottom taken off, one faint return from the far shore and a short tail
function far(x, lpHz, hpHz) {
  const dry = K.lp(K.hp(x, hpHz || 900), lpHz || 4800);
  return K.mix([[dry, 0, 0], [K.echo(dry, { returns: [[230, -15, 2600], [470, -22, 1800]], tail: { startMs: 60, fallMs: 900, db: -24, fromHz: 3000, toHz: 1200, wobble: 0.3 }, seed: 520 }), 0, 0]]);
}

const WHEEL = 8000, WFOLD = 1500;
// The brewery's water wheel: one slow turn in eight seconds, eight paddles. Each paddle meets the water (a real oar
// stroke, slowed: a bigger blade), the water it lifted falls back all the while (the library's heavy rain, slowed to
// a pour), a wooden cog knocks between the paddles, and once a turn the axle groans (the library's hull creak at
// half its speed). Under it the weight of the wheel.
function wheel() {
  const L = [];
  for (let k = 0; k < 8; k++) {
    L.push([K.lp(whole('library/oar_a_' + (1 + (k * 3) % 4) + '.wav', [0.74, 0.7, 0.78, 0.72][k % 4]), 2700), k * 1000, [0, -3, -1, -4, -1, -2, 0, -3][k]]);
    L.push([K.lp(take('kenney/impactWood_medium_00' + (k % 5) + '.ogg', 150, 0.7), 900), k * 1000 + 520, -17 - (k % 3)]);
  }
  L.push([K.lp(K.fade(whole('library/creak_b_1.wav', 0.5), 60, 500), 2400), 1500, -11]);
  L.push([K.lp(K.fade(whole('library/creak_b_2.wav', 0.55), 40, 400), 2200), 5650, -16]);
  const turn = wrap(K.mix(L, WHEEL + 3000), WHEEL);
  const ms = WHEEL + WFOLD, N = K.n(ms), hump = new Float32Array(N);
  for (let i = 0; i < N; i++) hump[i] = 0.5 + 0.5 * Math.sin(2 * Math.PI * (i / K.SR - 0.3));                                 // the pour swells once a paddle
  // Real since 2026-12-27 (Robin: "Download sounds you need"): a watermill's own water (BigSoundBank 2768)
  const pour = fold(swell(K.lp(K.hp(K.cut(load('lake/bsb_2768.flac'), 100, ms), 160), 5200), hump, 0.6, 1), WHEEL, WFOLD);
  const mass = fold(K.lp(K.hp(K.noise(ms, 'brown', 531), 40), 95), WHEEL, WFOLD);
  return K.mix([[even(turn, -20), 0, 0], [even(pour, -24), 0, 0], [even(mass, -30), 0, 0]], WHEEL);
}

// The steam engine's slow beat (also the engine room of the hotel): one cylinder, forty-five turns a minute, so a
// breath of steam every two thirds of a second, strong then weak. Each breath a soft chuff that falls in pitch, the
// piston's thump under it, the valve's tick between two breaths; the flywheel's hum under all of it and a thread of
// steam leaking. No recording of an engine is on this PC: this one is made (the tick is a real piece of iron).
const ENGINE = 4000, BEAT = ENGINE / 6;
function engine() {
  const L = [];
  for (let k = 0; k < 6; k++) {
    const strong = k % 2 === 0, at = k * BEAT, ms = 520;
    const breath = K.shape(K.glide(K.noise(ms, 'pink', 540 + k), strong ? 950 : 820, strong ? 340 : 310, 'bp', 0.9), 10, 45, strong ? 420 : 340);
    const hush = K.shape(K.lp(K.hp(K.noise(ms, 'white', 550 + k), 1400), 3200), 14, 30, 260);
    const thump = K.shape(K.sweep(240, strong ? 74 : 66, 44), 4, 30, 200);
    L.push([K.norm(breath, 0), at, strong ? 0 : -4], [K.norm(hush, 0), at, strong ? -8 : -11], [K.norm(thump, 0), at, strong ? -9 : -12]);
    L.push([K.hp(take('kenney/impactMetal_light_00' + (k % 2 ? 1 : 3) + '.ogg', 90, 1.1), 900), at + BEAT * 0.5, -20 - (k % 2) * 2]);
  }
  const beat = wrap(K.mix(L, ENGINE + 800), ENGINE);
  const N = K.n(ENGINE), rev = new Float32Array(N);
  for (let i = 0; i < N; i++) rev[i] = 0.5 + 0.5 * Math.sin(2 * Math.PI * 3 * i / N);                                        // three turns of the flywheel in the loop
  const hum = swell(round(K.noise(ENGINE, 'brown', 560), (y) => K.lp(K.hp(y, 45), 120)), rev, 0.55, 1);
  const leak = round(K.noise(ENGINE, 'white', 561), (y) => K.lp(K.hp(y, 3000), 6500));
  return K.mix([[even(beat, -18), 0, 0], [even(hum, -31), 0, 0], [even(leak, -44), 0, 0]], ENGINE);
}

// A copper on the boil: a rolling boil in a big vessel. Large bubbles, low and slow, ringing in the copper (two
// bands lifted, as a kettle the size of a man would); smaller ones over them; the surface seething; steam; and the
// fire under it (the library's crackle, at two speeds so it does not come round with the loop's eighths).
// Real since 2026-12-27 (Robin: "Download sounds you need"): a big pot of broth on the boil (BigSoundBank 0491), at two
// thirds of its speed, so the vessel is larger; the copper's own ring lifted, the fire's crackle under it.
const BOIL = 8000, BFOLD = 1500;
function copper() {
  const ms = BOIL + BFOLD;
  const broth = fold(K.peak(K.peak(K.lp(K.hp(K.cut(K.rate(load('lake/bsb_0491.ogg'), 0.67), 150, ms), 90), 6000), 235, 5, 2), 610, 4, 2), BOIL, BFOLD);
  const steam = fold(K.wobble(K.lp(K.hp(K.cut(K.rate(load('lake/bsb_0805.flac'), 0.5), 200, 8400), 1500), 6000), 0.4, 0.35, 577), BOIL, 380);
  const tile = (x, times) => { const y = new Float32Array(K.n(BOIL)); for (let k = 0; k < times; k++) y.set(x.subarray(0, Math.min(x.length, y.length - Math.round(k * y.length / times))), Math.round(k * y.length / times)); return y; };
  const f1 = load('library/fire_burn_man_a_1.wav'), f2 = K.rate(load('library/fire_burn_man_a_2.wav'), 0.75);
  const fire = K.lp(K.mix([[tile(f1, 4), 0, 0], [tile(f2, 3), 0, -2]], BOIL), 6000);
  return K.lp(K.sat(K.norm(K.mix([[even(broth, -19), 0, 0], [even(steam, -40), 0, 0], [even(fire, -33), 0, 0]], BOIL), -3), 2.5), 9000);
}

// A barrel rolled on its side: the wheelbarrow's real rolling (BigSoundBank, in the studio since the cart), its top
// taken off and a cask's hollow put in, with the staves knocking over the ground.
const ROLL = 2400, RFOLD = 500;
function barrelRoll() {
  const ms = ROLL + RFOLD, L = [];
  const rec = K.norm(K.cut(load('cart/bsb_2516.ogg'), 2900, ms), 0);
  const roll = K.mix([[even(K.lp(K.hp(rec, 350), 2600), -20), 0, 0], [even(K.peak(K.lp(K.hp(rec, 90), 400), 190, 4, 2), -24), 0, 0]], ms);
  const r = K.rng(581);
  for (let t = 60; t < ROLL - 40; t += 150 + 60 * r()) L.push([K.lp(take('kenney/impactWood_medium_00' + Math.floor(r() * 5) + '.ogg', 110, 0.8 + 0.12 * r()), 2200), t, -6 - 7 * r()]);
  const staves = wrap(K.mix(L, ROLL + 400), ROLL);
  return K.mix([[fold(even(roll, -20), ROLL, RFOLD), 0, 0], [even(staves, -19), 0, 0]], ROLL);
}

const SOUNDS = {
  lake_bed: { count: 1, loop: true, make: lake },
  water_wheel: { count: 1, loop: true, make: wheel },
  steam_engine: { count: 1, loop: true, make: engine },
  copper_boil: { count: 1, loop: true, make: copper },
  barrel_roll: { count: 1, loop: true, make: barrelRoll },

  // A bird of the morning, far over the water; the game plays one every 6 to 14 s from one side or the other.
  // 1 a lark's falling whistle, 2 a sparrow's quick chips and two longer notes, 3 a dove (the Southwest's mourning
  // dove: coo-OO, oo, oo), all three made; 4 a crow, a real one (Sonic Pi's sample), put far off.
  lake_bird: { count: 4, make(v) {
    let x;
    // 1 to 3: Real since 2026-12-27 (Robin: "Download sounds you need"): a bird singing at dawn (BigSoundBank 0999), three of its phrases
    if (v < 4) x = K.fade(K.hp(K.cut(load('lake/bsb_0999_' + 'abc'[v - 1] + '.flac'), [180, 160, 160][v - 1], [2420, 2360, 1300][v - 1]), 900), 40, 260);
    else { const c = K.trim(load('sonicpi/misc_crow.flac'), -40, 5, 60); x = K.cut(c, 0, 1500); }
    const y = v === 4 ? far(K.norm(x, 0), 2600, 500) : far(K.norm(x, 0));
    return K.fade(K.norm(K.trim(y, -50, PRE, 30), -1), 0, 120);
  } },

  // A step in the shallows (the game's step where the water is to the shin): the real splash through a puddle, the
  // water the leg pushes (an oar's swirl, short) and the foot finding the bottom, far down.
  step_water: { count: 5, make(v) {
    const sp = [1, 3, 4, 2, 1][v - 1], rate = [1.0, 0.95, 1.04, 0.86, 0.88][v - 1];
    const splash = K.norm(K.fade(K.cut(whole('library/splash_a_' + sp + '.wav', rate), 0, 400), 0, 160), 0);
    const push = K.lp(piece('library/oar_a_' + [2, 4, 1, 3, 4][v - 1] + '.wav', [70, 120, 60, 150, 220][v - 1], 300, 0.86, 30, 190), 2000);
    const foot = K.lp(take('library/step_wetsand_v_' + [1, 2, 3, 4, 2][v - 1] + '.wav', 150, 0.9), 600);
    return finish(K.mix([[splash, PRE, 0], [push, PRE + 25, [-9, -9, -8, -4, -8][v - 1]], [foot, PRE, -13]]), 7500);
  } },

  // A swimmer's stroke: the real oar's slow pull is an arm's pull as well: the hand goes in (a small stone into a
  // pond, lower), the pull, two drops as the arm comes out. The game plays one about every 1.3 s while he swims.
  swim_stroke: { count: 4, make(v) {
    const pull = whole('library/oar_a_' + v + '.wav', [0.92, 0.88, 0.95, 0.9][v - 1]);
    const hand = K.lp(take('library/fish_plop_a_' + [2, 1, 3, 2][v - 1] + '.wav', 260, 0.8), 3000);
    const drop = (k) => K.hp(take('library/fish_plop_a_' + k + '.wav', 120, 1.6), 900);
    const end = pull.length / 48;
    return finish(K.mix([[pull, PRE + 90, 0], [hand, PRE, -8], [drop(1 + v % 3), end - 60, -19], [drop(1 + (v + 1) % 3), end + 90, -23]]), 7000);
  } },

  // A man into the water from a jump: the surface breaks (the pond splash, slowed to a man's size), the body's
  // weight (the crew's oars, lower still, and a thump of water moved), then what was thrown up coming down again.
  splash_in: { count: 2, make(v) {
    const top = whole('library/fish_splash_a_' + (v === 1 ? 1 : 3) + '.wav', 0.6), wide = whole('library/splash_a_' + (v === 1 ? 1 : 3) + '.wav', 0.55);
    const body = K.lp(whole('library/oars_v_' + (v === 1 ? 1 : 3) + '.wav', 0.78), 2400);
    const moved = K.norm(K.shape(K.lp(K.hp(K.noise(420, 'brown', 590 + v), 45), 130), 12, 50, 320), 0);
    const down = K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(load('library/rain_water_a_1.wav'), 1500 + 800 * v, 900), 0.8), 500), 6000), 180, 120, 800), 0);
    return finish(K.mix([[top, PRE, 0], [wide, PRE + 12, -3], [body, PRE + 25, -2], [moved, PRE + 8, -7], [down, PRE + 260, -13]]), 8000, -50);
  } },

  // A ball striking the water: small and short. The real small stone into a pond, quicker, with a flat slap on its
  // front and a thin spray. No whine: a ball that meets water stops.
  ball_water: { count: 3, make(v) {
    const plop = take('library/fish_plop_a_' + v + '.wav', 300, [1.22, 1.12, 1.3][v - 1]);
    const slap = K.hp(take('library/splash_a_2.wav', 110, [1.45, 1.6, 1.35][v - 1]), 500);
    const spray = K.norm(K.shape(K.lp(K.hp(K.noise(110, 'white', 596 + v), 3000), 7000), 1, 10, 90), 0);
    return finish(K.mix([[plop, PRE + 4, -2], [slap, PRE, 0], [spray, PRE + 3, -12]]), 9000);
  } },

  // Steam let off from a pipe: the valve opens with a spit, the steam rushes and falls as the pressure goes (a band
  // that drops, a thin whistle of the pipe in it), and it sputters out. Made: no recording of steam is on this PC.
  steam_off: { count: 2, make(v) {
    const ms = v === 1 ? 1700 : 2300, N = K.n(ms), sput = new Float32Array(N);
    for (let i = 0; i < N; i++) { const u = i / N; sput[i] = u < 0.62 ? 1 : 0.5 + 0.5 * Math.sin(2 * Math.PI * (13 + 9 * u) * i / K.SR); }
    const env = (x, fall) => K.shape(x, 14, v === 1 ? 240 : 420, fall);
    // Real since 2026-12-27 (Robin: "Download sounds you need"): the steam of a pressure cooker let off (BigSoundBank 0805), at
    // under half its speed, so the pipe is larger
    const rush = env(K.hp(K.cut(K.rate(load('lake/bsb_0805.flac'), [0.42, 0.36][v - 1]), [900, 2600][v - 1], ms), 500), ms * 0.75);
    const spit = K.norm(K.shape(K.lp(K.hp(K.noise(160, 'brown', 620 + v), 60), 260), 3, 30, 120), 0);
    return finish(swell(K.mix([[K.norm(rush, 0), PRE, 0], [spit, PRE, -7]], ms), sput, 0, 1), 6500, -45);
  } },

  // A step on a wooden bridge: the step on boards the game has (the same recordings: the heel's knock, the board's
  // thump, the sole), and under it what a bridge adds: the whole deck answering, deep and a little late, and a
  // loose board. Longer and lower than a step on a porch.
  step_bridge: { count: 4, make(v) {
    const knock = ['rubberduck/wood_hit_07', 'rubberduck/wood_hammer_01', 'rubberduck/wood_hit_07', 'rubberduck/wood_hit_07'][v - 1], kr = [0.9, 0.86, 0.78, 0.84][v - 1];
    const low = 'kenney/footstep_wood_00' + [0, 3, 2, 4][v - 1] + '.ogg', sole = 'kenney/footstep0' + [6, 7, 0, 1][v - 1] + '.ogg';
    const deck = K.lp(take('kenney/impactWood_heavy_00' + [0, 2, 4, 1][v - 1] + '.ogg', 260, [0.62, 0.58, 0.66, 0.6][v - 1]), 420);
    const board = K.lp(take('kenney/impactPlank_medium_00' + [1, 3, 0, 4][v - 1] + '.ogg', 120, 0.85), 2600);
    return finish(K.mix([[take(knock + '.ogg', 120, kr), PRE, 0], [take(low, 100, 0.92), PRE, -3], [deck, PRE + 6, [-2, -3, -1, -3][v - 1]], [board, PRE + 34, -15], [take(sole, 130, 1.0), PRE + 14, -15]]), 6500);
  } },

  // A barrel set down: a full cask on boards or stone. The hollow thump (a heavy wooden blow, lowered, and the
  // library's log), the staves taking the weight, a hoop's small ring.
  barrel_set: { count: 3, make(v) {
    const thump = K.peak(K.hp(K.lp(take('kenney/impactWood_heavy_00' + [3, 0, 2][v - 1] + '.ogg', 300, [0.8, 0.74, 0.86][v - 1]), 2200), 130), 850, 6, 1.2);
    const knock = take('rubberduck/wood_hit_0' + [5, 3, 8][v - 1] + '.ogg', 130, 0.8);
    const log = take('library/logthud_v_' + v + '.wav', 220, 0.85);
    const staves = K.lp(take('kenney/impactPlank_medium_00' + [2, 4, 1][v - 1] + '.ogg', 140, 0.8), 2400);
    const hoop = K.hp(take('rubberduck/metal_hit_0' + [4, 1, 5][v - 1] + '.ogg', 160, 1.1), 1500);
    return finish(K.mix([[thump, PRE, -3], [knock, PRE, 0], [K.hp(log, 160), PRE, -6], [staves, PRE + 22, -7], [hoop, PRE + 4, -17]]), 6000);
  } },
};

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
