// A trial, no level of the game: Virgil, AD's seven house plans set down round a street, to walk through before
// the new Bitter Wells is laid out. It is on no card of the menu; its own link opens it (?level=trial-houses).
// Few outlaws, so there is time to look: Robin, 2026-12-24, "Enemies are too many and attack you too fast".
// The way a level is written is at the top of bitter-wells.js; the form of a house is in ../houses.js.
// The layout and the name are Wade, GD's stand-ins.

export default {
  id: 'trial-houses',
  trial: true,
  name: 'The new houses',
  brief: 'A trial: the hotel, the jail and five houses to walk through. Six outlaws hold them.',
  sky: 'golden',
  seed: 1880,
  par: 600,
  bounds: [-62, -62, 62, 62],
  spawn: { at: [0, 56], yaw: 0 },
  goal: { type: 'all' },
  loadout: ['rifle', 'shotgun', 'sawnoff', 'longrifle'],
  roads: [
    { from: [0, 62], to: [0, 8], width: 9 },
    { from: [-52, 12.5], to: [52, 12.5], width: 8 },
  ],
  scatter: { sage: 220, chamisa: 80, grass: 400 },

  houses: [
    // The hotel in the middle, its big door to the south, at the head of the street.
    { id: 'hotel', plan: 'hotel', at: [0, -4], front: 's' },
    // West of the street: the jail with the sheriff's office, then the adobe house with the hatch in its roof.
    { id: 'jail', plan: 'jail', at: [-20, 26], front: 'e' },
    { id: 'casa', plan: 'casa', at: [-12, 45], front: 'e' },
    // East of it: the house with the balcony and its stair, then the family's house of two floors.
    { id: 'balcony', plan: 'balcony', at: [18, 25], front: 'w' },
    { id: 'family', plan: 'family', at: [17.5, 43], front: 'w' },
    // Behind the hotel: the ranch house and the long cabin.
    { id: 'ranch', plan: 'ranch', at: [-32, -8], front: 's' },
    { id: 'cabin', plan: 'cabin', at: [30, -8], front: 's' },
  ],

  props: [
    { kind: 'tree', at: [-9, 16] },
    { kind: 'tree', at: [40, 22] },
    { kind: 'cactus', at: [-42, 40] },
    { kind: 'cactus', at: [44, 50] },
    { kind: 'rock', at: [-46, 4], size: [4, 2, 3] },
  ],

  enemies: [
    { id: 'lobby', type: 'gunman', post: 'hotel/lobby' },
    { id: 'gallery', type: 'rifleman', post: 'hotel/balcony' },
    { id: 'third', type: 'gunman', post: 'hotel/corridor3' },
    { id: 'deputy', type: 'shotgunner', post: 'jail/office' },
    { id: 'stair', type: 'gunman', post: 'balcony/balcony' },
    { id: 'father', type: 'gunman', post: 'family/landing' },
    // Behind the bars: no outlaws, and not counted.
    { id: 'cell1', type: 'prisoner', post: 'jail/prisoner1' },
    { id: 'cell2', type: 'prisoner', post: 'jail/prisoner2' },
    { id: 'cell4', type: 'prisoner', post: 'jail/prisoner4' },
  ],
};
