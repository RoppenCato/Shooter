// Works out the still light of every house (stage\lib\houses\bake.js) and writes out\houses\light.bin, packed. After any change to a
// plan or a shape, run it again: node tools/houses-export.mjs && node tools/houses-light.mjs      (each house in a thread of its own)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { plans } from '../stage/lib/houses/index.js';
import { buildHouse } from '../stage/lib/houses/shell.js';
import { makeRays, bakeMesh } from '../stage/lib/houses/bake.js';
import { buildLeaves } from '../stage/lib/houses/leaves.js';
if (isMainThread) {
  const P = plans(), t0 = Date.now(), jobs = Object.keys(P).flatMap((id) => [...Object.keys(buildHouse(P[id])), 'leaves'].map((c) => [id, c])).sort((a, b) => (b[0] === 'hotel') - (a[0] === 'hotel')), got = {};
  process.setMaxListeners(50); const work = async () => { const w = new Worker(new URL(import.meta.url), { workerData: {} }); w.setMaxListeners(200); while (jobs.length) { const j = jobs.shift(); w.postMessage(j); got[j.join('/')] = await new Promise((ok, no) => { w.once('message', ok); w.once('error', no); }); } w.terminate(); };
  await Promise.all(Array.from({ length: 6 }, work));
  const head = {}, parts = []; let at = 0; for (const k of Object.keys(got).sort()) { const [id, c] = k.split('/'), b = got[k]; (head[id] ??= {})[c] = [at, b.length / 3]; const n = b.length / 3, s = new Uint8Array(b.length); for (let q = 0; q < 3; q++) for (let i = 0; i < n; i++) s[q * n + i] = b[i * 3 + q]; parts.push(s); at += b.length; }
  const j = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(j.length); const raw = Buffer.concat([size, j, ...parts]), z = gzipSync(raw, { level: 9 }); writeFileSync('out/houses/light.bin', z); console.log(at / 3, 'corners,', (raw.length / 1024).toFixed(0), 'KB, packed', (z.length / 1024).toFixed(0), 'KB in', ((Date.now() - t0) / 1000).toFixed(1), 's');
} else {
  const P = plans(), built = {}, rays = {};
  parentPort.on('message', ([id, c]) => { const all = (built[id] ??= { ...buildHouse(P[id]), leaves: buildLeaves(P[id]).mesh }); parentPort.postMessage(bakeMesh(all[c], P[id], (rays[id] ??= makeRays(P[id])))); });
}
