// What is kept between sessions: which levels are cleared, with the best time and bounty, the most gold stars found in
// one go, and the hardest it was cleared on. Pure: the browser's
// storage is src/game/storage.js. The save carries a version from day one, with a step from each version to the
// next, and a save that cannot be read gives a new one, never a crash.

export const SAVE_VERSION = 2;
const HARD = ['easy', 'normal', 'hard'];

export function newSave() {
  return { version: SAVE_VERSION, levels: {} };
}

/** Steps an older save up to this version, one version at a time. A save from a newer game is left alone. */
const MIGRATIONS = {
  // 2 (2026-12-27): stars found and how hard. A level could only be cleared with all three stars; how hard is not known.
  1: (s) => ({ ...s, version: 2, levels: Object.fromEntries(Object.entries(s.levels ?? {}).map(([id, v]) => [id, v && typeof v === 'object' ? { ...v, stars: v.cleared ? 3 : 0, on: null } : v])) }),
};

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
  return { version: SAVE_VERSION, levels };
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
