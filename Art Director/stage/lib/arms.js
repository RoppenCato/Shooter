// The armoury: every gun but the six-shooter, by the name the game knows it by.   Virgil, AD, 2026-12-24; the second five 2026-12-27; nine more 2026-12-30.
import { makeRig } from './arms-kit.js';
import rifle from './arms-rifle.js';
import { shotgun, sawnoff } from './arms-shotgun.js';
import longrifle from './arms-longrifle.js';
import knife from './arms-knife.js';
import pair from './arms-pair.js';
import heavy from './arms-heavy.js';
import derringer from './arms-derringer.js';
import dynamite from './arms-dynamite.js';
import rocket from './arms-rocket.js';
import lasso from './arms-lasso.js';
import axe from './arms-axe.js';
import oil from './arms-oil.js';
import harpoon from './arms-harpoon.js';
import marshal from './arms-marshal.js';
import nine from './arms-nine.js';
import quick from './arms-quick.js';
import thirty from './arms-thirty.js';
import broom from './arms-broom.js';
import hayfork from './arms-hayfork.js';
import hook from './arms-hook.js';
import anchor from './arms-anchor.js';
export const ARMS = { rifle, shotgun, sawnoff, longrifle, knife, pair, heavy, derringer, dynamite, lasso, axe, oil, harpoon, marshal, nine, quick, thirty, broom, hayfork, hook, anchor, rocket };
/** For stage/lib/still.js (gunlib=arms) and the pages: buildGun({ gun: 'rifle' }). */
export function buildGun(o = {}) { return makeRig(ARMS[o.gun ?? 'rifle'], { clip: o.clip, t: o.t0 }); }
