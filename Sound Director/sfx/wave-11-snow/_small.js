#!/usr/bin/env node
// Silver Stair's sounds as the game's files, small (Hank, SD, 2026-12-27).   node sfx\wave-11-snow\_small.js
// Run it after tools\sfx-ogg.js out\wave-11-snow, which encodes at 48 kHz, quality 4. Each sound is stored at the rate and quality
// that cost it least. The six loops are joined from their two sides here (stereo) and written into the json.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process'), PATHS = require('../../tools/paths.json');
const FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const run = (a) => { const r = spawnSync(FFMPEG, ['-v', 'error', '-y', ...a]); if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); } };
const EXACT = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis'];
const TOP = [32000, 2], MID = [24000, 2], LOW = [24000, 1];
const HOW = { bell_snow: TOP, slide_crack: MID, slide_run: MID, slide_after: LOW, axe_draw: TOP, axe_ice: TOP, spike_ice: TOP, axe_stone: TOP, trap_snap: TOP, trap_shot: TOP, snow_whirl: MID, ore_start: MID, ore_joint: TOP, ore_brake: MID, ore_stop: MID, step_snow: LOW, land_snow: LOW, axe_swing: LOW };
const LOOPS = {
  cable_bed: { gain: 0.18, seconds: 24, rate: 24000, q: 1, event: 'he rides the cable cart, looped from the first jerk to the stop; not placed. With the brake off play it at a rate of 1.35 (up from 1 in a second and a half)' },
  cloud_wind: { gain: 0.1, seconds: 26, rate: 16000, q: 1, event: 'inside the cloud, looped; not placed. Over to cliff_wind in about 3 s as he comes out on top' },
  cliff_wind: { gain: 0.13, seconds: 36, rate: 32000, q: 0, event: 'out of the cloud, the town: looped for the rest of the level; not placed. Under a roof at 0.3' },
  ore_bed: { gain: 0.2, seconds: 14, rate: 24000, q: 1, event: 'he rides the ore cart in the open, looped; not placed. By the speed v (m a second): rate 0.72 + 0.07 v; of this gain (v / 4) ^ 0.8 up to 4, then 0.06 more for each metre a second' },
  ore_rock: { gain: 0.34, seconds: 14, rate: 24000, q: 1, event: 'the same wheels inside the rock: START IT IN THE SAME FRAME AS ore_bed AND GIVE IT THE SAME RATE, always; at the mouth one goes down as the other comes up, in about 0.3 s, and back in the hall. The same rule for its gain' },
  hall_bed: { gain: 0.12, seconds: 32, rate: 24000, q: 1, round: true, event: 'the great hall inside the mountain, looped; not placed. 0.4 of it in the tunnels. cliff_wind at 0.12 under it. The fire is not in it' },
};
const DIR = 'out/wave-11-snow/', file = DIR + 'game/wave-11-snow.json', json = JSON.parse(fs.readFileSync(file, 'utf8')), beds = {}; let all = 0;
for (const [name, o] of Object.entries(LOOPS)) {
  run(['-i', `work/sfx/wave-11-snow/${name}_L.wav`, '-i', `work/sfx/wave-11-snow/${name}_R.wav`, '-filter_complex', '[0:a][1:a]join=inputs=2:channel_layout=stereo', '-c:a', 'pcm_s16le', `${DIR}${name}.wav`]);
  // `round`: brought to its rate with itself before and after it. At q 0 its join had a step 13 times the largest beside it (2026-12-28)
  const n = Math.round(o.seconds * o.rate), once = o.round ? ['-af', `aresample=${o.rate},atrim=start_sample=${n}:end_sample=${2 * n},asetpts=N/SR/TB`] : [];
  run([...(o.round ? ['-stream_loop', '3'] : []), '-i', `${DIR}${name}.wav`, '-ar', String(o.rate), ...once, ...EXACT, '-q:a', String(o.q), `${DIR}game/${name}.ogg`]);
  const kb = fs.statSync(`${DIR}game/${name}.ogg`).size; all += kb; console.log(name.padEnd(14) + '1  ' + (kb / 1024).toFixed(1).padStart(5) + ` KB   ${o.rate / 1000} kHz, q${o.q}, stereo`);
  beds[name] = { files: [name + '.ogg'], gain: o.gain, seconds: [o.seconds], loop: true, stereo: true, event: o.event, rate: o.rate, quality: o.q };
}
for (const k of Object.keys(LOOPS)) delete json.sounds[k];
for (const [name, s] of Object.entries(json.sounds)) { const [rate, q] = HOW[name] || MID; let sum = 0;
  for (const ogg of s.files) { run(['-i', DIR + ogg.replace(/\.ogg$/, '.wav'), '-ac', '1', '-ar', String(rate), ...EXACT, '-q:a', String(q), DIR + 'game/' + ogg]); sum += fs.statSync(DIR + 'game/' + ogg).size; }
  if (name === 'slide_run') s.gain = Math.min(s.gain, 0.95);      // the encoder lifts its peak by 0.2 dB: it stays under -1 dBFS
  s.rate = rate; s.quality = q; all += sum; console.log(name.padEnd(14) + s.files.length + '  ' + (sum / 1024).toFixed(1).padStart(5) + ' KB   ' + rate / 1000 + ' kHz, q' + q); }
json.sounds = { ...beds, ...json.sounds };
json.format = 'ogg vorbis, each at its own rate and quality'; delete json.sample_rate; if (json.about) json.about = json.about.replace('48 kHz', '16 to 32 kHz');
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n'); console.log('wave-11-snow: ' + (all / 1024).toFixed(1) + ' KB in all');
