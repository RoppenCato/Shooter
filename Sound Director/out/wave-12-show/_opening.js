#!/usr/bin/env node
// The show's first seconds: the rope, the curtain, the rings, the cheer, and the clown's laugh at 5.2 s, after the cheer (Robin, 2026-12-28;
// the file that had both moments is in out\_archive\clown-laugh-two-moments-2026-12-28\). Hank, SD.
//     node sfx\wave-12-show\_opening.js        writes work\opening_L.wav, _R.wav
// Every sound at the game's own time and gain (Wade, GD's), as heard on the band's balcony; all of it 5 dB up.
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



const S = set('wave-12-show'), A = set('wave-14-acts'), B = set('wave-9-bosses'), UP = db(5), ONE = 9.5, st = stage(ONE + 1);
{ const song = K.load('out/music/paper-teeth/loop.wav'), whole = line([[0, 0], [0.4, 1], [ONE - 0.8, 1], [ONE, 0]]);
  st.add(loop(song, ONE, whole), 0, 0.26 * 0.7071 * UP); bed(st, S.one('tent_air'), 0, ONE, S.g('tent_air') * UP, whole); }
[5.2].forEach((laugh, i) => { const t = 0.8 + i * ONE, put = (q, s, v, at, pan, k) => st.add(q.one(s, v), t + at, q.g(s) * UP * (k === undefined ? 1 : k), pan);
  put(S, 'show_rope', 1, 0, 0); put(A, 'curtain_up', 1, 0, 0.1); [[0.65, -0.4], [0.95, 0.4], [1.25, 0]].forEach(([at, p], n) => put(S, 'ring_light', n + 1, at, p, 0.45));
  put(S, 'crowd_cheer', 1, 2.2, 0); put(B, 'boss_laugh', 1, laugh, 0.1, 0.7); });
st.L = st.L.subarray(0, Math.round((ONE) * SR)); st.R = st.R.subarray(0, Math.round((ONE) * SR)); save('opening', st);
