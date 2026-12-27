#!/usr/bin/env node
// The new weapons' and the ranch's sounds as the game's files, small (Hank, SD, 2026-12-27).   node sfx\wave-10-weapons\_small.js
// Run it after tools\sfx-ogg.js on both sets, which encodes at 48 kHz, quality 4. Each sound is stored at the rate and
// quality that cost it least. The ranch's air is joined from its two sides here (stereo) and written into its json.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process'), PATHS = require('../../tools/paths.json');
const FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const run = (a) => { const r = spawnSync(FFMPEG, ['-v', 'error', '-y', ...a]); if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); } };
const EXACT = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis'];
const TOP = [32000, 2], MID = [24000, 2], LOW = [24000, 1];
const HOW = { heavy_shot: [32000, 1], heavy_draw: TOP, heavy_open: TOP, pair_left: TOP, pair_draw: TOP, pair_reload: [32000, 1], derringer_shot: TOP, derringer_open: TOP, derringer_round: TOP, derringer_shut: TOP,
  derringer_draw: LOW, dynamite_match: MID, dynamite_fuse: LOW, lasso_run: LOW, lasso_whirl: LOW, lasso_throw: LOW, outlaw_dragged: LOW, outlaw_pulled: LOW, outlaw_rise: LOW, ranch_hens: LOW, weapon_found: MID };
function small(set, about) {
  const DIR = `out/${set}/`, file = `${DIR}game/${set}.json`, json = JSON.parse(fs.readFileSync(file, 'utf8')); let all = 0;
  if (set === 'wave-11-ranch') {
    run(['-i', 'work/sfx/wave-11-ranch/ranch_air_L.wav', '-i', 'work/sfx/wave-11-ranch/ranch_air_R.wav', '-filter_complex', '[0:a][1:a]join=inputs=2:channel_layout=stereo', '-c:a', 'pcm_s16le', DIR + 'ranch_air.wav']);
    run(['-i', DIR + 'ranch_air.wav', '-ar', '32000', ...EXACT, '-q:a', '0', DIR + 'game/ranch_air.ogg']);
    json.sounds = { ranch_air: { files: ['ranch_air.ogg'], gain: 0.13, seconds: [40], loop: true, stereo: true, event: 'the ranch, looped for as long as he is there; not placed in the world', rate: 32000, quality: 0 }, ...json.sounds };
    all += fs.statSync(DIR + 'game/ranch_air.ogg').size; console.log('ranch_air        1  ' + (all / 1024).toFixed(1) + ' KB   32 kHz, q0, stereo');
  }
  for (const [name, s] of Object.entries(json.sounds)) { if (s.stereo) continue; const [rate, q] = HOW[name] || MID; let sum = 0;
    for (const ogg of s.files) { run(['-i', DIR + ogg.replace(/\.ogg$/, '.wav'), '-ac', '1', '-ar', String(rate), ...EXACT, '-q:a', String(q), DIR + 'game/' + ogg]); sum += fs.statSync(DIR + 'game/' + ogg).size; }
    if (name === 'pair_left') s.gain = Math.min(s.gain, 0.94);      // the encoder lifts one file's peak by 0.4 dB: it stays under -1 dBFS
    s.rate = rate; s.quality = q; all += sum; console.log(name.padEnd(17) + s.files.length + '  ' + (sum / 1024).toFixed(1).padStart(5) + ' KB   ' + rate / 1000 + ' kHz, q' + q); }
  json.format = 'ogg vorbis, each at its own rate and quality'; delete json.sample_rate; if (json.about) json.about = json.about.replace('48 kHz', '24 to 32 kHz');
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n'); console.log(set + ': ' + (all / 1024).toFixed(1) + ' KB in all\n');
}
small('wave-10-weapons'); small('wave-11-ranch');
