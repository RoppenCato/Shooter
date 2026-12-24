// Level 1: a frontier town at golden hour. The gang holds the street; their boss sits in the freight office at
// the north end behind a locked door, and his lieutenant in the saloon carries the key.
//
// How a level is written (the door in src/sim/level.js reads it and says what is wrong):
//   x is east, z is south, in metres. "at" is [x, z]: the middle of the thing on the ground.
//   face and yaw are in degrees: 0 looks north, 90 west, 180 south, 270 east.
//   A thing with no "y" stands on the floor under it (the ground, a raised floor, a porch).
//   Crates, barrels, chairs, bottles, glasses and carts can be handled (src/data/things.js): carried, stacked,
//   thrown, broken, pushed. A crate may say what it "holds". Every window has glass; every table, bar and shelf
//   has its bottles and glasses without being told. A cart rolls along its length: "rot": 90 is north and south.
// Every name in here is a stand-in until Robin names it (docs/names.md). The layout is Wade, GD's ("mine").

export default {
  id: 'bitter-wells',
  name: 'Bitter Wells',
  brief: 'The gang holds the town. Their boss is in the freight office at the north end of the street.',
  sky: 'golden',
  seed: 1881,
  par: 360,
  bounds: [-46, -62, 46, 46],
  spawn: { at: [-15.5, 38.5], yaw: 270 }, // inside the livery stable, looking out of its open doors
  goal: { type: 'boss', enemy: 'boss' },
  roads: [
    { from: [0, 46], to: [0, -40], width: 13 },
    { from: [-46, 13.5], to: [46, 13.5], width: 5 },
  ],
  scatter: { sage: 320, chamisa: 260, grass: 900 },

  buildings: [
    // West side of the street, fronts to the east
    {
      id: 'store', kind: 'wood', at: [-15, 22], size: [12, 10], height: 3.2, front: 'e', falseFront: 1.5, sign: 'GENERAL STORE',
      porch: { side: 'e', depth: 2.2 },
      doors: [{ side: 'e', offset: 0, width: 1.3 }, { side: 'w', offset: 2, width: 1.1 }],
      windows: [{ side: 'e', offset: -3 }, { side: 'e', offset: 3 }, { side: 's', offset: 0 }],
    },
    {
      id: 'saloon', kind: 'wood', at: [-15, 2], size: [12, 16], height: 3.6, front: 'e', falseFront: 2.0, sign: 'SALOON',
      porch: { side: 'e', depth: 2.2 },
      doors: [{ side: 'e', offset: 0, width: 1.8, open: true }, { side: 'w', offset: -5, width: 1.1 }],
      windows: [{ side: 'e', offset: -5 }, { side: 'e', offset: 5 }, { side: 'n', offset: 2 }],
    },
    {
      id: 'assay', kind: 'wood', at: [-14, -18], size: [8, 8], height: 3.0, front: 'e', falseFront: 1.2, sign: 'ASSAY OFFICE',
      porch: { side: 'e', depth: 2.2 },
      doors: [{ side: 'e', offset: 0, width: 1.2 }],
      windows: [{ side: 'e', offset: -2.6, width: 1.0 }, { side: 'e', offset: 2.6, width: 1.0 }],
    },
    // East side, fronts to the west
    {
      id: 'sheriff', kind: 'adobe', at: [15, 22], size: [10, 9], height: 3.2, front: 'w', falseFront: 0.5, sign: 'SHERIFF',
      porch: { side: 'w', depth: 2.0 },
      doors: [{ side: 'w', offset: 0, width: 1.2 }],
      windows: [{ side: 'w', offset: -2.8, width: 1.0 }, { side: 'w', offset: 2.8, width: 1.0 }],
    },
    {
      id: 'bank', kind: 'stone', at: [15, 3], size: [11, 12], height: 3.8, front: 'w', falseFront: 1.0, sign: 'BANK',
      doors: [{ side: 'w', offset: 0, width: 1.3 }],
      windows: [{ side: 'w', offset: -3.6 }, { side: 'w', offset: 3.6 }],
    },
    {
      id: 'hotel', kind: 'wood', at: [15, -17], size: [11, 12], height: 6.2, front: 'w', falseFront: 1.4, sign: 'HOTEL',
      porch: { side: 'w', depth: 2.4 },
      doors: [{ side: 'w', offset: 0, width: 1.4 }],
      windows: [{ side: 'w', offset: -3.6 }, { side: 'w', offset: 3.6 }, { side: 's', offset: 0 }],
    },
    // The north end: the freight office, locked
    {
      id: 'freight', kind: 'wood', at: [0, -48], size: [22, 14], height: 4.6, floor: 0, front: 's', falseFront: 1.8, sign: 'FREIGHT & HAULING',
      doors: [{ side: 's', offset: 0, width: 2.2, locked: 'iron' }],
      windows: [{ side: 's', offset: -6.5, width: 1.4 }, { side: 's', offset: 6.5, width: 1.4 }, { side: 'e', offset: 0, width: 1.4 }, { side: 'w', offset: 0, width: 1.4 }],
    },
    // By the start: the livery stable, doors open
    {
      id: 'stable', kind: 'wood', at: [-16, 38.5], size: [10, 9], height: 3.6, floor: 0, front: 'e', falseFront: 0, sign: 'LIVERY',
      doors: [{ side: 'e', offset: 0, width: 2.4, open: true }],
      windows: [{ side: 's', offset: 0, width: 1.4 }],
    },
  ],

  props: [
    // The street: things to stand behind
    { kind: 'well', at: [0, -8] },
    { kind: 'wagon', at: [-2.5, 16.5] },
    { kind: 'wagon', at: [4, -30], rot: 90 },
    // Two hand carts to roll up the street as cover (Robin, 2026-12-23): each stops at the wagon ahead of it
    { kind: 'cart', at: [-2.2, 31.5], rot: 90 },
    { kind: 'cart', at: [2.6, -13.5], rot: 90 },
    { kind: 'barrel', at: [-6.1, 14.6] },
    { kind: 'barrel', at: [-6.0, 15.4] },
    { kind: 'barrel', at: [6.6, 10.4] },
    { kind: 'barrel', at: [6.4, -9.5] },
    { kind: 'barrel', at: [-7.2, -11.2] },
    { kind: 'barrel', at: [3.0, 26.0] },
    { kind: 'barrel', at: [3.8, 26.4] },
    { kind: 'crate', at: [3.3, 27.4], holds: 'ammo-revolver' },
    // By the sheriff's porch: two crates as a step, a third to carry and set on top, and the porch roof is in reach
    { kind: 'crate', at: [9, 27.0] },
    { kind: 'crate', at: [9, 27.95] },
    { kind: 'crate', at: [7.3, 28.6] },
    { kind: 'crate', at: [5.5, 2.0] },
    { kind: 'crate', at: [5.5, 2.95] },
    { kind: 'crate', at: [6.45, 2.4] },
    { kind: 'crate', at: [5.5, 2.5], y: 0.9, holds: 'ammo-revolver' },
    { kind: 'crate', at: [-2.0, -24.0] },
    { kind: 'crate', at: [-1.05, -24.2] },
    { kind: 'crate', at: [-1.5, -24.1], y: 0.9, holds: 'ammo-rifle' },
    { kind: 'trough', at: [-5.9, 6], rot: 90 },
    { kind: 'trough', at: [6.2, -17], rot: 90 },
    { kind: 'hitch', at: [-6.1, -2], rot: 90 },
    { kind: 'hitch', at: [-6.1, 21], rot: 90 },
    { kind: 'hitch', at: [8.7, 5], rot: 90 },
    { kind: 'lamppost', at: [7.4, 15.9] },
    { kind: 'lamppost', at: [-7.4, 11.3] },
    { kind: 'lamppost', at: [6.6, -27] },
    { kind: 'lamppost', at: [-7.2, -27] },
    // The livery and the corral by the start
    { kind: 'hay', at: [-9.6, 36.0] },
    { kind: 'hay', at: [-9.6, 37.0], rot: 90 },
    { kind: 'hay', at: [-18.5, 41.5] },
    { kind: 'fence', at: [15, 34], size: [12, 1.1, 0.12] },
    { kind: 'fence', at: [9, 42], size: [0.12, 1.1, 6] },
    { kind: 'trough', at: [15, 40] },
    { kind: 'hay', at: [18.5, 36] },
    // Bottles on the corral's top rail and on the well's rim, to shoot at
    { kind: 'bottle', at: [11.0, 34], y: 1.1 },
    { kind: 'bottle', at: [12.3, 34], y: 1.1 },
    { kind: 'bottle', at: [13.5, 34], y: 1.1 },
    { kind: 'bottle', at: [14.9, 34], y: 1.1 },
    { kind: 'bottle', at: [16.2, 34], y: 1.1 },
    { kind: 'bottle', at: [0.62, -8.55], y: 0.9 },
    { kind: 'bottle', at: [-0.58, -7.45], y: 0.9 },
    // Behind the store: a way up to the roof for those who look (the hidden place)
    { kind: 'crate', at: [-21.9, 21.85] },
    { kind: 'crate', at: [-21.9, 20.9] },
    { kind: 'crate', at: [-21.9, 20.9], y: 0.9 },
    { kind: 'crate', at: [-21.9, 19.95] },
    { kind: 'crate', at: [-21.9, 19.95], y: 0.9 },
    { kind: 'crate', at: [-21.9, 19.95], y: 1.8 },
    { kind: 'crate', at: [-21.9, 19.0] },
    { kind: 'crate', at: [-21.9, 19.0], y: 0.9 },
    { kind: 'crate', at: [-21.9, 19.0], y: 1.8 },
    { kind: 'crate', at: [-21.9, 19.0], y: 2.7 },
    { kind: 'barrel', at: [-22.9, 22.3] },
    { kind: 'privy', at: [-26, 27] },
    { kind: 'privy', at: [-25, -3] },
    // Inside the store
    { kind: 'bar', at: [-16.5, 19.6], size: [6, 1.05, 0.8] },
    { kind: 'shelf', at: [-15, 17.6], size: [8, 2.0, 0.5], back: 'n' },
    { kind: 'barrel', at: [-10.2, 26.0] },
    // Inside the saloon
    { kind: 'bar', at: [-19, 3], size: [1.0, 1.1, 9] },
    { kind: 'shelf', at: [-20.53, 3.5], size: [0.5, 2.0, 7], back: 'w' },
    { kind: 'table', at: [-13, 6] },
    { kind: 'table', at: [-13, -1] },
    { kind: 'table', at: [-15.6, -3.6] },
    { kind: 'piano', at: [-11, 8.8] },
    { kind: 'chair', at: [-13.9, 6.6], rot: 60 },
    { kind: 'chair', at: [-13.0, 5.15] },
    { kind: 'chair', at: [-12.0, 6.5], rot: 250 },
    { kind: 'chair', at: [-12.1, -1.6], rot: 300 },
    { kind: 'chair', at: [-13.9, -0.7], rot: 100 },
    { kind: 'chair', at: [-13.1, -1.95], rot: 180 },
    { kind: 'chair', at: [-16.6, -3.4], rot: 90 },
    { kind: 'chair', at: [-15.5, -2.75], rot: 170 },
    // Inside the sheriff's office, the bank, the hotel
    { kind: 'table', at: [17, 20] },
    { kind: 'chair', at: [18.0, 20.2], rot: 270 },
    { kind: 'chair', at: [15.0, -16.7], rot: 80 },
    { kind: 'chair', at: [2.4, -51.75] },
    { kind: 'shelf', at: [19.4, 24], size: [0.5, 2.0, 3] },
    { kind: 'bar', at: [15, 3], size: [0.8, 1.1, 7] },
    { kind: 'table', at: [16, -17] },
    { kind: 'bar', at: [18.6, -14], size: [0.9, 1.1, 4] },
    // The yard before the freight office, and inside it
    { kind: 'watertower', at: [13, -31] },
    { kind: 'crate', at: [-7, -37] },
    { kind: 'crate', at: [-7.95, -37.1] },
    { kind: 'barrel', at: [7.5, -38.5] },
    { kind: 'barrel', at: [8.3, -38.2] },
    { kind: 'crate', at: [-4, -46] },
    { kind: 'crate', at: [-4.95, -46] },
    { kind: 'crate', at: [-4.5, -46], y: 0.9 },
    { kind: 'crate', at: [5, -50], holds: 'ammo-shotgun' },
    { kind: 'crate', at: [5.95, -50.2] },
    { kind: 'crate', at: [1.5, -44.6] },
    { kind: 'barrel', at: [-8.5, -43] },
    { kind: 'barrel', at: [-9.3, -43.3] },
    { kind: 'shelf', at: [10.4, -52], size: [0.5, 2.2, 4] },
    { kind: 'table', at: [2.5, -52.6] },
    // The land round the town
    { kind: 'rock', at: [-30, -24], size: [4, 2.2, 3] },
    { kind: 'rock', at: [30, -44], size: [5, 3, 4] },
    { kind: 'rock', at: [-34, 14], size: [3, 1.6, 3] },
    { kind: 'rock', at: [34, 20], size: [4, 2, 3] },
    { kind: 'rock', at: [-20, -36], size: [3, 1.5, 2.5] },
    { kind: 'rock', at: [22, -38], size: [3, 1.8, 3] },
    { kind: 'rock', at: [-38, -50], size: [6, 3.4, 5] },
    { kind: 'rock', at: [38, 38], size: [5, 2.6, 4] },
    { kind: 'tree', at: [-27, 8] },
    { kind: 'tree', at: [26, 12] },
    { kind: 'tree', at: [25, -30] },
    { kind: 'tree', at: [-28, -34] },
    { kind: 'tree', at: [-30, 40] },
    { kind: 'cactus', at: [30, 30] },
    { kind: 'cactus', at: [-33, 28] },
    { kind: 'cactus', at: [-36, -10] },
    { kind: 'cactus', at: [33, -52] },
    { kind: 'cactus', at: [37, 0] },
    { kind: 'cactus', at: [-40, -40] },
  ],

  // Ten outlaws (Robin, 2026-12-24: "Enemies are too many and attack you too fast. You get swarmed immiedetly.";
  // there were fifteen). They stand apart, so the fights come one after another: one man walking the street,
  // two in the saloon, one in the bank, two at the hotel end, two in the yard, two in the freight office. The
  // store by the start is empty: a quiet room. Gone: a second man in the street, the rifle over the saloon's
  // porch (he saw the whole street from the start), one in the store, a third in the saloon, a third by the boss.
  enemies: [
    // The street
    { id: 'street1', type: 'gunman', at: [2, 12], face: 180, patrol: [[2, -4]] },
    { id: 'porch1', type: 'gunman', at: [-8.9, -18], face: 200 },
    // On the hotel's porch roof, with a rifle
    { id: 'roof1', type: 'rifleman', at: [8.3, -17], y: 3.02, face: 135 },
    // Indoors
    { id: 'saloon1', type: 'gunman', at: [-14.5, 7.8], face: 270 },
    { id: 'lieutenant', type: 'shotgunner', name: 'Big Lem', at: [-17.2, 2], face: 270, carries: 'key-iron' },
    { id: 'bank1', type: 'gunman', at: [17.5, 3], face: 90 },
    // The yard and the freight office
    { id: 'yard1', type: 'gunman', at: [-7, -32], face: 180, patrol: [[7, -34.5]] },
    { id: 'yard2', type: 'shotgunner', at: [2.5, -38], face: 180 },
    { id: 'freight2', type: 'rifleman', at: [7.5, -44.5], face: 180, hold: true },
    { id: 'boss', type: 'boss', name: 'Josiah Crane', at: [3, -51], face: 180 },
  ],

  pickups: [
    { kind: 'tonic', at: [-19.5, 41] },
    { kind: 'ammo-revolver', at: [-19.5, 35.5] },
    { kind: 'ammo-revolver', at: [4.4, 27.6] },
    { kind: 'tonic', at: [-16, 18.6] },
    { kind: 'ammo-revolver', at: [-19.5, 25] },
    { kind: 'weapon-rifle', at: [17, 21.4] },
    { kind: 'ammo-rifle', at: [18.3, 25.5] },
    { kind: 'ammo-rifle', at: [9, 23.5], y: 2.72 }, // on the sheriff's porch roof: stack the crates to get up
    // The new guns (Robin, 2026-12-24); where they lie is Wade, GD's. The buffalo rifle is up on that same roof,
    // with the whole street under it; the sawn-off is behind the hotel's desk; two spare knives lie about.
    { kind: 'weapon-longrifle', at: [9, 21.6], y: 2.72 },
    { kind: 'ammo-longrifle', at: [9, 25.4], y: 2.72 },
    { kind: 'weapon-sawnoff', at: [19.75, -14] },
    { kind: 'knife', at: [-12.2, -4.6] },
    { kind: 'knife', at: [9, -43] },
    { kind: 'weapon-shotgun', at: [-20.1, 3] },
    { kind: 'ammo-shotgun', at: [-20.1, 5.5] },
    { kind: 'tonic', at: [-11, -4.6] },
    { kind: 'canteen', at: [18.5, 7] },
    { kind: 'ammo-revolver', at: [18.5, -1] },
    { kind: 'ammo-rifle', at: [17.5, -21] },
    { kind: 'tonic', at: [12, -13] },
    { kind: 'ammo-shotgun', at: [-3.4, -24.6] },
    { kind: 'canteen', at: [9, -37] },
    { kind: 'tonic', at: [-9.5, -53.5] },
    { kind: 'ammo-revolver', at: [9, -45] },
    // The hidden place: on the store's roof, behind the false front
    { kind: 'ammo-shotgun', at: [-14, 21], y: 3.7 },
    { kind: 'tonic', at: [-16, 23], y: 3.7 },
    { kind: 'ammo-rifle', at: [-17, 20.5], y: 3.7 },
    { kind: 'ammo-longrifle', at: [-13, 24], y: 3.7 },
  ],

  secrets: [{ id: 'store-roof', name: 'The roof of the general store', at: [-15, 22], size: [11, 9], y: 3.7 }],
};
