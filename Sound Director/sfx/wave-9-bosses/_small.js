#!/usr/bin/env node
// The bosses' sounds as the game's files, inside Wade, GD's 160 KB (Hank, SD, 2026-12-27).   node sfx\wave-9-bosses\_small.js
// Run it after tools\sfx-ogg.js on wave-9-bosses, which encodes at 48 kHz, quality 4 (272 KB). Each sound is stored at
// the rate and quality that cost it least (measured against the masters): a laugh holds nothing above 9 kHz, a blast
// nothing above 5; only the sabre needs its top. It writes "rate" and "quality" into the json.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('../../tools/paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const DIR = 'out/wave-9-bosses/', file = DIR + 'game/wave-9-bosses.json', json = JSON.parse(fs.readFileSync(file, 'utf8'));
const HOW = { boss_laugh: [24000, 1], boss_fuse: [24000, 1], boss_blast: [24000, 2], boss_steam: [22050, 0], boss_whistle: [24000, 1],
  boss_sabre: [32000, 2], boss_cut: [24000, 2], boss_cask: [24000, 2], boss_slam: [24000, 2], boss_snuff: [24000, 1] };
let all = 0;
for (const [name, s] of Object.entries(json.sounds)) {
  const [rate, q] = HOW[name]; let sum = 0;
  for (const ogg of s.files) {
    const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-i', DIR + ogg.replace(/\.ogg$/, '.wav'), '-ac', '1', '-ar', String(rate), '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', String(q), DIR + 'game/' + ogg]);
    if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
    sum += fs.statSync(DIR + 'game/' + ogg).size;
  }
  s.rate = rate; s.quality = q; all += sum; console.log(name.padEnd(14) + s.files.length + '  ' + (sum / 1024).toFixed(1).padStart(5) + ' KB   ' + rate / 1000 + ' kHz, q' + q);
}
json.format = 'ogg vorbis, each at its own rate and quality'; delete json.sample_rate; json.about = json.about.replace('48 kHz', '22 to 32 kHz');
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
console.log((all / 1024).toFixed(1) + ' KB in all' + (all > 160 * 1024 ? '   OVER 160 KB' : ''));
