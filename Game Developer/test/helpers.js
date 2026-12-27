// Shared by the tests: a plain test place that no real level can change (a test of how moving feels must not
// break the day a rock is moved in the town), and the keys a test presses.

import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame, STEP } from '../src/sim/game.js';

/** An open yard 80 m square with a wall, a low step, stairs, a beam to crouch under and one outlaw far away. */
export const YARD = {
  id: 'test-yard',
  name: 'Test yard',
  bounds: [-40, -40, 40, 40],
  spawn: { at: [0, 30], yaw: 0 },
  goal: { type: 'all' },
  boxes: [
    { at: [0, 10], size: [10, 3, 0.4], mat: 'planks' }, // a wall across the way north, 5 m either side
    { at: [20, 20], size: [2, 0.3, 2], mat: 'floor' }, // a low step
    { at: [-20, 20], size: [2, 0.9, 2], mat: 'floor' }, // a crate-high block
    { at: [-20, 0], size: [4, 0.4, 4], y: 1.4, mat: 'planks' }, // a beam 1.4 m up: crouch under it
  ],
  stairs: [{ at: [30, 30], dir: 'n', rise: 3, run: 6, width: 2 }],
  enemies: [{ id: 'far', type: 'gunman', at: [-35, -35], face: 0 }],
};

export function yard(extra = {}) {
  const r = readLevel({ ...YARD, ...extra });
  if (!r.ok) throw new Error(r.errors.join('\n'));
  return r.level;
}

export function keys(over = {}) {
  return { fwd: 0, strafe: 0, yaw: 0, pitch: 0, jump: false, crouch: false, sprint: false, fire: false, firePressed: false, alt: false, altPressed: false, reload: false, use: false, weapon: null, cycle: 0, ...over };
}

/** Steps a game for some seconds with the same keys; `each` sees every step's events. Returns all events. */
export function run(g, seconds, input, each) {
  const all = [];
  const n = Math.round(seconds / STEP);
  for (let i = 0; i < n; i++) {
    const ev = stepGame(g, typeof input === 'function' ? input(i) : input);
    for (const e of ev) all.push(e);
    if (each) each(ev, i);
  }
  return all;
}

/** Walks the player straight to a point (a test place has nothing in the way), then stops him. */
export function walkTo(g, x, z, seconds = 12) {
  const n = Math.round(seconds / STEP);
  for (let i = 0; i < n; i++) {
    const p = g.player;
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < 0.25) break;
    stepGame(g, keys({ fwd: 1, crouch: d < 1.2, yaw: Math.atan2(-(x - p.x), -(z - p.z)) }));
  }
  run(g, 0.2, keys({ yaw: g.player.yaw }));
}

export function game(level, opts) {
  return createGame(level, opts);
}

export const fmt = (n, d = 2) => Number(n).toFixed(d);
