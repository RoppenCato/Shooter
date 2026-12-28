// The night in the graveyard, as numbers (Robin, 2026-12-28: "Very dark and creepy"; "should be dark and scary"). His own
// lantern, the men who lie among the dead and get up, and the frights. All of it Wade, GD's ("mine"). Metres and seconds.

/** The lantern on his belt (F), in a level with `lantern: true`. */
export const LANTERN = {
  seen: 1.75, // with it lit they see him from this many times as far
  gutter: 2.6, // so long it goes out when something blows it out
};

/** A man who lies as if he were dead (a level's enemy with `lies: metres`). */
export const LIE = {
  high: 1.7, // he hears nobody on another floor
  up: 1.6, // from the first stir until he stands
};

/**
 * The frights: each happens once, and none of them hurts. How long each lasts (the picture and the sound read it from the event).
 *   slam     a gate falls shut (`shuts`: the gate's id)
 *   crows    they go up from [x, height, z]
 *   candles  the lights within `rect` go out one after another, the farthest from him first
 *   ghost    a white figure goes from `from` to `to`, and is gone
 *   lid      a stone lid falls
 *   knock    three knocks, from inside
 *   breath   something close behind him; his lantern goes out for a moment
 *   bell     one stroke, far up
 */
export const FRIGHTS = {
  slam: 0.7,
  crows: 5,
  candles: 3.2,
  ghost: 4,
  lid: 1.2,
  knock: 2.4,
  breath: 2.6,
  bell: 6,
};
/** Seconds between two of them, at the least: what comes all the time frightens nobody. */
export const APART = 9;
