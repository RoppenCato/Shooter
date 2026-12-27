// Works out the still light of the train's cars, their rooms and their outsides (as tools\houses-light.mjs does for the houses).
//   node tools/train-light.mjs [the game's cars.js] [where to write light.bin]      after any change to a car's plan or to stage\lib\train      Virgil, AD, 2026-12-26
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { makeRays, bakeMesh } from '../stage/lib/houses/bake.js';
import { buildLeaves } from '../stage/lib/houses/leaves.js';
import { trainPlans } from '../stage/lib/train/plans.js';
const from = isMainThread ? resolve(process.argv[2] ?? 'work/houses/game/src/data/cars.js') : workerData.from, P = trainPlans((await import(pathToFileURL(from))).CARS);
const meshes = (id) => { const L = buildLeaves(P[id]).mesh; return Object.fromEntries(Object.entries({ ...P[id].build(), leaves: L }).filter(([, m]) => m.idx.length)); }, to = resolve(process.argv[3] ?? 'work/train/deliver/models/train/light.bin');
if (isMainThread) {
  const t0 = Date.now(), jobs = Object.keys(P).flatMap((id) => Object.entries(meshes(id)).flatMap(([c, m]) => { const n = Math.ceil(m.verts / 9000), step = Math.ceil(m.verts / n); return Array.from({ length: n }, (_, i) => [id, c, i * step, Math.min(m.verts, (i + 1) * step)]); })), got = {};
  const work = async () => { const w = new Worker(new URL(import.meta.url), { workerData: { from } }); while (jobs.length) { const j = jobs.shift(); w.postMessage(j); const r = await new Promise((ok, no) => { w.once('message', ok); w.once('error', no); }); ((got[j[0]] ??= {})[j[1]] ??= []).push([j[2], r]); w.removeAllListeners('error'); } w.terminate(); };
  await Promise.all(Array.from({ length: 8 }, work));
  const head = {}, parts = []; let at = 0; for (const id of Object.keys(got).sort()) for (const c of Object.keys(got[id]).sort()) { const b = Buffer.concat(got[id][c].sort((p, q) => p[0] - q[0]).map((q) => q[1])), n = b.length / 3, s = new Uint8Array(b.length); (head[id] ??= {})[c] = [at, n]; for (let q = 0; q < 3; q++) for (let i = 0; i < n; i++) s[q * n + i] = b[i * 3 + q]; parts.push(s); at += b.length; }
  const j = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([size, j, ...parts]), { level: 9 }); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, z); console.log(at / 3, 'corners, packed', (z.length / 1024).toFixed(0), 'KB in', ((Date.now() - t0) / 1000).toFixed(1), 's');
} else {
  const kept = {};
  parentPort.on('message', ([id, c, a, b]) => { const k = (kept[id] ??= { m: meshes(id), car: P[id].car?.(), of: {} }), day = c === 'out', { light, rays } = (k.of[day] ??= ((L) => ({ light: L, rays: makeRays(L) }))(day ? P[id].sun() : k.car.light)), m = k.m[c];
    const out = bakeMesh({ verts: b - a, nor: m.nor.slice(a * 3, b * 3), pos: m.pos.slice(a * 3, b * 3) }, light, rays); if (c === 'f0') for (const [p, q, L] of k.car.lit) for (let i = Math.max(a, p); i < Math.min(b, q); i++) out.set(L, (i - a) * 3); parentPort.postMessage(out); });
}
