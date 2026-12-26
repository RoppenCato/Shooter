#!/usr/bin/env node
// The train's two beds, which have two sides (Hank, SD, 2026-12-26).   node sfx\wave-3-train\_stereo.js
// Joins work\sfx\wave-3-train\<name>_L.wav and _R.wav to out\wave-3-train\<name>.wav, encodes
// out\wave-3-train\game\<name>.ogg (Vorbis, 48 kHz, two sides; the budget: 30 to 60 s, under 600 KB) and writes the
// two into out\wave-3-train\game\wave-3-train.json beside the mono sounds. Run it after tools\sfx-ogg.js, which
// writes that json anew. The gains are mine, by measure (NOTES.md says how).
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('../../tools/paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const WORK = 'work/sfx/wave-3-train', OUT = 'out/wave-3-train', BUDGET = 600 * 1024;
const BEDS = {
  train_bed: { gain: 0.18, q: '2', seconds: 38.4, event: 'level 3, the whole level, everywhere: the car\'s rumble, the wheels on the rail joints (one every 0.6 s, clack-clack 0.15 s apart), the wooden car working. A loop of 16 bars at 100 beats a minute; not placed. Start it at the same moment as train_engine and the music and they stay in step' },
  train_wind: { gain: 0.15, q: '2', seconds: 36, event: 'level 3: the wind out in the open (a roof, a platform, the flat car). A loop; not placed. This gain is on a roof; times 0.08 + 0.92 x "open" (0 inside a car, 1 in the open)' },
};
const run = (args) => { const r = spawnSync(FFMPEG, ['-v', 'error', '-y', ...args]); if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); } };
const file = `${OUT}/game/wave-3-train.json`, json = JSON.parse(fs.readFileSync(file, 'utf8'));
json.about += ' train_bed and train_wind are loops with two sides ("stereo": true), not placed in the world.';
for (const [name, b] of Object.entries(BEDS)) {
  run(['-i', `${WORK}/${name}_L.wav`, '-i', `${WORK}/${name}_R.wav`, '-filter_complex', '[0:a][1:a]join=inputs=2:channel_layout=stereo', '-c:a', 'pcm_s16le', `${OUT}/${name}.wav`]);
  run(['-i', `${OUT}/${name}.wav`, '-ar', '48000', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', b.q, `${OUT}/game/${name}.ogg`]);
  const size = fs.statSync(`${OUT}/game/${name}.ogg`).size;
  console.log(`${name}.ogg`.padEnd(20) + (size / 1024).toFixed(0).padStart(5) + ' KB' + (size > BUDGET ? '   OVER 600 KB' : ''));
  json.sounds[name] = { files: [name + '.ogg'], gain: b.gain, seconds: [b.seconds], loop: true, stereo: true, event: b.event };
}
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
