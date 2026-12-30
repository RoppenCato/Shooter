// What is kept between sessions: which levels are cleared, with the best time and bounty, the most gold stars found in
// one go, and the hardest it was cleared on; the weapons found, which are his for good, and what he put on his bar the last time
// (Robin, 2026-12-30: "a big bar at the bottom with numbers 1-9 where you can add weapons ... It would remember what you used last
// time"). `belt` is that bar: nine places, a weapon's id or null, the first one on key 1. Pure: the browser's
// storage is src/game/storage.js. The save carries a version from day one, with a step from each version to the
// next, and a save that cannot be read gives a new one, never a crash.

import { WEAPONS, WEAPON_ORDER, START_GUNS, CARRY } from '../data/weapons.js';

export const SAVE_VERSION = 4;
const HARD = ['easy', 'normal', 'hard'];

export function newSave() {
  return { version: SAVE_VERSION, levels: {}, found: [], belt: bar(START_GUNS) };
}

/** Nine places from a list of any length. */
const bar = (ids) => Array.from({ length: CARRY }, (_, i) => ids[i] ?? null);

/** Steps an older save up to this version, one version at a time. A save from a newer game is left alone. */
const MIGRATIONS = {
  // 2 (2026-12-27): stars found and how hard. A level could only be cleared with all three stars; how hard is not known.
  1: (s) => ({ ...s, version: 2, levels: Object.fromEntries(Object.entries(s.levels ?? {}).map(([id, v]) => [id, v && typeof v === 'object' ? { ...v, stars: v.cleared ? 3 : 0, on: null } : v])) }),
  // 3 (2026-12-27): weapons are found once and kept. Until then every level but the first gave him these four: who has
  // cleared one loses nothing.
  2: (s) => {
    const any = Object.values(s.levels ?? {}).some((v) => v?.cleared);
    return { ...s, version: 3, found: any ? ['rifle', 'shotgun', 'sawnoff', 'longrifle'] : [], belt: any ? ['revolver', 'rifle', 'shotgun', 'longrifle'] : ['revolver'] };
  },
  // 4 (2026-12-30): a bar of nine places, the knife one of them, instead of the knife and a belt of four.
  3: (s) => ({ ...s, version: 4, belt: bar(['knife', ...(Array.isArray(s.belt) ? s.belt : ['revolver'])]) }),
};

const isGun = (id) => typeof id === 'string' && !!WEAPONS[id];

/** Every weapon he owns, in the order the game lists them. */
export const owned = (save) => WEAPON_ORDER.filter((id) => START_GUNS.includes(id) || save.found.includes(id));

/** What he starts a level with, in the order of the keys: null where a key has nothing. With an empty bar, what everybody has. */
export const carried = (save) => (save.belt.some(Boolean) ? [...save.belt] : bar(START_GUNS));

/** A new save with another bar: each place as given, but only what he owns, and each weapon once. */
export function setBelt(save, ids) {
  const mine = owned(save);
  return { ...save, belt: bar(ids).map((id, i, all) => (mine.includes(id) && all.indexOf(id) === i ? id : null)) };
}

/** A weapon found: his for good, and on the first free key when there is one. The same save when he had it. */
export function recordFound(save, id) {
  if (!isGun(id) || owned(save).includes(id)) return save;
  const next = { ...save, found: [...save.found, id] };
  const free = save.belt.indexOf(null);
  return free < 0 ? next : setBelt(next, save.belt.with(free, id));
}

/** Any value in, a good save out. */
export function readSave(value) {
  let s = value;
  if (typeof s === 'string') {
    try {
      s = JSON.parse(s);
    } catch {
      return newSave();
    }
  }
  if (!s || typeof s !== 'object' || !Number.isInteger(s.version) || s.version < 1 || s.version > SAVE_VERSION) return newSave();
  while (s.version < SAVE_VERSION) {
    const step = MIGRATIONS[s.version];
    if (!step) return newSave();
    s = step(s);
  }
  const levels = {};
  if (s.levels && typeof s.levels === 'object') {
    for (const [id, v] of Object.entries(s.levels)) {
      if (!v || typeof v !== 'object') continue;
      levels[id] = { cleared: !!v.cleared, bestTime: finite(v.bestTime), bestBounty: finite(v.bestBounty), stars: Math.max(0, Math.min(9, Math.floor(finite(v.stars) ?? 0))), on: HARD.includes(v.on) ? v.on : null };
    }
  }
  const found = [...new Set(Array.isArray(s.found) ? s.found : [])].filter((id) => isGun(id) && !START_GUNS.includes(id));
  const good = { version: SAVE_VERSION, levels, found, belt: [] };
  return setBelt(good, Array.isArray(s.belt) ? s.belt : START_GUNS);
}

const NONE = { cleared: false, bestTime: null, bestBounty: null, stars: 0, on: null };

/** A new save with a cleared level written in; the best time and bounty are kept. `on`: the difficulty's id. */
export function recordClear(save, levelId, stats, on = null) {
  const old = save.levels[levelId] ?? NONE;
  const bestTime = old.bestTime === null ? stats.time : Math.min(old.bestTime, stats.time);
  const bestBounty = old.bestBounty === null ? stats.bounty : Math.max(old.bestBounty, stats.bounty);
  return { ...save, levels: { ...save.levels, [levelId]: { cleared: true, bestTime, bestBounty, stars: Math.max(old.stars ?? 0, stats.stars ?? 0), on: HARD.indexOf(on) > HARD.indexOf(old.on) ? on : old.on } } };
}

/** A try that did not end well: the most stars found in one go are kept. The same save when it brought nothing new. */
export function recordTry(save, levelId, stars) {
  const old = save.levels[levelId] ?? NONE;
  if (!(stars > old.stars)) return save;
  return { ...save, levels: { ...save.levels, [levelId]: { ...old, stars } } };
}

function finite(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}
