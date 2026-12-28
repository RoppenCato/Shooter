#!/usr/bin/env node
// The longer levels' sounds as the game's files (Hank, SD, 2026-12-28).   node sfx\wave-16-ways\_small.js
// Run it after tools\sfx-ogg.js, which writes game\wave-16-ways.json anew. The level's budget is 60 KB (Wade, GD), so each is stored at 24 kHz (none holds anything above 7.5 kHz;
// the browser brings every file to its own rate). 20 ms of nothing after each: the packing cuts a short file's end. The engine's start gets the gain that makes it one engine with its loop: the loop's own gain, and what build.js measured on top.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('../../tools/paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const OUT = 'out/wave-16-ways', RATE = 24000;
const file = `${OUT}/game/wave-16-ways.json`, json = JSON.parse(fs.readFileSync(file, 'utf8'));
json.about += ' All are stored at 24 kHz ("rate").';
let all = 0;
for (const [name, s] of Object.entries(json.sounds)) {
  for (const ogg of s.files) {
    const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-i', `${OUT}/${ogg.replace(/\.ogg$/, '.wav')}`, '-ac', '1', '-ar', String(RATE), ...(name === 'engine_start' ? [] : ['-af', 'apad=pad_dur=0.02']), '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', '2', `${OUT}/game/${ogg}`]);
    if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
    const size = fs.statSync(`${OUT}/game/${ogg}`).size; all += size; console.log(ogg.padEnd(24) + (size / 1024).toFixed(1).padStart(7) + ' KB');
  }
  s.rate = RATE;
}
const loop = require('../../out/wave-5-lake/game/wave-5-lake.json').sounds.steam_engine.gain, over = JSON.parse(fs.readFileSync('work/sfx/wave-16-ways/engine.json')).over;
json.sounds.engine_start.gain = +(loop * Math.pow(10, over / 20)).toFixed(3); json.sounds.engine_start.hand_ms = 5000;   // the loop begins here
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
console.log(`${Object.keys(json.sounds).length} sounds, ${(all / 1024).toFixed(0)} KB in all; engine_start gain ${json.sounds.engine_start.gain}`);
