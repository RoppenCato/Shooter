// A locked gate has no way round it. (Wade, GD, 2026-12-28: a bot walked into the Grand Tent through a gap of 1.9 m at the end
// of the fence, and the crooked house's nailed door stood before its steps and not in its doorway.) One lock at a time is
// left shut, everything else is open, and nobody may come to both sides of it on foot.

import { describe, expect, test } from 'vitest';
import { LEVELS } from '../src/data/levels/index.js';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame } from '../src/sim/game.js';
import { springOpen } from '../src/sim/doors.js';
import { findPath } from '../src/sim/nav.js';
import { keys } from './helpers.js';

/**
 * Ways round that are meant: the hotel in Bitter Wells has stairs outside and a balcony, for him who looks. The flume in Low
 * Water can be walked from the smithy's roof too, and ends in the air: what the winch keeps is its last piece (tested below).
 */
const MEANT = { 'bitter-wells': ['brass'], 'low-water': ['winch'] };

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
  test('low-water: nobody walks to the church’s roof before the winch is turned, dry or flooded, and then he does', () => {
    const { level } = readLevel(LEVELS.find((l) => l.id === 'low-water'));
    const g = createGame(level, { seed: 1 });
    for (const d of g.doors) if (d.locked) springOpen(g, d.id, 'test', []);
    const way = () => !!findPath(g.nav, 28.8, 8.9, 50, -10, 8.9, 63.4, 400000);
    const seen = [way()];
    const ev = [];
    const stage = (id) => {
      g.pulls.find((q) => q.id === id).done = true;
      for (let i = 0; i < 60 * 40 && !(g.flood.stands && ev.some((v) => v.type === 'flood' && v.what === (id === 'fuse' ? 'stands' : 'then'))); i++) ev.push(...stepGame(g, keys()));
      seen.push(way());
    };
    g.player.health = 1e9;
    stage('fuse');
    stage('winch');
    expect(seen).toEqual([false, false, true]);
  }, 60000);
});

/** Robin, 2026-12-30: "I went on the side and jumped in and then i got softlocked (cant get out)." All of it: tools/stuck.mjs. */
describe('who has climbed in is not shut in', () => {
  const at = (id, x, y, z) => {
    const g = createGame(readLevel(LEVELS.find((l) => l.id === id)).level, { seed: 1 });
    g.enemies = [];
    Object.assign(g.player, { x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, onGround: true });
    return g;
  };
  const run = (g, n, o = {}) => { for (let i = 0; i < n; i++) stepGame(g, { ...keys(), ...o }); };
  test.each([
    ['noon-train', 'cab-gate', [0, 1.2, -107.9], [0, 1.2, -105.9]],
    ['paper-circus', 'show-gate', [0.5, 0.03, -61.2], [0.5, 0.03, -58.8]],
  ])('%s: %s has a bolt on its inside, and still wants its key from outside', (id, gate, inside, outside) => {
    for (const [place, yaw, opens] of [[inside, Math.PI, true], [outside, 0, false]]) {
      const g = at(id, ...place);
      run(g, 5, { yaw });
      expect(g.prompt.text === 'Draw the bolt').toBe(opens);
      expect(g.prompt.can).toBe(opens);
      run(g, 1, { yaw, use: true });
      run(g, 90, { yaw });
      expect(g.doors.find((d) => d.id === gate).open).toBe(opens);
    }
  });
  test.each([[22.78, 35.05, 40.45], [28.2, 52.59, 9.88], [19.4, 43.79, 17.98], [-24.62, 52.79, 9.98]])('silver-stair: a ladder goes back up from the balcony at %d, %d, %d', (x, y, z) => {
    const g = at('silver-stair', x, y, z);
    run(g, 100, { fwd: 1 });
    expect(g.player.y).toBeGreaterThan(y + 2.3);
  });
});
