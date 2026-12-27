// The test bot plays a level from the command line and prints how it went. For a quick look at the balance
// after changing a number in src/data.
//
//   npm run bot                         every level, Gunslinger, seeds 1 to 6
//   npm run bot -- bitter-wells easy 3  one level, a difficulty (easy · normal · hard), one seed
//
// The same thing runs in the tests (test/bot.test.js); `?bot=1` on the page shows the bot playing in the picture.

import { open } from './load.mjs';

// Through Vite, as the tests do: plain node cannot read src/data (tools/load.mjs says why).
const game = await open();
const { readLevel } = await game.load('/src/sim/level.js');
const { createGame, stepGame, outlawsLeft } = await game.load('/src/sim/game.js');
const { makeBot, botInput } = await game.load('/src/sim/bot.js');
const { LEVELS } = await game.load('/src/data/levels/index.js');
const { DIFFICULTY } = await game.load('/src/data/enemies.js');

const [wantLevel, wantDifficulty = 'normal', wantSeed] = process.argv.slice(2);
const levels = wantLevel ? LEVELS.filter((l) => l.id === wantLevel) : LEVELS;
if (!levels.length) {
  console.error(`No level is called "${wantLevel}". The levels: ${LEVELS.map((l) => l.id).join(', ')}`);
  process.exit(1);
}
if (!DIFFICULTY[wantDifficulty]) {
  console.error(`No difficulty is called "${wantDifficulty}". They are: ${Object.keys(DIFFICULTY).join(', ')}`);
  process.exit(1);
}
const seeds = wantSeed ? [Number(wantSeed)] : [1, 2, 3, 4, 5, 6];

for (const data of levels) {
  const read = readLevel(data);
  if (!read.ok) {
    console.error(`${data.id} cannot be read:\n  ${read.errors.join('\n  ')}`);
    process.exitCode = 1;
    continue;
  }
  let cleared = 0;
  console.log(`${read.level.name} on ${DIFFICULTY[wantDifficulty].name}:`);
  for (const seed of seeds) {
    const g = createGame(read.level, { seed, difficulty: wantDifficulty });
    const bot = makeBot({ seed });
    const dt = 1 / 60;
    for (let i = 0; i < Math.max(600, read.level.par) * 60 && g.status === 'playing'; i++) stepGame(g, botInput(g, bot, dt), dt);
    if (g.status === 'cleared') cleared += 1;
    const s = g.stats;
    const hit = s.shots ? Math.round((100 * s.hits) / s.shots) : 0;
    console.log(`  seed ${seed}: ${g.status.padEnd(7)} after ${String(Math.round(g.t)).padStart(3)} s, health ${String(Math.round(g.player.health)).padStart(3)}, ${s.kills}/${g.enemies.length} down, ${s.shots} shots ${hit}% hit, ${outlawsLeft(g)} left, $${s.bounty}`);
  }
  console.log(`  cleared ${cleared} of ${seeds.length}`);
}

await game.close();
