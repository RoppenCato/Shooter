// His ranch, where he is between the levels (Robin, 2026-12-27): it can be read, it is no level, E at the board and at the
// rack opens their pages, and it never ends.

import { describe, it, expect } from 'vitest';
import RANCH from '../src/data/ranch.js';
import { LEVELS } from '../src/data/levels/index.js';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame, STEP } from '../src/sim/game.js';

const idle = { fwd: 0, strafe: 0, yaw: 0, pitch: 0, jump: false, crouch: false, sneak: false, fire: false, firePressed: false, alt: false, altPressed: false, reload: false, use: false, weapon: null, cycle: 0 };

describe('his ranch', () => {
  const r = readLevel(RANCH);
  it('can be read, and is in no list of levels', () => {
    expect(r.errors ?? []).toEqual([]);
    expect(r.ok).toBe(true);
    expect(LEVELS.some((l) => l.id === RANCH.id)).toBe(false);
    expect(r.level.enemies).toEqual([]);
    expect(r.level.places.map((p) => p.opens).sort()).toEqual(['belt', 'levels']);
  });
  it('the board and the rack can be walked to, and E opens them', () => {
    // The places a man stands before each: north of the board, east of the rack.
    for (const [id, x, z, yaw, page] of [['board', 4.1, 10.4, Math.PI, 'levels'], ['rack', -8.2, -13.1, Math.PI / 2, 'belt']]) {
      const g = createGame(r.level, { seed: 1 });
      Object.assign(g.player, { x, z, px: x, pz: z, y: id === 'rack' ? 0.3 : 0 });
      for (let i = 0; i < 20; i++) stepGame(g, { ...idle, yaw }, STEP);
      expect(g.prompt?.kind).toBe('place');
      const events = stepGame(g, { ...idle, yaw, use: true }, STEP);
      console.log(`${id}: "${g.level.places.find((p) => p.id === id).text}" opens ${page}`);
      expect(events.find((e) => e.type === 'opens')).toMatchObject({ id, page });
    }
  });
  it('never ends by itself, whatever he does there', () => {
    const g = createGame(r.level, { seed: 1 });
    let said = 0;
    for (let i = 0; i < 60 * 60; i++) said += stepGame(g, { ...idle, yaw: Math.PI, fwd: i < 600 ? 1 : 0, firePressed: i % 40 === 0, fire: i % 40 === 0, reload: i % 400 === 0 }, STEP).filter((e) => e.type === 'cleared' || e.type === 'died').length;
    expect(said).toBe(0);
    expect(g.status).toBe('playing');
  });
});
