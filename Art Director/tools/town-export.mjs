// The old houses of Bitter Wells as the game reads them: writes the plans (town.json) and their still light (light.bin) into out\bitter-wells\models\town.
//   node tools/town-export.mjs        after any change to stage\lib\town-plans.js or stage\lib\town                                       Virgil, AD, 2026-12-27
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { makeRays, bakeMesh } from '../stage/lib/houses/bake.js';
import { buildLeaves } from '../stage/lib/houses/leaves.js';
import { buildHouse } from '../stage/lib/houses/shell.js';
import { plans } from '../stage/lib/town-plans.js';
import { townPlans } from '../stage/lib/town/plans.js';
const DIR = process.env.TOWN_DIR ?? 'out/bitter-wells/models/town', raw = plans(), P = townPlans(raw), meshes = (id) => ({ ...(P[id].build ? P[id].build() : buildHouse(P[id])), leaves: buildLeaves(P[id]).mesh });
if (isMainThread) {
  mkdirSync(DIR, { recursive: true }); 
  const write = (more = '') => { const text = `{ "plans": {\n${Object.entries(raw).map(([id, q]) => `${JSON.stringify(id)}: ${JSON.stringify(q)}`).join(',\n')}\n}${more} }\n`; writeFileSync(`${DIR}/town.json`, text); return text; };
  const t0 = Date.now(), jobs = [], got = {}; for (const id of Object.keys(P)) for (const [c, m] of Object.entries(meshes(id))) if (m.verts) { (got[id] ??= {})[c] = []; for (let a = 0; a < m.verts; a += 4000) jobs.push([id, c, a, Math.min(m.verts, a + 4000)]); console.log(id, c, m.idx.length / 3, 'triangles', m.verts, 'corners'); }
  const work = async () => { const w = new Worker(new URL(import.meta.url)); while (jobs.length) { const j = jobs.shift(); w.postMessage(j); const r = await new Promise((ok, no) => { w.removeAllListeners(); w.once('message', ok); w.once('error', no); }); got[j[0]][j[1]].push([j[2], r]); } await w.terminate(); };
  await Promise.all(Array.from({ length: 8 }, work));
  const head = {}, parts = []; let at = 0; for (const id of Object.keys(got).sort()) for (const c of Object.keys(got[id]).sort()) { const b = Buffer.concat(got[id][c].sort((p, q) => p[0] - q[0]).map((q) => q[1])), n = b.length / 3, s = Buffer.alloc(b.length); for (let q = 0; q < 3; q++) for (let i = 0; i < n; i++) s[q * n + i] = b[i * 3 + q]; (head[id] ??= {})[c] = [at, n]; parts.push(s); at += b.length; }
  const text = write();
  const j = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([size, j, ...parts]), { level: 9 }); writeFileSync(`${DIR}/light.bin`, z); console.log((text.length / 1024).toFixed(0), 'KB of plans,', (z.length / 1024).toFixed(0), 'KB of light,', ((Date.now() - t0) / 1000).toFixed(0), 's');
} else {
  const M = {}, rays = {};
  parentPort.on('message', ([id, c, a, b]) => { const m = (M[id] ??= meshes(id))[c]; parentPort.postMessage(Buffer.from(bakeMesh({ verts: b - a, nor: m.nor.slice(a * 3, b * 3), pos: m.pos.slice(a * 3, b * 3) }, P[id], (rays[id] ??= makeRays(P[id]))))); });
}
