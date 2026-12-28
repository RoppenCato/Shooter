#!/usr/bin/env node
// The ways that open in the longer levels: their listening file (Hank, SD, 2026-12-28).
//     node sfx\wave-16-ways\_listen.js        writes work\ways_L.wav, _R.wav and a WAV a row of the phone page (work\page\wave-16-ways\)
//
//    0 Amber Lake with its song: he throws the lever, the engine starts, its loop takes over at 6 s, and the loft's gate goes up · 13 Silver Stair: the slide takes a drift 9 m from him, and
//   another further down when the roar is over · 24 a bolt, and the gate behind it · 28 the hotel's guest book · 31 the train's cab doors · from 36 each alone and louder.
//   As loud as in the game.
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
const M = set('wave-16-ways'), I = set('wave-15-mine'), A = set('wave-5-lake'), S = set('wave-11-snow'), G = set('wave-13-wells'), T = set('wave-3-train'), H = set('wave-4-hotel'), UP = 1, st = stage(70);
const put = (q, s, v, at, pan, k) => st.add(q.one(s, v), at, q.g(s) * UP * (k === undefined ? 1 : k), pan);
{ // Amber Lake: the lever is 3.5 m from the engine; at 6 s its loop; he walks out into the yard while the gate goes up over him
  bed(st, A.one('lake_bed'), 0, 12.6, A.g('lake_bed') * 0.2 * UP, line([[0, 0], [0.6, 1], [6, 1], [9, 3], [12, 3], [12.6, 0]]));
  { const J = require('../../out/songs/game/songs.json').sounds.song_amber_lake; st.add(loop(K.load('out/music/barrel-run/loop.wav'), 12.6, line([[0, 0], [0.6, 1], [11.4, 1], [12.6, 0]])), 0, J.gain * 0.7071 * UP); }
  const by = near(3.5, 6); put(I, 'lever_throw', 1, 1, 0); put(M, 'engine_start', 1, 1, -0.35, by);
  const run = K.cut(A.one('steam_engine'), 0), n = Math.round(6.6 * SR), y = new Float32Array(n), away = line([[0, 1], [1.6, 1], [4.2, 0.3], [5.6, 0.25], [6.6, 0]]); for (let i = 0; i < n; i++) y[i] = run[i % run.length] * away(i / SR);
  st.add(y, 6, A.g('steam_engine') * by * UP, -0.35); put(M, 'gate_chains', 1, 6, 0.4, near(12, 25)); }
report('the engine at work', st, 6, 7);
{ // Silver Stair: the snow lets go 13 s in; the front reaches the drift by him 5.0 s after that, and the lower one 6.6 s after
  bed(st, K.load('out/wave-11-snow/cliff_wind.wav'), 12.8, 15, S.g('cliff_wind') * UP, line([[0, 0], [0.8, 1], [13.6, 1], [15, 0]]));
  put(S, 'slide_crack', 1, 13.5, 0); put(S, 'slide_run', 1, 13.5, 0); put(M, 'drift_go', 1, 18.5, -0.3, 0.35 + 0.65 * near(9, 25)); put(M, 'drift_go', 1, 20.1, 0.4, 0.35 + 0.65 * near(35, 25)); put(S, 'slide_after', 1, 20.6, 0);
  put(M, 'bolt_draw', 1, 24, 0); put(G, 'gate_open', 1, 24.34, 0, near(2, 20)); }
report('the drift by him', st, 18, 19);
bed(st, H.one('hotel_hush'), 27.6, 3.2, H.g('hotel_hush') * UP, line([[0, 0], [0.4, 1], [2.8, 1], [3.2, 0]])); put(M, 'page_turn', 1, 28.2, 0);
{ const w = line([[0, 0], [0.6, 1], [4.2, 1], [5, 0]]); for (const [n, k] of [['train_bed', 1], ['train_wind', 1]]) { const x = K.load('out/wave-3-train/' + n + '.wav'); st.add(loop(x, 5, w), 31, T.g(n) * UP * k, 0); } st.add(loop(T.one('train_engine'), 5, w), 31, T.g('train_engine') * UP * near(6, 12), 0.2);
  put(M, 'cab_doors', 1, 32.2, 0, near(2, 20)); }
report('the train, before the doors', st, 31, 32); report('the cab doors', st, 32, 34);
let t = 36.5; const at = []; const say = (n) => at.push(t.toFixed(1) + ' ' + n);
for (const [n, len, g] of [['engine_start', 5.6, 0.8], ['gate_chains', 4.5, 0.85], ['drift_go', 2.6, 0.9], ['bolt_draw', 1, 0.8], ['bolt_draw', 1.3, 0.8, 2], ['page_turn', 2.4, 0.75], ['cab_doors', 2.4, 0.8]].map((q) => q)) { const v = n === 'bolt_draw' && at[at.length - 1].includes('bolt') ? 2 : 1; say(n); st.add(M.one(n, v), t, g); t += len; }
console.log('alone: ' + at.join(' · ') + ' · end ' + t.toFixed(1));
st.L = st.L.subarray(0, Math.round(t * SR)); st.R = st.R.subarray(0, Math.round(t * SR)); save('ways', st);
const P = 'work/page/wave-16-ways/'; fs.mkdirSync(P, { recursive: true });
{ const l = K.gain(A.one('steam_engine'), K.toDb(A.g('steam_engine') / M.g('engine_start'))); K.save(P + 'engine_and_gate.wav', K.fade(K.norm(K.mix([[M.one('engine_start'), 0, 0], [l, 5000, 0], [l, 9000, 0], [M.one('gate_chains'), 5000, -3]], 11000), -1), 0, 900)); }
K.save(P + 'drift_go.wav', M.one('drift_go'));
K.save(P + 'bolt_book_doors.wav', K.mix([[M.one('bolt_draw', 1), 0, 0], [M.one('bolt_draw', 2), 1300, 0], [M.one('page_turn'), 2800, 0], [M.one('cab_doors'), 5600, 0]], 7800));
