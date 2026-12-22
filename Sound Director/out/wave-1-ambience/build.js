#!/usr/bin/env node
// Wave 1, the street at golden hour: one bed (Hank, SD, 2026-12-22; mine until Robin has heard it).
//   node sfx\wave-1-ambience\build.js     writes work\sfx\wave-1-ambience\street_golden_L.wav and _R.wav (48 kHz mono
//                                         each; the two are joined to stereo and encoded by the lines in NOTES.md)
//
// The direction: "Quiet. A dry wind that comes and goes, a sign creaking on its chains, a bird far off now and then.
// The bed is so low that a step on a board is clearly heard, and so a shot is a shock."
// 40 s, a seamless loop: the wind's last four seconds are folded under its first four. The wind is shaped noise (no
// recording of wind is in the studio): a low body and a dry hiss that each come and go on their own, different in
// each ear. The sign is Kenney's creaks, out and back, three times, a little to the left. The bird is Sonic Pi's
// recorded crow (CC0), far off to the right, twice. Nothing happens within three seconds of the loop's seam.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-ambience', REF = 'sfx/ref/';
const LEN = 40000, FOLD = 4000;

// a wind of LEN + FOLD ms, its tail folded under its head so the end runs into the start
function wind(seed) {
  const ms = LEN + FOLD;
  const body = K.wobble(K.wobble(K.lp(K.hp(K.noise(ms, 'pink', seed), 90), 420), 0.85, 0.22, seed + 1), 0.4, 1.3, seed + 2);       // the push of it
  const hiss = K.wobble(K.wobble(K.bp(K.noise(ms, 'white', seed + 3), 1700, 0.6), 0.9, 0.17, seed + 4), 0.5, 2.1, seed + 5);      // dry air, dust
  const high = K.wobble(K.hp(K.lp(K.noise(ms, 'white', seed + 6), 6500), 3000), 0.95, 0.31, seed + 7);                             // sand along the boards
  // one gust for all three winds (the same seed), so the street's wind rises and dies as one: lulls 15 dB down
  const w = K.wobble(K.mix([[K.norm(body, 0), 0, -3], [K.norm(hiss, 0), 0, -11], [K.norm(high, 0), 0, -22]], ms), 0.85, 0.13, 99);
  const y = new Float32Array(K.n(LEN)), f = K.n(FOLD), N = K.n(LEN);
  for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i];
  return y;
}
// far off: the top lost to the air, two faint returns from the buildings
function far(x, lpHz) { const d = K.lp(x, lpHz); return K.mix([[d, 0, 0], [K.lp(d, lpHz * 0.6), 95, -11], [K.lp(d, lpHz * 0.45), 230, -17]]); }
// the sign: a creak out, a creak back
function sign(a, b, ra, rb) {
  const c = (f, r) => K.norm(K.fade(K.rate(K.trim(K.load(REF + 'kenney/' + f + '.ogg'), -40, 5, 40), r), 20, 120), 0);
  return far(K.mix([[c(a, ra), 0, 0], [c(b, rb), 1150, -4]]), 3200);
}
const crow = (r) => far(K.norm(K.fade(K.rate(K.trim(K.load(REF + 'sonicpi/misc_crow.flac'), -40, 5, 60), r), 5, 150), 0), 2400);

const centre = wind(11), sideL = wind(23), sideR = wind(37);
const events = [   // [sound, at ms, dB under the wind's own peak, left dB, right dB]
  [sign('creak3', 'creak1', 0.62, 0.55), 6200, -9, 0, -7],
  [sign('creak1', 'creak3', 0.58, 0.66), 17800, -12, 0, -7],
  [sign('creak3', 'creak1', 0.66, 0.6), 29400, -10, 0, -7],
  [crow(0.92), 12300, -15, -6, 0],
  [crow(0.86), 33100, -17, -6, 0],
  [crow(0.9), 34000, -19, -6, 0],
];
function side(own, ch) {
  const L = [[centre, 0, -4], [own, 0, -4]];
  for (const [x, at, db, l, r] of events) L.push([x, at, db + (ch === 'L' ? l : r)]);
  return K.mix(L, LEN);
}
let L = side(sideL, 'L'), R = side(sideR, 'R');
const pk = Math.max(K.peakOf(L).peak, K.peakOf(R).peak), g = -6 - K.toDb(pk);        // the pair's peak at -6 dBFS
L = K.gain(L, g); R = K.gain(R, g);
K.save(`${OUT}/street_golden_L.wav`, L); K.save(`${OUT}/street_golden_R.wav`, R);
const mono = new Float32Array(L.length); for (let i = 0; i < L.length; i++) mono[i] = (L[i] + R[i]) / 2;
const shot = K.load('out/wave-1-guns/revolver_shot_1.wav');
console.log(`street_golden  ${(L.length / 48000).toFixed(2)} s  peak ${K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1)} dBFS  rms L ${K.toDb(K.rms(L)).toFixed(1)} R ${K.toDb(K.rms(R)).toFixed(1)}`);
console.log(`loudest moment (weighted) ${K.loud(mono).toFixed(1)} dB; the shot's ${K.loud(shot).toFixed(1)} dB`);
console.log(`seam: last sample L ${L[L.length - 1].toFixed(4)}, first ${L[0].toFixed(4)}`);
const step = K.n(2000); let line = '';
for (let i = 0; i + step <= mono.length; i += step) line += ' ' + K.toDb(K.rms(mono.subarray(i, i + step))).toFixed(0);
console.log('rms every 2 s:' + line);
