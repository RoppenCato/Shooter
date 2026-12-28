// Packs what stage/show-export.html wrote (work\show\out) for the game: show.webp (the dyes' places in its alpha), show.bin, and the code beside them.
//   node tools/show-out.mjs [out/circus-show/models]      Virgil, AD, 2026-12-28.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { spawnSync } from 'node:child_process';
const to = process.argv[2] ?? 'out/circus-show/models', from = 'work/show/out'; fs.mkdirSync(to, { recursive: true });
for (const f of ['show.js', 'crowd.js', 'fire.js', 'bench.js', 'cast.js']) fs.writeFileSync(path.join(to, f), fs.readFileSync('stage/lib/circus/' + f, 'utf8').replaceAll("'../paper/light.js'", "'./light.js'"));
fs.writeFileSync(path.join(to, 'show.bin'), zlib.gzipSync(fs.readFileSync(path.join(from, 'show.raw')), { level: 9 }));
const r = spawnSync('python', ['-c', `
import sys
from PIL import Image
a=Image.open(sys.argv[1]+'/show.png').convert('RGB'); d=Image.open(sys.argv[1]+'/dye.png').convert('L').point(lambda v: 255 - v * 63 // 255); a.putalpha(d); a.save(sys.argv[2]+'/show.webp', quality=66, method=6, alpha_quality=60, exact=True)
`, from, to], { encoding: 'utf8' }); if (r.stderr) console.log(r.stderr); let all = 0; for (const f of fs.readdirSync(to).sort()) { const n = fs.statSync(path.join(to, f)).size; all += n; console.log(f.padEnd(12), (n / 1024).toFixed(0) + ' kB'); } console.log('all', (all / 1024).toFixed(0) + ' kB');
