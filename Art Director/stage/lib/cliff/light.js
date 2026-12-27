// The hour of each of the three towns on the cliff, in the shape of look.json's skies.   Virgil, AD, 2026-12-27.
//   stilts   the sun just up, from the east: gold on every wall that looks at it, long clean blue shadows
//   rock     before the sun: the wall in cold blue, every lamp in the rock burning, snow falling
//   crown    a storm behind the mountain and one hole in it: the town white and gold against a dark sky
export const LIGHT = {
  stilts: {
    name: 'First sun on snow', sun: { azimuth: 124, height: 24, color: '#ffdfae', power: 4.9 },
    sky: { top: '#0f6f95', mid: '#3fa3b8', low: '#bfe0d2', horizon: '#ffe3b4', glow: '#ffe2ac', ground: '#c9d3e6' },
    clouds: { cover: 0.24, much: 0.9, lit: '#fff3da', shade: '#9fb4d4', rim: '#ffffff' }, fill: { sky: '#7fa6ee', ground: '#b8c4e0', power: 2.9, roof: { above: 0.6, below: 0.62 } },
    haze: { color: '#cfdcea', density: 0.0008 }, exposure: 0.94, stars: 0, air: { glow: { color: '#ffe0a8', bright: 1.0, tight: 5, much: 0.55, thick: 0.4 }, shade: { dark: 0 }, skim: 0.35, mist: { color: '#e6e9f4', thick: 0.012, high: 5, at: -7 }, beams: { color: '#ffdca0', power: 1.0 }, veil: { color: '#ffd9a0', much: 0.1 }, eye: { much: 0.5 } }, finish: { deep: 0.25, rich: 1.14, vignette: 0.26 },
  },
  rock: {
    name: 'Blue hour, lamps', sun: { azimuth: 150, height: 38, color: '#9fc4ff', power: 1.5 },
    sky: { top: '#0a2f4d', mid: '#17597a', low: '#4f97a6', horizon: '#c9d8bc', glow: '#000000', ground: '#4a6480' },
    clouds: { cover: 0.3, much: 0.85, lit: '#7fa9c0', shade: '#2f5672', rim: '#cfe0d0' }, fill: { sky: '#5f97cc', ground: '#5a7ca0', power: 1.9, roof: { above: 0.55, below: 0.5 } },
    haze: { color: '#6f9ab4', density: 0.0016 }, exposure: 1.2, stars: 0.25, air: { glow: { color: '#8fb4cc', bright: 0.9, tight: 5, much: 0.2, thick: 0 }, shade: { dark: 0 }, skim: 0.3, mist: { color: '#8fb0c8', thick: 0.012, high: 5, at: -7 }, beams: { color: '#ffb070', power: 1.2 }, veil: { color: '#8fc0e0', much: 0.08 }, eye: { much: 0.6 } }, finish: { deep: 0.24, rich: 1.12, vignette: 0.34 },
  },
  mine: {
    name: 'In the mountain', sun: { azimuth: 178, height: 80, color: '#bfe0ff', power: 0.02 },
    sky: { top: '#7fb4d8', mid: '#9cc8e4', low: '#bfe0f0', horizon: '#dff0f8', glow: '#000000', ground: '#4a4a60' },
    clouds: { cover: 0, much: 0, lit: '#ffffff', shade: '#c0d8ea', rim: '#ffffff' }, fill: { sky: '#5f7cc4', ground: '#6a5a80', power: 0.95, roof: { above: 1, below: 1 } },
    haze: { color: '#3d3a4e', density: 0.006 }, exposure: 1.26, stars: 0, air: { glow: { color: '#ffb070', bright: 0.6, tight: 5, much: 0, thick: 0 }, shade: { dark: 0 }, skim: 0, mist: { color: '#8fb0c8', thick: 0, high: 5, at: -7 }, beams: { color: '#ffb070', power: 0 }, veil: { color: '#8fc0e0', much: 0 }, eye: { much: 0.5 } }, finish: { deep: 0.22, rich: 1.12, vignette: 0.34 },
  },
  crown: {
    name: 'A hole in the storm', sun: { azimuth: 138, height: 27, color: '#ffe0ae', power: 5.0 },
    sky: { top: '#1f3a4e', mid: '#2c5266', low: '#4a7484', horizon: '#9fb4b4', glow: '#c9c4a4', ground: '#5a7088' },
    clouds: { cover: 0.85, much: 1, lit: '#7d97a6', shade: '#31485c', rim: '#d8d8c4' }, fill: { sky: '#6f97d8', ground: '#7f92b8', power: 1.7, roof: { above: 0.6, below: 0.6 } },
    haze: { color: '#7f97a8', density: 0.0019 }, exposure: 0.92, stars: 0, air: { glow: { color: '#e8dcb8', bright: 0.9, tight: 6, much: 0.3, thick: 0.3 }, shade: { dark: 0 }, skim: 0.35, mist: { color: '#b4c4d2', thick: 0.012, high: 5, at: -7 }, beams: { color: '#ffe4b8', power: 1.3 }, veil: { color: '#ffe0b0', much: 0.08 }, eye: { much: 0.5 } }, finish: { deep: 0.27, rich: 1.13, vignette: 0.32 },
  },
};
export const CLOUD = { stilts: { lit: '#fff0d4', mid: '#dcdcf0', dark: '#a3b4e0', rim: '#fffaf0', low: '#b4c4ea', lowK: 0.6 }, rock: { lit: '#6f97ba', mid: '#4a769e', dark: '#2f557c', rim: '#96b8cc', low: '#274a70', lowK: 0.65 }, crown: { lit: '#f2ead8', mid: '#a9bccc', dark: '#6b87a2', rim: '#fff8e4', low: '#5f7a96', lowK: 0.7 } };
export const SMOKE = { stilts: { lit: '#fff0dc', dark: '#a4b4d6' }, rock: { lit: '#a9c0d4', dark: '#4f7090' }, crown: { lit: '#f4ead6', dark: '#7f95ac' } };
