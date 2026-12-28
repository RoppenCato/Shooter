import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame, bountyOf } from '../src/sim/game.js';
import { findPath } from '../src/sim/nav.js';
import { springOpen } from '../src/sim/doors.js';
import { CAR, CARS, TENDER_TOP } from '../src/data/cars.js';
import noonTrain from '../src/data/levels/noon-train.js';
import { keys, run } from './helpers.js';

// The train (Robin, 2026-12-26: "Build a train level. A moving train that you are on. You need to progress all the
// way ti the front to take down the leader of the train."). The level is the train, standing still; the land runs
// past it. These hold the rules of it: the way forward through the cars, the roofs, and what the land takes.
// The train of eleven cars is his too, the same day: "It should also have different kinds of carts. Some with
// seats and rooms."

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
  it('three keys lie inside it, one after the other: the brakeman’s, the gambler’s, the clerk’s (2026-12-28)', () => {
    const level = train();
    const lock = (id) => level.doors.find((d) => d.id === id).locked;
    expect([lock('express-rear'), lock('express-front'), lock('express-cage'), lock('cab-gate')]).toEqual(['brass', 'brass', 'iron', 'gate']);
    const has = (key) => level.enemies.find((e) => e.carries === key);
    const inside = (e, id) => { const h = level.view.houses.find((q) => q.id === id); return Math.abs(e.z - h.at[1]) < CARS[h.plan].len / 2 && e.y < 2; };
    expect(inside(has('key-brass'), 'box') && inside(has('key-iron'), 'sleeper') && inside(has('key-gate'), 'express')).toBe(true);
    expect(level.parts.length).toBe(6);
  });

  it('is read: sixteen cars from the engine back, twenty-nine outlaws, three horses, the leader in the cab', () => {
    const r = readLevel(noonTrain);
    expect(r.errors).toEqual([]);
    const level = r.level;
    expect(level.train).toEqual({ speed: 13, floor: 0.6, rail: 7.8 });
    expect(level.hear).toBe(0.6);
    expect(level.view.houses.map((h) => h.id)).toEqual(['engine', 'tender', 'express', 'saloon', 'sleeper', 'sleeper2', 'diner', 'coach', 'coach2', 'flat', 'box', 'stock', 'flat2', 'box2', 'stock2', 'caboose']);
    // Each car ends half a metre before the next begins.
    const ends = level.view.houses.map((h) => [h.at[1] - CARS[h.plan].len / 2, h.at[1] + CARS[h.plan].len / 2]);
    for (let i = 1; i < ends.length; i++) expect(ends[i][0] - ends[i - 1][1]).toBeCloseTo(CAR.gap, 3);
    expect(level.enemies.length).toBe(29);
    expect(level.view.horses.length).toBe(3);
    // Every car is 5 m wide but the tender and the engine, and nothing of a car reaches into the next.
    for (const h of level.view.houses) for (const b of CARS[h.plan].boxes) expect(Math.abs(b[2]) <= CARS[h.plan].len / 2 + CAR.gap + 0.001 && Math.abs(b[5]) <= CARS[h.plan].len / 2 + 0.001, `${h.id}: a box inside its own length`).toBe(true);
    const boss = level.enemies.find((e) => e.id === 'hollis');
    expect(boss.name).toBe('Slim Hollis');
    expect(boss.z).toBeLessThan(-67); // in the engine
    console.log(`the train: ${level.world.boxes.length} boxes, ${level.doors.length} doors, ${level.ladders.length} ladders, ${level.things.length} things, ${(ends[ends.length - 1][1] - ends[0][0]).toFixed(1)} m long`);
  });

  it('can be walked from the caboose to the cab without a jump, and every outlaw but the two on a roof can be walked to, the locked doors opened', () => {
    const level = train();
    const s = level.spawn;
    const cab = level.enemies.find((e) => e.id === 'hollis');
    const g = createGame(level, { seed: 1 });
    expect(findPath(g.nav, s.x, s.y, s.z, cab.x, cab.y, cab.z, 400000), 'no way to the cab before its doors are opened').toBeNull();
    for (const d of g.doors) if (d.locked) springOpen(g, d.id, 'test', []);
    const way = findPath(g.nav, s.x, s.y, s.z, cab.x, cab.y, cab.z, 400000);
    expect(way, 'a way from the caboose to the cab').toBeTruthy();
    expect(way.every((q) => q[2] > 1), 'the way never touches the land').toBe(true);
    const held = level.enemies.filter((e) => e.hold).map((e) => e.id);
    expect(held.sort()).toEqual(['lookout', 'roof2']);
    // And with every crate, barrel and trunk standing where the level puts it: there is a way through each car,
    // and to every man in it (the kitchen, the room in the sleeping car, behind the bar).
    for (const e of g.enemies) {
      if (e.hold) continue;
      const to = findPath(g.nav, s.x, s.y, s.z, e.x, e.y, e.z, 400000);
      expect(to, `a way to "${e.id}"`).toBeTruthy();
      expect(to.every((q) => q[2] > 1), `the way to "${e.id}" never touches the land`).toBe(true);
    }
    // Nothing a car holds starts inside anything else.
    for (const t of g.things) expect(t.stuck ?? false, `the ${t.kind} at ${t.x.toFixed(1)}, ${t.z.toFixed(1)}`).toBe(false);
  });

  it('a man who steps off the train is left behind, and the land carries him away', () => {
    const g = createGame(train(), { seed: 1 });
    // From the flat car, over its low boards with a jump to the east.
    const flat = g.level.view.houses.find((h) => h.id === 'flat');
    stand(g, 1.2, CAR.floor, flat.at[1] - 1.0, 270); // between two of its stakes, where nothing is loaded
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

  it('nobody walks off the flat car, a load on it, the tender, out of the box car door or through a hand rail', () => {
    const level = train();
    const tries = [
      ['flat', 0.5, 0.1, 270], // east over the boards
      ['flat', -0.5, 0.1, 90],
      ['box', 0.6, 0, 270], // out of the open door
      ['coach', 0, -8.6, 270], // off the front platform, to the side
      ['sleeper', 0, 8.6, 90], // off a rear platform, to the other side
      ['flat', -1.65, 3.3, 90, CAR.floor + 0.55], // from on top of a load, over the side
      ['tender', 0, 0, 270, TENDER_TOP], // off the top of the tender
      ['tender', -1.5, -0.4, 90, TENDER_TOP + 0.5], // from on top of the firewood
      ['engine', 1.6, -1, 270], // off the walk beside the boiler
    ];
    for (const [id, lx, lz, yaw, y = CAR.floor] of tries) {
      const g = createGame(level, { seed: 1 });
      const car = level.view.houses.find((h) => h.id === id);
      stand(g, car.at[0] + lx, y, car.at[1] + lz, yaw);
      run(g, 2.5, keys({ fwd: 1, yaw: g.player.yaw }));
      expect(g.status, `${id}: still on the train`).toBe('playing');
      expect(g.player.y, `${id}: still on its deck`).toBeGreaterThan(1);
    }
  });

  it('a ladder at each end of a closed car leads to its roof, and a running jump crosses to the next roof', () => {
    const level = train();
    const g = createGame(level, { seed: 1 });
    const next = level.view.houses.find((h) => h.id === 'stock2');
    const lad = level.ladders.find((l) => l.id === 'box-rear');
    expect(lad).toBeTruthy();
    // On the box car's rear platform, into the ladder.
    stand(g, lad.x, CAR.floor, lad.z + 0.45, 0);
    run(g, 3, keys({ fwd: 1, yaw: 0 }));
    expect(g.player.y).toBeCloseTo(CAR.roof, 1);
    expect(g.player.z).toBeLessThan(lad.z);
    // The box car's roof to the flat car is a drop; the caboose's roof to the last stock car's is a jump of 2.1 m.
    const caboose = level.view.houses.find((h) => h.id === 'caboose');
    const from = caboose.at[1] - CARS['car-caboose'].len / 2 + CAR.porch;
    stand(g, -1.9, CAR.roof, from + 2.4, 0); // beside the lookout, on the side away from the stove's pipe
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
    expect(g.player.z).toBeLessThan(next.at[1] + CARS['car-stock'].len / 2 - CAR.porch);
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
    // The leader is worth what his bill says, and that is counted when he is down and the gold stars are found.
    g.stats.stars = level.goal.stars;
    const boss = g.enemies.find((e) => e.id === 'hollis');
    expect(boss.bounty).toBe(500);
    const before = g.pickups.length;
    boss.fight.phase = 9; // past all he has to show (src/sim/bosses.js), so one ball ends him
    boss.health = 1;
    stand(g, boss.x, CAR.floor, boss.z + 0.8, 0); // in the cab with him: its iron doors are shut behind them
    let done = false;
    for (let i = 0; i < 600 && !done; i++) {
      const p = g.player;
      const ev = stepGame(g, keys({ yaw: Math.atan2(-(boss.x - p.x), -(boss.z - p.z)), pitch: -0.1, fire: true, firePressed: i % 30 === 0 }));
      done = ev.some((e) => e.type === 'cleared');
    }
    expect(done, 'the leader down, with the stars found, ends the level').toBe(true);
    expect(g.pickups.length).toBeGreaterThan(before);
    expect(bountyOf(g)).toBeGreaterThanOrEqual(500);
  });

  it('the outlaws hear less far over the wheels: a run 7 m from a man is not heard here, and is in a street', () => {
    // Only the man at the box car's door and the leader, so nobody else hears it and shouts.
    const r = readLevel({ ...noonTrain, houses: noonTrain.houses.map((h) => ({ ...h, locks: undefined })), gates: [], parts: [], enemies: noonTrain.enemies.filter((e) => e.id === 'door' || e.id === 'hollis'), stars: noonTrain.stars.map((s) => (s.with ? { ...s, with: 'door' } : s)), horses: [] });
    expect(r.errors).toEqual([]);
    const level = r.level;
    const heard = (hear) => {
      const g = createGame(level, { seed: 1 });
      g.hear = hear;
      // The man who looks out of the box car's door; the player on the plate behind the car, its end wall between.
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
