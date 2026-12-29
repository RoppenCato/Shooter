#!/usr/bin/env node
// A boot on stone: its listening file (Hank, SD, 2026-12-28).   node sfx\wave-20-stone\_listen.js   writes work\stone_L.wav, _R.wav
//   0 the hotel's drive: four steps on earth, then on the paving · 7 a crypt: he walks, a man walks behind him; he stops, and the man goes on for a bit · 21 the lower dungeon, wet: he creeps, a man ahead ·
//   31 the church of All Souls, timber (2026-12-29), and he jumps off a step · from 41 each alone and louder. As loud as in the game until then.
'use strict';
const T = require('../_stage.js'), { near, env, set, stage, alone } = T, S = set('wave-20-stone'), G = set('wave-19-all-souls'), D = set('wave-1-world'), H = set('wave-1-hits'), M = set('wave-4-hotel'), st = stage(80);
const PACE = 0.48, side = (i) => (i % 2 ? 0.08 : -0.08), take = (i) => 1 + (i * 3 + (i >> 2)) % 4;                                     // never one file twice running
// one step of his: the file, and what the room gives back with it
const his = (i, t, k, step, room) => { st.put(S, step, take(i), t, k, side(i)); if (room) st.put(S, room, 1 + i % 2, t, k, 0); };
// one of a man at d metres: the step falls away with the distance, the room's answer much less
const man = (i, t, d, pan, step, room) => { const k = near(d, 14); st.put(S, step, take(i + 1), t, k * 0.75, pan); if (room) st.put(S, room, 1 + (i + 1) % 2, t, Math.sqrt(k) * 0.75, pan * 0.4); };
st.bed(M, 'wind_mountain', 0, 6.6, env([[0, 0], [0.6, 1], [5.6, 1], [6.6, 0]]));
for (let i = 0; i < 4; i++) st.put(D, 'step_dirt', 1 + i, 0.8 + PACE * i, 1, side(i));
for (let i = 4; i < 11; i++) his(i, 0.8 + PACE * i, 1, 'step_stone');
st.bed(G, 'cata_air', 6.6, 14.2, env([[0, 0], [0.8, 1], [13.2, 1], [14.2, 0]]));
for (let i = 0; i < 17; i++) his(i, 7.6 + PACE * i, 1, 'step_stone', 'step_vault');
for (let i = 0; i < 15; i++) man(i, 10.62 + 0.52 * i, 15 - 0.75 * i, -0.55, 'outlaw_step_stone', 'step_vault');
st.bed(G, 'deep_air', 20.6, 10.6, env([[0, 0], [0.8, 1], [9.6, 1], [10.6, 0]]));
for (let i = 0; i < 6; i++) his(i, 21.4 + 0.75 * i, 0.25, 'step_stone_wet', 'step_vault');
for (let i = 0; i < 13; i++) man(i, 23.6 + 0.5 * i, 16 - 0.95 * i, 0.6 - 0.07 * i, 'outlaw_step_stone_wet', 'step_vault');
st.bed(G, 'nave_air', 30.8, 9.8, env([[0, 0], [0.8, 1], [8.8, 1], [9.8, 0]]));
for (let i = 0; i < 11; i++) his(i, 31.6 + PACE * i, 1, 'step_stone', 'step_church');
st.put(S, 'land_stone', 1, 37.5, 0.7); st.put(S, 'step_church', 2, 37.5, 2.2);
console.log('paving ' + st.level(2.7, 5.8) + ', crypt ' + st.level(8, 10.5) + ', with the man ' + st.level(14, 15.6) + ', he alone ' + st.level(16, 18.2) + ', the air alone ' + st.level(19.4, 20.2) + ', wet ' + st.level(24, 29) + ', church ' + st.level(33, 36.6) + ' dBFS');
const gap = (t0, n) => { let a = 0, b = 0; for (let i = 2; i < n; i++) { a += +st.level(t0 + PACE * i + 0.2, t0 + PACE * i + 0.3); b += +st.level(t0 + PACE * i + 0.36, t0 + PACE * i + 0.46); } return (a / (n - 2)).toFixed(1) + ' and ' + (b / (n - 2)).toFixed(1); };
console.log('between two steps, 0.25 and 0.41 s after the heel: on the paving ' + gap(0.8 + PACE * 4, 7) + ', in the crypt ' + gap(7.6, 6) + ', in the church ' + gap(31.6, 11));
const end = alone(st, 41, [[D, 'step_dirt', 4, 0.6, 0.45], [D, 'step_planks', 4, 0.6, 0.45], [S, 'step_stone', 4, 0.6, 0.45], [S, 'step_stone_wet', 4, 0.6, 0.45], [H, 'outlaw_step', 4, 0.6, 0.5], [S, 'outlaw_step_stone', 4, 0.6, 0.5], [S, 'outlaw_step_stone_wet', 4, 0.6, 0.5], [S, 'land_stone', 3, 0.7, 0.8], [S, 'step_vault', 2, 0.5, 1.4], [S, 'step_nave', 2, 0.5, 2.6], [S, 'step_church', 2, 0.5, 1.6]]);
st.save('stone', end);
