#!/usr/bin/env node
// The hotel's rooms: their listening files (Hank, SD, 2026-12-27).   node sfx\wave-4-hotel\_rooms.js
//
// work\hotel-rooms_L.wav, _R.wav (74 s):
//   First as loud as the game would play it (it is quiet: turn it up):
//      0 to 12 s   the cellar: walking up to the steam engine (nearest 5 to 8 s) and away
//     12 to 24 s   the lobby: the clock (in the game since the 27th) and the hearth (nearest 18 to 21 s)
//     24 to 34 s   the winter garden: the pond (nearest 28 to 31 s)
//     34 to 40 s   the games room: a shot into the billiard table at 35.0 and at 37.5; the balls knock
//   Then every sound alone and far louder:
//     41 the steam engine · 50 the pond · 59 the hearth · 70, 71, 72 the billiard balls
// And a WAV for every row of the phone page (work\page\wave-4-hotel\).
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-4-hotel/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-4-hotel.json', 'utf8')).sounds;
const T = JSON.parse(fs.readFileSync('out/wave-6-things/game/wave-6-things.json', 'utf8')).sounds;
const k = (d, reach) => 1 / (1 + (d / reach) * (d / reach));          // the game's fall with distance: a seventh at 2.45 reaches
const one = (name, v) => K.load(SET + name + '_' + (v || 1) + '.wav');
const SR = 48000;
function stage(S) {
  const N = S * SR, L = new Float32Array(N), R = new Float32Array(N);
  const add = (x, atS, g, l, r) => { const o = Math.round(atS * SR); for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * g * (l === undefined ? 1 : l); R[o + i] += x[i] * g * (r === undefined ? 1 : r); } };
  return { N, L, R, add };
}
function twice(name, s, env) {
  const x = one(name), y = K.rate(x, 0.94), half = Math.floor(y.length / 2), n = Math.round(s * SR), l = new Float32Array(n), r = new Float32Array(n), f = 24000;
  for (let i = 0; i < n; i++) { const e = Math.min(1, i / f, (n - 1 - i) / f) * (env ? env(i / SR) : 1); l[i] = x[i % x.length] * e; r[i] = y[(i + half) % y.length] * e; }
  return [l, r];
}
function loop(name, s, env) { const x = one(name), n = Math.round(s * SR), y = new Float32Array(n), f = 12000; for (let i = 0; i < n; i++) y[i] = x[i % x.length] * Math.min(1, i / f, (n - 1 - i) / f) * (env ? env(i / SR) : 1); return y; }
const line = (pts) => (t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };

{
  const S = 74, { L, R, add } = stage(S), pair = ([l, r], atS, g) => { add(l, atS, g, 1, 0); add(r, atS, g, 0, 1); };
  // the house's own air under it: the cellar 0.6, the rooms 1
  pair(twice('hotel_hush', 40, line([[0, 0.6], [11.5, 0.6], [12.5, 1], [40, 1]])), 0, G.hotel_hush.gain);
  const eng = line([[0, 14], [5, 2], [8, 2], [12, 12]]);
  add(loop('hotel_engine', 12, (t) => k(eng(t), 4)), 0, G.hotel_engine.gain, 1, 0.7);
  add(loop('clock_tick', 12), 12, G.clock_tick.gain * k(5, 7), 0.5, 1);
  const fire = line([[0, 9], [2, 9], [6, 1.5], [9, 1.5], [12, 8]]);
  add(loop('hearth_fire', 12, (t) => k(fire(t), 2.5)), 12, G.hearth_fire.gain, 1, 0.6);
  const pond = line([[0, 8], [4, 1], [7, 1], [10, 7]]);
  add(loop('garden_pond', 10, (t) => k(pond(t), 2.5)), 24, G.garden_pond.gain, 0.7, 1);
  const shot = K.load('out/wave-1-guns/revolver_shot_1.wav'), wood = (v) => K.load('out/wave-6-things/worn_wood_' + v + '.wav');
  add(shot, 35.0, 1); add(wood(1), 35.02, T.worn_wood.gain * k(5, 16)); add(one('billiard_balls', 3), 35.04, G.billiard_balls.gain * k(5, 16), 1, 0.7);
  add(shot, 37.5, 1); add(wood(3), 37.52, T.worn_wood.gain * k(5, 16)); add(one('billiard_balls', 2), 37.54, G.billiard_balls.gain * k(5, 16), 0.7, 1);
  const seg = (a, b) => K.toDb(K.rms(L.subarray(a * SR, b * SR))).toFixed(1);
  console.log('as the game plays it: peak ' + K.toDb(Math.max(K.peakOf(L.subarray(0, 40 * SR)).peak, K.peakOf(R.subarray(0, 40 * SR)).peak)).toFixed(1) + ' dBFS (the shot). Left side, rms dBFS: at the engine ' + seg(5, 8) + ', the lobby far from the hearth ' + seg(12.5, 14) + ', at the hearth ' + seg(18, 21) + ', at the pond ' + seg(28, 31) + ', the garden far from it ' + seg(24, 25));
  add(loop('hotel_engine', 8.5), 41, 0.6); add(loop('garden_pond', 8.5), 50, 0.5); add(loop('hearth_fire', 10.5), 59, 0.75);
  for (let v = 1; v <= 3; v++) add(one('billiard_balls', v), 69 + v, 0.6);
  console.log('with each alone: peak ' + K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1) + ' dBFS');
  K.save('work/hotel-rooms_L.wav', L); K.save('work/hotel-rooms_R.wav', R);
}
fs.mkdirSync('work/page/wave-4-hotel', { recursive: true });
for (const [name, s] of [['hotel_engine', 12], ['garden_pond', 16], ['hearth_fire', 20]]) K.save(`work/page/wave-4-hotel/${name}.wav`, loop(name, s));
for (let v = 1; v <= 3; v++) K.save(`work/page/wave-4-hotel/billiard_balls_${v}.wav`, one('billiard_balls', v));
