#!/usr/bin/env node
// Is a sound heard under the player's own shot? (Hank, SD, 2026-12-24)
// A sound the game starts at the player's shot (a ball into a sign, a wall, a bottle, a man) is laid beside the
// shot as the game plays it, and measured against it in short windows and three bands. The six-shooter at the ear
// covers a quiet knock for a third of a second: what is heard of a hit is what is left of it then.
//   node tools\under-shot.js out\<set> [name ...] [--metres 8] [--reach 14] [--floor 0.25] [--times X]
//        [--wait S] [--shot out\wave-1-guns\revolver_shot_1.wav]
//   the game's gain is the set's gain times (floor + (1 - floor) / (1 + (metres/reach)^2)), or times X when given;
//   the sound starts metres/250 s after the shot (the game's hitDelay), plus --wait.
// A window counts as heard when, in one band (250 to 1000 Hz, 1 to 4 kHz, over 4 kHz), the sound is no more than
// 6 dB under the shot there and over -58 dBFS. Printed for each file: when it is first heard after the shot, for
// how long in all, and its best moment. A rough measure for a sound nobody here can hear, not an ear.
'use strict';
const fs = require('fs'), path = require('path');
const K = require('./sfxkit.js');
const args = process.argv.slice(2), opt = {}, names = [];
for (let i = 0; i < args.length; i++) { if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[++i]; else names.push(args[i]); }
const dir = names.shift();
if (!dir) { console.error('usage: node tools/under-shot.js out/<set> [name ...] [--metres 8] [--reach 14] [--floor 0.25] [--times X] [--wait S] [--shot FILE]'); process.exit(1); }
const metres = Number(opt.metres ?? 8), reach = Number(opt.reach ?? 14), floor = Number(opt.floor ?? 0.25), wait = Number(opt.wait ?? 0);
const times = opt.times !== undefined ? Number(opt.times) : floor + (1 - floor) / (1 + (metres / reach) * (metres / reach));
const delay = Math.min(0.4, metres / 250) + wait;
const set = JSON.parse(fs.readFileSync(path.join(dir, 'game', path.basename(dir) + '.json'), 'utf8')).sounds;
const bands = (x) => [K.lp(K.hp(x, 250), 1000), K.lp(K.hp(x, 1000), 4000), K.hp(x, 4000)];
const BAND = ['250-1k', '1-4k', '>4k'], WIN = 50, HOP = 25, END = 1500;
const db = (v) => 20 * Math.log10(v + 1e-9);
const env = (x, fromMs) => { const out = []; for (let t = 0; t + WIN <= END; t += HOP) { const a = Math.round((t - fromMs) * 48), b = a + WIN * 48; let s = 0; for (let i = Math.max(0, a); i < Math.min(x.length, b); i++) s += x[i] * x[i]; out.push(Math.max(-90, db(Math.sqrt(s / (WIN * 48))))); } return out; };
const shot = bands(K.load(opt.shot || 'out/wave-1-guns/revolver_shot_1.wav')).map((b) => env(b, 0));
console.log(`${path.basename(dir)} at ${metres} m: the game's gain times ${times.toFixed(2)}, started ${(delay * 1000).toFixed(0)} ms after the shot`);
console.log('file'.padEnd(24) + 'long ms'.padStart(8) + '  first heard'.padEnd(15) + 'heard for'.padEnd(11) + 'its best moment (the sound against the shot, in its best band)');
for (const name of (names.length ? names : Object.keys(set))) {
  if (!set[name]) { console.log(name + ': not in the set'); continue; }
  set[name].files.forEach((f, v) => {
    const x = K.gain(K.load(path.join(dir, f.replace(/\.ogg$/, '.wav'))), db(set[name].gain * times));
    const e = bands(x).map((b) => env(b, delay * 1000));
    let first = -1, heard = 0, best = -99, bestAt = 0, bestBand = 0, bestLvl = 0;
    for (let w = 0; w < e[0].length; w++) { let ok = false; for (let b = 0; b < 3; b++) { const m = e[b][w] - shot[b][w]; if (e[b][w] > -58 && m >= -6) ok = true; if (e[b][w] > -58 && m > best) { best = m; bestAt = w * HOP; bestBand = b; bestLvl = e[b][w]; } } if (ok) { heard += HOP; if (first < 0) first = w * HOP; } }
    console.log(f.replace(/\.ogg$/, '').padEnd(24) + String(Math.round(x.length / 48)).padStart(8) + '  ' + (first < 0 ? 'never' : first + ' ms').padEnd(13) + (heard + ' ms').padEnd(11) + (best > -99 ? `${best >= 0 ? '+' : ''}${best.toFixed(0)} dB at ${bestAt} ms in ${BAND[bestBand]}, ${bestLvl.toFixed(0)} dBFS` : 'nothing over -58 dBFS'));
  });
}
