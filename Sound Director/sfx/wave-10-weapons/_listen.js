#!/usr/bin/env node
// The new weapons, and the ranch: the listening files (Hank, SD, 2026-12-27).   node sfx\wave-10-weapons\_listen.js
//
// work\weapons-listen.wav and work\ranch-listen.wav: as loud as the game would play them (its own files, the game's times, the
// distance taken off), with the six-shooter first for the measure. The times are printed: they go in NOTES.md, the page and
// the message. And a WAV for every row of the phone page (work\page\<set>\), each file one after the other, louder.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js'), SR = 48000, cache = {};
const set = (s) => cache[s] || (cache[s] = JSON.parse(fs.readFileSync(`out/${s}/game/${s}.json`, 'utf8')).sounds);
const WHERE = {}; for (const s of ['wave-11-ranch', 'wave-10-weapons', 'wave-9-bosses', 'wave-1-hits', 'wave-1-guns', 'wave-1-horses', 'wave-1-land']) { try { for (const k of Object.keys(set(s))) WHERE[k] = WHERE[k] || s; } catch { console.log('no set ' + s); } }
const key = (f) => f.replace(/_\d$/, ''), own = (f) => K.load(`out/${WHERE[key(f)]}/game/${f}.ogg`), gn = (f) => set(WHERE[key(f)])[key(f)].gain;
let y, end; const start = () => { y = new Float32Array(120 * SR); end = 0; };
// f at s seconds; d metres off with its reach; cut: stopped after so many seconds (0.05 s to go)
function add(f, atS, o) { o = o || {}; let x = own(f); if (o.cut) x = K.fade(K.cut(x, 0, o.cut * 1000 + 50), 0, 50); const g = gn(f) * (o.g || 1) / (1 + ((o.d || 0) / (o.reach || 14)) ** 2), i0 = Math.round(atS * SR); for (let i = 0; i < x.length; i++) y[i0 + i] += x[i] * g; end = Math.max(end, atS + x.length / SR); }
const say = (t, w) => console.log(`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}  ${w}`);
const save = (file) => { const out = K.cut(y, 0, (end + 0.4) * 1000), p = K.peakOf(out).peak; if (p > 0.89) for (let i = 0; i < out.length; i++) out[i] *= 0.89 / p; console.log(file + ': peak ' + K.toDb(p).toFixed(1) + ' dBFS, ' + (out.length / SR).toFixed(1) + ' s'); K.save(file, out); };

start(); let t = 0; say(t, 'the six-shooter, for the measure'); add('revolver_shot_1', t);
t = 2; say(t, 'the heavy revolver: drawn, three shots, the hammer after each'); add('heavy_draw_1', t); [1, 2, 3].forEach((v, i) => { add('heavy_shot_' + v, t + 0.8 + i * 1.1); add('heavy_cock_' + v, t + 1.15 + i * 1.1); });
t = 8; say(t, 'loaded: five heavy rounds, the gate, the hammer'); add('heavy_dry_1', t); add('heavy_open_1', t + 0.5); [1, 2, 3, 4, 5].forEach((v, i) => add('heavy_round_' + v, t + 1 + i * 0.36)); add('heavy_gate_1', t + 2.85); add('heavy_cock_1', t + 3.05);
t = 12.5; say(t, 'the blow with the barrel: a miss, then a man, who goes down'); add('heavy_swing_1', t); add('heavy_swing_2', t + 1.2); add('heavy_hit_1', t + 1.35, { d: 1.5, reach: 8 }); add('outlaw_pulled_2', t + 1.4, { d: 1.5, reach: 10 }); add('outlaw_fall_1', t + 1.65, { d: 1.5 });
t = 16; say(t, 'two six-shooters: drawn, right and left in turn'); add('pair_draw_1', t); for (let i = 0; i < 6; i++) add(i % 2 ? 'pair_left_' + (1 + (i >> 1)) : 'revolver_shot_' + (1 + (i >> 1)), t + 0.8 + i * 0.3);
t = 20.5; say(t, 'both loaded in one move, 3.2 s'); add('pair_reload_1', t);
t = 25; say(t, "the lady's pistol: drawn, two shots, loaded"); add('derringer_draw_1', t); add('derringer_shot_1', t + 0.6); add('derringer_shot_2', t + 1.0); add('derringer_dry_1', t + 1.6); add('derringer_open_1', t + 2.1); add('derringer_round_1', t + 2.55); add('derringer_round_2', t + 2.8); add('derringer_shut_1', t + 3.1);
t = 30; say(t, 'dynamite: the cigar on the fuse, it burns in his hand, thrown, and it goes off 12 m away'); add('dynamite_draw_1', t - 0.5); add('dynamite_match_1', t); add('dynamite_fuse_1', t + 0.25, { cut: 1.1 }); add('dynamite_throw_1', t + 1.35); add('boss_fuse_1', t + 1.4, { cut: 1.2, d: 9 }); add('boss_blast_1', t + 2.6, { d: 12, reach: 25 });
t = 35; say(t, 'a stick laid down, twice'); add('dynamite_lay_1', t); add('dynamite_lay_2', t + 1);
t = 37.5; say(t, 'the lasso: thrown, and it has nothing'); add('lasso_whirl_1', t); add('lasso_throw_1', t + 0.18); add('lasso_run_1', t + 0.18, { cut: 0.45 }); add('lasso_miss_1', t + 0.65, { d: 9, reach: 10 });
t = 40; say(t, 'the lasso: a man, dragged 1 s, and he gets up'); add('lasso_whirl_2', t); add('lasso_throw_2', t + 0.18); add('lasso_run_2', t + 0.18, { cut: 0.35 }); add('lasso_man_1', t + 0.53, { d: 8 }); add('lasso_pull_1', t + 0.58); add('outlaw_pulled_1', t + 0.56, { d: 8, reach: 10 }); add('outlaw_fall_2', t + 0.75, { d: 7 }); add('outlaw_dragged_1', t + 0.85, { d: 4, reach: 8, cut: 0.9 }); add('outlaw_rise_1', t + 2.4, { d: 2.2, reach: 8 });
t = 45; say(t, 'the lasso: a post, and it pulls him up'); add('lasso_whirl_1', t); add('lasso_throw_1', t + 0.12); add('lasso_run_1', t + 0.12, { cut: 0.3 }); add('lasso_wood_1', t + 0.42, { d: 7 }); add('lasso_pull_2', t + 0.45);
t = 48; say(t, 'a weapon found, his for good'); add('weapon_found_1', t);
save('work/weapons-listen.wav');

// the ranch, 50 s: the air as it is in the game is very quiet, so this one is brought up by the page's own measure
start(); console.log(); const UP = 4, L = K.load('work/sfx/wave-11-ranch/ranch_air_L.wav'), R = K.load('work/sfx/wave-11-ranch/ranch_air_R.wav');
for (let i = 0; i < 46 * SR; i++) y[i] = 0.5 * (L[i % L.length] + R[i % R.length]) * 0.13 * UP * Math.min(1, i / SR, (46 * SR - i) / SR); end = 46;
say(0, 'the wind in the grass, a cricket now and then'); say(4, 'hens'); [[4, 1], [11, 3], [19, 2], [28, 4], [38, 1]].forEach(([s, v]) => add('ranch_hens_' + v, s, { d: 6, reach: 8, g: UP }));
say(8, 'the windmill'); [[8, 1], [23, 2], [35, 3]].forEach(([s, v]) => { if (WHERE.mill_creak) add('mill_creak_' + v, s, { d: 14, reach: 14, g: UP }); });
say(15, 'a horse'); add('horse_snort_1', 15.5, { d: 9, reach: 12, g: UP }); add('horse_stamp_1', 26, { d: 9, reach: 12, g: UP }); add('horse_snort_3', 32, { d: 9, reach: 12, g: UP });
say(42, 'the board, twice'); add('board_pick_1', 42, { g: 2 }); add('board_pick_2', 43.5, { g: 2 });
save('work/ranch-listen.wav');

for (const s of ['wave-10-weapons', 'wave-11-ranch']) { fs.mkdirSync('work/page/' + s, { recursive: true });
  for (const [name, o] of Object.entries(set(s))) { if (o.stereo) { const m = new Float32Array(L.length); for (let i = 0; i < m.length; i++) m[i] = (L[i] + R[i]) / 2; K.save(`work/page/${s}/${name}.wav`, K.norm(m, -3)); continue; }
    let at = 0; const parts = o.files.map((f) => { const x = own(f.replace('.ogg', '')), r = [x, at, 0]; at += x.length / 48 + (x.length > 48000 ? 700 : 450); return r; });
    if (o.loop) for (let i = 1; i < 3; i++) parts.push([parts[0][0], i * parts[0][0].length / 48, 0]);
    K.save(`work/page/${s}/${name}.wav`, K.norm(K.mix(parts), -2)); } }
