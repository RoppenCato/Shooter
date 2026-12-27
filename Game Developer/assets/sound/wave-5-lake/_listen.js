#!/usr/bin/env node
// The lake village's listening files (Hank, SD, 2026-12-27).   node sfx\wave-5-lake\_listen.js
//
// 1. A morning in the village, every sound as loud as the game would play it (work\lake-walk_L.wav, _R.wav, 84 s):
//     0 to  8 s   the shore at first light: the lake, a bird at 3 and at 6.5
//     8 to 13 s   out onto a wooden bridge: eight steps
//    13 to 18 s   down into the shallows: eight wading steps
//    18 to 25 s   the deep: five strokes
//    25 to 30 s   an outlaw fires twice from a bridge, each ball strikes the water (25.2, 26.6); your shot (28.0),
//                 and he goes off the bridge into the lake (28.9)
//    30 to 36 s   wading out, four steps, and boards again, four
//    36 to 47 s   past the water wheel: from 16 m to 2 m (41 to 43 s) and on
//    47 to 71 s   into the brewery: the lake stays outside. The steam engine (from 49, nearest 53 to 57), steam let
//                 off (54.5 and 63.0), a copper on the boil (nearest 60 to 65), a barrel rolled (66.5 to 69.4) and
//                 set down (69.5)
//    71 to 76 s   out again: the lake, a bird (73.0)
//    76 to 84 s   a jump from the landing stage into the lake (76.5), three strokes
// 2. Every sound alone and far louder than the game plays it (work\lake-each_L.wav, _R.wav, 84 s):
//     0 the lake · 11, 13.5, 16, 20 the four birds (lark, sparrow, dove, crow) · 24 five wading steps ·
//    27.5 four strokes · 33.5, 35.5 a man into the water · 37.5 three balls in the water · 40.5 the water wheel ·
//    50 the steam engine · 59 the copper · 68, 70 steam let off · 72.5 four steps on a bridge ·
//    75, 76, 77 a barrel set down · 78.5 a barrel rolling
// 3. A WAV for every row of the phone page (work\page\wave-5-lake\).
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-5-lake/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-5-lake.json', 'utf8')).sounds;
const k = (d, reach) => 1 / (1 + (d / reach) * (d / reach));
const one = (name, v) => K.load(SET + name + '_' + (v || 1) + '.wav');
const SR = 48000;
function stage(S) {
  const N = S * SR, L = new Float32Array(N), R = new Float32Array(N);
  const add = (x, atS, g, l, r) => { const o = Math.round(atS * SR); for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * g * (l === undefined ? 1 : l); R[o + i] += x[i] * g * (r === undefined ? 1 : r); } };
  return { N, L, R, add };
}
// a bed as the game is asked to play it: two copies, one to the left, one to the right half the loop in and 6 in 100 slower
function twice(name, s, env) {
  const x = one(name), y = K.rate(x, 0.94), half = Math.floor(y.length / 2), n = Math.round(s * SR), l = new Float32Array(n), r = new Float32Array(n), f = 24000;
  for (let i = 0; i < n; i++) { const e = Math.min(1, i / f, (n - 1 - i) / f) * (env ? env(i / SR) : 1); l[i] = x[i % x.length] * e; r[i] = y[(i + half) % y.length] * e; }
  return [l, r];
}
// a loop for s seconds; env(t) gives its loudness along the way
function loop(name, s, env) { const x = one(name), n = Math.round(s * SR), y = new Float32Array(n), f = 12000; for (let i = 0; i < n; i++) y[i] = x[i % x.length] * Math.min(1, i / f, (n - 1 - i) / f) * (env ? env(i / SR) : 1); return y; }
// a line through points [[t, value], ...]
const line = (pts) => (t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };

// ---- 1. the morning, at the game's gains
{
  const S = 84, { L, R, add } = stage(S), pair = ([l, r], atS, g) => { add(l, atS, g, 1, 0); add(r, atS, g, 0, 1); };
  pair(twice('lake_bed', S, line([[0, 1], [47, 1], [48.5, 0.15], [70.5, 0.15], [72, 1], [84, 1]])), 0, G.lake_bed.gain);
  [[3, 1, 0.9, 1, 0.33], [6.5, 3, 0.7, 0.33, 1], [15.5, 2, 0.8, 0.33, 1], [22, 4, 0.6, 1, 0.33], [33, 1, 0.7, 0.33, 1], [40, 3, 0.9, 1, 0.33], [52, 2, 0.25, 1, 0.5], [73, 4, 0.9, 0.33, 1], [80, 1, 0.7, 1, 0.33]].forEach(([t, v, g, l, r]) => add(one('lake_bird', v), t, G.lake_bird.gain * g, l, r));
  for (let i = 0; i < 8; i++) add(one('step_bridge', 1 + (i * 3) % 4), 8.3 + i * 0.52, G.step_bridge.gain);
  for (let i = 0; i < 8; i++) add(one('step_water', 1 + (i * 2) % 5), 13.2 + i * 0.6, G.step_water.gain);
  for (let i = 0; i < 5; i++) add(one('swim_stroke', 1 + (i * 3) % 4), 18.4 + i * 1.3, G.swim_stroke.gain);
  const shot = K.load('out/wave-1-guns/revolver_shot_1.wav');
  add(shot, 25.0, 0.22, 0.6, 1); add(one('ball_water', 1), 25.2, G.ball_water.gain * k(3, 16), 1, 0.5);
  add(shot, 26.4, 0.22, 0.6, 1); add(one('ball_water', 3), 26.6, G.ball_water.gain * k(2, 16), 0.6, 1);
  add(shot, 28.0, 1); add(one('splash_in', 2), 28.9, G.splash_in.gain * k(22, 30), 0.5, 1);
  for (let i = 0; i < 4; i++) add(one('step_water', 1 + (i * 3 + 1) % 5), 30.6 + i * 0.6, G.step_water.gain);
  for (let i = 0; i < 4; i++) add(one('step_bridge', 1 + (i + 1) % 4), 33.2 + i * 0.52, G.step_bridge.gain);
  const dist = line([[0, 16], [5, 2], [7, 2], [11, 18]]);
  add(loop('water_wheel', 11, (t) => k(dist(t), 6)), 36, G.water_wheel.gain, 1, 0.6);
  const eng = line([[0, 14], [4, 2.5], [8, 2.5], [13, 9], [22, 9]]);
  add(loop('steam_engine', 22, (t) => k(eng(t), 6)), 49, G.steam_engine.gain, 0.7, 1);
  add(one('steam_off', 1), 54.5, G.steam_off.gain * k(5, 12), 1, 0.5); add(one('steam_off', 2), 63.0, G.steam_off.gain * k(8, 12), 0.5, 1);
  const cop = line([[0, 9], [3, 1.5], [8, 1.5], [12, 10]]);
  add(loop('copper_boil', 12, (t) => k(cop(t), 4)), 57, G.copper_boil.gain, 1, 0.7);
  add(loop('barrel_roll', 2.9), 66.5, G.barrel_roll.gain * k(3, 12)); add(one('barrel_set', 2), 69.5, G.barrel_set.gain * k(3, 12));
  add(one('splash_in', 1), 76.5, G.splash_in.gain);
  for (let i = 0; i < 3; i++) add(one('swim_stroke', 1 + (i + 2) % 4), 78.4 + i * 1.3, G.swim_stroke.gain);
  const seg = (a, b) => K.toDb(K.rms(L.subarray(a * SR, b * SR))).toFixed(1);
  console.log('the morning: peak ' + K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1) + ' dBFS (the shot). Left side, rms dBFS: the shore ' + seg(0, 8) + ', the bridge ' + seg(8, 13) + ', wading ' + seg(13, 18) + ', swimming ' + seg(18, 25) + ', at the wheel ' + seg(41, 43) + ', at the engine ' + seg(53, 57) + ', at the copper ' + seg(60, 65) + ', indoors far from all ' + seg(69, 70.4));
  K.save('work/lake-walk_L.wav', L); K.save('work/lake-walk_R.wav', R);
}

// ---- 2. each alone
{
  const S = 84, { L, R, add } = stage(S), pair = ([l, r], atS, g) => { add(l, atS, g, 1, 0); add(r, atS, g, 0, 1); };
  pair(twice('lake_bed', 10), 0, 0.6);
  [11, 13.5, 16, 20].forEach((t, n) => add(one('lake_bird', n + 1), t, 0.45, n % 2 ? 0.4 : 1, n % 2 ? 1 : 0.4));
  for (let i = 0; i < 5; i++) add(one('step_water', i + 1), 24 + i * 0.6, 0.6);
  for (let i = 0; i < 4; i++) add(one('swim_stroke', i + 1), 27.5 + i * 1.45, 0.6);
  add(one('splash_in', 1), 33.5, 0.7); add(one('splash_in', 2), 35.5, 0.7);
  for (let i = 0; i < 3; i++) add(one('ball_water', i + 1), 37.5 + i * 0.9, 0.6);
  add(loop('water_wheel', 9), 40.5, 0.55); add(loop('steam_engine', 8.5), 50, 0.55); add(loop('copper_boil', 8.5), 59, 0.4);
  add(one('steam_off', 1), 68, 0.55); add(one('steam_off', 2), 70, 0.55);
  for (let i = 0; i < 4; i++) add(one('step_bridge', i + 1), 72.5 + i * 0.55, 0.6);
  for (let i = 0; i < 3; i++) add(one('barrel_set', i + 1), 75 + i, 0.6);
  add(loop('barrel_roll', 5), 78.5, 0.55);
  console.log('each alone: peak ' + K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1) + ' dBFS');
  K.save('work/lake-each_L.wav', L); K.save('work/lake-each_R.wav', R);
}

// ---- 3. the page's files: a bed as two copies (30 s), a loop three or four rounds long, every single as it is
fs.mkdirSync('work/page/wave-5-lake', { recursive: true });
{ const [l, r] = twice('lake_bed', 30); K.save('work/page/wave-5-lake/lake_bed_L.wav', l); K.save('work/page/wave-5-lake/lake_bed_R.wav', r); }
for (const [name, s] of [['water_wheel', 16], ['steam_engine', 12], ['copper_boil', 16], ['barrel_roll', 7.2]]) K.save(`work/page/wave-5-lake/${name}.wav`, loop(name, s));
for (const [name, n] of [['lake_bird', 4], ['step_water', 5], ['swim_stroke', 4], ['splash_in', 2], ['ball_water', 3], ['steam_off', 2], ['step_bridge', 4], ['barrel_set', 3]]) for (let v = 1; v <= n; v++) K.save(`work/page/wave-5-lake/${name}_${v}.wav`, one(name, v));
