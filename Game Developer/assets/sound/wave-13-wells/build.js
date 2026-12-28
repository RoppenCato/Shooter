#!/usr/bin/env node
// The longer Bitter Wells (level 1): a part of the level done, a gold star shot loose, the north gate, the old mission's church
// and its court with the well. Built offline (Hank, SD, 2026-12-28; all "mine" until Robin has heard it).
//     node sfx\wave-13-wells\build.js [name ...]
//
// Robin, 2026-12-28, in Wade, GD's chat: "It felt like the levels were too small. It only takes like 5 min to clear a level",
// and "the stars placement should be more varied, and have hints to them." So the level is a row of parts now, and a star may
// hang on a string where only a ball reaches it (src/sim/parts.js, src/sim/stars.js).
//
// part_done belongs to the family of the stars and the hidden place (sfx\wave-8-stings): the same guitar, the chord of D.
//     star        A D F#     three high strings, glad          secret      D A E    three low ones, wondering
//     part_done   A D        two low strings and a boot: done, go on. The shortest and plainest of them, since it is heard six
//                            times in a level.
//
// Real recordings, all CC0 (sfx\ref\DOWNLOADS-2026-12-28.md and the folders used before): a barn's lock, a barn's door, two
// swallows, a pigeon, drops of water, the wind heard from inside a house, a counter bell, one string of a guitar.
'use strict';
const fs = require('fs');
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-13-wells', REF = 'sfx/ref/', PRE = 2;
fs.mkdirSync(OUT, { recursive: true });
const load = (f) => K.load(REF + f), even = (x, db) => K.gain(x, db - K.toDb(K.rms(x)));
function fold(w, lenMs, foldMs) { const N = K.n(lenMs), f = K.n(foldMs), y = new Float32Array(N); if (w.length < N + f) throw new Error('fold: ' + ((N + f - w.length) / 48).toFixed(0) + ' ms short');
  for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i]; return y; }
function wrap(x, lenMs) { const N = K.n(lenMs), y = new Float32Array(N); for (let i = 0; i < x.length; i++) y[i % N] += x[i]; return y; }
const part = (file, fromMs, lenMs, rate, inMs, outMs) => K.norm(K.fade(K.cut(K.rate(K.cut(load(file), fromMs, lenMs * rate + 10), rate), 0, lenMs), inMs, outMs), 0);
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
const ring = (x, dbPerSec, overMs) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * K.lin(dbPerSec * Math.max(0, Math.min(i / K.SR, overMs / 1000) - 0.04)); return y; };
const finish = (x, lpHz, tailDb, outMs, hpHz) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 60), lpHz || 10000), tailDb || -48, PRE, 10), -1), 0, outMs || 10);
// a room of thick walls round a dry sound: what comes back of it, fallMs long, bright at first and duller as it dies
function walls(x, seed, fallMs, fromHz, toHz, firstMs) { const ir = K.shape(K.glide(K.noise(fallMs, 'white', seed), fromHz, toHz, 'lp', 0.7), 6, 0, fallMs * 0.8); return K.convolve(x, K.mix([[ir, firstMs, 0]], fallMs + firstMs)); }

// ---- the strings and the bell (sfx\wave-8-stings\build.js, the same hands) --------------------------------------------
const NOTE = { D3: 146.83, A3: 220, D4: 293.66, A4: 440, D5: 587.33, A6: 1760, D7: 2349.32 }, STRING = 293.2, BELL = 987;
function string(name, lenMs, fallMs, v) { const src = K.hp(K.hp(load('strings/gonze_string_d.flac'), 240), 240);
  const one = (cents, skip) => { const r = NOTE[name] / STRING * Math.pow(2, cents / 1200), from = Math.max(0, K.onset(src, 24) - 2 * r + skip); return K.cut(K.rate(K.cut(src, from, lenMs * r + 30), r), 0, lenMs); };
  return K.norm(K.fade(K.shape(K.mix([[one(-3 - v, 0), 0, 0], [one(4, 0), 9 + v * 2, -4]], lenMs), 0, 60, fallMs), 0.5, 15), 0); }
const low = (x, name) => K.norm(K.lp(K.peak(x, NOTE[name], 3, 1.6), 4000), 0);
const wood = (x) => K.peak(K.peak(x, 420, 3, 1.2), 1100, 2, 1.4);
function ding(name, lenMs, fallMs) { const hz = NOTE[name], r = hz / BELL, src = K.head(load('circus/bsb_2531.ogg'), lenMs * r + 60, 2, 30); let x = K.cut(K.rate(src, r), 0, lenMs); x = K.shape(K.fade(x, 1, 15), 0, 40, fallMs); return K.norm(K.lp(K.lp(K.hp(x, hz * 0.7), Math.min(9000, 3 * hz)), Math.min(10000, 3.6 * hz)), 0); }
// a small thing turning round as it flies: its level beaten hz times a second, a little slower towards the end
const turning = (x, hz, depth) => { const y = new Float32Array(x.length); let p = 0; for (let i = 0; i < x.length; i++) { p += hz * (1 - 0.35 * i / x.length) / K.SR; y[i] = x[i] * (1 - depth * (0.5 - 0.5 * Math.cos(2 * Math.PI * p))); } return y; };

// ---- the church and the court ---------------------------------------------------------------------------------------
// The church: long, high, whitewashed mud a metre thick. Cool and nearly silent, a loop of 24 s: the wind heard from inside, only
// its low part; twice a roof beam ticks as the evening cools, once a pigeon up in the beams, and all of it comes back
// from the walls for a second and a half. No bell, no choir: nobody has prayed here for years.
const CH = 24000, CF = 3000;
function churchAir() {
  const wind = K.wobble(K.lp(K.hp(K.cut(load('snow/bsb_1714.ogg'), 30000, CH + CF), 80), 420), 0.35, 0.3, 1301);
  const tick = (n, r) => K.lp(hit('rubberduck/wood_hit_0' + n + '.ogg', 120, r, 80), 1700), wing = K.lp(K.hp(K.cut(load('wells/bsb_0840.ogg'), 60, 700), 300), 3600);
  const dry = K.mix([[tick(5, 0.8), 3900, -10], [tick(7, 0.7), 4130, -16], [K.fade(K.norm(wing, 0), 60, 250), 11200, -7], [K.fade(K.norm(K.cut(wing, 100, 330), 0), 20, 120), 12350, -14], [tick(7, 0.9), 19300, -12]], CH);
  const heard = wrap(K.mix([[dry, 0, -8], [even(walls(dry, 1302, 1700, 4200, 700, 18), K.toDb(K.rms(dry)) + 1), 0, 0]], CH + 2500), CH);
  return K.mix([[fold(even(wind, -26), CH, CF), 0, 0], [even(heard, -35), 0, 0]], CH);
}
// The court: a covered walk round a well, open to the evening sky. A loop of 24 s: two swallows that nest under the roof of the
// walk come and go three times and are quiet between; a soft air over the walls. The well has a sound of its own (well_drop).
const CO = 24000, COF = 3000;
function courtAir() {
  const S = 'wells/bsb_1015.flac', birds = K.mix([[part(S, 900, 3300, 1, 700, 1200), 1500, -2], [part(S, 5600, 2600, 0.96, 500, 1100), 9800, -5], [part(S, 10300, 3400, 1.03, 900, 1300), 17600, 0]], CO);
  const b = K.lp(K.hp(birds, 1500), 7500), far = K.lp(walls(b, 1311, 420, 5200, 1500, 11), 6000);
  const heard = wrap(K.mix([[b, 0, -5], [even(far, K.toDb(K.rms(b)) - 2), 0, 0]], CO + 600), CO);
  const air = K.lp(K.hp(K.cut(load('ranch/bsb_0908.ogg'), 6000, CO + COF), 180), 2200);
  return K.mix([[fold(even(air, -30), CO, COF), 0, 0], [even(heard, -33), 0, 0]], CO);
}

// ---- the sounds -----------------------------------------------------------------------------------------------------
const SOUNDS = {
  // A part of the level is done: a low A, a sixteenth later D with its octave under it and the guitar's open chord far down, and
  // a boot on it. Half a second of tune, the rest rings off.
  part_done: { count: 1, make: () => { const S = 150;
    const chord = K.norm(K.fade(K.shape(K.lp(K.hp(K.head(load('strings/gonze_chord_d_open.flac'), 900, 2, 22), 80), 2200), 0, 120, 1300), 1, 40), 0);
    return finish(K.cut(wood(K.mix([[low(string('A3', 420, 420, 0), 'A3'), 0, -4], [low(string('D4', 950, 1700, 1), 'D4'), S, 0], [low(string('D3', 900, 1500, 2), 'D3'), S - 6, -4], [ring(string('A4', 800, 1500, 0), 8, 500), S + 8, -11],
      [chord, S - 2, -10], [K.norm(K.load('music/samples/stomp1.wav'), 0), S, -9]])), 0, 1000), 9000, -44, 300, 70); } },

  // A ball hits the star on its string: gold is struck, hard and high, the string snaps, and the star rings as it turns over
  // in the air, three turns on the way down. Up to 15 m away and just after a shot, so it is bright; about 0.7 s.
  star_shot: { count: 2, make: (v) => { const i = v - 1;
    const struck = K.lp(K.hp(hit('kenney/impactMetal_light_00' + [1, 3][i] + '.ogg', 260, [1.5, 1.35][i], 170), 900), 9500);
    const sings = turning(ring(ding(['D7', 'A6'][i], 760, 1500), 34, 600), [9, 8][i], 0.7), snap = K.hp(K.cut(string('D5', 120, 60, i), 0, 90), 500);
    return finish(K.mix([[struck, 0, 0], [sings, 3, 0], [snap, 22, -9]], 760), 10000, -42, 160, 500); } },

  // It lands: a small heavy piece of brass on a floor, three times, each sooner and softer, and it settles.
  star_land: { count: 2, make: (v) => { const i = v - 1, r = K.rng(1330 + v), L = [];
    [[0, 0], [[165, 150][i], -6], [[270, 245][i], -11], [[335, 302][i], -16], [[376, 338][i], -20], [[402, 362][i], -23]].forEach(([t, db], k) => { const m = K.lp(K.hp(hit('kenney/impactMetal_light_00' + ((k + i * 2) % 5) + '.ogg', 150, 1.15 + 0.2 * r(), 90), 700), 8000);
      L.push([m, t, db], [ding('D7', 260, 190), t + 1, db - 8]); if (k < 2) L.push([K.lp(hit('kenney/impactSoft_heavy_00' + k + '.ogg', 90, 1.2, 60), 700), t, db - 5]); });
    return finish(K.mix(L, 640), 9000, -46, 60, 160); } },

  // The north gate, two leaves of heavy boards, 4.4 m across. Opening: the bar is thrown (a barn's lock), the first leaf comes loose
  // and groans, the second after it, they drag on the dirt, and each meets its post: the last at 1.75 s.
  gate_open: { count: 1, make: () => { const C = 'barn/bsb_0539.ogg', L = 'wells/bsb_1539.ogg';
    const groan = (from, len, rate) => K.lp(K.hp(part(C, from, len, rate, 90, len * 0.45), 160), 4200), drag = (len, seed) => K.lp(K.hp(K.wobble(K.shape(K.noise(len, 'pink', seed), len * 0.3, len * 0.2, len * 0.6), 0.6, 26, seed), 220), 2400);
    const post = (n, rate) => K.mix([[K.lp(hit('rubberduck/wood_slam_0' + n + '.ogg', 320, rate, 240), 2200), 0, 0], [K.lp(hit('kenney/impactPlank_medium_00' + n + '.ogg', 160, 0.7, 120), 2600), 3, -4]], 340);
    return finish(K.mix([[part(L, 1560, 330, 0.85, 4, 160), 0, -1], [part(L, 940, 200, 0.8, 8, 120), 210, -8], [groan(10440, 900, 0.62), 330, -3], [groan(13440, 780, 0.55), 720, -5], [drag(1100, 1341), 420, -17], [groan(18480, 640, 0.8), 930, -7],
      [post(1, 0.72), 1430, -5], [post(3, 0.64), 1750, 0]], 2250), 7000, -44, 200, 55); } },
  // Shutting: they swing by themselves the last of the way, meet one after the other, and the bar falls.
  gate_close: { count: 1, make: () => { const C = 'barn/bsb_0539.ogg', L = 'wells/bsb_1540.ogg';
    const groan = (from, len, rate) => K.lp(K.hp(part(C, from, len, rate, 90, len * 0.45), 160), 4200), slam = (n, rate) => K.lp(hit('rubberduck/wood_slam_0' + n + '.ogg', 380, rate, 300), 2400);
    return finish(K.mix([[groan(13440, 700, 0.6), 0, -6], [groan(10440, 620, 0.7), 330, -8], [slam(2, 0.7), 830, -3], [slam(4, 0.62), 985, 0], [K.lp(hit('kenney/impactPlank_medium_002.ogg', 180, 0.65, 140), 2400), 988, -5], [part(L, 1290, 260, 0.8, 4, 170), 1240, -4]], 1650), 7000, -44, 150, 55); } },

  church_air: { count: 1, loop: true, make: churchAir },
  court_air: { count: 1, loop: true, make: courtAir },

  // A drop falls in the well: a real drop, and the shaft answers, long and round. Placed at the well, now and then.
  well_drop: { count: 3, make: (v) => { const [f, at, r] = [['1385', 13324, 0.8], ['1387', 16543, 0.72], ['1385', 17744, 0.9]][v - 1];
    const d = K.lp(K.hp(K.norm(K.shape(K.rate(K.cut(load('ore/bsb_' + f + '.ogg'), at - 3, 170 * r), r), 1, 60, 150), 0), 240), 4200), w = K.peak(K.peak(walls(d, 1350 + v, 950, 2600, 420, 26), 310, 5, 2.5), 640, 4, 3);
    return finish(K.mix([[d, 0, 0], [even(w, K.toDb(K.rms(d)) - 4), 0, 0]], 1050), 5000, -42, 200, 150); } },
};
module.exports = { SOUNDS };
if (require.main === module) { const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
    for (let v = 1; v <= s.count; v++) { const x = s.loop ? K.norm(s.make(v), -1) : s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
      console.log((name + '_' + v).padEnd(15) + (x.length / 48000).toFixed(2).padStart(6) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' rms ' + K.toDb(K.rms(x)).toFixed(1) + '  ' + K.envLine(x, x.length / 48 / 44)); } } }
