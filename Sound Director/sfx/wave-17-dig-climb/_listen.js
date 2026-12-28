#!/usr/bin/env node
// Digging and climbing: their listening file (Hank, SD, 2026-12-28).
//     node sfx\wave-17-dig-climb\_listen.js        writes work\dig_L.wav, _R.wav and a WAV a row of the phone page (work\page\wave-17-dig-climb\)
//
//    0 Silver Stair: he walks up to a drift, four blows of the ice axe, the drift goes, he walks through · 7 Bitter Wells' street: he runs at a fence, jumps, over, down; and a second one ·
//   13 Silver Stair: over a rail and down into the snow · from 17 each alone and louder. As loud as in the game until then.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js'), SR = 48000, UP = 1;
function stage(sec) { const N = Math.round(sec * SR), L = new Float32Array(N), R = new Float32Array(N);
  return { L, R, add(x, at, g, pan) { const o = Math.round(at * SR), p = pan || 0, gl = g * Math.min(1, 1 - p), gr = g * Math.min(1, 1 + p); for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * gl; R[o + i] += x[i] * gr; } } }; }
const set = (name) => { const G = JSON.parse(fs.readFileSync(`out/${name}/game/${name}.json`, 'utf8')).sounds; return { one: (s, v) => K.load(`out/${name}/${s}_${v || 1}.wav`), g: (s) => G[s].gain }; };
function bed(st, x, at, sec, g) { for (const [from, r, pan] of [[0, 1, -0.6], [x.length >> 1, 0.94, 0.6]]) { const n = Math.round(sec * SR), y = new Float32Array(n), f = 0.6 * SR; let p = from; for (let i = 0; i < n; i++) { const j = Math.floor(p) % x.length, k = p - Math.floor(p); y[i] = (x[j] + (x[(j + 1) % x.length] - x[j]) * k) * Math.min(1, i / f, (n - 1 - i) / f); p += r; } st.add(y, at, g * UP, pan); } }
const near = (d, reach) => 1 / (1 + (d / reach) ** 2), lv = (st, a, b) => K.toDb(K.rms(st.L.subarray(a * SR, b * SR))).toFixed(1);
const M = set('wave-17-dig-climb'), W = set('wave-1-world'), S = set('wave-11-snow'), Y = set('wave-16-ways'), st = stage(26);
const put = (q, s, v, at, k, pan) => st.add(q.one(s, v), at, q.g(s) * UP * (k === undefined ? 1 : k), pan || 0);
// Silver Stair: the axe is swung 0.2 s before it lands, every 0.62 s; the last blow and the drift fall together
bed(st, K.load('out/wave-11-snow/cliff_wind.wav'), 0, 6.9, S.g('cliff_wind'));
[0.5, 0.88, 1.26].forEach((t, i) => put(S, 'step_snow', 1 + i, t));
for (let k = 0; k < 4; k++) { const t = 1.8 + 0.62 * k; put(S, 'axe_swing', 1 + k % 2, t); put(M, 'dug', 1 + k, t + 0.2, 0.4 + 0.6 * near(1.4, 8)); }
put(Y, 'drift_go', 1, 1.8 + 0.62 * 3 + 0.2, 0.35 + 0.65 * near(1.4, 25));
[5.3, 5.68, 6.06, 6.44].forEach((t, i) => put(S, 'step_snow', 3 + i, t));
// a fence: the jump, his hands on it 0.15 s after, his boots down 0.45 s after that
const fence = (t, v, down, gain, step) => { for (let k = 4; k > 0; k--) step(t - 0.33 * k, k); put(W, 'jump', 1 + v % 2, t); put(M, 'over', v, t + 0.15); down(t + 0.6); for (let k = 1; k < 4; k++) step(t + 0.6 + 0.36 * k, k + 1); };
const dirt = (t, k) => put(W, 'step_dirt', 1 + k % 4, t), snow = (t, k) => put(S, 'step_snow', 1 + k % 6, t), D = (t) => put(W, 'land', 2, t, 0.8), F = (t) => put(S, 'land_snow', 1, t, 0.9);
bed(st, K.load('out/wave-1-ambience/street_golden.wav'), 6.9, 6.2, set('wave-1-ambience').g('street_golden')); fence(8.7, 1, D, 1, dirt); fence(11.3, 2, D, 1, dirt);
bed(st, K.load('out/wave-11-snow/cliff_wind.wav'), 13.1, 4, S.g('cliff_wind')); fence(14.8, 3, F, 1, snow);
console.log('three blows ' + lv(st, 2, 3.8) + ', the fourth with the drift ' + lv(st, 3.86, 4.4) + ', the run ' + lv(st, 7.4, 8.6) + ', over ' + lv(st, 8.85, 9.25) + ', down ' + lv(st, 9.3, 9.5) + ' dBFS');
let t = 17.4; const at = [];
for (const [n, c, g, gap] of [['dug', 4, 0.8, 0.75], ['over', 3, 0.55, 0.85]]) for (let v = 1; v <= c; v++) { at.push(t.toFixed(2) + ' ' + n + ' ' + v); st.add(M.one(n, v), t, g); t += gap; }
console.log('alone: ' + at.join(' · ') + ' · end ' + t.toFixed(1));
const n = Math.round((t + 0.1) * SR), L = st.L.subarray(0, n), R = st.R.subarray(0, n), top = Math.max(K.peakOf(L).peak, K.peakOf(R).peak); console.log('peak ' + K.toDb(top).toFixed(1) + ' dBFS'); if (top > 0.89) throw new Error('too loud: turn UP down');
K.save('work/dig_L.wav', L); K.save('work/dig_R.wav', R);
const P = 'work/page/wave-17-dig-climb/'; fs.mkdirSync(P, { recursive: true });
K.save(P + 'dug.wav', K.mix([1, 2, 3, 4].map((v) => [M.one('dug', v), 750 * (v - 1), 0]).concat([[K.norm(M.one('dug', 1), -1), 3600, 0], [M.one('dug', 2), 4220, 0], [M.one('dug', 3), 4840, 0], [K.gain(M.one('dug', 4), -4), 5460, 0], [K.gain(Y.one('drift_go'), K.toDb(Y.g('drift_go') / M.g('dug')) - 4), 5460, 0]]), 7700).map((x) => x * 0.89));
K.save(P + 'over.wav', K.mix([1, 2, 3].map((v) => [M.one('over', v), 850 * (v - 1), 0]), 2500));
