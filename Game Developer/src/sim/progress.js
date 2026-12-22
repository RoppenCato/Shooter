// What is kept between sessions: which levels are cleared, with the best time and bounty. Pure: the browser's
// storage is src/game/storage.js. The save carries a version from day one, with a step from each version to the
// next, and a save that cannot be read gives a new one, never a crash.

export const SAVE_VERSION = 1;

export function newSave() {
  return { version: SAVE_VERSION, levels: {} };
}

/** Steps an older save up to this version, one version at a time. A save from a newer game is left alone. */
const MIGRATIONS = {
  // 1: (s) => ({ ...s, version: 2, ... }),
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
      levels[id] = { cleared: !!v.cleared, bestTime: finite(v.bestTime), bestBounty: finite(v.bestBounty) };
    }
  }
  return { version: SAVE_VERSION, levels };
}

/** A new save with a cleared level written in; the best time and bounty are kept. */
export function recordClear(save, levelId, stats) {
  const old = save.levels[levelId] ?? { cleared: false, bestTime: null, bestBounty: null };
  const bestTime = old.bestTime === null ? stats.time : Math.min(old.bestTime, stats.time);
  const bestBounty = old.bestBounty === null ? stats.bounty : Math.max(old.bestBounty, stats.bounty);
  return { ...save, levels: { ...save.levels, [levelId]: { cleared: true, bestTime, bestBounty } } };
}

/** A level can be played when it is the first, or the one before it is cleared. */
export function unlocked(save, order, index) {
  return index === 0 || !!save.levels[order[index - 1]]?.cleared;
}

function finite(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}
