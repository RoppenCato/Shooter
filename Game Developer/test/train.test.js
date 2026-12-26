import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame, bountyOf } from '../src/sim/game.js';
import { findPath } from '../src/sim/nav.js';
import { CAR, CARS } from '../src/data/cars.js';
import noonTrain from '../src/data/levels/noon-train.js';
import { keys, run } from './helpers.js';

// The train (Robin, 2026-12-26: "Build a train level. A moving train that you are on. You need to progress all the
// way ti the front to take down the leader of the train."). The level is the train, standing still; the land runs
// past it. These hold the rules of it: the way forward through the cars, the roofs, and what the land takes.

function train() {
  const r = readLevel(noonTrain);
  if (!r.ok) throw new Error(r.errors.join('\n'));
  return r.level;
}

/** Stands the player somewhere on the train. */
function stand(g, x, y, z, yawDeg = 0) {
  const p = g.player;
  Object.assign(p, { x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, yaw: (yawDeg * Math.PI) / 180, onGround: false });
}

describe('the train', () => {
  it('is read: seven cars from the engine back, ten outlaws, the leader in the cab', () => {
    const r = readLevel(noonTrain);
    expect(r.errors).toEqual([]);
    const level = r.level;
    expect(level.train).toEqual({ speed: 13, floor: 0.6, rail: 11.9 });
    expect(level.hear).toBe(0.6);
    expect(level.view.houses.map((h) => h.id)).toEqual(['engine', 'tender', 'express', 'coach', 'flat', 'box', 'caboose']);
    // Each car ends half a metre before the next begins.
    const ends = level.view.houses.map((h) => [h.at[1] - CARS[h.plan].len / 2, h.at[1] + CARS[h.plan].len / 2]);
    for (let i = 1; i < ends.length; i++) expect(ends[i][0] - ends[i - 1][1]).toBeCloseTo(CAR.gap, 3);
    expect(level.enemies.length).toBe(10);
    const boss = level.enemies.find((e) => e.id === 'hollis');
    expect(boss.name).toBe('Slim Hollis');
    expect(boss.z).toBeLessThan(-29); // in the engine
    console.log(`the train: ${level.world.boxes.length} boxes, ${level.doors.length} doors, ${level.ladders.length} ladders, ${level.things.length} things, ${(ends[ends.length - 1][1] - ends[0][0]).toFixed(1)} m long`);
  });

  it('can be walked from the caboose to the cab without a jump, and every outlaw but the two on the roofs can be walked to', () => {
    const level = train();
    const s = level.spawn;
    const cab = level.enemies.find((e) => e.id === 'hollis');
    const way = findPath(level.nav, s.x, s.y, s.z, cab.x, cab.y, cab.z, 400000);
    expect(way, 'a way from the caboose to the cab').toBeTruthy();
    expect(way.every((q) => q[2] > 1), 'the way never touches the land').toBe(true);
    const held = level.enemies.filter((e) => e.hold).map((e) => e.id);
    expect(held).toEqual(['lookout']);
    // And with every crate, barrel and trunk standing where the level puts it: the middle of each car is free.
    const g = createGame(level, { seed: 1 });
    expect(findPath(g.nav, s.x, s.y, s.z, cab.x, cab.y, cab.z, 400000), 'the way with the things in their places').toBeTruthy();
  });

  it('a man who steps off the train is left behind, and the land carries him away', () => {
    const g = createGame(train(), { seed: 1 });
    // From the flat car, over its low boards with a jump to the east.
    const flat = g.level.view.houses.find((h) => h.id === 'flat');
    stand(g, 1.2, CAR.floor, flat.at[1], 270);
    const events = run(g, 0.2, keys({ yaw: g.player.yaw }));
    expect(g.status).toBe('playing');
    events.push(...run(g, 2, (i) => keys({ fwd: 1, jump: i === 0, yaw: g.player.yaw })));
    expect(events.some((e) => e.type === 'fell')).toBe(true);
    expect(events.find((e) => e.type === 'died')?.fell).toBe(true);
    expect(g.status).toBe('dead');
    const z = g.player.z;
    run(g, 1, keys());
    expect(g.player.z - z).toBeCloseTo(13, 0); // the train's speed, a second long
  });

  it('nobody walks off the flat car, out of the box car door or through a hand rail', () => {
    const level = train();
    const tries = [
      ['flat', 0.5, 0, 270], // east over the boards
      ['flat', -0.5, 0, 90],
      ['box', 0.6, 0, 270], // out of the open door
      ['coach', 0, -7.4, 270], // off the front platform, to the side
      ['engine', 1.25, -1, 270], // off the walk beside the boiler
    ];
    for (const [id, lx, lz, yaw] of tries) {
      const g = createGame(level, { seed: 1 });
      const car = level.view.houses.find((h) => h.id === id);
      stand(g, car.at[0] + lx, CAR.floor, car.at[1] + lz, yaw);
      run(g, 2.5, keys({ fwd: 1, yaw: g.player.yaw }));
      expect(g.status, `${id}: still on the train`).toBe('playing');
      expect(g.player.y, `${id}: still on its deck`).toBeGreaterThan(1);
    }
  });

  it('a ladder at each end of a closed car leads to its roof, and a running jump crosses to the next roof', () => {
    const level = train();
    const g = createGame(level, { seed: 1 });
    const box = level.view.houses.find((h) => h.id === 'box');
    const lad = level.ladders.find((l) => l.id === 'box-rear');
    expect(lad).toBeTruthy();
    // On the box car's rear platform, into the ladder.
    stand(g, lad.x, CAR.floor, lad.z + 0.45, 0);
    run(g, 3, keys({ fwd: 1, yaw: 0 }));
    expect(g.player.y).toBeCloseTo(CAR.roof, 1);
    expect(g.player.z).toBeLessThan(lad.z);
    // The box car's roof to the flat car is a drop; the caboose's roof to the box car's is a jump of 2.1 m.
    const caboose = level.view.houses.find((h) => h.id === 'caboose');
    const from = caboose.at[1] - CARS['car-caboose'].len / 2 + CAR.porch;
    stand(g, -1.4, CAR.roof, from + 2.4, 0); // beside the lookout, on the side away from the stove's pipe
    run(g, 0.1, keys({ yaw: 0 }));
    let jumped = false;
    run(g, 1.6, () => {
      const jump = !jumped && g.player.z < from + 0.35;
      if (jump) jumped = true;
      return keys({ fwd: 1, yaw: 0, jump });
    });
    expect(jumped).toBe(true);
    expect(g.status).toBe('playing');
    expect(g.player.y).toBeCloseTo(CAR.roof, 1);
    expect(g.player.z).toBeLessThan(box.at[1] + CARS['car-box'].len / 2 - CAR.porch);
  });

  it('what is thrown off the train is gone with the land, and a man shot on it leaves his rounds on it', () => {
    const level = train();
    const g = createGame(level, { seed: 1 });
    const flat = level.view.houses.find((h) => h.id === 'flat');
    const crate = g.things.find((t) => t.kind === 'crate' && Math.abs(t.z - flat.at[1]) < 6);
    expect(crate).toBeTruthy();
    // Dropped over the side.
    Object.assign(crate, { x: 3.4, z: flat.at[1], y: 2, rest: false, onGround: false, vx: 0, vy: 0, vz: 0 });
    const events = run(g, 1.5, keys());
    expect(events.some((e) => e.type === 'lost' && e.id === crate.id)).toBe(true);
    expect(crate.alive).toBe(false);
    // The leader is worth what his bill says, and that is counted when he is down.
    const boss = g.enemies.find((e) => e.id === 'hollis');
    expect(boss.bounty).toBe(500);
    const before = g.pickups.length;
    boss.health = 1;
    stand(g, boss.x, CAR.floor, boss.z + 2.2, 0);
    let done = false;
    for (let i = 0; i < 600 && !done; i++) {
      const p = g.player;
      const ev = stepGame(g, keys({ yaw: Math.atan2(-(boss.x - p.x), -(boss.z - p.z)), pitch: -0.1, fire: true, firePressed: i % 30 === 0 }));
      done = ev.some((e) => e.type === 'cleared');
    }
    expect(done, 'the leader down ends the level').toBe(true);
    expect(g.pickups.length).toBeGreaterThan(before);
    expect(bountyOf(g)).toBeGreaterThanOrEqual(500);
  });

  it('the outlaws hear less far over the wheels: a run 7 m from a man is not heard here, and is in a street', () => {
    const level = train();
    const heard = (hear) => {
      const g = createGame(level, { seed: 1 });
      g.hear = hear;
      // The man who looks out of the box car's door; the player on the caboose's platform, the car's end wall between.
      const e = g.enemies.find((o) => o.id === 'door');
      stand(g, 0, CAR.floor, e.z + 7, 0);
      expect(Math.hypot(g.player.x - e.x, g.player.z - e.z)).toBeGreaterThan(6.5);
      let alert = false;
      run(g, 1.2, (i) => keys({ strafe: i % 30 < 15 ? 1 : -1, yaw: 0 }), (ev) => {
        if (ev.some((q) => q.type === 'alert' || q.type === 'spotted')) alert = true;
      });
      return alert || e.state !== 'idle';
    };
    expect(heard(1)).toBe(true);
    expect(heard(0.6)).toBe(false);
  });
});
