#!/usr/bin/env node
// All Souls: its listening file (Hank, SD, 2026-12-28).   node sfx\wave-19-all-souls\_listen.js   writes work\souls_L.wav, _R.wav
//   One walk through the level, as loud as in the game: 0 in at the gates, they fall shut · 9 crows, the organ far off · 16 a man out of a grave · 22 the crypt: a lid, knocking · 34 the dungeon: he walks,
//   breath behind him · 47 the old prison: keys, a figure in white, candles · 62 lamp oil · 68 the church (timber since 2026-12-29), the organist · 81 Pell among his coffins. From 98 each alone and louder.
'use strict';
const T = require('../_stage.js'), { near, env, set, stage, alone, K } = T, A = set('wave-19-all-souls'), G = set('wave-1-guns'), D = set('wave-1-world'), st = stage(190);
const steps = (from, n, name, gap) => { for (let i = 0; i < n; i++) st.put(D, name, 1 + i % 4, from + gap * i, 1, i % 2 ? 0.08 : -0.08); }, STONE = D.G.step_stone ? 'step_stone' : 'step_dirt';
const organ = (at, sec, k, lp, pts, pan) => st.loop(lp ? K.lp(A.one('organ_loft'), lp) : A.one('organ_loft'), at, sec, A.g('organ_loft') * k, env(pts), pan);
// the yard
st.bed(A, 'graves_air', 0, 23, env([[0, 0], [1, 1], [21.5, 1], [23, 0]])); steps(1, 5, 'step_dirt', 0.58); st.put(A, 'fright_slam', 1, 4, near(6, 25), -0.15); steps(7, 11, 'step_dirt', 0.6); st.put(A, 'gate_far', 1, 7.2, near(30, 40), 0.6);
st.put(A, 'fright_crows', 1, 9.6, near(12, 25), (t) => 0.5 - 0.22 * t); organ(9, 13.5, 0.2, 700, [[0, 0], [4, 1], [12, 1], [13.5, 0]], 0.3);
st.put(A, 'grave_rise', 1, 16.2, near(6, 14), -0.5); st.put(G, 'revolver_shot', 1, 18.2, 1); st.put(A, 'lantern_on', 1, 20.2);
// a crypt
st.bed(A, 'cata_air', 22, 26, env([[0, 0], [1.5, 1], [24.5, 1], [26, 0]])); st.put(A, 'lid_drag', 1, 23.4, near(3, 14), 0.1); st.put(A, 'fright_knock', 1, 28, near(4, 12), -0.45); st.put(A, 'fright_lid', 1, 31.6, near(7, 18), 0.6);
// the dungeon
steps(34.2, 10, STONE, 0.6); st.put(A, 'stone_shift', 2, 36.6, near(8, 12), -0.7); st.pair(A, 'fright_breath', 41); st.put(A, 'grave_rise', 3, 44.6, near(5, 14), 0.5); st.put(G, 'revolver_shot', 2, 46.2, 1);
// the old prison
st.bed(A, 'deep_air', 46.5, 22, env([[0, 0], [1.5, 1], [20.5, 1], [22, 0]])); st.put(A, 'chain_far', 1, 48.4, near(14, 14), 0.6); [0, 1, 2, 3].forEach((i) => st.put(A, 'keys_ring', 1 + i % 3, 49.6 + 1.1 * i, near(9 - i, 12), -0.6 + 0.25 * i)); st.put(A, 'chain_far', 3, 52.8, near(18, 14), -0.4);
st.put(A, 'fright_ghost', 1, 54.4, near(9, 12), (t) => -0.7 + 0.35 * t); st.put(A, 'fright_candles', 1, 58.6);
st.put(A, 'oil_throw', 1, 62.2); st.put(A, 'oil_break', 1, 62.9, near(9, 18), 0.2); st.loop(A.one('oil_burn'), 63.3, 4.2, A.g('oil_burn') * near(9, 12), env([[0, 0], [0.4, 1], [3.7, 1], [4.2, 0]]), 0.2); st.put(A, 'oil_out', 1, 67.2, near(9, 10), 0.2);
// the church
st.bed(A, 'nave_air', 67.5, 15.5, env([[0, 0], [1, 1], [13.5, 1], [15.5, 0]])); st.bed(A, 'cata_air', 81.5, 17, env([[0, 0], [1.5, 1], [15.5, 1], [17, 0]])); organ(66.5, 10.5, near(16, 30), 0, [[0, 0], [2, 1], [10.45, 1], [10.5, 0]], 0.1); st.put(G, 'revolver_shot', 1, 76.8, 1); st.put(A, 'organ_stop', 1, 77, near(16, 40), 0.1); st.put(A, 'fright_bell', 1, 80.6, near(40, 60));
// Pell
st.put(A, 'coffin_slam', 1, 84.4, near(7, 18), -0.6); st.put(A, 'coffin_open', 1, 86.6, near(8, 20), 0.7); st.put(A, 'pell_step', 1, 87.85, near(8, 18), 0.7); st.put(G, 'revolver_shot', 2, 88.6, 1); st.put(A, 'coffin_slam', 2, 89.8, near(8, 18), 0.7); st.put(A, 'pell_dark', 1, 91.2); st.put(A, 'coffin_open', 2, 94.2, near(6, 20), -0.8); st.put(A, 'pell_step', 2, 95.45, near(6, 18), -0.8);
console.log('hill ' + st.level(6.2, 9.4) + ', crypt ' + st.level(26, 27.9) + ', prison ' + st.level(47.4, 48.3) + ', cathedral with the organ ' + st.level(69, 76) + ', a shot ' + st.level(18.2, 18.4) + ', the gates ' + st.level(4.6, 5.2) + ', a creak ' + st.level(86.8, 87.8) + ' dBFS');
const end = alone(st, 98, [[A, 'crow_far', 3, 0.35, 1.7], [A, 'gate_far', 2, 0.35, 1.7], [A, 'stone_shift', 3, 0.4, 1.7], [A, 'chain_far', 3, 0.4, 2.2], [A, 'fright_ghost', 1, 0.6, 4.4], [A, 'fright_breath', 1, 0.7, 3.4], [A, 'fright_knock', 1, 0.7, 2.8], [A, 'fright_lid', 1, 0.8, 1.7], [A, 'grave_rise', 4, 0.6, 2], [A, 'keys_ring', 3, 0.5, 0.7], [A, 'coffin_open', 3, 0.6, 1.8], [A, 'coffin_slam', 2, 0.7, 1.5], [A, 'pell_step', 2, 0.7, 1.1], [A, 'lantern_on', 2, 0.6, 1.1], [A, 'lantern_off', 2, 0.5, 0.6], [A, 'fright_bell', 1, 0.6, 5.9], [A, 'organ_loft', 1, 0.45, 12]]); st.save('souls', end);
