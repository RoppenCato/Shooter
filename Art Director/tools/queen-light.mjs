// Works out the still light of the mansion's rooms (as tools\houses-light.mjs does for the houses) and writes out\canyon-queen\light.bin.
//   node tools/queen-light.mjs [path to the game's grand.js] [--count]     after any change to the plan or to stage\lib\queen\rooms4.js     Virgil, AD, 2026-12-27
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { makeRays, bakeMesh } from '../stage/lib/houses/bake.js';
import { buildLeaves } from '../stage/lib/houses/leaves.js';
import { mansionPlans } from '../stage/lib/queen/plan4.js';
const from = isMainThread ? resolve(process.argv[2]?.endsWith('.js') ? process.argv[2] : 'work/hotel/game/src/data/grand.js') : workerData.from, GRAND = (await import(pathToFileURL(from))).GRAND; await null; const P = mansionPlans(GRAND), id = 'grand-hotel';
const meshes = () => ({ ...P[id].build(), leaves: buildLeaves(P[id]).mesh });
if (isMainThread) {
  const t0 = Date.now(), M = meshes(); let all = 0; for (const [c, m] of Object.entries(M)) { all += m.idx.length / 3; console.log(c.padEnd(8), String(m.idx.length / 3).padStart(7), 'triangles', m.verts, 'corners'); } console.log('all', all); if (process.argv.includes('--count')) process.exit();
  const jobs = Object.entries(M).filter(([, m]) => m.verts).flatMap(([c, m]) => { const n = Math.ceil(m.verts / 6000), step = Math.ceil(m.verts / n); return Array.from({ length: n }, (_, i) => [c, i * step, Math.min(m.verts, (i + 1) * step)]); }), got = {};
  const work = async () => { const w = new Worker(new URL(import.meta.url), { workerData: { from } }); while (jobs.length) { const j = jobs.shift(); w.postMessage(j); const r = await new Promise((ok, no) => { w.removeAllListeners("error"); w.once("message", ok); w.once("error", no); }); (got[j[0]] ??= []).push([j[1], r]); } w.terminate(); };
  await Promise.all(Array.from({ length: 8 }, work));
  const head = { [id]: {} }, parts = []; let at = 0; for (const c of Object.keys(got).sort()) { const b = Buffer.concat(got[c].sort((p, q) => p[0] - q[0]).map((q) => q[1])), n = b.length / 3, s = new Uint8Array(b.length); head[id][c] = [at, n]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) s[k * n + i] = b[i * 3 + k]; parts.push(Buffer.from(s)); at += b.length; }
  const j = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([size, j, ...parts]), { level: 9 }); mkdirSync('out/canyon-queen', { recursive: true }); writeFileSync('out/canyon-queen/models/light.bin', z); console.log(at / 3, 'corners, packed', Math.round(z.length / 1024), 'KB,', Math.round((Date.now() - t0) / 1000), 's');
} else {
  let M = null; const rays = {}; const plan = { ...P[id], boxes: P[id].solid, size: P[id].span, things: P[id].things.filter((t) => t.kind === 'lamp') };
  parentPort.on('message', ([c, a, b]) => { M ??= meshes(); const m = M[c], how = P[id].lit[c], cut = { verts: b - a, nor: m.nor.slice(a * 3, b * 3), pos: m.pos.slice(a * 3, b * 3) }; if (typeof how === 'function') return parentPort.postMessage(how(cut)); if (c.startsWith('far')) return parentPort.postMessage(new Uint8Array((b - a) * 3).map((_, i) => (i % 3 === 1 ? 0 : 255)));
    const pl = how ?? plan, R = (rays[c === 'hall' ? 'hall' : 'rooms'] ??= makeRays({ ...pl, things: [] })), L = bakeMesh(cut, pl, R); if (how) for (let i = a; i < b; i++) if (m.own[i] > 40) L[(i - a) * 3 + 1] = 0; parentPort.postMessage(L); });
}
// The hour's numbers as plain data, for the game's src/data/skies.js: its rules take no code from a studio, only .json.
if (isMainThread) { const { LIGHT } = await import('../stage/lib/queen/light.js'); writeFileSync(new URL('../out/canyon-queen/models/sky.json', import.meta.url), JSON.stringify(LIGHT.mansion, null, 1).replace(/\[\s+([^\[\]{}]+?)\s+\]/g, (_, q) => `[${q.replace(/\s+/g, ' ')}]`) + '\n'); }
