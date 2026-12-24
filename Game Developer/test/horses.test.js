import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame } from '../src/sim/game.js';
import { raycast } from '../src/sim/collide.js';
import { HORSE } from '../src/data/horses.js';
import { keys, run } from './helpers.js';

// Horses (Robin, 2026-12-24): they stand, they never walk, and in the rules each is a body that stops men and
// balls at any angle. The form is in src/data/horses.js.

const read = (horses, more = {}) => readLevel({ id: 'try', bounds: [-30, -30, 30, 30], spawn: { at: [0, 20] }, enemies: [{ id: 'far', type: 'gunman', at: [25, 25], hold: true }], horses, ...more });
const put = (g, x, y, z) => Object.assign(g.player, { x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0 });

describe('a horse', () => {
  it('is read from a level: its place, the way it looks, the ground under it, its rope', () => {
    const r = read([{ id: 'dun', at: [3, 4], deg: 90, tied: [3, 1, 2.8] }, { at: [-6, -2] }]);
    expect(r.errors ?? []).toEqual([]);
    expect(r.level.view.horses).toEqual([
      { id: 'dun', x: 3, y: 0, z: 4, deg: 90, tied: [3, 1, 2.8] },
      { id: 'horse2', x: -6, y: 0, z: -2, deg: 0, tied: null },
    ]);
    expect(r.level.world.boxes.filter((b) => b.mat === 'horse').length).toBe(6);
    const bad = read([{ id: 'lost' }]);
    expect(bad.ok).toBe(false);
    expect(bad.errors.join(' ')).toContain('The horse "lost" needs "at"');
  });

  it('stops a ball along its whole length at any angle, and lets one by past its ends', () => {
    const rows = [];
    for (const deg of [0, 37, 90, 200, 315]) {
      const { level } = read([{ id: 'dun', at: [0, 0], deg }]);
      const fx = -Math.sin((deg * Math.PI) / 180);
      const fz = -Math.cos((deg * Math.PI) / 180);
      // From five metres to its side, straight at its spine: at the middle, near the chest, near the tail.
      const from = (along) => [fx * along - fz * 5, 1.0, fz * along + fx * 5];
      const hit = (along) => {
        const [ox, oy, oz] = from(along);
        return raycast(level.world, ox, oy, oz, fz, 0, -fx, 10);
      };
      const mid = hit(0);
      const chest = hit(0.95);
      const tail = hit(-0.95);
      const past = hit(1.75);
      rows.push(`${deg}: struck ${(5 - mid.t).toFixed(2)} m from the spine`);
      for (const h of [mid, chest, tail]) {
        expect(h, `at ${deg} degrees`).not.toBe(null);
        expect(h.box.mat).toBe('horse');
        expect(h.box.id).toBe('dun');
        expect(5 - h.t).toBeGreaterThan(0.2);
        expect(5 - h.t).toBeLessThan(0.75);
      }
      expect(past === null || past.box.mat !== 'horse', `past the head at ${deg} degrees`).toBe(true);
      // Over its back a ball flies on.
      const over = raycast(level.world, -fz * 5, HORSE.high + 0.1, fx * 5, fz, 0, -fx, 10);
      expect(over === null || over.box.mat !== 'horse').toBe(true);
    }
    console.log(`horse: a ball from the side, by the way it looks (degrees): ${rows.join('; ')}`);
  });

  it('stops the player, and the ball he fires at it says "horse" and which one', () => {
    const { level } = read([{ id: 'dun', at: [0, 0], deg: 90 }]);
    const g = createGame(level, { seed: 2 });
    put(g, 0.3, 0, 4);
    const events = [...stepGame(g, keys({ yaw: 0, pitch: -0.15, fire: true, firePressed: true }))];
    const shot = events.find((e) => e.type === 'shot');
    run(g, 3, keys({ fwd: 1, yaw: 0 }));
    console.log(`horse: his ball struck ${shot.hits[0].mat} "${shot.hits[0].on}"; walking at it for 3 s he stands ${g.player.z.toFixed(2)} m south of its spine`);
    expect(shot.hits[0].kind).toBe('world');
    expect(shot.hits[0].mat).toBe('horse');
    expect(shot.hits[0].on).toBe('dun');
    expect(g.player.z).toBeGreaterThan(HORSE.box / 2 + 0.25);
    expect(g.player.health).toBe(100);
  });

  it('is no way through for an outlaw: he walks round it', () => {
    // A lane between two long sheds with a horse across it, and open ground round the sheds.
    const r = read([{ id: 'dun', at: [0, 0], deg: 90 }], {
      buildings: [
        { id: 'west', kind: 'wood', at: [-5.6, 0], size: [9, 6], height: 3 },
        { id: 'east', kind: 'wood', at: [5.6, 0], size: [9, 6], height: 3 },
      ],
      enemies: [{ id: 'far', type: 'gunman', at: [25, 25], hold: true }, { id: 'walker', type: 'gunman', at: [0, 8], patrol: [[0, -8]] }],
    });
    expect(r.errors ?? []).toEqual([]);
    const g = createGame(r.level, { seed: 2 });
    put(g, -25, 0, -25);
    const e = g.enemies.find((o) => o.id === 'walker');
    let widest = 0;
    let north = e.z;
    for (let t = 0; t < 40 && north > -7; t += 1 / 60) {
      stepGame(g, keys());
      widest = Math.max(widest, Math.abs(e.x));
      north = Math.min(north, e.z);
    }
    console.log(`horse: with one across the lane the patrol reaches z ${north.toFixed(1)} by going ${widest.toFixed(1)} m to the side`);
    expect(north).toBeLessThan(-7);
    expect(widest).toBeGreaterThan(9);
  });
});
