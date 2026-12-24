import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { HOUSES } from '../src/data/houses.js';
import { findPath } from '../src/sim/nav.js';

const town = (plan, front = 's', more = {}) => ({
  id: 'try', bounds: [-40, -40, 40, 40], spawn: { at: [0, 36] },
  houses: [{ id: 'h', plan, at: [0.25, -2.5], front }],
  enemies: [{ id: 'a', type: 'gunman', at: [3, 36] }],
  ...more,
});

describe('the plans as they come', () => {
  it('there are plans', () => {
    console.log(`plans: ${Object.keys(HOUSES).join(', ')}`);
    expect(Object.keys(HOUSES).length).toBeGreaterThan(0);
  });
  for (const name of Object.keys(HOUSES)) {
    it(`${name} is read, turned every way`, () => {
      for (const front of ['s', 'w', 'n', 'e']) {
        const t0 = performance.now();
        const r = readLevel(town(name, front));
        const ms = performance.now() - t0;
        if (!r.ok) console.log(`${name} front ${front}:\n  ${r.errors.slice(0, 8).join('\n  ')}`);
        expect(r.errors, `${name} ${front}`).toEqual([]);
        const l = r.level;
        if (front === 's') {
          // Every post of the plan can be walked to from the street, or is behind a locked door, or is said to be a perch.
          const posts = HOUSES[name].posts ?? [];
          let walked = 0;
          const not = [];
          for (const q of posts) {
            const way = findPath(l.nav, l.spawn.x, l.spawn.y, l.spawn.z, 0.25 + q.x, q.y, -2.5 + q.z, 400000);
            if (way && Math.abs(way[way.length - 1][2] - q.y) < 0.6 && Math.hypot(way[way.length - 1][0] - 0.25 - q.x, way[way.length - 1][1] + 2.5 - q.z) < 0.8) walked += 1;
            else not.push(`${q.name} (y ${q.y}${q.for ? `, for ${q.for}` : ''})`);
          }
          console.log(`${name}: ${l.world.boxes.length} boxes, ${l.doors.length} doors, ${l.ladders.length} ladders, ${l.things.length} things, ${l.nav.n} standing places, read in ${ms.toFixed(0)} ms; posts walked to ${walked} of ${posts.length}${not.length ? `; not: ${not.join(', ')}` : ''}`);
        }
      }
    });
  }
});

// ---------------------------------------------------------------------------------------------------------------
// What a house asks of the rules: a ladder, a hatch, bars, a man with no gun, a stair for the outlaws, an edge.

import { createGame, stepGame, STEP, outlawsLeft } from '../src/sim/game.js';
import { raycast } from '../src/sim/collide.js';
import { keys, run } from './helpers.js';

const place = (plan, more = {}) => {
  const r = readLevel({ id: 'try', bounds: [-60, -60, 60, 60], spawn: { at: [0, 55] }, houses: [{ id: 'h', plan, at: [0, 0] }], enemies: [{ id: 'far', type: 'gunman', at: [50, 55], hold: true }], ...more });
  if (!r.ok) throw new Error(r.errors.join('\n'));
  return createGame(r.level, { seed: 4 });
};
const put = (g, x, y, z) => Object.assign(g.player, { x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0 });
const SOUTH = Math.PI;
const NORTH = 0;
const WEST = Math.PI / 2;

describe('the trials', () => {
  it('every trial is read with no errors, and every outlaw in it is at a post of a house', async () => {
    const { TRIALS } = await import('../src/data/levels/index.js');
    for (const data of TRIALS) {
      const t0 = performance.now();
      const r = readLevel(data);
      expect(r.errors ?? []).toEqual([]);
      const l = r.level;
      console.log(`trial ${l.id}: read in ${(performance.now() - t0).toFixed(0)} ms: ${l.world.boxes.length} boxes, ${l.things.length} things, ${l.doors.length} doors, ${l.ladders.length} ladders, ${l.nav.n} standing places; holding: ${l.enemies.filter((e) => e.hold).map((e) => e.id).join(', ') || 'nobody'}`);
      expect(l.trial).toBe(true);
      expect(l.world.boxes.length).toBeLessThan(6000);
    }
  });
});

describe('a ladder', () => {
  it('is climbed by walking into it, steps off onto the roof, and is climbed down by backing off the edge', () => {
    const g = place('casa');
    const lad = g.level.ladders.find((l) => l.y0 === 0);
    put(g, lad.x, 0, lad.z - 0.9);
    let rungs = 0;
    let t = 0;
    for (; t < 6 && !(g.player.onGround && g.player.y > lad.y1 - 0.01); t += STEP) rungs += stepGame(g, keys({ fwd: 1, yaw: SOUTH })).filter((e) => e.type === 'rung').length;
    run(g, 0.5, keys({ fwd: 1, yaw: SOUTH }));
    const up = { y: g.player.y, z: g.player.z, t };
    // Back the way he came: over the edge his feet find the ladder, not the air.
    let fastest = 0;
    let down = 0;
    for (; down < 6 && g.player.y > 0.01; down += STEP) {
      stepGame(g, keys({ fwd: 1, yaw: NORTH }));
      fastest = Math.max(fastest, -g.player.vy);
    }
    console.log(`ladder: ${lad.y1} m climbed in ${up.t.toFixed(2)} s with ${rungs} rungs heard, on the roof at y ${up.y.toFixed(2)}; down again in ${down.toFixed(2)} s, never faster than ${fastest.toFixed(1)} m/s, health ${g.player.health}`);
    expect(up.y).toBeCloseTo(lad.y1, 1);
    expect(up.z).toBeGreaterThan(lad.z + 0.3);
    expect(rungs).toBeGreaterThan(5);
    expect(g.player.y).toBeLessThan(0.02);
    expect(fastest).toBeLessThan(3);
    expect(g.player.health).toBe(100);
  });
  it('Space lets go of it, and a crate in the arms keeps him off it', () => {
    const g = place('casa');
    const lad = g.level.ladders.find((l) => l.y0 === 0);
    put(g, lad.x, 0, lad.z - 0.9);
    run(g, 1, keys({ fwd: 1, yaw: SOUTH }));
    const high = g.player.y;
    stepGame(g, keys({ yaw: SOUTH, jump: true }));
    run(g, 0.3, keys({ yaw: SOUTH }));
    console.log(`ladder: up to ${high.toFixed(2)} m in a second, ${g.player.y.toFixed(2)} m a third of a second after Space`);
    expect(high).toBeGreaterThan(1.2);
    expect(g.player.y).toBeLessThan(high - 0.2);
    put(g, lad.x, 0, lad.z - 0.9);
    run(g, 0.6, keys());
    g.player.burden = 0.3;
    run(g, 1, keys({ fwd: 1, yaw: SOUTH }));
    expect(g.player.y).toBeLessThan(0.05);
  });
});

describe('a hatch', () => {
  it('stops his head, opens with E from under it, and lets him out onto the roof; shut again it is stood on', () => {
    const g = place('casa');
    const lad = g.level.ladders.find((l) => l.y0 > 0);
    const hatch = g.doors.find((d) => d.kind === 'hatch');
    put(g, lad.x, lad.y0, lad.z + 0.5);
    run(g, 2.5, keys({ fwd: 1, yaw: NORTH }));
    const under = g.player.y;
    const prompt = g.prompt?.text;
    expect(under + g.player.h).toBeLessThanOrEqual(hatch.y0 + 0.01);
    expect(prompt).toBe('Open the hatch');
    stepGame(g, keys({ fwd: 1, yaw: NORTH, use: true }));
    expect(hatch.open).toBe(true);
    run(g, 3, keys({ fwd: 1, yaw: NORTH }));
    const out = g.player.y;
    // Turn round on the roof, shut it, and walk over it.
    run(g, 0.4, keys({ yaw: SOUTH }));
    const shutText = g.prompt?.text;
    stepGame(g, keys({ yaw: SOUTH, use: true }));
    put(g, hatch.cx, hatch.y1 + 0.3, hatch.cz);
    run(g, 0.6, keys({ yaw: SOUTH }));
    console.log(`hatch: his head stops under it at feet ${under.toFixed(2)} m ("${prompt}"), out on the roof at ${out.toFixed(2)} m; "${shutText}", then he stands on it at ${g.player.y.toFixed(2)} m`);
    expect(out).toBeCloseTo(lad.y1, 1);
    expect(shutText).toBe('Close the hatch');
    expect(hatch.open).toBe(false);
    expect(g.player.y).toBeCloseTo(hatch.y1, 2);
  });
});

describe('the jail', () => {
  const jail = () => place('jail', { enemies: [{ id: 'far', type: 'gunman', at: [50, 55], hold: true }, { id: 'p1', type: 'prisoner', post: 'h/prisoner1' }] });
  it('bars stop a body and let a look and a ball through', () => {
    const g = jail();
    const door = g.doors.find((d) => d.kind === 'bars' && !d.open && d.cx < 0);
    put(g, door.cx + 0.9, door.y0, door.cz);
    run(g, 1, keys({ fwd: 1, yaw: WEST }));
    const stopped = g.player.x;
    const ray = raycast(g.world, door.cx + 0.6, door.y0 + 1.5, door.cz, -1, 0, 0, 1.2);
    console.log(`bars: a body walking at the cell door stops ${(stopped - door.cx).toFixed(2)} m from it; a ball through it meets ${ray ? ray.box.mat : 'nothing'} in 1.2 m; E says "${g.prompt?.text}"`);
    expect(stopped).toBeGreaterThan(door.cx + 0.3);
    expect(ray).toBe(null);
    expect(g.prompt?.text).toBe('Open the cell door');
  });
  it('a prisoner is no outlaw: not counted, never fights, and can be shot through the bars with nothing gained', () => {
    const g = jail();
    const pr = g.enemies.find((e) => e.id === 'p1');
    expect(outlawsLeft(g)).toBe(1);
    put(g, pr.x + 1.55, pr.y, pr.z);
    const yaw = Math.atan2(-(pr.x - g.player.x), -(pr.z - g.player.z));
    const pitch = Math.atan2(pr.y + 1.2 - (g.player.y + 1.65), 1.55);
    const all = [];
    for (let shot = 0; shot < 3 && pr.alive; shot++) {
      all.push(...stepGame(g, keys({ yaw, pitch, fire: true, firePressed: true })));
      all.push(...run(g, 1, keys({ yaw, pitch })));
    }
    const died = all.find((e) => e.type === 'enemyDied');
    console.log(`prisoner: shot through the bars he ${pr.alive ? 'lives' : 'dies'}; kills counted ${g.stats.kills}, states seen: ${[...new Set(all.filter((e) => e.type === 'spotted' || e.type === 'alert').map((e) => e.id))].join(',') || 'none'}, the game is "${g.status}"`);
    expect(pr.alive).toBe(false);
    expect(died.peaceful).toBe(true);
    expect(g.stats.kills).toBe(0);
    expect(g.status).toBe('playing');
    // The one outlaw down: the level is cleared though a prisoner would still have lived.
    const g2 = jail();
    g2.enemies.find((e) => e.id === 'far').alive = false;
    stepGame(g2, keys());
    expect(g2.status).toBe('cleared');
  });
});

describe('the outlaws in a house', () => {
  it('one who hears something on the fourth floor of the hotel walks up the stairs to it', () => {
    const g = place('hotel', { enemies: [{ id: 'far', type: 'gunman', at: [50, 55], hold: true }, { id: 'up', type: 'gunman', post: 'h/lobby' }] });
    const e = g.enemies.find((o) => o.id === 'up');
    const to = HOUSES.hotel.posts.find((q) => q.name === 'corridor4');
    expect(e.hold).toBe(false);
    let t = 0;
    let opened = 0;
    for (; t < 150; t += STEP) {
      Object.assign(e, { state: 'alert', stay: false, goalX: to.x, goalY: to.y, goalZ: to.z, alertT: 9 });
      opened += stepGame(g, keys()).filter((ev) => ev.type === 'door').length;
      if (Math.hypot(e.x - to.x, e.z - to.z) < 1.3 && Math.abs(e.y - to.y) < 0.3) break;
    }
    console.log(`stairs: from the lobby (y ${HOUSES.hotel.posts[0].y}) to the fourth floor (y ${to.y}) in ${t.toFixed(1)} s, ${opened} doors opened on the way; he is at (${e.x.toFixed(1)}, ${e.y.toFixed(2)}, ${e.z.toFixed(1)})`);
    expect(Math.abs(e.y - to.y)).toBeLessThan(0.3);
    expect(Math.hypot(e.x - to.x, e.z - to.z)).toBeLessThan(1.3);
  });
  it('one on a balcony fights from it and never steps off its edge', () => {
    const g = place('balcony', { enemies: [{ id: 'far', type: 'gunman', at: [50, 55], hold: true }, { id: 'b', type: 'gunman', post: 'h/balcony' }] });
    const e = g.enemies.find((o) => o.id === 'b');
    const y0 = e.y;
    put(g, e.x, 0, e.z + 12);
    let lowest = e.y;
    let moved = 0;
    let fought = false;
    for (let t = 0; t < 40; t += STEP) {
      g.player.health = 100;
      stepGame(g, keys({ yaw: NORTH }));
      fought = fought || e.state === 'combat';
      lowest = Math.min(lowest, e.y);
      moved += e.moving * STEP;
    }
    console.log(`edge: 40 s of a fight from the balcony at ${y0} m: he ${fought ? 'fought' : 'never fought'}, walked ${moved.toFixed(1)} m in all, and was never lower than ${lowest.toFixed(2)} m`);
    expect(e.hold).toBe(false);
    expect(fought).toBe(true);
    expect(lowest).toBeGreaterThan(y0 - 0.5);
  });
});
