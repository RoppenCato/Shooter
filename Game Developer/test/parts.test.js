import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { stepGame, STEP } from '../src/sim/game.js';
import { partNow, keepPlace, fromPlace, GET_UP } from '../src/sim/parts.js';
import { LEVELS } from '../src/data/levels/index.js';
import { YARD, game, keys, run, walkTo, yard } from './helpers.js';

// Robin, 2026-12-28: "It felt like the levels were too small. It only takes like 5 min to clear a level". A long level is a
// row of parts, and he who falls gets up where the last part ended (src/sim/parts.js).

const PARTS = [
  { said: 'Get the brass key', done: { key: 'brass' } },
  { said: 'Open the gate', done: { open: 'gate' } },
  { said: 'Go up to the corner', done: { at: [20, 20, 30, 30] } },
  { said: 'Bring down the guard', done: { down: 'guard' } },
];
const long = () => yard({
  goal: { type: 'boss', enemy: 'far' },
  parts: PARTS,
  gates: [{ id: 'gate', at: [0, 20], width: 3, along: 'x', locked: 'brass' }],
  pickups: [{ kind: 'key-brass', at: [6, 30] }],
  enemies: [{ id: 'far', type: 'boss', name: 'Far', at: [-35, -35] }, { id: 'guard', type: 'gunman', at: [35, -35] }],
});
const parts = (events) => events.filter((e) => e.type === 'part').map((e) => e.n);

describe('a level in parts', () => {
  it('one part after the other, each with its line; and a gate that a key opens', () => {
    const g = game(long());
    expect(partNow(g)).toBe('Get the brass key');
    const ev = [];
    const walk = (x, z) => { const n = g.part; walkTo(g, x, z); if (g.part !== n) ev.push(g.part); };
    walk(6, 30);
    expect(partNow(g)).toBe('Open the gate');
    walk(0, 21);
    const gate = g.doors.find((d) => d.id === 'gate');
    expect(gate.kind).toBe('gate');
    expect(gate.locked).toBe('brass');
    run(g, 0.1, keys({ yaw: 0, use: false }));
    run(g, 0.2, (i) => keys({ yaw: 0, use: i === 1 }));
    expect(gate.locked).toBeFalsy();
    expect(partNow(g)).toBe('Go up to the corner');
    walk(25, 25);
    expect(partNow(g)).toBe('Bring down the guard');
    g.enemies.find((e) => e.id === 'guard').alive = false;
    expect(parts(run(g, 0.1, keys()))).toEqual([4]);
    expect(partNow(g)).toBe(null);
  });
  it('a part that is done before its turn is passed over', () => {
    const g = game(long());
    g.enemies.find((e) => e.id === 'guard').alive = false;
    g.doors.find((d) => d.id === 'gate').locked = null;
    g.keys.brass = true;
    expect(parts(run(g, 0.05, keys()))).toEqual([1, 2]);
  });
  it('the place is kept when a part has ended and nobody shoots at him, not before', () => {
    const g = game(long());
    const e = g.enemies.find((q) => q.id === 'guard');
    g.keys.brass = true;
    Object.assign(e, { state: 'combat', hasLos: true });
    const hot = run(g, 3, keys(), () => Object.assign(e, { state: 'combat', hasLos: true, aimT: 9, x: 35, z: -35 }));
    expect(parts(hot)).toEqual([1]);
    expect(hot.some((q) => q.type === 'rest')).toBe(false);
    e.alive = false;
    const calm = run(g, 3, keys());
    expect(calm.filter((q) => q.type === 'rest').length).toBe(1);
  });
  it('from a kept place the game goes on just as it would have, and any number of times', () => {
    const level = long();
    const g = game(level, { seed: 3 });
    walkTo(g, 6, 30);
    run(g, 2, keys());
    const kept = keepPlace(g);
    const play = (q) => {
      for (let i = 0; i < 4 / STEP; i++) stepGame(q, keys({ fwd: 1, yaw: i * 0.01, fire: i % 40 === 0, firePressed: i % 40 === 0 }));
      return [q.player.x, q.player.z, q.player.health, q.t, q.weapons.mag.revolver, q.stats.shots, ...q.enemies.map((e) => e.x + e.z)];
    };
    const a = fromPlace(level, kept);
    const first = play(a);
    const b = fromPlace(level, kept);
    expect(play(b)).toEqual(first);
    expect(a.keys.brass).toBe(true);
    expect(a.stats.falls).toBe(1);
    // The original goes the same way, but for the fall he is told of.
    expect(play(g)).toEqual(first);
  });
  it('he gets up with something in hand', () => {
    const level = long();
    const g = game(level);
    g.player.health = 5;
    g.weapons.reserve.rounds = 0;
    const back = fromPlace(level, keepPlace(g));
    expect(back.player.health).toBe(GET_UP.health);
    expect(back.weapons.reserve.rounds).toBe(GET_UP.rounds);
    expect(g.player.health).toBe(5);
  });
  it('the door says in plain words what is wrong with a part or a gate', () => {
    const bad = {
      'nothing done': { parts: [{ said: 'Do it' }] },
      'a man nobody knows': { parts: [{ said: 'Get him', done: { down: 'ghost' } }] },
      'a door that is not locked': { parts: [{ said: 'Open it', done: { open: 'barn' } }] },
      'a gate with no place': { gates: [{ id: 'gate', width: 3 }] },
      'a gate with no key': { gates: [{ id: 'gate', at: [0, 20], width: 3, along: 'x', locked: 'brass' }] },
    };
    for (const [name, extra] of Object.entries(bad)) {
      const r = readLevel({ ...YARD, ...extra });
      console.log(`parts, ${name}: ${r.errors[0]}`);
      expect(r.ok, name).toBe(false);
    }
  });
  it('one turn of a key opens all the doors of a house, and only those', () => {
    const data = LEVELS.find((l) => l.parts?.length && l.houses.some((h) => h.locks));
    const { level } = readLevel(data);
    const house = data.houses.find((h) => h.locks);
    const g = game(level);
    for (const e of g.enemies) Object.assign(e, { alive: false, state: 'dead' });
    const kind = Object.values(house.locks)[0];
    const its = g.doors.filter((d) => d.locked === kind);
    expect(its.length).toBe(Object.keys(house.locks).length);
    const others = g.doors.filter((d) => d.locked && d.locked !== kind).length;
    g.keys[kind] = true;
    const d = its.find((q) => q.id === `${house.id}-door4`);
    Object.assign(g.player, { x: d.cx, y: d.y0, z: d.z1 + 0.9 });
    run(g, 0.2, (i) => keys({ use: i === 3 }));
    expect(its.every((q) => !q.locked)).toBe(true);
    expect(g.doors.filter((q) => q.locked).length).toBe(others);
  });
});
