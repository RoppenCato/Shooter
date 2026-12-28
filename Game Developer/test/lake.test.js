// The village by the lake (src/data/levels/amber-lake.js). Robin, 2026-12-27: "cozy big village by a big lake.
// Connected over some small island in the lake, with bridges... some type of working facility going on". The
// works is a brewery, the water is Wade, GD's rule (test/water.test.js): he wades and swims, the outlaws stay dry.
import { describe, test, expect } from 'vitest';
import data from '../src/data/levels/amber-lake.js';
import { PLAYER as P } from '../src/data/player.js';
import { readLevel, PLANS } from '../src/sim/level.js';
import { findPath } from '../src/sim/nav.js';
import { createGame, stepGame } from '../src/sim/game.js';
import { makeBot, botInput } from '../src/sim/bot.js';
import { springOpen } from '../src/sim/doors.js';
import { keys, run } from './helpers.js';

const read = readLevel(data, PLANS);
const level = read.level;
const WATER = data.water.y;
const L_FLOOR = 4.3; // a floor in the yard
const FLOAT = WATER - P.swimDepth;
const YAW = { n: 0, w: Math.PI / 2, s: Math.PI, e: (3 * Math.PI) / 2 };
/** Where the way from a to b ends, and how far that is from b ([x, y, z] each). */
function wayEnd(nav, a, b) {
  const p = findPath(nav, a[0], a[1], a[2], b[0], b[1], b[2], 250000);
  if (!p || !p.length) return Infinity;
  const e = p[p.length - 1]; // [x, z, y]
  return Math.hypot(e[0] - b[0], e[1] - b[2]) + Math.abs(e[2] - b[1]);
}
/** A game with nobody in it but the wanted man, far off in his loft: nobody shoots, and the level is not won. */
function alone() {
  const g = createGame(level, { seed: 1, difficulty: 'normal' });
  const boss = g.enemies.find((e) => e.id === 'shrike');
  g.enemies.length = 0;
  g.enemies.push(boss);
  return g;
}
function place(g, x, y, z) {
  const p = g.player;
  p.x = p.px = x;
  p.y = p.py = y;
  p.z = p.pz = z;
  p.vx = p.vy = p.vz = 0;
}
/** The lake with every key turned and every lever thrown: the land and the houses are measured here, not the order of the keys. */
function unlocked() {
  const g = createGame(level, { seed: 1, difficulty: 'normal' });
  for (const d of g.doors) if (d.locked) springOpen(g, d.id, 'test', []);
  return g;
}
const hidden = (x, z) => data.secrets.some((s) => Math.abs(x - s.at[0]) <= s.size[0] / 2 + 0.6 && Math.abs(z - s.at[1]) <= s.size[1] / 2 + 0.6);

describe('the village by the lake', () => {
  test('the level reads whole, and nothing had to be moved out of the way', () => {
    expect(read.errors ?? []).toEqual([]);
    expect(read.ok).toBe(true);
    expect(level.tucked.out).toEqual([]);
    expect(level.water).toEqual({ y: WATER });
    expect(level.world.boxes.length).toBeLessThan(3000);
  });

  test('the way from the village to the brewery is over the three bridges: nobody has to swim', () => {
    const g = unlocked();
    const s = [level.spawn.x, level.spawn.y, level.spawn.z];
    const places = { 'the fair': [-33, 4, 18], "the coopers' island": [6, 4, 10], 'the brewery yard': [45, 4, 8], 'the hill': [60, 7, -30], 'the south shore': [0, 4, 60] };
    for (const [name, at] of Object.entries(places)) expect(wayEnd(g.nav, s, at), name).toBeLessThan(1);
    const boss = g.enemies.find((e) => e.id === 'shrike');
    expect(wayEnd(g.nav, s, [boss.x, boss.y, boss.z]), 'the wanted man').toBeLessThan(1);
  });

  test('every outlaw who walks and every thing that is not hidden can be walked to from the start', () => {
    const g = unlocked();
    const s = [level.spawn.x, level.spawn.y, level.spawn.z];
    const off = [];
    for (const e of g.enemies) if (!e.hold && wayEnd(g.nav, s, [e.x, e.y, e.z]) > 1) off.push(`outlaw ${e.id}`);
    for (const k of g.pickups) if (!hidden(k.x, k.z) && k.how !== 'box' && wayEnd(g.nav, s, [k.x, k.to ?? k.y, k.z]) > 1) off.push(`${k.kind} at (${k.x.toFixed(1)}, ${k.z.toFixed(1)})`);
    expect(off).toEqual([]);
    // And what is hidden is not on the way: up a ladder, behind the rack, over the water. (A gold star is never
    // hidden so: the church's stands under the bell loft, on the floor. test/stars.test.js walks to them all.)
    const put = g.pickups.filter((k) => k.kind !== 'star' && hidden(k.x, k.z));
    const far = put.filter((k) => wayEnd(g.nav, s, [k.x, k.y, k.z]) > 1);
    expect(far.length).toBe(put.length);
    expect(far.length).toBeGreaterThanOrEqual(6);
  });

  test('nobody is posted in the water, and no standing place of the outlaws is deeper than a boot', () => {
    for (const e of level.enemies) expect(e.y, e.id).toBeGreaterThan(WATER - 0.31);
    const nav = createGame(level, { seed: 1 }).nav;
    let low = Infinity;
    for (let i = 0; i < nav.n; i++) if (nav.y[i] < low) low = nav.y[i];
    expect(low).toBeGreaterThan(WATER - 0.31);
  });

  test('a swimmer walks out of the lake at every beach', () => {
    const beaches = data.land.ramps.filter((r) => r.y0 < WATER && r.y1 > WATER);
    expect(beaches.length).toBeGreaterThanOrEqual(8); // six beaches and the ford's two ends
    for (const b of beaches) {
      const [x0, z0, x1, z1] = b.rect;
      const g = alone();
      // A metre and a half out from the beach's low end, in the middle of its width.
      const at = b.dir === 'w' ? [x1 + 1.5, (z0 + z1) / 2] : b.dir === 'e' ? [x0 - 1.5, (z0 + z1) / 2] : b.dir === 'n' ? [(x0 + x1) / 2, z1 + 1.5] : [(x0 + x1) / 2, z0 - 1.5];
      place(g, at[0], Math.max(FLOAT, b.y0), at[1]);
      const p = g.player;
      // Up the beach until he stands on the land (and no farther: an island is not wide).
      for (let i = 0; i < 9 * 60 && !(p.wet === 0 && p.onGround && p.y > b.y1 - 0.06); i++) stepGame(g, keys({ fwd: 1, yaw: YAW[b.dir] }));
      expect(p.wet, `the beach at ${b.rect}: dry at its top`).toBe(0);
      expect(p.y, `the beach at ${b.rect}: on the land`).toBeGreaterThan(b.y1 - 0.06);
      expect(p.swim).toBe(false);
    }
  });

  test('a swimmer climbs out by the ladder of every jetty and of the pier', () => {
    const wet = level.world.ladders.filter((l) => l.y0 < WATER - 1 && l.y1 > WATER);
    expect(wet.map((l) => l.id).sort()).toEqual(['jetty1-ladder', 'jetty2-ladder', 'jetty3-ladder', 'pier-ladder']);
    for (const l of wet) {
      const g = alone();
      place(g, l.x - l.nx * 0.45, FLOAT, l.z - l.nz * 0.45);
      const yaw = Math.atan2(-l.nx, -l.nz);
      run(g, 0.1, keys({ yaw }));
      expect(g.player.wet, `${l.id}: he is in deep water at its foot`).toBeGreaterThan(1);
      run(g, 6, keys({ fwd: 1, yaw }));
      const p = g.player;
      expect(p.y, `${l.id}: up on the boards`).toBeGreaterThan(l.y1 - 0.05);
      expect(p.wet).toBe(0);
      expect((p.x - l.x) * l.nx + (p.z - l.z) * l.nz, `${l.id}: and onto them`).toBeGreaterThan(0.3);
    }
  });

  test('a swimmer who comes to a ladder from under the boards gets up by it too, and does not hang there', () => {
    const wet = level.world.ladders.filter((l) => l.y0 < WATER - 1 && l.y1 > WATER);
    for (const l of wet) {
      const g = alone();
      const p = g.player;
      place(g, l.x + l.nx * 1.4, FLOAT, l.z + l.nz * 1.4);
      // He swims at a place out in front of the ladder, then turns and swims at the ladder.
      const at = (x, z, there) => {
        for (let s = 0; s < 12 * 60 && !there(); s++) run(g, 1 / 60, keys({ fwd: 1, yaw: Math.atan2(-(x - p.x), -(z - p.z)) }));
        expect(there(), `${l.id}: he is at ${[p.x, p.y, p.z].map((v) => v.toFixed(1))}`).toBe(true);
      };
      const front = () => (p.x - l.x) * -l.nx + (p.z - l.z) * -l.nz;
      at(l.x - l.nx * 2, l.z - l.nz * 2, () => front() > 1.4 || p.y > l.y1 - 0.05);
      at(l.x + l.nx, l.z + l.nz, () => p.y > l.y1 - 0.05);
    }
  });

  test('the ford between the coopers and the brewery is waded, not swum', () => {
    const g = alone();
    place(g, 14.5, 4, 14.5);
    let deep = 0;
    let swam = false;
    run(g, 12, keys({ fwd: 1, yaw: YAW.e }), () => {
      if (g.player.wet > deep) deep = g.player.wet;
      if (g.player.swim) swam = true;
    });
    expect(g.player.x, 'he came over').toBeGreaterThan(33);
    expect(g.player.wet).toBe(0);
    expect(swam).toBe(false);
    expect(deep, 'over his knees and no deeper').toBeGreaterThan(0.5);
    expect(deep).toBeLessThan(P.swimDepth);
  });

  test('the hoist ladder goes from the yard up to the malt loft', () => {
    const l = level.world.ladders.find((q) => q.id === 'brewhouse-hoist');
    expect(l).toBeTruthy();
    const g = alone();
    place(g, l.x - l.nx * 0.4, l.y0, l.z - l.nz * 0.4);
    const yaw = Math.atan2(-l.nx, -l.nz);
    run(g, 9, keys({ fwd: 1, yaw }));
    expect(g.player.y).toBeGreaterThan(l.y1 - 0.05);
    expect(l.y1 - l.y0).toBeGreaterThan(9);
  });

  test("the bottle rack in the cold cellar is a hidden door, and the brewer's vault lies behind it", () => {
    const rack = level.doors.find((d) => d.id === 'brewhouse-rack');
    expect(rack).toBeTruthy();
    expect(rack.secret).toBe(true);
    expect(rack.look).toBe('rack');
    expect(rack.found).toBe(false);
    const vault = data.secrets.find((s) => s.id === 'vault');
    expect(vault.at[1], 'behind the cellar wall, to the north').toBeLessThan(rack.z0);
  });

  test('the outlaws stay out of the water while the bot fights its way through, and the bot gets out when it falls in', () => {
    const g = createGame(level, { seed: 2, difficulty: 'normal' });
    const bot = makeBot({ seed: 2 });
    const dt = 1 / 60;
    const wet = new Set();
    let swum = 0;
    let longest = 0;
    for (let i = 0; i < 240 * 60 && g.status === 'playing'; i++) {
      stepGame(g, botInput(g, bot, dt), dt);
      if (g.player.alive && g.player.health < 60) g.player.health = 100; // a bot that cannot fall: this is about the water
      if (g.player.wet > 0.4) swum += 1;
      else swum = 0;
      if (swum > longest) longest = swum;
      if (i % 30 === 0) for (const e of g.enemies) if (e.alive && e.y < WATER - 0.35) wet.add(e.id);
    }
    expect([...wet]).toEqual([]);
    expect(longest / 60, 'seconds in the water at one go').toBeLessThan(40);
  });

  // Robin, 2026-12-28: "Make the other levels longer. THis was a great change."
  test('one key or lever after another: what each opens, and that the next cannot be walked to before', () => {
    const g = createGame(level, { seed: 1, difficulty: 'normal' });
    const s = [level.spawn.x, level.spawn.y, level.spawn.z];
    const man = (id) => { const e = g.enemies.find((q) => q.id === id); return [e.x, e.y, e.z]; };
    const lever = g.pulls.find((q) => q.id === 'engine');
    const far = {
      fair: [-33, 4, 18],
      coopers: [6, 4, 10],
      yard: [45, 4, 8],
      vats: man('vats'),
      boss: man('shrike'),
    };
    const open = () => Object.keys(far).filter((k) => wayEnd(g.nav, s, far[k]) < 1);
    const turn = (key) => { for (const d of g.doors) if (d.locked === key) springOpen(g, d.id, 'test', []); };
    const carrier = (key) => g.enemies.find((e) => e.carries === key);
    expect(open()).toEqual([]);
    for (const [key, name] of [['key-brass', 'Gil Sadler'], ['key-iron', 'Amos Rudd']]) {
      expect(carrier(key).name).toBe(name);
      expect(wayEnd(g.nav, s, man(carrier(key).id)), name).toBeLessThan(1); // both keys are on this side of the water
    }
    turn('brass');
    expect(open()).toEqual(['fair']);
    turn('iron');
    expect(open()).toEqual(['fair', 'coopers', 'yard']);
    expect(carrier('key-silver').name).toBe('Dell Crane');
    expect(wayEnd(g.nav, s, man('brewer')), 'the foreman on the hill').toBeLessThan(1);
    expect(wayEnd(g.nav, s, [lever.x, L_FLOOR, lever.z - 0.7]), 'the engine').toBeLessThan(1.2);
    turn('silver');
    expect(open()).toEqual(['fair', 'coopers', 'yard', 'vats']);
    expect(lever.opens).toEqual(['loft-gate']);
    springOpen(g, 'loft-gate', 'engine', []);
    expect(open()).toEqual(['fair', 'coopers', 'yard', 'vats', 'boss']);
  });

  test('nobody jumps past the gate on the bridge, and the hoist leads to a bolted door until its bolt is drawn from the inside', () => {
    const g = alone();
    for (const [x, z] of [[-61.2, 21], [-61.2, 19.2], [-61.2, 22.8]]) {
      place(g, x, 4, z);
      for (let k = 0; k < 6; k++) { run(g, 0.4, keys({ fwd: 1, yaw: YAW.e, jump: true })); run(g, 0.3, keys({ fwd: 1, yaw: YAW.e })); }
      expect(g.player.x, `from z ${z}`).toBeLessThan(-59.5);
    }
    const gate = g.doors.find((d) => d.id === 'hoist-gate');
    const bolt = g.pulls.find((q) => q.id === 'hoist-bolt');
    const look = (x, z) => {
      place(g, x, gate.y0, z);
      const [dx, dy, dz] = [bolt.x - x, bolt.y - g.player.y - g.player.eye, bolt.z - z];
      run(g, 0.1, keys({ yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }));
      return g.prompt?.id;
    };
    expect(look(bolt.x, bolt.z - 1)).toBe('hoist-bolt');
    run(g, 0.2, keys({ yaw: g.player.yaw, pitch: g.player.pitch, use: true }));
    expect(gate.open).toBe(true);
  });

  test('Shrike and the men in rooms keep to them: nobody comes down to the yard for a shot there', () => {
    const g = createGame(level, { seed: 1, difficulty: 'normal' });
    const inside = ['vats', 'cellar', 'coppers', 'mash', 'loft', 'shrike'].map((id) => g.enemies.find((e) => e.id === id));
    const from = inside.map((e) => e.y);
    place(g, 66, 4, 4);
    for (let i = 0; i < 40 * 60; i++) {
      g.player.health = 100;
      stepGame(g, keys({ yaw: YAW.n, firePressed: i % 90 === 0, fire: i % 90 === 0 }), 1 / 60);
    }
    inside.forEach((e, k) => expect(Math.abs(e.y - from[k]), e.id).toBeLessThan(1.5));
  });
});
