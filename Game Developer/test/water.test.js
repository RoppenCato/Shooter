import { describe, expect, it } from 'vitest';
import { PLAYER as P } from '../src/data/player.js';
import { readLevel } from '../src/sim/level.js';
import { findPath } from '../src/sim/nav.js';
import { game, run, keys, fmt } from './helpers.js';

// Water (Robin, 2026-12-27: "cozy big village by a big lake"). The rule is Wade, GD's ("mine"): he wades where it
// is shallow and swims where it is deep, slowly and with no gun in his hand; the outlaws do not go in; a ball that
// goes down into the water ends at its surface. A test pond that no level can change: a shore on each side a
// metre over the water, a beach down from each, a shallow bank off the west one, three metres of water between.
const POND = {
  id: 'test-pond',
  name: 'Test pond',
  bounds: [-30, -20, 30, 20],
  spawn: { at: [-20, 0], yaw: 270 },
  goal: { type: 'all' },
  water: { y: 3 },
  land: {
    flats: [
      { rect: [-30, -20, -10, 20], y: 4 }, // the west shore
      { rect: [-6, -20, 0, 20], y: 2.4 }, // the shallow bank: 0.6 m of water over it
      { rect: [10, -20, 30, 20], y: 4 }, // the east shore
    ],
    ramps: [
      { rect: [-10, -5, -6, 5], dir: 'w', y0: 2.4, y1: 4 }, // the west beach
      { rect: [4, -5, 10, 5], dir: 'e', y0: 0.5, y1: 4 }, // the east beach, from deep under the water
    ],
  },
  enemies: [{ id: 'far', type: 'gunman', at: [25, 15], face: 0 }],
};
const pond = () => {
  const r = readLevel(POND);
  if (!r.ok) throw new Error(r.errors.join('\n'));
  return r.level;
};
const EAST = (270 * Math.PI) / 180;
const place = (g, x, z, y) => {
  const p = g.player;
  p.x = p.px = x;
  p.z = p.pz = z;
  p.y = p.py = y;
  p.vx = p.vy = p.vz = 0;
};

describe('water', () => {
  const level = pond();

  it('the level carries its water, and the far shore is no walk away', () => {
    expect(level.water).toEqual({ y: 3 });
    expect(level.enemies[0].hold, 'the man over the water holds his shore').toBe(true);
  });

  it('he wades where it is shallow: slower, on his feet, his gun in his hand', () => {
    const g = game(level);
    place(g, -5, 10, 2.4);
    const ev = run(g, 1.5, keys({ fwd: 1, yaw: 0 })); // north along the bank
    const z0 = g.player.z;
    const more = run(g, 1, keys({ fwd: 1, yaw: 0 }));
    const speed = z0 - g.player.z;
    const want = P.runSpeed * (1 - (P.wadeSlow * 0.6) / P.swimDepth);
    console.log(`water: wading 0.6 m deep at ${fmt(speed)} m/s (a run is ${fmt(P.runSpeed)}), a swim at ${fmt(P.swimSpeed)} m/s`);
    expect(speed).toBeCloseTo(want, 1);
    expect(g.player.swim).toBe(false);
    expect(g.player.wet).toBeCloseTo(0.6, 2);
    expect([...ev, ...more].filter((e) => e.type === 'footstep').every((e) => e.mat === 'water')).toBe(true);
    const shots = run(g, 0.3, keys({ fire: true, firePressed: true, yaw: 0 })).filter((e) => e.type === 'shot');
    expect(shots.length).toBeGreaterThan(0);
  });

  it('he swims where it is deep: the water carries him, slowly, and he cannot fire', () => {
    const g = game(level);
    place(g, -5, 12, 2.4); // north of the beaches: nothing but water to the east
    run(g, 3, keys({ fwd: 1, yaw: EAST })); // off the bank into three metres of water
    const p = g.player;
    expect(p.swim).toBe(true);
    expect(p.y).toBeCloseTo(3 - P.swimDepth, 1);
    expect(p.y + p.eye, 'his eyes are out of the water, a hand over it').toBeGreaterThan(3.1);
    expect(p.y + p.h, 'and he lies low: under a jetty, a bridge').toBeLessThan(3.25);
    const x0 = p.x;
    const ev = run(g, 1, keys({ fwd: 1, yaw: EAST }));
    expect(p.x - x0).toBeCloseTo(P.swimSpeed, 1);
    expect(ev.some((e) => e.type === 'stroke')).toBe(true);
    const mag = { ...g.weapons.mag };
    const fired = run(g, 0.5, keys({ fire: true, firePressed: true, yaw: EAST }));
    expect(fired.some((e) => e.type === 'shot')).toBe(false);
    expect(g.weapons.mag).toEqual(mag);
    // Still water holds him where he is: he neither sinks nor climbs.
    run(g, 2, keys({ yaw: EAST }));
    expect(p.y).toBeCloseTo(3 - P.swimDepth, 1);
  });

  it('he comes out where the ground rises to him, and has his gun again', () => {
    const g = game(level);
    place(g, 2, 0, 3 - P.swimDepth);
    run(g, 6, keys({ fwd: 1, yaw: EAST })); // up the east beach
    const p = g.player;
    expect(p.y).toBeCloseTo(4, 1);
    expect(p.x).toBeGreaterThan(10);
    expect(p.swim).toBe(false);
    expect(p.wet).toBe(0);
    expect(run(g, 0.3, keys({ fire: true, firePressed: true, yaw: EAST })).some((e) => e.type === 'shot')).toBe(true);
  });

  it('a jump off the shore into deep water: a splash, no hurt, and up he comes', () => {
    const g = game(level);
    place(g, -10.6, 12, 4);
    const ev = run(g, 2.5, (i) => keys({ fwd: i < 40 ? 1 : 0, yaw: EAST, jump: i === 6 }));
    const p = g.player;
    expect(ev.some((e) => e.type === 'splash')).toBe(true);
    expect(p.health).toBe(P.health);
    expect(p.swim).toBe(true);
    expect(p.y).toBeCloseTo(3 - P.swimDepth, 1);
  });

  it('no crouching with the water over the knee', () => {
    const g = game(level);
    place(g, -5, 10, 2.4);
    run(g, 0.5, keys({ crouch: true }));
    expect(g.player.crouching).toBe(false);
    expect(g.player.y + g.player.eye).toBeGreaterThan(3.5);
  });

  it('the outlaws do not go into the water: no standing place under it, no way across', () => {
    const g = game(level);
    for (let k = 0; k < g.nav.y.length; k++) expect(g.nav.y[k]).toBeGreaterThan(2.69);
    const p = findPath(g.nav, -20, 4, 0, 20, 4, 0, 200000);
    const end = p?.[p.length - 1];
    expect(!end || end[0] < 0, 'a way from shore to shore').toBe(true);
  });

  it('a ball that goes down into the water ends at its surface', () => {
    const g = game(level);
    place(g, -11, 12, 4);
    const ev = run(g, 0.3, keys({ fire: true, firePressed: true, yaw: EAST, pitch: -0.5 }));
    const shot = ev.find((e) => e.type === 'shot');
    expect(shot.hits[0].mat).toBe('water');
    expect(shot.hits[0].point[1]).toBeCloseTo(3, 3);
  });
});
