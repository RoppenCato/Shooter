#!/usr/bin/env node
// Digging and climbing as the game's files (Hank, SD, 2026-12-28).   node sfx\wave-17-dig-climb\_small.js
// Run it after tools\sfx-ogg.js, which writes game\wave-17-dig-climb.json anew. Stored at 24 kHz (neither holds anything above 6.5 kHz; the browser brings every file to its own
// rate), with 20 ms of nothing after each: the packing cuts a short file's end.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('../../tools/paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const SET = 'wave-17-dig-climb', OUT = 'out/' + SET, RATE = 24000;
const file = `${OUT}/game/${SET}.json`, json = JSON.parse(fs.readFileSync(file, 'utf8'));
json.about += ' All are stored at 24 kHz ("rate").';
let all = 0;
for (const [name, s] of Object.entries(json.sounds)) {
  let kb = 0;
  for (const ogg of s.files) {
    const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-i', `${OUT}/${ogg.replace(/\.ogg$/, '.wav')}`, '-ac', '1', '-ar', String(RATE), '-af', 'apad=pad_dur=0.02', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', '2', `${OUT}/game/${ogg}`]);
    if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
    kb += fs.statSync(`${OUT}/game/${ogg}`).size / 1024;
  }
  s.rate = RATE; all += kb; console.log(name.padEnd(8) + s.files.length + ' files ' + kb.toFixed(1).padStart(6) + ' KB');
}
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
console.log(`${Object.keys(json.sounds).length} sounds, ${all.toFixed(1)} KB in all`);
