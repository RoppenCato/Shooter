// Puts the Paper Circus together for the game: packs what stage/circus-export.html wrote (work\circus\out) and copies the code beside it.
//   node tools/circus-out.mjs [out/circus/models]        Virgil, AD, 2026-12-27.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { spawnSync } from 'node:child_process';
const to = process.argv[2] ?? 'out/circus/models', from = 'work/circus/out', size = (f) => (fs.statSync(f).size / 1024).toFixed(0) + ' kB'; fs.mkdirSync(to, { recursive: true });
// the code: the kit's own files, the light and the sheet's names; what the game has already it keeps (houses\)
const files = { 'circus/circus.js': 0, 'circus/cast.js': 0, 'circus/kinds.js': 0, 'circus/mat.js': 0, 'circus/sheet.js': 0, 'circus/kit.js': 0, 'circus/funhouse.js': 0, 'circus/mirrors.js': 0, 'circus/gallery.js': 0, 'circus/works.js': 0, 'circus/event.js': 0, 'circus/night.js': 0, 'circus/floor.js': 0, 'paper/light.js': 0, 'circus/shells.js': 0, 'circus/cover.js': 0, 'circus/game/door.js': 0 };
for (const f of Object.keys(files)) { let s = fs.readFileSync('stage/lib/' + f, 'utf8'); s = s.replaceAll("'../paper/light.js'", "'./light.js'"); const bad = [...s.matchAll(/from '(\.[^']+)'/g)].map((m) => m[1]).filter((m) => !(m.startsWith('../houses/') || files['circus/' + m.slice(2)] === 0 || ['./light.js', './circus.js'].includes(m))); if (bad.length) console.log('look:', f, 'asks for', bad.join(' ')); fs.writeFileSync(path.join(to, path.basename(f)), s); }
for (const [a, b] of [['prints.raw', 'prints.bin'], ['light.raw', 'light.bin']]) if (fs.existsSync(path.join(from, a))) fs.writeFileSync(path.join(to, b), zlib.gzipSync(fs.readFileSync(path.join(from, a)), { level: 9 }));
// the plans the rules need: the two houses one walks into, and the masts and lamp posts
const P = JSON.parse(fs.readFileSync(path.join(from, 'places.json'), 'utf8')), num = (v) => Math.round(v * 1000) / 1000, floorAt = (b, x, z, top = 9, r = 0.36) => Math.max(...b.filter((q) => q[6] === 'floor' && q[0] <= x + r && x - r <= q[3] && q[2] <= z + r && z - r <= q[5] && q[4] < top).map((q) => q[4])) + 0.01; // on a slope a man stands on the highest step under him
const plan = (id, name, o = {}) => { const p = P[id]; return { name, size: p.size ?? [100, 7, 100], drawn: true, boxes: p.boxes.map((b) => (b[7] && ['rail', 'see', 'air', 'hid', 'paper'].includes(b[7]) ? b : b.slice(0, 7))), doors: [], ladders: [], lamps: p.lamps.map((l) => ({ x: l.x, y: l.y, z: l.z, kind: 'lamp', own: true })), panes: [], posts: [], rooms: [], ...o }; };
const at = (b, name, x, z, face, top) => ({ name, x, y: num(floorAt(b, x, z, top)), z, face }), C = P['crooked-house'].boxes;
const crooked = plan('crooked-house', 'The crooked house', { posts: [at(C, 'hall', -7.5, 3.2, 180), at(C, 'parlour', -6.6, 0.4, 90), at(C, 'giant', 9.8, -0.2, 270), at(C, 'flip', 8, 2, 180), at(C, 'above', 4, 7.5, 270), at(C, 'wrong', 0, 4, 90), at(C, 'doors', 2.2, -6.95, 270), at(C, 'waves', -3, -7, 90), at(C, 'porch', -7.5, 9.8, 180)] });
const NX = 9, NZ = 8, W = P['mirror-house'].boxes, F = 0.16, mirrors = plan('mirror-house', 'The mirror house', { boxes: [], posts: [{ name: 'hall', x: 0.5, y: F, z: -0.9, face: 180 }, { name: 'west', x: -1.8, y: F, z: 2.2, face: 90 }, { name: 'corner', x: -6.4, y: F, z: -5.6, face: 90 }, { name: 'east', x: 4.8, y: F, z: 0.8, face: 0 }] });
for (const b of W) { const w = /^([vh])(\d+),(\d+)$/.exec(b[7] ?? ''); if (!w) { mirrors.boxes.push(b.slice(0, 7)); continue; } const [, a, i, j] = [w[0], w[1], +w[2], +w[3]], edge = a === 'v' ? i === 0 || i === NX : j === 0 || j === NZ, x = (b[0] + b[3]) / 2, z = (b[2] + b[5]) / 2; if (edge) { const t = 0.2, s = a === 'v' ? Math.sign(x) : Math.sign(z); mirrors.boxes.push(a === 'v' ? [num(s < 0 ? x - t : x - 0.03), 0, b[2], num(s < 0 ? x + 0.03 : x + t), 4, b[5], 'planks'] : [b[0], 0, num(s < 0 ? z - t : z - 0.03), b[3], 4, num(s < 0 ? z + 0.03 : z + t), 'planks']); } else if (b[6] === 'panel') mirrors.boxes.push([...b.slice(0, 6), 'planks']); else mirrors.panes.push({ x: num(x), y: F, z: num(z), w: 1.6, h: num(b[4] - F), along: a === 'v' ? 'z' : 'x', mirror: w[0], ...(b[6] === 'glass' ? { clear: true } : {}) }); }
// over the arches there is a ceiling
mirrors.boxes.push([-7.2, 3.11, -6.4, 7.2, 4.1, 6.4, 'planks']);
// what my pictures change in Wade, GD's plans: `gone`, the figures the place itself shows now ('all', a list, or all but `keep`); `boxes`, what is in a man's way now
const ALL = { gone: 'all' }, CAGE = { gone: ['valance'] }, places = {
  'circus-gallery': { gone: 'all', keep: ['gears'] }, 'circus-carousel': ALL, 'circus-stall-sweets': ALL, 'circus-stall-bottles': ALL, 'circus-stall-masks': ALL, 'circus-booth': ALL, 'circus-caravan-red': ALL, 'circus-caravan-teal': ALL, 'circus-caravan-gold': ALL, 'circus-cage-lion': CAGE, 'circus-cage-bear': CAGE, 'circus-cage-peacock': CAGE,
  'circus-bigtop': { gone: ['kerb', 'stage', 'bunting-long'] },
  // the theatre's front wall on both sides of the frame, and over it
  'circus-theatre': { gone: ['stage', 'moon', 'sea-front', 'sea-mid', 'sea-back'], boxes: [[-6.1, 0.9, 3.14, -3.45, 6.9, 3.3, 'planks', 'hid'], [3.45, 0.9, 3.14, 6.1, 6.9, 3.3, 'planks', 'hid'], [-3.45, 6.1, 3.14, 3.45, 6.9, 3.3, 'planks', 'hid']] },
  // the rail before the big wheel's cars
  'circus-wheel': { gone: 'all', boxes: [[0.38, 0.35, -0.66, 2.64, 1.35, -0.58, 'wood', 'rail'], [-2.64, 0.35, -0.66, -0.38, 1.35, -0.58, 'wood', 'rail'], [0.38, 1.35, -0.66, 2.64, 2.6, -0.58, 'wood', 'air'], [-2.64, 1.35, -0.66, -0.38, 2.6, -0.58, 'wood', 'air']] },
};
const rows = (v, d) => (Array.isArray(v) && !v.some((e) => e && typeof e === 'object') ? JSON.stringify(v) : Array.isArray(v) ? `[\n${v.map((e) => ' '.repeat(d + 1) + rows(e, d + 1)).join(',\n')}\n${' '.repeat(d)}]` : v && typeof v === 'object' ? (d > 3 ? JSON.stringify(v) : `{\n${Object.entries(v).map(([k, e]) => ' '.repeat(d + 1) + JSON.stringify(k) + ': ' + rows(e, d + 1)).join(',\n')}\n${' '.repeat(d)}}`) : JSON.stringify(v));
fs.writeFileSync(path.join(to, 'rules.json'), rows({ plans: { 'circus-crooked': crooked, 'circus-mirrors': mirrors, 'circus-rigging': plan('rigging', 'Masts and lamp posts') }, places }, 0) + '\n');
const py = `
import sys, os
from PIL import Image
a, b = sys.argv[1], sys.argv[2]
Image.open(a + '/prints.png').convert('RGB').save(b + '/prints.webp', quality=62, method=6)
im = Image.open('work/circus/ink.webp').convert('RGB'); k = 384 / 512; im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS).save(b + '/ink.webp', quality=52, method=6)
`; const r = spawnSync('python', ['-c', py, from, to], { encoding: 'utf8' }); if (r.stderr) console.log(r.stderr);
spawnSync(process.execPath, ['work/circus/skyjson.mjs', to]); let all = 0; for (const f of fs.readdirSync(to).sort()) { const n = fs.statSync(path.join(to, f)).size; all += n; console.log(f.padEnd(16), size(path.join(to, f))); } console.log('all', (all / 1048576).toFixed(2), 'MB');
