// His ranch, where he is between the levels (Robin, 2026-12-27: "I think in between levels we could have that you are on
// your ranch (and your house). Then you go to a board outside to pick a level or something."). It is written like a
// level (the way is at the top of the first one, in levels) but is none: nobody shoots, nothing is won, and it is in no list.
//
//   places   where E opens a page of the menu: { at, y, text (what E would do), opens: 'levels' or 'belt' }
//
// The layout is Wade, GD's ("mine"), out of what the towns are made of, until Virgil, AD has been here. The house is his
// plan of a ranch house, with the gun rack in its living room. Everything on the range north of the
// yard is there to be shot at, thrown at, roped and blown up: this is where a new weapon is tried.

export default {
  id: 'ranch-home',
  name: 'Your ranch',
  brief: 'The work hangs on the board by the gate. What you have found hangs on the rack in the house.',
  sky: 'golden',
  seed: 1884,
  bounds: [-48, -44, 48, 44],
  spawn: { at: [-4.6, -7.2], yaw: 203 }, // before the porch, the yard before him and the board by the gate
  front: { at: [10.5, 10.5], y: 1.7, yaw: 42, pitch: 4 },
  goal: { type: 'home', said: 'The work hangs on the board by the gate' },
  roads: [
    { from: [0, 44], to: [0, -2], width: 5 },
    { from: [-2, -1], to: [20, -1], width: 5 },
  ],
  scatter: { sage: 220, chamisa: 90, grass: 560 },

  places: [
    { id: 'board', at: [4.1, 11.6], y: 0, text: 'Read the board', opens: 'levels' },
    { id: 'rack', at: [-9.5, -13.1], y: 0.3, text: 'Choose what goes along', opens: 'belt' },
  ],

  houses: [{ id: 'home', plan: 'ranch', at: [-8, -10], front: 's' }],

  buildings: [
    {
      id: 'barn', kind: 'wood', at: [20, -9], size: [11, 13], height: 4.4, floor: 0, front: 'w', falseFront: 0,
      doors: [{ side: 'w', offset: 0, width: 2.8, open: true }, { side: 's', offset: 2.5, width: 1.2 }],
      windows: [{ side: 'w', offset: -4.2, width: 1.1 }, { side: 'w', offset: 4.2, width: 1.1 }, { side: 'e', offset: 0, width: 1.4 }],
    },
  ],

  horses: [
    { id: 'his', at: [6.9, 9.2], deg: 178, tied: [6.9, 0.88, 11.1] }, // saddled, by the board
    { id: 'corral1', at: [17.6, 9.4], deg: 118 },
    { id: 'corral2', at: [22.6, 6.2], deg: 4 }, // at the trough
  ],

  dressing: [
    { kind: 'rocker', at: [-2.4, -9.1], deg: 12, y: 0.3 },
    { kind: 'half-barrel', at: [-2.6, -6.6], deg: 0 },
    { kind: 'half-barrel', at: [-13.4, -6.4], deg: 0, seed: 3 },
    { kind: 'pump', at: [2.6, -4.6], deg: 0 },
    { kind: 'washing', at: [-19.6, -7.4], deg: 90, seed: 2 },
    { kind: 'chopping', at: [-18.2, -13.6], deg: 0, seed: 3 },
    { kind: 'coop', at: [-3.6, -18.4], deg: 180 },
    { kind: 'barrow', at: [10.8, -4.4], deg: 60 },
    { kind: 'anvil', at: [16.9, -13.0], deg: 90 },
    { kind: 'chopping', at: [16.4, -14.4], deg: 40, seed: 6 },
    { kind: 'horno', at: [-16.4, -9.8], deg: 90 },
    { kind: 'coop', at: [-1.2, -19.4], deg: 200, seed: 2 },
    // A kitchen garden behind the house
    { kind: 'stick-fence', at: [-11.2, -19.2], deg: 0 },
    { kind: 'stick-fence', at: [-9.2, -19.2], deg: 0, seed: 2 },
    { kind: 'stick-fence', at: [-7.2, -19.2], deg: 0, seed: 5 },
    { kind: 'stick-fence', at: [-11.2, -24.2], deg: 0, seed: 4 },
    { kind: 'stick-fence', at: [-9.2, -24.2], deg: 0, seed: 6 },
    { kind: 'stick-fence', at: [-7.2, -24.2], deg: 0, seed: 7 },
    { kind: 'stick-fence', at: [-12.2, -20.2], deg: 270, seed: 8 },
    { kind: 'stick-fence', at: [-12.2, -23.2], deg: 270, seed: 9 },
    { kind: 'wreck', at: [-35.5, 1.5], deg: 70 },
  ],

  props: [
    // The gate, the board and the fence along the road
    { kind: 'gate', at: [0, 14.6] },
    { kind: 'jobboard', at: [4.1, 12.2], rot: 180 },
    { kind: 'lamppost', at: [2.55, 12.2] },
    { kind: 'hitch', at: [7.2, 11.1] },
    { kind: 'fence', at: [8.2, 14.6], size: [11, 1.1, 0.12] },
    { kind: 'fence', at: [-8.2, 14.6], size: [11, 1.1, 0.12] },
    { kind: 'fence', at: [-19.4, 14.6], size: [11, 1.1, 0.12] },
    // The corral
    { kind: 'fence', at: [21, 14.6], size: [14.4, 1.1, 0.12] },
    { kind: 'fence', at: [28.2, 8.6], size: [0.12, 1.1, 12] },
    { kind: 'fence', at: [21, 2.6], size: [14.4, 1.1, 0.12] },
    { kind: 'fence', at: [13.8, 11.4], size: [0.12, 1.1, 6.4] },
    { kind: 'fence', at: [13.8, 4.2], size: [0.12, 1.1, 3.2] },
    { kind: 'trough', at: [22.6, 3.6] },
    { kind: 'hay', at: [26.6, 10.2], rot: 90 },
    // The barn
    { kind: 'hay', at: [24.4, -14.2] },
    { kind: 'hay', at: [23.0, -14.2] },
    { kind: 'hay', at: [23.7, -14.2], y: 0.8 },
    { kind: 'hay', at: [24.6, -4.0], rot: 90 },
    { kind: 'barrel', at: [16.0, -5.0] },
    { kind: 'crate', at: [21.6, -3.6] },
    { kind: 'crate', at: [20.6, -3.7] },
    { kind: 'crate', at: [21.1, -3.6], y: 0.9 },
    // its two stalls, hay before them, and what a barn gathers
    { kind: 'fence', at: [23.9, -7.4], size: [3, 1.3, 0.12] },
    { kind: 'fence', at: [23.9, -10.8], size: [3, 1.3, 0.12] },
    { kind: 'trough', at: [24.9, -9.1], rot: 90 },
    { kind: 'hay', at: [22.6, -6.6], rot: 90 },
    { kind: 'hay', at: [19.2, -14.6] },
    { kind: 'barrel', at: [17.9, -14.8] },
    { kind: 'barrel', at: [15.4, -11.6] },
    { kind: 'chair', at: [17.6, -11.9], rot: 120 },
    { kind: 'table', at: [15.6, -13.2] },
    { kind: 'lantern', at: [15.6, -13.2], y: 0.78 },
    { kind: 'bottle', at: [15.2, -13.0], y: 0.78 },
    // The fire under the big tree, where the evenings are spent
    { kind: 'campfire', at: [-11.8, 6.0] },
    { kind: 'crate', at: [-13.4, 7.2], rot: 30 },
    { kind: 'chair', at: [-10.2, 7.2], rot: 215 },
    { kind: 'bedroll', at: [-13.8, 4.8], rot: 70 },
    { kind: 'wagon', at: [11.6, -9.4], rot: 90 },
    // The yard
    { kind: 'well', at: [6.2, 1.8] },
    { kind: 'trough', at: [4.6, -4.7] },
    { kind: 'barrel', at: [-14.6, -3.2] },
    { kind: 'barrel', at: [-13.8, -3.4] },
    { kind: 'cart', at: [-19.6, 4.8], rot: 60 },
    { kind: 'privy', at: [-21, -20] },
    { kind: 'lamppost', at: [-11.6, -2.6] },
    // The range, north between the house and the barn, with the sun at his back: bottles on a rail, then farther and
    // farther: crates and a barrel to blow up, more bottles for the rifles
    { kind: 'fence', at: [6.4, -21], size: [9.6, 1.1, 0.12] },
    ...[2.4, 3.7, 4.9, 6.2, 7.6, 8.8, 10.2].map((x) => ({ kind: 'bottle', at: [x, -21], y: 1.1 })),
    { kind: 'crate', at: [9.4, -28.4] },
    { kind: 'crate', at: [10.4, -28.6] },
    { kind: 'crate', at: [9.9, -28.5], y: 0.9 },
    { kind: 'barrel', at: [11.4, -27.8] },
    { kind: 'hay', at: [3.2, -29] },
    { kind: 'bottle', at: [2.9, -29], y: 0.8 },
    { kind: 'bottle', at: [3.5, -29], y: 0.8 },
    { kind: 'rock', at: [6.2, -39.6], size: [4.4, 1.4, 3] },
    ...[5.2, 6.1, 7.1].map((x) => ({ kind: 'bottle', at: [x, -38.9], y: 1.4 })),
    // The land
    { kind: 'tree', at: [-15.4, 2.8] },
    { kind: 'tree', at: [17.4, -22.6] },
    { kind: 'tree', at: [-27.6, -15.2] },
    { kind: 'tree', at: [31.6, -20.4] },
    { kind: 'tree', at: [-13.4, 24.6] },
    { kind: 'rock', at: [-34, -27], size: [6, 3.2, 5] },
    { kind: 'rock', at: [36, -4], size: [5, 2.6, 4] },
    { kind: 'rock', at: [33, 25], size: [4, 2, 3] },
    { kind: 'rock', at: [-31, 28], size: [5, 2.4, 4] },
    { kind: 'cactus', at: [-9.6, 19.8] },
    { kind: 'cactus', at: [13.6, 21.6] },
    { kind: 'cactus', at: [-38.4, 17.4] },
    { kind: 'cactus', at: [38.6, 12.4] },
  ],

  // Its own sound (Hank, SD's wave-11-ranch): the wind in the grass, and the hens at their coop.
  sounds: ['wave-11-ranch'],
  yard: { hens: [-3.6, 0.4, -18.4] },

  enemies: [],
  pickups: [],
};
