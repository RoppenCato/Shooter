// The player's own settings, kept in the browser between visits. Read with care: a setting that cannot be read
// gives the usual one, never a crash. What each one is called and where it stands is src/ui/settings-pages.js.

import { readKeys, startKeys } from './keys.js';

const KEY = 'shooter.settings.v1';

export const DEFAULTS = {
  // The mouse
  sensitivity: 1,
  aimSpeed: 1, // times the mouse speed while the sights are up
  invertY: false,
  wheel: true, // the wheel changes the gun
  aimToggle: false, // Mouse 2 raises the sights and leaves them up
  sprintToggle: false,
  crouchToggle: false,
  // The sound
  volume: 0.8,
  music: 1, // the songs: 1 is as loud as Hank, SD laid them, 0 is none
  place: 1, // the wind, the water, the train: against the rest
  quiet: true, // silent while another window is in front
  // The picture
  quality: 'high',
  fov: 95,
  bright: 1,
  sharp: 1,
  shake: 1,
  fullscreen: true,
  fps: false,
  // The game
  difficulty: 'normal',
  cross: 'lines',
  crossSize: 1,
  hitmark: true,
  words: 1, // how big the words are while playing
  hints: true,
  way: true, // the gold mark that shows the way
  beat: 0,
};

export const RANGE = { sensitivity: [0.2, 3], aimSpeed: [0.3, 1.5], volume: [0, 1], music: [0, 2], place: [0, 1], fov: [70, 115], bright: [0.7, 1.4], sharp: [0.5, 1], shake: [0, 1], crossSize: [0.6, 2], words: [0.85, 1.5] };
export const ONE_OF = { quality: ['low', 'medium', 'high'], difficulty: ['easy', 'normal', 'hard'], cross: ['lines', 'dot', 'none'], beat: [0, 1, 2] };

/** Any value in, good settings out. */
export function readSettings(raw) {
  const s = { ...DEFAULTS, keys: startKeys() };
  if (!raw || typeof raw !== 'object') return s;
  for (const k of Object.keys(DEFAULTS)) {
    if (typeof raw[k] !== typeof DEFAULTS[k] || Number.isNaN(raw[k])) continue;
    if (ONE_OF[k] && !ONE_OF[k].includes(raw[k])) continue;
    s[k] = RANGE[k] ? Math.max(RANGE[k][0], Math.min(RANGE[k][1], raw[k])) : raw[k];
  }
  s.keys = readKeys(raw.keys);
  return s;
}

export function loadSettings() {
  try {
    return readSettings(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  } catch {
    return readSettings(null);
  }
}

export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // a browser that keeps nothing: the settings last until the page is shut
  }
}
