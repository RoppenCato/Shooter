// Where the save is kept: the browser's own storage. What a save is, and how an old one is read, is the pure
// src/sim/progress.js; this file only fetches and stores it.

import { readSave, newSave } from '../sim/progress.js';

const KEY = 'shooter.save';

export function loadSave() {
  try {
    return readSave(localStorage.getItem(KEY));
  } catch {
    return newSave();
  }
}

/** True when the save was written. */
export function storeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}
