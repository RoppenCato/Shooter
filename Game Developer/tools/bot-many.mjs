// The test bot plays ONE level on MANY seeds, every run in its own process and all at once. For tuning: six seeds
// are too few to tune a level by (one unlucky seed in six looks like a broken level; docs/lessons.md, 18).
//
//   npm run bot:many -- amber-lake              Gunslinger, seeds 1 to 16
//   npm run bot:many -- amber-lake hard 24      a difficulty (easy · normal · hard), seeds 1 to 24
//
// Sixteen runs of the biggest level take under two minutes on Robin's PC. The numbers are the honest bot's: it
// presses only what a player can press, and it can fall. Wade, GD, 2026-12-27.

import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { open } from './load.mjs';

const args = process.argv.slice(2);

if (args[0] === '--one') {
  // One run, one line of JSON out.
  const [, id, difficulty, seed] = args;
  const game = await open();
  const { readLevel } = await game.load('/src/sim/level.js');
  const { createGame, stepGame } = await game.load('/src/sim/game.js');
  const { makeBot, botInput } = await game.load('/src/sim/bot.js');
  const { LEVELS } = await game.load('/src/data/levels/index.js');
  const g = createGame(readLevel(LEVELS.find((l) => l.id === id)).level, { seed: Number(seed), difficulty });
  const bot = makeBot({ seed: Number(seed) });
  const dt = 1 / 60;
  let low = 100;
  for (let i = 0; i < 600 * 60 && g.status === 'playing'; i++) {
    stepGame(g, botInput(g, bot, dt), dt);
    if (g.player.health < low) low = g.player.health;
  }
  const p = g.player;
  await game.close();
  console.log(JSON.stringify({ seed: Number(seed), status: g.status, t: Math.round(g.t), health: Math.round(p.health), low: Math.round(low), down: g.enemies.filter((e) => !e.alive).length, of: g.enemies.length, at: [Number(p.x.toFixed(1)), Number(p.z.toFixed(1))] }));
  process.exit(0);
}

const [id, difficulty = 'normal', count = '16'] = args;
const game = await open();
const { LEVELS } = await game.load('/src/data/levels/index.js');
const { DIFFICULTY } = await game.load('/src/data/enemies.js');
await game.close();
if (!LEVELS.some((l) => l.id === id)) {
  console.error(`No level is called "${id}". The levels: ${LEVELS.map((l) => l.id).join(', ')}`);
  process.exit(1);
}
if (!DIFFICULTY[difficulty]) {
  console.error(`No difficulty is called "${difficulty}". They are: ${Object.keys(DIFFICULTY).join(', ')}`);
  process.exit(1);
}

const me = fileURLToPath(import.meta.url);
const seeds = Array.from({ length: Number(count) }, (_, i) => i + 1);
const rows = [];
const one = (seed) =>
  new Promise((done) => {
    const child = spawn(process.execPath, [me, '--one', id, difficulty, String(seed)]);
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('close', () => {
      try {
        rows.push(JSON.parse(out.trim().split('\n').pop()));
      } catch {
        rows.push({ seed, status: `no result (${err.trim().split('\n').pop() ?? 'nothing said'})` });
      }
      done();
    });
  });
const queue = seeds.slice();
await Promise.all(
  Array.from({ length: Math.min(availableParallelism(), seeds.length) }, async () => {
    while (queue.length) await one(queue.shift());
  }),
);

rows.sort((a, b) => a.seed - b.seed);
console.log(`${id}, ${DIFFICULTY[difficulty].name}, the honest bot on ${seeds.length} seeds:`);
for (const r of rows) {
  const tail = r.status === 'dead' ? `, fell at (${r.at[0]}, ${r.at[1]})` : r.status === 'playing' ? ', not through after 600 s' : '';
  console.log(r.t === undefined ? `  seed ${String(r.seed).padStart(2)}: ${r.status}` : `  seed ${String(r.seed).padStart(2)}: ${r.status.padEnd(7)} after ${String(r.t).padStart(3)} s, health ${String(r.health).padStart(3)} (lowest ${String(r.low).padStart(3)}), ${r.down}/${r.of} down${tail}`);
}
const cleared = rows.filter((r) => r.status === 'cleared');
const mean = (list) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : '-');
console.log(`  cleared ${cleared.length} of ${rows.length}; of those, ${Math.min(...cleared.map((r) => r.t))} to ${Math.max(...cleared.map((r) => r.t))} s, lowest health ${Math.min(...cleared.map((r) => r.low))} to ${Math.max(...cleared.map((r) => r.low))} (mean ${mean(cleared.map((r) => r.low))})`);
