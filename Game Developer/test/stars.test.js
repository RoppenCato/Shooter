import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { createGame, goalDown, starsLeft, stepGame, STEP } from '../src/sim/game.js';
import { hints } from '../src/sim/stars.js';
import { makeBot, botInput } from '../src/sim/bot.js';
import { cloneNav, findPath } from '../src/sim/nav.js';
import { LEVELS } from '../src/data/levels/index.js';
import { game, keys, run, walkTo, yard } from './helpers.js';

// Robin, 2026-12-27: "add a boss to each level that you can find deep in the level somewhere. add three golden stars
// to be found on each level. They should be spread out. once you kill the boss and find the golden stars, the level
// is finished. ... Make sure stars are reachable".

const STARS = [
  { at: [4, 30], hint: 'One.' },
  { at: [8, 30], hint: 'Two.' },
  { at: [12, 30], hint: 'Three.' },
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
  it('one hangs: no hand reaches it, a ball brings it down, and then it is his', () => {
    const g = game(yard({ goal: { type: 'boss', enemy: 'far' }, stars: [{ at: [0, 20], y: 5, hangs: true, hint: 'Up there.' }] }));
    const k = g.pickups.find((q) => q.kind === 'star');
    walkTo(g, 0, 20);
    expect(g.stats.stars).toBe(0);
    walkTo(g, 0, 26);
    const look = { yaw: Math.atan2(-(k.x - g.player.x), -(k.z - g.player.z)), pitch: Math.atan2(k.y + 0.85 - g.player.y - g.player.eye, Math.hypot(k.x - g.player.x, k.z - g.player.z)) };
    const miss = run(g, 1, (i) => keys({ ...look, yaw: look.yaw + 0.2, fire: i === 2, firePressed: i === 2 }));
    expect(miss.some((e) => e.type === 'starOut')).toBe(false);
    const ev = run(g, 2, (i) => keys({ ...look, fire: i === 2, firePressed: i === 2 }));
    expect(ev.filter((e) => e.type === 'starOut' || e.type === 'starDown').map((e) => e.type)).toEqual(['starOut', 'starDown']);
    expect(k.y).toBeCloseTo(0, 2);
    walkTo(g, 0, 20);
    expect(g.stats.stars).toBe(1);
  });
  it('one is in a trunk: it shows when the trunk is broken', () => {
    const g = game(yard({ goal: { type: 'boss', enemy: 'far' }, stars: [{ at: [0, 20], box: 'trunk', hint: 'Packed.' }] }));
    const k = g.pickups.find((q) => q.kind === 'star');
    expect(k.hidden).toBe(true);
    walkTo(g, 0, 21.2);
    expect(g.stats.stars).toBe(0);
    const t = g.things.find((q) => q.star === k.id);
    t.health = 1;
    const ev = run(g, 1, (i) => keys({ yaw: Math.atan2(-(t.x - g.player.x), -(t.z - g.player.z)), pitch: -0.95, fire: i === 2, firePressed: i === 2 }));
    expect(ev.find((e) => e.type === 'starOut')?.how).toBe('box');
    walkTo(g, 0, 20);
    expect(g.stats.stars).toBe(1);
  });
  it('one is in a trunk: E opens it, and then it is a trunk like any other', () => {
    const g = game(yard({ goal: { type: 'boss', enemy: 'far' }, stars: [{ at: [0, 20], box: 'trunk', hint: 'Packed.' }] }));
    const t = g.things.find((q) => q.star);
    walkTo(g, 0, 21.2);
    const look = { yaw: Math.atan2(-(t.x - g.player.x), -(t.z - g.player.z)), pitch: -0.95 };
    run(g, 0.1, keys(look));
    expect(g.prompt.text).toBe('Open the trunk');
    const ev = run(g, 0.5, (i) => keys({ ...look, use: i === 2 }));
    expect(ev.filter((e) => e.type === 'boxOpen' || e.type === 'starOut').map((e) => e.type)).toEqual(['boxOpen', 'starOut']);
    expect(t.alive).toBe(true);
    expect(g.stats.stars).toBe(1);
    run(g, 0.1, keys(look));
    expect(g.prompt.text).toBe('Pick up the trunk');
  });
  it('one is in a man\'s pocket: it lies where he falls; and the hints say which are found', () => {
    const g = game(yard({ goal: { type: 'boss', enemy: 'far' }, enemies: [{ id: 'far', type: 'boss', name: 'Far', at: [-35, -35] }, { id: 'him', type: 'gunman', at: [20, 20] }], stars: [{ with: 'him', hint: 'He has it.' }, STARS[0]] }));
    expect(hints(g)).toEqual([{ hint: 'He has it.', found: false }, { hint: 'One.', found: false }]);
    const e = g.enemies.find((q) => q.id === 'him');
    Object.assign(e, { x: g.player.x, y: g.player.y, z: g.player.z - 4, health: 1, stay: true });
    const ev = run(g, 0.4, (i) => keys({ fire: i === 2, firePressed: i === 2 }));
    expect(ev.find((q) => q.type === 'starOut')?.how).toBe('with');
    walkTo(g, g.player.x, g.player.z - 4);
    expect(g.stats.stars).toBe(1);
    expect(hints(g)[0].found).toBe(true);
  });
  it('the door refuses a star nobody can walk to, one in a wall, and one without its words', () => {
    const bad = {
      'up on a beam': [{ at: [-20, 0], y: 1.8, hint: 'On the beam.' }],
      'in a wall': [{ at: [0, 10], y: 0, hint: 'In the wall.' }],
      'no words': [{ at: [4, 30] }],
      'hangs too low': [{ at: [4, 30], y: 1.5, hangs: true, hint: 'Low.' }],
      'in a chair': [{ at: [4, 30], box: 'lamp', hint: 'In a lamp.' }],
      'with nobody': [{ with: 'ghost', hint: 'A ghost.' }],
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
      const at = (q) => (q.hangs ? q.to : q.y); // one that hangs comes down to the floor under it
      const way = findPath(nav, a.x, at(a), a.z, b.x, at(b), b.z, 400000);
      let sum = 0;
      let [x, z, y] = [a.x, a.z, at(a)];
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
      for (const k of g.pickups) if (k.with) k.hidden = false; // he who had it is gone
      const bot = makeBot({ seed: 1 });
      const found = [];
      for (let i = 0; i < 400 / STEP && g.status === 'playing'; i++) for (const ev of stepGame(g, botInput(g, bot, STEP))) if (ev.type === 'star') found.push(`${ev.id} at ${Math.round(g.t)} s`);
      console.log(`${data.id}: ${found.join(', ')}${starsLeft(g) ? `; STILL AT (${g.player.x.toFixed(1)}, ${g.player.y.toFixed(1)}, ${g.player.z.toFixed(1)})` : ''}`);
      expect(starsLeft(g)).toBe(0);
      expect(g.status).toBe('cleared');
    }, 120000);
  }
});
