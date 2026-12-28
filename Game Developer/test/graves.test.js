// The graveyard at night (Robin, 2026-12-28: "Very dark and creepy"; "Good crypts and big dungeon"): his lantern, the men
// who lie among the dead and get up, the frights, and the undertaker who goes from coffin to coffin.
import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame, STEP } from '../src/sim/game.js';
import { findPath } from '../src/sim/nav.js';
import { springOpen } from '../src/sim/doors.js';
import { FIRE } from '../src/data/weapons.js';
import { LEVELS } from '../src/data/levels/index.js';
import { FIGHTS } from '../src/data/bosses.js';
import { APART, LANTERN, LIE } from '../src/data/night.js';
import { fmt, game, keys, run, walkTo, yard } from './helpers.js';

const open = { boxes: [], stairs: [] };
const man = (o) => ({ id: 'm', type: 'gunman', at: [0, 0], face: 180, ...o });

describe('the lantern', () => {
  const at = (more) => game(yard({ ...open, lantern: true, enemies: [man({ at: [-35, -35] })], ...more }));
  it('burns from the start, F shuts it and lights it, and they see him from farther with it lit', () => {
    const g = at();
    const base = g.sight0;
    run(g, 0.1, keys());
    expect(g.player.lantern).toBe(true);
    expect(g.sightScale).toBeCloseTo(base * LANTERN.seen, 5);
    const ev = stepGame(g, keys({ lantern: true }));
    expect(ev.find((e) => e.type === 'lantern')?.on).toBe(false);
    run(g, 0.1, keys());
    expect(g.sightScale).toBeCloseTo(base, 5);
  });
  it('does nothing in a level that has none', () => {
    const g = at({ lantern: false });
    stepGame(g, keys({ lantern: true }));
    expect(g.player.lantern).toBe(false);
  });
});

describe('a man who lies among the dead', () => {
  const at = (more = {}, level = {}) => game(yard({ ...open, enemies: [man({ lies: 5, ...more })], ...level }));
  it('does not move, hear or call until somebody is near; then he gets up and fights', () => {
    const g = at();
    const e = g.enemies[0];
    run(g, 6, keys({ sprint: true }));
    expect(e.lies).toBe(5);
    expect(e.down).toBeGreaterThan(LIE.up);
    expect([e.x, e.z]).toEqual([0, 0]);
    walkTo(g, 0, 7);
    expect(e.lies).toBe(5);
    const ev = run(g, 0.6, keys({ fwd: 1 }));
    expect(ev.filter((v) => v.type === 'rises').length).toBe(1);
    const up = run(g, LIE.up + 0.1, keys());
    expect(up.some((v) => v.type === 'enemyShot')).toBe(false);
    expect(e.down).toBeLessThanOrEqual(0);
    expect(e.state).toBe('combat');
    const shot = run(g, 5, keys());
    expect(shot.some((v) => v.type === 'enemyShot')).toBe(true);
  });
  it('gets up when he is struck, and when what he waits for has come', () => {
    const g = at({ lies: 2 });
    g.enemies[0].health -= 1;
    expect(stepGame(g, keys()).some((v) => v.type === 'rises')).toBe(true);
    const h = at({ lies: 1, wakes: 'k' }, { frights: [{ id: 'k', what: 'knock', at: [0, 1, 0], when: { at: [-3, 20, 3, 28] } }] });
    run(h, 0.5, keys());
    expect(h.enemies[0].lies).toBe(1);
    walkTo(h, 0, 25);
    expect(h.enemies[0].lies).toBe(null);
  });
  it('a level whose man waits for something it does not have is refused', () => {
    expect(readLevel({ id: 'x', bounds: [-20, -20, 20, 20], spawn: { at: [0, 10] }, goal: { type: 'all' }, enemies: [man({ lies: 3, wakes: 'nobody' })] }).errors.join()).toMatch(/wakes with "nobody"/);
  });
});

describe('the frights', () => {
  const far = [man({ at: [-35, -35], hold: true })];
  it('come once each, and not on the heels of one another', () => {
    const g = game(yard({ ...open, enemies: far, frights: [{ id: 'a', what: 'crows', at: [0, 3, 20], when: { at: [-5, 20, 5, 31] } }, { id: 'b', what: 'knock', at: [3, 1, 20], when: { fright: 'a' }, wait: 1 }] }));
    const seen = [];
    for (let i = 0; i < 60 * 20; i++) for (const v of stepGame(g, keys())) if (v.type === 'fright') seen.push([v.id, g.t]);
    console.log('frights:', seen.map(([id, t]) => `${id} at ${fmt(t, 1)} s`).join(', '));
    expect(seen.map((s) => s[0])).toEqual(['a', 'b']);
    expect(seen[1][1] - seen[0][1]).toBeGreaterThan(APART - 0.1);
  });
  it('a gate falls shut behind him, never on him, and stays shut', () => {
    const g = game(yard({ ...open, enemies: far, gates: [{ id: 'yard-gate', at: [0, 20], width: 4, height: 3, along: 'x', open: true, stays: true, hint: 'It will not move' }], frights: [{ id: 's', what: 'slam', shuts: 'yard-gate', at: [0, 1.5, 20], when: { at: [-4, 5, 4, 20.4] } }] }));
    const d = g.doors.find((o) => o.id === 'yard-gate');
    walkTo(g, 0, 20.2, 6);
    expect(d.open).toBe(true);
    walkTo(g, 0, 15);
    expect(d.open).toBe(false);
    expect(d.solid).toBe(true);
    walkTo(g, 0, 26, 4);
    expect(g.player.z).toBeLessThan(20);
  });
  it('a breath behind him puts his lantern out for a moment', () => {
    const g = game(yard({ ...open, lantern: true, enemies: far, frights: [{ what: 'breath', when: { at: [-5, 25, 5, 35] } }] }));
    run(g, 0.2, keys());
    expect(g.player.gutter).toBeGreaterThan(2);
    expect(g.sightScale).toBeCloseTo(g.sight0, 5);
    run(g, LANTERN.gutter, keys());
    expect(g.player.gutter).toBe(0);
    expect(g.player.lantern).toBe(true);
  });
});

describe('the undertaker among his coffins', () => {
  const F = FIGHTS.coffins;
  const POSTS = [[-9, -9, 135], [-9, 0, 90], [-9, 9, 45], [9, -9, 225], [9, 0, 270], [9, 9, 315]].map(([x, z, face]) => ({ at: [x, z], face }));
  const start = () => {
    const g = game(yard({ ...open, spawn: { at: [0, 8], yaw: 0 }, goal: { type: 'boss', enemy: 'm' }, enemies: [{ id: 'm', type: 'boss', at: [0, -8], face: 180, name: 'Pell', fight: { kind: 'coffins', posts: POSTS } }] }), { seed: 4 });
    g.player.health = 1e6;
    g.enemies[0].state = 'combat';
    return [g, g.enemies[0]];
  };
  it('goes into one and comes out of another, with a warning before', () => {
    const [g, e] = start();
    const out = [];
    let creak = null;
    let gone = 0;
    let shots = 0;
    for (let i = 0; i < 60 * 60; i++) {
      const was = e.hid;
      const from = e.fight.at;
      for (const v of stepGame(g, keys({ yaw: g.t }))) {
        if (v.type === 'boss' && v.what === 'creak') creak = { t: g.t, x: v.x, z: v.z };
        if (v.type === 'enemyShot') {
          shots += 1;
          expect(e.hid).toBe(false);
        }
      }
      if (e.hid) gone += STEP;
      if (was && !e.hid) out.push({ warned: g.t - creak.t, right: Math.hypot(e.x - creak.x, e.z - creak.z), other: e.fight.at !== from });
    }
    console.log(`the undertaker: ${out.length} times out of a coffin in a minute, ${shots} shots, ${fmt(gone, 0)} s nowhere`);
    expect(out.length).toBeGreaterThan(4);
    expect(shots).toBeGreaterThan(5);
    for (const o of out) {
      expect(o.warned).toBeGreaterThan(F.creak - 0.05);
      expect(o.right).toBeLessThan(0.6);
      expect(o.other).toBe(true);
    }
  });
  it('is not struck while he is nowhere, and struck harder as he steps out', () => {
    const [g, e] = start();
    for (let i = 0; i < 60 * 30 && !e.hid; i++) stepGame(g, keys());
    expect(e.hid).toBe(true);
    // A ball straight through where he went in.
    const h = e.health;
    Object.assign(g.player, { x: e.x * 0.5, z: e.z * 0.5 });
    const yaw = Math.atan2(-(e.x - g.player.x), -(e.z - g.player.z));
    run(g, 0.1, keys({ yaw }));
    run(g, 0.4, keys({ yaw, fire: true, firePressed: true }));
    expect(e.health).toBe(h);
    for (let i = 0; i < 60 * 10 && e.act !== 'step'; i++) stepGame(g, keys());
    expect(e.act).toBe('step');
  });
  it('puts out the lights at half his health, his guest’s lantern too', () => {
    const [g, e] = start();
    run(g, 1, keys());
    e.health = e.max * 0.51;
    const ev = [];
    g.player.lantern = true;
    Object.assign(g.player, { x: e.x, z: e.z + 5 });
    for (let i = 0; i < 60 * 6 && !ev.some((v) => v.type === 'lampsOut'); i++) {
      const yaw = Math.atan2(-(e.x - g.player.x), -(e.z - g.player.z));
      ev.push(...stepGame(g, keys({ yaw, pitch: -0.05, fire: true, firePressed: i % 30 === 0 })));
    }
    expect(ev.some((v) => v.type === 'lampsOut')).toBe(true);
    expect(g.player.gutter).toBeGreaterThan(0);
  });
});

describe('the lid of the founders’ tomb', () => {
  const data = LEVELS.find((l) => l.lantern);
  it('is the only way down: nobody comes under it till it is pushed off, and then they do', () => {
    const { level } = readLevel(data);
    const g = createGame(level, { seed: 1 });
    const lid = g.doors.find((d) => d.deep);
    for (const d of g.doors) if (d.locked && d !== lid && d.locked !== 'bar') springOpen(g, d.id, 'test', []);
    const s = level.spawn;
    const down = () => {
      const under = g.enemies.filter((e) => e.y < lid.y0 - 3);
      expect(under.length).toBeGreaterThan(3);
      return under.filter((e) => {
        const end = findPath(g.nav, s.x, s.y, s.z, e.x, e.y, e.z, 400000)?.at(-1);
        return !!end && Math.hypot(end[0] - e.x, end[1] - e.z) < 1.2 && Math.abs(end[2] - e.y) < 1;
      }).length / under.length;
    };
    expect(down()).toBe(0);
    springOpen(g, lid.id, 'test', []);
    expect(down()).toBeGreaterThan(0.9);
  }, 60000);
});

describe('lamp oil', () => {
  const at = (more = {}) => {
    const g = game(yard({ ...open, enemies: [man({ at: [0, -8] }), man({ id: 'far', at: [-35, -35] })], spawn: { at: [0, 0], yaw: 0 }, ...more }), { carry: ['knife', 'oil', 'revolver'] });
    run(g, 0.6, keys());
    expect(g.weapons.current).toBe('oil');
    return g;
  };
  const throwOne = (g, pitch) => {
    run(g, 0.05, keys({ fire: true, firePressed: true, pitch }));
    run(g, 0.3, keys({ fire: true, pitch }));
    return run(g, 1.6, keys({ pitch }));
  };
  it('breaks where it lands and burns there, and a man who stands in it goes down', () => {
    const g = at();
    const n = g.weapons.mag.oil;
    const ev = throwOne(g, -0.08);
    expect(g.weapons.mag.oil).toBe(n - 1);
    expect(ev.filter((e) => e.type === 'spill').length).toBe(1);
    expect(g.enemies[0].health).toBeLessThan(g.enemies[0].max);
    const more = run(g, FIRE.time, keys());
    expect(more.some((e) => e.type === 'burntOut')).toBe(true);
    expect(g.fires.length).toBe(0);
  });
  it('burns the one who stands in it', () => {
    const g = at({ enemies: [man({ id: 'far', at: [-35, -35] })] });
    throwOne(g, -1.3);
    expect(g.player.health).toBeLessThan(g.player.max ?? 100);
  });
  it('one that stands on the floor is broken by the fire of another', () => {
    const g = at({ enemies: [man({ id: 'far', at: [-35, -35] })] });
    run(g, 0.05, keys({ alt: true, altPressed: true }));
    run(g, 1, keys());
    expect(g.flying.length).toBe(1);
    expect(g.fires.length).toBe(0);
    const ev = throwOne(g, -0.9);
    expect(ev.filter((e) => e.type === 'spill').length).toBe(2);
  });
});
