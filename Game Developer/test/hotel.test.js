// The hotel on the mesa (src/data/levels/canyon-queen.js): land that climbs, a house lifted onto it, the fall into
// the canyon, hidden doors and the tunnels behind them. Robin, 2026-12-26: "You cant see it from the start, it
// should be a great reveal as you come up around the path further up... Secret tunnels connecting."
import { describe, test, expect } from 'vitest';
import data from '../src/data/levels/canyon-queen.js';
import { readLevel, PLANS } from '../src/sim/level.js';
import { landFloor } from '../src/data/land.js';
import { findPath } from '../src/sim/nav.js';
import { clearLine, raycast } from '../src/sim/collide.js';
import { createGame } from '../src/sim/game.js';
import { keys, run } from './helpers.js';

const read = readLevel(data, PLANS);
const level = read.level;
const CELLAR = 16.8; // the cellar's and the tunnels' floor
/** Whether a walker can get from a to b ([x, y, z]): the way found ends where it was asked to. */
function reaches(nav, a, b) {
  const p = findPath(nav, a[0], a[1], a[2], b[0], b[1], b[2], 250000);
  if (!p || !p.length) return false;
  const e = p[p.length - 1]; // [x, z, y]
  return Math.hypot(e[0] - b[0], e[1] - b[2]) < 0.8 && Math.abs(e[2] - b[1]) < 1.2;
}
/** Leaves only the colonel, far off in his rooms: the level is not won, and nobody shoots. */
function alone(g) {
  const rook = g.enemies.find((e) => e.id === 'rook');
  g.enemies.length = 0;
  g.enemies.push(rook);
}
const SHAFTS = { gate: [18.3, -10.9], stable: [-42.2, -49.6], baths: [41.9, -48.2], chapel: [-31.1, -75.2], pavilion: [1.8, -75.8] };

describe('the hotel on the mesa', () => {
  test('the level reads whole, and nothing had to be moved out of the way', () => {
    expect(read.errors ?? []).toEqual([]);
    expect(read.ok).toBe(true);
    expect(level.tucked.out).toEqual([]);
    expect(level.world.boxes.length).toBeLessThan(6000);
  });

  test('everything that is set on the ground has ground under it', () => {
    const off = [];
    for (const list of ['props', 'pickups', 'enemies', 'horses']) {
      for (const p of data[list] ?? []) if (p.at && !p.in && p.y === undefined && landFloor(data.land, p.at[0], p.at[1]) === null) off.push(`${list}: ${p.kind ?? p.id} at ${p.at}`);
    }
    expect(off).toEqual([]);
  });

  test('the hotel cannot be seen from the start or the first corner, and stands in full view from the ledge', () => {
    const marks = [];
    for (const x of [-22, -10, 0, 10, 22]) for (const y of [22, 27, 31, 37]) marks.push([x, y, -29.5]);
    for (const eye of [[-36, 9.6, 106], [-36, 12.6, 73], [-20, 14.4, 73]]) {
      const seen = marks.filter((m) => clearLine(level.world, eye[0], eye[1], eye[2], m[0], m[1], m[2]));
      expect(seen, `from ${eye}`).toEqual([]);
    }
    expect(clearLine(level.world, 0, 21.6, 22, 0, 31, -29.5)).toBe(true);
    expect(clearLine(level.world, 0, 21.6, 22, -18, 31, -29.5)).toBe(true);
  });

  test('the houses stand on the mesa: the lobby floor is twenty metres up, the cellar under it', () => {
    const floor = raycast(level.world, 0, 22.5, -40, 0, -1, 0, 12);
    expect(floor.t).toBeCloseTo(22.5 - 20.6, 1);
    const cellar = raycast(level.world, 0, 18.5, -46, 0, -1, 0, 12);
    expect(cellar.t).toBeCloseTo(18.5 - CELLAR, 1);
  });

  test('there is a way on foot from the start to the colonel once his door is unlocked', () => {
    const g = createGame(level, { seed: 1 });
    const rook = g.enemies.find((e) => e.id === 'rook');
    expect(reaches(g.nav, [-36, 8, 106], [rook.x, rook.y, rook.z])).toBe(false);
    for (const d of g.doors) {
      if (!d.locked) continue;
      d.locked = null;
      for (const c of d.cells) g.nav.blocked[c] = 0;
    }
    expect(reaches(g.nav, [-36, 8, 106], [rook.x, rook.y, rook.z])).toBe(true);
    // The key is in the strongroom, behind bars but not behind a lock of its own.
    const key = g.pickups.find((p) => p.kind === 'key-iron');
    expect(key).toBeTruthy();
    expect(reaches(g.nav, [-36, 8, 106], [key.x, key.y, key.z])).toBe(true);
  });

  test('a hidden door is found only at arm’s length, and then the tunnel behind it is a way like any other', () => {
    const g = createGame(level, { seed: 1 });
    alone(g);
    const door = g.doors.find((d) => d.id === 'hotel-north');
    expect(door.secret).toBe(true);
    const inside = [0, CELLAR, -50];
    expect(reaches(g.nav, inside, [...SHAFTS.pavilion.slice(0, 1), CELLAR, SHAFTS.pavilion[1]])).toBe(false);
    const p = g.player;
    const stand = (z) => {
      p.x = p.px = door.cx;
      p.z = p.pz = z;
      p.y = p.py = CELLAR;
      p.vx = p.vy = p.vz = 0;
      p.yaw = 0;
      p.pitch = 0;
    };
    stand(door.cz + 3.2);
    run(g, 0.1, keys({ yaw: 0 }));
    run(g, 0.05, keys({ yaw: 0, use: true, usePressed: true }));
    expect(door.found, 'from three metres off').toBeFalsy();
    stand(door.cz + 1.0);
    run(g, 0.1, keys({ yaw: 0 }));
    run(g, 1 / 60, keys({ yaw: 0, use: true, usePressed: true }));
    expect(door.found, 'at arm’s length').toBe(true);
    expect(reaches(g.nav, inside, [SHAFTS.pavilion[0], CELLAR, SHAFTS.pavilion[1]])).toBe(true);
    expect(reaches(g.nav, inside, [SHAFTS.chapel[0], CELLAR, SHAFTS.chapel[1]])).toBe(true);
  });

  test('every tunnel joins the cellar to the foot of the ladder under its house', () => {
    const g = createGame(level, { seed: 1 });
    for (const d of g.doors) {
      if (!d.secret) continue;
      d.found = true;
      for (const c of d.cells) g.nav.blocked[c] = 0;
    }
    for (const [id, [x, z]] of Object.entries(SHAFTS)) expect(reaches(g.nav, [0, CELLAR, -46], [x, CELLAR, z]), id).toBe(true);
    // And a ladder stands in each shaft, from the tunnel's floor to the house's.
    for (const [id, [x, z]] of Object.entries(SHAFTS)) {
      const l = level.ladders.find((q) => Math.hypot(q.x - x, q.z - z) < 1.2 && q.y0 < CELLAR + 0.5);
      expect(l, `a ladder under the ${id}`).toBeTruthy();
      expect(l.y1).toBeGreaterThan(19.9);
    }
  });

  test('who goes over the edge falls into the canyon, and that is the end of him', () => {
    const g = createGame(level, { seed: 1 });
    alone(g);
    const p = g.player;
    p.x = p.px = 7;
    p.z = p.pz = 7;
    p.y = p.py = 20.5;
    const events = run(g, 6, keys());
    expect(p.alive).toBe(false);
    expect(events.some((e) => e.type === 'fell' || e.type === 'died' || e.type === 'lost')).toBe(true);
  });
});
