#!/usr/bin/env node
// The show in the great tent and the longer Bitter Wells: their listening files (Hank, SD, 2026-12-28).
//     node sfx\wave-12-show\_walk.js        writes work\show-walk_L.wav, _R.wav, work\wells-walk_L.wav, _R.wav and a WAV a row of the
//                                           phone page (work\page\wave-12-show\, work\page\wave-13-wells\)
//
// The show (0 to 40 s, everything as loud against everything else as the game would play it, the song too; all of it about 4 dB up):
//    0 the tent · 3 the rope · 4.1, 4.9, 5.7 the rings · 5.2 the cheer · 6.6 Quill laughs · 7 the swings come down · 12 they hang ·
//    15 he takes one · 16.4 to 21.2 out and back and out, "oooh" · 21.6 he lets go · 22.4 he lands, the drum · 23.6 they clap ·
//    29 he takes the next · 31.4 lets go too late: 32 the fire · 32.2 they gasp · 33.2 the net
// Then every sound alone and far louder (the times are printed).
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

// ---- the show ---------------------------------------------------------------------------------------------------------
const S = set('wave-12-show'), UP = db(7), st = stage(130);
{ const song = K.load('out/music/paper-teeth/loop.wav'), fadeS = line([[0, 0], [0.6, 1], [38.5, 1], [40, 0]]);
  st.add(loop(song, 40, fadeS), 0, 0.26 * 0.7071 * UP); /* the kit reads a file with two sides 3 dB high */ bed(st, S.one('tent_air'), 0, 40, S.g('tent_air') * UP, fadeS); bed(st, S.one('crowd_bed'), 0, 40, S.g('crowd_bed') * UP, line([[0, 1], [3.6, 1], [4.4, 0.3], [8, 0.3], [11, 1], [40, 1]]));
  const put = (s, v, at, pan, k) => st.add(S.one(s, v), at, S.g(s) * UP * (k === undefined ? 1 : k), pan);
  put('show_rope', 1, 3, -0.3); [[4.1, -0.7, 14], [4.9, 0, 18], [5.7, 0.7, 22]].forEach(([at, pan, d], i) => { put('ring_light', i + 1, at, pan, 0.35 + 0.65 * near(d, 20)); st.add(loop(S.one('ring_fire'), 39 - at, (t) => Math.min(1, t / 0.6) * near(line([[0, d], [9.5, d], [11, 3 + 4 * i], [17, 8 + 5 * i], [20, 12], [26, 5 + 3 * i], [34, 14]])(t), 6), null, i * 100000), at, S.g('ring_fire') * UP, pan * 0.8); });
  put('crowd_cheer', 1, 5.2, 0); st.add(K.load('out/wave-9-bosses/boss_laugh_1.wav'), 6.6, JSON.parse(fs.readFileSync('out/wave-9-bosses/game/wave-9-bosses.json')).sounds.boss_laugh.gain * UP * 0.4, 0.5);
  st.add(loop(S.one('winch'), 5, null, line([[0, 0.94], [1, 1], [4, 1], [5, 0.85]])), 7, S.g('winch') * UP * 0.6, 0.2); put('winch_stop', 1, 12, 0.2, 0.6);
  const swing = (at, passes, end) => { const T = 1.6, v = (t) => { const u = t - at - 0.5; return u < 0 ? 0 : Math.abs(Math.sin(Math.PI * u / T)) * Math.min(1, 0.55 + u / 4); };
    put('swing_take', at < 20 ? 1 : 2, at); st.add(loop(S.one('swing_air'), end - at + 0.9, (t) => (t + at > end ? Math.max(0, 1 - (t + at - end) / 0.8) * 0.8 : v(t + at) ** 2), (t) => 0.75 + 0.5 * v(t + at)), at, S.g('swing_air') * UP);
    for (let p = 0; p < passes; p++) { const pk = K.peakOf(S.one('swing_creak', p % 4 + 1)).ms / 1000; put('swing_creak', p % 4 + 1, at + 0.5 + T / 2 + p * T - pk, 0); } };
  swing(15, 4, 21.6); put('crowd_ooh', 1, 16.1); put('crowd_ooh', 3, 19.3, 0, 0.9); put('swing_let', 1, 21.6); st.add(K.load('out/wave-1-world/land_1.wav'), 22.4, 0.25 * UP); put('act_drum', 1, 22.45); put('crowd_clap', 1, 23.6);
  swing(29, 2, 31.4); put('crowd_ooh', 2, 30); put('swing_let', 2, 31.4); put('ring_burn', 1, 32); put('crowd_gasp', 1, 32.2); put('net_catch', 1, 33.2); }
report('the tent, the song and the murmur', st, 0.8, 2.8); report('the show opens', st, 4, 7); report('on the swing', st, 16, 21); report('they clap', st, 23.6, 26);
const at = [], alone = (s, v, t, g) => { at.push(t.toFixed(0) + ' ' + s); for (let i = 1; i <= v; i++) { st.add(S.one(s, i), t, g || 0.75); t += S.one(s, i).length / SR + 0.45; } return t + 0.5; };
let t = 42; at.push(t + ' crowd_bed'); bed(st, S.one('crowd_bed'), t, 8, 0.55); t += 9; t = alone('crowd_cheer', 1, t); t = alone('crowd_ooh', 3, t); t = alone('crowd_gasp', 2, t); t = alone('crowd_clap', 2, t); t = alone('show_rope', 1, t); t = alone('ring_light', 3, t);
at.push(t.toFixed(0) + ' ring_fire'); st.add(loop(S.one('ring_fire'), 5), t, 0.6); t += 5.8; t = alone('ring_burn', 2, t); at.push(t.toFixed(0) + ' winch'); st.add(loop(S.one('winch'), 4), t, 0.75); st.add(S.one('winch_stop'), t + 4, 0.75); t += 5.4;
t = alone('swing_take', 2, t); t = alone('swing_creak', 4, t); at.push(t.toFixed(0) + ' swing_air'); st.add(loop(S.one('swing_air'), 4.8, (u) => Math.abs(Math.sin(Math.PI * u / 1.6)) ** 2, (u) => 0.75 + 0.5 * Math.abs(Math.sin(Math.PI * u / 1.6))), t, 0.6); t += 5.4; t = alone('swing_let', 2, t); t = alone('net_catch', 2, t); t = alone('act_drum', 1, t);
at.push(t.toFixed(0) + ' tent_air'); bed(st, S.one('tent_air'), t, 9, 0.7); t += 9; console.log('alone: ' + at.join(' · ') + ' · end ' + t.toFixed(1));
st.L = st.L.subarray(0, Math.round(t * SR)); st.R = st.R.subarray(0, Math.round(t * SR)); save('show-walk', st);

// ---- the longer Bitter Wells --------------------------------------------------------------------------------------------
// 0 a key is picked up and a part is done · 4 a shot, the star rings and falls (4.9), he takes it (6.5) · 9 the gate is opened · 13 and
// shut · 16 in the church · 28 in the court, three drops in the well. The two airs far louder than in the game.
{ const W = set('wave-13-wells'), w = stage(42), shot = K.load('out/wave-1-guns/revolver_shot_1.wav'), G1 = JSON.parse(fs.readFileSync('out/wave-1-world/game/wave-1-world.json')).sounds, G8 = JSON.parse(fs.readFileSync('out/wave-8-stings/game/wave-8-stings.json')).sounds, U = db(5);
  w.add(K.load('out/wave-1-world/pickup_key_1.wav'), 0.2, G1.pickup_key.gain * U); w.add(W.one('part_done'), 0.65, W.g('part_done') * U);
  w.add(shot, 4, 0.85); w.add(W.one('star_shot', 1), 4.04, W.g('star_shot') * U * 0.7, 0.3); w.add(W.one('star_land', 1), 4.9, W.g('star_land') * U * 0.7, 0.3); w.add(K.load('out/wave-8-stings/star_1.wav'), 6.5, G8.star.gain * U);
  w.add(W.one('gate_open'), 9, W.g('gate_open') * U); w.add(W.one('gate_close'), 13, W.g('gate_close') * U);
  bed(w, W.one('church_air'), 16, 11.5, 0.45); bed(w, W.one('court_air'), 28, 13, 0.4); [30.5, 34.2, 38.6].forEach((q, i) => w.add(W.one('well_drop', i + 1), q, 0.3, -0.4)); save('wells-walk', w); }

// ---- the rows of the phone page -------------------------------------------------------------------------------------------
for (const [name, s] of [['wave-12-show', S], ['wave-13-wells', set('wave-13-wells')]]) { fs.mkdirSync('work/page/' + name, { recursive: true });
  // a sound's takes in one file, half a second between them: the page holds 512 files at most, and is nearly full
  for (const [k, q] of Object.entries(s.G)) { if (q.loop) { K.save(`work/page/${name}/${k}.wav`, loop(s.one(k), k === 'winch' ? 9 : 14)); continue; }
    const L = []; let at = 0; for (let v = 1; v <= q.files.length; v++) { const x = s.one(k, v); L.push([x, at, 0]); at += x.length / 48 + 500; } K.save(`work/page/${name}/${k}.wav`, L.length > 1 ? K.mix(L, at - 400) : s.one(k)); } }
