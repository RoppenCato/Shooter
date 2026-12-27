#!/usr/bin/env node
// The bosses' sounds: the listening file (Hank, SD, 2026-12-27).   node sfx\wave-9-bosses\_listen.js
//
// work\bosses-listen.wav: as loud as the game would play them (its own files, a little distance taken off), with a shot
// first for the measure. The times are printed: they go in NOTES.md, the page and the message.
// And a WAV for every row of the phone page (work\page\wave-9-bosses\): each file of the sound, one after the other, louder.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-9-bosses/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-9-bosses.json', 'utf8')).sounds;
const SR = 48000, y = new Float32Array(90 * SR); let end = 0;
const add = (x, atS, g) => { const o = Math.round(atS * SR); for (let i = 0; i < x.length && o + i < y.length; i++) y[o + i] += x[i] * g; end = Math.max(end, atS + x.length / SR); };
const own = (f) => K.load(SET + 'game/' + f + '.ogg'), gn = (f) => G[f.replace(/_\d$/, '')].gain;
const near = (f, atS, d) => { const reach = Number((/reach (\d+)/.exec(G[f.replace(/_\d$/, '')].event) || [0, 14])[1]); add(own(f), atS, gn(f) / (1 + (d / reach) ** 2)); };   // the game's own rule, d metres off
const other = (set, f) => { const j = JSON.parse(fs.readFileSync(`out/${set}/game/${set}.json`, 'utf8')).sounds[f.replace(/_\d$/, '')]; return [K.load(`out/${set}/game/${f}.ogg`), j.gain]; };
const say = (t, w) => console.log(`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}  ${w}`);
let t = 0; say(t, 'the six-shooter, for the measure'); add(...(([x, g]) => [x, 0, g])(other('wave-1-guns', 'revolver_shot_1')));
t = 2; say(t, 'Quill: four laughs, 6 m off'); [1, 2, 3, 4].forEach((v, i) => near('boss_laugh_' + v, t + i * 3, 6));
t = 14.5; say(t, 'Quill again, two rooms away (22 m)'); near('boss_laugh_2', t, 22); near('boss_laugh_4', t + 3, 22);
t = 21.5; say(t, 'dynamite: the fuse, 2.2 s, and it goes off, 5 m away'); near('boss_fuse_1', t, 4); near('boss_blast_1', t + 2.2, 5);
t = 27; say(t, 'the second blast, 12 m away'); near('boss_fuse_1', t, 11); near('boss_blast_2', t + 2.2, 12);
t = 32.5; say(t, 'Hollis opens the valve'); near('boss_steam_1', t, 3);
t = 39.5; say(t, 'Rook calls his guards'); near('boss_whistle_1', t, 8);
t = 43; say(t, 'Rook draws, runs (0.8 s later), cuts twice'); near('boss_sabre_1', t, 6); near('boss_cut_1', t + 1.7, 2); near('boss_cut_2', t + 2.5, 2);
t = 48; say(t, 'Shrike: a full barrel bursts, twice'); near('boss_cask_1', t, 5); near('boss_cask_2', t + 2, 5);
t = 52.5; say(t, 'Shrike: the mallet on the boards, twice'); near('boss_slam_1', t, 4); near('boss_slam_1', t + 1.5, 4);
t = 56; say(t, 'Varn blows out his lamps'); near('boss_snuff_1', t, 6);
const out = K.cut(y, 0, (end + 0.5) * 1000), p = K.peakOf(out).peak;
console.log('peak ' + K.toDb(p).toFixed(1) + ' dBFS, ' + (out.length / SR).toFixed(1) + ' s'); K.save('work/bosses-listen.wav', out);
fs.mkdirSync('work/page/wave-9-bosses', { recursive: true });
for (const [name, s] of Object.entries(G)) { const parts = s.files.map((f) => own(f.replace('.ogg', ''))); let at = 0; const L = parts.map((x) => { const r = [x, at, 0]; at += x.length / 48 + 700; return r; }); if (name === 'boss_fuse') L.push([own('boss_blast_1'), 2200, 0]);
  K.save('work/page/wave-9-bosses/' + name + '.wav', K.norm(K.mix(L), -2)); }
