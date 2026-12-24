// The horse's sculpt as a fine net for Blender to thin:  node tools/horse-net.mjs [metres a square, 0.011]
//   then  node tools/blender.js tools/horse-thin.py -- 3600 760      Virgil, AD, 2026-12-24.
import fs from 'node:fs';
import { net } from '../stage/lib/horse/sculpt.js';
const n = net(Number(process.argv[2] ?? 0.011)); fs.mkdirSync('work/horse', { recursive: true });
fs.writeFileSync('work/horse/fine.json', JSON.stringify({ pos: n.pos.map((v) => +v.toFixed(5)), tri: n.tri })); console.log(n.tri.length, 'triangles');
