// The papercut circus (src/data/levels/paper-circus.js). Robin, 2026-12-27: "Oh do the circus. I want it to have lots
// of those "papercut figures" style if you know what i mean. With moving parts and layers". The rules of card and
// canvas, the gallery and the men of card are Wade, GD's (src/sim/cards.js).
import { describe, test, expect } from 'vitest';
import data from '../src/data/levels/paper-circus.js';
import { PAPER } from '../src/data/paper.js';
import { loops } from '../src/data/card.js';
import { readLevel, PLANS } from '../src/sim/level.js';
import { findPath } from '../src/sim/nav.js';
import { createGame, stepGame } from '../src/sim/game.js';
import { raycast, clearLine } from '../src/sim/collide.js';
import { strikeCards, standing } from '../src/sim/cards.js';
import { damageThing } from '../src/sim/things.js';
import { springOpen } from '../src/sim/doors.js';
import { keys } from './helpers.js';

const read = readLevel(data, PLANS);
const level = read.level;
const STEP = 1 / 60;
function wayEnd(nav, a, b) {
  const p = findPath(nav, a[0], a[1], a[2], b[0], b[1], b[2], 250000);
  if (!p || !p.length) return Infinity;
  const e = p[p.length - 1]; // [x, z, y]
  return Math.hypot(e[0] - b[0], e[1] - b[2]) + Math.abs(e[2] - b[1]);
}
/** A game with only the wanted man in it, so nobody shoots and the level is not won. */
function alone() {
  const g = createGame(level, { seed: 1, difficulty: 'normal' });
  const boss = g.enemies.find((e) => e.id === 'quill');
  g.enemies.length = 0;
  g.enemies.push(boss);
  return g;
}
function place(g, x, y, z) {
  const p = g.player;
  p.x = p.px = x;
  p.y = p.py = y;
  p.z = p.pz = z;
  p.vx = p.vy = p.vz = 0;
}
const step = (g, seconds, input = keys()) => {
  const events = [];
  for (let i = 0; i < Math.round(seconds / STEP); i++) events.push(...stepGame(g, input, STEP));
  return events;
};
const hidden = (x, z) => data.secrets.some((s) => Math.abs(x - s.at[0]) <= s.size[0] / 2 + 0.6 && Math.abs(z - s.at[1]) <= s.size[1] / 2 + 0.6);

describe('the mirror house', () => {
  // Each arch asked from half a metre before it to half a metre behind it, at the height of the eyes.
  const across = (g, t) => {
    const [dx, dz] = t.alongX ? [0, 0.5] : [0.5, 0];
    const [x, y, z] = [(t.x0 + t.x1) / 2, t.y0 + 1.5, (t.z0 + t.z1) / 2];
    return clearLine(g.world, x - dx, y, z - dz, x + dx, y, z + dz);
  };
  test('nobody looks through a mirror until a ball breaks it, and one ball does', () => {
    const g = alone();
    const arches = g.things.filter((t) => t.mirror);
    expect(arches.length).toBeGreaterThan(20);
    const glass = arches.filter((t) => t.see);
    const mirror = arches.filter((t) => !t.see);
    expect(glass.length).toBeGreaterThan(0);
    expect(mirror.length).toBeGreaterThan(0);
    for (const t of arches) {
      expect(t.solid).toBe(true);
      expect(across(g, t), `${t.id}: seen through before`).toBe(t.see);
      const events = [];
      expect(damageThing(g, t, 1, events, {}, 'shot'), t.id).toBe(true);
      expect(t.alive).toBe(false);
      expect(t.solid).toBe(false);
      expect(events.some((e) => e.type === 'crack')).toBe(false);
      expect(across(g, t), `${t.id}: seen through once broken`).toBe(true);
    }
  });
});

describe('the figures of card', () => {
  test('every piece is cut whole, hangs on a piece that is there, and turns about a pin', () => {
    for (const [kind, f] of Object.entries(PAPER)) {
      expect(f.w > 0 && f.h > 0, kind).toBe(true);
      const ids = new Map(f.parts.filter((p) => p.id).map((p) => [p.id, p]));
      for (const p of f.parts) {
        const l = loops(p.d);
        expect(l.length, kind).toBeGreaterThan(0);
        for (const loop of l) expect(loop.length >= 3 && loop.flat().every(Number.isFinite), kind).toBe(true);
        expect(p.color, kind).toMatch(/^#[0-9a-f]{6}$/);
        if (p.swing || p.turn) expect(p.pin, `${kind}: what turns has a pin`).toHaveLength(2);
        if (p.in) {
          expect(ids.has(p.in), `${kind}: ${p.in}`).toBe(true);
          expect(ids.get(p.in).in, `${kind}: one step deep`).toBeUndefined();
        }
      }
    }
  });
});

describe('the paper circus', () => {
  test('the level reads whole, and nothing had to be moved out of the way', () => {
    expect(read.errors ?? []).toEqual([]);
    expect(read.ok).toBe(true);
    expect(level.tucked.out).toEqual([]);
    expect(level.world.boxes.length).toBeLessThan(3000);
  });

  test('from the lion’s mouth he can walk to every place, every outlaw and every thing that is not hidden', () => {
    const g = createGame(level, { seed: 1, difficulty: 'normal' });
    const s = [level.spawn.x, level.spawn.y, level.spawn.z];
    const bad = [];
    // The gate key's man stands on this side of the show gate, and the Grand Tent beyond it.
    const way = (id) => { const e = g.enemies.find((q) => q.id === id); return wayEnd(g.nav, s, [e.x, e.y, e.z]); };
    expect(way(g.enemies.find((e) => e.carries === 'key-gate').id)).toBeLessThan(1);
    expect(way('grand-ring')).toBeGreaterThan(1);
    expect(way('first'), 'the crooked house is shut until Quill runs there').toBeGreaterThan(1);
    for (const d of g.doors) if (d.locked && !d.fall) springOpen(g, d.id, 'test', []);
    // Behind the curtain once the show has begun; up on the platforms by their ladders, and the star by the swings (test/show.test.js).
    for (const id of level.show.opens) springOpen(g, id, 'show', []);
    const climb = new Set(['perch', 'grand-perch', 'grand-tower']);
    const high = (p) => p.y > 12;
    for (const e of g.enemies) if (wayEnd(g.nav, s, [e.x, e.y, e.z]) > 1 && !climb.has(e.id)) bad.push(e.id);
    for (const p of level.pickups) if (!high(p) && !hidden(p.x, p.z) && wayEnd(g.nav, s, [p.x, p.y, p.z]) > 1.2) bad.push(`${p.kind} at ${p.x}, ${p.z}`);
    expect(bad).toEqual([]);
  });

  test('card and canvas hide a man and stop no ball', () => {
    const g = alone();
    // Through the big top's west wall, from the yard into the benches' side.
    const [x0, z0, x1] = [-24, -28, -16];
    expect(clearLine(g.world, x0, 1.5, z0, x1, 1.5, z0)).toBe(false);
    expect(raycast(g.world, x0, 1.5, z0, 1, 0, 0, x1 - x0)).toBe(null);
    // The fence: from the yard before the gate into the grounds.
    expect(clearLine(g.world, -20, 1.5, 46, -20, 1.5, 38)).toBe(false);
    expect(raycast(g.world, -20, 1.5, 46, 0, 0, -1, 8)).toBe(null);
    // And nobody walks through it.
    place(g, -20, 0, 44);
    g.player.yaw = 0;
    step(g, 2, keys({ forward: 1, move: [0, 1], fwd: 1, up: true, w: true }));
    expect(g.player.z).toBeGreaterThan(42);
  });

  test('a man of card snaps up when he comes near, hurts nobody, and falls to a ball', () => {
    const g = alone();
    const card = g.cards.find((c) => c.pop && c.kind === 'card-gunman');
    expect(card.up).toBe(0);
    step(g, 1);
    expect(standing(card)).toBe(false);
    place(g, card.x, card.y, card.z + 6);
    const events = step(g, 1);
    expect(events.some((e) => e.type === 'cardUp' && e.id === card.id)).toBe(true);
    expect(standing(card)).toBe(true);
    const health = g.player.health;
    step(g, 4);
    expect(g.player.health).toBe(health);
    const out = [];
    expect(strikeCards(g, card.x, card.y + 1.2, card.z + 6, 0, 0, -1, 20, out)).toBe(1);
    expect(out[0]).toMatchObject({ type: 'cardDown', id: card.id });
    step(g, 1);
    expect(standing(card)).toBe(false);
    expect(strikeCards(g, card.x, card.y + 1.2, card.z + 6, 0, 0, -1, 20, [])).toBe(0);
  });

  test('every target of the gallery down: the prize door opens; an outlaw’s ball does not count', () => {
    const g = alone();
    const door = g.doors.find((d) => d.id === 'gallery-prize');
    expect(door.open).toBe(false);
    const row = g.cards.filter((c) => c.set === 'gallery');
    expect(row.length).toBeGreaterThanOrEqual(6);
    const events = [];
    const shoot = (c, by) => {
      const a = (c.face * Math.PI) / 180;
      const [nx, nz] = [-Math.sin(a), -Math.cos(a)];
      const y = c.y + (c.kind === 'bullseye' ? 0.76 : 0.3);
      // A little before it, so that only this one falls.
      return strikeCards(g, c.x + nx * 0.3, y, c.z + nz * 0.3, -nx, 0, -nz, 0.6, events, by);
    };
    expect(shoot(row[0], 'outlaw')).toBe(0);
    for (const c of row) if (!c.down) shoot(c, 'shot');
    expect(row.every((c) => c.down)).toBe(true);
    expect(door.open).toBe(true);
    expect(events.filter((e) => e.type === 'setDone')).toHaveLength(1);
    // And now one can walk in.
    const s = [level.spawn.x, level.spawn.y, level.spawn.z];
    const prize = level.pickups.find((p) => hidden(p.x, p.z) && p.x < -24);
    expect(wayEnd(g.nav, s, [prize.x, prize.y, prize.z])).toBeLessThan(1.2);
  });

  test('a sliding card hides what is behind it, and is not there when it has gone by', () => {
    const g = alone();
    const seen = [];
    const c = g.cards.find((o) => o.kind === 'card-quill' && o.run);
    const [x, z] = [0.4, c.z];
    for (let i = 0; i < 60 * 14; i++) {
      stepGame(g, keys(), STEP);
      seen.push(clearLine(g.world, x, 2.2, z + 2, x, 2.2, z - 0.3));
    }
    expect(seen.some((v) => v)).toBe(true);
    expect(seen.some((v) => !v)).toBe(true);
  });

  test('where the cards are is the clock’s doing alone: the same second, the same place', () => {
    const [a, b] = [alone(), createGame(level, { seed: 9, difficulty: 'hard' })];
    step(a, 3);
    step(b, 3);
    a.cards.forEach((c, i) => {
      expect(c.x).toBeCloseTo(b.cards[i].x, 6);
      expect(c.z).toBeCloseTo(b.cards[i].z, 6);
    });
  });
});
