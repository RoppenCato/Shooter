import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { createGame, goalDown, starsLeft, stepGame, STEP } from '../src/sim/game.js';
import { makeBot, botInput } from '../src/sim/bot.js';
import { cloneNav, findPath } from '../src/sim/nav.js';
import { LEVELS } from '../src/data/levels/index.js';
import { game, keys, run, walkTo, yard } from './helpers.js';

// Robin, 2026-12-27: "add a boss to each level that you can find deep in the level somewhere. add three golden stars
// to be found on each level. They should be spread out. once you kill the boss and find the golden stars, the level
// is finished. ... Make sure stars are reachable".

const STARS = [
  { at: [4, 30], where: 'one' },
  { at: [8, 30], where: 'two' },
  { at: [12, 30], where: 'three' },
];
const place = () => yard({ goal: { type: 'boss', enemy: 'far' }, stars: STARS });
const fell = (g) => {
  const e = g.enemies[0];
  Object.assign(e, { x: g.player.x, y: g.player.y, z: g.player.z - 4, health: 1, stay: true });
  return run(g, 0.4, (i) => keys({ fire: i === 2, firePressed: i === 2 }));
};

describe('the end of a level: the wanted man and three gold stars', () => {
  it('the stars first, then the man', () => {
    const g = game(place());
    for (const s of STARS) walkTo(g, ...s.at);
    expect(starsLeft(g)).toBe(0);
    expect(g.status).toBe('playing');
    fell(g);
    expect(goalDown(g)).toBe(true);
    expect(g.status).toBe('cleared');
  });
  it('the man first, then the stars; and the numbers of the last page are counted', () => {
    const g = game(place());
    const ev = fell(g);
    expect(ev.some((e) => e.type === 'enemyDied')).toBe(true);
    expect(g.status).toBe('playing');
    walkTo(g, ...STARS[0].at);
    walkTo(g, ...STARS[1].at);
    expect(g.stats.stars).toBe(2);
    expect(g.status).toBe('playing');
    walkTo(g, ...STARS[2].at);
    expect(g.status).toBe('cleared');
    console.log(`stars: the page's numbers are ${JSON.stringify(g.stats)}`);
    expect(g.stats.bossAt).toBeGreaterThan(0);
    expect(g.stats.bossAt).toBeLessThan(g.stats.time);
    expect(g.stats.guns.revolver).toBe(1);
    expect(g.stats.longest).toBeGreaterThan(3);
  });
  it('the door refuses a star nobody can walk to, one in a wall, and one without its words', () => {
    const bad = {
      'up on a beam': [{ at: [-20, 0], y: 1.8, where: 'on the beam' }],
      'in a wall': [{ at: [0, 10], y: 0, where: 'in the wall' }],
      'no words': [{ at: [4, 30] }],
    };
    for (const [name, stars] of Object.entries(bad)) {
      const r = readLevel({ id: 'x', bounds: [-40, -40, 40, 40], spawn: { at: [0, 30] }, enemies: [{ type: 'gunman', at: [-35, -35] }], boxes: [{ at: [0, 10], size: [10, 3, 0.4], mat: 'planks' }, { at: [-20, 0], size: [4, 0.4, 4], y: 1.4, mat: 'planks' }], stars });
      console.log(`stars, ${name}: ${r.errors[0]}`);
      expect(r.ok, name).toBe(false);
    }
  });
});

describe('every level has its boss and its stars', () => {
  for (const data of LEVELS) {
    const l = readLevel(data).level;
    const stars = l.pickups.filter((p) => p.kind === 'star');
    const length = (a, b) => {
      const nav = cloneNav(l.nav);
      for (const d of l.doors) if (!d.secret) for (const c of d.cells) nav.blocked[c] = 0;
      const way = findPath(nav, a.x, a.y, a.z, b.x, b.y, b.z, 400000);
      let sum = 0;
      let [x, z, y] = [a.x, a.z, a.y];
      for (const q of way ?? []) {
        sum += Math.hypot(q[0] - x, q[1] - z) + Math.abs(q[2] - y);
        [x, z, y] = q;
      }
      return way ? Math.round(sum) : Infinity;
    };
    it(`${data.id}: a named boss far in, three stars far apart`, () => {
      const boss = l.enemies.find((e) => e.id === l.goal.enemy);
      expect(boss?.type).toBe('boss');
      expect(boss.name).toBeTruthy();
      expect(stars.length).toBe(3);
      const far = length(l.foot ?? l.spawn, boss);
      const apart = [length(stars[0], stars[1]), length(stars[1], stars[2]), length(stars[0], stars[2])];
      console.log(`${data.id}: ${boss.name} is ${far} m in; the stars are ${apart.join(', ')} m from one another and ${stars.map((s) => length(l.foot ?? l.spawn, s)).join(', ')} m from the start`);
      expect(far).toBeGreaterThan(90);
      expect(Math.min(...apart)).toBeGreaterThan(40);
    });
    // On foot, with a body and through the doors, in the game itself: the outlaws are taken away, the bot walks.
    it(`${data.id}: a man on foot reaches every star`, () => {
      const g = createGame(l, { seed: 1 });
      for (const e of g.enemies) Object.assign(e, { alive: false, state: 'dead', carries: null });
      for (const [i, e] of l.enemies.entries()) if (e.carries) g.pickups.push({ id: `c${i}`, kind: e.carries, x: e.x, y: e.y, z: e.z, taken: false });
      const bot = makeBot({ seed: 1 });
      const found = [];
      for (let i = 0; i < 400 / STEP && g.status === 'playing'; i++) for (const ev of stepGame(g, botInput(g, bot, STEP))) if (ev.type === 'star') found.push(`${ev.id} at ${Math.round(g.t)} s`);
      console.log(`${data.id}: ${found.join(', ')}${starsLeft(g) ? `; STILL AT (${g.player.x.toFixed(1)}, ${g.player.y.toFixed(1)}, ${g.player.z.toFixed(1)})` : ''}`);
      expect(starsLeft(g)).toBe(0);
      expect(g.status).toBe('cleared');
    }, 120000);
  }
});
