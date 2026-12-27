#!/usr/bin/env node
// What takes a ball and what falls: the listening file (Hank, SD, 2026-12-27).   node sfx\wave-6-things\_listen.js
//
// work\things-listen.wav (one side, 50 s). First each sound as loud as the game would play it, five metres off,
// with what the game plays in its place today first, so the two can be compared:
//    0 s  a ball into a crate: the shot and today's hit (bullet_wood), then the new one three times (1.3, 2.6, 3.9)
//    6 s  a ball into a sofa: today's (the wood hit), then the new one three times (7.3, 8.6, 9.9)
//   12 s  a lamp shot out: today's (smash_glass), then the new one three times (13.4, 14.8, 16.2)
//   19 s  a spittoon lands: today's (thud_boards), then the new one three times (20.2, 21.6, 23.0)
//   25 s  a suitcase lands: today's (thud_boards), then the new one three times (26.0, 27.0, 28.0)
// Then every new file alone and far louder, from 31 s: wood 1 2 3, sofa 1 2 3, lamp 1 2 3, spittoon 1 2 3,
// suitcase 1 2 3, one a second.
// And a WAV for every row of the phone page (work\page\wave-6-things\).
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-6-things/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-6-things.json', 'utf8')).sounds;
const HITS = JSON.parse(fs.readFileSync('out/wave-1-hits/game/wave-1-hits.json', 'utf8')).sounds, THINGS = JSON.parse(fs.readFileSync('out/wave-1-things/game/wave-1-things.json', 'utf8')).sounds;
const SR = 48000, S = 50, y = new Float32Array(S * SR);
const add = (x, atS, g) => { const o = Math.round(atS * SR); for (let i = 0; i < x.length && o + i < y.length; i++) y[o + i] += x[i] * g; };
const one = (name, v) => K.load(SET + name + '_' + v + '.wav');
const k = (d, reach) => 1 / (1 + (d / reach) * (d / reach)), near = 0.25 + 0.75 * k(5, 16);          // the game's own factor for a thing 5 m off
const shot = K.load('out/wave-1-guns/revolver_shot_1.wav'), late = 5 / 250;                              // a hit is heard a moment after the shot
const fired = (t, x, g) => { add(shot, t, 1); add(x, t + late, g * near); };
fired(0, K.load('out/wave-1-hits/bullet_wood_1.wav'), HITS.bullet_wood.gain);
for (let v = 1; v <= 3; v++) fired(1.3 * v, one('worn_wood', v), G.worn_wood.gain);
fired(6, K.load('out/wave-1-hits/bullet_wood_2.wav'), HITS.bullet_wood.gain);
for (let v = 1; v <= 3; v++) fired(6 + 1.3 * v, one('worn_cloth', v), G.worn_cloth.gain);
fired(12, K.load('out/wave-1-things/smash_glass_1.wav'), THINGS.smash_glass.gain);
for (let v = 1; v <= 3; v++) fired(12 + 1.4 * v, one('smash_lamp', v), G.smash_lamp.gain);
add(K.load('out/wave-1-things/thud_boards_1.wav'), 19, THINGS.thud_boards.gain * near);
for (let v = 1; v <= 3; v++) add(one('thud_metal', v), 18.8 + 1.4 * v, G.thud_metal.gain * near);
add(K.load('out/wave-1-things/thud_boards_2.wav'), 25, THINGS.thud_boards.gain * near);
for (let v = 1; v <= 3; v++) add(one('thud_case', v), 25 + v, G.thud_case.gain * near);
console.log('as the game plays it: peak ' + K.toDb(K.peakOf(y.subarray(0, 30 * SR)).peak).toFixed(1) + ' dBFS (the shot)');
['worn_wood', 'worn_cloth', 'smash_lamp', 'thud_metal', 'thud_case'].forEach((name, n) => { for (let v = 1; v <= 3; v++) add(one(name, v), 31 + n * 3.6 + (v - 1) * 1.05, 0.7); });
console.log('with each alone: peak ' + K.toDb(K.peakOf(y).peak).toFixed(1) + ' dBFS');
K.save('work/things-listen.wav', y);
fs.mkdirSync('work/page/wave-6-things', { recursive: true });
for (const name of Object.keys(G)) for (let v = 1; v <= 3; v++) K.save(`work/page/wave-6-things/${name}_${v}.wav`, one(name, v));
