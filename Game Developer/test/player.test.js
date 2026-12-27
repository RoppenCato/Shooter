import { describe, expect, it } from 'vitest';
import { PLAYER as P } from '../src/data/player.js';
import { yard, game, run, keys, fmt } from './helpers.js';

// The felt numbers of moving: every one printed, so a change to data/player.js is read here before Robin plays it.
describe('the player moves', () => {
  const level = yard();

  it('runs, sneaks and crouches at the speeds in the table', () => {
    const out = {};
    for (const [name, k] of [['run', {}], ['sneak (Shift)', { sneak: true }], ['crouch (Ctrl)', { crouch: true }]]) {
      const g = game(level);
      run(g, 1, keys({ fwd: 1, yaw: Math.PI / 2, ...k })); // west, along the open yard
      const x0 = g.player.x;
      run(g, 2, keys({ fwd: 1, yaw: Math.PI / 2, ...k }));
      out[name] = (x0 - g.player.x) / 2;
    }
    console.log(`player: run ${fmt(out.run)} m/s, sneak ${fmt(out['sneak (Shift)'])} m/s, crouch ${fmt(out['crouch (Ctrl)'])} m/s`);
    expect(out.run).toBeCloseTo(P.runSpeed, 1);
    expect(out['sneak (Shift)']).toBeCloseTo(P.sneakSpeed, 1);
    expect(out['crouch (Ctrl)']).toBeCloseTo(P.crouchSpeed, 1);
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

  it('is heard running, hardly heard crouching, not heard sneaking or standing', () => {
    const noise = (k) => {
      const g = game(level);
      run(g, 0.5, keys({ fwd: 1, yaw: Math.PI / 2, ...k }));
      return g.player.noise;
    };
    const n = { run: noise({}), crouch: noise({ crouch: true }), sneak: noise({ sneak: true }), still: noise({ fwd: 0 }) };
    console.log(`player: heard at ${n.run} m running, ${n.crouch} m crouching, ${n.sneak} m sneaking, ${n.still} m standing`);
    expect(n.run).toBe(P.noiseRun);
    expect(n.sneak).toBe(0);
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
