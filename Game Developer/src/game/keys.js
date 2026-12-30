// What each thing you can do is called and which keys do it. Robin's keys (2026-12-22) are the ones a new player gets:
// Mouse 1 fire, Mouse 2 the gun's second way, R and Mouse 4 reload, E use, Space jump, Ctrl crouch; Shift sprints (Robin, 2026-12-27; it was sneak). The
// others are mine (Wade, GD). The Keys page of the settings changes them: two places for each, and a key does one
// thing only, so a key given away is taken from what had it.
//
// A key is written as the browser names it (`KeyW`, `ShiftLeft`), a mouse button as `Mouse0`, `Mouse1` and so on.
// Shift, Ctrl and Alt count the same on both sides of the keyboard.

/** How many places the belt has a key for. */
export const SLOTS = 10; // the nine of the bar, and one more for the first thing he finds with a full bar

/** [id, what it is called, the keys it starts with, the heading it stands under]. The order is the page's. */
export const ACTIONS = [
  ['fwd', 'Walk', ['KeyW', 'ArrowUp'], 'Legs'],
  ['back', 'Walk back', ['KeyS', 'ArrowDown'], 'Legs'],
  ['left', 'Step left', ['KeyA', 'ArrowLeft'], 'Legs'],
  ['right', 'Step right', ['KeyD', 'ArrowRight'], 'Legs'],
  ['jump', 'Jump', ['Space', null], 'Legs'],
  ['sprint', 'Sprint', ['Shift', null], 'Legs'],
  ['crouch', 'Crouch', ['Control', 'KeyC'], 'Legs'],
  ['use', 'Open, pick up, put down', ['KeyE', null], 'Hands'],
  ['lantern', 'Light or shut the lantern', ['KeyF', null], 'Hands'],
  ['fire', 'Shoot, or throw what you hold', ['Mouse0', null], 'Hands'],
  ['alt', "The gun's other way", ['Mouse2', null], 'Hands'],
  ['reload', 'Load', ['KeyR', 'Mouse3'], 'Hands'],
  ['last', 'The gun you had before', ['KeyQ', null], 'Guns'],
  // The numbers are the places in his belt (Robin, 2026-12-27: "start with knife on 1, six shooter on 2. Then before each
  // level you would choose a loadout"): what hangs in each is w.slots in src/sim/weapons.js.
  ...Array.from({ length: SLOTS }, (_, i) => [`slot${i + 1}`, `Weapon ${i + 1} in your belt`, [`Digit${(i + 1) % 10}`, null], 'Guns']),
  ['beat', 'Guns on the beat (a test)', ['KeyB', null], 'Guns'],
];

export const startKeys = () => Object.fromEntries(ACTIONS.map(([id, , keys]) => [id, [...keys]]));

/** Left and right of the same key are one key. */
export const sameKey = (code) => (/^(Shift|Control|Alt|Meta)(Left|Right)$/.test(code) ? code.replace(/Left|Right/, '') : code);

/**
 * The buttons on a mouse's side. Which of the two a player calls "Mouse 4" differs from mouse to mouse, and some mice send
 * the keyboard's "back" and "forward" keys instead: one that is given to nothing else loads the gun ("mine").
 */
const SIDE = new Set(['Mouse3', 'Mouse4', 'BrowserBack', 'BrowserForward']);

/** What a key or a button does: the action's id, or null. */
export function actionFor(keys, code) {
  const id = ACTIONS.find(([a]) => keys[a].includes(code))?.[0] ?? null;
  return id ?? (SIDE.has(code) ? 'reload' : null);
}

/** May this key be given to anything? Esc is the way out of the game, and the browser keeps F-keys for itself. */
export const mayBind = (code) => !!code && !/^(Escape|F\d+|Meta|PrintScreen|Unidentified)$/.test(code);

/**
 * Gives a key to an action, in one of its two places (0 or 1). Returns the new keys, and the action the key was taken
 * from (or null). `code` null empties the place.
 */
export function bind(keys, id, place, code) {
  const out = Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, [...v]]));
  let from = null;
  if (code) {
    for (const [k, v] of Object.entries(out)) {
      for (let i = 0; i < 2; i++) {
        if (v[i] !== code) continue;
        v[i] = null;
        if (k !== id) from = k;
      }
    }
  }
  out[id][place] = code;
  return { keys: out, from };
}

/** Reads kept keys with care: what is not a good key is empty, a missing action gets the keys it starts with. */
export function readKeys(value) {
  const start = startKeys();
  if (!value || typeof value !== 'object') return start;
  const out = {};
  const used = new Set();
  // Shift was the sneak until 2026-12-27: whatever he had given to that sprints now.
  if (Array.isArray(value.sneak) && !value.sprint) value = { ...value, sprint: value.sneak };
  const good = (c) => (typeof c === 'string' && c.length < 24 && mayBind(c) && !used.has(c) ? (used.add(c), c) : null);
  for (const [id] of ACTIONS) if (Array.isArray(value[id])) out[id] = [good(value[id][0]), good(value[id][1])];
  for (const [id] of ACTIONS) out[id] ??= start[id].map(good);
  return out;
}

/** The actions a set of keys leaves with no key at all. */
export const keyless = (keys) => ACTIONS.filter(([id]) => !keys[id][0] && !keys[id][1]).map(([id]) => id);

const NAMES = {
  Mouse0: 'Mouse 1', Mouse1: 'Mouse 3', Mouse2: 'Mouse 2', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5',
  Space: 'Space', Control: 'Ctrl', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
  Enter: 'Enter', NumpadEnter: 'Num Enter', Backspace: 'Backspace', CapsLock: 'Caps', PageUp: 'Page up', PageDown: 'Page down',
};
let layout = null;
/** What stands on the keys of this keyboard (a Swedish one has Ö where an American one has a semicolon). */
export async function readLayout() {
  try {
    layout = await navigator.keyboard?.getLayoutMap?.();
  } catch {
    layout = null;
  }
}

/** A key as it is read out: "W", "Mouse 1", "Ctrl". */
export function keyName(code) {
  if (!code) return '';
  if (NAMES[code]) return NAMES[code];
  const l = layout?.get(code);
  if (l) return l.toUpperCase();
  const m = /^(?:Key|Digit)(.)$/.exec(code);
  if (m) return m[1];
  return code.replace(/^Numpad/, 'Num ').replace(/([a-z])([A-Z])/g, '$1 $2');
}

/** The first key of an action, by name, or "no key". */
export const keyOf = (keys, id) => keyName(keys[id]?.[0] ?? keys[id]?.[1]) || 'no key';
/** Both, for the page that tells how to play. */
export const keysOf = (keys, id) => (keys[id] ?? []).filter(Boolean).map(keyName);
