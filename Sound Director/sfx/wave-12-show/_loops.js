#!/usr/bin/env node
// The loops of the show as the game's files (Hank, SD, 2026-12-28).   node sfx\wave-12-show\_loops.js
// Run it after tools\sfx-ogg.js, which encodes every sound at 48 kHz and writes game\wave-12-show.json anew. The
// loops are stored at a lower rate (none of them holds anything above half its rate; the browser brings every file
// to its own rate when it decodes it). This script encodes them again over sfx-ogg's files and writes "rate", and
// Each loop is brought to its lower rate with itself before and after it, so the join is as smooth as the rest. And
// "twice" for the two beds, which the game plays as two copies (see build.js), into the json.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('../../tools/paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const OUT = 'out/wave-12-show';
const LOW = {   // name: [rate, quality, played twice at once]
  crowd_bed: [16000, '1', true], tent_air: [16000, '0', true], ring_fire: [24000, '1', false], winch: [24000, '1', false], swing_air: [16000, '1', false],
};
const file = `${OUT}/game/wave-12-show.json`, json = JSON.parse(fs.readFileSync(file, 'utf8'));
json.about += ' The sounds with a "rate" are stored at that rate, not 48 kHz (they hold nothing above half of it). A sound with "twice": true is a bed with one side: play two copies at once, one to the left at its own speed, one to the right started half the loop in and 6 in 100 slower (playbackRate 0.94).';
let all = 0;
for (const [name, s] of Object.entries(json.sounds)) {
  const low = LOW[name];
  for (const ogg of s.files) {
    if (low) { const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-stream_loop', '2', '-i', `${OUT}/${ogg.replace(/\.ogg$/, '.wav')}`, '-ac', '1', '-ar', String(low[0]), '-af', `aresample=${low[0]},atrim=start_sample=${Math.round(s.seconds[0] * low[0])}:end_sample=${Math.round(s.seconds[0] * low[0]) * 2},asetpts=N/SR/TB`, '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', low[1], `${OUT}/game/${ogg}`]);
      if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); } }
    const size = fs.statSync(`${OUT}/game/${ogg}`).size; all += size;
    console.log(ogg.padEnd(24) + (size / 1024).toFixed(1).padStart(7) + ' KB' + (low ? '   ' + low[0] / 1000 + ' kHz' : ''));
  }
  if (low) { s.rate = low[0]; if (low[2]) s.twice = true; }
}
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
console.log(`${Object.keys(json.sounds).length} sounds, ${(all / 1024).toFixed(0)} KB in all`);
