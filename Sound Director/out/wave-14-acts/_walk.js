#!/usr/bin/env node
// The acts in the great tent: their listening file (Hank, SD, 2026-12-28).
//     node sfx\wave-14-acts\_walk.js        writes work\acts-walk_L.wav, _R.wav and a WAV a row of the phone page (work\page\wave-14-acts\)
//
//    0 he stands two metres from the middle ring, the horses go round (Virgil, AD's gallop()), a lion growls at 5 and at 12 ·
//   16 he is on the balcony and pulls the rope: the curtain, the rings at 16.65, the cheer at 18.2 · from 23 each alone and louder.
// As loud against each other as the game would play them, the song too; all of it 7 dB up.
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


const S = set('wave-12-show'), A = set('wave-14-acts'), UP = db(7), st = stage(46);
{ const song = K.load('out/music/paper-teeth/loop.wav'), whole = line([[0, 0], [0.6, 1], [21, 1], [22.4, 0]]);
  st.add(loop(song, 22.4, whole), 0, 0.26 * 0.7071 * UP); bed(st, S.one('tent_air'), 0, 22.4, S.g('tent_air') * UP, whole); bed(st, S.one('crowd_bed'), 0, 22.4, S.g('crowd_bed') * UP, line([[0, 0], [0.6, 1], [16, 1], [16.6, 0.33], [21, 0.33], [22.4, 0]]));
  // the three horses, each with a copy of her own, for 15.5 s; he stands at (0, 10.1), the ring's middle is (0, 0) and he looks at it
  const mare = A.one('mare_canter'), g = A.g('mare_canter') * UP, n = Math.round(15.5 * SR);
  [0.2, 0.42, 0.72].forEach((late, i) => { const from = ((0.37 * i) % 8) * 0.62 * SR; for (let k = 0; k < n; k++) { const t = k / SR, b = (t / 9.6 + late) * 2 * Math.PI, x = Math.cos(b) * 8.1, z = 10.1 - Math.sin(b) * 8.1, d = Math.hypot(x, z, 1.2), w = near(d, 7) * Math.min(1, t / 0.4, (15.5 - t) / 0.6), p = 0.85 * x / d, v = mare[Math.floor(from + k) % mare.length] * g * w; st.L[k] += v * Math.min(1, 1 - p); st.R[k] += v * Math.min(1, 1 + p); } });
  const put = (q, s, v, at, pan, k) => st.add(q.one(s, v), at, q.g(s) * UP * (k === undefined ? 1 : k), pan);
  put(A, 'lion_growl', 1, 5, -0.6, near(9, 9)); put(A, 'lion_growl', 2, 12, 0.6, near(12, 9));
  put(S, 'show_rope', 1, 16, 0); put(A, 'curtain_up', 1, 16, 0.1); [[16.65, -0.4], [16.95, 0.4], [17.25, 0]].forEach(([t, p], i) => put(S, 'ring_light', i + 1, t, p, 0.45)); put(S, 'crowd_cheer', 1, 18.2, 0); }
report('beside the ring', st, 1, 4); report('the show opens', st, 16, 18);
let t = 23; const at = []; const say = (n) => at.push(t.toFixed(0) + ' ' + n);
say('curtain_up'); st.add(A.one('curtain_up'), t, 0.8); t += 3.3; say('one horse'); st.add(loop(A.one('mare_canter'), 5), t, 0.7); t += 5.5; say('three horses'); [0, 1, 2].forEach((i) => st.add(loop(A.one('mare_canter'), 5, null, null, Math.round(0.37 * i * 0.62 * SR)), t, [0.6, 0.35, 0.35][i], [0, -0.7, 0.7][i])); t += 5.6; say('lion_growl');
for (const v of [1, 2, 3]) { st.add(A.one('lion_growl', v), t, 0.8); t += 1.9; } console.log('alone: ' + at.join(' · ') + ' · end ' + t.toFixed(1));
st.L = st.L.subarray(0, Math.round(t * SR)); st.R = st.R.subarray(0, Math.round(t * SR)); save('acts-walk', st);
// the rows of the phone page: a sound's takes in one file (the page holds 512 files at most)
fs.mkdirSync('work/page/wave-14-acts', { recursive: true }); K.save('work/page/wave-14-acts/curtain_up.wav', A.one('curtain_up')); K.save('work/page/wave-14-acts/mare_canter.wav', loop(A.one('mare_canter'), 9.92));
{ const L = []; let q = 0; for (const v of [1, 2, 3]) { const x = A.one('lion_growl', v); L.push([x, q, 0]); q += x.length / 48 + 600; } K.save('work/page/wave-14-acts/lion_growl.wav', K.mix(L, q - 500)); }
