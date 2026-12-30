// Virgil, AD's numbers for his weapons of 2026-12-24, 2026-12-27, 2026-12-28 and 2026-12-30 (assets/models/<gun>/<gun>.json): how long each clip is and
// the moments inside it (the lever down, a shell in, the gun shut, the hammers back), where the gun is held, and
// its paints. The picture (src/view/arms.js) and the sound (src/audio/sound.js) both read the moments here, so the
// eye and the ear agree, and a new cut of a gun brings its own numbers. Nothing here is a rule of the game.

import rifle from '../../assets/models/rifle/rifle.json';
import shotgun from '../../assets/models/shotgun/shotgun.json';
import sawnoff from '../../assets/models/sawnoff/sawnoff.json';
import longrifle from '../../assets/models/longrifle/longrifle.json';
import knife from '../../assets/models/knife/knife.json';
import heavy from '../../assets/models/heavy/heavy.json';
import pair from '../../assets/models/pair/pair.json';
import derringer from '../../assets/models/derringer/derringer.json';
import dynamite from '../../assets/models/dynamite/dynamite.json';
import lasso from '../../assets/models/lasso/lasso.json';
import axe from '../../assets/models/axe/axe.json';
import oil from '../../assets/models/oil/oil.json';
import harpoon from '../../assets/models/harpoon/harpoon.json';
import quick from '../../assets/models/quick/quick.json';
import marshal from '../../assets/models/marshal/marshal.json';
import nine from '../../assets/models/nine/nine.json';
import thirty from '../../assets/models/thirty/thirty.json';
import broom from '../../assets/models/broom/broom.json';
import hayfork from '../../assets/models/hayfork/hayfork.json';
import hook from '../../assets/models/hook/hook.json';
import anchor from '../../assets/models/anchor/anchor.json';
import rocket from '../../assets/models/rocket/rocket.json';

export const ARMS = { rifle, shotgun, sawnoff, longrifle, knife, heavy, pair, derringer, dynamite, lasso, axe, oil, harpoon, quick, marshal, nine, thirty, broom, hayfork, hook, anchor, rocket };

/**
 * A reload done in one move (the coach gun, the sawn-off, the scoped rifle, the lady's pistol): which clip plays when `missing`
 * rounds can go in, and when each thing in it happens, in seconds, when the whole reload takes `time`.
 * → { clip, speed, time, open, in: [a shell or the round, and the second shell], shut, cocked }
 */
export function breakMoments(id, missing, time) {
  const A = ARMS[id];
  const clip = missing === 1 && A.clips.reloadOne ? 'reloadOne' : 'reload';
  const m = A.moments[clip];
  const k = time / A.clips[clip].seconds;
  return {
    clip,
    speed: 1 / k,
    time,
    open: (m.open ?? m.lever) * k,
    in: [m.in, m.in2].flat().filter((t) => t !== undefined).map((t) => t * k),
    shut: (m.shut2 ?? m.shut ?? m.home) * k,
    cocked: m.cocked * k,
  };
}
