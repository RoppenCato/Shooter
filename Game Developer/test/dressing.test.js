import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { createGame } from '../src/sim/game.js';
import { raycast } from '../src/sim/collide.js';
import { SOLID } from '../src/data/dressing.js';
import { LEVELS } from '../src/data/levels/index.js';
import { keys, run } from './helpers.js';

// The town's small things that stop a man and a ball (Robin, 2026-12-24: "decorations, plants, pots. Things that
// would exist during that era"). Virgil, AD's places and shapes; the form is in src/data/dressing.js. Everything
// else of his (pots, benches, hens) is the picture's own and the rules know nothing of it.

const read = (dressing, more = {}) => readLevel({ id: 'try', bounds: [-30, -30, 30, 30], spawn: { at: [0, 20] }, enemies: [{ id: 'far', type: 'gunman', at: [25, 25], hold: true }], dressing, ...more });
const put = (g, x, y, z) => Object.assign(g.player, { x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0 });
const solid = (level) => level.world.boxes.filter((b) => b.prop && SOLID[b.prop]);

describe('a small thing that stops a man', () => {
  it('is read from a level, and a kind nobody knows is refused in plain words', () => {
    const r = read([{ kind: 'pump', at: [3, 4], deg: 180 }, { kind: 'washing', at: [-6, -2], seed: 3 }, { kind: 'rocker', at: [0, 0], y: 0.3 }]);
    expect(r.errors ?? []).toEqual([]);
    expect(r.level.view.dressing).toEqual([
      { kind: 'pump', x: 3, y: 0, z: 4, deg: 180, seed: 1 },
      { kind: 'washing', x: -6, y: 0, z: -2, deg: 0, seed: 3 },
      { kind: 'rocker', x: 0, y: 0.3, z: 0, deg: 0, seed: 1 },
    ]);
    // The pump is one box of iron, the washing two posts of wood, the rocker one box that stands on its porch.
    const boxes = solid(r.level);
    expect(boxes.map((b) => `${b.prop} ${b.mat}`)).toEqual(['pump iron', 'washing wood', 'washing wood', 'rocker wood']);
    expect(boxes[3].y0).toBeCloseTo(0.3, 5);
    expect(boxes.every((b) => b.draw === false)).toBe(true);
    for (const bad of [[{ kind: 'piano', at: [0, 0] }], [{ kind: 'pump' }]]) {
      const b = read(bad);
      expect(b.ok).toBe(false);
      expect(b.errors.join(' ')).toContain('needs a kind from src/data/dressing.js and "at": [x, z]');
    }
  });

  it('turns with its "deg": its front to the south at 0, to the east at 90', () => {
    // The bread oven's mouth is a low box 0.75 m in front of its middle.
    for (const [deg, mx, mz] of [[0, 0, 0.75], [90, 0.75, 0], [180, 0, -0.75], [270, -0.75, 0]]) {
      const { level } = read([{ kind: 'horno', at: [10, -5], deg }]);
      const mouth = solid(level).find((b) => b.y1 < 0.3);
      expect((mouth.x0 + mouth.x1) / 2, `at ${deg} degrees`).toBeCloseTo(10 + mx, 5);
      expect((mouth.z0 + mouth.z1) / 2, `at ${deg} degrees`).toBeCloseTo(-5 + mz, 5);
      expect(mouth.mat).toBe('adobe');
    }
    // The washing's posts stand 2.33 m to each side: east and west of it at 0, north and south at 90.
    const along = (deg) => solid(read([{ kind: 'washing', at: [0, 0], deg }]).level).map((b) => [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2].map((v) => Math.round(v * 100) / 100 + 0));
    expect(along(0)).toEqual([[-2.33, 0], [2.33, 0]]);
    expect(along(90)).toEqual([[0, 2.33], [0, -2.33]]);
  });

  it('stops a ball and the player, and lets both by between the posts of a washing line', () => {
    const { level } = read([{ kind: 'coop', at: [0, 0] }, { kind: 'washing', at: [0, 10] }]);
    const hit = raycast(level.world, 0, 0.6, 6, 0, 0, -1, 12);
    expect(hit.box.prop).toBe('coop');
    expect(6 - hit.t).toBeCloseTo(0.475, 2);
    // Over the hen house a ball flies on.
    const over = raycast(level.world, 0, 1.3, 6, 0, 0, -1, 12);
    expect(over === null || over.box.prop !== 'coop').toBe(true);
    // He walks north into the hen house and is stopped; under the washing he walks through.
    const g = createGame(level, { seed: 1 });
    put(g, 0, 0, 4);
    g.player.yaw = 0;
    run(g, 3, keys({ fwd: 1 }));
    expect(g.player.z).toBeGreaterThan(0.475);
    expect(g.player.z).toBeLessThan(1.2);
    put(g, 0, 0, 13);
    run(g, 2, keys({ fwd: 1 }));
    expect(g.player.z).toBeLessThan(8.5);
  });

  it('every kind has a shape, and every one placed in a level is a known kind', () => {
    for (const [kind, boxes] of Object.entries(SOLID)) {
      expect(boxes.length, kind).toBeGreaterThan(0);
      for (const b of boxes) expect(b.length === 5 && b.every((v) => Number.isFinite(v)) && b[0] > 0 && b[1] > 0 && b[2] > 0, kind).toBe(true);
    }
    const rows = [];
    for (const data of LEVELS) {
      const list = data.dressing ?? [];
      for (const d of list) expect(SOLID[d.kind], `${data.id}: ${d.kind}`).toBeTruthy();
      if (!list.length) continue;
      const count = {};
      for (const d of list) count[d.kind] = (count[d.kind] ?? 0) + 1;
      rows.push(`${data.id}: ${list.length} (${Object.entries(count).map(([k, n]) => `${n} ${k}`).join(', ')})`);
    }
    console.log(`solid small things: ${rows.join('; ') || 'none'}`);
  });
});
