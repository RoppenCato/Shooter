#!/usr/bin/env node
// Two listening files for the train (Hank, SD, 2026-12-26).   node sfx\wave-3-train\_scene.js
//   work\train-ride_L.wav, _R.wav    a ride from the caboose to the engine, 48 s, every sound at the gain the game would
//                                    play it (the gains in out\wave-3-train\game\wave-3-train.json and the rules below)
//   work\train-each_L.wav, _R.wav    every sound on its own, loud, one after the other
// The rules the ride plays by are the ones written for Wade, GD in NOTES.md ("How the game plays it"):
//   train_bed    its gain, everywhere
//   train_wind   its gain x (0.08 + 0.92 x open)                       open: 0 inside a car, 1 in the open
//   train_engine its gain x k(d, 18) x (0.6 + 0.4 x open)              d: metres to the engine; k = 1 / (1 + (d / reach)^2)
//   train_whistle its gain x (0.3 + 0.7 x k(d, 60))
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-3-train/', WORK = 'work/sfx/wave-3-train/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-3-train.json', 'utf8')).sounds;
const k = (d, reach) => 1 / (1 + (d / reach) * (d / reach));
const line = (pts) => (t) => { let i = 0; while (i < pts.length - 1 && t >= pts[i + 1][0]) i++; if (i >= pts.length - 1) return pts[pts.length - 1][1]; const [t0, v0] = pts[i], [t1, v1] = pts[i + 1]; return t <= t0 ? v0 : v0 + (v1 - v0) * (t - t0) / (t1 - t0); };
const bedL = K.load(WORK + 'train_bed_L.wav'), bedR = K.load(WORK + 'train_bed_R.wav'), windL = K.load(WORK + 'train_wind_L.wav'), windR = K.load(WORK + 'train_wind_R.wav');
const mono = (name, v) => K.load(SET + name + '_' + v + '.wav');
const engine = mono('train_engine', 1), shot = K.load('out/wave-1-guns/revolver_shot_1.wav');
const save = (name, L, R) => { K.save('work/' + name + '_L.wav', L); K.save('work/' + name + '_R.wav', R); };
const add = (L, R, x, atS, g) => { const o = Math.round(atS * 48000); for (let i = 0; i < x.length && o + i < L.length; i++) { L[o + i] += x[i] * g; R[o + i] += x[i] * g; } };

// ---- the ride ----------------------------------------------------------------------------------------------------
{
  const S = 48, N = S * 48000, L = new Float32Array(N), R = new Float32Array(N);
  const open = line([[0, 0], [10, 0], [11.5, 1], [20, 1], [21.5, 0], [30, 0], [30.4, 1], [32.6, 1], [33, 0], [36, 0], [37, 1]]);   // caboose, roofs, a car, a platform, a car, the tender
  const dist = line([[0, 75], [10, 72], [20, 50], [30, 32], [36, 20], [41, 6], [48, 6]]);
  for (let i = 0; i < N; i++) {
    const t = i / 48000, o = open(t), d = dist(t);
    const gw = G.train_wind.gain * (0.08 + 0.92 * o), ge = G.train_engine.gain * k(d, 18) * (0.6 + 0.4 * o), e = engine[i % engine.length] * ge;
    L[i] = bedL[i % bedL.length] * G.train_bed.gain + windL[i % windL.length] * gw + e;
    R[i] = bedR[i % bedR.length] * G.train_bed.gain + windR[i % windR.length] * gw + e;
  }
  const wh = (v, atS) => add(L, R, mono('train_whistle', v), atS, G.train_whistle.gain * (0.3 + 0.7 * k(dist(atS), 60)));
  wh(1, 0.6);                                                                       // the level starts: one long blast, from 75 m
  add(L, R, shot, 15.0, 1);                                                         // on a roof: his own shot
  add(L, R, mono('fell_off', 1), 15.9, G.fell_off.gain * (0.25 + 0.75 * k(12, 16)));  // and an outlaw comes off the next roof, 12 m on
  for (let s = 22.2, n = 0; s < 29.8; s += 0.45, n++) add(L, R, K.load('out/wave-1-world/step_planks_' + (1 + n % 4) + '.wav'), s, 0.16);   // his own steps down a car
  add(L, R, mono('coupling', 1), 31.2, G.coupling.gain);                            // across the plate to the next car
  for (let s = 33.3, n = 0; s < 35.9; s += 0.45, n++) add(L, R, K.load('out/wave-1-world/step_planks_' + (1 + (n + 2) % 4) + '.wav'), s, 0.16);
  wh(2, 39.0);                                                                      // close to the engine: two short blasts
  add(L, R, shot, 42.6, 1); add(L, R, shot, 43.2, 1);                               // the fight at the engine
  add(L, R, mono('fell_off', 2), 44.0, G.fell_off.gain * (0.25 + 0.75 * k(5, 16)));
  const f = 48000; for (let i = 0; i < f; i++) { L[N - 1 - i] *= i / f; R[N - 1 - i] *= i / f; }
  const pk = Math.max(K.peakOf(L).peak, K.peakOf(R).peak);
  console.log('the ride: peak ' + K.toDb(pk).toFixed(1) + ' dBFS (the shot); rms every 4 s (left):' + Array.from({ length: 12 }, (_, j) => ' ' + K.toDb(K.rms(L.subarray(j * 4 * 48000, (j + 1) * 4 * 48000))).toFixed(0)).join(''));
  save('train-ride', L, R);
}
// ---- every sound on its own ----------------------------------------------------------------------------------------
{
  const S = 46, N = S * 48000, L = new Float32Array(N), R = new Float32Array(N);
  const lay = (xl, xr, atS, lenS, g) => { const o = Math.round(atS * 48000), n = Math.round(lenS * 48000), f = 9600; for (let i = 0; i < n; i++) { const e = Math.min(1, i / f, (n - i) / f); L[o + i] += xl[i % xl.length] * g * e; R[o + i] += xr[i % xr.length] * g * e; } };
  lay(bedL, bedR, 0, 10, 1); lay(windL, windR, 11, 8, 1); lay(engine, engine, 20, 7, 0.7);
  let t = 28; for (const v of [1, 2, 3]) { add(L, R, mono('train_whistle', v), t, 0.6); t += 3.2; }
  for (const v of [1, 2]) { add(L, R, mono('fell_off', v), t, 0.8); t += 2; }
  for (const v of [1, 2, 3]) { add(L, R, mono('coupling', v), t, 0.7); t += 1.2; }
  console.log('each on its own: ends at ' + t.toFixed(1) + ' s; peak ' + K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1) + ' dBFS');
  save('train-each', L.subarray(0, Math.round((t + 0.3) * 48000)), R.subarray(0, Math.round((t + 0.3) * 48000)));
}
