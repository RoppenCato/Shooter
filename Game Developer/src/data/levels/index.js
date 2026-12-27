// The levels, in the order they are played. Adding a level is a file here and a line in this list; the game's
// code never names a level (test/level.test.js reads the code to be sure).

import bitterWells from './bitter-wells.js';
import lanternGulch from './lantern-gulch.js';
import noonTrain from './noon-train.js';
import canyonQueen from './canyon-queen.js';
import amberLake from './amber-lake.js';
import paperCircus from './paper-circus.js';
import trialHouses from './trial-houses.js';

export const LEVELS = [bitterWells, lanternGulch, noonTrain, canyonQueen, amberLake, paperCircus];

// Trials: places to try a thing in, no levels of the game. One is on no card of the menu and comes after the
// levels only when its own link names it (?level=<its id>).
export const TRIALS = [trialHouses];
