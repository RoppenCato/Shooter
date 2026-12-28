#!/usr/bin/env node
// A delivered set's files made as small as they may be (Hank, SD, 2026-12-28).   node tools\sfx-small.js <set>
// Run it after tools\sfx-ogg.js, which writes game\<set>.json anew. It reads sfx\<set>\_pack.json: the rate and the quality of single sounds ("single", "own" for exceptions), of loops
// (with true: played twice at once, one side each) and which sounds are a pair (file 1 left, file 2 right, together). A loop is brought to its rate with itself before and after it, so its
// join is as smooth as the rest; a single sound gets 20 ms of nothing at its end, for the packing cuts there. It fails if a file is over the budget: 60 KB, a loop 600 KB.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const PATHS = require('./paths.json'), FFMPEG = fs.existsSync(PATHS.ffmpeg) ? PATHS.ffmpeg : 'ffmpeg';
const set = process.argv[2], OUT = 'out/' + set, spec = JSON.parse(fs.readFileSync(`sfx/${set}/_pack.json`, 'utf8')), file = `${OUT}/game/${set}.json`, json = JSON.parse(fs.readFileSync(file, 'utf8'));
json.about += ' The files are stored at the "rate" named with each, not at 48 kHz (they hold nothing above half of it).';
if (Object.values(spec.loops || {}).some((l) => l[2])) json.about += ' "twice": true is a bed with one side: play two copies at once, one to the left at its own speed, one to the right started half the loop in and 6 in 100 slower (playbackRate 0.94).';
if ((spec.pair || []).length) json.about += ' "pair": true is one sound in two halves: play both files at the same moment, 1 to the left, 2 to the right.';
let all = 0, bad = 0;
for (const [name, s] of Object.entries(json.sounds)) {
  const loop = (spec.loops || {})[name], [rate, q] = loop || (spec.own || {})[name] || spec.single; let kb = 0;
  if (!!loop !== !!s.loop) { console.error(name + ': a loop in one list and not in the other'); bad++; }
  s.files.forEach((ogg, i) => {
    const n = Math.round(s.seconds[i] * rate), cut = loop ? ['-af', `aresample=${rate},atrim=start_sample=${n}:end_sample=${n * 2},asetpts=N/SR/TB`] : ['-af', 'apad=pad_dur=0.02'];
    const r = spawnSync(FFMPEG, ['-v', 'error', '-y', ...(loop ? ['-stream_loop', '2'] : []), '-i', `${OUT}/${ogg.replace(/\.ogg$/, '.wav')}`, '-ac', '1', '-ar', String(rate), ...cut, '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', q, `${OUT}/game/${ogg}`]);
    if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
    const size = fs.statSync(`${OUT}/game/${ogg}`).size / 1024; kb += size; if (size > (loop ? 600 : 60)) { console.error(`${ogg}: ${size.toFixed(0)} KB, over the budget`); bad++; }
  });
  s.rate = rate; if (loop && loop[2]) s.twice = true; if ((spec.pair || []).includes(name)) s.pair = true;
  all += kb; console.log(name.padEnd(16) + String(s.files.length).padStart(2) + ' files' + kb.toFixed(1).padStart(7) + ' KB  ' + rate / 1000 + ' kHz' + (loop ? '  loop' : ''));
}
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
console.log(`${Object.keys(json.sounds).length} sounds, ${all.toFixed(0)} KB in all`); process.exit(bad ? 1 : 0);
