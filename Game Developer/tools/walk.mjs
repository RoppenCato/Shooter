// Walks every level's whole way, from part to part to the wanted man, all doors open, and says where it is thin: long
// stretches with no man near and nothing to handle, and open ground with nothing to stand behind or look at. It also
// writes the places to look from, one for every few steps, so the pane can photograph the way (work/walk.json).
//
//   node tools/walk.mjs              every level
//   node tools/walk.mjs amber-lake   one level, with every stretch in it
//
// Wade, GD, 2026-12-28, for Robin's "Go through the levels one by one and see what improvements you can make".

import { mkdirSync, writeFileSync } from 'node:fs';
import { open } from './load.mjs';

const only = process.argv[2];
const game = await open();
const { LEVELS } = await game.load('/src/data/levels/index.js');
const { createGame } = await game.load('/src/sim/game.js');
const { targets, placesIn } = await game.load('/src/sim/way.js');
const { findPath, nodeX, nodeZ } = await game.load('/src/sim/nav.js');
const { gather } = await game.load('/src/sim/collide.js');
const { readLevel } = await game.load('/src/sim/level.js');

const views = {};
for (const level of LEVELS) {
  if (only && level.id !== only) continue;
  const g = createGame(readLevel(level).level ?? readLevel(level), { seed: 1, difficulty: 'normal' });
  g.nav.blocked.fill(0);
  for (const e of g.enemies) e.hid = false;
  let p = { x: g.player.x, y: g.player.y, z: g.player.z };
  const way = [{ ...p, part: 0 }];
  for (let n = 0; n <= g.level.parts.length; n++) {
    g.part = n;
    const t = targets(g)?.[0];
    if (!t) continue;
    let to = t;
    if (t.rect) {
      const at = placesIn(g.nav, t.rect).map((i) => ({ x: nodeX(g.nav, i), y: g.nav.y[i], z: nodeZ(g.nav, i) }));
      to = at.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
      if (!to) continue;
    }
    const path = findPath(g.nav, p.x, p.y, p.z, to.x, to.y, to.z, 400000);
    if (!path) { console.log(`  ${level.id}: no way to part ${n}`); p = { x: to.x, y: to.y, z: to.z }; way.push({ ...p, part: n, leap: true }); continue; }
    for (const [x, z, y] of path) {
      const d = Math.hypot(x - p.x, z - p.z);
      for (let s = 1; s < d; s += 1) way.push({ x: p.x + ((x - p.x) * s) / d, y: p.y + ((y - p.y) * s) / d, z: p.z + ((z - p.z) * s) / d, part: n });
      p = { x, y, z };
      way.push({ ...p, part: n });
    }
    const key = g.level.parts[n]?.done;
    for (const d of [key].flat().filter(Boolean)) if (d.key) { g.keys[d.key] = true; for (const e of g.enemies) if (e.carries === `key-${d.key}`) e.alive = true; }
  }
  // For every metre: the nearest man on this floor, the nearest thing to handle, the nearest solid thing over knee height.
  const seen = [];
  let dist = 0;
  for (let i = 0; i < way.length; i++) {
    const q = way[i];
    if (i && !q.leap) dist += Math.hypot(q.x - way[i - 1].x, q.z - way[i - 1].z);
    const near = (list, x = (o) => o.x, z = (o) => o.z, y = (o) => o.y) => list.reduce((m, o) => Math.min(m, Math.abs(y(o) - q.y) < 5 ? Math.hypot(x(o) - q.x, z(o) - q.z) : 99), 99);
    const man = near(g.enemies);
    const thing = near(g.things ?? []);
    let solid = 9;
    for (const b of gather(g.world, q.x - 9, q.z - 9, q.x + 9, q.z + 9, [])) {
      if (b.y1 < q.y + 0.6 || b.y0 > q.y + 2 || b.see || b.mat === 'edge') continue;
      const dx = Math.max(b.x0 - q.x, 0, q.x - b.x1);
      const dz = Math.max(b.z0 - q.z, 0, q.z - b.z1);
      solid = Math.min(solid, Math.hypot(dx, dz));
    }
    seen.push({ dist, man, thing, solid, q });
  }
  const runs = (test) => {
    const out = [];
    let from = null;
    seen.forEach((s, i) => {
      if (test(s)) from ??= i;
      if ((!test(s) || i === seen.length - 1) && from !== null) {
        const len = s.dist - seen[from].dist;
        const a = seen[from].q;
        if (len >= 10) out.push({ len, a, b: s.q });
        from = null;
      }
    });
    return out.sort((a, b) => b.len - a.len);
  };
  const where = (r) => `${r.len.toFixed(0)} m (${r.a.x.toFixed(0)},${r.a.z.toFixed(0)} to ${r.b.x.toFixed(0)},${r.b.z.toFixed(0)})`;
  const men = runs((s) => s.man > 20);
  const bare = runs((s) => s.solid > 4);
  const idle = runs((s) => s.man > 14 && s.thing > 7);
  console.log(`${level.id.padEnd(14)} way ${dist.toFixed(0).padStart(4)} m · men ${g.enemies.length} · things ${(g.things ?? []).length}`);
  const cut = only ? 12 : 3;
  console.log(`   no man within 20 m: ${men.slice(0, cut).map(where).join(' · ') || '-'}`);
  console.log(`   nothing solid within 4 m: ${bare.slice(0, cut).map(where).join(' · ') || '-'}`);
  console.log(`   neither man nor thing: ${idle.slice(0, cut).map(where).join(' · ') || '-'}`);
  // Places to look from: 18, evenly along the way, looking eight metres on.
  const want = 18;
  views[level.id] = Array.from({ length: want }, (_, k) => {
    const i = Math.min(seen.length - 1, seen.findIndex((s) => s.dist >= (dist * k) / want));
    const a = seen[i].q;
    const j = seen.findIndex((s, n) => n > i && s.dist >= seen[i].dist + 8);
    const b = (seen[j] ?? seen.at(-1)).q;
    const yaw = (Math.atan2(-(b.x - a.x), -(b.z - a.z)) * 180) / Math.PI;
    return [+a.x.toFixed(2), +a.z.toFixed(2), Math.round(yaw), -2, +(a.y + 0.05).toFixed(2)];
  });
}
mkdirSync(new URL('../work', import.meta.url), { recursive: true });
if (!only) writeFileSync(new URL('../work/walk.json', import.meta.url), JSON.stringify(views));
await game.close();
