// The town under the dam (Robin, 2026-12-28: "Your Town under the dam"): water that rises over a street, what comes and goes
// with it, the scow, the harpoon gun, and the diver who comes up on another roof.
import { describe, expect, it } from 'vitest';
import { createGame, stepGame } from '../src/sim/game.js';
import { findPath, standAt } from '../src/sim/nav.js';
import { keepPlace, fromPlace } from '../src/sim/parts.js';
import { openSluice } from '../src/sim/flood.js';
import { fightHurt } from '../src/sim/bosses.js';
import { PLAYER as P } from '../src/data/player.js';
import { FIGHTS } from '../src/data/bosses.js';
import { WEAPONS } from '../src/data/weapons.js';
import { game, keys, run, yard } from './helpers.js';

const box = (x0, z0, x1, z1, y0, y1, more = {}) => ({ at: [(x0 + x1) / 2, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], y: y0, mat: 'planks', ...more });
const man = (o) => ({ id: 'm', type: 'gunman', at: [30, 30], face: 180, ...o });
const roofs = [[-10, -10], [10, -10], [10, 10], [-10, 10]];
// Ground at 1, four roofs at 6, a high bank in the west with a stair of boxes up to it, a raft that comes with the water.
const town = (more = {}) => {
  const { boxes = [], ...rest } = more;
  return yard({
    stairs: [],
    water: { y: 0.2 },
    land: { low: 0.1, flats: [{ rect: [-39, -39, 39, 39], y: 1 }] },
    flood: { pull: 'fuse', after: 1, lag: 1, time: 4, rise: 3, y: [4, 5], ashore: [[-20, 0, 6]] },
    pulls: [{ id: 'fuse', at: [-20, 1.6], y: 7.2, text: 'Stamp it out' }],
    spawn: { at: [-20, 0], y: 6, yaw: 180 },
    boxes: [box(-24, -6, -16, 6, 1, 6), ...roofs.map(([x, z]) => box(x - 2, z - 2, x + 2, z + 2, 1, 6)), box(-2, -2, 2, 2, 3.9, 4.3, { tide: [1, 9] }), box(-16, -1, -13, 1, 5.6, 6, { tide: [0, 0] }), ...boxes],
    enemies: [man(), man({ id: 'dry', at: [10, -10], y: 6, hold: true })],
    ...rest,
  });
};
const flood = (g) => {
  g.pulls[0].done = true;
  g.player.health = 1e9;
  return run(g, 7, keys());
};

describe('the water rises', () => {
  it('begins with the pull, comes to the houses and stands; who is on the ground is swept away', () => {
    const g = game(town());
    run(g, 1, keys());
    expect(g.water.y).toBe(0.2);
    const ev = flood(g);
    expect(ev.filter((e) => e.type === 'flood').map((e) => e.what)).toEqual(['cracks', 'breaks', 'comes', 'stands']);
    expect(g.water.y).toBe(4);
    expect(ev.filter((e) => e.type === 'drowned').map((e) => e.id)).toEqual(['m']);
    expect(g.enemies[0].alive).toBe(false);
  });
  it('shuts the ground to the way-finding, opens the raft, and takes the plank away', () => {
    const g = game(town());
    const [ground, raft, plank] = [[25, 1, 25], [0, 4.3, 0], [-14, 6, 0]].map(([x, y, z]) => standAt(g.level.nav, x, y, z));
    expect([ground, raft, plank].every((i) => i >= 0)).toBe(true);
    expect([ground, raft, plank].map((i) => g.nav.blocked[i])).toEqual([0, 1, 0]);
    flood(g);
    expect([ground, raft, plank].map((i) => g.nav.blocked[i])).toEqual([1, 0, 1]);
  });
  it('is felt: before it he falls through where the raft will be, after it he stands there', () => {
    const at = (g) => {
      Object.assign(g.player, { x: 0, y: 4.4, z: 0, px: 0, py: 4.4, pz: 0, vy: 0 });
      run(g, 1.5, keys());
      return g.player.y;
    };
    const g = game(town());
    expect(at(g)).toBeCloseTo(1, 1);
    const h = game(town());
    flood(h);
    expect(at(h)).toBeCloseTo(4.3, 1);
  });
  it('washes away what stood and lay on the ground, and leaves what is over it', () => {
    const g = game(town({ props: [{ kind: 'crate', at: [20, 20], y: 1 }, { kind: 'crate', at: [-22, -4], y: 6 }], pickups: [{ kind: 'tonic', at: [25, 5], y: 1 }, { kind: 'tonic', at: [-18, 4], y: 6 }] }));
    flood(g);
    const crates = g.things.filter((t) => t.kind === 'crate');
    expect(crates.map((t) => t.alive)).toEqual([false, true]);
    expect(g.pickups.filter((p) => p.kind === 'tonic').map((p) => p.taken)).toEqual([true, false]);
  });
  it('brings the men who come with it, whom nobody sees or strikes before', () => {
    const g = game(town({ enemies: [man(), man({ id: 'late', at: [-10, -10], y: 6, comes: 'flood', hold: true })] }));
    const late = g.enemies[1];
    run(g, 2, keys());
    expect([late.hid, late.state]).toEqual([true, 'idle']);
    flood(g);
    expect([late.hid, late.alive, late.y]).toEqual([false, true, 6]);
  });
  it('is kept with the place, and a new try has its own water', () => {
    const level = town();
    const g = createGame(level, {});
    flood(g);
    const kept = keepPlace(g);
    const fresh = createGame(level, {});
    stepGame(fresh, keys());
    expect(fresh.world.water.y).toBe(0.2);
    const again = fromPlace(level, kept);
    stepGame(again, keys());
    expect([again.world.water.y, again.world.tide]).toEqual([4, 1]);
  });
  it('says so when a star could be lost under it', () => {
    const walked = { land: { low: 0.1, flats: [{ rect: [-39, -39, 39, 39], y: 1 }] }, boxes: [], spawn: { at: [20, 0], y: 1 } };
    expect(() => town({ ...walked, stars: [{ at: [25, 25], y: 1, hint: 'Down there.' }] })).toThrow(/cannot be walked to after the flood/);
  });
});

describe('a swimmer', () => {
  const swim = (y1) => {
    const g = game(town({ boxes: [box(-2, 14, 2, 20, 2, y1, { tide: [1, 9] })] }));
    flood(g);
    Object.assign(g.player, { x: 0, y: 2.7, z: 12, px: 0, py: 2.7, pz: 12, vx: 0, vy: 0, vz: 0 });
    run(g, 0.5, keys());
    expect(g.player.swim).toBe(true);
    run(g, 1.6, keys({ fwd: 1, yaw: Math.PI }));
    return g.player;
  };
  it('pulls himself out over an edge no more than an arm over the water', () => {
    const p = swim(4 + P.swimOut - 0.05);
    expect(p.y).toBeCloseTo(4 + P.swimOut - 0.05, 1);
    expect(p.swim).toBe(false);
  });
  it('and not over a higher one', () => {
    expect(swim(4 + P.swimOut + 0.2).swim).toBe(true);
  });
});

describe('the scow', () => {
  const scow = { id: 'scow', moored: true, way: [[-20, 6.0, 8], [-20, 6.0, 20]], speed: 2, boxes: [[-1.5, -0.4, -2, 1.5, 0.2, 2, 'planks'], [-1.5, -0.4, -1.8, 1.5, 0, 1.8, 'planks']] };
  const at = () => game(town({ lifts: [{ ...scow, boxes: [scow.boxes[1]] }], pulls: [{ id: 'fuse', at: [-20, 1.6], y: 7.2, text: 'Stamp it out' }, { id: 'off', on: 'scow', at: [0, 1.4], y: 1.1, text: 'Push off', go: 'scow' }] }));
  it('lies still until somebody in it pushes off, and carries him', () => {
    const g = at();
    run(g, 5, keys());
    expect(g.lifts[0].moving).toBe(false);
    expect(g.prompt?.id).not.toBe('off');
    Object.assign(g.player, { x: -20, y: 6.0, z: 8.2, px: -20, py: 6.0, pz: 8.2 });
    run(g, 0.2, keys({ yaw: Math.PI, pitch: -0.4 }));
    expect(g.prompt?.id).toBe('off');
    expect(g.prompt.can).toBe(false); // not before the water stands under her
    flood(g);
    run(g, 0.2, keys({ yaw: Math.PI, pitch: -0.4 }));
    expect(g.prompt.can).toBe(true);
    run(g, 0.02, keys({ yaw: Math.PI, pitch: -0.4, use: true }));
    const ev = run(g, 12, keys());
    expect(ev.filter((e) => e.type === 'ride').map((e) => e.what)).toEqual(['go', 'stop']);
    expect(g.player.z).toBeGreaterThan(19);
  });
});

describe('the harpoon gun', () => {
  const at = (more) => {
    const g = game(town(more), { carry: ['knife', 'revolver', 'harpoon'] });
    flood(g);
    return g;
  };
  const wade = (g, x, z, yaw = 0) => {
    Object.assign(g.player, { x, y: 2.7, z, px: x, py: 2.7, pz: z, vx: 0, vy: 0, vz: 0 });
    return run(g, 1.2, keys({ yaw }));
  };
  it('comes into his hand in the water and works there; no other gun does', () => {
    const g = at();
    g.weapons.current = 'revolver';
    wade(g, 0, 30);
    expect(g.player.swim).toBe(true);
    expect(g.weapons.current).toBe('harpoon');
    const ev = run(g, 0.05, keys({ fire: true, firePressed: true }));
    expect(ev.find((e) => e.type === 'shot')?.weapon).toBe('harpoon');
    const more = run(g, WEAPONS.harpoon.reload.time + 1, keys());
    expect(more.some((e) => e.type === 'reloadEnd')).toBe(true);
    expect(g.weapons.mag.harpoon).toBe(1);
    const h = game(town());
    flood(h);
    wade(h, 0, 30);
    expect(run(h, 0.3, keys({ fire: true, firePressed: true })).some((e) => e.type === 'shot')).toBe(false);
  });
  it('shoots a line that draws him out of the water onto a roof', () => {
    const g = at();
    wade(g, 10, 1, Math.PI);
    const ev = run(g, 0.05, keys({ yaw: Math.PI, pitch: 0.27, alt: true, altPressed: true }));
    expect(ev.some((e) => e.type === 'swing' && e.weapon === 'harpoon')).toBe(true);
    const more = run(g, 3, keys({ yaw: Math.PI, pitch: 0.27 }));
    expect(more.filter((e) => e.type === 'rope').map((e) => e.what)).toContain('post');
    expect(g.player.y).toBeCloseTo(6, 1);
    expect(g.weapons.current).toBe('harpoon');
  });
});

describe('the diver', () => {
  const F = FIGHTS.diver;
  const posts = roofs.map(([x, z]) => ({ at: [x, z], y: 6, face: 180, edge: [x - Math.sign(x) * 3, z] }));
  const at = (carry = ['knife', 'revolver', 'harpoon']) => {
    const g = game(town({ goal: { type: 'boss', enemy: 'tarr' }, enemies: [{ id: 'tarr', type: 'boss', name: 'T', at: [-10, -10], y: 6, comes: 'flood', fight: { kind: 'diver', posts } }] }), { carry });
    flood(g);
    g.player.health = 1e9;
    g.enemies[0].state = 'combat';
    return [g, g.enemies[0]];
  };
  const until = (g, ok, most = 30) => {
    const out = [];
    for (let i = 0; i < most * 60 && !ok(out); i++) out.push(...stepGame(g, keys()));
    return out;
  };
  it('shoots, leaps in, swims unseen and comes up on another roof', () => {
    const [g, e] = at();
    until(g, () => e.act === 'drip');
    const ev = until(g, () => e.under);
    expect(ev.some((v) => v.type === 'enemyShot' && v.weapon === 'harpoon')).toBe(true);
    expect([e.hid, e.y < g.water.y]).toEqual([true, true]);
    const [x, z] = [e.x, e.z];
    until(g, () => e.act === 'drip');
    expect(e.hid).toBe(false);
    expect(e.y).toBeCloseTo(6, 1);
    expect(Math.hypot(e.x - x, e.z - z)).toBeGreaterThan(5);
    const n = until(g, () => e.act === 'rise' && e.actT > 0.1, 60);
    expect(n.filter((v) => v.type === 'boss' && v.what === 'dive').length).toBeGreaterThan(0);
  });
  it('is struck harder while the water runs out of his gun, and by the harpoon under water; no ball goes down there', () => {
    const [g, e] = at();
    until(g, () => e.under);
    const h0 = e.health;
    const aim = () => {
      const p = g.player;
      const [dx, dy, dz] = [e.x - p.x, e.y + 0.9 - p.y - p.eye, e.z - p.z];
      return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
    };
    Object.assign(g.player, { x: e.x + 5, y: 2.7, z: e.z + 3, px: e.x + 5, pz: e.z + 3, py: 2.7 });
    g.weapons.current = 'harpoon';
    g.weapons.swap = null;
    let ev = [];
    for (let i = 0; i < 30 && !ev.some((v) => v.type === 'shot'); i++) ev = stepGame(g, keys({ ...aim(), fire: true, firePressed: i % 2 === 0 }));
    expect(ev.find((v) => v.type === 'shot').hits.some((q) => q.enemy === 'tarr')).toBe(true);
    expect(e.health).toBeLessThan(h0);
  });
  it('is never past what he has to show by one hit, and gives no more than so much each time he is up', () => {
    const [g, e] = at();
    until(g, () => e.act === 'drip');
    const h = e.health;
    expect(fightHurt(e, 5000)).toBeLessThanOrEqual(F.most);
    expect(e.health).toBe(h);
    e.fight.begun = false;
    expect(e.health - fightHurt(e, 5000)).toBeCloseTo(F.phases[0] * e.max, 5);
  });
  it('whistles for more water at two thirds and at one third, and it runs off when he is down', () => {
    const [g, e] = at();
    until(g, () => e.act === null && e.onGround && !e.under);
    e.health = e.max * 0.68;
    e.fight.due = true;
    e.fight.phase = 1;
    const ev = until(g, (o) => o.some((v) => v.type === 'flood' && v.what === 'stands'));
    expect(ev.some((v) => v.type === 'flood' && v.what === 'sluice')).toBe(true);
    expect(g.water.y).toBe(5);
    expect(openSluice(g, [])).toBe(false);
    until(g, () => !e.hid && !e.fly && e.act !== 'rise');
    e.health = 0.1;
    e.fight.left = 0.1; // (what he had as he came up)
    e.fight.phase = 2;
    const p = g.player;
    Object.assign(p, { x: e.x, z: e.z + 1.2, y: 6, px: e.x, pz: e.z + 1.2, py: 6 });
    g.weapons.current = 'knife';
    g.weapons.swap = null;
    const end = until(g, (o) => {
      o.push(...stepGame(g, keys({ yaw: Math.atan2(p.x - e.x, p.z - e.z), fire: true, firePressed: true })));
      return !e.alive;
    }, 4);
    expect(end.some((v) => v.type === 'enemyDied')).toBe(true);
    until(g, (o) => o.some((v) => v.type === 'flood' && v.what === 'stands'));
    expect(g.water.y).toBe(4);
    const way = findPath(g.nav, 10, 6, 10, 11, 6, 11);
    expect(way).toBeTruthy();
    expect(F.phases.length).toBe(2);
  });
});
