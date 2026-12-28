// The old mission for the game: works out its still light (as tools\queen-light.mjs does for the hotel) and copies what the game reads.
//   node tools/mission-out.mjs <folder it goes into> [path to the game's mission.js] [--count]     after any change to the plan or to stage\lib\mission     Virgil, AD, 2026-12-28
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { makeRays, bakeMesh } from '../stage/lib/houses/bake.js';
import { buildLeaves } from '../stage/lib/houses/leaves.js';
import { missionPlans } from '../stage/lib/mission/plans.js';
const arg = process.argv.slice(2).filter((a) => !a.startsWith('--')), from = isMainThread ? resolve(arg[1] ?? '../Game Developer/src/data/mission.js') : workerData.from, { MISSION } = await import(pathToFileURL(from)); await null; const P = missionPlans(MISSION), id = 'mission';
const meshes = () => ({ ...P[id].build(), leaves: buildLeaves(P[id]).mesh });
if (isMainThread) {
  const t0 = Date.now(), M = meshes(); let all = 0; for (const [c, m] of Object.entries(M)) { all += m.idx.length / 3; console.log(c.padEnd(8), String(m.idx.length / 3).padStart(7), 'triangles', m.verts, 'corners'); } console.log('all', all); if (process.argv.includes('--count')) process.exit();
  const jobs = Object.entries(M).filter(([, m]) => m.verts).flatMap(([c, m]) => { const n = Math.ceil(m.verts / 4000), step = Math.ceil(m.verts / n); return Array.from({ length: n }, (_, i) => [c, i * step, Math.min(m.verts, (i + 1) * step)]); }), got = {};
  const work = async () => { const w = new Worker(new URL(import.meta.url), { workerData: { from } }); while (jobs.length) { const j = jobs.shift(); w.postMessage(j); const r = await new Promise((ok, no) => { w.removeAllListeners('error'); w.once('message', ok); w.once('error', no); }); (got[j[0]] ??= []).push([j[1], r]); } w.terminate(); };
  await Promise.all(Array.from({ length: 8 }, work));
  const head = { [id]: {} }, parts = []; let at = 0; for (const c of Object.keys(got).sort()) { const b = Buffer.concat(got[c].sort((p, q) => p[0] - q[0]).map((q) => q[1])), n = b.length / 3, s = new Uint8Array(b.length); head[id][c] = [at, n]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) s[k * n + i] = b[i * 3 + k]; parts.push(Buffer.from(s)); at += b.length; }
  const j = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([size, j, ...parts]), { level: 9 }), to = arg[0]; mkdirSync(to, { recursive: true }); writeFileSync(`${to}/light.bin`, z); for (const f of ['kit', 'out', 'nave', 'rooms', 'plans']) copyFileSync(`stage/lib/mission/${f}.js`, `${to}/${f}.js`); console.log(at / 3, 'corners, packed', Math.round(z.length / 1024), 'KB,', Math.round((Date.now() - t0) / 1000), 's');
} else {
  let M = null; const plan = { ...P[id], boxes: P[id].solid, size: P[id].span, things: P[id].things.filter((t) => t.kind === 'lamp') }, R = makeRays({ ...plan, things: [] });
  parentPort.on('message', ([c, a, b]) => { M ??= meshes(); const m = M[c], cut = { verts: b - a, nor: m.nor.slice(a * 3, b * 3), pos: m.pos.slice(a * 3, b * 3) }; if (c.startsWith('far')) return parentPort.postMessage(new Uint8Array((b - a) * 3).map((_, i) => (i % 3 === 1 ? 0 : 255))); const L = bakeMesh(cut, plan, R); for (let i = a; i < b; i++) if (m.own[i] > 40) L[(i - a) * 3 + 1] = 0; parentPort.postMessage(L); });
}
