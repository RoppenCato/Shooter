// What stands in a rectangle of a level at a height, drawn with letters: # solid, . floor, o a thing, D a door, M a man, * a pickup.
//
//   node tools/spot.mjs bitter-wells,-26,-116,30,-88,0        level, west, north, east, south, height (several at once)
//
// For seeing what is empty, and where a piece fits. Wade, GD, 2026-12-28.

import { open } from './load.mjs';
const game = await open();
const { readLevel } = await game.load('/src/sim/level.js');
const { createGame } = await game.load('/src/sim/game.js');
const { LEVELS } = await game.load('/src/data/levels/index.js');
const { blockedAt } = await game.load('/src/sim/collide.js');
for (const q of process.argv.slice(2)) {
  const [id, ...n] = q.split(','); const [X0,Z0,X1,Z1,Y] = n.map(Number);
  const L = readLevel(LEVELS.find((l) => l.id === id)).level;
  const g = createGame(L, { seed: 1, difficulty: 'normal' });
  console.log(`\n${id} x ${X0}..${X1}  z ${Z0}..${Z1}  y ${Y}`);
  const sx = Math.max(0.5, (X1 - X0) / 90);
  for (let z = Z0; z <= Z1; z += sx * 1.0) { let s = '';
    for (let x = X0; x <= X1; x += sx) {
      const man = g.enemies.find((e) => Math.abs(e.x - x) < sx/2 && Math.abs(e.z - z) < sx/2 && Math.abs(e.y - Y) < 1.6);
      const th = g.things.find((e) => Math.abs(e.x - x) < Math.max(sx, e.w)/2 && Math.abs(e.z - z) < Math.max(sx, e.d)/2 && Math.abs(e.y - Y) < 1.2 && e.kind !== 'pane');
      const pk = g.pickups.find((e) => Math.abs(e.x - x) < sx/2 && Math.abs(e.z - z) < sx/2 && Math.abs(e.y - Y) < 1.2);
      const door = g.doors.find((d) => Math.abs(d.cx - x) < 0.6 && Math.abs(d.cz - z) < 0.6 && Math.abs(d.y0 - Y) < 1);
      const solid = blockedAt(g.world, x, Y + 0.45, z, 0.05, 0.6); const floor = blockedAt(g.world, x, Y - 0.4, z, 0.05, 0.3);
      s += man ? 'M' : door ? 'D' : pk ? '*' : th ? 'o' : solid ? '#' : floor ? '.' : ' '; }
    console.log(z.toFixed(1).padStart(7) + ' ' + s); }
}
await game.close();
