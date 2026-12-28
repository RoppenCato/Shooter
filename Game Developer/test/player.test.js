import { describe, expect, it } from 'vitest';
import { PLAYER as P } from '../src/data/player.js';
import { yard, game, run, keys, fmt } from './helpers.js';

// The felt numbers of moving: every one printed, so a change to data/player.js is read here before Robin plays it.
describe('the player moves', () => {
  const level = yard();

  it('runs, sprints and crouches at the speeds in the table', () => {
    const out = {};
    for (const [name, k] of [['run', {}], ['sprint (Shift)', { sprint: true }], ['crouch (Ctrl)', { crouch: true }]]) {
      const g = game(level);
      run(g, 1, keys({ fwd: 1, yaw: Math.PI / 2, ...k })); // west, along the open yard
      const x0 = g.player.x;
      run(g, 2, keys({ fwd: 1, yaw: Math.PI / 2, ...k }));
      out[name] = (x0 - g.player.x) / 2;
    }
    console.log(`player: run ${fmt(out.run)} m/s, sprint ${fmt(out['sprint (Shift)'])} m/s, crouch ${fmt(out['crouch (Ctrl)'])} m/s`);
    expect(out.run).toBeCloseTo(P.runSpeed, 1);
    expect(out['sprint (Shift)']).toBeCloseTo(P.sprintSpeed, 1);
    expect(P.sprintSpeed).toBeGreaterThan(P.runSpeed * 1.25);
    expect(out['crouch (Ctrl)']).toBeCloseTo(P.crouchSpeed, 1);
  });

  it('Shift sprints forward only, not crouched, not with a crate, and not begun in the air (Robin, 2026-12-27)', () => {
    const fast = (k, change = () => {}) => {
      const g = game(level);
      change(g);
      run(g, 1, keys({ fwd: 1, yaw: Math.PI / 2, sprint: true, ...k }));
      return g.player.speed;
    };
    expect(fast({})).toBeCloseTo(P.sprintSpeed, 1);
    expect(fast({ strafe: 1 })).toBeCloseTo(P.sprintSpeed, 1);
    expect(fast({ fwd: -1 })).toBeCloseTo(P.runSpeed, 1);
    expect(fast({ fwd: 0, strafe: 1 })).toBeCloseTo(P.runSpeed, 1);
    expect(fast({ crouch: true })).toBeCloseTo(P.crouchSpeed, 1);
    expect(fast({}, (g) => (g.player.burden = 0.3))).toBeLessThan(P.runSpeed);
    // A jump out of a run stays a run's jump; out of a sprint it carries further.
    const far = (before) => {
      const g = game(level);
      run(g, 0.5, keys({ fwd: 1, yaw: Math.PI / 2, sprint: before }));
      const x0 = g.player.x;
      let land = null;
      run(g, 1.2, (i) => keys({ fwd: 1, yaw: Math.PI / 2, jump: i === 0, sprint: before || i > 3 }), (ev) => {
        if (land === null && ev.some((e) => e.type === 'land')) land = x0 - g.player.x;
      });
      return land;
    };
    console.log(`player: a jump out of a run carries ${fmt(far(false))} m, out of a sprint ${fmt(far(true))} m`);
    expect(far(false)).toBeLessThan(P.runSpeed * 0.72);
    expect(far(true)).toBeGreaterThan(far(false) * 1.25);
  });

  it('reaches full speed and stops quickly', () => {
    const g = game(level);
    let tUp = 0;
    run(g, 1, keys({ fwd: 1, yaw: Math.PI / 2 }), (_, i) => {
      if (!tUp && g.player.speed > P.runSpeed * 0.98) tUp = (i + 1) / 60;
    });
    let tStop = 0;
    run(g, 1, keys({ yaw: Math.PI / 2 }), (_, i) => {
      if (!tStop && g.player.speed < 0.05) tStop = (i + 1) / 60;
    });
    console.log(`player: full speed after ${fmt(tUp)} s, stopped ${fmt(tStop)} s after letting go`);
    expect(tUp).toBeLessThan(0.2);
    expect(tStop).toBeLessThan(0.2);
  });

  it('jumps about a metre and gets onto a crate-high block', () => {
    const g = game(level);
    let top = 0;
    let air = 0;
    run(g, 1.5, (i) => keys({ jump: i === 5 }), () => {
      top = Math.max(top, g.player.y);
      if (!g.player.onGround) air += 1 / 60;
    });
    console.log(`player: a jump rises ${fmt(top)} m and lasts ${fmt(air)} s`);
    expect(top).toBeGreaterThan(0.95);
    expect(top).toBeLessThan(1.2);
    // Onto the 0.9 m block at (-20, 20): walk west along z = 20 from x = -15 and jump just before it.
    const h = game(yard({ spawn: { at: [-16, 20], yaw: 90 } }));
    run(h, 1.2, (i) => keys({ fwd: i < 38 ? 1 : 0, yaw: Math.PI / 2, jump: i === 14 }));
    console.log(`player: after a running jump at the 0.9 m block he stands at y = ${fmt(h.player.y)}, x = ${fmt(h.player.x)}`);
    expect(h.player.y).toBeCloseTo(0.9, 2);
  });

  it('crouches under a beam, cannot stand up under it, and stands again in the open', () => {
    const g = game(yard({ spawn: { at: [-20, 4], yaw: 0 } }));
    run(g, 0.5, keys({ fwd: 1 }));
    console.log(`player: standing, the beam stops him at z = ${fmt(g.player.z)}`);
    expect(g.player.z).toBeGreaterThan(2.2);
    run(g, 1.0, keys({ fwd: 1, crouch: true }));
    expect(g.player.z).toBeLessThan(1.5);
    expect(g.player.h).toBeCloseTo(P.crouchHeight, 2);
    run(g, 0.3, keys({})); // let go of Ctrl under the beam
    console.log(`player: under the beam with Ctrl let go he stays down: height ${fmt(g.player.h)} m, eye ${fmt(g.player.eye)} m`);
    expect(g.player.crouching).toBe(true);
    run(g, 2.2, keys({ fwd: 1 }));
    run(g, 0.4, keys({}));
    console.log(`player: out the far side (z = ${fmt(g.player.z)}) he stands: height ${fmt(g.player.h)} m`);
    expect(g.player.crouching).toBe(false);
    expect(g.player.h).toBeCloseTo(P.standHeight, 2);
  });

  it('is heard running, further off sprinting, not heard crouched or standing', () => {
    const noise = (k) => {
      const g = game(level);
      run(g, 0.5, keys({ fwd: 1, yaw: Math.PI / 2, ...k }));
      return g.player.noise;
    };
    const n = { run: noise({}), crouch: noise({ crouch: true }), sprint: noise({ sprint: true }), still: noise({ fwd: 0 }) };
    console.log(`player: heard at ${n.run} m running, ${n.crouch} m crouching, ${n.sprint} m sprinting, ${n.still} m standing`);
    expect(n.run).toBe(P.noiseRun);
    expect(n.sprint).toBeGreaterThan(n.run);
    expect(n.crouch).toBe(0);
    expect(n.still).toBe(0);
  });

  it('a long fall hurts and a short one does not', () => {
    const fall = (from) => {
      const g = game(yard({ spawn: { at: [5, 30], yaw: 0, y: from } }));
      const ev = run(g, 2.5, keys({}));
      return { hurt: 100 - g.player.health, speed: ev.find((e) => e.type === 'land')?.speed ?? 0 };
    };
    const a = fall(2.5);
    const b = fall(7);
    console.log(`player: a fall of 2.5 m lands at ${fmt(a.speed, 1)} m/s and costs ${a.hurt}; 7 m lands at ${fmt(b.speed, 1)} m/s and costs ${b.hurt}`);
    expect(a.hurt).toBe(0);
    expect(b.hurt).toBeGreaterThan(5);
  });

  it('a landing says what he came down on', () => {
    const on = (x) => {
      const g = game(yard({ spawn: { at: [5, 30], yaw: 0 }, props: [{ kind: 'hay', at: [9, 30] }] }));
      Object.assign(g.player, { x, px: x, y: 2.5, py: 2.5, onGround: false });
      return run(g, 1.5, keys({})).find((e) => e.type === 'land')?.mat;
    };
    expect(on(9)).toBe('hay');
    expect(on(5)).toBe('ground');
  });
});

// Robin, 2026-12-28: "It was also a bit buggy with where i could jump or not. Like I could sometimes jump on top of things, but
// i couldnt jump fences to reach lower areas." A rail was 1.05 m high and the jump 1.00.
describe('over what is chest high', () => {
  const wall = (high, more = {}) => yard({ boxes: [{ at: [0, 20], size: [10, high, 0.1], mat: 'wood', how: 'rail' }], stairs: [], ...more });
  const at = (level) => {
    const g = game(level);
    let over = 0;
    run(g, 2.2, (i) => keys({ fwd: 1, jump: i === 98 }), (ev) => { for (const e of ev) if (e.type === 'over') over += 1; });
    return { z: g.player.z, y: g.player.y, over };
  };
  it('he gets over every fence up to 1.4 m with one jump, and over none that is higher', () => {
    const row = [0.6, 0.95, 1.05, 1.2, 1.4, 1.6, 2].map((h) => [h, at(wall(h)).z < 19.5]);
    console.log(`over a fence: ${row.map(([h, o]) => `${h} m ${o ? 'yes' : 'no'}`).join(', ')}`);
    expect(row.map((r) => r[1])).toEqual([true, true, true, true, true, false, false]);
  });
  it('without a jump, or with a jump along it, he stays where he is', () => {
    const g = game(wall(1.05));
    run(g, 2.5, keys({ fwd: 1 }));
    expect(g.player.z).toBeGreaterThan(20);
    const h = game(wall(1.05));
    run(h, 1.6, keys({ fwd: 1 }));
    run(h, 1, (i) => keys({ fwd: 1, yaw: Math.PI / 2 - 0.2, jump: i === 5 }));
    expect(h.player.z).toBeGreaterThan(20);
  });
  it('he comes to stand on a block of 1.4 m', () => {
    const g = game(yard({ boxes: [{ at: [0, 18], size: [6, 1.4, 4], mat: 'floor' }], stairs: [] }));
    run(g, 2.4, (i) => keys({ fwd: i < 128 ? 1 : 0, jump: i === 98 }));
    expect(g.player.y).toBeCloseTo(1.4, 2);
  });
  // Robin, 2026-12-28: "a bit buggy with where i could jump or not ... i couldnt jump fences to reach lower areas".
  it('from a gallery with a rail he gets down where there is ground within a floor, and is held over a deep drop', () => {
    const got = [3, 8].map((high) => {
      const g = game(yard({ boxes: [
        { at: [0, 26], size: [8, 0.3, 12], y: high - 0.3, mat: 'floor' },
        { at: [0, 20.1], size: [8, 1, 0.1], y: high, mat: 'wood' },
        { at: [0, 20.1], size: [8, 0.7, 0.1], y: high + 1, mat: 'wood', how: 'air' },
      ], stairs: [] }));
      Object.assign(g.player, { y: high, py: high });
      run(g, 3.5, (i) => keys({ fwd: 1, jump: i === 98 }));
      return [high, g.player.y < 0.1, g.player.health];
    });
    console.log(`a rail on a gallery: ${got.map(([h, o, l]) => `${h} m up ${o ? `over, ${l} health` : 'held'}`).join(', ')}`);
    expect(got.map((q) => q[1])).toEqual([true, false]);
    expect(got[0][2]).toBeGreaterThan(90);
  });
  it('through a broken window he goes with his head down, and stands up behind it', () => {
    const g = game(yard({ boxes: [{ at: [0, 20], size: [10, 1.1, 0.3], mat: 'planks' }, { at: [0, 20], size: [10, 1.2, 0.3], y: 2.5, mat: 'planks' }], stairs: [] }));
    let low = 9;
    run(g, 2.8, (i) => keys({ fwd: 1, jump: i === 98 }), () => { if (Math.abs(g.player.z - 20) < 0.3) low = Math.min(low, g.player.h); });
    expect(g.player.z).toBeLessThan(19);
    expect(low).toBeLessThan(1.45);
    expect(g.player.h).toBeCloseTo(P.standHeight, 2);
  });
  it('a wall nobody sees on top of a rail still holds him', () => {
    const level = yard({ boxes: [{ at: [0, 20], size: [10, 1, 0.1], mat: 'wood', how: 'rail' }, { at: [0, 20], size: [10, 2, 0.1], y: 1, mat: 'wood', how: 'air' }], stairs: [] });
    expect(at(level).z).toBeGreaterThan(20);
  });
});
