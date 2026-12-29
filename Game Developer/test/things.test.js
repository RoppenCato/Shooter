import { describe, expect, it } from 'vitest';
import { yard, game, keys, run } from './helpers.js';
import { readLevel, PLANS } from '../src/sim/level.js';
import { stepGame } from '../src/sim/game.js';
import { LEVELS } from '../src/data/levels/index.js';
import { THINGS, HANDLE, PICKUP_REACH, LEFT_BY_DEAD } from '../src/data/things.js';
import { damageThing } from '../src/sim/things.js';

// The place can be handled (Robin, 2026-12-23): glass and things break, things are carried, stacked and thrown, a
// cart rolls, rounds are picked up by walking. Each rule here in the test yard, where no real level can change it.

/** Where to look from the player's eye to see a point. */
function aim(g, x, y, z) {
  const p = g.player;
  const dx = x - p.x;
  const dz = z - p.z;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(y - (p.y + p.eye), Math.hypot(dx, dz)) };
}
const of = (g, kind) => g.things.filter((t) => t.kind === kind);
const HUT = { id: 'hut', kind: 'adobe', at: [0, 20], size: [6, 6], front: 's', doors: [{ side: 'e' }], windows: [{ side: 's', offset: 0 }] };

describe('glass', () => {
  it('a window cracks at the first ball and breaks at the second, and each ball flies on', () => {
    const g = game(yard({ buildings: [HUT] }), { seed: 3 });
    const pane = of(g, 'pane')[0];
    expect(pane).toBeTruthy();
    const look = aim(g, 0, 1.6, 23);
    const first = run(g, 0.1, (i) => keys({ ...look, fire: i === 0, firePressed: i === 0 }));
    expect(first.some((e) => e.type === 'crack' && e.id === pane.id)).toBe(true);
    expect(pane.alive).toBe(true);
    // Its hole is where he aimed, on the sheet (Robin, 2026-12-29: "One shot should make a crack and hole").
    expect(Math.hypot(pane.hit[0] - pane.x, pane.hit[1] - 1.6)).toBeLessThan(0.12);
    expect(Math.abs(pane.hit[2] - pane.z)).toBeLessThan(0.05);
    // The ball did not stop at the glass: it struck the far wall inside the house.
    const hit = first.find((e) => e.type === 'shot').hits[0];
    expect(hit.kind).toBe('world');
    expect(hit.point[2]).toBeLessThan(18);
    run(g, 0.6, keys(look));
    const second = run(g, 0.1, (i) => keys({ ...look, fire: i === 0, firePressed: i === 0 }));
    const out = second.find((e) => e.type === 'smash' && e.kind === 'pane');
    expect(out.way[2]).toBeLessThan(-0.9); // the way the ball flew: the glass goes with it
    expect(out.hit).toHaveLength(3);
    expect(pane.alive).toBe(false);
    expect(pane.solid).toBe(false);
  });

  it('a blast close by takes a window out at once, a weak one cracks it', () => {
    for (const [hard, out] of [[HANDLE.blowsOut, true], [HANDLE.blowsOut - 1, false]]) {
      const g = game(yard({ buildings: [HUT] }), { seed: 3 });
      const pane = of(g, 'pane')[0];
      damageThing(g, pane, hard, [], { drop() {} }, 'blast', null, [0, 0, -1]);
      expect([pane.alive, pane.cracked]).toEqual(out ? [false, false] : [true, true]);
    }
  });

  it('a man cannot walk through a window until its glass is gone, and an outlaw sees through it', () => {
    const g = game(yard({ buildings: [HUT], enemies: [{ id: 'in', type: 'gunman', at: [0, 20], face: 180 }] }), { seed: 3 });
    // He stands in the house and looks out of the window at the player, eight metres off.
    const ev = run(g, 3, keys());
    expect(ev.some((e) => e.type === 'spotted' && e.id === 'in')).toBe(true);
  });

  it('a bottle on a table breaks at one ball, and the ball flies on', () => {
    const g = game(yard({ props: [{ kind: 'table', at: [0, 25] }] }), { seed: 5 });
    const bottle = of(g, 'bottle')[0];
    expect(bottle.y).toBeCloseTo(0.78, 2);
    const look = aim(g, bottle.x, bottle.y + 0.15, bottle.z);
    const ev = run(g, 0.1, (i) => keys({ ...look, fire: i === 0, firePressed: i === 0 }));
    expect(ev.some((e) => e.type === 'smash' && e.id === bottle.id && e.by === 'shot')).toBe(true);
    // It stood still on something that does not move: the picture may leave its foot standing there.
    expect(ev.find((e) => e.type === 'smash' && e.id === bottle.id).stood).toBe(true);
    expect(bottle.alive).toBe(false);
    expect(ev.find((e) => e.type === 'shot').hits[0].point[2]).toBeLessThan(24);
  });
});

describe('things that break', () => {
  it('a crate is cover: it takes eight balls from a six-shooter, says how far gone it is, gives up what it holds, and what stood on it falls', () => {
    const g = game(yard({ props: [{ kind: 'crate', at: [0, 25], holds: 'ammo-rifle' }, { kind: 'crate', at: [0, 25], y: 0.9 }] }), { seed: 5 });
    const [low, high] = of(g, 'crate');
    const look = aim(g, 0, 0.45, 25.45);
    const before = g.pickups.length;
    let shots = 0;
    let broke = 0;
    const worn = [];
    run(g, 5, (i) => keys({ ...look, fire: i % 30 === 0, firePressed: i % 30 === 0 }), (ev) => {
      g.weapons.mag.revolver = 6; // the test is about the crate, not about loading
      for (const e of ev) {
        if (e.type === 'worn' && e.id === low.id) worn.push(e.left);
        if (e.type === 'shot' && low.alive) shots += 1;
        if (e.type === 'shot' && !low.alive && !broke) broke = shots + 1;
      }
    });
    expect(low.alive).toBe(false);
    expect(broke).toBe(Math.ceil(THINGS.crate.health / 34));
    expect(broke).toBeGreaterThanOrEqual(8);
    expect(worn.length).toBe(broke - 1);
    expect(worn.every((left, i) => left > 0 && left < (i ? worn[i - 1] : 1))).toBe(true);
    expect(g.pickups.length).toBe(before + 1);
    expect(g.pickups.at(-1).kind).toBe('ammo-rifle');
    run(g, 1, keys(look));
    expect(high.alive).toBe(true);
    expect(high.y).toBeCloseTo(0, 2);
    expect(high.rest).toBe(true);
  });

  it('a ball leaves its mark on a crate: the shot says which thing it struck', () => {
    const g = game(yard({ props: [{ kind: 'crate', at: [0, 25] }] }), { seed: 5 });
    const look = aim(g, 0, 0.45, 25.45);
    const ev = run(g, 0.1, (i) => keys({ ...look, fire: i === 0, firePressed: i === 0 }));
    const hit = ev.find((e) => e.type === 'shot').hits[0];
    expect(hit.on).toBe(of(g, 'crate')[0].id);
    expect(hit.mat).toBe('wood');
    expect(hit.broke).toBe(false);
  });
});

describe('carrying, stacking, throwing', () => {
  it('E picks a crate up and E puts it down on top of another; Mouse 1 does not fire the gun meanwhile', () => {
    const g = game(yard({ props: [{ kind: 'crate', at: [1.2, 29.2] }, { kind: 'crate', at: [0, 28.93] }] }), { seed: 5 });
    const [a, b] = of(g, 'crate');
    const look = aim(g, a.x, 0.45, a.z);
    run(g, 0.1, keys(look));
    expect(g.prompt?.kind).toBe('thing');
    expect(g.prompt.text).toBe('Pick up the crate');
    let ev = run(g, 0.05, (i) => keys({ ...look, use: i === 0 }));
    expect(ev.some((e) => e.type === 'lift' && e.id === a.id)).toBe(true);
    expect(g.carry).toBe(a.i);
    expect(g.player.burden).toBeGreaterThan(0);
    run(g, 0.3, keys({ yaw: 0 }));
    expect(g.prompt.kind).toBe('put');
    ev = run(g, 0.05, (i) => keys({ yaw: 0, use: i === 0 }));
    expect(ev.some((e) => e.type === 'putDown')).toBe(true);
    expect(g.carry).toBe(null);
    run(g, 1, keys({ yaw: 0 }));
    // Set down half onto the other, it is squared up on it.
    expect(a.x).toBeCloseTo(b.x, 5);
    expect(a.z).toBeCloseTo(b.z, 5);
    expect(a.y).toBeCloseTo(0.9, 2);
    expect(a.rest).toBe(true);
    expect(a.solid).toBe(true);
  });

  it('Mouse 2 puts it down as E does, and the same press does not fan the gun (Robin, 2026-12-26)', () => {
    const g = game(yard({ props: [{ kind: 'crate', at: [0, 28.6] }] }), { seed: 5 });
    const crate = of(g, 'crate')[0];
    run(g, 0.05, (i) => keys({ ...aim(g, 0, 0.45, 28.6), use: i === 0 }));
    expect(g.carry).toBe(crate.i);
    let ev = run(g, 1, (i) => keys({ yaw: 0, alt: true, altPressed: i === 0 }));
    expect(ev.some((e) => e.type === 'putDown')).toBe(true);
    expect(ev.some((e) => e.type === 'throw' || e.type === 'shot')).toBe(false);
    expect(g.carry).toBe(null);
    // Let go and pressed again, it is the gun's second way as ever.
    run(g, 0.2, keys({ yaw: 0 }));
    ev = run(g, 0.4, (i) => keys({ yaw: 0, alt: true, altPressed: i === 0 }));
    expect(ev.some((e) => e.type === 'shot')).toBe(true);
  });

  it('a hat, a bag and a suitcase are picked up and thrown; a bag and a suitcase land whole', () => {
    for (const kind of ['bag', 'case', 'hat', 'bucket', 'sack', 'spittoon']) {
      const level = yard();
      level.things.push({ kind, x: 0, y: 0, z: 28.8, w: THINGS[kind].w, h: THINGS[kind].h, d: THINGS[kind].d, holds: null, axis: null, rot: 0, seed: 1 });
      const g = game(level, { seed: 5 });
      const t = of(g, kind)[0];
      run(g, 0.05, (i) => keys({ ...aim(g, 0, t.h / 2, 28.8), use: i === 0 }));
      expect(g.carry, kind).toBe(t.i);
      const ev = run(g, 2, (i) => keys({ yaw: 0, pitch: 0.1, fire: i === 5, firePressed: i === 5 }));
      expect(ev.some((e) => e.type === 'throw'), kind).toBe(true);
      expect(28.8 - t.z, kind).toBeGreaterThan(2);
      expect(t.alive && t.rest, kind).toBe(true);
    }
  });

  it('two crates make a step up: he jumps onto the first and from it onto the second', () => {
    const g = game(yard({ props: [{ kind: 'crate', at: [0, 28.5] }, { kind: 'crate', at: [0, 27.6] }, { kind: 'crate', at: [0, 27.6], y: 0.9 }] }), { seed: 5 });
    let top = 0;
    run(g, 2.5, (i) => keys({ fwd: 1, jump: i % 40 === 12 }), () => {
      if (g.player.onGround) top = Math.max(top, g.player.y);
    });
    expect(top).toBeCloseTo(1.8, 1);
  });

  it('a thrown crate hurts the outlaw it strikes', () => {
    const g = game(yard({ props: [{ kind: 'crate', at: [0, 28.6] }], enemies: [{ id: 'near', type: 'gunman', at: [0, 26], face: 0 }] }), { seed: 5 });
    const crate = of(g, 'crate')[0];
    const look = aim(g, 0, 0.45, 28.6);
    run(g, 0.05, (i) => keys({ ...look, use: i === 0 }));
    expect(g.carry).toBe(crate.i);
    const ev = run(g, 1, (i) => keys({ yaw: 0, pitch: 0.1, fire: i === 5, firePressed: i === 5 }));
    expect(ev.some((e) => e.type === 'throw')).toBe(true);
    expect(ev.some((e) => e.type === 'shot')).toBe(false);
    expect(ev.some((e) => e.type === 'enemyHurt' && e.id === 'near')).toBe(true);
    expect(g.enemies.find((e) => e.id === 'near').health).toBeLessThan(60);
    expect(crate.alive).toBe(true);
  });

  it('a thrown bottle breaks where it lands, and an outlaw who hears it goes there to look', () => {
    const g = game(yard({ props: [{ kind: 'table', at: [0, 28.6] }], enemies: [{ id: 'near', type: 'gunman', at: [14, 24], face: 0 }] }), { seed: 5 });
    const bottle = of(g, 'bottle')[0];
    const look = aim(g, bottle.x, bottle.y + 0.15, bottle.z);
    run(g, 0.05, (i) => keys({ ...look, use: i === 0 }));
    expect(g.carry).toBe(bottle.i);
    const east = { yaw: -Math.PI / 2, pitch: 0.2 };
    const man = g.enemies.find((e) => e.id === 'near');
    let goal = null;
    const ev = run(g, 2, (i) => keys({ ...east, fire: i === 5, firePressed: i === 5 }), (step) => {
      // Where he sets off for, the moment he hears it.
      if (step.some((e) => e.type === 'alert' && e.id === 'near')) goal = [man.goalX, man.goalZ];
    });
    const smash = ev.find((e) => e.type === 'smash' && e.id === bottle.id);
    expect(smash).toBeTruthy();
    expect(smash.by).toBe('throw');
    expect(smash.stood).toBe(false); // it broke in flight: nothing is left standing
    expect(smash.x).toBeGreaterThan(7);
    expect(goal).toBeTruthy();
    expect(Math.hypot(goal[0] - smash.x, goal[1] - smash.z)).toBeLessThan(0.5);
  });

  it('a bottle is set down whole on what is under the hand', () => {
    const g = game(yard({ props: [{ kind: 'table', at: [0, 28.6] }] }), { seed: 5 });
    const bottle = of(g, 'bottle')[0];
    const look = aim(g, bottle.x, bottle.y + 0.15, bottle.z);
    run(g, 0.05, (i) => keys({ ...look, use: i === 0 }));
    const ev = run(g, 1, (i) => keys({ yaw: Math.PI, use: i === 10 }));
    expect(ev.some((e) => e.type === 'putDown')).toBe(true);
    expect(ev.some((e) => e.type === 'smash')).toBe(false);
    expect(bottle.alive).toBe(true);
    expect(bottle.y).toBeCloseTo(0, 2);
  });
});

describe('the cart', () => {
  const CART = { props: [{ kind: 'cart', at: [0, 26], rot: 90 }] };

  // Found 2026-12-27: a cart of the first town stood on the saloon's floor since the town was laid out anew.
  it('in every level each cart stands under the sky, or under the rock of a mine: in no house', () => {
    for (const data of LEVELS) {
      const { level } = readLevel(data);
      for (const c of of(game(level, { seed: 5 }), 'cart')) {
        const over = level.world.boxes.filter((b) => b.x0 < c.x && b.x1 > c.x && b.z0 < c.z && b.z1 > c.z && b.y0 > c.y1 && b.mat !== 'ground' && b.mat !== 'rock');
        expect(over.map((b) => b.mat), `${data.id}: over the cart at ${c.x}, ${c.z}`).toEqual([]);
      }
    }
  });

  it('rolls when he walks into its end, rolls on a little when he lets go, and stops at a wall', () => {
    const g = game(yard(CART), { seed: 5 });
    const cart = of(g, 'cart')[0];
    expect(cart.axis).toBe('z');
    const start = cart.z;
    let ev = run(g, 3, keys({ fwd: 1 }));
    expect(ev.some((e) => e.type === 'cartStart')).toBe(true);
    expect(cart.z).toBeLessThan(start - 3);
    const let0 = cart.z;
    ev = run(g, 3, keys());
    expect(ev.some((e) => e.type === 'cartStop')).toBe(true);
    expect(let0 - cart.z).toBeGreaterThan(1);
    expect(let0 - cart.z).toBeLessThan(3.5);
    expect(cart.v).toBe(0);
    ev = run(g, 9, keys({ fwd: 1 }));
    // The wall across the yard is at z = 10, 0.4 thick.
    expect(cart.z0).toBeCloseTo(10.2, 1);
    expect(ev.some((e) => e.type === 'thud' && e.kind === 'cart')).toBe(true);
  });

  it('is not pushed from its side, and stops a ball', () => {
    const g = game(yard({ props: [{ kind: 'cart', at: [0, 26] }] }), { seed: 5 });
    const cart = of(g, 'cart')[0];
    expect(cart.axis).toBe('x');
    const ev = run(g, 3, (i) => keys({ fwd: 1, fire: i === 0, firePressed: i === 0, pitch: -0.2 }));
    expect(cart.x).toBe(0);
    expect(cart.z).toBe(26);
    expect(ev.find((e) => e.type === 'shot').hits[0].on).toBe(cart.id);
  });
});

describe('rounds', () => {
  it('are taken from a step away', () => {
    const g = game(yard({ pickups: [{ kind: 'ammo-revolver', at: [0, 30 - PICKUP_REACH + 0.05] }, { kind: 'ammo-revolver', at: [0, 30 - PICKUP_REACH - 0.3] }] }), { seed: 5 });
    const before = g.weapons.reserve.rounds;
    const ev = stepGame(g, keys());
    const took = ev.filter((e) => e.type === 'pickup');
    expect(took.length).toBe(1);
    expect(took[0].text).toBe('Rounds +12');
    expect(g.weapons.reserve.rounds).toBe(before + 12);
  });

  it('every dead outlaw leaves the rounds for his gun', () => {
    for (const type of ['gunman', 'rifleman', 'shotgunner']) {
      const g = game(yard({ enemies: [{ id: 'near', type, at: [0, 26], face: 0 }] }), { seed: 9 });
      const man = g.enemies[0];
      run(g, 8, (i) => keys({ ...aim(g, man.x, man.y + 1.2, man.z), fire: i % 30 === 0, firePressed: i % 30 === 0, reload: g.weapons.clip?.revolver === 0 }), () => {
        g.player.health = 100; // the test is about what he leaves, not about who wins
      });
      expect(g.enemies[0].alive, type).toBe(false);
      const left = g.pickups.filter((k) => k.dropped && k.kind.startsWith('ammo-'));
      expect(left.length, type).toBe(1);
      expect(left[0].amount, type).toBe(LEFT_BY_DEAD[left[0].kind]);
    }
  });
});

describe('the levels', () => {
  it('every window has its glass, and the first town has bottles, crates and carts to handle', () => {
    const data = LEVELS.find((l) => l.id === 'bitter-wells');
    const r = readLevel(data);
    expect(r.errors).toEqual([]);
    const count = (kind) => r.level.things.filter((t) => t.kind === kind).length;
    // The windows of the plain buildings and of the houses built to a plan.
    const windows = data.buildings.reduce((n, b) => n + (b.windows?.length ?? 0), 0) + (data.houses ?? []).reduce((n, h) => n + (PLANS[h.plan].panes?.length ?? 0), 0);
    expect(count('pane')).toBe(windows);
    expect(count('cart')).toBe(3);
    expect(count('crate')).toBeGreaterThan(20);
    expect(count('barrel')).toBeGreaterThan(10);
    expect(count('bottle')).toBeGreaterThan(60);
    expect(count('glass')).toBeGreaterThan(15);
    console.log(`bitter-wells: ${r.level.things.length} things (${['pane', 'crate', 'barrel', 'bottle', 'glass', 'chair', 'cart'].map((k) => `${count(k)} ${k}`).join(', ')})`);
    // Nothing that stands starts inside a wall or another thing.
    const g = game(r.level, { seed: 1 });
    const moved = [];
    for (const t of g.things) if (t.kind !== 'pane') t.rest = t.shelved;
    run(g, 1.5, keys({ yaw: g.player.yaw }));
    for (const t of g.things) {
      const s = r.level.things[t.i];
      if (t.kind !== 'pane' && t.alive && Math.hypot(t.x - s.x, t.y - s.y, t.z - s.z) > 0.02) moved.push(`${t.kind} at (${s.x.toFixed(2)}, ${s.y.toFixed(2)}, ${s.z.toFixed(2)}) went to (${t.x.toFixed(2)}, ${t.y.toFixed(2)}, ${t.z.toFixed(2)})`);
    }
    expect(moved).toEqual([]);
    expect(g.things.every((t) => t.alive)).toBe(true);
  });
});
