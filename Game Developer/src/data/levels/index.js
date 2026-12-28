// The levels, in the order they are played. Adding a level is a file here and a line in this list; the game's
// code never names a level (test/level.test.js reads the code to be sure).

import bitterWells from './bitter-wells.js';
import lanternGulch from './lantern-gulch.js';
import noonTrain from './noon-train.js';
import canyonQueen from './canyon-queen.js';
import amberLake from './amber-lake.js';
import paperCircus from './paper-circus.js';
import silverStair from './silver-stair.js';
import allSouls from './all-souls.js';
import lowWater from './low-water.js';
import trialHouses from './trial-houses.js';
import { PICKUPS } from '../pickups.js';

export const LEVELS = [bitterWells, lanternGulch, noonTrain, canyonQueen, amberLake, paperCircus, silverStair, allSouls, lowWater];

// Trials: places to try a thing in, no levels of the game. One is on no card of the menu and comes after the
// levels only when its own link names it (?level=<its id>).
export const TRIALS = [trialHouses];

/** The weapons that lie in a level (Robin, 2026-12-27: "1-2 new weapons on each map"). */
export const weaponsIn = (level) => level.pickups.map((p) => PICKUPS[p.kind].weapon).filter((id) => id && id !== 'knife');

/** What a player who has come to this level can have found on the way. */
export function weaponsBefore(id) {
  const n = LEVELS.findIndex((l) => l.id === id);
  return LEVELS.slice(0, Math.max(0, n)).flatMap(weaponsIn);
}
