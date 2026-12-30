// Virgil, AD's numbers for his weapons of 2026-12-24, 2026-12-27 and 2026-12-28 (assets/models/<gun>/<gun>.json): how long each clip is and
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

export const ARMS = { rifle, shotgun, sawnoff, longrifle, knife, heavy, pair, derringer, dynamite, lasso, axe, oil, harpoon };

/** The nine of 2026-12-30 wait for models of their own: whose hands each one borrows until then (src/view/borrowed.js; mine). */
export const BORROWED = { quick: 'heavy', marshal: 'heavy', nine: 'heavy', thirty: 'rifle', broom: 'axe', hayfork: 'axe', hook: 'axe', anchor: 'axe', rocket: 'axe' };

/** `cut`: { clip: how many times its length it is played in }; `hold`: held otherwise. The moments inside a clip follow it. */
function borrow(id, { cut = {}, hold = null, joined = null } = {}) {
  const A = ARMS[BORROWED[id]];
  const B = { ...A, clips: { ...A.clips }, moments: { ...A.moments }, hold: hold ?? A.hold };
  for (const [name, k] of Object.entries(cut)) {
    B.clips[name] = { ...A.clips[name], seconds: A.clips[name].seconds * k };
    B.moments[name] = Object.fromEntries(Object.entries(A.moments[name] ?? {}).map(([m, t]) => [m, t * k]));
  }
  if (joined) {
    // A reload in one move out of three clips: the gate, the rounds in, and home.
    const [a, b, c] = joined.map((n) => A.clips[n].seconds);
    B.joined = joined;
    B.clips.reload = { seconds: a + b + c, loops: false };
    B.moments.reload = { open: A.moments.reloadStart.gate, in: a + A.moments.reloadLast.seat, shut: a + b + A.moments.reloadEnd.shut, cocked: a + b + A.moments.reloadEnd.cocked };
  }
  ARMS[id] = B;
}
const EYE = { at: [0, -0.09, -0.36], turn: [0.012, 0, 0] }; // a revolver at the eye
borrow('quick', { cut: { fire: 0.4, dry: 0.6, draw: 0.7 }, hold: { ...heavy.hold, aim: EYE }, joined: ['reloadStart', 'reloadLast', 'reloadEnd'] });
borrow('marshal', { cut: { fire: 0.8 }, hold: { ...heavy.hold, aim: EYE } });
borrow('nine', { cut: { fire: 0.5 } });
borrow('thirty', { cut: { fire: 0.5 } });
borrow('broom', { hold: { at: [0.2, -0.22, -0.46], turn: [0.62, 0.3, 0.2] } });
borrow('hayfork', { hold: { at: [0.2, -0.2, -0.4], turn: [0.16, 0.16, 0] } });
borrow('hook', {});
borrow('anchor', { hold: { at: [0.24, -0.23, -0.5], turn: [0.72, 0.22, 0] } });
borrow('rocket', { hold: { at: [0.2, -0.24, -0.46], turn: [1.05, 0.1, 0.25] } });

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
