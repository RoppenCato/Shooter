#!/usr/bin/env node
// sfx-ogg: a levelled set as the game's files (Hank, SD, 2026-12-22; Wade, GD's budget: one OGG a sound, mono, 48 kHz,
// under 60 KB each).   node tools\sfx-ogg.js out\<set> [--q 4]
// Reads out\<set>\<set>.json (written by tools\sfx-level.js), encodes every WAV to out\<set>\game\<name>_<n>.ogg at full
// level (peak -1 dBFS; the game multiplies by the sound's gain) and writes out\<set>\game\<set>.json: every sound with
// its files, its gain, its lengths, the game's event, and "peak_ms": where in each file its loudest moment is (the
// seat of a round, the full cock), so the game can lay that moment on a beat. Prints each file's size and says if one
// is over the budget.
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const K = require('./sfxkit.js'), PATHS = require('./paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const args = process.argv.slice(2), dir = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--q');
const q = args.includes('--q') ? args[args.indexOf('--q') + 1] : '4', BUDGET = 60 * 1024;
if (!dir) { console.error('usage: node tools/sfx-ogg.js out/<set> [--q 4]'); process.exit(1); }
const name = path.basename(dir), setFile = ['-set.json', '.json'].map(e => path.join(dir, name + e)).find(f => fs.existsSync(f));
const set = JSON.parse(fs.readFileSync(setFile, 'utf8')), game = path.join(dir, 'game');
fs.mkdirSync(game, { recursive: true });
const out = { about: `The ${name} sounds for the game: OGG Vorbis, 48 kHz, mono, every file's peak at -1 dBFS. Play one of a sound's files at random, multiplied by its "gain" (the six-shooter's shot is 1.0, the measure for every set). "event" is the game's event that plays it; "peak_ms" is where each file's loudest moment is.`,
  format: 'ogg vorbis q' + q, sample_rate: 48000, channels: 1, sounds: {} };
let total = 0, over = 0;
for (const [sound, s] of Object.entries(set.sounds)) {
  const files = [], peaks = [];
  for (const wav of s.files) { const ogg = wav.replace(/\.wav$/, '.ogg'), dst = path.join(game, ogg);
    const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-i', path.join(dir, wav), '-ac', '1', '-ar', '48000', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', q, dst]);   // bit-exact: an unchanged sound gives an unchanged file
    if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
    const size = fs.statSync(dst).size; total += size; if (size > BUDGET) over++;
    files.push(ogg); peaks.push(Math.round(K.peakOf(K.load(path.resolve(dir, wav))).ms)); console.log(ogg.padEnd(28) + (size / 1024).toFixed(1).padStart(7) + ' KB' + (size > BUDGET ? '   OVER 60 KB' : '')); }
  out.sounds[sound] = { files, gain: s.gain, seconds: s.seconds, peak_ms: peaks, event: s.use };
  if (s.loop) out.sounds[sound].loop = true;                 // a loop: play it end to start, never one-shot
}
fs.writeFileSync(path.join(game, name + '.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`${Object.keys(out.sounds).length} sounds, ${(total / 1024).toFixed(0)} KB in all` + (over ? `, ${over} over the budget` : ', all inside 60 KB'));
