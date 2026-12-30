import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { stepGame, bountyOf } from '../src/sim/game.js';
import { makeBot, botInput } from '../src/sim/bot.js';
import { newSave, readSave, recordClear, recordTry, SAVE_VERSION, owned, carried, setBelt, recordFound } from '../src/sim/progress.js';
import { LEVELS } from '../src/data/levels/index.js';
import { yard, game, run, keys, walkTo, fmt } from './helpers.js';

// A hut with a locked door, the key lying outside, an outlaw inside: the whole loop in a small place.
const HUT = {
  spawn: { at: [0, 10], yaw: 0 },
  boxes: [],
  buildings: [{ id: 'hut', kind: 'adobe', at: [0, -6], size: [6, 6], doors: [{ side: 's', locked: 'iron' }] }],
  enemies: [{ id: 'inside', type: 'gunman', at: [0, -6], face: 0 }],
  pickups: [{ kind: 'key-iron', at: [6, 10] }, { kind: 'tonic', at: [-3, 10] }, { kind: 'weapon-shotgun', at: [0, 4] }],
  goal: { type: 'boss', enemy: 'inside' },
};

describe('a level, start to cleared', () => {
  it('the door is locked, E says why, the key opens it, the outlaw falls, the level is cleared', () => {
    const g = game(yard(HUT));
    const door = g.doors[0];
    run(g, 2.6, keys({ fwd: 1 })); // up to the door
    expect(g.prompt?.text).toMatch(/Locked/);
    let ev = run(g, 0.05, keys({ use: true }));
    expect(ev.some((e) => e.type === 'locked')).toBe(true);
    expect(door.solid).toBe(true);
    run(g, 0.3, keys({ fwd: 1 }));
    const zAtDoor = g.player.z;
    console.log(`game: the locked door stops the player at z = ${fmt(zAtDoor)} (the door is at ${fmt(door.cz)}); E says "${g.prompt.text}"`);
    expect(zAtDoor).toBeGreaterThan(door.cz + 0.25);
    // Fetch the key and come back to the door.
    walkTo(g, 6, 10);
    expect(g.keys.iron).toBe(true);
    walkTo(g, 0, 2);
    run(g, 1.2, keys({ fwd: 1 }));
    expect(g.prompt?.text).toMatch(/Unlock/);
    ev = run(g, 0.05, keys({ use: true }));
    expect(ev.some((e) => e.type === 'unlocked')).toBe(true);
    expect(door.open).toBe(true);
    // He has the coach gun from the way up; both barrels through the doorway.
    expect(g.weapons.current).toBe('shotgun');
    ev = run(g, 3, (i) => keys({ alt: true, altPressed: i % 40 === 0, pitch: -0.08, fwd: i < 20 ? 1 : 0 }));
    console.log(`game: unlocked, opened, fired; status "${g.status}", bounty $${g.stats.bounty}, shots ${g.stats.shots}, kills ${g.stats.kills}`);
    expect(g.status).toBe('cleared');
    expect(ev.some((e) => e.type === 'cleared')).toBe(true);
    expect(g.stats.bounty).toBe(bountyOf(g));
  });

  it('a tonic is left lying at full health and drunk when hurt', () => {
    const g = game(yard(HUT));
    walkTo(g, -3, 10);
    expect(g.pickups.find((p) => p.kind === 'tonic').taken).toBe(false);
    g.player.health = 40;
    run(g, 0.1, keys({}));
    expect(g.player.health).toBe(65);
  });

  it('the same seed and the same keys play the same game; another seed does not', () => {
    const play = (seed) => {
      const g = game(readLevel(LEVELS[0]).level, { seed });
      const bot = makeBot();
      for (let i = 0; i < 60 * 40; i++) stepGame(g, botInput(g, bot, 1 / 60));
      return `${fmt(g.player.x, 4)} ${fmt(g.player.z, 4)} ${g.player.health} ${g.stats.shots} ${g.stats.kills} ${g.rng.a}`;
    };
    const a = play(5);
    const b = play(5);
    const c = play(6);
    console.log(`game: 40 s of the bot in level 1, seed 5 twice: "${a}" and "${b}"; seed 6: "${c}"`);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });

  it('nothing in a long game is ever not a number', () => {
    const g = game(readLevel(LEVELS[0]).level, { seed: 3 });
    const bot = makeBot();
    let bad = 0;
    for (let i = 0; i < 60 * 90; i++) {
      stepGame(g, botInput(g, bot, 1 / 60));
      const p = g.player;
      if (![p.x, p.y, p.z, p.vx, p.vy, p.vz, p.health].every(Number.isFinite)) bad += 1;
      for (const e of g.enemies) if (![e.x, e.y, e.z, e.yaw, e.health].every(Number.isFinite)) bad += 1;
    }
    expect(bad).toBe(0);
  });
});

describe('the save', () => {
  it('keeps the best time and bounty, and carries a version', () => {
    let s = newSave();
    s = recordTry(s, 'one', 2);
    expect(s.levels.one).toEqual({ cleared: false, bestTime: null, bestBounty: null, stars: 2, on: null });
    expect(recordTry(s, 'one', 1)).toBe(s);
    s = recordClear(s, 'one', { time: 200, bounty: 300, stars: 3 }, 'hard');
    s = recordClear(s, 'one', { time: 250, bounty: 420, stars: 3 }, 'normal');
    console.log(`save: version ${s.version}; level one best time ${s.levels.one.bestTime} s, best bounty $${s.levels.one.bestBounty}`);
    expect(s.levels.one).toEqual({ cleared: true, bestTime: 200, bestBounty: 420, stars: 3, on: 'hard' });
    expect(readSave(JSON.stringify(s))).toEqual(s);
  });
  it('a save that cannot be read gives a new one, never a crash', () => {
    for (const junk of ['', 'not json', '{"version":"x"}', '[]', 'null', JSON.stringify({ version: SAVE_VERSION + 5, levels: {} }), JSON.stringify({ version: 1, levels: 7 })]) {
      expect(readSave(junk)).toEqual(newSave());
    }
    expect(readSave({ version: 1, levels: { a: { cleared: 1, bestTime: 'x' }, b: null } }).levels).toEqual({ a: { cleared: true, bestTime: null, bestBounty: null, stars: 3, on: null } });
    // A save from before 2026-12-27: what it knew is kept, and a cleared level had its three stars.
    expect(readSave({ version: 1, levels: { a: { cleared: true, bestTime: 90, bestBounty: 700 }, b: { cleared: false, bestTime: null, bestBounty: null } } }).levels).toEqual({ a: { cleared: true, bestTime: 90, bestBounty: 700, stars: 3, on: null }, b: { cleared: false, bestTime: null, bestBounty: null, stars: 0, on: null } });
  });
  it('a weapon found is his for good and takes the first free key; the bar has nine places and keeps the empty ones', () => {
    let s = newSave();
    const at = (...ids) => Array.from({ length: 9 }, (_, i) => ids[i] ?? null);
    expect(owned(s)).toEqual(['knife', 'revolver']);
    expect(carried(s)).toEqual(at('knife', 'revolver')); // Robin, 2026-12-30: "the normal pistol as base on 2, and knife on 1"
    for (const id of ['rifle', 'shotgun', 'lasso', 'heavy']) s = recordFound(s, id);
    expect(s.found).toEqual(['rifle', 'shotgun', 'lasso', 'heavy']);
    expect(carried(s)).toEqual(at('knife', 'revolver', 'rifle', 'shotgun', 'lasso', 'heavy'));
    expect(recordFound(s, 'rifle')).toBe(s);
    expect(recordFound(s, 'knife')).toBe(s);
    s = setBelt(s, ['heavy', 'heavy', 'pair', null, 'rifle']); // the pair is not his yet
    expect(carried(s)).toEqual(at('heavy', null, null, null, 'rifle'));
    expect(readSave(JSON.stringify(s))).toEqual(s); // the next time he opens the page it stands as he left it
    expect(carried(recordFound(s, 'quick'))).toEqual(at('heavy', 'quick', null, null, 'rifle'));
    expect(carried(setBelt(s, []))).toEqual(at('knife', 'revolver')); // nobody goes with empty hands
    expect(readSave({ ...s, found: ['rifle', 'nonsense', 7], belt: ['nonsense', 'rifle', 'pair'] })).toEqual({ ...s, found: ['rifle'], belt: at(null, 'rifle') });
    // A full bar stays as it is: what he finds then waits on the page.
    const all = ['rifle', 'shotgun', 'lasso', 'heavy', 'quick', 'nine', 'marshal', 'broom'].reduce(recordFound, newSave());
    expect(owned(all)).toHaveLength(10);
    expect(carried(all)).toEqual(['knife', 'revolver', 'rifle', 'shotgun', 'lasso', 'heavy', 'quick', 'nine', 'marshal']);
  });
  it('a save from before the belt keeps the guns every level gave him then', () => {
    const old = readSave({ version: 2, levels: { a: { cleared: true, bestTime: 90, bestBounty: 700, stars: 3, on: 'easy' } } });
    expect(old.levels.a.on).toBe('easy');
    expect(carried(old).filter(Boolean)).toEqual(['knife', 'revolver', 'rifle', 'shotgun', 'longrifle']);
    expect(owned(old)).toContain('sawnoff');
    expect(carried(readSave({ version: 2, levels: {} })).filter(Boolean)).toEqual(['knife', 'revolver']);
    // One from before the bar: the knife on 1 and his belt after it.
    const three = readSave({ version: 3, levels: {}, found: ['axe', 'heavy'], belt: ['heavy', 'revolver', 'axe'] });
    expect(carried(three)).toEqual(['knife', 'heavy', 'revolver', 'axe', null, null, null, null, null]);
  });
});
