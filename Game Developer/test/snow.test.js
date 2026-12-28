// The town on a cliff in the snow (Robin, 2026-12-27): the cart that carries him up, the brake, the bell and the slide,
// the bear traps, the ice axe on ice, and the trapper's fight.
import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { LEVELS } from '../src/data/levels/index.js';
import { createGame, stepGame, STEP } from '../src/sim/game.js';
import { riding } from '../src/sim/lifts.js';
import { SLIDE, TRAP } from '../src/data/snow.js';
import { FIGHTS } from '../src/data/bosses.js';
import { blockedAt } from '../src/sim/collide.js';
import { findPath } from '../src/sim/nav.js';
import { giveWeapon } from '../src/sim/weapons.js';
import { fmt, game, keys, run, yard } from './helpers.js';

const CART = [[-1.2, -0.2, -1.2, 1.2, 0, 1.2, 'planks'], [-1.2, 0, -1.2, 1.2, 1, -1.1, 'planks', 'gate']];
const lift = (o = {}) => ({ id: 'cart', way: [[0, 0.2, 20], [0, 6.2, 0]], speed: 3, fast: 6, wait: 1, boxes: CART, ...o });
const quiet = { enemies: [{ id: 'far', type: 'gunman', at: [-35, -35], face: 0, hold: true }], boxes: [], stairs: [] };

describe('the cart on the cable', () => {
  const at = (o, more = {}) => game(yard({ ...quiet, spawn: { at: [0, 20], y: 0.2, yaw: 0, then: [10, 20, 0] }, lifts: [lift(o)], ...more }));
  it('carries who stands in it to the top, smoothly, and its gate opens there', () => {
    const g = at();
    let worst = 0;
    const seen = [];
    for (let i = 0; i < 60 * 12; i++) {
      const [y, z] = [g.player.y, g.player.z];
      for (const ev of stepGame(g, keys())) if (ev.type === 'ride') seen.push(ev.what);
      worst = Math.max(worst, Math.hypot(g.player.y - y, g.player.z - z));
      if (g.lifts[0].moving) expect(riding(g)).toBe(g.lifts[0]);
    }
    console.log(`the cart: ${seen.join(', ')}; he stands at ${g.player.y.toFixed(2)} m, his longest step ${(worst * 100).toFixed(1)} cm`);
    expect(seen).toEqual(['go', 'stop']);
    expect(g.player.y).toBeCloseTo(6.2, 1);
    expect(g.player.z).toBeCloseTo(0, 1);
    expect(worst).toBeLessThan(0.08);
    expect(g.player.health).toBe(100);
    expect(g.lifts[0].boxes.find((b) => b.gate).solid).toBe(false);
  });
  it('holds him in while it moves, and the brake lets it run', () => {
    const g = at({}, { pulls: [{ id: 'brake', on: 'cart', at: [0, -1], y: 1.2, text: 'Let off the brake', fast: 'cart' }] });
    run(g, 2.5, keys({ fwd: 1, pitch: -0.9 }));
    expect(riding(g)).toBeTruthy();
    expect(g.prompt?.text).toBe('Let off the brake');
    const ev = run(g, 0.1, keys({ use: true, pitch: -0.9 }));
    expect(ev.some((e) => e.type === 'ride' && e.what === 'fast')).toBe(true);
    let t = 0;
    while (!g.lifts[0].over && t < 20) { stepGame(g, keys()); t += STEP; }
    console.log(`with the brake off it is there after ${(t + 2.6).toFixed(1)} s`);
    expect(t).toBeLessThan(6.5);
  });
  it('the other cart comes down on the same rope with the man in it', () => {
    const g = at({}, { lifts: [lift(), { ...lift({ id: 'other', twin: 'cart', way: [[5, 0.2, 20], [5, 6.2, 0]] }) }], enemies: [{ id: 'm', type: 'gunman', on: 'other', at: [0, 0], face: 180 }] });
    const m = g.enemies[0];
    expect([m.x, m.y, m.z]).toEqual([5, 6.2, 0]);
    g.player.alive = false;
    run(g, 12, keys());
    console.log(`the man in the other cart ends at ${m.x.toFixed(1)}, ${m.y.toFixed(1)}, ${m.z.toFixed(1)}`);
    expect(m.y).toBeCloseTo(0.2, 1);
    expect(m.z).toBeCloseTo(20, 0);
  });
  it('a bucket goes to and fro for ever', () => {
    const g = at({ back: true, wait: 2 });
    const seen = run(g, 40, keys()).filter((e) => e.type === 'ride').map((e) => e.what);
    expect(seen.filter((w) => w === 'stop').length).toBeGreaterThan(2);
  });
});

describe('the snow comes down', () => {
  const SLOPE = { slides: [{ id: 's', x: [-10, 10], way: [[-20, 20, 0]], text: 'Run' }], pulls: [{ id: 'bell', at: [0, 24], y: 1.5, text: 'Ring the bell', slide: 's' }] };
  const three = [{ id: 'in', type: 'gunman', at: [4, 0], hold: true, face: 0 }, { id: 'roof', type: 'gunman', at: [-6, 0], hold: true, face: 0 }, { id: 'beside', type: 'gunman', at: [20, 0], hold: true, face: 0 }];
  const roof = [{ at: [-6, 0], size: [4, 0.2, 4], y: 3, mat: 'roof' }];
  it('takes the men in the street, and spares those under a roof and beside it', () => {
    const g = game(yard({ ...quiet, ...SLOPE, spawn: { at: [0, 26], yaw: 0 }, enemies: three, boxes: roof }));
    g.player.crouch = 1;
    run(g, 0.2, keys({ use: true, crouch: true }));
    expect(g.slides[0].state).toBe('coming');
    const ev = run(g, SLIDE.wait + 6, keys({ crouch: true }));
    const alive = g.enemies.map((e) => `${e.id} ${e.alive ? 'stands' : 'is gone'}`);
    console.log(`the slide: ${alive.join(', ')}`);
    expect(g.enemies.map((e) => e.alive)).toEqual([false, true, true]);
    expect(ev.filter((e) => e.type === 'slide').map((e) => e.what)).toEqual(['run', 'over']);
  });
  it('hurts him once and carries him along, but not under a roof', () => {
    const out = game(yard({ ...quiet, ...SLOPE, spawn: { at: [0, 0], yaw: 0 } }));
    const under = game(yard({ ...quiet, ...SLOPE, spawn: { at: [-6, 0], yaw: 0 }, boxes: roof }));
    for (const g of [out, under]) {
      g.slides[0].state = 'coming';
      run(g, SLIDE.wait + 5, keys());
    }
    console.log(`the slide in the open leaves him ${out.player.health}, ${out.player.z.toFixed(1)} m on; under a roof ${under.player.health}`);
    expect(out.player.health).toBe(100 - SLIDE.hurt);
    expect(out.player.z).toBeGreaterThan(2);
    expect(under.player.health).toBe(100);
  });
  it('a blast on the ledge lets it go too', () => {
    const g = game(yard({ ...quiet, ...SLOPE, spawn: { at: [0, 30], yaw: 0 } }), { loadout: ['dynamite'] });
    g.flying.push({ id: 'x', kind: 'stick', by: 'player', x: 0, y: 0.3, z: 0, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, t: 0, fuse: 0.1, lies: true });
    run(g, 0.5, keys());
    expect(g.slides[0].state).toBe('coming');
  });
});

describe('bear traps', () => {
  const T = { ...quiet, spawn: { at: [0, 10], yaw: 0 }, traps: [{ at: [0, 6] }] };
  it('hold him where he steps in one', () => {
    const g = game(yard(T));
    const ev = run(g, 1.6, keys({ fwd: 1 }));
    expect(ev.filter((e) => e.type === 'trap').map((e) => e.by)).toEqual(['player']);
    const z = g.player.z;
    run(g, 0.5, keys({ fwd: 1, jump: true }));
    expect(g.player.z).toBeCloseTo(z, 1);
    expect(g.player.health).toBe(100 - TRAP.hurt);
    run(g, TRAP.hold, keys({ fwd: 1 }));
    expect(g.player.z).toBeLessThan(z - 1);
  });
  it('snap shut at a ball', () => {
    const g = game(yard(T));
    const pitch = -Math.atan2(g.player.eye, 4);
    run(g, 0.4, keys({ pitch }));
    run(g, 0.1, keys({ pitch, fire: true, firePressed: true }));
    expect(g.traps[0].set).toBe(false);
  });
});

describe('the ice axe', () => {
  const ICE = { ...quiet, spawn: { at: [0, 3], yaw: 0 }, boxes: [{ at: [0, -5], size: [6, 5, 10], mat: 'ice' }], ice: [{ at: [0, 0], y0: 0, y1: 5, face: 'n', wide: 2 }] };
  const armed = (level) => {
    const g = game(yard(level), { loadout: ['axe'] });
    run(g, 1, keys({ weapon: 'axe' }));
    g.weapons.current = 'axe';
    g.weapons.swap = null;
    return g;
  };
  it('climbs ice with Mouse 2 held, and with nothing else', () => {
    const g = armed(ICE);
    run(g, 3, keys({ fwd: 1 }));
    expect(g.player.y).toBeLessThan(0.1);
    const ev = run(g, 4, keys({ fwd: 1, alt: true, altPressed: false }));
    console.log(`the axe: up ${g.player.y.toFixed(1)} m of ice`);
    expect(g.player.y).toBeCloseTo(5, 1);
    expect(ev.some((e) => e.type === 'bite')).toBe(true);
    const h = armed(ICE);
    h.weapons.current = 'revolver';
    run(h, 4, keys({ fwd: 1, alt: true }));
    expect(h.player.y).toBeLessThan(0.1);
  });
  // Robin, 2026-12-28: "I also didnt figure out how to get rid of those piles of snow."
  it('digs through a drift in four blows, and E puts it into his hand before one', () => {
    const drift = { ...quiet, spawn: { at: [0, 3], yaw: 0 }, gates: [{ id: 'd', at: [0, 0], width: 3, height: 2.3, along: 'x', fall: 'snow' }] };
    const none = game(yard(drift), { loadout: [] });
    none.weapons.owned.axe = false;
    run(none, 0.6, keys({ fwd: 1 }));
    expect(none.prompt).toMatchObject({ can: false, text: 'Deep snow. An ice axe digs through it' });
    const g = game(yard(drift), { loadout: ['axe'] });
    if (!g.weapons.owned.axe) giveWeapon(g.weapons, 'axe', 0);
    run(g, 0.6, keys({ fwd: 1 }));
    expect(g.prompt).toMatchObject({ kind: 'drift', can: true, key: 'use' });
    run(g, 1, (i) => keys({ use: i === 0 }));
    expect(g.weapons.current).toBe('axe');
    expect(g.prompt).toMatchObject({ kind: 'drift', key: 'fire' });
    const ev = run(g, 4, (i) => keys({ fire: true, firePressed: i % 42 === 0, pitch: -0.4 }));
    const dug = ev.filter((e) => e.type === 'dug');
    console.log(`a drift: ${dug.length} blows, ${dug.map((e) => e.left).join(', ')} left, open: ${g.doors[0].open}`);
    expect(dug.length).toBe(4);
    expect(g.doors[0].open).toBe(true);
    run(g, 1.2, keys({ fwd: 1 }));
    expect(g.player.z).toBeLessThan(-1);
  });
  it('chops hard and hooks a man off his feet', () => {
    const man = { ...quiet, spawn: { at: [0, 3], yaw: 0 }, enemies: [{ id: 'm', type: 'gunman', at: [0, 1.4], face: 0, hold: true }] };
    const g = armed({ ...man, enemies: [{ ...man.enemies[0], at: [0, 1.2] }] });
    run(g, 0.1, keys({ alt: true, altPressed: true }));
    run(g, 0.4, keys());
    expect(g.enemies[0].down).toBeGreaterThan(0);
    const h = armed(man);
    run(h, 0.1, keys({ fire: true, firePressed: true }));
    run(h, 0.4, keys());
    expect(h.enemies[0].alive).toBe(false); // he had seen nothing
  });
});

describe('the trapper', () => {
  const posts = [{ at: [-12, -4] }, { at: [12, -4] }, { at: [0, -14] }];
  const place = () => {
    const g = game(yard({ ...quiet, spawn: { at: [0, 10], yaw: 0 }, enemies: [{ id: 'b', type: 'boss', name: 'Marten', at: [0, 0], face: 180, fight: { kind: 'snow', posts } }] }));
    return g;
  };
  it('shoots once, loads, and is gone in the snow with a trap left behind', () => {
    const g = place();
    const F = FIGHTS.snow;
    const b = g.enemies[0];
    const count = { shot: 0, reload: 0, whirl: 0 };
    let act = null;
    for (let i = 0; i < 60 * 45; i++) {
      g.player.health = 100;
      for (const ev of stepGame(g, keys())) if (ev.type === 'enemyShot') count.shot += 1;
      if (b.act !== act) {
        act = b.act;
        if (act) count[act] += 1;
      }
    }
    console.log(`the trapper in 45 s: ${count.shot} shots, loaded ${count.reload} times, gone in the snow ${count.whirl} times, ${g.traps.length} traps; ${F.shot.damage} a ball`);
    expect(count.shot).toBeGreaterThan(5);
    expect(count.reload).toBe(count.shot);
    expect(count.whirl).toBeGreaterThan(1);
    expect(g.traps.length).toBeGreaterThan(0);
    expect(g.traps.length).toBeLessThanOrEqual(F.traps);
  });
});

// Robin, 2026-12-28: "the boss was fleeing away too far ... it was kinda hard to track him down."
describe('the trapper in his den', () => {
  it('is never farther than a short walk from the man who hunts him', () => {
    const { level } = readLevel(LEVELS.find((l) => l.lifts));
    const far = [];
    for (const seed of [1, 2, 3]) {
      const g = createGame(level, { seed });
      const b = g.enemies.find((e) => e.fight);
      g.enemies = [b];
      const p = g.player;
      Object.assign(p, { x: -18.8, z: 4.4, y: 32.3, px: -18.8, pz: 4.4, py: 32.3 });
      let was = null;
      // He walks after him along the way, and never shoots.
      for (let i = 0; i < 60 * 60; i++) {
        p.health = 100;
        if (i % 30 === 0) {
          const way = findPath(g.nav, p.x, p.y, p.z, b.x, b.y, b.z, 200000);
          was = way;
          if (way) far.push(way.reduce((s, q, k) => s + Math.hypot(q[0] - (k ? way[k - 1][0] : p.x), q[1] - (k ? way[k - 1][1] : p.z)), 0));
        }
        const to = was?.find((q) => Math.hypot(q[0] - p.x, q[1] - p.z) > 0.6);
        stepGame(g, keys(to ? { fwd: Math.hypot(b.x - p.x, b.z - p.z) > 5 ? 1 : 0, yaw: Math.atan2(-(to[0] - p.x), -(to[1] - p.z)) } : {}));
      }
    }
    far.sort((a, b) => a - b);
    console.log(`the trapper hunted for three minutes: ${far[far.length >> 1].toFixed(0)} m off half the time, ${far[Math.floor(far.length * 0.95)].toFixed(0)} m or less nearly always, ${far[far.length - 1].toFixed(0)} m at the most`);
    expect(far[Math.floor(far.length * 0.95)]).toBeLessThan(28);
  });
});

// Virgil, AD, 2026-12-28: an unseen wall at the lower station struck him up out of the cart. Robin the same day: "buggy at the start".
describe('the ride up to the town', () => {
  it('nothing strikes him in the cart, wherever he stands in it', () => {
    const { level } = readLevel(LEVELS.find((l) => l.lifts));
    const most = [];
    for (const [dx, dz] of [[0, 0], [0.7, 0.8], [-0.7, -0.8]]) {
      const g = createGame(level, { seed: 1 });
      g.enemies.forEach((e) => { e.alive = false; });
      const [p, l] = [g.player, g.lifts[0]];
      Object.assign(p, { x: l.x + dx, z: l.z + dz, px: l.x + dx, pz: l.z + dz });
      let worst = 0;
      for (let i = 0; i < 55 * 60; i++) {
        const [x, y, z] = [p.x - l.x, p.y - l.y, p.z - l.z];
        stepGame(g, keys());
        worst = Math.max(worst, Math.hypot(p.x - l.x - x, p.y - l.y - y, p.z - l.z - z));
      }
      most.push(worst);
      expect(p.y).toBeGreaterThan(57);
      expect(p.health).toBe(100);
    }
    console.log(`the cable cart's ride: moved in the cart by ${most.map((m) => fmt(m, 3)).join(', ')} m at the most in one step`);
    expect(Math.max(...most)).toBeLessThan(0.05);
  });
});

describe('the town on the cliff', () => {
  const data = LEVELS.find((l) => l.lifts);
  const r = readLevel(data);
  it('is whole and playable', () => {
    if (!r.ok) console.log(`refused:\n  ${r.errors.join('\n  ')}`);
    expect(r.errors).toEqual([]);
    console.log(`${r.level.world.boxes.length} boxes, ${r.level.enemies.length} outlaws`);
  });
  it('the ride takes him from the cloud to the wheel house in about three quarters of a minute', () => {
    const g = createGame(r.level);
    for (const e of g.enemies) e.alive = false;
    let t = 0;
    while (!g.lifts[0].over && t < 90) { stepGame(g, keys()); t += STEP; }
    console.log(`the ride: ${t.toFixed(1)} s; he stands at ${[g.player.x, g.player.y, g.player.z].map((v) => v.toFixed(2)).join(', ')}`);
    expect(t).toBeGreaterThan(35);
    expect(t).toBeLessThan(60);
    run(g, 2, keys({ fwd: 1 }));
    expect(g.player.z).toBeLessThan(1); // out by the gate, on the boards
    expect(g.player.y).toBeCloseTo(r.level.foot.y, 1);
  });
  it('the ore cart takes its rider out over the roofs, into the rock and down to the hall', () => {
    const g = createGame(r.level, { seed: 3 });
    g.enemies.length = 0;
    g.pulls.find((q) => q.id === 'bell').done = true; // the bell has rung, and the slide has shaken it loose
    g.doors.find((d) => d.id === 'track-drift').open = true;
    g.doors.find((d) => d.id === 'track-drift').solid = false;
    const p = g.player;
    const l = g.lifts.find((o) => o.id === 'ore');
    const step = (more = {}) => stepGame(g, { ...keys(), yaw: p.yaw, pitch: p.pitch, ...more });
    // It waits for him, however long he is about.
    for (let i = 0; i < 120; i++) step();
    expect(l.moving).toBe(false);
    [p.x, p.y, p.z, p.yaw, p.pitch] = [l.x - 1.3, l.y - 0.5, l.z, -Math.PI / 2, -0.6];
    step();
    step();
    expect(g.prompt?.id).toBe('ride');
    step({ use: true });
    expect(p.seat).toBe('ore');
    let [t, top, turned, far, inRock] = [0, 0, 0, 0, 0];
    let was = [p.x, p.y, p.z];
    while (p.seat && t < 60) {
      const events = [];
      const yaw = p.yaw;
      stepGame(g, { ...keys(), yaw: p.yaw, pitch: 0, fwd: 1 }, STEP).forEach((e) => events.push(e));
      turned += p.yaw - yaw;
      t += STEP;
      const d = Math.hypot(p.x - was[0], p.y - was[1], p.z - was[2]);
      if (t > 1) far = Math.max(far, d);
      was = [p.x, p.y, p.z];
      top = Math.max(top, l.v);
      if (p.z > 12) expect(p.y).toBeGreaterThan(53);
      if (p.x > 20 && p.z < 1 && p.y < 55) inRock += STEP;
      expect(blockedAt(g.world, p.x, p.y + 0.02, p.z, 0.3, 1.45)?.lift ?? null, `free at ${fmt(p.x)}, ${fmt(p.y)}, ${fmt(p.z)}`).toBe(blockedAt(g.world, p.x, p.y + 0.02, p.z, 0.3, 1.45) ? 'ore' : null);
    }
    console.log(`the ore cart: ${fmt(t)} s, up to ${fmt(top)} m a second, ${fmt(inRock)} s in the rock, his look turned ${fmt((turned * 180) / Math.PI)} degrees; he stands at ${fmt(p.x)}, ${fmt(p.y)}, ${fmt(p.z)}`);
    expect(p.seat).toBe(null);
    expect(p.health).toBe(100);
    expect(Math.cos(p.yaw - Math.PI / 2)).toBeGreaterThan(0.999); // he looks along the hall, the way the cart faces
    expect(far).toBeLessThan(0.2);
    expect(p.y).toBeLessThan(42);
    // And he can walk out of it at the front.
    for (let i = 0; i < 60; i++) step({ fwd: 1 });
    expect(p.x).toBeLessThan(-9.6);
  });
});

describe('the way round the town (Robin, 2026-12-28: "Make the other levels longer")', () => {
  const r = readLevel(LEVELS.find((l) => l.lifts));
  const still = () => {
    const g = createGame(r.level, { seed: 3 });
    g.enemies.length = 0;
    return g;
  };
  const go = (g, seconds, more = {}) => {
    const all = [];
    for (let i = 0; i < seconds * 60; i++) all.push(...stepGame(g, { ...keys(), yaw: g.player.yaw, pitch: g.player.pitch, ...(i ? {} : more) }));
    return all;
  };
  const put = (g, x, y, z, yaw, pitch = 0) => Object.assign(g.player, { x, y, z, px: x, py: y, pz: z, yaw, pitch, vx: 0, vy: 0, vz: 0 });

  it('the bell brings the slide down, the slide takes the drifts along, and the ore cart is loose', () => {
    const g = still();
    const open = (id) => g.doors.find((d) => d.id === id).open;
    const ride = () => { const l = g.lifts.find((o) => o.id === 'ore'); put(g, l.x - 1.3, l.y - 0.5, l.z, -Math.PI / 2, -0.6); go(g, 0.1); return g.prompt; };
    expect(ride()).toMatchObject({ id: 'ride', can: false });
    const bell = g.pulls.find((q) => q.id === 'bell');
    put(g, bell.x, 58.3, bell.z - 1.2, Math.PI, 0);
    go(g, 0.1);
    expect(g.prompt?.id).toBe('bell');
    expect([open('drift'), open('track-drift')]).toEqual([false, false]);
    go(g, 14, { use: true });
    expect([open('drift'), open('track-drift')]).toEqual([true, true]);
    expect(ride()).toMatchObject({ id: 'ride', can: true });
  });

  it('whoever drops to the streets without the first key comes up through the mine: its gate has a bolt on the inside, and none outside', () => {
    const g = still();
    const gate = g.doors.find((d) => d.id === 'mine-gate');
    put(g, 14.2, 58, -23.4, 0, 0);
    go(g, 0.1);
    expect(g.prompt).toMatchObject({ kind: 'door', can: false });
    put(g, 14.4, 58, -25.6, Math.PI, 0);
    go(g, 0.1);
    expect(g.prompt?.id).toBe('bolt');
    go(g, 0.2, { use: true });
    expect(gate.open).toBe(true);
  });
});

describe('off the edge of the town', () => {
  it('is the end of the try, from every terrace: nobody lies alive at the foot of the cliff', () => {
    const data = LEVELS.find((l) => l.id === 'silver-stair');
    const { level } = readLevel(data);
    const over = [];
    for (const from of [[18.3, 33.1, 38.8], [0, 32.5, 36], [30, 50, 12], [0, 58, -2]]) for (let a = 0; a < 12; a++) {
      const g = createGame(level, { seed: 1 });
      for (const e of g.enemies) Object.assign(e, { alive: false, state: 'dead' });
      const p = g.player;
      Object.assign(p, { x: from[0], y: from[1], z: from[2], px: from[0], py: from[1], pz: from[2] });
      for (let s = 0; s < 60 * 8 && p.alive; s++) stepGame(g, keys({ fwd: 1, sprint: true, yaw: (a * Math.PI) / 6, jump: s % 40 === 0 }), STEP);
      over.push(!p.alive ? 'fell' : p.y > 30 ? 'up' : 'alive below');
    }
    const n = (what) => over.filter((o) => o === what).length;
    console.log(`Silver Stair, running at the edge 48 times: ${n('fell')} fell and were gone, ${n('up')} still up in the town`);
    expect(n('alive below')).toBe(0);
    expect(n('fell')).toBeGreaterThan(8);
    expect(readLevel({ ...data, land: { ...data.land, low: -8 } }).ok).toBe(false);
  });
});
