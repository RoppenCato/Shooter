#!/usr/bin/env node
// The ranch's sounds as the game's files, small (Hank, SD, 2026-12-27).   node sfx\wave-11-ranch\_small.js
// Run it after tools\sfx-ogg.js out\wave-11-ranch, which encodes at 48 kHz, quality 4. Each sound is stored at the rate and quality that cost it
// least. The bed (ranch_air, stereo) is joined from its two sides only when its file is not there; its row is written into the json.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process'), PATHS = require('../../tools/paths.json');
const FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const run = (a) => { const r = spawnSync(FFMPEG, ['-v', 'error', '-y', ...a]); if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); } };
const EXACT = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis'];
const HOW = { ranch_hens: [24000, 1], board_pick: [24000, 2], land_hay: [32000, 2], step_hay: [32000, 2], barn_owl: [16000, 2], barn_creak: [16000, 2], barn_cat: [16000, 1] };
const AIR = { files: ['ranch_air.ogg'], gain: 0.13, seconds: [40], loop: true, stereo: true, event: 'the ranch, looped for as long as he is there; not placed in the world', rate: 32000, quality: 0 };
const DIR = 'out/wave-11-ranch/', W = 'work/sfx/wave-11-ranch/ranch_air_', file = DIR + 'game/wave-11-ranch.json', json = JSON.parse(fs.readFileSync(file, 'utf8')); let all = 0;
if (!fs.existsSync(DIR + 'game/ranch_air.ogg')) run(['-i', W + 'L.wav', '-i', W + 'R.wav', '-filter_complex', '[0:a][1:a]join=inputs=2:channel_layout=stereo', '-ar', '32000', ...EXACT, '-q:a', '0', DIR + 'game/ranch_air.ogg']);
all += fs.statSync(DIR + 'game/ranch_air.ogg').size; delete json.sounds.ranch_air;
for (const [name, s] of Object.entries(json.sounds)) { const [rate, q] = HOW[name] || [32000, 2]; let sum = 0;
  for (const ogg of s.files) { run(['-i', DIR + ogg.replace(/\.ogg$/, '.wav'), '-ac', '1', '-ar', String(rate), ...EXACT, '-q:a', String(q), DIR + 'game/' + ogg]); sum += fs.statSync(DIR + 'game/' + ogg).size; }
  if (name === 'barn_cat') s.loop = true;
  s.rate = rate; s.quality = q; all += sum; console.log(name.padEnd(12) + s.files.length + '  ' + (sum / 1024).toFixed(1).padStart(5) + ' KB   ' + rate / 1000 + ' kHz, q' + q); }
json.sounds = { ranch_air: AIR, ...json.sounds };
json.format = 'ogg vorbis, each at its own rate and quality'; delete json.sample_rate; json.about = json.about.replace('48 kHz', '16 to 32 kHz');
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n'); console.log('wave-11-ranch: ' + (all / 1024).toFixed(1) + ' KB in all');
