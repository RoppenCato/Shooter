// The numbers of the snow (src/sim/snow.js). Metres, seconds, health. All Wade, GD's ("mine").

/**
 * The slide. `wait`: from the crack high up till it is there, the time to get under a roof. `deep`: how long the body of
 * it is, `high`: how high it stands. `boss`: the part of a wanted man's health it takes; every other man in it is gone.
 */
export const SLIDE = { wait: 3.2, speed: 13, deep: 7, high: 3, hurt: 55, push: 7, boss: 0.35 };

/** A bear trap. `r`: how near a foot sets it off. `struck`: how near a ball does. `hold`: seconds it holds a man. */
export const TRAP = { r: 0.5, struck: 0.5, hold: 1.6, hurt: 14 };

/** A drift over a way (a level's gate with `fall: 'snow'`): how many blows of the ice axe it takes to dig through it. */
export const DRIFT = { blows: 4 };
