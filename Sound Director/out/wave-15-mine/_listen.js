#!/usr/bin/env node
// The mine under Lantern Gulch: its listening file (Hank, SD, 2026-12-28).
//     node sfx\wave-15-mine\_listen.js        writes work\mine_L.wav, _R.wav and a WAV a row of the phone page (work\page\wave-15-mine\)
//
//    0 he goes into the mine, the song steps back to half · 11 a match, the fuse, and he runs · 17 the charge goes off 14 m behind him and the rock
//   comes down · 23 a lever, twice · from 28 each alone and louder. As loud against each other as in the game, all of it 3 dB up.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js'), SR = 48000;
const db = K.lin;
function stage(sec) { const N = Math.round(sec * SR), L = new Float32Array(N), R = new Float32Array(N);
  return { L, R, add(x, at, g, pan, rx) { const o = Math.round(at * SR), p = pan || 0, gl = g * Math.min(1, 1 - p), gr = g * Math.min(1, 1 + p); for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * gl; R[o + i] += (rx ? rx[i] : x[i]) * gr; } } }; }
const set = (name) => { const G = JSON.parse(fs.readFileSync(`out/${name}/game/${name}.json`, 'utf8')).sounds; return { G, one: (s, v) => K.load(`out/${name}/${s}_${v || 1}.wav`), g: (s) => G[s].gain }; };
const line = (pts) => (t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
// a loop for `sec` seconds, its loudness and its speed moving
function loop(x, sec, env, rate, from) { const n = Math.round(sec * SR), y = new Float32Array(n), f = 0.12 * SR; let p = from || 0; for (let i = 0; i < n; i++) { const t = i / SR, j = Math.floor(p) % x.length, k = p - Math.floor(p); y[i] = (x[j] + (x[(j + 1) % x.length] - x[j]) * k) * Math.min(1, i / f, (n - 1 - i) / f) * (env ? env(t) : 1); p += rate ? rate(t) : 1; } return y; }
const bed = (st, x, at, sec, g, env) => { st.add(loop(x, sec, env), at, g, -0.6); st.add(loop(x, sec, env, () => 0.94, x.length / 2), at, g, 0.6); };
const near = (d, reach) => 1 / (1 + (d / reach) ** 2);
const report = (name, st, a, b) => { const s = (x) => K.toDb(K.rms(x.subarray(a * SR, b * SR))); console.log(name.padEnd(34) + ' left ' + s(st.L).toFixed(1) + '  right ' + s(st.R).toFixed(1) + ' dBFS'); };
function save(name, st) { const p = Math.max(K.peakOf(st.L).peak, K.peakOf(st.R).peak); console.log(name + ': peak ' + K.toDb(p).toFixed(1) + ' dBFS'); if (p > 0.89) { const k = 0.89 / p; for (const x of [st.L, st.R]) for (let i = 0; i < x.length; i++) x[i] *= k; } K.save(`work/${name}_L.wav`, st.L); K.save(`work/${name}_R.wav`, st.R); }



const M = set('wave-15-mine'), B = set('wave-9-bosses'), W = set('wave-10-weapons'), UP = db(3), st = stage(62), SONG = require('../../out/songs/game/songs.json').sounds.song_lantern_gulch.gain;
{ const song = K.load('out/music/short-fuse/loop.wav'), whole = line([[0, 0], [0.5, 1], [2, 1], [5, 0.5], [26.5, 0.5], [27.8, 0]]);
  st.add(loop(song, 27.8, whole), 0, SONG * 0.7071 * UP); bed(st, M.one('mine_air'), 0, 27.8, M.g('mine_air') * UP, line([[0, 0], [1.5, 0.1], [5, 1], [26.5, 1], [27.8, 0]]));
  const put = (q, s, v, at, pan, k) => st.add(q.one(s, v), at, q.g(s) * UP * (k === undefined ? 1 : k), pan), far = near(14, 25);
  put(W, 'dynamite_match', 1, 11, 0); { const f = loop(B.one('boss_fuse'), 5.6, line([[0, 1], [1.2, 0.8], [4, 0.14], [5.6, 0.08]])); st.add(f, 11.4, B.g('boss_fuse') * UP, 0.2); }
  put(B, 'boss_blast', 1, 17, 0.2, far); put(M, 'rock_fall', 1, 17, 0.2, far); put(M, 'lever_throw', 1, 23, 0); put(M, 'lever_throw', 2, 25, 0); }
report('in the mine', st, 6, 10); report('the rock', st, 17, 20);
let t = 28; const at = []; const say = (n) => at.push(t.toFixed(0) + ' ' + n);
{ const N = 14, air = M.one('mine_air'); say('mine_air'); bed(st, air, t, N, 0.55, line([[0, 0], [0.5, 1], [N - 1, 1], [N, 0]])); t += N + 0.5; }
say('rock_fall'); st.add(M.one('rock_fall'), t, 0.85); t += 4.5; say('lever_throw'); for (const v of [1, 2, 1]) { st.add(M.one('lever_throw', v), t, 0.8); t += 1.4; } console.log('alone: ' + at.join(' · ') + ' · end ' + t.toFixed(1));
st.L = st.L.subarray(0, Math.round(t * SR)); st.R = st.R.subarray(0, Math.round(t * SR)); save('mine', st);
fs.mkdirSync('work/page/wave-15-mine', { recursive: true }); K.save('work/page/wave-15-mine/mine_air.wav', M.one('mine_air')); K.save('work/page/wave-15-mine/rock_fall.wav', M.one('rock_fall'));
K.save('work/page/wave-15-mine/lever_throw.wav', K.mix([[M.one('lever_throw', 1), 0, 0], [M.one('lever_throw', 2), 1400, 0]], 2150));
