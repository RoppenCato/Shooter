import { afterAll, describe, expect, it } from 'vitest';
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { LEVELS } from '../src/data/levels/index.js';
import { DIFFICULTY } from '../src/data/enemies.js';
import { fmt } from './helpers.js';

// A bot plays every level through on several seeds, pressing only what a player can press. It proves a level
// can be cleared (the key found, the door opened, the boss reached), and its numbers are the first balance:
// how long, how much health left, how many shots. When it fails, read where it stood before blaming the level:
// the bot is no gunslinger and no pathfinder of genius.
//
// The games are shared out to several workers (tools/bot-worker.mjs), the biggest levels first: one after the other
// they took more than ten minutes. Four cores are left for whatever else runs on the PC.

const WAY = [1, 2, 3, 4];
const SEEDS = [1, 2, 3, 4, 5, 6];
const HARD = ['easy', 'normal', 'hard'];

const worker = fileURLToPath(new URL('../tools/bot-worker.mjs', import.meta.url));
const queue = [];
const children = [];
let count = 0;
/** One game, played when a worker is free. */
const play = (job) => {
  const p = new Promise((done, fail) => queue.push({ ...job, n: ++count, done, fail }));
  p.catch(() => {}); // the test that waits for it tells
  return p;
};

const games = new Map();
for (const { id } of LEVELS.slice().sort((a, b) => b.enemies.length - a.enemies.length)) {
  games.set(id, {
    // 1200 s: in All Souls one bot hunts the last man all over the level and walks out after 914 (Wade, GD, 2026-12-28; 900 called it stuck).
    way: WAY.map((seed) => play({ id, seed, difficulty: 'normal', maxSeconds: 1200, sturdy: true })),
    honest: HARD.flatMap((difficulty) => SEEDS.map((seed) => play({ id, seed, difficulty }))),
  });
}

for (let i = 0; i < Math.max(2, Math.min(12, availableParallelism() - 4)); i++) {
  const child = fork(worker, { stdio: ['ignore', 'ignore', 'inherit', 'ipc'], execArgv: [] });
  let job = null;
  const next = () => {
    job = queue.shift() ?? null;
    if (!job) return child.disconnect();
    const { done, fail, ...told } = job;
    child.send(told);
  };
  child.on('message', (m) => {
    if (m.error) job.fail(new Error(m.error));
    else if (!m.ready) job.done(m.game);
    next();
  });
  child.on('exit', (code) => {
    job?.fail(new Error(`The worker stopped (${code}) in ${job.id}, seed ${job.seed}, ${job.difficulty}`));
    // With nobody left to play them, the games that wait are told so, and no test hangs.
    children.splice(children.indexOf(child), 1);
    if (!children.length) for (const j of queue.splice(0)) j.fail(new Error('No worker is left to play'));
  });
  children.push(child);
}
afterAll(() => {
  for (const c of children) c.kill();
});

describe('the bot plays every level', () => {
  for (const { id } of LEVELS) {
    it(`${id}: there is a way through (a bot that cannot fall clears it on every seed)`, async () => {
      const played = await Promise.all(games.get(id).way);
      const rows = played.map((g) => `  seed ${g.seed}: ${g.status} after ${fmt(g.t, 0)} s, ${g.stats.kills}/${g.of} down, ${g.stats.shots} shots, hurt ${g.stats.damageTaken}` + (g.status !== 'cleared' ? `, STILL AT (${fmt(g.x, 1)}, ${fmt(g.z, 1)}) with ${g.left} left, stuck at ${JSON.stringify(g.trail)}` : ''));
      console.log(`${id}, a bot that cannot fall:\n${rows.join('\n')}`);
      expect(played.filter((g) => g.status === 'cleared').length, 'every seed finds the way through').toBe(WAY.length);
    }, 600000);

    it(`${id}: the balance, played honestly on the three difficulties (printed, to be read)`, async () => {
      const played = await Promise.all(games.get(id).honest);
      const of = (difficulty) => played.slice(HARD.indexOf(difficulty) * SEEDS.length).slice(0, SEEDS.length);
      const rows = HARD.flatMap((difficulty) =>
        of(difficulty).map((g) => {
          const s = g.stats;
          return (
            `  ${DIFFICULTY[difficulty].name.padEnd(10)} seed ${g.seed}: ${g.status.padEnd(7)} after ${fmt(g.t, 0).padStart(3)} s, health ${String(g.health).padStart(3)} (lowest ${String(g.low).padStart(3)}), ` +
            `${s.kills}/${g.of} down (${s.headshots} head), ${s.shots} shots ${s.shots ? fmt((100 * s.hits) / s.shots, 0) : 0}% hit, hurt ${s.damageTaken}, $${s.bounty}` +
            (g.status === 'playing' ? `, STILL AT (${fmt(g.x, 1)}, ${fmt(g.z, 1)}) with ${g.left} left, stuck at ${JSON.stringify(g.trail.slice(-3))}` : '') +
            (g.status === 'dead' ? `, fell at (${fmt(g.x, 1)}, ${fmt(g.z, 1)})` : '')
          );
        }),
      );
      const cleared = (difficulty) => of(difficulty).filter((g) => g.status === 'cleared').length;
      console.log(`${id}, the bot on ${SEEDS.length} seeds:\n${rows.join('\n')}\n  cleared: Greenhorn ${cleared('easy')}/${SEEDS.length}, Gunslinger ${cleared('normal')}/${SEEDS.length}, Desperado ${cleared('hard')}/${SEEDS.length}`);
      expect(rows.length).toBe(18);
    }, 600000);
  }
});
