import { describe, expect, it } from 'vitest';
import { ENEMIES, DIFFICULTY } from '../src/data/enemies.js';
import { findPath } from '../src/sim/nav.js';
import { yard, game, run, keys, fmt } from './helpers.js';

// One outlaw 12 m north of the player. `face` 180 looks south at him, 0 looks away.
const duel = (face, extra = {}) => yard({ boxes: [], spawn: { at: [0, 0], yaw: 0 }, enemies: [{ id: 'a', type: 'gunman', at: [0, -12], face }], ...extra });

describe('what an outlaw notices', () => {
  it('sees the player in front of him after a moment, and not behind his back', () => {
    const g = game(duel(180));
    let t = 0;
    run(g, 3, keys({}), () => {
      if (!t && g.enemies[0].state === 'combat') t = g.t;
    });
    const h = game(duel(0));
    run(h, 3, keys({}));
    console.log(`outlaw: facing the player at 12 m he is in a fight after ${fmt(t)} s (the table says a look takes ${ENEMIES.gunman.react} s, less when near); with his back turned he stays "${h.enemies[0].state}"`);
    expect(t).toBeGreaterThan(0.15);
    expect(t).toBeLessThan(1.6);
    expect(h.enemies[0].state).toBe('idle');
  });

  it('does not see through a wall', () => {
    const g = game(duel(180, { boxes: [{ at: [0, -6], size: [8, 3, 0.4] }] }));
    run(g, 3, keys({}));
    expect(g.enemies[0].state).toBe('idle');
  });

  it('hears a run behind him and comes to look; does not hear a sneak; hears a shot from far away', () => {
    const walkUp = (k) => {
      const g = game(duel(0, { spawn: { at: [0, 6], yaw: 0 } }));
      let heardAt = null;
      run(g, 6, keys({ fwd: 1, ...k }), () => {
        if (heardAt === null && g.enemies[0].state !== 'idle') heardAt = Math.hypot(g.player.x - g.enemies[0].x, g.player.z - g.enemies[0].z);
      });
      return heardAt;
    };
    const running = walkUp({});
    const sneaking = walkUp({ sneak: true });
    const g = game(duel(0, { spawn: { at: [0, 28], yaw: 0 } }));
    const ev = run(g, 0.2, keys({ fire: true, firePressed: true, pitch: 1.3 }));
    console.log(
      `outlaw: back turned, he hears a run from ${fmt(running, 1)} m; a sneak (Shift) ${sneaking === null ? 'is never heard, right up to his back' : `is noticed at ${fmt(sneaking, 1)} m`}; a shot 40 m away makes him "${g.enemies[0].state}"`,
    );
    expect(running).toBeGreaterThan(8);
    expect(sneaking === null || sneaking < 2.3).toBe(true);
    expect(ev.some((e) => e.type === 'alert')).toBe(true);
    expect(g.enemies[0].state).toBe('alert');
  });

  it('sees half as far at night, and less far when the player crouches', () => {
    const seenFrom = (extra, k) => {
      const g = game(duel(180, { spawn: { at: [0, 38], yaw: 0 }, enemies: [{ id: 'a', type: 'gunman', at: [0, -38], face: 180, hold: true }], ...extra }));
      let at = null;
      run(g, 40, keys({ fwd: 1, sneak: true, ...k }), () => {
        if (at === null && g.enemies[0].state === 'combat') at = g.enemies[0].z - g.player.z;
      });
      return Math.abs(at ?? 0);
    };
    const day = seenFrom({}, {});
    const night = seenFrom({ sky: 'night' }, {});
    const crouched = seenFrom({}, { crouch: true });
    console.log(`outlaw: he makes out a sneaking player at ${fmt(day, 1)} m by day, ${fmt(night, 1)} m at night, ${fmt(crouched, 1)} m by day when the player crouches`);
    expect(night).toBeLessThan(day * 0.65);
    expect(crouched).toBeLessThan(day);
  });
});

describe('how an outlaw fights', () => {
  it('stands and aims before each shot, and his shots hit about as often as the table says', () => {
    let shots = 0;
    let hits = 0;
    let firstShot = 0;
    let damage = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const g = game(duel(180), { seed });
      g.player.health = 1e6; // a player who cannot fall, to count the shots
      run(g, 12, keys({}), (ev) => {
        for (const e of ev) {
          if (e.type !== 'enemyShot') continue;
          shots += 1;
          if (!firstShot) firstShot = g.t;
          if (e.hit) {
            hits += 1;
            damage += e.damage;
          }
        }
      });
    }
    const dps = damage / (30 * 12);
    console.log(`gunman at 12 m, player standing still, 30 fights of 12 s: his first shot comes after ${fmt(firstShot)} s, ${shots} shots, ${fmt((100 * hits) / shots, 0)}% hit, ${fmt(dps, 1)} health a second (a player has 100)`);
    expect(firstShot).toBeGreaterThan(0.6);
    expect(hits / shots).toBeGreaterThan(0.3);
    expect(hits / shots).toBeLessThan(0.6);
  });

  it('hits a running, crouching player less, and Greenhorn hurts less than Desperado', () => {
    const fight = (k, difficulty) => {
      let damage = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const g = game(duel(180), { seed, difficulty });
        g.player.health = 1e6;
        run(g, 10, (i) => keys({ ...k, strafe: k.strafe ? (Math.floor(i / 50) % 2 ? 1 : -1) : 0 }));
        damage += 1e6 - g.player.health;
      }
      return damage / 200;
    };
    const still = fight({}, 'normal');
    const moving = fight({ strafe: 1 }, 'normal');
    const easy = fight({}, 'easy');
    const hard = fight({}, 'hard');
    console.log(`gunman at 12 m, health lost a second: standing ${fmt(still, 1)}, running side to side ${fmt(moving, 1)}; ${DIFFICULTY.easy.name} ${fmt(easy, 1)}, ${DIFFICULTY.hard.name} ${fmt(hard, 1)}`);
    expect(moving).toBeLessThan(still);
    expect(easy).toBeLessThan(still);
    expect(hard).toBeGreaterThan(still);
  });

  it('only so many aim at once: one on Greenhorn, two on Gunslinger, three on Desperado', () => {
    // Five gunmen in a row, all looking at the player 10 m away.
    const five = yard({ boxes: [], spawn: { at: [0, 0], yaw: 0 }, enemies: [-8, -4, 0, 4, 8].map((x, i) => ({ id: `g${i}`, type: 'gunman', at: [x, -10], face: 180, hold: true })) });
    const most = {};
    for (const difficulty of ['easy', 'normal', 'hard']) {
      const g = game(five, { seed: 3, difficulty });
      g.player.health = 1e6;
      let top = 0;
      let shots = 0;
      run(g, 20, keys({}), (ev) => {
        top = Math.max(top, g.enemies.filter((e) => e.aiming).length);
        shots += ev.filter((e) => e.type === 'enemyShot').length;
      });
      most[difficulty] = { top, shots };
    }
    console.log(`five gunmen at 10 m for 20 s: at most ${most.easy.top} aim at once on ${DIFFICULTY.easy.name} (${most.easy.shots} shots), ${most.normal.top} on ${DIFFICULTY.normal.name} (${most.normal.shots}), ${most.hard.top} on ${DIFFICULTY.hard.name} (${most.hard.shots})`);
    expect(most.easy.top).toBe(DIFFICULTY.easy.shooters);
    expect(most.normal.top).toBe(DIFFICULTY.normal.shooters);
    expect(most.hard.top).toBe(DIFFICULTY.hard.shooters);
    expect(most.easy.shots).toBeLessThan(most.normal.shots);
  });

  it('a shot brings the men near it; one farther off turns to it and stays at his post, even if he saw the flash', () => {
    // Two men with their backs turned, in the open: one 10 m from the shot, one 30 m.
    const level = yard({ boxes: [], spawn: { at: [0, 0], yaw: 0 }, enemies: [{ id: 'near', type: 'gunman', at: [10, 0], face: 270 }, { id: 'far', type: 'gunman', at: [-30, 0], face: 90 }] });
    const g = game(level);
    run(g, 0.2, keys({ fire: true, firePressed: true, pitch: 1.3 }));
    const [near, far] = g.enemies;
    const was = [near.x, far.x];
    const states = [near.state, far.state];
    // The player is gone from where he shot, to a far corner of the yard: too far for the far man to make out.
    g.player.x = 39;
    g.player.z = 39;
    run(g, 3, keys({}));
    console.log(`a shot: the man 10 m off is "${states[0]}" and walks ${fmt(Math.abs(near.x - was[0]), 1)} m towards it in 3 s; the man 30 m off is "${states[1]}" and moves ${fmt(Math.abs(far.x - was[1]), 1)} m`);
    expect(states).toEqual(['alert', 'alert']);
    expect(Math.abs(near.x - was[0])).toBeGreaterThan(2);
    expect(Math.abs(far.x - was[1])).toBeLessThan(0.2);
  });

  it('finds his way round a wall to where he heard something', () => {
    const level = yard({ spawn: { at: [0, 14], yaw: 0 }, enemies: [{ id: 'a', type: 'gunman', at: [0, 6], face: 0 }] });
    const path = findPath(level.nav, 0, 0, 6, 0, 0, 14);
    const g = game(level);
    run(g, 0.2, keys({ fire: true, firePressed: true, pitch: 1.3 })); // a shot behind the wall
    let closest = 99;
    run(g, 8, keys({}), () => {
      closest = Math.min(closest, Math.hypot(g.player.x - g.enemies[0].x, g.player.z - g.enemies[0].z));
    });
    console.log(`outlaw: the way round the 10 m wall has ${path.length} corners; after the shot he came within ${fmt(closest, 1)} m and is "${g.enemies[0].state}"`);
    expect(path.length).toBeGreaterThan(1);
    expect(g.enemies[0].state).toBe('combat');
  });
});
