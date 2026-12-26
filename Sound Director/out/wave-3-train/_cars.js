#!/usr/bin/env node
// A listening file for the new cars' sounds (Hank, SD, 2026-12-26).   node sfx\wave-3-train\_cars.js
//   work\train-cars_L.wav, _R.wav   24 s, every sound at the gain the game would play it:
//     0 to 12 s    in the dining car, 1.5 m from a laid table: the bed, the glasses jumping at each rail joint
//                  (car_rattle, reach 4 m); at 4.0, 6.0 and 7.2 s his own shot and a plate breaking 0.15 s after it
//     12 to 24 s   in the saloon car, 3 m from the bar and 5 m from the piano: the bed, the bottles at the bar;
//                  at 15.0, 17.5 and 20.0 s his own shot and the piano hit 0.15 s after it (reach 16 m)
// Inside a car the wind is at 0.08 of its gain; the engine is too far off here to count.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-3-train/', WORK = 'work/sfx/wave-3-train/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-3-train.json', 'utf8')).sounds;
const k = (d, reach) => 1 / (1 + (d / reach) * (d / reach));
const bedL = K.load(WORK + 'train_bed_L.wav'), bedR = K.load(WORK + 'train_bed_R.wav'), windL = K.load(WORK + 'train_wind_L.wav'), windR = K.load(WORK + 'train_wind_R.wav');
const mono = (name, v) => K.load(SET + name + '_' + v + '.wav'), rattle = mono('car_rattle', 1), shot = K.load('out/wave-1-guns/revolver_shot_1.wav');
const S = 24, N = S * 48000, L = new Float32Array(N), R = new Float32Array(N);
const add = (x, atS, g) => { const o = Math.round(atS * 48000); for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * g; R[o + i] += x[i] * g; } };
for (let i = 0; i < N; i++) {
  const t = i / 48000, gr = G.car_rattle.gain * (t < 12 ? k(1.5, 4) : k(3, 4)), r = rattle[i % rattle.length] * gr;     // the bed and the rattle start together: one clock
  L[i] = bedL[i % bedL.length] * G.train_bed.gain + windL[i % windL.length] * G.train_wind.gain * 0.08 + r;
  R[i] = bedR[i % bedR.length] * G.train_bed.gain + windR[i % windR.length] * G.train_wind.gain * 0.08 + r;
}
[4.0, 6.0, 7.2].forEach((s, n) => { add(shot, s, 1); add(mono('smash_plate', n + 1), s + 0.15, G.smash_plate.gain * k(4, 16)); });
[15.0, 17.5, 20.0].forEach((s, n) => { add(shot, s, 1); add(mono('piano_hit', n + 1), s + 0.15, G.piano_hit.gain * k(5, 16)); });
const f = 48000; for (let i = 0; i < f; i++) { L[N - 1 - i] *= i / f; R[N - 1 - i] *= i / f; }
const seg = (a, b) => K.toDb(K.rms(L.subarray(a * 48000, b * 48000))).toFixed(1);
console.log('the cars: peak ' + K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1) + ' dBFS (the shot); left side rms: dining car before the shots ' + seg(0, 4) + ', saloon car before the shots ' + seg(12, 15) + ' dBFS');
K.save('work/train-cars_L.wav', L); K.save('work/train-cars_R.wav', R);
