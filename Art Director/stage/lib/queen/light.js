// The light of the three looks, in the shape of look.json's skies. The front of the hotel looks south, the way up comes from the south.
// 1 the last sun full on the house, 2 the blue hour with the afterglow behind it, 3 a storm behind and the low sun in front.   Virgil, AD, 2026-12-27.
export const LIGHT = {
  temples: {
    name: 'Last sun', sun: { azimuth: 236, height: 17, color: '#ffb877', power: 4.7 },
    sky: { top: '#1c6276', mid: '#5fa39d', low: '#f0c384', horizon: '#f0a283', glow: '#ffc27a', ground: '#6b4f45' },
    clouds: { cover: 0.4, much: 1, lit: '#ffe0b4', shade: '#a2788e', rim: '#fff0c4' }, fill: { sky: '#7f86ea', ground: '#b98568', power: 2.6, roof: { above: 0.6, below: 0.7 } },
    haze: { color: '#d9a393', density: 0.0021 }, exposure: 1.04, stars: 0, air: { glow: { color: '#ffbe78', bright: 1.0, tight: 4, much: 0.8, thick: 0.8 }, shade: { dark: 0 }, skim: 0.7, beams: { color: '#ffb070', power: 1.2 }, veil: { color: '#ffb060', much: 0.22 }, eye: { much: 0.6 } }, finish: { deep: 0.26, rich: 1.12, vignette: 0.3 },
  },
  peaks: {
    name: 'Blue hour', sun: { azimuth: 146, height: 34, color: '#a9c4ff', power: 1.7 },
    sky: { top: '#0d2b4c', mid: '#2a5f80', low: '#c48f94', horizon: '#f6b184', glow: '#000000', ground: '#26344c' },
    clouds: { cover: 0.3, much: 0.9, lit: '#e59a94', shade: '#3f5680', rim: '#ffc89a' }, fill: { sky: '#6a8ee0', ground: '#5c6488', power: 1.9, roof: { above: 0.55, below: 0.65 } },
    haze: { color: '#9c8db8', density: 0.0023 }, exposure: 1.12, stars: 0.35, air: { glow: { color: '#8fa9cc', bright: 0.9, tight: 5, much: 0.2, thick: 0 }, shade: { dark: 0 }, skim: 0.4, mist: { color: '#c4b4da', thick: 0.034, high: 15, at: -34 }, beams: { color: '#ffb070', power: 1.2 }, veil: { color: '#ff9a70', much: 0.12 }, eye: { much: 0.7 } }, finish: { deep: 0.24, rich: 1.1, vignette: 0.34 },
  },
  domes: {
    name: 'Before the storm', sun: { azimuth: 222, height: 12, color: '#ffd08a', power: 5.4 },
    sky: { top: '#22344a', mid: '#3e5267', low: '#8a8494', horizon: '#dcb39a', glow: '#ffcf8c', ground: '#4c4a56' },
    clouds: { cover: 0.7, much: 1, lit: '#c3aca6', shade: '#39415f', rim: '#ffe2b0' }, fill: { sky: '#6f7fd0', ground: '#a08a6c', power: 2.0, roof: { above: 0.6, below: 0.7 } },
    haze: { color: '#7c7688', density: 0.0024 }, exposure: 1.06, stars: 0, air: { glow: { color: '#ffd092', bright: 1.0, tight: 5, much: 0.7, thick: 0.6 }, shade: { dark: 0.72, size: 420, cover: 0.12, soft: 0.2, wind: [3, 1] }, skim: 0.8, beams: { color: '#ffd090', power: 1.4 }, veil: { color: '#ffc070', much: 0.16 }, eye: { much: 0.6 } }, finish: { deep: 0.3, rich: 1.12, vignette: 0.34 },
  },
  mansion: {
    name: 'The lamps are lit', sun: { azimuth: 244, height: 10, color: '#ffb47c', power: 4.4 },
    sky: { top: '#123f58', mid: '#3a7f88', low: '#e0a273', horizon: '#ff9a5c', glow: '#ff9a50', ground: '#54424a' },
    clouds: { cover: 0.42, much: 1, lit: '#ffc48e', shade: '#6f5a86', rim: '#ffdca0' }, fill: { sky: '#6f82e4', ground: '#a87a62', power: 2.5, roof: { above: 0.6, below: 0.7 } },
    haze: { color: '#b98392', density: 0.0023 }, exposure: 1.06, stars: 0.12, air: { glow: { color: '#ff9c58', bright: 1.0, tight: 4, much: 0.8, thick: 0.8 }, shade: { dark: 0 }, skim: 0.7, beams: { color: '#ff9c5c', power: 0.32 }, veil: { color: '#ff9a58', much: 0.2 }, eye: { much: 0.6 } }, finish: { deep: 0.28, rich: 1.12, vignette: 0.34 },
  },
};
