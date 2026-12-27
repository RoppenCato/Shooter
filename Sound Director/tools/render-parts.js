#!/usr/bin/env node
// render-parts: every part of a track recorded alone (one pass), so a balance is set from measurements and not guessed.
//   node tools/render-parts.js music/a.rb [music/b.rb ...] [--at-once 12]
// For each part_<x> a track starts, a copy of the source with only that part in it goes to work/parts/<name>--<x>.rb and is
// recorded by tools/render-many.js to work/<name>--<x>/full.wav. The marker stays in, so all parts line up on beat one.
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), dir = path.join(ROOT, 'work', 'parts');
const args = process.argv.slice(2), i = args.indexOf('--at-once'), atOnce = i >= 0 ? args[i + 1] : '12';
fs.mkdirSync(dir, { recursive: true });
const made = [];
const LOW = 0.1;                                 // a part that hits the ceiling alone is recorded again this far down (tools/balance.js reads trim.txt)
for (const f of args.filter((x) => x.endsWith('.rb'))) {
  const src = fs.readFileSync(f, 'utf8'), name = src.match(/^#\s*name:\s*(.+)$/m)[1].trim();
  const starts = /^\s*in_thread \{.*\{ (part_\w+) \} \}\s*$/gm;
  for (const p of [...src.matchAll(starts)].map((m) => m[1])) {
    const one = src.replace(starts, (line, q) => (q === p ? line : '    # (' + q + ' is out)'))
      .replace(/^DESK = \{[\s\S]*?\}\r?\n/m, 'DESK = {}\n')      // the desk open: the part as it is written
      .replace(/^#\s*name:.*$/m, `# name: ${name}--${p.slice(5)}`);
    const out = path.join(dir, `${name}--${p.slice(5)}.rb`);
    fs.writeFileSync(out, one); made.push(out);
  }
}
console.log(`${made.length} parts`);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;      // --only noon-train-c--tune,...
const run = (files) => {
  const r = spawnSync('node', [path.join(__dirname, 'render-many.js'), '--quick', '--at-once', atOnce, ...files], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  fs.writeFileSync(path.join(dir, 'log.txt'), r.stdout + r.stderr);
  console.log((r.stdout.match(/^== .*(FAILED|error).*$|^\s+! (?!.*slightly behind).*$/gim) || ['no errors']).join('\n'));
  console.log(r.stdout.trim().split('\n').pop());
  if (r.status) process.exit(r.status);
};
const work = (f) => path.join(ROOT, 'work', path.basename(f, '.rb'));
const todo = made.filter((f) => !only || only.includes(path.basename(f, '.rb')));
for (const f of todo) fs.rmSync(path.join(work(f), 'trim.txt'), { force: true });
run(todo);
const hot = todo.filter((f) => JSON.parse(fs.readFileSync(path.join(work(f), 'manifest.json'), 'utf8')).stems.full.peak_dbfs > -1);
if (hot.length) {
  console.log('at the ceiling alone, recorded again at ' + LOW + ': ' + hot.map((f) => path.basename(f, '.rb')).join(', '));
  for (const f of hot) {
    const p = path.basename(f, '.rb').split('--')[1], src = fs.readFileSync(f, 'utf8');
    fs.writeFileSync(f, src.replace(/^DESK = \{\}$/m, `DESK = { part_${p}: [[1, ${LOW}]] }`));
    fs.writeFileSync(path.join(work(f), 'trim.txt'), String(LOW));
  }
  run(hot);
}
