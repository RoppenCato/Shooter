// The armoury: every gun but the six-shooter, by the name the game knows it by.   Virgil, AD, 2026-12-24.
import { makeRig } from './arms-kit.js';
import rifle from './arms-rifle.js';
import { shotgun, sawnoff } from './arms-shotgun.js';
import longrifle from './arms-longrifle.js';
import knife from './arms-knife.js';
export const ARMS = { rifle, shotgun, sawnoff, longrifle, knife };
/** For stage/lib/still.js (gunlib=arms) and the pages: buildGun({ gun: 'rifle' }). */
export function buildGun(o = {}) { return makeRig(ARMS[o.gun ?? 'rifle'], { clip: o.clip, t: o.t0 }); }
