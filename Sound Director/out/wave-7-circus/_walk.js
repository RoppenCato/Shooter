#!/usr/bin/env node
// The papercut circus: its listening file (Hank, SD, 2026-12-27).   node sfx\wave-7-circus\_walk.js
//
// work\circus-walk_L.wav, _R.wav (112 s):
//   First as loud as the game would play it (it is quiet: turn it up):
//      0 to 10 s   past a machine: the clockwork (nearest 4 to 6 s)
//     10 to 22 s   the carousel turning (nearest 14 to 17 s)
//     22 to 34 s   the big wheel (nearest 26 to 30 s)
//     34 to 48 s   inside the big tent, the canvas on both sides
//     49, 50.3, 51.6      a shot through a card beast, three times
//     54, 55.2, 56.4, 57.6    the shooting gallery: three targets, then all of them down (58.4)
//     62, 63.5     a card man snaps up, left, then right
//   Then every sound alone and far louder:
//     66 the clockwork · 73 the carousel · 82 the big wheel · 95 the canvas · 104, 104.6, 105.2 card ·
//     106, 107, 108 targets · 109 the prize · 111, 111.6 the card man
// The barrel organ is not in it: three versions of it are for Robin to pick from (music\circus\).
// And a WAV for every row of the phone page (work\page\wave-7-circus\).
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-7-circus/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-7-circus.json', 'utf8')).sounds;
const SR = 48000, S = 113, N = S * SR, L = new Float32Array(N), R = new Float32Array(N);
const k = (d, reach) => 1 / (1 + (d / reach) * (d / reach)), near = (d) => 0.25 + 0.75 * k(d, 16);
const one = (name, v) => K.load(SET + name + '_' + (v || 1) + '.wav');
const add = (x, atS, g, l, r) => { const o = Math.round(atS * SR); for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * g * (l === undefined ? 1 : l); R[o + i] += x[i] * g * (r === undefined ? 1 : r); } };
function loop(name, s, env) { const x = one(name), n = Math.round(s * SR), y = new Float32Array(n), f = 12000; for (let i = 0; i < n; i++) y[i] = x[i % x.length] * Math.min(1, i / f, (n - 1 - i) / f) * (env ? env(i / SR) : 1); return y; }
const line = (pts) => (t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
const clk = line([[0, 14], [4, 2], [6, 2], [10, 14]]), car = line([[0, 22], [4, 5], [7, 5], [12, 22]]), whl = line([[0, 26], [4, 7], [8, 7], [12, 26]]);
add(loop('clockwork', 10, (t) => k(clk(t), 5)), 0, G.clockwork.gain, 1, 0.7);
add(loop('carousel', 12, (t) => k(car(t), 7)), 10, G.carousel.gain, 0.7, 1);
add(loop('wheel_creak', 12, (t) => k(whl(t), 9)), 22, G.wheel_creak.gain, 1, 0.8);
const both = (s, atS, g) => { const x = one('canvas'), y = K.rate(x, 0.94), n = s * SR, f = 24000, a = new Float32Array(n), b = new Float32Array(n); for (let i = 0; i < n; i++) { const e = Math.min(1, i / f, (n - 1 - i) / f); a[i] = x[i % x.length] * e; b[i] = y[(i + (y.length >> 1)) % y.length] * e; } add(a, atS, g, 1, 0); add(b, atS, g, 0, 1); };
both(14, 34, G.canvas.gain);
const shot = K.load('out/wave-1-guns/revolver_shot_1.wav');
for (let v = 1; v <= 3; v++) { const t = 49 + (v - 1) * 1.3; add(shot, t, 1); add(one('paper_hit', v), t + 0.03, G.paper_hit.gain * near(8), v === 2 ? 0.7 : 1, v === 1 ? 0.7 : 1); }
for (let v = 1; v <= 3; v++) { const t = 54 + (v - 1) * 1.2; add(shot, t, 1); add(one('target_down', v), t + 0.03, G.target_down.gain * near(8), 1, 1); }
add(one('gallery_won'), 58.4, G.gallery_won.gain * k(8, 20));
add(one('card_up', 1), 62, G.card_up.gain * near(8), 1, 0.45); add(one('card_up', 2), 63.5, G.card_up.gain * near(8), 0.45, 1);
const seg = (a, b) => K.toDb(K.rms(L.subarray(a * SR, b * SR))).toFixed(1), pk = (n) => K.toDb(Math.max(K.peakOf(L.subarray(0, n)).peak, K.peakOf(R.subarray(0, n)).peak)).toFixed(1);
console.log('as the game plays it: peak ' + pk(65 * SR) + ' dBFS (the shot). Left side, rms dBFS: at the machine ' + seg(4, 6) + ', at the carousel ' + seg(14, 17) + ', at the big wheel ' + seg(26, 30) + ', in the tent ' + seg(36, 46));
add(loop('clockwork', 6), 66, 0.6); add(loop('carousel', 8), 73, 0.6); add(loop('wheel_creak', 12), 82, 0.55); add(loop('canvas', 8.5), 95, 0.8);
for (let v = 1; v <= 3; v++) { add(one('paper_hit', v), 103.4 + v * 0.6, 0.75); add(one('target_down', v), 105 + v, 0.7); }
add(one('gallery_won'), 108.8, 0.7); add(one('card_up', 1), 111, 0.8); add(one('card_up', 2), 111.6, 0.8);
console.log('with each alone: peak ' + pk(N) + ' dBFS');
K.save('work/circus-walk_L.wav', L); K.save('work/circus-walk_R.wav', R);
fs.mkdirSync('work/page/wave-7-circus', { recursive: true });
for (const [name, s] of Object.entries(G)) for (let v = 1; v <= s.files.length; v++) K.save(`work/page/wave-7-circus/${name}${s.files.length > 1 ? '_' + v : ''}.wav`, s.loop ? loop(name, name === 'clockwork' ? 12 : name === 'carousel' ? 16 : name === 'wheel_creak' ? 24 : 28) : one(name, v));
