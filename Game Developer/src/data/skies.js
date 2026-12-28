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
import mansion from '../../assets/models/queen/sky.json' with { type: 'json' };
import lake from '../../assets/models/lake/sky.json' with { type: 'json' };
import circus from '../../assets/models/circus/sky.json' with { type: 'json' };

/** How far an outlaw sees at each time of day, against broad daylight ("mine", Wade, GD). */
const SIGHT = { golden: 1, dusk: 0.8, night: 0.5, noon: 1.1, dawn: 0.9, alpine: 1, souls: 0.45 };

// Skies the look does not have yet: stand-ins of Wade, GD's ("mine"), each in the look's own form. A sky of the
// same name in Virgil, AD's look.json takes its place the day it lands.
//   dawn: first light over water, for the village by the lake (Robin, 2026-12-27). The sun low in the east,
//   the air still cool and a little misty.
const STAND_INS = {
  dawn: {
    name: 'First light',
    sun: { azimuth: 104, height: 12, color: '#ffd7ae', power: 7.6 },
    sky: { top: '#1c4a6c', mid: '#4a8cab', low: '#a8c6c6', horizon: '#f4cfae', glow: '#ffd4a8', ground: '#5d6a4a' },
    // much 0: none of the great clouds, they stand before this sun (Virgil, AD, until the lake has its own sky)
    clouds: { cover: 0.45, much: 0, lit: '#ffe6d2', shade: '#6e8096', rim: '#ffc6a2' },
    fill: { sky: '#9dbcea', ground: '#b9b78c', power: 2.1, roof: { above: 0.6, below: 0.7 } },
    haze: { color: '#d8d2c8', density: 0.0046 },
    exposure: 1,
    stars: 0,
  },
  //   alpine: sunrise in the snow, over the clouds (Robin, 2026-12-27: "Snow seems great!"). The sun low behind the cart as
  //   it climbs, so the town on its cliff stands in the light; the shade on the snow is blue.
  alpine: {
    name: 'Sunrise in the snow',
    sun: { azimuth: 148, height: 11.5, color: '#ffc896', power: 6.2 },
    sky: { top: '#12465f', mid: '#2f8a94', low: '#9fc6b8', horizon: '#ffd0a4', glow: '#ffc890', ground: '#8fa0b8' },
    clouds: { cover: 0.5, much: 0.7, lit: '#fff0dc', shade: '#8fa6c4', rim: '#ffd6b0' },
    fill: { sky: '#86a8e0', ground: '#b4c4e0', power: 1.9, roof: { above: 0.6, below: 0.7 } },
    haze: { color: '#c9d3e2', density: 0.0014 },
    exposure: 0.92,
    stars: 0,
  },
  //   souls: the graveyard after dark (Robin, 2026-12-28: "should be dark and scary"). The moon stands low behind the cathedral, so
  //   everything he walks up to is black against the sky; a mist lies among the stones. What is under the ground has `under`.
  souls: {
    name: 'After dark',
    sun: { azimuth: 344, height: 23, color: '#a8c8e6', power: 1.9 },
    sky: { top: '#050d16', mid: '#0b1c2a', low: '#18323f', horizon: '#2a4a52', glow: '#5a7f86', ground: '#0a1416' },
    clouds: { cover: 0.55, much: 0.9, lit: '#4c6470', shade: '#0a1620', rim: '#a9c4cc' },
    fill: { sky: '#3c6484', ground: '#24343e', power: 0.62, roof: { above: 0.4, below: 0.5 } },
    haze: { color: '#101f28', density: 0.0072 },
    exposure: 1,
    stars: 0.5,
    moon: { azimuth: 344, height: 23 },
    air: {
      glow: { color: '#4f7782', bright: 0.8, tight: 5, much: 0.7, thick: 0.6 },
      shade: { dark: 0.5, size: 90, cover: 0.55, soft: 0.25, wind: [1.6, 0.6] },
      mist: { color: '#3b5560', thick: 0.055, high: 1.1, at: 16 },
      skim: 0.7,
      veil: { color: '#9fc0c8', much: 0.12 },
      eye: { much: 0.5 },
    },
    under: { haze: '#04070a', density: 0.021, fill: 0.34, nave: 4.4 }, // in the crypts and the dungeon: no mist, and all of it goes black with the distance. nave: how much more of the night one sees in the cathedral
    finish: { deep: 0.2, rich: 1.05, vignette: 0.5 },
  },
  //   lowwater: the town under the dam (Robin, 2026-12-28), after the second of Virgil, AD's three looks: the sun low behind him and
  //   still in the valley, a black storm standing over the dam. When the dam has gone the storm is there (`after`, src/view/flood.js).
  lowwater: {
    name: 'Before the storm',
    sun: { azimuth: 201, height: 29, color: '#ffbd78', power: 7.4 },
    sky: { top: '#0b1524', mid: '#152639', low: '#2c4152', horizon: '#6e6a66', glow: '#e0a468', ground: '#3a342e' },
    clouds: { cover: 0.62, much: 0.95, lit: '#b9a494', shade: '#1c2836', rim: '#f0c08c' },
    fill: { sky: '#6f98bc', ground: '#8e6c4a', power: 2.3, roof: { above: 0.55, below: 0.6 } },
    haze: { color: '#5a6064', density: 0.0026 },
    after: { haze: '#39454a', density: 0.0075, sun: 0.42, fill: 1.2 }, // when the dam has gone
    exposure: 0.98,
    stars: 0,
    finish: { deep: 0.22, rich: 1.08, vignette: 0.4 },
  },
};

export const SKIES = Object.fromEntries(Object.entries({ ...STAND_INS, ...look.skies }).map(([id, sky]) => [id, { ...sky, sightScale: SIGHT[id] ?? 1 }]));
SKIES.mansion = { ...mansion, sightScale: SIGHT.dusk }; // the Canyon Queen's hour (Virgil, AD); an outlaw sees as at dusk, as before
SKIES.lake = { ...lake, sightScale: SIGHT.dawn }; // the village on the lake, in the hour before the sun (Virgil, AD); an outlaw sees as in the stand-in's dawn, as before

SKIES.circus = { ...circus, sightScale: SIGHT.night }; // the Paper Circus' night (Virgil, AD)

/** The colours things are painted in. */
export const PALETTE = look.palette;

/** How the scene's light becomes colour on the screen: the numbers for his assets/look/tone.js, or null. */
export const TONE = look.tone ?? null;

/** The finish of the look (for now the steps of the light, read in src/view/batch.js), or null. */
export const LOOK_FINISH = look.finish ?? null;
