/**
 * What a hit on the head does to the picture, so that it is seen and felt (Robin, 2026-12-24, in Virgil, AD's
 * chat: "give an extra effect that you can really see and feel the impact"). Every hit on the head, also one
 * that does not kill.
 *
 * The hold and the punch are Virgil, AD's numbers; the rest are Wade, GD's stand-ins until Virgil, AD's thrown
 * paint brings its own. Robin has not felt any of them.
 */
export const HEAD_HIT = {
  hold: 0.07, // seconds the whole game holds still. With the guns on the beat only the struck man holds: the drum never stumbles
  punch: 2, // degrees the picture closes in
  back: 0.12, // seconds, after the hold, until half of the punch has let go
  again: 0.25, // no second hold of the game sooner than this after one began: a fanned gun must not slow the game down
  dark: '#241a26', // the struck man is this one dark shape while it holds
};
