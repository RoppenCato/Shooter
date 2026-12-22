// The levels, in the order they are played. Adding a level is a file here and a line in this list; the game's
// code never names a level (test/level.test.js reads the code to be sure).

import bitterWells from './bitter-wells.js';
import lanternGulch from './lantern-gulch.js';

export const LEVELS = [bitterWells, lanternGulch];
