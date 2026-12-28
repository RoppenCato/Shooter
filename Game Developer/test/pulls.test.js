// Everything to pull, throw or take in every level can be had by a man who stands beside it, and not through a shut door
// (Wade, GD, 2026-12-28: the church's bell on Silver Stair rang from the street, and nobody needed its key).

import { describe, expect, test } from 'vitest';
import { LEVELS } from '../src/data/levels/index.js';
import { readLevel } from '../src/sim/level.js';
import { createGame } from '../src/sim/game.js';
import { blockedAt } from '../src/sim/collide.js';
import { pullSeen } from '../src/sim/lifts.js';

describe('what one pulls', () => {
  const some = LEVELS.filter((l) => (l.pulls ?? []).length);
  test.each(some.map((l) => [l.id, l]))('%s: every one is had from beside it', (id, data) => {
    const { level } = readLevel(data);
    const g = createGame(level, { seed: 1 });
    const p = g.player;
    const lost = [];
    for (const q of g.pulls) {
      if (q.on || q.fast || q.seat) continue; // on a cart: test/snow.test.js; in the ring: test/show.test.js
      let from = 0;
      for (let k = 0; k < 24; k++) for (const far of [0.9, 1.3, 1.7]) {
        const [x, z] = [q.x + Math.sin((k * Math.PI) / 12) * far, q.z + Math.cos((k * Math.PI) / 12) * far];
        for (let y = q.y - 2; y < q.y + 0.4; y += 0.1) {
          if (blockedAt(g.world, x, y, z, 0.32, 1.8)) continue;
          Object.assign(p, { x, y, z });
          const [dx, dy, dz] = [q.x - x, q.y - y - p.eye, q.z - z];
          const d = Math.hypot(dx, dy, dz);
          if (pullSeen(g, [dx / d, dy / d, dz / d]) === q) from++;
          break;
        }
      }
      if (from < 6) lost.push(`${q.id}: from ${from} places`);
    }
    expect(lost, lost.join('; ')).toEqual([]);
  });

  test('the bell is not rung through the church door', () => {
    const { level } = readLevel(LEVELS.find((l) => l.id === 'silver-stair'));
    const g = createGame(level, { seed: 1 });
    const bell = g.pulls.find((q) => q.id === 'bell');
    const door = g.doors.find((d) => d.id === 'church-door');
    const look = () => {
      Object.assign(g.player, { x: door.cx, y: door.y0 - 0.3, z: door.cz + 0.65 });
      const [dx, dy, dz] = [bell.x - g.player.x, bell.y - g.player.y - g.player.eye, bell.z - g.player.z];
      const d = Math.hypot(dx, dy, dz);
      return pullSeen(g, [dx / d, dy / d, dz / d]);
    };
    expect(look()).toBe(null);
    Object.assign(door, { open: true, solid: false });
    expect(look()).toBe(bell);
  });
});
