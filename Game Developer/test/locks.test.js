// A locked gate has no way round it. (Wade, GD, 2026-12-28: a bot walked into the Grand Tent through a gap of 1.9 m at the end
// of the fence, and the crooked house's nailed door stood before its steps and not in its doorway.) One lock at a time is
// left shut, everything else is open, and nobody may come to both sides of it on foot.

import { describe, expect, test } from 'vitest';
import { LEVELS } from '../src/data/levels/index.js';
import { readLevel } from '../src/sim/level.js';
import { createGame } from '../src/sim/game.js';
import { springOpen } from '../src/sim/doors.js';
import { findPath } from '../src/sim/nav.js';

/** Ways round that are meant: the hotel in Bitter Wells has stairs outside and a balcony, for him who looks. */
const MEANT = { 'bitter-wells': ['brass'] };

describe('what is locked', () => {
  const some = LEVELS.filter((l) => l.parts?.length);
  test.each(some.map((l) => [l.id, l]))('%s: there is no way round a lock', (id, data) => {
    const { level } = readLevel(data);
    const s = level.spawn;
    const round = [];
    const lockOf = (d) => (d.locked === 'lever' || d.fall ? d.id : d.locked);
    // A door barred from inside is the short way back out of the place the locks guard: it is shut till he has come round to it.
    const inside = (d) => d.locked === 'bar';
    // (`deep`: a lid in the floor over a stair has the same floor on both sides of it: test/graves.test.js asks who comes under it.)
    for (const lock of new Set(level.doors.filter((d) => d.locked && !inside(d) && !d.deep).map(lockOf))) {
      if (MEANT[id]?.includes(lock)) continue;
      const g = createGame(level, { seed: 1 });
      const shut = g.doors.filter((d) => d.locked && lockOf(d) === lock);
      for (const d of g.doors) if (d.locked && !inside(d) && !shut.includes(d)) springOpen(g, d.id, 'test', []);
      for (const d of shut) {
        const sides = [-1, 1].map((q) => [0.8, 1.1, 1.4].some((far) => {
          const [x, y, z] = [d.cx + (d.alongX ? 0 : q * far), d.y0 + 0.1, d.cz + (d.alongX ? q * far : 0)];
          const end = findPath(g.nav, s.x, s.y, s.z, x, y, z, 400000)?.at(-1);
          return !!end && Math.hypot(end[0] - x, end[1] - z) < 0.6 && Math.abs(end[2] - y) < 0.8;
        }));
        if (sides[0] && sides[1]) round.push(d.id);
      }
    }
    expect(round, round.join(', ')).toEqual([]);
  }, 60000);
});
