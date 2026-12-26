import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { createGame, stepGame, outlawsLeft } from '../src/sim/game.js';
import { makeBot, botInput } from '../src/sim/bot.js';
import { LEVELS } from '../src/data/levels/index.js';
import { DIFFICULTY } from '../src/data/enemies.js';
import { fmt } from './helpers.js';

// A bot plays every level through on several seeds, pressing only what a player can press. It proves a level
// can be cleared (the key found, the door opened, the boss reached), and its numbers are the first balance:
// how long, how much health left, how many shots. When it fails, read where it stood before blaming the level:
// the bot is no gunslinger and no pathfinder of genius.
export function playLevel(data, seed, difficulty, maxSeconds = 600, sturdy = false) {
  const level = readLevel(data).level;
  const g = createGame(level, { seed, difficulty });
  const bot = makeBot({ seed });
  const dt = 1 / 60;
  let low = 100;
  for (let i = 0; i < maxSeconds * 60 && g.status === 'playing'; i++) {
    stepGame(g, botInput(g, bot, dt), dt);
    if (g.player.health < low) low = g.player.health;
    if (sturdy && g.player.alive && g.player.health < 60) g.player.health = 100; // a bot that cannot fall, to prove the way through
  }
  return { g, bot, low };
}

describe('the bot plays every level', () => {
  for (const data of LEVELS) {
    it(`${data.id}: there is a way through (a bot that cannot fall clears it on every seed)`, () => {
      const rows = [];
      let cleared = 0;
      for (const seed of [1, 2, 3, 4]) {
        const { g, bot } = playLevel(data, seed, 'normal', 900, true);
        if (g.status === 'cleared') cleared += 1;
        rows.push(`  seed ${seed}: ${g.status} after ${fmt(g.t, 0)} s, ${g.stats.kills}/${g.enemies.length} down, ${g.stats.shots} shots, hurt ${g.stats.damageTaken}` + (g.status !== 'cleared' ? `, STILL AT (${fmt(g.player.x, 1)}, ${fmt(g.player.z, 1)}) with ${outlawsLeft(g)} left, stuck at ${JSON.stringify(bot.trail.slice(-4))}` : ''));
      }
      console.log(`${data.id}, a bot that cannot fall:\n${rows.join('\n')}`);
      expect(cleared, 'every seed finds the way through').toBe(4);
    }, 240000);

    it(`${data.id}: the balance, played honestly on the three difficulties (printed, to be read)`, () => {
      const rows = [];
      const cleared = { easy: 0, normal: 0, hard: 0 };
      const seeds = [1, 2, 3, 4, 5, 6];
      for (const difficulty of ['easy', 'normal', 'hard']) {
        for (const seed of seeds) {
          const { g, bot, low } = playLevel(data, seed, difficulty);
          if (g.status === 'cleared') cleared[difficulty] += 1;
          const s = g.stats;
          const p = g.player;
          rows.push(
            `  ${DIFFICULTY[difficulty].name.padEnd(10)} seed ${seed}: ${g.status.padEnd(7)} after ${fmt(g.t, 0).padStart(3)} s, health ${String(p.health).padStart(3)} (lowest ${String(low).padStart(3)}), ` +
              `${s.kills}/${g.enemies.length} down (${s.headshots} head), ${s.shots} shots ${s.shots ? fmt((100 * s.hits) / s.shots, 0) : 0}% hit, hurt ${s.damageTaken}, $${s.bounty}` +
              (g.status === 'playing' ? `, STILL AT (${fmt(p.x, 1)}, ${fmt(p.z, 1)}) with ${outlawsLeft(g)} left, stuck at ${JSON.stringify(bot.trail.slice(-3))}` : '') +
              (g.status === 'dead' ? `, fell at (${fmt(p.x, 1)}, ${fmt(p.z, 1)})` : ''),
          );
        }
      }
      console.log(`${data.id}, the bot on ${seeds.length} seeds:\n${rows.join('\n')}\n  cleared: Greenhorn ${cleared.easy}/${seeds.length}, Gunslinger ${cleared.normal}/${seeds.length}, Desperado ${cleared.hard}/${seeds.length}`);
      expect(rows.length).toBe(18);
    }, 480000);
  }
});
