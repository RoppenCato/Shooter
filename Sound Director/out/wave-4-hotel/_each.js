#!/usr/bin/env node
// A second listening file: every sound of level 4 alone, far louder than the game plays it, so each can be judged
// on any speaker (Hank, SD, 2026-12-26).   node sfx\wave-4-hotel\_each.js   writes work\hotel-each_L.wav, _R.wav, 84 s
//    0 s the mountain wind · 10 s the wind in the slot · 19, 21.5, 24 s three gusts · 27 s indoors, the hush ·
//   38 s the clock · 45 s the fountain · 54 s the tunnels · 65, 67, 69 s the hidden door of stone ·
//   71, 73, 75 s the hidden door of wood · 77, 79.5 s a man falls into the canyon · 82 s the player's own fall
// Also writes one file for each bed as the game is asked to play it (two copies, one to each side), 30 s, for the
// phone page: work\page\wave-4-hotel\<bed>.wav.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-4-hotel/', one = (name, v) => K.load(SET + name + '_' + (v || 1) + '.wav');
const S = 84, N = S * 48000, L = new Float32Array(N), R = new Float32Array(N);
const add = (x, atS, g, l, r) => { const o = Math.round(atS * 48000); for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * g * (l === undefined ? 1 : l); R[o + i] += x[i] * g * (r === undefined ? 1 : r); } };
// two copies of a loop with one side, for `s` seconds, fading in and out over half a second
function twice(name, s) {
  const x = one(name), y = K.rate(x, 0.94), half = Math.floor(y.length / 2), n = Math.round(s * 48000), l = new Float32Array(n), r = new Float32Array(n), f = 24000;
  for (let i = 0; i < n; i++) { const e = Math.min(1, i / f, (n - 1 - i) / f); l[i] = x[i % x.length] * e; r[i] = y[(i + half) % y.length] * e; }
  return [l, r];
}
const loop = (name, s) => { const x = one(name), n = Math.round(s * 48000), y = new Float32Array(n), f = 12000; for (let i = 0; i < n; i++) y[i] = x[i % x.length] * Math.min(1, i / f, (n - 1 - i) / f); return y; };
const pair = ([l, r], atS, g) => { add(l, atS, g, 1, 0); add(r, atS, g, 0, 1); };
pair(twice('wind_mountain', 9), 0, 0.5); pair(twice('wind_slot', 8), 10, 0.5);
add(one('wind_gust', 1), 19, 0.6, 1, 0.35); add(one('wind_gust', 2), 21.5, 0.6, 0.35, 1); add(one('wind_gust', 3), 24, 0.6, 1, 0.35);
pair(twice('hotel_hush', 10), 27, 0.5); add(loop('clock_tick', 6), 38, 0.5); add(loop('fountain', 8), 45, 0.5); pair(twice('tunnel_air', 10), 54, 0.5);
[65, 67, 69].forEach((s, n) => add(one('secret_stone', n + 1), s, 0.7)); [71, 73, 75].forEach((s, n) => add(one('secret_wood', n + 1), s, 0.7));
add(one('fell_canyon', 1), 77, 0.7); add(one('fell_canyon', 2), 79.5, 0.7); add(one('fell_canyon_own'), 82, 0.7);
console.log('each alone: peak ' + K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1) + ' dBFS');
K.save('work/hotel-each_L.wav', L); K.save('work/hotel-each_R.wav', R);
fs.mkdirSync('work/page/wave-4-hotel', { recursive: true });
for (const name of ['wind_mountain', 'wind_slot', 'hotel_hush', 'tunnel_air']) { const [l, r] = twice(name, 30); K.save(`work/page/wave-4-hotel/${name}_L.wav`, l); K.save(`work/page/wave-4-hotel/${name}_R.wav`, r); }
