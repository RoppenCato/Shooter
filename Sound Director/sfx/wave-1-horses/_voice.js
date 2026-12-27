#!/usr/bin/env node
// The horses' voices and the hens as the game's files, small (Hank, SD, 2026-12-27).   node sfx\wave-1-horses\_voice.js
// Run it after tools\sfx-ogg.js on wave-1-horses and wave-1-land, which encodes at 48 kHz. These recordings hold next
// to nothing above 8 kHz and they go into the first load, so they are stored at 24 kHz (the browser brings every file
// to its own rate when it decodes it). It writes "rate" into the two json files.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('../../tools/paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
let all = 0;
for (const [set, names] of [['wave-1-horses', ['horse_snort', 'horse_cry', 'horse_chew', 'horse_drink']], ['wave-1-land', ['hens_scatter']]]) {
  const file = `out/${set}/game/${set}.json`, json = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const n of names) {
    for (const ogg of json.sounds[n].files) {
      const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-i', `out/${set}/${ogg.replace(/\.ogg$/, '.wav')}`, '-ac', '1', '-ar', '24000', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', '1', `out/${set}/game/${ogg}`]);
      if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
      all += fs.statSync(`out/${set}/game/${ogg}`).size;
    }
    json.sounds[n].rate = 24000;
  }
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
}
console.log((all / 1024).toFixed(0) + ' KB in all');
