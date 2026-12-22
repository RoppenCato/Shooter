// The player's own settings, kept in the browser between visits. Read with care: a setting that cannot be read
// gives the usual one, never a crash.

const KEY = 'shooter.settings.v1';

export const DEFAULTS = { sensitivity: 1, invertY: false, fov: 95, quality: 'high', volume: 0.8, difficulty: 'normal', fullscreen: true, beat: 0 };

const RANGE = { sensitivity: [0.2, 3], fov: [70, 115], volume: [0, 1] };

export function loadSettings() {
  const s = { ...DEFAULTS };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    for (const k of Object.keys(DEFAULTS)) {
      if (typeof raw[k] !== typeof DEFAULTS[k]) continue;
      s[k] = RANGE[k] ? Math.max(RANGE[k][0], Math.min(RANGE[k][1], raw[k])) : raw[k];
    }
  } catch {
    // the usual settings
  }
  if (!['low', 'medium', 'high'].includes(s.quality)) s.quality = DEFAULTS.quality;
  if (!['easy', 'normal', 'hard'].includes(s.difficulty)) s.difficulty = DEFAULTS.difficulty;
  if (![0, 1, 2].includes(s.beat)) s.beat = DEFAULTS.beat;
  return s;
}

export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // a browser that keeps nothing: the settings last until the page is shut
  }
}
