// The silver mine of Lantern Gulch for the game: works out its still light (as tools\mission-out.mjs does for the old mission) and copies what the game reads.
//   node tools/mine-out.mjs <folder it goes into> [path to the game's mine.js] [--count]     after any change to the plan or to stage\lib\mine     Virgil, AD, 2026-12-28
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { makeRays, bakeMesh } from '../stage/lib/houses/bake.js';
import { buildLeaves } from '../stage/lib/houses/leaves.js';
import { minePlans } from '../stage/lib/mine/plans.js';
const arg = process.argv.slice(2).filter((a) => !a.startsWith('--')), from = isMainThread ? resolve(arg[1] ?? '../Game Developer/src/data/mine.js') : workerData.from, { MINE } = await import(pathToFileURL(from)); await null; const P = minePlans(MINE), id = 'mine';
const meshes = () => ({ ...P[id].build(), leaves: buildLeaves(P[id]).mesh });
if (isMainThread) {
  const t0 = Date.now(), M = meshes(); let all = 0; for (const [c, m] of Object.entries(M)) { all += m.idx.length / 3; console.log(c.padEnd(8), String(m.idx.length / 3).padStart(7), 'triangles', m.verts, 'corners'); } console.log('all', all); if (process.argv.includes('--count')) process.exit();
  const jobs = Object.entries(M).filter(([, m]) => m.verts).flatMap(([c, m]) => { const n = Math.ceil(m.verts / 4000), step = Math.ceil(m.verts / n); return Array.from({ length: n }, (_, i) => [c, i * step, Math.min(m.verts, (i + 1) * step)]); }), got = {};
  const work = async () => { const w = new Worker(new URL(import.meta.url), { workerData: { from } }); while (jobs.length) { const j = jobs.shift(); w.postMessage(j); const r = await new Promise((ok, no) => { w.removeAllListeners('error'); w.once('message', ok); w.once('error', no); }); (got[j[0]] ??= []).push([j[1], r]); } w.terminate(); };
  await Promise.all(Array.from({ length: 8 }, work));
  const head = { [id]: {} }, parts = []; let at = 0; for (const c of Object.keys(got).sort()) { const b = Buffer.concat(got[c].sort((p, q) => p[0] - q[0]).map((q) => q[1])), n = b.length / 3, s = new Uint8Array(b.length); head[id][c] = [at, n]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) s[k * n + i] = b[i * 3 + k]; parts.push(Buffer.from(s)); at += b.length; }
  const j = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([size, j, ...parts]), { level: 9 }), to = arg[0]; mkdirSync(to, { recursive: true }); writeFileSync(`${to}/light.bin`, z); for (const f of ['rock', 'inside', 'plans']) copyFileSync(`stage/lib/mine/${f}.js`, `${to}/${f}.js`); console.log(at / 3, 'corners, packed', Math.round(z.length / 1024), 'KB,', Math.round((Date.now() - t0) / 1000), 's');
} else {
  let M = null; const plan = { ...P[id], boxes: P[id].solid, size: P[id].span, things: P[id].things.filter((t) => t.kind === 'lamp') }, R = makeRays({ ...plan, things: [] });
  parentPort.on('message', ([c, a, b]) => { M ??= meshes(); const m = M[c], cut = { verts: b - a, nor: m.nor.slice(a * 3, b * 3), pos: m.pos.slice(a * 3, b * 3) }; if (m.free) for (let i = a; i < b; i++) { const p = m.free.get(i); if (p) for (let k = 0; k < 3; k++) cut.pos[(i - a) * 3 + k] = p[k]; if (p && c === 'out') { cut.nor[(i - a) * 3] *= 0.35; cut.nor[(i - a) * 3 + 1] *= 0.35; cut.nor[(i - a) * 3 + 2] = Math.sign(p[2]) * 0.9; } } /* rough rock is lit where the air before it is */ const L = bakeMesh(cut, plan, R); for (let i = a; i < b; i++) if (m.own[i] > 40) L[(i - a) * 3 + 1] = 0; else if (c !== 'out' && c !== 'leaves') L[(i - a) * 3 + 1] = Math.max(28, L[(i - a) * 3 + 1]); /* a last glimmer everywhere: from a little light to none is a hard edge */ parentPort.postMessage(L); });
}
