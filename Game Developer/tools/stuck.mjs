// Where can he jump in and not get out again, and from where can the wanted man be shot before his time? For every level and every
// part of it, with the doors that are still locked then: all places he can come to on foot, by a jump, over a wall as high as his
// chest, by a drop or a ladder; and which of them have no way back to where the part sends him.
//
//   node tools/stuck.mjs                 every level, four at a time
//   node tools/stuck.mjs paper-circus    one level
//
// Robin, 2026-12-30, of the great tent: "I went on the side and jumped in and then i got softlocked (cant get out)". The bot walks and
// never jumps where it need not, and tools/roam.mjs has every door open; neither could find it. Wade, GD.
//
// It is rough on purpose: a jump is a lift, a way across and a drop, three metres at the most; windows count as open, crates as not
// there; the lasso, the harpoon, the swings and dynamite are left out. So a place it names is worth a look, not always a fault.

import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { open } from './load.mjs';

const me = fileURLToPath(import.meta.url);
const [first, only] = process.argv.slice(2);

if (first !== '--one') {
  const game = await open();
  const ids = (await game.load('/src/data/levels/index.js')).LEVELS.map((l) => l.id).filter((id) => !first || id === first);
  await game.close();
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (ids.length) await new Promise((done) => fork(me, ['--one', ids.shift()]).on('exit', done));
  }));
} else {
  const game = await open();
  const { readLevel } = await game.load('/src/sim/level.js');
  const { createGame } = await game.load('/src/sim/game.js');
  const { blockedAt, raycast } = await game.load('/src/sim/collide.js');
  const { targets } = await game.load('/src/sim/way.js');
  const { standAt, nearestOpen } = await game.load('/src/sim/nav.js');
  const { LEVELS } = await game.load('/src/data/levels/index.js');
  const { level } = readLevel(LEVELS.find((l) => l.id === only));
  const g = createGame(level, { seed: 1, difficulty: 'normal' });
  const [nav, world] = [g.nav, level.world];
  const [DC, DR] = [[-1, 0, 1, -1, 1, -1, 0, 1], [-1, -1, -1, 0, 0, 1, 1, 1]];
  const R = 0.28;
  // Lifted so high, so tall, so far: a jump, a step off an edge, the pull up over one (near only), and low through a window.
  const HOPS = [[1.0, 1.7, 3.2], [0.05, 1.7, 1.3], [1.44, 1.7, 1.3], [0.9, 1.1, 1.8], [0.5, 1.1, 1.8]];
  const free = (x, y, z, h) => !blockedAt(world, x, y + 0.03, z, R, h);
  function hop(i, j) {
    const [x, y, z, X, Y, Z] = [nav.px[i], nav.y[i], nav.pz[i], nav.px[j], nav.y[j], nav.pz[j]];
    const far = Math.hypot(X - x, Z - z);
    for (const [lift, h, most] of HOPS) {
      const top = y + lift;
      if (far > most || Y > top + 0.01 || !free(x, y, z, lift + h) || !free(X, Y, Z, h)) continue;
      // Across at that height, down where there is room (it may be a step short of the place: under an eave), and in.
      const n = Math.max(1, Math.ceil(far / 0.25));
      for (let k = 1; k <= n; k++) {
        const [px, pz] = [x + ((X - x) * k) / n, z + ((Z - z) * k) / n];
        if (!free(px, top, pz, h)) break;
        if (k >= n - 2 && free(px, Y, pz, top - Y + h)) return true;
      }
    }
    return false;
  }
  // Below this one is dead: nobody is shut in there.
  if (level.gone !== null && level.gone !== undefined) for (let i = 0; i < nav.n; i++) if (nav.y[i] < level.gone + 0.05) nav.blocked[i] = 1;
  const said = new Set();
  const water = level.water?.y ?? null;
  const parts = level.parts.length;
  let early = null;
  for (let part = 0; part <= parts; part++) {
    g.part = part;
    // The pieces one walks about in, with the doors as they are now.
    const piece = new Int32Array(nav.n).fill(-1);
    const size = [];
    const at = [];
    const edge = [];
    for (let s = 0; s < nav.n; s++) {
      if (piece[s] >= 0 || nav.blocked[s]) continue;
      const id = size.length;
      const list = [s];
      piece[s] = id;
      for (let k = 0; k < list.length; k++) for (let d = 0; d < 8; d++) {
        const j = nav.link[list[k] * 8 + d];
        if (j < 0 || nav.blocked[j]) edge.push(list[k] * 8 + d);
        else if (piece[j] < 0) list.push(j) && (piece[j] = id);
      }
      size.push(list.length);
      at.push(s);
    }
    const LAKE = size.length;
    const to = Array.from({ length: LAKE + 1 }, () => new Map());
    const join = (a, b, i, j) => a >= 0 && b >= 0 && a !== b && !to[a].has(b) && to[a].set(b, [i, j]);
    if (water !== null) for (let i = 0; i < nav.n; i++) if (piece[i] >= 0 && nav.y[i] < water + 0.55 && nav.y[i] > water - 1.4) join(piece[i], LAKE, i, i), join(LAKE, piece[i], i, i);
    for (const l of g.level.ladders) {
      const near = (y) => { for (const f of [0.5, 0.8, 1.1, 1.5]) for (let a = 0; a < 8; a++) { const j = standAt(nav, l.x + Math.sin(a * 0.785) * f, y + 0.1, l.z + Math.cos(a * 0.785) * f, 0.7); if (j >= 0 && piece[j] >= 0) return j; } return -1; };
      const [a, b] = [near(l.y0), near(l.y1)];
      if (a >= 0 && b >= 0) join(piece[a], piece[b], a, b), join(piece[b], piece[a], b, a);
    }
    for (const l of g.lifts) { // whatever carries him has a floor at both ends
      const P = l.def.wayOf.points;
      const [a, b] = [P[0], P.at(-1)].map((q) => nearestOpen(nav, q.x, q.y, q.z));
      if (a >= 0 && b >= 0) join(piece[a], piece[b], a, b), join(piece[b], piece[a], b, a);
    }
    for (const d of g.doors) { // a bolt drawn from its own side
      if (!d.locked || !d.bolt) continue;
      const s = d.bolt === 'n' || d.bolt === 'w' ? -1 : 1;
      const [a, b] = [s, -s].map((q) => nearestOpen(nav, d.cx + (d.alongX ? 0 : q * 0.9), d.y0, d.cz + (d.alongX ? q * 0.9 : 0), 1.2));
      if (a >= 0 && b >= 0) join(piece[a], piece[b], a, b);
    }
    for (const e of edge) {
      const [i, d] = [Math.floor(e / 8), e % 8];
      const a = piece[i];
      const cell = [Math.floor((nav.px[i] - nav.x0) / nav.cell), Math.floor((nav.pz[i] - nav.z0) / nav.cell)];
      for (let k = 1; k <= (DC[d] && DR[d] ? 4 : 6); k++) {
        const [c, r] = [cell[0] + DC[d] * k, cell[1] + DR[d] * k];
        if (c < 0 || r < 0 || c >= nav.cols || r >= nav.rows) break;
        const m = r * nav.cols + c;
        for (let j = nav.first[m]; j < nav.first[m + 1]; j++) {
          const b = piece[j];
          if (b < 0 || b === a || to[a].has(b) || nav.y[j] > nav.y[i] + 1.45 || nav.y[j] < nav.y[i] - 14) continue;
          if (hop(i, j)) to[a].set(b, [i, j]);
        }
      }
    }
    const back = to.map(() => []);
    to.forEach((m, a) => { for (const b of m.keys()) back[b].push(a); });
    const from = level.foot ?? level.spawn;
    const start = piece[nearestOpen(nav, from.x, from.y, from.z)];
    const came = new Map([[start, -1]]);
    const queue = [start];
    for (const a of queue) for (const b of to[a].keys()) if (!came.has(b)) came.set(b, a) && queue.push(b);
    const list = targets(g) ?? [];
    const goals = list.map((t) => (t.rect ? nearestOpen(nav, (t.rect[0] + t.rect[2]) / 2, t.rect[4] ?? 0, (t.rect[1] + t.rect[3]) / 2) : nearestOpen(nav, t.x, t.y, t.z))).filter((j) => j >= 0).map((j) => piece[j]);
    for (const t of list) if (t.door) for (const s of [-1, 1]) { const j = standAt(nav, t.door.cx + (t.door.alongX ? 0 : s), t.door.y0 + 0.1, t.door.cz + (t.door.alongX ? s : 0)); if (j >= 0) goals.push(piece[j]); }
    const well = new Set(goals.filter((p) => p >= 0));
    const reached = [...well].some((p) => came.has(p));
    if (!reached) well.add(start); // (a lock or a swing in between: then the way back to the start will do)
    const q2 = [...well];
    for (const a of q2) for (const b of back[a]) if (!well.has(b)) well.add(b) && q2.push(b);
    const spot = (i) => `${nav.px[i].toFixed(1)}, ${nav.y[i].toFixed(1)}, ${nav.pz[i].toFixed(1)}`;
    const wayTo = (p) => {
      let text = '';
      for (let b = p, a = came.get(p); a >= 0; b = a, a = came.get(a)) text = `\n    ${to[a].get(b).map(spot).join(' > ')}${text}`;
      return text;
    };
    for (const [p, by] of came) {
      if (well.has(p) || p === LAKE || by < 0) continue;
      const [i, j] = to[by].get(p);
      const key = `${Math.round(nav.px[j] / 4)},${Math.round(nav.y[j] / 2)},${Math.round(nav.pz[j] / 4)}`;
      if (said.has(key)) continue;
      said.add(key);
      if (!well.has(by)) continue; // on from another trap
      console.log(`${only} part ${part}: TRAP of ${size[p]} places at ${spot(j)}. The way in, hop by hop:${wayTo(p)}`);
    }
    // The wanted man, seen by a ball from places he can come to before the last part.
    const chief = g.enemies.find((e) => e.id === level.goal.enemy);
    if (chief && !chief.hid && part < parts) {
      let [n, near, one] = [0, Infinity, -1];
      for (let i = 0; i < nav.n; i += 3) {
        if (piece[i] < 0 || !came.has(piece[i])) continue;
        const [dx, dy, dz] = [chief.x - nav.px[i], chief.y + 1.2 - nav.y[i] - 1.65, chief.z - nav.pz[i]];
        const d = Math.hypot(dx, dy, dz);
        if (d > 60 || raycast(world, nav.px[i], nav.y[i] + 1.65, nav.pz[i], dx / d, dy / d, dz / d, d)) continue;
        n += 1;
        if (d < near) [near, one] = [d, i];
      }
      // Said once: when it first can be, and whether he can walk up to him.
      const home = piece[nearestOpen(nav, chief.x, chief.y, chief.z)];
      const now = came.has(home) ? 'walked up to' : n ? 'shot' : null;
      if (now && now !== early) console.log(`${only} part ${part} of ${parts}: ${chief.id} can be ${now}${now === 'shot' ? ` from ${n * 3} places, the nearest ${near.toFixed(0)} m away: ${spot(one)}` : `:${wayTo(home)}`}`);
      early = now;
    }
    // On to the next part: what it opens stands open.
    const unlock = (d) => { d.locked = null; for (const c of d.cells) nav.blocked[c] = 0; };
    for (const d of [level.parts[part]?.done ?? {}].flat()) {
      const ids = new Set([d.open, ...(d.pull ? [...(g.pulls.find((q) => q.id === d.pull)?.opens ?? []), ...(level.show?.pull === d.pull ? level.show.opens : [])] : [])]);
      for (const o of g.doors) if (ids.has(o.id) || (d.key && o.locked === d.key)) unlock(o);
      if (d.pull) { const q = g.pulls.find((o) => o.id === d.pull); if (q) q.done = true; }
      if (d.key) g.keys[d.key] = true;
      if (d.key || d.has) for (const p of g.pickups) if (p.kind === `key-${d.key}` || p.kind === `weapon-${d.has}`) p.taken = true;
      if (d.down) { const e = g.enemies.find((o) => o.id === d.down); if (e) e.alive = false; }
    }
  }
  console.log(`${only}: looked at ${nav.n} places in ${parts + 1} parts`);
  await game.close();
  process.exit(0);
}
