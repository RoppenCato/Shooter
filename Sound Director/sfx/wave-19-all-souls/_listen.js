#!/usr/bin/env node
// All Souls: its listening file (Hank, SD, 2026-12-28).   node sfx\wave-19-all-souls\_listen.js   writes work\souls_L.wav, _R.wav
//   One walk through the level, as loud as in the game: 0 in at the gates of planks, they fall shut · 9 crows, the organ far off · 16 a man out of a grave · 22 the crypt, dug in the earth: a lid, knocking, a coffin's lid falls ·
//   34 the miser's iron gate drops, and is wound up · 40 the upper dungeon on trodden earth: a prop gives, breath behind him, a man out of the wall · 54 the lever, the bars of poles go up · 58 the old prison in the mud: chains, a cage,
//   the turnkey with his keys, a figure in white, candles · 76 lamp oil · 82 the great hall, planks over black water, the last gate · 91 the church, the organist · 105 Pell among his coffins. From 122 each alone and louder.
'use strict';
const T = require('../_stage.js'), { near, env, set, stage, alone, K } = T, A = set('wave-19-all-souls'), G = set('wave-1-guns'), D = set('wave-1-world'), W = set('wave-5-lake'), S = set('wave-20-stone'), st = stage(230);
const steps = (from, n, name, gap, room, q) => { for (let i = 0; i < n; i++) { const pan = i % 2 ? 0.08 : -0.08; st.put(q || D, name, 1 + i % 4, from + gap * i, 1, pan); if (room) st.put(room === 'step_dug' ? A : S, room, 1 + i % 2, from + gap * i, 1, pan); } };
const organ = (at, sec, k, lp, pts, pan) => st.loop(lp ? K.lp(A.one('organ_loft'), lp) : A.one('organ_loft'), at, sec, A.g('organ_loft') * k, env(pts), pan);
// the yard
st.bed(A, 'graves_air', 0, 23, env([[0, 0], [1, 1], [21.5, 1], [23, 0]])); steps(1, 5, 'step_dirt', 0.58); st.put(A, 'fright_slam', 1, 4, near(6, 25), -0.15); steps(7, 11, 'step_dirt', 0.6); st.put(A, 'gate_far', 1, 7.2, near(30, 40), 0.6);
st.put(A, 'fright_crows', 1, 9.6, near(12, 25), (t) => 0.5 - 0.22 * t); organ(9, 13.5, 0.2, 700, [[0, 0], [4, 1], [12, 1], [13.5, 0]], 0.3);
st.put(A, 'grave_rise', 1, 16.2, near(6, 14), -0.5); st.put(G, 'revolver_shot', 1, 18.2, 1); st.put(A, 'lantern_on', 1, 20.2);
// a crypt, dug in the earth and held up by timber
st.bed(A, 'cata_air', 22, 36.5, env([[0, 0], [1.5, 1], [35, 1], [36.5, 0]])); st.put(A, 'lid_drag', 1, 23.4, near(3, 14), 0.1); st.put(A, 'fright_knock', 1, 28, near(4, 12), -0.45); st.put(A, 'fright_lid', 1, 31.4, near(7, 18), 0.6);
// the miser's
steps(33.2, 2, 'step_dirt', 0.6, 'step_dug'); st.put(A, 'gate_drop', 1, 34.4, near(4, 25), -0.2); st.put(A, 'iron_lift', 1, 37.2, near(4, 25), -0.2);
// the upper dungeon
steps(40.4, 10, 'step_dirt', 0.6, 'step_dug'); st.put(A, 'stone_shift', 2, 43, near(8, 12), -0.7); st.pair(A, 'fright_breath', 47.2); st.put(A, 'grave_rise', 3, 50.6, near(5, 14), 0.5); st.put(G, 'revolver_shot', 2, 52.2, 1); st.put(A, 'poles_lift', 1, 54.4, near(6, 25), 0.3);
// the old prison, in the mud
st.bed(A, 'deep_air', 57, 33.5, env([[0, 0], [1.5, 1], [31.5, 1], [33.5, 0]])); steps(58.4, 9, 'step_mud', 0.6, 'step_dug', A); st.put(A, 'chain_far', 1, 60.2, near(14, 14), 0.6); st.put(A, 'chain_far', 3, 64.2, near(12, 14), -0.4);
[0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => { const k = near(9 - 0.5 * i, 12), pan = -0.6 + 0.12 * i, t = 66 + 0.55 * i; st.put(A, 'outlaw_step_mud', 1 + i % 4, t, k, pan); if (i % 2 === 0) st.put(A, 'keys_ring', 1 + (i / 2) % 3, t, k, pan); });
st.put(A, 'fright_ghost', 1, 70.4, near(9, 12), (t) => -0.7 + 0.35 * t); st.put(A, 'fright_candles', 1, 73);
st.put(A, 'oil_throw', 1, 76.2); st.put(A, 'oil_break', 1, 76.9, near(9, 18), 0.2); st.loop(A.one('oil_burn'), 77.3, 4.2, A.g('oil_burn') * near(9, 12), env([[0, 0], [0.4, 1], [3.7, 1], [4.2, 0]]), 0.2); st.put(A, 'oil_out', 1, 81.2, near(9, 10), 0.2);
// the great hall and the way over the black water: loose planks; and the last gate
steps(82.4, 8, 'step_bridge', 0.6, 'step_church', W); st.put(A, 'gate_iron', 1, 88, near(3, 20), 0);
// the church
st.bed(A, 'nave_air', 90, 15.5, env([[0, 0], [1, 1], [13.5, 1], [15.5, 0]])); st.bed(A, 'cata_air', 104, 17.5, env([[0, 0], [1.5, 1], [16, 1], [17.5, 0]])); organ(90.5, 10.5, near(16, 30), 0, [[0, 0], [2, 1], [10.45, 1], [10.5, 0]], 0.1); st.put(G, 'revolver_shot', 1, 100.8, 1); st.put(A, 'organ_stop', 1, 101, near(16, 40), 0.1); st.put(A, 'fright_bell', 1, 103.6, near(40, 60));
// Pell
steps(105.6, 4, 'step_planks', 0.6, 'step_dug'); st.put(A, 'coffin_slam', 1, 108.4, near(7, 18), -0.6); st.put(A, 'coffin_open', 1, 110.6, near(8, 20), 0.7); st.put(A, 'pell_step', 1, 111.85, near(8, 18), 0.7); st.put(G, 'revolver_shot', 2, 112.6, 1); st.put(A, 'coffin_slam', 2, 113.8, near(8, 18), 0.7); st.put(A, 'pell_dark', 1, 115.2); st.put(A, 'coffin_open', 2, 118.2, near(6, 20), -0.8); st.put(A, 'pell_step', 2, 119.45, near(6, 18), -0.8);
console.log('hill ' + st.level(6.2, 9.4) + ', crypt ' + st.level(26, 27.9) + ', prison ' + st.level(57.5, 58.3) + ', a step in the mud ' + st.level(58.4, 58.6) + ', on earth ' + st.level(41, 41.2) + ', on planks ' + st.level(83, 83.2) + ', the church with the organ ' + st.level(93, 100) + ', a shot ' + st.level(18.2, 18.4) + ', the gates ' + st.level(4.6, 5.2) + ', a creak ' + st.level(110.8, 111.8) + ' dBFS');
const end = alone(st, 122, [[A, 'crow_far', 3, 0.35, 1.7], [A, 'gate_far', 3, 0.35, 1.9], [A, 'fright_slam', 1, 0.8, 2.2], [A, 'gate_drop', 1, 0.8, 2.2], [A, 'poles_lift', 1, 0.6, 3], [A, 'iron_lift', 1, 0.6, 3], [A, 'gate_iron', 1, 0.6, 2.4], [A, 'step_mud', 4, 0.5, 0.6], [A, 'land_mud', 2, 0.6, 0.8], [A, 'stone_shift', 3, 0.4, 2.2], [A, 'chain_far', 3, 0.4, 2.2], [A, 'fright_ghost', 1, 0.6, 4.4], [A, 'fright_breath', 1, 0.7, 3.4], [A, 'fright_knock', 1, 0.7, 2.8], [A, 'fright_lid', 1, 0.8, 1.7], [A, 'grave_rise', 4, 0.6, 2], [A, 'keys_ring', 3, 0.5, 0.7], [A, 'coffin_open', 3, 0.6, 1.8], [A, 'coffin_slam', 2, 0.7, 1.5], [A, 'pell_step', 2, 0.7, 1.1], [A, 'lantern_on', 2, 0.6, 1.1], [A, 'lantern_off', 2, 0.5, 0.6], [A, 'fright_bell', 1, 0.6, 5.9], [A, 'organ_loft', 1, 0.45, 9]]); st.save('souls', end);
