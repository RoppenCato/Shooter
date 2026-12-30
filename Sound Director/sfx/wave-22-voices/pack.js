#!/usr/bin/env node
// The outlaws' lines made ready for the game (Hank, SD, 2026-12-30).   node sfx\wave-22-voices\pack.js      (after speak.py)
// Every line is brought to its own loudness by how it is said (a shout, a call, a word to himself), so all of them play at ONE gain; written as out\wave-22-voices\*.wav
// and game\*.ogg with game\wave-22-voices.json: files, gain, seconds, the moment of the loudest syllable, and `words`, what each file says.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process'), K = require('../../tools/sfxkit.js'), P = require('../../tools/paths.json');
const SET = 'wave-22-voices', IN = `work/sfx/${SET}/`, OUT = `out/${SET}/`, L = JSON.parse(fs.readFileSync(`sfx/${SET}/lines.json`, 'utf8')), GAIN = 0.6, RATE = 24000, Q = '4';
const HOW = { shout: -8.5, call: -11.5, say: -16 };                                    // dB under the six-shooter, by the ear's measure
const WHEN = { see: 'he has spotted you', hear: 'he heard something', seek: 'he has lost you', hit: 'a ball has met him and he lives', down: 'he sees a friend fall', load: 'he loads: file 1 for a man with friends near, file 2 for any',
  near: 'your ball went past him', boom: 'file 1 for a stick of dynamite, file 3 for a burning bottle, files 2 and 4 for anything that bursts near him, the rocket too', won: 'he has hit you hard', idle: 'not disturbed, now and then, low' };
const WHO = { a: 'the old rasp', b: 'the young nervous one', c: 'the deep slow one', d: 'the hard one' };
const shot = K.loud(K.load('out/wave-1-guns/revolver_shot_1.wav'));
fs.mkdirSync(OUT + 'game', { recursive: true });
const json = { about: 'What the outlaws say (Hank, SD). One file a line, one man a letter: a man keeps his letter. Dry, one channel: the game puts it where he stands. One gain for all: how loud each line is lies in its file. "words" is what each file says, for whoever wants to write it on the screen. Stored at 24 kHz.', sounds: {} };
let all = 0, bad = 0;
for (const man of Object.keys(WHO)) for (const name of Object.keys(L)) { if (name === 'about') continue;
  const key = `voice_${man}_${name}`, s = { files: [], gain: GAIN, seconds: [], peak_ms: [], words: [], event: `${WHO[man]}: ${WHEN[name]}. Placed at him`, rate: RATE };
  L[name][man].forEach(([words, how], i) => { const f = `${key}_${i + 1}`, x = K.load(IN + f + '.wav'), y = K.gain(x, shot + HOW[how] - K.toDb(GAIN) - K.loud(x)), p = K.toDb(K.peakOf(y).peak);
    if (p > -1) { console.log(`${f}: peak ${p.toFixed(1)}, pressed a little`); for (let j = 0; j < y.length; j++) y[j] = Math.abs(y[j]) > 0.6 ? Math.sign(y[j]) * (0.6 + 0.28 * Math.tanh((Math.abs(y[j]) - 0.6) / 0.28)) : y[j]; }
    K.save(OUT + f + '.wav', y);
    const r = spawnSync(P.ffmpeg, ['-v', 'error', '-y', '-i', OUT + f + '.wav', '-ac', '1', '-ar', String(RATE), '-af', 'apad=pad_dur=0.02', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', Q, `${OUT}game/${f}.ogg`]);
    if (r.status) { console.error(String(r.stderr)); process.exit(1); }
    const kb = fs.statSync(`${OUT}game/${f}.ogg`).size / 1024; all += kb; if (kb > 60) { console.error(f + ' over 60 KB'); bad++; }
    s.files.push(f + '.ogg'); s.seconds.push(+(y.length / 48000).toFixed(3)); s.peak_ms.push(Math.round(K.peakOf(y).ms)); s.words.push(words.replace('Boss says, keep', 'Boss says keep')); });
  json.sounds[key] = s; }
fs.writeFileSync(`${OUT}game/${SET}.json`, JSON.stringify(json, null, 2) + '\n');
console.log(`${Object.values(json.sounds).reduce((n, s) => n + s.files.length, 0)} lines, ${all.toFixed(0)} KB in all`); process.exit(bad ? 1 : 0);
