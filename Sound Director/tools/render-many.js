#!/usr/bin/env node
// render-many: several tracks recorded side by side, each by its own muted Sonic Pi engine (render-track.js does the work).
//   node tools/render-many.js [--quick] [--at-once 5] music/a.rb music/b.rb ...
// A track records in real time, so twelve one after another take a quarter of an hour; five at once take three minutes.
// The mute is shared: the last recorder out unmutes (record.rb). Logs go to work/<name>/render.txt; what is printed is
// one block a track: did it run, any error or late note, the peak, the LUFS, and the loudness of every bar.
'use strict';
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), PATHS = require('./paths.json');
const args = process.argv.slice(2), files = args.filter((x) => x.endsWith('.rb'));
const i = args.indexOf('--at-once'), atOnce = i >= 0 ? +args[i + 1] : 5;
const ff = [PATHS.ffmpeg, 'C:/dev/ffmpeg/bin/ffmpeg.exe'].find((p) => p && fs.existsSync(p)) || 'ffmpeg';
if (!files.length) { console.error('usage: node tools/render-many.js [--quick] [--at-once 5] FILE.rb ...'); process.exit(1); }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const queue = files.slice(), t0 = Date.now();
let failed = 0;
function one(file, slot) {
  const name = (fs.readFileSync(file, 'utf8').match(/^#\s*name:\s*(.+)$/m) || [, path.basename(file, '.rb')])[1].trim();
  const dir = path.join(ROOT, 'work', name), log = path.join(dir, 'render.txt');
  fs.mkdirSync(dir, { recursive: true });
  const out = fs.openSync(log, 'w');
  return new Promise((done) => {
    const p = spawn('node', [path.join(__dirname, 'render-track.js'), file, ...(args.includes('--quick') ? ['--quick'] : [])],
      { cwd: ROOT, env: { ...process.env, SP_SLOT: String(slot) }, stdio: ['ignore', out, out] });
    p.on('exit', (code) => {
      fs.closeSync(out);
      const t = fs.readFileSync(log, 'utf8');
      const bad = [...new Set(t.split(/\r?\n/).filter((l) => /error|exception|line length|timing|too late|failed|can't keep/i.test(l)))].slice(0, 6);
      const m = spawnSync(ff, ['-hide_banner', '-i', path.join(dir, 'full.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
      const end = m.slice(m.lastIndexOf('Summary'));
      const lufs = (end.match(/I:\s+(-?[\d.]+)/) || [])[1], pk = (end.match(/Peak:\s+(-?[\d.]+)/) || [])[1];
      const seam = (t.match(/^.*(?:seam|step).*$/gim) || []).slice(-1)[0] || '';
      console.log(`\n== ${name}: ${code === 0 ? 'ran' : 'FAILED, exit ' + code}; ${lufs} LUFS, true peak ${pk} dBFS${seam ? '; ' + seam.trim() : ''}`);
      for (const b of bad) console.log('  ! ' + b.slice(0, 220));
      const bars = t.split('loudness by bar')[1];
      if (bars) console.log(bars.split(/\r?\n/).filter((l) => /^\s+\d+:/.test(l)).join('\n'));
      if (code !== 0) failed++;
      done();
    });
  });
}
(async () => {
  await Promise.all([...Array(Math.min(atOnce, files.length))].map(async (_, k) => {
    await wait(k * 1500);                                  // the engines boot one after another, not all in one second
    while (queue.length) await one(queue.shift(), k + 1);
  }));
  console.log(`\n${files.length} track(s) in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
