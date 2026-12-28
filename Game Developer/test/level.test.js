import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { LEVELS } from '../src/data/levels/index.js';
import { YARD } from './helpers.js';

describe('every level comes through the door', () => {
  it('has levels, each with its own id', () => {
    const ids = LEVELS.map((l) => l.id);
    console.log(`levels: ${ids.join(', ')}`);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThan(0);
  });

  it('gives no two men in the game the same name', () => {
    // (Two sextons were called Amos Rudd, one in the village by the lake and one in the graveyard.)
    const names = LEVELS.flatMap((l) => l.enemies.map((e) => e.name).filter(Boolean));
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  for (const data of LEVELS) {
    it(`${data.id} is whole and playable`, () => {
      const r = readLevel(data);
      if (!r.ok) console.log(`${data.id} is refused:\n  ${r.errors.join('\n  ')}`);
      expect(r.errors).toEqual([]);
      const l = r.level;
      const solid = l.world.boxes.length;
      const open = l.nav.blocked.reduce((n, v, i) => n + (v || l.nav.y[i] > 0.45 ? 0 : 1), 0);
      console.log(
        `${l.id} "${l.name}": ${solid} boxes, ${l.view.buildings.length} buildings, ${l.doors.length} doors (${l.doors.filter((d) => d.locked).length} locked), ${l.enemies.length} outlaws, ${l.pickups.length} pickups, ${l.secrets.length} hidden places, ` +
          `${Math.round(open * 0.25)} m² of open ground, sky "${l.sky}", par ${l.par} s`,
      );
      expect(solid).toBeLessThan(6000); // the budget (2500 until the houses with rooms, 2026-12-24): more and the level is cut in two
      expect(l.enemies.length).toBeGreaterThan(0);
    });
  }
});

describe('the door says what is wrong in plain words', () => {
  const bad = (change) => readLevel({ ...YARD, ...change });

  it('a made-up level that is right passes', () => {
    expect(readLevel(YARD).errors).toEqual([]);
  });
  it('refuses a level without bounds, an outlaw in a wall, a lock without a key, a goal nobody is', () => {
    const cases = {
      'no bounds': bad({ bounds: null }),
      'outlaw in the wall': bad({ enemies: [{ id: 'a', type: 'gunman', at: [0, 10] }] }),
      'unknown outlaw': bad({ enemies: [{ id: 'a', type: 'dragon', at: [0, 0] }] }),
      'unknown thing': bad({ props: [{ kind: 'spaceship', at: [0, 0] }] }),
      'lock without a key': bad({ buildings: [{ id: 'hut', at: [0, -20], size: [6, 6], doors: [{ side: 's', locked: 'iron' }] }] }),
      'goal nobody is': bad({ goal: { type: 'boss', enemy: 'nobody' } }),
      'start outside': bad({ spawn: { at: [500, 0] } }),
      'outlaw walled in': bad({ buildings: [{ id: 'box', at: [0, -20], size: [6, 6] }], enemies: [{ id: 'a', type: 'gunman', at: [0, -20] }] }),
      'pickup outside': bad({ pickups: [{ kind: 'tonic', at: [0, 300] }] }),
    };
    for (const [name, r] of Object.entries(cases)) {
      console.log(`door, ${name}: ${r.errors[0]}`);
      expect(r.ok, name).toBe(false);
      expect(r.level, name).toBe(null);
      expect(r.errors[0].length, name).toBeGreaterThan(20);
    }
  });
  it('fills in what is left out', () => {
    const l = readLevel({ id: 'bare', bounds: [-10, -10, 10, 10], spawn: { at: [0, 5] }, enemies: [{ type: 'gunman', at: [0, -5] }] }).level;
    console.log(`door: a bare level gets sky "${l.sky}", goal "${l.goal.type}", par ${l.par} s, the outlaw id "${l.enemies[0].id}", the brief "${l.brief}"`);
    expect(l.sky).toBe('golden');
    expect(l.goal.type).toBe('all');
  });
});

describe('the game does not know a level by name', () => {
  it('no file outside src/data/levels names a level', () => {
    const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? (n === 'levels' ? [] : walk(join(dir, n))) : [join(dir, n)]));
    const files = walk(join(import.meta.dirname, '..', 'src')).filter((f) => f.endsWith('.js'));
    const names = LEVELS.flatMap((l) => [l.id, l.name]);
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      for (const n of names) expect(text.includes(n), `${f} names the level "${n}"`).toBe(false);
    }
    expect(files.length).toBeGreaterThan(10);
  });
});
