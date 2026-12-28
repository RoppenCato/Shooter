// The listening files' stage since wave 18 (Hank, SD, 2026-12-28): two speakers, sounds put on it at a second, at the game's own gains, near or far, left or right.
'use strict';
const fs = require('fs'), K = require('../tools/sfxkit.js'), SR = 48000, P = require('./_parts.js');
const near = (d, reach) => 1 / (1 + (d / reach) ** 2);
const env = (pts) => (t) => P.at(pts, t);
function set(name) { const G = JSON.parse(fs.readFileSync(`out/${name}/game/${name}.json`, 'utf8')).sounds, has = (f) => fs.existsSync(`out/${name}/${f}.wav`); return { G, one: (s, v) => K.load(`out/${name}/${has(s + '_' + (v || 1)) ? s + '_' + (v || 1) : s}.wav`), g: (s) => G[s].gain }; }
function stage(sec) { const N = Math.round(sec * SR), L = new Float32Array(N), R = new Float32Array(N);
  const add = (x, at, g, pan) => { const o = Math.round(at * SR), p = typeof pan === 'function' ? pan : () => pan || 0; for (let i = 0; i < x.length && o + i < N; i++) { const q = p(i / SR); L[o + i] += x[i] * g * Math.min(1, 1 - q); R[o + i] += x[i] * g * Math.min(1, 1 + q); } };
  // a loop for `sec` seconds: its loudness, its speed and its place may move
  const loop = (x, at, sec2, g, e, pan, rate, from) => { const n = Math.round(sec2 * SR), y = new Float32Array(n), f = 0.05 * SR; let p = from || 0; for (let i = 0; i < n; i++) { const t = i / SR, j = Math.floor(p) % x.length, k = p - Math.floor(p); y[i] = (x[j] + (x[(j + 1) % x.length] - x[j]) * k) * Math.min(1, i / f, (n - 1 - i) / f) * (e ? e(t) : 1); p += rate || 1; } add(y, at, g, pan); };
  return { L, R, add, loop, put: (q, s, v, at, k, pan) => add(q.one(s, v), at, q.g(s) * (k === undefined ? 1 : k), pan), bed: (q, s, at, sec2, e, k) => { const x = q.one(s), g = q.g(s) * (k || 1); loop(x, at, sec2, g, e, -0.7); loop(x, at, sec2, g, e, 0.7, 0.94, x.length / 2); },
    pair: (q, s, at, k) => { add(q.one(s, 1), at, q.g(s) * (k || 1), -1); add(q.one(s, 2), at, q.g(s) * (k || 1), 1); },
    level: (a, b) => K.toDb(Math.max(K.rms(L.subarray(a * SR, b * SR)), K.rms(R.subarray(a * SR, b * SR)))).toFixed(1),
    // written as work\<name>_L.wav, _R.wav; kept under -1 dBFS and said so if it had to be turned down
    save(name, end) { const n = Math.round(end * SR), l = L.subarray(0, n), r = R.subarray(0, n), p = Math.max(K.peakOf(l).peak, K.peakOf(r).peak), k = p > 0.88 ? 0.88 / p : 1; for (const x of [l, r]) for (let i = 0; i < x.length; i++) x[i] *= k; K.save(`work/${name}_L.wav`, l); K.save(`work/${name}_R.wav`, r); console.log(`${name}: ${end.toFixed(1)} s, peak ${K.toDb(p).toFixed(1)} dBFS${k < 1 ? ', turned down ' + (-K.toDb(k)).toFixed(1) + ' dB' : ''}`); } }; }
// the sounds alone, one after the other: rows of [set, name, files, gain, seconds between]; says when each comes
function alone(st, t, rows) { const said = []; for (const [q, name, count, g, gap] of rows) { const m = Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'); said.push(m + ' ' + name); if (q.G[name].pair) { st.pair(q, name, t, g / q.g(name)); t += gap; continue; } for (let v = 1; v <= count; v++) { let x = q.one(name, v); if (q.G[name].loop) x = K.fade(K.cut(x, 0, gap * 1000 - 200), 60, 300); st.add(x, t, g); t += gap; } } console.log('alone: ' + said.join(' · ') + ' · end ' + t.toFixed(1)); return t; }
module.exports = { K, SR, P, near, env, set, stage, alone };
