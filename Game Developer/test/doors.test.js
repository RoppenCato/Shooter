// Every door in every level can be opened and walked through, from both sides, by the player as he is in the game.
// The level's own door (src/sim/level.js) says the same for the outlaws, on the walking map. Made after a playtest
// found the jail's barred door open and shut out by three bars nobody saw (Wade, GD, 2026-12-27).

import { describe, expect, test } from 'vitest';
import { LEVELS } from '../src/data/levels/index.js';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame, STEP } from '../src/sim/game.js';
import { blockedAt } from '../src/sim/collide.js';
import { springOpen } from '../src/sim/doors.js';

const still = { fwd: 0, strafe: 0, crouch: false, sprint: false, jump: false, use: false, fire: false, firePressed: false, alt: false, altPressed: false, reload: false, weapon: null, cycle: 0, pitch: 0 };

describe('the doors', () => {
  test.each(LEVELS.map((l) => [l.id, l]))('%s: a man walks through every door, both ways', (id, data) => {
    const { level } = readLevel(data);
    const shut = [];
    // A snowdrift before a door (`fall: 'snow'`) is no door: a slide takes it away, and test/snow.test.js sees to that. Here it has.
    const game = () => {
      const g = createGame(level, { seed: 1 });
      for (const o of g.doors) if (o.fall === 'snow') springOpen(g, o.id, 'slide', []);
      return g;
    };
    const full = game().world;
    let n = 0;
    for (const d of level.doors) {
      if (d.kind === 'hatch' || d.flat || d.deep || d.fall === 'snow') continue; // (`deep`: a lid in the floor over a stair: one goes down through it, test/graves.test.js)
      n++;
      for (const q of [-1, 1]) {
        // Where he starts: up to six places on this side with nothing in them (an armchair by the door, a screen).
        const starts = [];
        for (const far of [0.5, 0.65, 0.8, 0.95, 1.1, 1.4]) for (const off of [0, 0.25, -0.25]) {
          const [x, z] = [d.cx + (d.alongX ? off : q * far), d.cz + (d.alongX ? q * far : off)];
          for (const up of [0.03, 0.43]) if (starts.length < 6 && !blockedAt(full, x, d.y0 + up, z, 0.32, 1.8)) { starts.push([x, z, d.y0 + up]); break; } // a step up from the door is a place too
        }
        let through = false;
        // Straight at the middle of it, or a little to a side of that.
        for (const [x, z, y, off] of starts.flatMap(([x, z, y]) => [0, 0.2, -0.2].map((o) => [x, z, y, o]))) {
          const g = game();
          for (const e of g.enemies) Object.assign(e, { alive: false, state: 'dead' });
          const door = g.doors.find((o) => o.id === d.id);
          Object.assign(door, { locked: null, found: true });
          const p = g.player;
          Object.assign(p, { x, y: y - 0.01, z, px: x, py: y - 0.01, pz: z });
          for (let s = 0; s < 3 / STEP && !through; s++) {
            const [tx, tz] = [d.cx + (d.alongX ? off : -q * 1.5), d.cz + (d.alongX ? -q * 1.5 : off)];
            stepGame(g, { ...still, yaw: Math.atan2(-(tx - p.x), -(tz - p.z)), fwd: door.open ? 1 : 0, use: !door.open && s % 20 === 5 }, STEP);
            through = (d.alongX ? p.z - d.cz : p.x - d.cx) * q < -0.55; // past the wall and a step on: a step behind the door that is too high to walk up is found too (the mission's vestry, 2026-12-28)
          }
          if (through) break;
        }
        if (!through) shut.push(`${d.id} from the ${d.alongX ? (q < 0 ? 'north' : 'south') : q < 0 ? 'west' : 'east'}${starts.length ? '' : ' (nowhere to stand)'}`);
      }
    }
    console.log(`${id}: ${n} doors walked through both ways`);
    expect(shut, shut.join('; ')).toEqual([]);
  }, 60000);
});
