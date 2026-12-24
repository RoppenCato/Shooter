// The horses' motion checked in numbers: jumps, sliding hooves, hooves under the ground, bad numbers.
//   node tools/horse-check.mjs      (it lays a copy beside the game's three.js in work\houses\game, and takes it away again)
// Virgil, AD, 2026-12-24.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), tmp = path.join(root, 'work/houses/game/horse-tmp');
fs.mkdirSync(tmp, { recursive: true }); for (const f of ['rig', 'motion', 'coat']) fs.copyFileSync(path.join(root, `stage/lib/horse/${f}.js`), path.join(tmp, f + '.js'));
try {
  const { makeMotion } = await import(pathToFileURL(path.join(tmp, 'motion.js'))), { carried, HOOF, stand } = await import(pathToFileURL(path.join(tmp, 'rig.js')));
  const pts = { nose: ['head', [0, 1.27, 1.39]], croup: ['hips', [0, 1.45, -0.5]], tail: ['tuft', [0, 0.6, -0.98]] }; for (const n of ['FL', 'FR', 'HL', 'HR']) pts[n] = ['hoof' + n, HOOF[n]];
  for (const does of [null, 'drink', 'eat']) for (const near of [false, true]) {
    const m = makeMotion({ seed: 'c' + does + near, tied: !does, does }), fast = {}, when = {}; let slide = 0, under = 0, bad = 0, last = null, low = 9;
    for (let i = 0; i < 60 * 200; i++) {
      if (near && i % 1500 === 700) m.startle(1, 1);
      const S = stand(m.step(1 / 60, { yaw: near ? 70 * Math.sin(i / 300) : 0, far: near ? 3 : 30 })), p = {};
      for (const k in pts) { const v = carried(S, ...pts[k]); p[k] = [v.x, v.y, v.z]; if (!p[k].every(Number.isFinite)) bad++; }
      low = Math.min(low, p.nose[1]);
      for (const k in p) { if (k.length === 2) { under = Math.min(under, p[k][1]); if (last && p[k][1] < 0.004 && last[k][1] < 0.004) slide = Math.max(slide, Math.hypot(p[k][0] - last[k][0], p[k][2] - last[k][2]) * 60); }
        if (last) { const q = Math.hypot(...p[k].map((v, j) => v - last[k][j])) * 60; if (q > (fast[k] ?? 0)) { fast[k] = q; when[k] = near ? ((i % 1500) - 700) / 60 : i / 60; } } }
      last = p;
    }
    console.log(`${does ?? 'at a rail'}, ${near ? 'you near, 8 frights' : 'alone'}: fastest ${Object.keys(fast).map((k) => `${k} ${fast[k].toFixed(1)} m/s (${when[k].toFixed(2)} s)`).join(', ')}; a planted hoof slides ${slide.toFixed(2)} m/s, lowest hoof ${under.toFixed(3)} m, nose lowest ${low.toFixed(2)} m, bad numbers ${bad}`);
  }
} finally { fs.rmSync(tmp, { recursive: true }); }
