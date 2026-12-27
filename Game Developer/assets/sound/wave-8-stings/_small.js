#!/usr/bin/env node
// The stings as the game's files, inside Wade, GD's 60 KB, and about 11 more for secret (Hank, SD, 2026-12-27).   node sfx\wave-8-stings\_small.js
// Run it after tools\sfx-ogg.js on wave-8-stings, which encodes at 48 kHz, quality 4 (72 KB without secret). At 32 kHz, quality 3,
// they weigh 59 KB and are nearer the masters than quality 2 at 48 kHz is (measured: 22 dB under against 20): there is
// next to nothing above 11 kHz in them to keep. It writes "rate" and "format" into the json.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('../../tools/paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const DIR = 'out/wave-8-stings/', file = DIR + 'game/wave-8-stings.json', json = JSON.parse(fs.readFileSync(file, 'utf8'));
let all = 0;
for (const s of Object.values(json.sounds)) {
  for (const ogg of s.files) {
    const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-i', DIR + ogg.replace(/\.ogg$/, '.wav'), '-ac', '1', '-ar', '32000', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', '3', DIR + 'game/' + ogg]);
    if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
    const size = fs.statSync(DIR + 'game/' + ogg).size; all += size; console.log(ogg.padEnd(20) + (size / 1024).toFixed(1) + ' KB');
  }
  s.rate = 32000;
}
json.format = 'ogg vorbis q3'; json.sample_rate = 32000; json.about = json.about.replace('48 kHz', '32 kHz');
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
console.log((all / 1024).toFixed(1) + ' KB in all' + (all > 72 * 1024 ? '   OVER 72 KB' : ''));
