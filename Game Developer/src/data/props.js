// The things that stand about in a level, as the body and the bullet feel them: boxes, measured from the thing's
// own middle on the ground (w along x, h up, d along z; ox, oz, y move a box off the middle). The picture of each
// is the view's (src/view/props.js); a thing with solid: false is only seen. `size: true` takes its box from the
// level's own "size". A thing with `thing` can be handled (broken, carried, pushed): its size and its rules are in
// src/data/things.js, and the level may say what a crate holds ("holds": a kind of pickup).

export const PROPS = {
  barrel: { thing: 'barrel' },
  crate: { thing: 'crate' },
  cart: { thing: 'cart' },
  bottle: { thing: 'bottle' },
  glass: { thing: 'glass' },
  chair: { thing: 'chair' },
  trough: { boxes: [{ w: 2.0, h: 0.55, d: 0.7 }], mat: 'wood' },
  hitch: { boxes: [{ w: 2.6, h: 1.0, d: 0.14 }], mat: 'wood' },
  hay: { boxes: [{ w: 1.3, h: 0.8, d: 0.8 }], mat: 'hay' },
  wagon: { boxes: [{ w: 3.4, h: 1.5, d: 1.7 }], mat: 'wood' },
  well: { boxes: [{ w: 1.7, h: 0.9, d: 1.7 }], mat: 'stone' },
  privy: { boxes: [{ w: 1.3, h: 2.3, d: 1.3 }], mat: 'wood' },
  table: { boxes: [{ w: 1.3, h: 0.78, d: 0.9 }], mat: 'wood' },
  bar: { boxes: [{ w: 1.0, h: 1.1, d: 1.0 }], mat: 'wood', size: true },
  shelf: { boxes: [{ w: 0.5, h: 2.0, d: 1.0 }], mat: 'wood', size: true },
  piano: { boxes: [{ w: 1.5, h: 1.3, d: 0.7 }], mat: 'wood' },
  fence: { boxes: [{ w: 3.0, h: 1.1, d: 0.12 }], mat: 'wood', size: true },
  rock: { boxes: [{ w: 2, h: 1.5, d: 2 }], mat: 'rock', size: true },
  cliff: { boxes: [{ w: 10, h: 10, d: 10 }], mat: 'rock', size: true },
  cactus: { boxes: [{ w: 0.5, h: 2.8, d: 0.5 }], mat: 'plant' },
  tree: { boxes: [{ w: 0.55, h: 3.2, d: 0.55 }], mat: 'wood' },
  lamppost: { boxes: [{ w: 0.16, h: 3.0, d: 0.16 }], mat: 'wood', light: { y: 2.8, kind: 'lamp' } },
  watertower: {
    boxes: [
      { w: 0.26, h: 5.2, d: 0.26, ox: -1.4, oz: -1.4 },
      { w: 0.26, h: 5.2, d: 0.26, ox: 1.4, oz: -1.4 },
      { w: 0.26, h: 5.2, d: 0.26, ox: -1.4, oz: 1.4 },
      { w: 0.26, h: 5.2, d: 0.26, ox: 1.4, oz: 1.4 },
      { w: 3.4, h: 2.8, d: 3.4, y: 5.2 },
    ],
    mat: 'wood',
  },
  // At his ranch: the board the work hangs on, its face to +z, and the gate of the road.
  jobboard: { boxes: [{ w: 2.3, h: 2.5, d: 0.16 }], mat: 'wood' },
  gate: { boxes: [{ w: 0.32, h: 4.3, d: 0.32, ox: -2.55 }, { w: 0.32, h: 4.3, d: 0.32, ox: 2.55 }, { w: 5.9, h: 0.3, d: 0.3, y: 3.75 }], mat: 'wood' },
  tent: { boxes: [{ w: 2.6, h: 1.7, d: 3.0 }], mat: 'cloth' },
  // Seen, not felt
  campfire: { solid: false, light: { y: 0.5, kind: 'fire' } },
  lantern: { solid: false, light: { y: 0.3, kind: 'lamp' } },
  sage: { solid: false },
  chamisa: { solid: false },
  grass: { solid: false },
  pricklypear: { solid: false },
  bedroll: { solid: false },
};
