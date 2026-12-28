import { describe, expect, it } from 'vitest';
import { makeWay, stepWay, targets } from '../src/sim/way.js';
import { stepGame } from '../src/sim/game.js';
import { LEVELS } from '../src/data/levels/index.js';
import { readLevel } from '../src/sim/level.js';
import { yard, game, run, keys } from './helpers.js';

// The gold mark that shows the way (Robin, 2026-12-28: "It was confusing and hard to know where to go").
describe('the way mark', () => {
  const wall = { boxes: [{ at: [0, 10], size: [50, 4, 0.4], mat: 'planks' }], stairs: [] };

  it('leads round a wall, to a place he can see, and the metres go down as he follows it', () => {
    const g = game(yard({ ...wall, parts: [{ said: 'Go behind the wall', done: { at: [-3, 0, 3, 4] } }] }));
    const way = makeWay();
    let spot = null;
    for (let i = 0; i < 30; i++) spot = stepWay(g, way, 1 / 60);
    expect(spot.left).toBeGreaterThan(50); // 30 m as the crow flies would be under 27
    expect(spot.z).toBeGreaterThan(9); // the wall's end, not through it
    expect(Math.abs(spot.x)).toBeGreaterThan(8);
    const from = spot.left;
    // He walks at the mark and nothing else, and comes there.
    let s = 0;
    while (g.part === 0 && s < 40) {
      spot = stepWay(g, way, 1 / 60) ?? spot;
      const yaw = Math.atan2(-(spot.x - g.player.x), -(spot.z - g.player.z));
      stepGame(g, keys({ fwd: 1, yaw }));
      s += 1 / 60;
    }
    console.log(`the way mark: ${from.toFixed(0)} m round a wall, there in ${s.toFixed(1)} s by walking at it`);
    expect(g.part).toBe(1);
    expect(s).toBeLessThan(from / 4);
  });

  it('knows who has the key, then where the key lies, then the door', () => {
    const g = game(yard({ ...wall, gates: [{ id: 'g1', at: [0, 20], width: 3, height: 3, along: 'x', locked: 'brass' }], enemies: [{ id: 'far', type: 'gunman', at: [-35, -35], face: 0, carries: 'key-brass' }], parts: [{ said: 'Open the gate', done: { open: 'g1' } }] }));
    expect(targets(g)[0].id).toBe('far');
    g.keys.brass = true;
    expect(targets(g)[0].id).toBe('g1');
  });

  it('has somewhere to send him in every part of every level', () => {
    for (const data of LEVELS) {
      const { level } = readLevel(data);
      const g = game(level);
      for (let k = 0; k <= level.parts.length; k++) {
        g.part = k;
        expect(targets(g), `${level.id}, part ${k + 1}`).not.toBe(null);
      }
    }
  });

  it('is none at home and none once the wanted man is down: the stars have their riddles', () => {
    const g = game(yard({ goal: { type: 'boss', enemy: 'far' } }));
    expect(targets(g)[0].id).toBe('far');
    g.enemies[0].alive = false;
    expect(targets(g)).toBe(null);
  });
});
