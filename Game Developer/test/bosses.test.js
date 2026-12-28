// The wanted men, each with a fight of his own (src/sim/bosses.js, src/data/bosses.js). Robin, 2026-12-27: "Make the
// bosses have something special to them that makes them feel different. Like the one in the circus can be a clown qnd
// mid fight he runs into "crazy house" and you fight him there." The clown is Robin's; the other five Wade, GD's.
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.js';
import { FIGHTS, FLYING, STEAM } from '../src/data/bosses.js';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame, STEP } from '../src/sim/game.js';
import { yard, game, run, keys, fmt } from './helpers.js';

/** A wanted man with a fight, `far` metres north of the player in an open yard. */
function one(fight, far = 10, extra = {}) {
  const g = game(yard({ boxes: [], spawn: { at: [0, 0], yaw: 0 }, enemies: [{ id: 'him', type: 'boss', name: 'Him', at: [0, -far], face: 180, fight }], goal: { type: 'boss', enemy: 'him' }, ...extra }), { seed: 3 });
  g.player.health = 1e6;
  g.level.goal.stars = 9; // so the yard is never won
  return [g, g.enemies.find((e) => e.id === 'him')];
}
/** A hit that does this much, by the way a ball's hit goes (a knife's strike). */
/** More than half of the clown's health at one blow. */
const HURT = FIGHTS.clown.health * 0.6;

function hit(g, e, damage) {
  const o = { id: `t${g.step}`, kind: 'dynamite', by: 'test', x: e.x, y: e.y + 0.9, z: e.z, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, t: 9, fuse: 0, lies: true };
  const was = FLYING.dynamite;
  FLYING.dynamite = { ...was, men: damage, damage: 0, r: 0.6, push: 0 };
  g.flying.push(o);
  const events = stepGame(g, keys({ yaw: g.player.yaw }));
  FLYING.dynamite = was;
  return events;
}
const until = (g, seconds, done, input = keys({})) => {
  const all = [];
  for (let i = 0; i < seconds / STEP && !done(all); i++) all.push(...stepGame(g, input));
  return all;
};
const did = (events, what) => events.some((e) => e.type === 'boss' && e.what === what);

describe('the wanted men', () => {
  it('every one of them has a fight of his own, and no two the same', () => {
    const kinds = LEVELS.map((l) => {
      const { level } = readLevel(l);
      return level.enemies.find((e) => e.id === level.goal.enemy)?.fight?.kind;
    });
    console.log(`bosses: ${LEVELS.map((l, i) => `${l.id} ${kinds[i]}`).join(', ')}`);
    expect(kinds.every((k) => FIGHTS[k])).toBe(true);
    expect(new Set(kinds).size).toBe(LEVELS.length);
  });

  it('no single hit takes him past what he has to show, but a fall from a train ends him', () => {
    for (const [kind, F] of Object.entries(FIGHTS)) {
      if (kind === 'diver') continue; // he needs his water: test/flood.test.js asks the same of him there
      const [g, e] = one(kind);
      hit(g, e, 5000);
      expect(e.alive, kind).toBe(true);
      expect(e.health / e.max, kind).toBeCloseTo(F.phases[0], 5);
      for (let i = 0; i < 12 && e.alive; i++) {
        hit(g, e, 5000);
        run(g, 1, keys({}));
      }
      expect(e.alive, `${kind} can be brought down`).toBe(false);
    }
  });

  it('a level whose man has a fight the game does not know, or a place he cannot get to, is refused', () => {
    const bad = (fight) => readLevel({ id: 'x', name: 'x', bounds: [-20, -20, 20, 20], spawn: { at: [0, 0] }, goal: { type: 'boss', enemy: 'him' }, boxes: [{ at: [15, 15], size: [6, 3, 0.4] }, { at: [15, 9], size: [6, 3, 0.4] }, { at: [12, 12], size: [0.4, 3, 6.4] }, { at: [18, 12], size: [0.4, 3, 6.4] }], enemies: [{ id: 'him', type: 'boss', at: [0, -8], fight }] }).errors.join(' ');
    expect(bad('juggling')).toMatch(/juggling/);
    expect(bad({ kind: 'clown', posts: [{ at: [15, 12] }] })).toMatch(/cannot get to/);
    expect(bad({ kind: 'clown', posts: [{ at: [5, 5] }] })).toBe('');
  });
});

describe('Ambrose Quill, the clown (Robin)', () => {
  const circus = LEVELS.find((l) => l.enemies.some((e) => e.fight?.kind === 'clown'));
  const { level } = readLevel(circus);
  const start = (x, y, z) => {
    const g = createGame(level, { seed: 2 });
    const e = g.enemies.find((o) => o.id === level.goal.enemy);
    g.enemies = [e];
    Object.assign(g.player, { x, y, z, px: x, py: y, pz: z, health: 1e6 });
    return [g, e];
  };
  const HOUSE = level.view.houses.find((h) => h.id === 'crooked');
  const inHouse = (e) => Math.abs(e.x - HOUSE.at[0]) < 11.2 && Math.abs(e.z - HOUSE.at[1]) < 9;

  it('at half his health he laughs and runs into the crooked house, wherever the player stands', () => {
    const times = [];
    // Before the stage, on the stage, behind the tent on his way, at the house's own door, and inside it.
    for (const at of [[0, 0, -31], [3, 1, -43], [9.6, 0, -50], [28.1, 0.71, 0.4], [35.6, 0.9, -5.4], [0, 0, 40]]) {
      const [g, e] = start(...at);
      const first = hit(g, e, HURT);
      expect(did(first, 'flees') || did(until(g, 1, (a) => did(a, 'flees')), 'flees')).toBe(true);
      const t = g.t;
      let least = Infinity;
      until(g, 45, () => {
        least = Math.min(least, e.health / e.max);
        return e.fight.inside;
      });
      times.push(g.t - t);
      expect(inHouse(e), `from ${at}`).toBe(true);
    }
    console.log(`clown: he is in the crooked house after ${times.map((t) => fmt(t)).join(', ')} s`);
    expect(Math.max(...times)).toBeLessThan(20);
  });

  it('cannot be brought down on the way, can in the house, and the screen says where he is', () => {
    const [g, e] = start(0, 0, -31);
    hit(g, e, HURT);
    for (let i = 0; i < 6; i++) {
      hit(g, e, HURT);
      run(g, 0.5, keys({}));
    }
    expect(e.alive).toBe(true);
    expect(e.health / e.max).toBeCloseTo(0.4, 5);
    until(g, 30, () => e.fight.inside);
    expect(e.fight.where).toMatch(/crooked house/);
    hit(g, e, 5000);
    expect(e.alive).toBe(false);
  });

  it('runs on to another room when he is struck there, and laughs while he is looked for', () => {
    const [g, e] = start(0, 0, -31);
    hit(g, e, HURT);
    until(g, 30, () => e.fight.inside);
    const heard = until(g, 16, () => false).filter((v) => v.type === 'boss' && v.what === 'laugh').length;
    expect(heard).toBeGreaterThanOrEqual(2);
    const rooms = new Set([e.fight.at]);
    for (let i = 0; i < 2; i++) {
      hit(g, e, HURT / 5);
      until(g, 12, () => !e.act && !e.fight.run && !rooms.has(e.fight.at));
      expect(inHouse(e)).toBe(true);
      rooms.add(e.fight.at);
    }
    console.log(`clown: ${heard} laughs in 16 s; rooms he fled to: ${[...rooms].join(', ')}`);
    expect(rooms.size).toBe(3);
  });

  it('one who can get nowhere is put in his room when nobody sees him', () => {
    const [g, e] = start(0, 0, 40);
    hit(g, e, HURT);
    run(g, 1, keys({}));
    // Walled in.
    for (const c of g.nav.blocked.keys()) g.nav.blocked[c] = 1;
    e.path = null;
    until(g, 60, () => e.fight.inside);
    expect(inHouse(e)).toBe(true);
  });
});

describe('the other five (Wade, GD)', () => {
  it('Crane lets the player draw first, and loads after six', () => {
    const F = FIGHTS.duel;
    const [g, e] = one('duel');
    const events = until(g, 20, (a) => did(a, 'reload'));
    const met = events.findIndex((v) => v.type === 'boss' && v.what === 'duel');
    expect(met).toBeGreaterThanOrEqual(0);
    expect(events.filter((v) => v.type === 'enemyShot').length).toBe(F.rounds);
    // Open: a hit does more.
    const was = e.health;
    hit(g, e, 20);
    expect(was - e.health).toBeCloseTo(20 * F.open, 5);
    const t = g.t;
    until(g, 6, () => !e.act);
    expect(g.t - t).toBeLessThan(F.reload + 0.1);
    // He waits as long as he said, when nobody draws; and draws at once when somebody does.
    const wait = (fire) => {
      const [h] = one('duel');
      until(h, 9, (a) => did(a, 'duel'));
      const from = h.t;
      until(h, 9, (a) => a.some((v) => v.type === 'enemyShot'), keys(fire ? { fire: true, firePressed: true, yaw: 1.5 } : {}));
      return h.t - from;
    };
    const [still, drawn] = [wait(false), wait(true)];
    console.log(`duel: he fires ${fmt(still)} s after he stood still for it; ${fmt(drawn)} s when the player draws at once`);
    expect(still).toBeGreaterThan(F.wait);
    expect(drawn).toBeLessThan(1);
  });

  it('Varn throws dynamite: it hurts who stands by it, less behind a wall, and goes off when shot', () => {
    const [g] = one('dynamite', 12);
    const events = until(g, 12, (a) => a.some((v) => v.type === 'blast'));
    const [a, b] = [events.find((v) => v.type === 'thrown'), events.find((v) => v.type === 'blast')];
    const near = Math.hypot(b.x - g.player.x, b.z - g.player.z);
    console.log(`dynamite: thrown from 12 m it came to lie ${fmt(near)} m from the player`);
    expect(a.kind).toBe('dynamite');
    expect(near).toBeLessThan(FLYING.dynamite.r);
    const harm = (extra, x) => {
      const [h] = one('dynamite', 38, extra);
      h.enemies = [];
      h.player.health = 1000;
      h.flying.push({ id: 'f', kind: 'dynamite', by: 'x', x, y: 0.1, z: 0, px: x, py: 0.1, pz: 0, vx: 0, vy: 0, vz: 0, t: 0, fuse: 0.01, lies: true });
      run(h, 0.1, keys({}));
      return 1000 - h.player.health;
    };
    const [open, walled, far] = [harm({}, 1.6), harm({ boxes: [{ at: [0.9, 0], size: [0.3, 3, 6] }] }, 1.6), harm({}, FLYING.dynamite.r + 0.5)];
    console.log(`dynamite at 1.6 m: ${open} of his health, behind a wall ${walled}, out of its reach ${far}`);
    expect(open).toBeGreaterThan(20);
    expect(open).toBeLessThan(60);
    expect(walled).toBeLessThan(open * 0.35);
    expect(far).toBe(0);
    // A ball that meets it in the air.
    const [s] = one('dynamite', 38);
    s.enemies = [];
    s.flying.push({ id: 'f', kind: 'dynamite', by: 'x', x: 0, y: s.player.eye, z: -9, px: 0, py: 0, pz: -9, vx: 0, vy: 0, vz: 0, t: 0, fuse: 2, lies: true });
    run(s, 0.6, keys({}));
    const shot = run(s, 0.1, (i) => keys({ fire: true, firePressed: i === 0 }));
    expect(shot.some((v) => v.type === 'blast')).toBe(true);
  });

  it('Varn struck as he throws drops it at his own feet; at half his health the lamps go out', () => {
    const [g, e] = one('dynamite', 12);
    until(g, 12, () => e.act === 'throw');
    const events = hit(g, e, 12);
    events.push(...until(g, 3, (a) => a.some((v) => v.type === 'blast')));
    expect(did(events, 'drops')).toBe(true);
    const b = events.filter((v) => v.type === 'blast').pop();
    expect(Math.hypot(b.x, b.z + 12)).toBeLessThan(4);
    hit(g, e, 5000);
    expect(until(g, 3, (a) => a.some((v) => v.type === 'lampsOut')).some((v) => v.type === 'lampsOut')).toBe(true);
  });

  it('Hollis is gone in the steam: it hides, it burns, and he comes out at the other place', () => {
    const [g, e] = one({ kind: 'steam', posts: [{ at: [12, -10] }, { at: [0, -10] }] }, 10);
    hit(g, e, 5000);
    until(g, 3, () => g.clouds.length > 0);
    expect(g.clouds.length).toBe(1);
    run(g, 0.3, keys({}));
    expect(e.hasLos).toBe(false);
    until(g, 8, () => !e.fight.run);
    expect(Math.hypot(e.x - 12, e.z + 10)).toBeLessThan(1);
    // A man who stands in it.
    const [h] = one({ kind: 'steam', posts: [] }, 38);
    h.enemies = [];
    h.player.health = 100;
    h.clouds.push({ x: 0, y: 1, z: 0, r: STEAM.r, t: 0, time: STEAM.time, hurt: 0 });
    run(h, STEAM.time + 1, keys({}));
    console.log(`steam: it costs who stands in it all the while ${100 - h.player.health} of his health`);
    expect(h.player.health).toBeLessThan(90);
    expect(h.player.health).toBeGreaterThan(50);
    expect(h.clouds.length).toBe(0);
  });

  it('Rook runs straight at where the player stood: a step aside saves him', () => {
    const F = FIGHTS.sabre;
    const charge = (aside) => {
      const [g, e] = one('sabre', 7);
      until(g, 15, () => e.act === 'raise');
      until(g, 2, () => e.act === 'charge');
      const events = run(g, F.charge + 0.2, keys(aside ? { strafe: 1 } : {}));
      return { cut: did(events, 'cut'), spent: did(events, 'spent') || did(events, 'miss') };
    };
    expect(charge(false).cut).toBe(true);
    expect(charge(true).cut).toBe(false);
    expect(charge(true).spent).toBe(true);
  });

  it('Rook whistles for two of his guards, and nobody comes when they are down', () => {
    const guards = [[-30, 30], [30, 30], [-30, -30], [30, -30]].map((at, i) => ({ id: `g${i}`, type: 'gunman', at, face: 0 }));
    const [g, e] = one('sabre', 14, { enemies: [{ id: 'him', type: 'boss', name: 'Him', at: [0, -14], face: 180, fight: 'sabre' }, ...guards] });
    expect(did(hit(g, e, 5000).concat(until(g, 1, (a) => did(a, 'whistle'))), 'whistle')).toBe(true);
    run(g, 0.2, keys({}));
    expect(g.enemies.filter((o) => o !== e && o.state === 'combat').length).toBe(F2);
    const [h, k] = one('sabre', 14);
    expect(did(hit(h, k, 5000).concat(until(h, 1, (a) => did(a, 'alone'))), 'alone')).toBe(true);
  });

  it('Shrike throws barrels that burst when shot, and his mallet does nothing to a man in the air', () => {
    const F = FIGHTS.casks;
    const [g] = one('casks', 9);
    const events = until(g, 8, (a) => a.some((v) => v.type === 'blast'));
    const b = events.find((v) => v.type === 'blast');
    expect(b.kind).toBe('cask');
    expect(Math.hypot(b.x, b.z)).toBeLessThan(2.5);
    const slam = (jump) => {
      const [h, e] = one('casks', 2.2);
      until(h, 6, () => e.act === 'slam');
      until(h, 2, () => e.actK > 0.72);
      const was = h.player.health;
      const ev = until(h, 1, (a) => a.some((v) => v.type === 'slam'), keys({ jump }));
      expect(ev.some((v) => v.type === 'slam')).toBe(true);
      return was - h.player.health;
    };
    const [stood, jumped] = [slam(false), slam(true)];
    console.log(`mallet: ${stood} of his health standing, ${jumped} in the air`);
    expect(stood).toBe(F.slam.damage);
    expect(jumped).toBe(0);
  });
});

const F2 = FIGHTS.sabre.guards;
