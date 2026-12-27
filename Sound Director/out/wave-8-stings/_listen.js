#!/usr/bin/env node
// The gold stars and the end of a level: the listening file (Hank, SD, 2026-12-27).   node sfx\wave-8-stings\_listen.js
//
// work\stings-listen.wav (one side, 41 s). First as loud as the game would play them, with a shot for the measure:
//    0 s  the six-shooter
//    2 s  the first star        5 s  the second        8 s  the third, and the level is finished with it (8.75)
//   14 s  the other way round: the shot that drops the boss, and the level is finished (14.75)
//   19 s  what the game plays today: a star, and the level's end (22 s): Wade, GD's tones, redrawn from his code
// Then the new files alone and louder: 27 s star 1, 29 s star 2, 31 s the third, 33 s the end, 37 s the third and the end.
// work\stings-secret.wav (18 s): a hidden place found. As loud as the game: 0 s the hidden stone door (the hotel's) opens,
// 2 s he steps in, the new sound; 6 s the door again, 8 s what the game plays today (Wade, GD's tones). Then louder:
// 11 s the new one, 13.5 s again, 15.5 s the first star after it, to hear that they are kin.
// And a WAV for every row of the phone page (work\page\wave-8-stings\).
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-8-stings/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-8-stings.json', 'utf8')).sounds;
const SR = 48000, S = 42, y = new Float32Array(S * SR);
const add = (x, atS, g) => { const o = Math.round(atS * SR); for (let i = 0; i < x.length && o + i < y.length; i++) y[o + i] += x[i] * g; };
const game = (f) => K.load(SET + 'game/' + f + '.ogg');                       // the files the game gets, not the masters
const shot = K.load('out/wave-1-guns/revolver_shot_1.wav'), END = 0.75;
add(shot, 0, 1);
add(game('star_1'), 2, G.star.gain); add(game('star_2'), 5, G.star.gain);
add(game('star_last_1'), 8, G.star_last.gain); add(game('cleared_1'), 8 + END, G.cleared.gain);
add(shot, 14, 1); add(game('cleared_1'), 14 + END, G.cleared.gain);
// the stand-ins: a triangle wave that rises in 4 ms and dies over its length (his tone(), src/audio/sound.js)
const tone = (atS, dur, g, hz) => { const n = Math.round(dur * SR), x = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, p = (t * hz) % 1; x[i] = (4 * Math.abs(p - 0.5) - 1) * (t < 0.004 ? t / 0.004 : Math.pow(0.0001 / g, (t - 0.004) / (dur - 0.004))); } add(x, atS, g); };
[784, 988, 1175, 1568].forEach((f, i) => tone(19 + i * 0.07, i === 3 ? 0.7 : 0.18, 0.13, f));
[392, 523, 659, 784, 1047].forEach((f, i) => tone(21.5 + 0.5 + i * 0.16, i === 4 ? 0.9 : 0.24, 0.16, f));
console.log('as the game plays it: peak ' + K.toDb(K.peakOf(y).peak).toFixed(1) + ' dBFS (the shot)');
console.log('star_last with cleared: peak ' + K.toDb(K.peakOf(y.subarray(8 * SR, 13 * SR)).peak).toFixed(1) + ' dBFS');
add(game('star_1'), 27, 0.7); add(game('star_2'), 29, 0.7); add(game('star_last_1'), 31, 0.7); add(game('cleared_1'), 33, 0.7);
add(game('star_last_1'), 37, 0.62); add(game('cleared_1'), 37 + END, 0.7);
console.log('with each alone: peak ' + K.toDb(K.peakOf(y).peak).toFixed(1) + ' dBFS');
K.save('work/stings-listen.wav', y);
y.fill(0);
const DOOR = K.load('out/wave-4-hotel/secret_stone_1.wav'), DG = JSON.parse(fs.readFileSync('out/wave-4-hotel/game/wave-4-hotel.json', 'utf8')).sounds.secret_stone.gain;
add(DOOR, 0, DG); add(game('secret_1'), 2, G.secret.gain); add(DOOR, 6, DG);
[523, 659, 784, 1047].forEach((f, i) => tone(8 + i * 0.09, 0.22, 0.13, f));
add(game('secret_1'), 11, 0.7); add(game('secret_1'), 13.5, 0.7); add(game('star_1'), 15.5, 0.7);
K.save('work/stings-secret.wav', y.subarray(0, 18 * SR));
fs.mkdirSync('work/page/wave-8-stings', { recursive: true });
for (const n of ['star_1', 'star_2', 'star_last_1', 'cleared_1', 'secret_1']) K.save('work/page/wave-8-stings/' + n + '.wav', game(n));
