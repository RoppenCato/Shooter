#!/usr/bin/env node
// A listening file for the horses on a wooden floor (Hank, SD, 2026-12-26).   node sfx\wave-1-horses\_car.js
//   work\horses-car_L.wav, _R.wav   20 s, in the Noon Train's stock car, 3 m from two horses in their stalls, every
//   sound at the gain the game would play it (the train's bed under it):
//     1.0, 2.6 s   a hoof set down          4.2, 6.4 s   a stamp          8.4, 10.6 s   pawing
//     12.5 s       the same three on dirt, as in the town, to compare: a hoof 12.5, a stamp 14.2, pawing 16.0
// The fade by distance is the game's for a horse: to nothing at 25 m (a step, pawing) or 35 m (a stamp); at 3 m near 1.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-1-horses/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-1-horses.json', 'utf8')).sounds, T = JSON.parse(fs.readFileSync('out/wave-3-train/game/wave-3-train.json', 'utf8')).sounds;
const bedL = K.load('work/sfx/wave-3-train/train_bed_L.wav'), bedR = K.load('work/sfx/wave-3-train/train_bed_R.wav');
const S = 20, N = S * 48000, L = new Float32Array(N), R = new Float32Array(N);
for (let i = 0; i < N; i++) { L[i] = bedL[i % bedL.length] * T.train_bed.gain; R[i] = bedR[i % bedR.length] * T.train_bed.gain; }
const add = (name, v, atS, g) => { const x = K.load(SET + name + '_' + v + '.wav'), o = Math.round(atS * 48000), gg = G[name].gain * g; for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * gg; R[o + i] += x[i] * gg; } };
add('horse_step_wood', 1, 1.0, 0.85); add('horse_step_wood', 3, 2.6, 0.7);
add('horse_stamp_wood', 2, 4.2, 0.95); add('horse_stamp_wood', 1, 6.4, 0.95);
add('horse_paw_wood', 1, 8.4, 0.9); add('horse_paw_wood', 3, 10.6, 0.9);
add('horse_step', 1, 12.5, 0.85); add('horse_stamp', 2, 14.2, 0.95); add('horse_paw', 1, 16.0, 0.9);
const f = 48000; for (let i = 0; i < f; i++) { L[N - 1 - i] *= i / f; R[N - 1 - i] *= i / f; }
console.log('the horses in the car: peak ' + K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1) + ' dBFS; left side rms ' + K.toDb(K.rms(L)).toFixed(1) + ' dBFS');
K.save('work/horses-car_L.wav', L); K.save('work/horses-car_R.wav', R);
