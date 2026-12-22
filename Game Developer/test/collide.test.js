import { describe, expect, it } from 'vitest';
import { makeWorld, moveBody, raycast, raycastSlow, unstick, blockedAt } from '../src/sim/collide.js';
import { makeRng, next } from '../src/sim/rand.js';
import { yard, fmt } from './helpers.js';

const body = (x, y, z) => ({ x, y, z, r: 0.3, h: 1.8, onGround: true });

describe('a body in the world', () => {
  const world = yard().world;

  it('stands on the ground and does not sink', () => {
    const b = body(0, 0, 30);
    for (let i = 0; i < 120; i++) moveBody(world, b, 0, -0.05, 0, 0.4, true);
    console.log(`collide: after 2 s of falling onto the ground y = ${fmt(b.y, 4)}`);
    expect(b.y).toBeCloseTo(0, 5);
    expect(b.onGround).toBe(true);
  });

  it('is stopped by a wall, from both sides, and slides along it', () => {
    const b = body(0, 0, 14);
    for (let i = 0; i < 200; i++) moveBody(world, b, 0.02, 0, -0.09, 0.4, true);
    console.log(`collide: walking north into the wall stops at z = ${fmt(b.z, 3)} (the wall's face is 10.2, the body's radius 0.3) and slid east to x = ${fmt(b.x, 2)}`);
    expect(b.z).toBeCloseTo(10.5, 2);
    expect(b.x).toBeGreaterThan(3);
    const c = body(0, 0, 6);
    for (let i = 0; i < 200; i++) moveBody(world, c, 0, 0, 0.09, 0.4, true);
    expect(c.z).toBeCloseTo(9.5, 2);
  });

  it('does not pass through a wall at any speed', () => {
    const b = body(0, 0, 14);
    moveBody(world, b, 0, 0, -9, 0.4, true);
    console.log(`collide: a 9 m step into the wall ends at z = ${fmt(b.z, 3)}`);
    expect(b.z).toBeGreaterThan(10.4);
  });

  it('walks up a low step and not up a crate-high block', () => {
    const b = body(20, 0, 23);
    for (let i = 0; i < 40; i++) moveBody(world, b, 0, -0.01, -0.09, 0.4, true);
    console.log(`collide: walked onto the 0.3 m step: y = ${fmt(b.y, 2)}`);
    expect(b.y).toBeCloseTo(0.3, 3);
    const c = body(-20, 0, 23);
    for (let i = 0; i < 40; i++) moveBody(world, c, 0, -0.01, -0.09, 0.4, true);
    console.log(`collide: the 0.9 m block stops him at z = ${fmt(c.z, 2)}, y = ${fmt(c.y, 2)}`);
    expect(c.y).toBeCloseTo(0, 3);
    expect(c.z).toBeGreaterThan(21.2);
  });

  it('climbs stairs to the top and walks down again without leaving the ground', () => {
    const b = body(30, 0, 31);
    let air = 0;
    for (let i = 0; i < 95; i++) moveBody(world, b, 0, -0.02, -0.07, 0.4, b.onGround);
    console.log(`collide: up the stairs (3 m over 6 m): y = ${fmt(b.y, 2)} at z = ${fmt(b.z, 2)}`);
    expect(b.y).toBeCloseTo(3, 2);
    for (let i = 0; i < 80; i++) {
      moveBody(world, b, 0, -0.02, 0.07, 0.4, b.onGround);
      if (!b.onGround) air += 1;
    }
    console.log(`collide: down again: y = ${fmt(b.y, 2)}, steps in the air ${air}`);
    expect(b.y).toBeLessThan(0.6);
    expect(air).toBe(0);
  });

  it('a body deep inside something solid is pushed out', () => {
    const b = body(0, 0, 10);
    expect(blockedAt(world, b.x, b.y, b.z, b.r, b.h)).not.toBe(null);
    unstick(world, b);
    console.log(`collide: started in the middle of the wall, pushed out to z = ${fmt(b.z, 3)}`);
    expect(blockedAt(world, b.x, b.y, b.z, b.r, b.h)).toBe(null);
  });
});

describe('rays', () => {
  it('the fast walk over the grid agrees with looking at every box, on 4000 rays in the first level', async () => {
    const { readLevel } = await import('../src/sim/level.js');
    const { LEVELS } = await import('../src/data/levels/index.js');
    const level = readLevel(LEVELS[0]).level;
    const world = level.world;
    const rng = makeRng(7);
    let hits = 0;
    let worst = 0;
    const t0 = performance.now();
    for (let i = 0; i < 4000; i++) {
      const ox = -40 + next(rng) * 80;
      const oz = -55 + next(rng) * 95;
      const oy = 0.2 + next(rng) * 6;
      const a = next(rng) * Math.PI * 2;
      const pitch = (next(rng) - 0.5) * 1.2;
      const d = [Math.cos(a) * Math.cos(pitch), Math.sin(pitch), Math.sin(a) * Math.cos(pitch)];
      const fast = raycast(world, ox, oy, oz, d[0], d[1], d[2], 150);
      const slow = raycastSlow(world, ox, oy, oz, d[0], d[1], d[2], 150);
      expect(!!fast).toBe(!!slow);
      if (fast) {
        hits += 1;
        worst = Math.max(worst, Math.abs(fast.t - slow.t));
      }
    }
    const ms = performance.now() - t0;
    console.log(`rays: 4000 rays (both ways) in ${fmt(ms, 0)} ms; ${hits} met something; the two ways differ by at most ${worst.toExponential(1)} m; the level has ${world.boxes.length} boxes`);
    expect(worst).toBeLessThan(1e-6);
  });

  it('a ray gives the side it met', () => {
    const world = makeWorld([{ x0: -1, y0: 0, z0: -1, x1: 1, y1: 2, z1: 1, mat: 'x' }]);
    const h = raycast(world, 5, 1, 0, -1, 0, 0, 100);
    expect(h.t).toBeCloseTo(4, 6);
    expect([h.nx, h.ny, h.nz]).toEqual([1, 0, 0]);
    const down = raycast(world, 0, 9, 0, 0, -1, 0, 100);
    expect([down.nx, down.ny, down.nz]).toEqual([0, 1, 0]);
  });
});
