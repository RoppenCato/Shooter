#!/usr/bin/env node
// Low Water: its listening file (Hank, SD, 2026-12-28).   node sfx\wave-18-low-water\_listen.js   writes work\low_L.wav, _R.wav
//    0 the valley, he walks up to the dam · 14 the fuses run out, the dam cracks · 17 IT BREAKS · 27 the scow through the drowned street, the bell · 38 Tarr dives, his bubbles, he comes up, the
//   harpoon gun · 49 he opens a sluice · 54 the bridge from the mill comes down · from 60 each alone and louder. As loud as in the game until then.
'use strict';
const T = require('../_stage.js'), { near, env, set, stage, alone } = T, W = set('wave-18-low-water'), D = set('wave-1-world'), st = stage(120);
st.bed(W, 'valley_air', 0, 19, env([[0, 0], [1, 1], [17, 1], [19, 0]])); st.put(W, 'thunder_far', 1, 1.2, 1, -0.3);
for (let i = 0; i < 16; i++) st.put(D, 'step_dirt', 1 + i % 4, 2 + 0.52 * i, 1, i % 2 ? 0.08 : -0.08);
st.loop(W.one('dam_air'), 2, 15.4, W.g('dam_air'), env([[0, near(40, 14)], [8.4, near(5, 14)], [14.8, near(5, 14)], [15.4, 0]]), 0.15);
[[3, 7.6, 0.4], [1, 10.4, -0.4], [4, 12.4, 0.1], [2, 14.2, 0.5], [1, 15.4, -0.2], [4, 15.9, 0.6], [2, 16.5, -0.5]].forEach(([v, t, p]) => st.put(W, 'dam_crack', v, t, near(8, 20), p));
st.pair(W, 'dam_break', 17); st.bed(W, 'flood_air', 24, 36, env([[0, 0], [3, 1], [35, 1], [36, 0]]));
st.loop(W.one('scow_drift'), 27.2, 10.4, W.g('scow_drift'), env([[0, 0], [1, 1], [9, 1], [10.4, 0]])); [[1, 28], [2, 31.3], [3, 34.4]].forEach(([v, t]) => st.put(W, 'scow_pole', v, t, 1, -0.35)); st.put(W, 'bell_drown', 2, 29.6, near(28, 30), 0.5); st.put(W, 'scow_bump', 1, 33.2, 0.8, 0.3); st.put(W, 'bell_drown', 3, 35.8, near(18, 30), 0.35);
st.put(W, 'tarr_dive', 1, 38, near(12, 20), -0.6); st.loop(W.one('tarr_bubbles'), 39.4, 5.4, W.g('tarr_bubbles') * near(9, 18), env([[0, 0], [0.4, 1], [5, 1], [5.4, 0]]), (t) => -0.6 + 0.24 * t);
st.put(W, 'tarr_up', 1, 44.6, near(10, 20), 0.6); st.put(W, 'harpoon_shot', 1, 46.2, 1); st.put(W, 'harpoon_man', 1, 46.32, near(10, 14), 0.4); st.put(W, 'harpoon_load', 1, 47.1, 1);
st.put(W, 'sluice_open', 1, 49.4, near(18, 40), -0.4); st.put(W, 'bridge_rope', 1, 54.2, near(1.5, 14), -0.3); st.put(W, 'bridge_land', 1, 56.4, near(36, 40), 0.35);
console.log('valley ' + st.level(0.8, 1.2) + ', at the dam ' + st.level(11.6, 12.3) + ', the break ' + st.level(19.2, 22) + ', drowned ' + st.level(26.4, 27.1) + ', bubbles ' + st.level(40, 44) + ', a shot ' + st.level(46.2, 46.4) + ' dBFS');
const end = alone(st, 60, [[W, 'dam_crack', 4, 0.6, 1.9], [W, 'thunder_far', 1, 0.6, 4.6], [W, 'bell_drown', 1, 0.6, 3.6], [W, 'scow_bump', 2, 0.8, 1.3], [W, 'tarr_dive', 1, 0.8, 1.6], [W, 'tarr_bubbles', 1, 0.6, 3.6], [W, 'tarr_up', 2, 0.8, 1.7], [W, 'harpoon_shot', 1, 0.9, 1.4], [W, 'harpoon_wood', 2, 0.8, 0.8], [W, 'harpoon_under', 1, 0.8, 1.4], [W, 'harpoon_load', 1, 0.8, 1.8], [W, 'sluice_open', 1, 0.8, 4], [W, 'bridge_rope', 1, 0.8, 2.8], [W, 'bridge_land', 1, 0.9, 1.7]]); st.save('low', end);
