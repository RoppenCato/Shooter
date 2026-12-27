// One worker that plays games for the bot's test (test/bot.test.js): it is told a level, a seed and a difficulty,
// and answers with how it went. Several run at once, so that all levels are played in the time of the longest
// few. The games are the same whoever plays them: the seed decides everything. Wade, GD, 2026-12-27.

import { open } from './load.mjs';

const game = await open();
const { readLevel } = await game.load('/src/sim/level.js');
const { createGame, stepGame, outlawsLeft } = await game.load('/src/sim/game.js');
const { makeBot, botInput } = await game.load('/src/sim/bot.js');
const { LEVELS } = await game.load('/src/data/levels/index.js');

const read = new Map();
const level = (id) => {
  if (!read.has(id)) read.set(id, readLevel(LEVELS.find((l) => l.id === id)).level);
  return read.get(id);
};

/** `sturdy`: a bot that cannot fall, to prove the way through. */
function play({ id, seed, difficulty, maxSeconds = Math.max(600, level(id).par), sturdy = false }) {
  const g = createGame(level(id), { seed, difficulty });
  const bot = makeBot({ seed });
  const dt = 1 / 60;
  let low = 100;
  for (let i = 0; i < maxSeconds * 60 && g.status === 'playing'; i++) {
    stepGame(g, botInput(g, bot, dt), dt);
    if (g.player.health < low) low = g.player.health;
    if (sturdy && g.player.alive && g.player.health < 60) g.player.health = 100;
  }
  return { seed, status: g.status, t: g.t, health: g.player.health, low, x: g.player.x, z: g.player.z, of: g.enemies.length, left: outlawsLeft(g), stats: { ...g.stats }, trail: bot.trail.slice(-4) };
}

process.on('message', (job) => {
  try {
    process.send({ n: job.n, game: play(job) });
  } catch (err) {
    process.send({ n: job.n, error: String(err?.stack ?? err) });
  }
});
process.on('disconnect', () => process.exit(0));
process.send({ ready: true });
