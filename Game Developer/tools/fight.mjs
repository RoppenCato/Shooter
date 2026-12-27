// Only the fights with the wanted men, many times over: for tuning src/data/bosses.js. The bot starts some ten metres
// before the man with every gun and full pockets; nobody else is there, unless `--men` is given.
//
//   node tools/fight.mjs                       all six, Gunslinger, seeds 1 to 12: one line each
//   node tools/fight.mjs quill hard 24         one man (his id in the level), a difficulty, how many seeds
//   node tools/fight.mjs quill normal 1 --tell what he did and when, second by second
//
// Wade, GD, 2026-12-27.

import { open } from './load.mjs';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [who = 'all', difficulty = 'normal', count = '12'] = args;
const tell = process.argv.includes('--tell');
const men = process.argv.includes('--men');
const game = await open();
const { LEVELS } = await game.load('/src/data/levels/index.js');
const { readLevel } = await game.load('/src/sim/level.js');
const { createGame, stepGame, STEP } = await game.load('/src/sim/game.js');
const { makeBot, botInput } = await game.load('/src/sim/bot.js');
const { findPath, cloneNav } = await game.load('/src/sim/nav.js');
const { giveAmmo } = await game.load('/src/sim/weapons.js');
const { clearLine } = await game.load('/src/sim/collide.js');

for (const data of LEVELS) {
  const read = readLevel(data);
  if (read.errors.length) console.log(read.errors.join('\n'));
  const { level } = read;
  const id = level.goal.enemy;
  if (!id || (who !== 'all' && who !== id)) continue;
  const b = level.enemies.find((e) => e.id === id);
  // Back along the way from the start: the last place he can be seen from, no nearer than nine metres.
  const open2 = cloneNav(level.nav);
  for (const d of level.doors) for (const c of d.cells) open2.blocked[c] = 0;
  const way = findPath(open2, level.spawn.x, level.spawn.y, level.spawn.z, b.x, b.y, b.z, 400000);
  let from = null;
  for (let i = way.length - 1; i > 0 && !from; i--) {
    const [ax, az, ay] = way[i];
    const [bx, bz, by] = way[i - 1];
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5);
    for (let k = 0; k <= n && !from; k++) {
      const [x, z, y] = [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, ay + ((by - ay) * k) / n];
      const d = Math.hypot(x - b.x, z - b.z);
      if (d > 9 || (d > 4 && !clearLine(level.world, x, y + 1.6, z, b.x, b.y + 1.5, b.z))) from = [x, y, z];
    }
  }
  const out = [];
  for (let seed = 1; seed <= Number(count); seed++) {
    const g = createGame(readLevel(data).level, { seed, difficulty, loadout: ['rifle', 'shotgun'] });
    const p = g.player;
    [p.x, p.y, p.z] = from;
    p.yaw = Math.atan2(-(b.x - p.x), -(b.z - p.z));
    for (const a of ['revolver', 'rifle', 'shotgun']) giveAmmo(g.weapons, a, 60);
    for (const d of g.level.doors) if (d.locked) g.keys[d.locked] = true;
    if (!men) g.enemies = g.enemies.filter((e) => e.id === id);
    for (const k of g.pickups) if (k.kind !== 'star') k.taken = true;
    const e = g.enemies.find((o) => o.id === id);
    const bot = makeBot({ seed });
    const did = {};
    let hurt = 0;
    let last = '';
    while (e.alive && p.alive && g.t < 240) {
      for (const ev of stepGame(g, botInput(g, bot, STEP), STEP)) {
        if (ev.type === 'playerHurt') hurt += ev.amount;
        const what = ev.type === 'boss' ? ev.what : ['blast', 'steam', 'lampsOut', 'slam'].includes(ev.type) ? ev.type : ev.type === 'enemyDied' && ev.id === id ? 'DOWN' : null;
        if (what) did[what] = (did[what] ?? 0) + 1;
        const line = `${g.t.toFixed(1)}${ev.type}`;
        if (tell && line !== last && (last = line) && (what || ev.type === 'playerHurt' || ev.type === 'enemyHurt')) console.log(`${g.t.toFixed(1).padStart(6)}  ${(what ?? ev.type).padEnd(11)} he ${e.x.toFixed(1)},${e.y.toFixed(1)},${e.z.toFixed(1)} ${Math.round(e.health)}  you ${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} ${Math.round(p.health)}  ${ev.text ?? ''}`);
      }
    }
    out.push({ seed, won: !e.alive && p.alive, late: g.t >= 240, t: g.t, hurt, did, fell: !!(e.swept || e.fell) });
  }
  const won = out.filter((o) => o.won);
  const mean = (f, l = out) => (l.reduce((s, o) => s + f(o), 0) / (l.length || 1)).toFixed(0);
  const sum = {};
  for (const o of out) for (const [k, v] of Object.entries(o.did)) sum[k] = (sum[k] ?? 0) + v / out.length;
  console.log(`${id.padEnd(7)} ${difficulty}: won ${won.length} of ${out.length}${out.some((o) => o.late) ? `, never over ${out.filter((o) => o.late).map((o) => o.seed)}` : ''}; ${mean((o) => o.t, won)} s (${Math.min(...out.map((o) => o.t)).toFixed(0)} to ${Math.max(...out.map((o) => o.t)).toFixed(0)}); harm taken ${mean((o) => o.hurt)}${out.some((o) => o.fell) ? '; HE FELL ' + out.filter((o) => o.fell).map((o) => o.seed) : ''}`);
  console.log(`        ${Object.entries(sum).map(([k, v]) => `${k} ${v.toFixed(1)}`).join('  ')}`);
}
await game.close();
process.exit(0);
