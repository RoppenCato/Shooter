// The show in the great tent (src/sim/show.js, src/data/show.js, src/data/bigshow.js). Robin, 2026-12-28: "The circus
// level needs to be bigger and also have those massive tents with audience seats etc and swings comjng down feom the roof,
// flaming rings etc." The rules are Wade, GD's. The Grand Tent stands at [0, -124]; its rope hangs beside the curtain.
import { readFileSync } from 'node:fs';
import { describe, test, expect } from 'vitest';
import data from '../src/data/levels/paper-circus.js';
import { readLevel, PLANS } from '../src/sim/level.js';
import { createGame, stepGame } from '../src/sim/game.js';
import { raycast, clearLine } from '../src/sim/collide.js';
import { BIG } from '../src/data/bigshow.js';
import { ACTS, SHOW, lionAt, mareAt } from '../src/data/show.js';
import { keys } from './helpers.js';

const { level } = readLevel(data, PLANS);
const EAST = -Math.PI / 2;
const Z = -124;
function alone() {
  const g = createGame(level, { seed: 1, difficulty: 'normal' });
  g.enemies = g.enemies.filter((e) => e.id === 'quill');
  g.enemies[0].x = -45; // out of the way, and not won
  g.enemies[0].z = 45;
  return g;
}
function place(g, x, y, z) {
  Object.assign(g.player, { x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, onGround: true });
}
/** `hands(g, i)`: what he does at each step. Everything that happened comes back. */
function run(g, seconds, hands = () => ({})) {
  const events = [];
  for (let i = 0; i < seconds * 60; i++) events.push(...(stepGame(g, { ...keys(), yaw: g.player.yaw, pitch: g.player.pitch, ...hands(g, i) }) ?? []));
  return events;
}
const toward = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d, (b[2] - a[2]) / d, d]; };
const has = (events, type, what) => events.filter((e) => e.type === type && (what === undefined || e.what === what)).length;
function begun() {
  const g = alone();
  place(g, BIG.rope[0], 0.03, Z - 16.9);
  g.player.yaw = 0;
  g.player.pitch = 0;
  const events = run(g, 1, (q, i) => ({ yaw: 0, pitch: 0, use: i === 10 }));
  return { g, events };
}
/** From the platform on the west pole: takes the swing with E, and lets go with Space at so many degrees. */
function fly(g, x, at) {
  place(g, x, BIG.perch, Z);
  let let_ = false;
  return run(g, 9, (q, i) => {
    const s = q.player.swing && q.show.swings[q.player.swing.i];
    const jump = !!s && !let_ && at !== null && s.w > 0 && s.th > (at * Math.PI) / 180;
    if (jump) let_ = true;
    return { yaw: EAST, pitch: 0.2, use: i === 5, jump, fwd: let_ ? 1 : 0 };
  });
}

describe('the show in the great tent', () => {
  test('before it begins the swings hang under the roof, only the ring at the door burns, and the curtain is shut', () => {
    const g = alone();
    expect(g.show.swings.every((s) => s.up === 1)).toBe(true);
    expect(g.show.fires.filter((f) => f.lit).map((f) => f.id)).toEqual(['grand/door']);
    expect(g.doors.find((d) => d.id === 'grand-curtain')).toMatchObject({ open: false, locked: 'show' });
    place(g, -13.7, BIG.perch, Z);
    run(g, 0.5, () => ({ yaw: EAST }));
    expect(g.prompt?.kind).not.toBe('swing');
  });

  test('the rope begins it: the rings catch, the curtain opens for good, the swings come down', () => {
    const { g, events } = begun();
    expect(has(events, 'show')).toBe(1);
    expect(g.show.on).toBe(true);
    for (const id of ['grand-curtain', 'grand-back']) expect(g.doors.find((d) => d.id === id)).toMatchObject({ open: true, locked: null });
    events.push(...run(g, SHOW.down + 1));
    expect(has(events, 'hoop')).toBe(3);
    expect(g.show.fires.every((f) => f.lit)).toBe(true);
    expect(g.show.swings.every((s) => s.up === 0)).toBe(true);
  });

  // Robin, 2026-12-30: "I went on the side and jumped in and then i got softlocked (cant get out)", "It was also odd that i could
  // attaack the clown boss from the side before jumping in."
  test('from no seat, balcony or platform can Quill be seen or struck before the curtain goes up', () => {
    const g = createGame(level, { seed: 1, difficulty: 'normal' });
    const q = g.enemies.find((e) => e.id === 'quill');
    const { nav } = g;
    let n = 0;
    for (let j = 0; j < nav.n; j++) {
      const [x, y, z] = [nav.px[j], nav.y[j], nav.pz[j]];
      if (Math.abs(x) > 43 || z < Z - 31.5 || z > Z + 31.5 || (Math.abs(x) < 16.4 && z < Z - 18.4 && y < BIG.house)) continue;
      n += 1;
      for (const high of [0.5, 1.2, 1.7]) expect(raycast(g.world, x, y + 1.65, z, ...toward([x, y + 1.65, z], [q.x, q.y + high, q.z])), `from ${x}, ${y}, ${z}`).not.toBe(null);
    }
    expect(n).toBeGreaterThan(5000);
  });

  test('he cannot jump in over the side walls from the seats', () => {
    for (const s of [-1, 1]) for (const dz of [-26.6, -24, -21, -18.9]) {
      const g = alone();
      place(g, s * 17.4, 3.85, Z + dz);
      run(g, 4, (q, i) => ({ yaw: (s * Math.PI) / 2, fwd: 1, sprint: true, jump: i % 35 === 5 }));
      expect(Math.abs(g.player.x)).toBeGreaterThan(16.4);
      expect(g.show.on).toBe(false);
    }
  });

  test('should anybody get in there all the same, or strike Quill, the show begins and the ways out stand open', () => {
    const one = alone();
    place(one, 12, BIG.stage, Z - 22);
    const events = run(one, 0.2);
    const two = alone();
    two.enemies[0].health -= 5;
    events.push(...run(two, 0.2));
    expect(has(events, 'show')).toBe(2);
    for (const g of [one, two]) {
      expect(g.pulls.find((q) => q.id === 'show-rope').done).toBe(true);
      for (const id of ['grand-curtain', 'grand-back']) expect(g.doors.find((d) => d.id === id)).toMatchObject({ open: true, locked: null });
    }
    const roof = alone();
    place(roof, 12, BIG.house + 0.1, Z - 22);
    run(roof, 0.2);
    expect(roof.show.on).toBe(false);
  });

  test('let go in good time and he flies through the burning ring, takes the star, catches the far swing and gets off unhurt', () => {
    for (const at of [22, 28, 34]) {
      const { g } = begun();
      run(g, SHOW.down + 1);
      const events = fly(g, -13.7, at);
      expect(has(events, 'trapeze', 'take')).toBe(2);
      expect(has(events, 'trapeze', 'step')).toBe(1);
      expect(has(events, 'burn')).toBe(0);
      expect(g.stats.stars).toBe(1);
      expect(g.player.health).toBe(100);
      expect(g.player.x).toBeGreaterThan(12);
      expect(g.player.y).toBeCloseTo(BIG.perch, 1);
    }
  });

  test('let go too soon and the net takes him, unhurt but for the fire', () => {
    const { g } = begun();
    run(g, SHOW.down + 1);
    const events = fly(g, -13.7, 6);
    const landed = events.find((e) => e.type === 'land');
    expect(landed.mat).toBe('net');
    expect(100 - g.player.health).toBeLessThanOrEqual(SHOW.fire.hurt);
  });

  test('a swing on each side goes out to its tower, and he steps off there by himself', () => {
    const { g } = begun();
    run(g, SHOW.down + 1);
    // From the tower in the west, to the pole.
    const events = fly(g, -27.6, null);
    expect(has(events, 'trapeze', 'take')).toBe(1);
    expect(has(events, 'trapeze', 'step')).toBe(1);
    expect(g.player.x).toBeGreaterThan(-16.5);
    expect(g.player.y).toBeCloseTo(BIG.perch, 1);
    expect(g.player.health).toBe(100);
  });

  test('that he will pass the lowest point is told once a pass, a moment ahead, and it comes true to the hundredth part', () => {
    const { g } = begun();
    run(g, SHOW.first + SHOW.down + 1);
    place(g, -13.7, BIG.perch, Z);
    const told = [];
    const passed = [];
    let was = 0;
    for (let i = 0; i < 60 * 8; i++) {
      const ev = stepGame(g, { ...keys(), yaw: EAST, pitch: 0.2, use: i === 5 }) ?? [];
      for (const e of ev) if (e.type === 'trapeze' && e.what === 'low') told.push(i / 60 + e.in);
      const s = g.player.swing && g.show.swings[g.player.swing.i];
      if (s && was * s.th < 0) passed.push(i / 60);
      was = s ? s.th : 0;
    }
    expect(passed.length).toBeGreaterThan(1);
    expect(told.length).toBeGreaterThanOrEqual(passed.length);
    passed.forEach((t, k) => expect(Math.abs(told[k] - t)).toBeLessThan(0.04));
  });

  test('fire burns him while he stands in it, a bite at a time, and not in the middle of the ring', () => {
    const { g } = begun();
    run(g, SHOW.down + 1);
    const [f] = level.show.fires.filter((q) => q.id === 'grand/west');
    place(g, f.x, 0.6, Z);
    run(g, 0.1);
    const side = run(g, 1, () => { place(g, f.x, 0.03, Z + f.r); return {}; });
    expect(has(side, 'burn')).toBeGreaterThanOrEqual(2);
    expect(g.player.health).toBeLessThan(100);
    // Through the great one at the door one walks unhurt.
    const h = g.player.health;
    place(g, 0, 0.03, Z + 38);
    run(g, 3, () => ({ yaw: 0, fwd: 1 }));
    expect(g.player.z).toBeLessThan(Z + 33);
    expect(g.player.health).toBeGreaterThanOrEqual(h);
  });

  test('the audience hides a man and stops no ball', () => {
    const [a] = PLANS['circus-grand'].audience;
    const [x, z] = [(a.rect[0] + a.rect[2]) / 2, (a.rect[1] + a.rect[3]) / 2 + Z];
    const y = a.y + 0.6;
    const g = alone();
    expect(clearLine(g.world, x, y, z - 1, x, y, z + 0.9)).toBe(false);
    expect(raycast(g.world, x, y, z - 1, 0, 0, 1, 1.9)).toBe(null);
  });

  test('the seats are full: hundreds of people, and in the small tent too', () => {
    const count = (p) => PLANS[p].audience.reduce((n, q) => n + Math.round(Math.max(q.rect[2] - q.rect[0], q.rect[3] - q.rect[1]) / 0.6), 0);
    expect(count('circus-grand')).toBeGreaterThan(500);
    expect(count('circus-bigtop')).toBeGreaterThan(80);
  });

  test('no two things that happen share a name in the sounds (the swing once whistled like the knife, 2026-12-28)', () => {
    const lines = readFileSync(new URL('../src/audio/sound.js', import.meta.url), 'utf8').split(/\r?\n/);
    const from = lines.findIndex((l) => /^ {2}const PLAY = \{/.test(l));
    const names = lines.slice(from, lines.indexOf('  };', from)).map((l) => /^ {4}(\w+):/.exec(l)?.[1]).filter(Boolean);
    expect(names.length).toBeGreaterThan(30);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
});

describe('the horses and the lions, as the ear reads them', () => {
  // Virgil, AD's builder (assets/models/circus/show.js) moves them; the ear works out the same places for itself.
  const built = readFileSync(new URL('../assets/models/circus/show.js', import.meta.url), 'utf8');

  test('the stride and the crouch are those of the picture', () => {
    expect(built).toContain(`beat = (t / ${ACTS.mares.stride} + i * ${ACTS.mares.apart})`);
    expect(built).toContain(`((w % 1) - ${ACTS.lions.crouch}) / 0.4`);
    expect(built).toContain("b = (t / (q.every ?? 9.6) + (q.late ?? 0)) * Math.PI * 2");
  });

  test('a horse is on her ring and back after a round; a lion crouches on one side and lands on the other', () => {
    for (const i of [0, 1, 2]) {
      const [x, z] = mareAt(i, 3.3);
      expect(Math.hypot(x, z)).toBeCloseTo(ACTS.mares.r, 6);
      expect(mareAt(i, 3.3 + ACTS.mares.every)[0]).toBeCloseTo(x, 6);
    }
    const L = ACTS.lions;
    expect(lionAt(0, 0)).toEqual([-L.aside + L.half, 0]);
    const [there, since] = lionAt(0, L.every / 2 - 0.01);
    expect(there).toBeCloseTo(-L.aside - L.half, 6);
    expect(since).toBeCloseTo(L.every / 2 - 0.01, 6);
    // He springs 0.78 s after he began to crouch: the growl is loudest at 0.70 (Hank, SD).
    expect((L.crouch * L.every) / 2).toBeCloseTo(0.78, 6);
  });
});
