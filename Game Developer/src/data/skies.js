// The light of a level: the sky, the sun or the moon, the haze, the colours things are painted in, and how far an
// outlaw sees in that light.
//
// The look itself is Virgil, AD's: assets/look/look.json, copied whole from his delivery (its NOTES.md says how
// each number is read; from Robin's five paintings, 2026-12-22). A new drop of his changes the game's
// light and colours without a line of code. What the light does to the rules (how far an outlaw sees) is the
// game's own and stays here, so an art drop never changes how the game plays.
//
// sun: where the light comes from (azimuth in degrees from north towards east, height in degrees above the land).

import look from '../../assets/look/look.json' with { type: 'json' };

/** How far an outlaw sees at each time of day, against broad daylight ("mine", Wade, GD). */
const SIGHT = { golden: 1, dusk: 0.8, night: 0.5, noon: 1.1 };

export const SKIES = Object.fromEntries(Object.entries(look.skies).map(([id, sky]) => [id, { ...sky, sightScale: SIGHT[id] ?? 1 }]));

/** The colours things are painted in. */
export const PALETTE = look.palette;

/** How the scene's light becomes colour on the screen: the numbers for his assets/look/tone.js, or null. */
export const TONE = look.tone ?? null;

/** The finish of the look (for now the steps of the light, read in src/view/batch.js), or null. */
export const LOOK_FINISH = look.finish ?? null;
