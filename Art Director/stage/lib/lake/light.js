// The hour of each of the three looks of Amber Lake, in the shape of look.json's skies. The lake lies east of the village, so the sun comes up over the water.
//   harvest  the sun just over the far hills, gold mist        stilts  before the sun, every lamp still lit        cliffs  an hour later, clear, the rock on fire
//   Virgil, AD, 2026-12-27.
export const LIGHT = {
  harvest: {
    name: 'First sun', sun: { azimuth: 52, height: 13, color: '#ffc27c', power: 4.6 },
    sky: { top: '#2b7f92', mid: '#74b3aa', low: '#f3d08e', horizon: '#ffc07c', glow: '#ffcf80', ground: '#7a6a52' },
    clouds: { cover: 0.4, much: 1, lit: '#ffe2ae', shade: '#a58a9c', rim: '#fff2c6' }, fill: { sky: '#8c98ea', ground: '#d0a874', power: 3.5, roof: { above: 0.6, below: 0.7 } },
    haze: { color: '#e3bd98', density: 0.0012 }, exposure: 1.08, stars: 0, air: { glow: { color: '#ffd08a', bright: 1.0, tight: 4, much: 0.6, thick: 0.45 }, shade: { dark: 0 }, skim: 0.7, mist: { color: '#f7dcb4', thick: 0.0075, high: 1.7, at: 0 }, beams: { color: '#ffcc84', power: 1.2 }, veil: { color: '#ffc070', much: 0.2 }, eye: { much: 0.6 } }, finish: { deep: 0.25, rich: 1.13, vignette: 0.3 },
  },
  stilts: {
    name: 'Before the sun', sun: { azimuth: 205, height: 40, color: '#a6bfff', power: 1.55 },
    sky: { top: '#123a5e', mid: '#2f7590', low: '#d79c94', horizon: '#ffbd86', glow: '#000000', ground: '#2a3a50' },
    clouds: { cover: 0.3, much: 0.95, lit: '#f0a596', shade: '#49628e', rim: '#ffd0a0' }, fill: { sky: '#6f93e2', ground: '#626c90', power: 2.0, roof: { above: 0.55, below: 0.65 } },
    haze: { color: '#a99bbd', density: 0.00085 }, exposure: 1.22, stars: 0.22, air: { glow: { color: '#8fa9cc', bright: 0.9, tight: 5, much: 0.2, thick: 0 }, shade: { dark: 0 }, skim: 0.4, mist: { color: '#c9bbdc', thick: 0.011, high: 1.5, at: 0 }, beams: { color: '#ffb070', power: 1.2 }, veil: { color: '#ff9a70', much: 0.12 }, eye: { much: 0.7 } }, finish: { deep: 0.24, rich: 1.12, vignette: 0.34 },
  },
  cliffs: {
    name: 'The rock on fire', sun: { azimuth: 162, height: 24, color: '#ffd29a', power: 5.0 },
    sky: { top: '#125f7c', mid: '#3f9aa0', low: '#b9d8bc', horizon: '#f7d9b0', glow: '#ffdca0', ground: '#6b5a4c' },
    clouds: { cover: 0.42, much: 1, lit: '#fff0d2', shade: '#8a8fae', rim: '#fff8e0' }, fill: { sky: '#7f9cec', ground: '#c08e6a', power: 2.7, roof: { above: 0.6, below: 0.7 } },
    haze: { color: '#d8b9a8', density: 0.0017 }, exposure: 1.02, stars: 0, air: { glow: { color: '#ffd8a0', bright: 1.0, tight: 5, much: 0.6, thick: 0.5 }, shade: { dark: 0 }, skim: 0.7, mist: { color: '#e9d6c4', thick: 0.003, high: 1.4, at: 0 }, beams: { color: '#ffd59a', power: 1.2 }, veil: { color: '#ffc880', much: 0.14 }, eye: { much: 0.6 } }, finish: { deep: 0.27, rich: 1.13, vignette: 0.3 },
  },
};
