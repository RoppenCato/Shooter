// The test bot plays a level on MANY seeds, on all the processor's cores. For tuning: six seeds are too few to tune
// a level by (one unlucky seed in six looks like a broken level; docs/lessons.md, 18).
//
//   npm run bot:many -- amber-lake              Gunslinger, seeds 1 to 16
//   npm run bot:many -- amber-lake hard 24      a difficulty (easy · normal · hard · all), seeds 1 to 24
//   npm run bot:many -- all all                 every level on every difficulty: one line each, and who fell where
//
// The numbers are the honest bot's: it presses only what a player can press, and it can fall. It gets the level's own
// time (its par), ten minutes at the least. Wade, GD, 2026-12-27.

import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { open } from './load.mjs';

const [id, difficulty = 'normal', count = '16'] = process.argv.slice(2);
const game = await open();
const { LEVELS } = await game.load('/src/data/levels/index.js');
const { DIFFICULTY } = await game.load('/src/data/enemies.js');
await game.close();
const levels = id === 'all' ? LEVELS : LEVELS.filter((l) => l.id === id);
const difficulties = difficulty === 'all' ? Object.keys(DIFFICULTY) : [difficulty];
if (!levels.length) {
  console.error(`No level is called "${id}". The levels: ${LEVELS.map((l) => l.id).join(', ')}, or all`);
  process.exit(1);
}
if (!difficulties.every((d) => DIFFICULTY[d])) {
  console.error(`No difficulty is called "${difficulty}". They are: ${Object.keys(DIFFICULTY).join(', ')}, or all`);
  process.exit(1);
}

const jobs = levels.flatMap((l) => difficulties.flatMap((d) => Array.from({ length: Number(count) }, (_, i) => ({ id: l.id, difficulty: d, seed: i + 1, maxSeconds: Math.max(600, l.par ?? 0) }))));
const games = new Array(jobs.length);
let given = 0;
const worker = fileURLToPath(new URL('./bot-worker.mjs', import.meta.url));
await Promise.all(
  Array.from({ length: Math.min(jobs.length, Math.max(2, availableParallelism() - 3)) }, () =>
    new Promise((done) => {
      const child = fork(worker);
      let mine = -1;
      child.on('message', (m) => {
        if (m.n !== undefined) games[m.n] = m.game ?? { status: `no result (${m.error})` };
        mine = given < jobs.length ? given++ : -1;
        if (mine < 0) {
          child.disconnect();
          done();
        }
        else child.send({ n: mine, ...jobs[mine] });
      });
      child.on('exit', () => {
        if (mine >= 0) games[mine] = { status: 'no result (the process ended)' };
        done();
      });
    }),
  ),
);

const mean = (list) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : '-');
const n = (v, w = 3) => String(Math.round(v)).padStart(w);
for (const l of levels) for (const d of difficulties) {
  const rows = jobs.map((j, k) => ({ ...j, ...games[k] })).filter((r) => r.id === l.id && r.difficulty === d);
  const won = rows.filter((r) => r.status === 'cleared');
  const where = (r) => `seed ${r.seed} ${r.status === 'dead' ? 'fell' : r.status} at (${r.x?.toFixed(0)}, ${r.z?.toFixed(0)}) after ${n(r.t ?? 0, 1)} s`;
  if (jobs.length > Number(count)) {
    const lost = rows.filter((r) => r.status !== 'cleared');
    console.log(`${l.id.padEnd(14)} ${DIFFICULTY[d].name.padEnd(10)} cleared ${String(won.length).padStart(2)} of ${rows.length}, in ${n(Math.min(...won.map((r) => r.t)))} to ${n(Math.max(...won.map((r) => r.t)))} s (mean ${mean(won.map((r) => r.t))}), hurt ${mean(rows.map((r) => r.stats?.damageTaken ?? 0))}${lost.length ? `; ${lost.map(where).join(', ')}` : ''}`);
    continue;
  }
  console.log(`${l.id}, ${DIFFICULTY[d].name}, the honest bot on ${rows.length} seeds:`);
  for (const r of rows) console.log(r.t === undefined ? `  seed ${n(r.seed, 2)}: ${r.status}` : `  seed ${n(r.seed, 2)}: ${r.status.padEnd(7)} after ${n(r.t)} s, health ${n(r.health)} (lowest ${n(r.low)}), ${r.of - r.left}/${r.of} down${r.status === 'cleared' ? '' : `, at (${r.x.toFixed(1)}, ${r.z.toFixed(1)})`}`);
  console.log(`  cleared ${won.length} of ${rows.length}; of those, ${n(Math.min(...won.map((r) => r.t)))} to ${n(Math.max(...won.map((r) => r.t)))} s, lowest health ${n(Math.min(...won.map((r) => r.low)))} to ${n(Math.max(...won.map((r) => r.low)))} (mean ${mean(won.map((r) => r.low))})`);
}
