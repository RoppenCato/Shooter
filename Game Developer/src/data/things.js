// The things of a level that can be handled (Robin, 2026-12-23: "I want the enviroment to feel interactable"):
// broken, shot through, carried, stacked, thrown, pushed. Sizes in metres (w along x, h up, d along z), times in
// seconds. What each kind is and every number is Wade, GD's first guess ("mine") until Robin has played it.
//
//   solid    a body and a ball stop at it (a crate is cover and can be stood on)
//   see      a body stops at it, a ball and a look go through (window glass)
//   carry    E picks it up: 'heavy' with both arms and slower on the feet, 'light' in one hand
//   health   what it takes before it breaks, in the guns' own damage (a six-shooter's ball is 34)
//   brittle  it breaks when it lands or strikes
//   thrown   what it does to an outlaw it strikes at full speed
//   noise    how far away its breaking is heard: an outlaw who hears it goes to look
//   push     walking into its end rolls it
//   hangs    it is on a wall: it never falls

export const THINGS = {
  crate: { name: 'crate', w: 0.9, h: 0.9, d: 0.9, mat: 'wood', solid: true, carry: 'heavy', health: 90, thrown: 40, noise: 12 },
  barrel: { name: 'barrel', w: 0.66, h: 0.95, d: 0.66, mat: 'wood', solid: true, carry: 'heavy', health: 130, thrown: 45, noise: 12 },
  chair: { name: 'chair', w: 0.44, h: 0.95, d: 0.44, mat: 'wood', solid: false, carry: 'light', health: 30, thrown: 22, noise: 9 },
  bottle: { name: 'bottle', w: 0.09, h: 0.3, d: 0.09, mat: 'glass', solid: false, carry: 'light', health: 1, thrown: 14, brittle: true, noise: 14 },
  glass: { name: 'glass', w: 0.08, h: 0.11, d: 0.08, mat: 'glass', solid: false, carry: 'light', health: 1, thrown: 6, brittle: true, noise: 10 },
  // The glass of a window, as big as its window: the first ball cracks it, the second breaks it.
  pane: { name: 'window', mat: 'glass', solid: true, see: true, health: 2, noise: 16 },
  // Furniture (Robin, 2026-12-24: "furniture fitting of the western era and things you can take cover behind,
  // things that can break"): cover that breaks, too heavy to carry. The sizes are Virgil, AD's; what each takes
  // and how far its breaking is heard are mine.
  table: { name: 'table', w: 1.5, h: 0.77, d: 0.86, mat: 'wood', solid: true, health: 110, noise: 12 },
  roundtable: { name: 'round table', w: 1.05, h: 0.77, d: 1.05, mat: 'wood', solid: true, health: 100, noise: 12 },
  sidetable: { name: 'small table', w: 0.46, h: 0.66, d: 0.42, mat: 'wood', solid: true, health: 50, noise: 10 },
  dresser: { name: 'dresser', w: 1.05, h: 0.95, d: 0.5, mat: 'wood', solid: true, health: 140, noise: 12 },
  wardrobe: { name: 'wardrobe', w: 1.2, h: 2.05, d: 0.6, mat: 'wood', solid: true, health: 170, noise: 13 },
  washstand: { name: 'washstand', w: 0.8, h: 0.8, d: 0.45, mat: 'wood', solid: true, health: 70, noise: 10 },
  bench: { name: 'bench', w: 1.5, h: 0.46, d: 0.36, mat: 'wood', solid: true, health: 80, noise: 10 },
  trunk: { name: 'trunk', w: 0.95, h: 0.56, d: 0.52, mat: 'wood', solid: true, health: 150, noise: 11 },
  // A folding cloth screen: it hides a man, and the first ball brings it down.
  screen: { name: 'screen', w: 1.6, h: 1.7, d: 0.34, mat: 'wood', solid: true, health: 20, noise: 9 },
  stool: { name: 'stool', w: 0.36, h: 0.5, d: 0.36, mat: 'wood', solid: false, carry: 'light', health: 25, thrown: 18, noise: 8 },
  // The small things of a room: they break at a touch; the mirror hangs on its wall.
  lamp: { name: 'lamp', w: 0.16, h: 0.42, d: 0.16, mat: 'glass', solid: false, carry: 'light', health: 1, thrown: 12, brittle: true, noise: 12 },
  jug: { name: 'jug', w: 0.2, h: 0.3, d: 0.2, mat: 'glass', solid: false, carry: 'light', health: 1, thrown: 14, brittle: true, noise: 12 },
  plate: { name: 'plate', w: 0.24, h: 0.04, d: 0.24, mat: 'glass', solid: false, carry: 'light', health: 1, thrown: 6, brittle: true, noise: 9 },
  mirror: { name: 'mirror', w: 0.6, h: 0.8, d: 0.05, mat: 'glass', solid: false, hangs: true, health: 1, noise: 14 },
  // A hand cart with high sides: lower than a standing man's eye, higher than a crouching one.
  cart: { name: 'cart', w: 2.4, h: 1.25, d: 1.3, mat: 'wood', solid: true, push: true },
};

/** How a thing is carried, thrown and pushed. */
export const HANDLE = {
  heavy: { slow: 0.3, out: 0.32, side: 0, drop: 0.75, lift: 1.3, highest: 1.95, speed: 7.5, up: 2.2 },
  light: { slow: 0, out: 0.4, side: 0.22, drop: 0.42, lift: 0.5, highest: 1.9, speed: 15, up: 2.5 },
  reach: 2.4, // how far away a thing can be picked up
  setDown: 1.3, // a brittle thing is set down, not dropped, onto anything this near under the hand
  after: 0.3, // the gun rests this long after his hands are free again
  slide: 14, // how fast a thing on the ground loses its speed, m/s²
  breakSpeed: 3, // a brittle thing that lands or strikes faster than this breaks
  hurtSpeed: 3.5, // a thing slower than this hurts nobody
  cartSpeed: 2.6, // how fast a cart is pushed
  cartPush: 6, // how fast it gets there, m/s²
  cartRoll: 1.3, // how fast it loses its speed when let go, m/s²: it rolls on about 2.6 m
};

/** Rounds and the like are taken from this near. */
export const PICKUP_REACH = 1.4;

/** What a dead outlaw leaves of the rounds for his gun (a box found in the level holds more). */
export const LEFT_BY_DEAD = { 'ammo-revolver': 6, 'ammo-rifle': 4, 'ammo-shotgun': 2 };
