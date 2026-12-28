// Works out the still light of the lake village's houses (as tools\queen-light.mjs does for the mansion) and writes light.bin.
//   node tools/lake-light.mjs [--lake path\to\lake.js] [--out file]     after any change to a plan or to stage\lib\amber     Virgil, AD, 2026-12-27
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { makeRays, bakeMesh } from '../stage/lib/houses/bake.js';
import { buildLeaves } from '../stage/lib/houses/leaves.js';
import { lakePlans } from '../stage/lib/amber/plans.js';
const opt = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const from = isMainThread ? resolve(opt('--lake', 'work/ranch/live/src/data/lake.js')) : workerData.from, { LAKE } = await import(pathToFileURL(from)); await null; const P = lakePlans(LAKE);
const meshes = (id) => ({ ...P[id].build(), leaves: buildLeaves(P[id]).mesh });
if (isMainThread) {
  // a shared plan's plain key is only drawn when a house has no coat of its own: it is left out
  const t0 = Date.now(), ids = Object.keys(P).filter((id) => id.includes('@') || !Object.keys(P).some((k) => k.startsWith(`${id}@`))), jobs = [], got = {}; for (const id of ids) for (const [c, m] of Object.entries(meshes(id))) if (m.verts) { const n = Math.ceil(m.verts / 6000), step = Math.ceil(m.verts / n); for (let i = 0; i < n; i++) jobs.push([id, c, i * step, Math.min(m.verts, (i + 1) * step)]); }
  const work = async () => { const w = new Worker(new URL(import.meta.url), { workerData: { from } }); while (jobs.length) { const j = jobs.shift(); w.postMessage(j); const r = await new Promise((ok, no) => { w.removeAllListeners('error'); w.once('message', ok); w.once('error', no); }); ((got[j[0]] ??= {})[j[1]] ??= []).push([j[2], r]); } w.terminate(); };
  await Promise.all(Array.from({ length: 8 }, work));
  const head = {}, parts = []; let at = 0; for (const id of Object.keys(got).sort()) for (const c of Object.keys(got[id]).sort()) { const b = Buffer.concat(got[id][c].sort((p, q) => p[0] - q[0]).map((q) => q[1])), n = b.length / 3, s = new Uint8Array(b.length); (head[id] ??= {})[c] = [at, n]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) s[k * n + i] = b[i * 3 + k]; parts.push(Buffer.from(s)); at += b.length; }
  const j = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([size, j, ...parts]), { level: 9 }), out = opt('--out', 'work/ranch/live/assets/models/lake/light.bin'); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, z); console.log(at / 3, 'corners, packed', Math.round(z.length / 1024), 'KB,', Math.round((Date.now() - t0) / 1000), 's');
} else {
  const M = {}, rays = {};
  parentPort.on('message', ([id, c, a, b]) => { const p = P[id], m = (M[id] ??= meshes(id))[c], how = p.lit[c], cut = { verts: b - a, nor: m.nor.slice(a * 3, b * 3), pos: m.pos.slice(a * 3, b * 3) }; if (typeof how === 'function') return parentPort.postMessage(how(cut)); if (c.startsWith('far') || !p.rooms.length) return parentPort.postMessage(new Uint8Array((b - a) * 3).map((_, i) => (i % 3 === 1 ? 0 : 255)));
    const [x0, z0, x1, z1] = p.reach, w = Math.max(Math.abs(x0), Math.abs(x1)) * 2 + 1, d = Math.max(Math.abs(z0), Math.abs(z1)) * 2 + 1, plan = { ...p, boxes: p.solid, size: [w, Math.max(...p.solid.map((q) => q[4])) + 1, d], things: p.things.filter((t) => t.kind === 'lamp') }, R = (rays[id] ??= makeRays({ ...plan, things: [] })), L = bakeMesh(cut, plan, R); for (let i = a; i < b; i++) if (m.own[i] > 40) L[(i - a) * 3 + 1] = 0; parentPort.postMessage(L); });
}
