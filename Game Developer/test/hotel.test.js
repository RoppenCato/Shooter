// The hotel on the mesa (src/data/levels/canyon-queen.js): land that climbs, a house lifted onto it, the fall into
// the canyon, hidden doors and the tunnels behind them. Robin, 2026-12-26: "You cant see it from the start, it
// should be a great reveal as you come up around the path further up... Secret tunnels connecting."
import { describe, test, expect } from 'vitest';
import data from '../src/data/levels/canyon-queen.js';
import { springOpen } from '../src/sim/doors.js';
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
    // The ballroom's key is in the strongroom; the captain in the ballroom has the colonel's.
    const key = g.pickups.find((p) => p.kind === 'key-gold');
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

// Robin, 2026-12-27 (in Virgil, AD's chat): "There should also be places like: a restaurant, a kitchen, bars, a
// cards/games rooms of the time... connected hallways and multiple entrances. Hidden places you crawl through...
// basement + engine room... different size bedrooms... lounges. Outdoor areas to sit".
describe('the hotel’s keys (Robin, 2026-12-28: "Make the other levels longer")', () => {
  test('each lies behind the lock before it: the gatekeeper, the deacon, the vault, the captain in the ballroom', () => {
    const g = createGame(level, { seed: 1 });
    const at = (key) => { const e = level.enemies.find((q) => q.carries === key) ?? g.pickups.find((q) => q.kind === key); return [e.x, e.y, e.z]; };
    const start = [-36, 8, 106];
    const turn = (key) => { for (const d of g.doors) if (d.locked === key) springOpen(g, d.id, 'test', []); };
    const seen = () => ['key-brass', 'key-silver', 'key-gold', 'key-iron'].map((k) => reaches(g.nav, start, at(k)));
    expect(g.doors.filter((d) => d.locked && d.open), 'a locked door is shut').toEqual([]);
    expect(seen()).toEqual([true, true, false, false]); // the chapel stands open; the book in the house says that he is in there
    turn('brass');
    expect(seen()).toEqual([true, true, false, false]);
    turn('silver');
    expect(seen()).toEqual([true, true, true, false]);
    turn('gold');
    expect(seen()).toEqual([true, true, true, true]);
  });
});

describe('the rooms of the hotel', () => {
  /** The house with every key turned: what is measured here is the house, not the order of its keys. */
  const unlocked = () => {
    const g = createGame(level, { seed: 1 });
    for (const d of g.doors) if (d.locked && d.id !== 'hotel-suite') springOpen(g, d.id, 'test', []);
    return g;
  };
  const HZ = -43; // the hotel's middle is at (0, -43); its floors are at 20.6, 25 and 28.6
  const long = (p) => p.slice(1).reduce((sum, q, i) => sum + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  // A way that ends where it was asked to (the way-finder itself ends at the nearest place it can walk to).
  const way = (nav, a, b) => {
    const p = findPath(nav, a[0], a[1], a[2], b[0], b[1], b[2], 250000);
    if (!p || !p.length) return null;
    const e = p[p.length - 1];
    return Math.hypot(e[0] - b[0], e[1] - b[2]) < 0.9 && Math.abs(e[2] - b[1]) < 0.6 ? p : null;
  };
  const ladder = (x, z) => level.ladders.find((l) => Math.hypot(l.x - x, l.z - z) < 0.4);

  test('the hotel has the places he listed, by name', () => {
    const names = level.view.houses.find((h) => h.id === 'hotel').rooms.map((r) => r.name);
    for (const n of ['restaurant', 'kitchen', 'saloon', 'cards and billiards', 'smoking lounge', 'ballroom', 'storage', 'vault', 'engine room', 'wine cellar', 'library', 'shut rooms', 'winter garden', 'court']) expect(names, n).toContain(n);
  });

  test('the ballroom is two floors high, and its own stair goes up to the band’s balcony', () => {
    const up = raycast(level.world, -16, 25.2, HZ + 8.35, 0, 1, 0, 12);
    expect(up.t).toBeGreaterThan(6.4);
    const g = unlocked();
    const p = way(g.nav, [-16, 25, HZ + 8.35], [-16, 28.6, HZ + 3.0]);
    expect(p && p.length > 1).toBe(true);
    const e = p[p.length - 1];
    expect(Math.abs(e[2] - 28.6)).toBeLessThan(0.5);
    expect(long(p), 'by its own stair, not round by the stair hall').toBeLessThan(26);
  });

  test('every big room upstairs has more than one way out', () => {
    const g = unlocked();
    // From the lobby's gallery straight into the ballroom and the games room, and from there to the lounge.
    for (const [name, a, b, most] of [
      ['gallery to ballroom', [-7.6, 25, HZ + 11.6], [-12, 25, HZ + 11.4], 8],
      ['gallery to games room', [7.6, 25, HZ + 8.6], [10.4, 25, HZ + 8.6], 6],
      ['games room to lounge', [16.5, 25, HZ + 10.6], [20, 25, HZ + 10.6], 6],
      ['lounge to corridor', [20.6, 25, HZ + 3], [20.6, 25, HZ + 0], 6],
      ['family room to family room', [16.5, 25, HZ - 2.4], [19.5, 25, HZ - 2.4], 6],
    ]) {
      const p = way(g.nav, a, b);
      expect(p && p.length > 0, name).toBe(true);
      expect(long(p), name).toBeLessThan(most);
    }
    // And out onto the balcony over the veranda from the ballroom and from the lounge.
    for (const id of ['hotel-ballroom', 'hotel-lounge', 'hotel-balcony']) expect(g.doors.find((d) => d.id === id), id).toBeTruthy();
  });

  test('there are more ways into the house than the front door', () => {
    const g = unlocked();
    for (const [id, out, inn] of [
      ['hotel-kitchen', [-25.6, 20, HZ - 11.4], [-20, 20.6, HZ - 8]],
      ['hotel-side', [25.6, 20, HZ + 6.25], [18, 20.6, HZ + 8]],
    ]) {
      expect(g.doors.find((d) => d.id === id), id).toBeTruthy();
      const p = way(g.nav, out, inn);
      expect(p && p.length > 0, id).toBe(true);
      expect(long(p), id).toBeLessThan(16);
    }
  });

  test('behind the house: a door under each back stair into a wing, the court between them, the roofs by ladder', () => {
    const g = unlocked();
    for (const id of ['hotel-west wing', 'hotel-east wing', 'hotel-library', 'hotel-garden']) expect(g.doors.find((d) => d.id === id), id).toBeTruthy();
    for (const [name, a, b, most] of [
      ['west stairs to library', [-12, 20.6, HZ - 6.5], [-17, 20.6, HZ - 14.6], 16],
      ['library to court', [-13, 20.6, HZ - 16.5], [-6, 20, HZ - 16.5], 9],
      ['east stairs to winter garden', [12, 20.6, HZ - 6.5], [14, 20.6, HZ - 18.5], 18],
      ['winter garden to court', [13, 20.6, HZ - 18.7], [6, 20, HZ - 18.7], 9],
      ['court to the pavilion', [0, 20, HZ - 24], [0, 20, -73], 12],
    ]) {
      const p = way(g.nav, a, b);
      expect(p && p.length > 0, name).toBe(true);
      expect(long(p), name).toBeLessThan(most);
    }
    // The roofs: a ladder from the court up each wing's wall, from the ground to the roof's level.
    for (const s of [-1, 1]) {
      const l = ladder(s * 10.95, HZ - 25.4);
      expect(l, 'a ladder').toBeTruthy();
      expect([l.y0, l.y1]).toEqual([20, 25]);
    }
  });

  test('the shut rooms: a bookcase that is a door, and a way down from the roof where a skylight was', () => {
    const g = createGame(level, { seed: 1 });
    const hid = g.doors.find((d) => d.id === 'hotel-case');
    expect(hid?.kind).toBe('secret');
    expect(g.doors.find((d) => d.id === 'hotel-skylight')?.kind).toBe('hatch');
    // No way through the bookcase before it is found; the ladder under the skylight goes from the floor to the roof.
    expect(way(g.nav, [-21, 20.6, HZ - 19], [-18.8, 20.6, HZ - 24.2])).toBe(null);
    const l = ladder(-22.56, HZ - 24.6);
    expect([l?.y0, l?.y1]).toEqual([20.6, 25]);
  });

  test('the tower room on the roof: a door, and a hatch with a ladder down beside the colonel\'s bed', () => {
    const g = createGame(level, { seed: 1 });
    expect(g.doors.find((d) => d.id === 'hotel-tower room')?.kind ?? 'door').toBe('door');
    expect(g.doors.find((d) => d.id === 'hotel-tower')?.kind).toBe('hatch');
    expect(g.doors.filter((d) => d.id === 'hotel-tower').length, 'a name is given once').toBe(1);
    const l = ladder(19.54, HZ + 10.4);
    expect([l?.y0, l?.y1]).toEqual([28.6, 32.2]);
    expect(level.view.houses.find((h) => h.id === 'hotel').rooms.some((r) => r.name === 'tower room')).toBe(true);
    // The outlaws know no way up it: the colonel's rooms stay shut to a man on foot until the key turns.
    expect(way(g.nav, [19.0, 28.6, HZ + 10.4], [21.5, 32.2, HZ + 10.4])).toBe(null);
  });

  test('the hole in the winter garden lets a crouched man into the passage behind the office, and no man standing', () => {
    const g = createGame(level, { seed: 1 });
    alone(g);
    const p = g.player;
    const south = Math.PI;
    const put = () => {
      p.x = p.px = 15.2;
      p.z = p.pz = HZ - 13.9;
      p.y = p.py = 20.6;
      p.vx = p.vy = p.vz = 0;
    };
    put();
    run(g, 2, keys({ yaw: south, fwd: 1 }));
    expect(p.z, 'standing').toBeLessThan(HZ - 13.2);
    put();
    run(g, 0.4, keys({ yaw: south, crouch: true }));
    run(g, 3, keys({ yaw: south, fwd: 1, crouch: true }));
    expect(p.z, 'crouched').toBeGreaterThan(HZ - 12.5);
    // From the passage the ladder goes down to the vault, where the key is.
    expect(way(g.nav, [15.2, 20.6, HZ - 12.0], [21.0, 20.6, HZ - 12.0]), 'along the passage').toBeTruthy();
    expect(ladder(22.1, HZ - 12.45), 'the ladder down to the vault').toBeTruthy();
    expect(way(g.nav, [15.2, 20.6, HZ - 14.5], [15.2, 20.6, HZ - 12.0]), 'no way for the outlaws').toBe(null);
  });

  test('the coal chute lets a crouched man through and no man standing; the outlaws know no way through it', () => {
    const g = createGame(level, { seed: 1 });
    alone(g);
    const p = g.player;
    const east = (270 * Math.PI) / 180;
    const put = () => {
      p.x = p.px = 21.9;
      p.z = p.pz = HZ + 1.7;
      p.y = p.py = CELLAR;
      p.vx = p.vy = p.vz = 0;
    };
    put();
    run(g, 3, keys({ yaw: east, fwd: 1 }));
    expect(p.x, 'standing').toBeLessThan(22.6);
    put();
    run(g, 0.4, keys({ yaw: east, crouch: true }));
    run(g, 5, keys({ yaw: east, fwd: 1, crouch: true }));
    expect(p.x, 'crouched').toBeGreaterThan(25.9);
    expect(Math.abs(p.z - (HZ + 1.7))).toBeLessThan(0.5);
    // In the crawl he cannot stand up; in the shaft he can.
    const ladder = level.ladders.find((l) => Math.hypot(l.x - 26.9, l.z - (HZ + 1.7)) < 0.3);
    expect(ladder, 'the ladder in the shaft').toBeTruthy();
    expect(ladder.y1).toBeGreaterThan(20);
    expect(g.doors.find((d) => d.id === 'hotel-coal')?.kind).toBe('hatch');
    expect(reaches(g.nav, [16, CELLAR, HZ + 6], [26.4, CELLAR, HZ + 1.7])).toBe(false);
  });

  test('the engine, the pond, the three hearths and the billiard table are heard where they stand', () => {
    const g = createGame(level, { seed: 1 });
    const air = level.air;
    // From a place in the same room, at the ear's height, nothing is between.
    for (const [name, at, from] of [
      ['the engine', air.engine, [12, CELLAR, HZ + 2.4]],
      ['the pond', air.pond, [14.8, 20.6, -61.2]],
      ['the lobby', air.hearths[0], [6.8, 20.6, -41.4]],
      ['the colonel', air.hearths[1], [11.6, 28.6, -36.6]],
      ['the lounge', air.hearths[2], [21.6, 25, -36.5]],
    ]) expect(clearLine(g.world, from[0], from[1] + 1.65, from[2], ...at), name).toBe(true);
    const b = air.billiard;
    const table = g.world.boxes.find((q) => q.mat === 'darkWood' && Math.abs(q.x0 - b[0]) < 0.05 && Math.abs(q.z0 - b[2]) < 0.05 && Math.abs(q.y0 - b[1]) < 0.05);
    expect(table, 'the billiard table').toBeTruthy();
    expect(Math.abs(table.x1 - b[3]) + Math.abs(table.z1 - b[5])).toBeLessThan(0.1);
  });
});
