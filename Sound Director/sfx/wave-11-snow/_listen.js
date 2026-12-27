#!/usr/bin/env node
// Silver Stair: the listening file (Hank, SD, 2026-12-27).   node sfx\wave-11-snow\_listen.js
// work\snow-listen.wav: the game's own files at the game's gains and times, the distance taken off, the six-shooter first for the
// measure; only the three beds are brought up (6 dB), or a phone would not show them. And a WAV a row for the phone page.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js'), SR = 48000, cache = {};
const set = (s) => cache[s] || (cache[s] = JSON.parse(fs.readFileSync(`out/${s}/game/${s}.json`, 'utf8')).sounds);
const WHERE = {}; for (const s of ['wave-11-snow', 'wave-10-weapons', 'wave-1-hits', 'wave-1-guns']) for (const k of Object.keys(set(s))) WHERE[k] = WHERE[k] || s;
const key = (f) => f.replace(/_\d$/, ''), own = (f) => K.load(`out/${WHERE[key(f)]}/game/${f}.ogg`), gn = (f) => set(WHERE[key(f)])[key(f)].gain;
const y = new Float32Array(130 * SR); let end = 0;
function add(f, atS, o) { o = o || {}; const x = own(f), g = gn(f) * (o.g || 1) / (1 + ((o.d || 0) / (o.reach || 14)) ** 2), i0 = Math.round(atS * SR); for (let i = 0; i < x.length; i++) y[i0 + i] += x[i] * g; end = Math.max(end, atS + x.length / SR); }
// a bed from a to b (s), coming in and going out over so many seconds; rate(t) for the brake let off
function bed(name, a, b, inS, outS, rate) { const L = K.load(`work/sfx/wave-11-snow/${name}_L.wav`), R = K.load(`work/sfx/wave-11-snow/${name}_R.wav`), g = gn(name) * 2 * 0.5; let p = 0;
  for (let i = Math.round(a * SR); i < b * SR; i++) { const t = i / SR, j = Math.floor(p) % L.length, k = (j + 1) % L.length, u = p - Math.floor(p); y[i] += ((L[j] + R[j]) * (1 - u) + (L[k] + R[k]) * u) * g * Math.min(1, (t - a) / inS, (b - t) / outS); p += rate ? rate(t) : 1; } end = Math.max(end, b); }
const say = (t, w) => console.log(`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}  ${w}`);

say(0, 'the six-shooter, for the measure'); add('revolver_shot_1', 0);
say(2, 'in the cloud; the cable cart goes, over a tower at 0:09, out on top at 0:12'); bed('cloud_wind', 1.6, 14, 1, 4); add('cable_start_1', 3); add('cable_tower_1', 9);
say(15, 'the brake let off; a tower; it bumps in at 0:21'); bed('cable_bed', 3.4, 21.05, 1.2, 0.25, (t) => t < 15 ? 1 : Math.min(1.35, 1 + 0.35 * (t - 15) / 1.5)); add('cable_fast_1', 15); add('cable_tower_2', 18.6); add('cable_stop_1', 21);
say(24, 'the town on the cliff: steps in snow, and a drop'); bed('cliff_wind', 10, 53, 4, 3); [1, 4, 2, 6, 3, 5, 4, 1].forEach((v, i) => add('step_snow_' + v, 24.5 + i * 0.36)); add('land_snow_1', 28.2); add('land_snow_2', 29.6);
say(32, 'the church bell; the snow lets go at 0:33; the slide, loudest at 0:36; bits falling'); add('bell_snow_1', 32, { d: 3, reach: 40 }); add('slide_crack_1', 33); add('slide_run_1', 33.2); add('slide_after_1', 39);
say(43, 'the ice axe: drawn, two swings, four grips up the ice'); add('axe_draw_1', 43); add('axe_swing_1', 43.9); add('axe_swing_2', 44.7); [1, 2, 3, 1].forEach((v, i) => add('axe_ice_' + v, 45.7 + i * 0.55, { g: i ? 0.8 : 1 }));
say(48, 'into a man, into wood, off stone'); add('axe_swing_1', 48.3); add('axe_flesh_1', 48.4, { d: 1.5, reach: 8 }); add('axe_swing_2', 49.2); add('axe_flesh_2', 49.3, { d: 1.5, reach: 8 }); add('axe_wood_1', 50.2); add('axe_wood_2', 50.8); add('axe_stone_1', 51.5); add('axe_stone_2', 52.1);
say(54, 'the trapper: a bear trap shuts, twice; a ball sets one off; he is gone in the snow'); add('trap_snap_1', 54); add('trap_snap_2', 55); add('trap_shot_1', 56.2, { d: 6 }); add('snow_whirl_1', 57.3, { d: 4 });
const out = K.cut(y, 0, (end + 0.4) * 1000), p = K.peakOf(out).peak; if (p > 0.89) for (let i = 0; i < out.length; i++) out[i] *= 0.89 / p; K.save('work/snow-listen.wav', out); console.log('peak ' + K.toDb(p).toFixed(1) + ' dBFS, ' + (out.length / SR).toFixed(1) + ' s');

fs.mkdirSync('work/page/wave-11-snow', { recursive: true });
for (const [name, o] of Object.entries(set('wave-11-snow'))) {
  if (o.stereo) { const L = K.load(`work/sfx/wave-11-snow/${name}_L.wav`), R = K.load(`work/sfx/wave-11-snow/${name}_R.wav`), m = new Float32Array(L.length); for (let i = 0; i < m.length; i++) m[i] = (L[i] + R[i]) / 2; K.save(`work/page/wave-11-snow/${name}.wav`, K.norm(m, -3)); continue; }
  let at = 0; const parts = o.files.map((f) => { const x = own(f.replace('.ogg', '')), r = [x, at, 0]; at += x.length / 48 + (x.length > 48000 ? 700 : 450); return r; }); K.save(`work/page/wave-11-snow/${name}.wav`, K.norm(K.mix(parts), -2)); }
