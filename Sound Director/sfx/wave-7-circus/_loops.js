#!/usr/bin/env node
// The circus's four loops as the game's files (Hank, SD, 2026-12-27).   node sfx\wave-7-circus\_loops.js
// Run it after tools\sfx-ogg.js, which encodes every sound at 48 kHz and writes game\wave-7-circus.json anew. The
// loops are stored at a lower rate (none of them holds anything above half its rate; the browser brings every file
// to its own rate when it decodes it). This script encodes them again over sfx-ogg's files and writes "rate", and
// "twice" for the tent's bed, which the game plays as two copies (see build.js), into the json.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('../../tools/paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const OUT = 'out/wave-7-circus';
const LOW = {   // name: [rate, quality, played twice at once]
  clockwork: [24000, '1', false], carousel: [16000, '1', false], wheel_creak: [16000, '1', false], canvas: [16000, '0', true],
};
const file = `${OUT}/game/wave-7-circus.json`, json = JSON.parse(fs.readFileSync(file, 'utf8'));
json.about += ' The sounds with a "rate" are stored at that rate, not 48 kHz (they hold nothing above half of it). A sound with "twice": true is a bed with one side: play two copies at once, one to the left at its own speed, one to the right started half the loop in and 6 in 100 slower (playbackRate 0.94).';
let all = 0;
for (const [name, s] of Object.entries(json.sounds)) {
  const low = LOW[name];
  for (const ogg of s.files) {
    if (low) { const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-i', `${OUT}/${ogg.replace(/\.ogg$/, '.wav')}`, '-ac', '1', '-ar', String(low[0]), '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', low[1], `${OUT}/game/${ogg}`]);
      if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); } }
    const size = fs.statSync(`${OUT}/game/${ogg}`).size; all += size;
    console.log(ogg.padEnd(24) + (size / 1024).toFixed(1).padStart(7) + ' KB' + (low ? '   ' + low[0] / 1000 + ' kHz' : ''));
  }
  if (low) { s.rate = low[0]; if (low[2]) s.twice = true; }
}
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
console.log(`${Object.keys(json.sounds).length} sounds, ${(all / 1024).toFixed(0)} KB in all`);
