// A player who wanders: for every level he is set down at many places a man can stand, and for half a minute each he
// runs, jumps, crouches, pushes and presses E as luck has it. It looks for what the test bot never meets, because the
// bot walks the shortest way: a hole in the world's edge, a floor one falls through, a corner one cannot get out of,
// a place with no way back to the rest of the level (the gold stars could not be fetched from there), an error in the
// rules. Before it calls a place a trap it tries to run and to jump out of it in 24 directions. The outlaws are taken away (their balls would end the walk).
//
//   npm run roam                     every level, 160 walks each
//   npm run roam -- amber-lake 600   one level, more walks
//
// Each level runs in several processes at once. Wade, GD, 2026-12-27, for Robin's "playtest each level and look for
// bugs to fix".

import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { open } from './load.mjs';

const args = process.argv.slice(2);
const me = fileURLToPath(import.meta.url);

if (args[0] === '--part') {
  const [, id, from, to] = args;
  const game = await open();
  const { readLevel } = await game.load('/src/sim/level.js');
  const { createGame, stepGame, STEP } = await game.load('/src/sim/game.js');
  const { cloneNav, nodeX, nodeZ, standAt, nearestOpen } = await game.load('/src/sim/nav.js');
  const { makeRng, next } = await game.load('/src/sim/rand.js');
  const { makeBot, botInput } = await game.load('/src/sim/bot.js');
  const { LEVELS } = await game.load('/src/data/levels/index.js');
  const { level } = readLevel(LEVELS.find((l) => l.id === id));
  const all = cloneNav(level.nav);
  // Where the walking begins: at the first step he takes himself, not where a cart that carries him there sets out.
  const from0 = level.foot ?? level.spawn;
  const ground = all.piece[nearestOpen(all, from0.x, from0.y, from0.z)];
  for (const d of level.doors) for (const c of d.cells) all.blocked[c] = 0;
  const [bx0, bz0, bx1, bz1] = level.bounds;
  const floor = level.train ? -1 : level.gone ?? (level.water ? level.water.y - 4 : -0.6);
  const found = [];
  let seconds = 0;
  const still = { fwd: 0, strafe: 0, crouch: false, sprint: false, jump: false, use: false, fire: false, firePressed: false, alt: false, altPressed: false, reload: false, weapon: null, cycle: 0, yaw: 0, pitch: 0 };
  /** Can he walk from here to where the level began? */
  const home = (p) => {
    const i = standAt(all, p.x, p.y, p.z);
    return i >= 0 && all.piece[i] === ground;
  };
  /** A swimmer makes for the shore as the test bot does: does he stand on dry ground within 70 seconds? */
  const ashore = (at) => {
    const g = createGame(level, { seed: 1 });
    for (const e of g.enemies) Object.assign(e, { alive: false, state: 'dead' });
    const p = g.player;
    Object.assign(p, { x: at[0], y: at[1], z: at[2], px: at[0], py: at[1], pz: at[2] });
    const bot = makeBot({ seed: 1 });
    for (let s = 0; s < 70 / STEP && p.alive; s++) {
      stepGame(g, botInput(g, bot, STEP), STEP);
      if (s % 30 === 29 && p.onGround && !p.swim && home(p)) return true;
    }
    return false;
  };
  /** Runs and jumps away from a place in 24 directions, five seconds each.
   * `free`: he gets a metre and more away; `back`: and to a place with a way home. */
  const leave = (at) => {
    let free = false;
    for (const jumpy of [false, true]) for (let a = 0; a < 24; a++) {
      const g = createGame(level, { seed: 1 });
      for (const e of g.enemies) Object.assign(e, { alive: false, state: 'dead' });
      const p = g.player;
      Object.assign(p, { x: at[0], y: at[1], z: at[2], px: at[0], py: at[1], pz: at[2] });
      for (let s = 0; s < 5 / STEP && p.alive; s++) {
        stepGame(g, { ...still, fwd: 1, yaw: (a * Math.PI) / 12, jump: jumpy && s % 14 === 0, use: s % 20 === 0 && g.prompt?.kind === 'door' && !g.prompt.door.open });
        if (Math.hypot(p.x - at[0], p.z - at[2]) > 1) free = true;
        if (s % 30 === 29 && p.alive && p.onGround && home(p)) return { free: true, back: true };
      }
    }
    return { free, back: false };
  };
  /** The same from where he stands in a game under way, with the things he has moved and the doors he has shut: one
   * direction after another. A fall off the train ends it, and is no trap. */
  const goOn = (g) => {
    const p = g.player;
    for (const jumpy of [false, true]) for (let a = 0; a < 24; a++) for (let s = 0; s < 3 / STEP; s++) {
      stepGame(g, { ...still, fwd: 1, yaw: (a * 7 * Math.PI) / 12, jump: jumpy && s % 14 === 0, use: s % 20 === 0 && g.prompt?.kind === 'door' && !g.prompt.door.open });
      if (!p.alive || g.status !== 'playing' || (s % 30 === 29 && p.onGround && home(p))) return true;
    }
    return false;
  };
  for (let n = Number(from); n < Number(to); n++) {
    const rng = makeRng(n * 7919 + 13);
    const R = () => next(rng);
    const g = createGame(level, { seed: n + 1 });
    for (const e of g.enemies) Object.assign(e, { alive: false, state: 'dead' });
    const p = g.player;
    // Down at a place that can be walked to from the start (any place, for one walk in four: a roof, a ledge).
    for (let k = 0; k < 400; k++) {
      const i = Math.floor(R() * all.n);
      if (all.blocked[i]) continue;
      const [x, y, z] = [nodeX(all, i), all.y[i], nodeZ(all, i)];
      if (n % 4 && all.piece[i] !== ground) continue;
      if (level.gone != null && y <= level.gone + 0.05) continue; // down there he is dead
      Object.assign(p, { x, y: y + 0.02, z, px: x, py: y + 0.02, pz: z });
      break;
    }
    const start = [p.x, p.y, p.z].map((v) => +v.toFixed(1));
    const say = (what) => found.push({ what, n, start, at: [p.x, p.y, p.z].map((v) => +v.toFixed(2)), t: +g.t.toFixed(1) });
    let yaw = R() * 6.28;
    let turn = 0;
    let hold = {};
    let left = 0;
    let moved = [p.x, p.y, p.z];
    let held = 0;
    try {
      for (let s = 0; s < 30 / STEP; s++) {
        left -= STEP;
        if (left <= 0) {
          left = 0.3 + R() * 1.6;
          yaw += (R() - 0.5) * 3;
          turn = R() < 0.3 ? (R() - 0.5) * 4 : 0;
          hold = { fwd: R() < 0.85 ? 1 : R() < 0.5 ? -1 : 0, strafe: R() < 0.35 ? (R() < 0.5 ? 1 : -1) : 0, crouch: R() < 0.12, sprint: R() < 0.45, jumpy: R() < 0.45 };
        }
        yaw += turn * STEP;
        stepGame(g, { yaw, pitch: 0, fwd: hold.fwd, strafe: hold.strafe, crouch: hold.crouch, sprint: hold.sprint, jump: hold.jumpy && s % 14 === 0, use: R() < 0.02, fire: false, firePressed: false, alt: false, altPressed: R() < 0.004, reload: false, weapon: null, cycle: 0 });
        seconds += STEP;
        if (![p.x, p.y, p.z, p.vy].every(Number.isFinite)) {
          say('a place that is no number');
          break;
        }
        if (!p.alive || g.status !== 'playing') break; // fell off the train or the mesa: that is the rule, not a bug
        if (p.y < floor) {
          say('under the ground');
          break;
        }
        if (p.x < bx0 - 0.5 || p.x > bx1 + 0.5 || p.z < bz0 - 0.5 || p.z > bz1 + 0.5) {
          say('outside the level');
          break;
        }
        // Held fast: seven seconds of running and jumping every way, and not half a metre gained.
        if (Math.hypot(p.x - moved[0], p.y - moved[1], p.z - moved[2]) > 0.5) {
          moved = [p.x, p.y, p.z];
          held = 0;
        } else if ((held += STEP) > 7) {
          held = 0;
          if (!leave([p.x, p.y, p.z]).free) {
            say('held fast');
            break;
          }
        }
      }
      // Where he ended: is there a way from here to the rest of the level?
      if (p.alive && g.status === 'playing' && !(p.onGround && home(p)) && !((p.swim || p.wet > 0.35) && ashore([p.x, p.y, p.z])) && !leave([p.x, p.y, p.z]).back && !goOn(g)) say(p.swim ? 'in the water, no way out found' : 'no way back found');
    } catch (err) {
      say(`an error: ${String(err?.stack ?? err).split('\n').slice(0, 3).join(' | ')}`);
    }
  }
  await game.close();
  console.log(JSON.stringify({ found, seconds }));
  process.exit(0);
}

const game = await open();
const { LEVELS } = await game.load('/src/data/levels/index.js');
await game.close();
const ids = args[0] ? LEVELS.filter((l) => l.id === args[0]).map((l) => l.id) : LEVELS.map((l) => l.id);
if (!ids.length) {
  console.error(`No level is called "${args[0]}". The levels: ${LEVELS.map((l) => l.id).join(', ')}`);
  process.exit(1);
}
const walks = Number(args[1] ?? 160);
const PART = 20;
const jobs = ids.flatMap((id) => Array.from({ length: Math.ceil(walks / PART) }, (_, k) => ({ id, from: k * PART, to: Math.min(walks, (k + 1) * PART) })));
const out = new Map(ids.map((id) => [id, { found: [], seconds: 0 }]));
const one = (job) =>
  new Promise((done) => {
    const child = spawn(process.execPath, [me, '--part', job.id, String(job.from), String(job.to)]);
    let text = '';
    let err = '';
    child.stdout.on('data', (d) => (text += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('close', () => {
      const o = out.get(job.id);
      try {
        const r = JSON.parse(text.trim().split('\n').pop());
        o.found.push(...r.found);
        o.seconds += r.seconds;
      } catch {
        o.found.push({ what: `no answer: ${err.trim().split('\n').pop()}`, n: job.from, start: [], at: [], t: 0 });
      }
      done();
    });
  });
await Promise.all(
  Array.from({ length: Math.max(2, availableParallelism() - 4) }, async () => {
    while (jobs.length) await one(jobs.shift());
  }),
);
for (const [id, o] of out) {
  console.log(`${id}: ${walks} walks, ${Math.round(o.seconds / 60)} minutes of play, ${o.found.length} finds`);
  for (const f of o.found.sort((a, b) => a.what.localeCompare(b.what) || a.at[0] - b.at[0])) console.log(`  ${f.what} at (${f.at.join(', ')}) after ${f.t} s, walk ${f.n} from (${f.start.join(', ')})`);
}
