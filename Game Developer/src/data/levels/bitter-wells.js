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
// Every name in here is a stand-in until Robin names it (docs/names.md). The layout is Wade, GD's ("mine"); this
// draft of it round the new houses is Virgil, AD's: the big hotel in the middle of the town (Robin, 2026-12-24: "a
// massive hotel in the middle of the town"), the jail where the sheriff's office was, the five homes round them. The
// street from the start runs up to the hotel's big door and goes round it on both sides to the freight office.

export default {
  id: 'bitter-wells',
  name: 'Bitter Wells',
  brief: "Crane's gang has had the town for nine days. Nobody pays for whiskey and nobody opens a shutter. He does his counting in the freight office, at the north end of the street.",
  sky: 'golden',
  seed: 1881,
  par: 360,
  bounds: [-54, -62, 54, 48],
  spawn: { at: [-15.5, 38.5], yaw: 270 }, // inside the livery stable, looking out of its open doors
  front: { at: [4.2, 30.5], y: 1.8, yaw: 6, pitch: 5 }, // up the street, the hotel at its end
  goal: { type: 'boss', enemy: 'boss', said: "Lets the other man draw first. Six shots, and then he has to load." },
  roads: [
    { from: [0, 48], to: [0, -6], width: 13 },
    { from: [-54, 13.5], to: [54, 13.5], width: 5 },
    // round the hotel, and the yard behind it
    { from: [-17.2, -4], to: [-17.2, -36], width: 7 },
    { from: [16.6, -4], to: [16.6, -36], width: 7 },
    { from: [-20, -4], to: [20, -4], width: 7 },
    { from: [-20, -34], to: [20, -34], width: 12 },
  ],
  scatter: { sage: 320, chamisa: 260, grass: 900 },

  houses: [
    { id: 'hotel', plan: 'hotel', at: [0, -18], front: 's' }, // four floors in the middle of it all, its door down the street
    { id: 'jail', plan: 'jail', at: [19.5, 23.5], front: 'w' }, // with the sheriff's office, on the street
    { id: 'family', plan: 'family', at: [28, -19], front: 'w' }, // east of the hotel
    { id: 'balcony', plan: 'balcony', at: [-28.5, -14], front: 'e' }, // west of it, looking at its side
    { id: 'cabin', plan: 'cabin', at: [-33, 1.5], front: 's' }, // on the cross road, behind the saloon
    { id: 'casa', plan: 'casa', at: [-34, 21.5], front: 'n' }, // over the road from it
    { id: 'ranch', plan: 'ranch', at: [40, 23.5], front: 'n' }, // the last house to the east
  ],

  // Horses (Robin, 2026-12-24: "a little bit of everywhere it makes sense, outside salons etc."). Virgil, AD's places.
  // One before a trough drinks, one before the hay eats. A tied one is saddled, a loose one is not.
  horses: [
    { id: 'saloon1', at: [-4.42, -2.55], deg: 86, tied: [-6.1, 0.88, -2.5] },
    { id: 'saloon2', at: [-4.35, -1.15], deg: 95, tied: [-6.1, 0.88, -1.3] },
    { id: 'saloon3', at: [-4.02, 5.7], deg: 92 }, // at the trough before the porch
    { id: 'store1', at: [-4.35, 20.35], deg: 84, tied: [-6.1, 0.88, 20.4] },
    { id: 'store2', at: [-4.42, 21.75], deg: 97, tied: [-6.1, 0.88, 21.6] },
    { id: 'bank1', at: [6.98, 5.35], deg: 266, tied: [8.7, 0.88, 5.3] },
    { id: 'hotel1', at: [5.75, -3.88], deg: 4, tied: [5.8, 0.88, -5.6] },
    { id: 'hotel2', at: [7.2, -3.82], deg: 355, tied: [7.0, 0.88, -5.6] },
    { id: 'livery', at: [-12.75, 35.75], deg: 96 }, // the first thing you see
    { id: 'corral1', at: [15.1, 38.05], deg: 180 }, // drinks
    { id: 'corral2', at: [18.45, 37.9], deg: 2 }, // at the hay
    { id: 'freight1', at: [-10.6, -38.1], deg: 3, tied: [-10.7, 0.88, -39.85] },
  ],

  // The small things that stop a man or a ball (Robin, 2026-12-24: "decorations, plants, pots. Things that would
  // exist during that era"). Virgil, AD's places; the pots and the rest are in assets/models/land/dressing.js.
  dressing: [
    // livery
    { kind: 'anvil', at: [-9.3, 41.6], deg: 90 },
    // hotel
    { kind: 'half-barrel', at: [-3, -8.35], deg: 0, y: 0.3 },
    { kind: 'half-barrel', at: [3, -8.35], deg: 0, y: 0.3, seed: 2 },
    { kind: 'rocker', at: [-11.2, -9.3], deg: 0, y: 0.3 },
    { kind: 'rocker', at: [11.2, -9.3], deg: 0, y: 0.3 },
    { kind: 'rocker', at: [5.95, -9.6], deg: 0, y: 0.3 },
    { kind: 'rocker', at: [-5.95, -9.6], deg: 0, y: 0.3 },
    { kind: 'washing', at: [8.2, -27.9], deg: 0 },
    // family
    { kind: 'rocker', at: [22.7, -22.4], deg: 270, y: 0.3 },
    { kind: 'rocker', at: [22.6, -16.9], deg: 270, y: 0.3 },
    { kind: 'washing', at: [37.4, -19.2], deg: 270, seed: 2 },
    { kind: 'pump', at: [35.6, -12.2], deg: 180 },
    { kind: 'chopping', at: [35.2, -24.6], deg: 0 },
    // balcony
    { kind: 'rocker', at: [-22, -16.4], deg: 90, y: 0.3 },
    { kind: 'rocker', at: [-22, -10.5], deg: 90, y: 0.3 },
    { kind: 'washing', at: [-38, -15.6], deg: 90, seed: 3 },
    // cabin
    { kind: 'chopping', at: [-28, 3.2], deg: 90, seed: 2 },
    { kind: 'pump', at: [-28.2, -5.6], deg: 0 },
    // casa
    { kind: 'horno', at: [-26.6, 18.8], deg: 180 },
    { kind: 'washing', at: [-36, 29], deg: 0, seed: 4 },
    // ranch
    { kind: 'rocker', at: [34, 21.9], deg: 180, y: 0.3 },
    { kind: 'barrow', at: [42.6, 33], deg: 90 },
    { kind: 'coop', at: [48.6, 33.4], deg: 270 },
    { kind: 'pump', at: [46.2, 31.6], deg: 0 },
    { kind: 'washing', at: [51.2, 25.2], deg: 270, seed: 5 },
    { kind: 'chopping', at: [40.6, 31.2], deg: 0, seed: 3 },
    { kind: 'stick-fence', at: [33.6, 31], deg: 0, seed: 0 },
    { kind: 'stick-fence', at: [33.6, 35.4], deg: 0, seed: 4 },
    { kind: 'stick-fence', at: [35.6, 31], deg: 0 },
    { kind: 'stick-fence', at: [35.6, 35.4], deg: 0, seed: 5 },
    { kind: 'stick-fence', at: [37.6, 31], deg: 0, seed: 2 },
    { kind: 'stick-fence', at: [37.6, 35.4], deg: 0, seed: 6 },
    { kind: 'stick-fence', at: [32.6, 32.05], deg: 270, seed: 8 },
    { kind: 'stick-fence', at: [32.6, 34.35], deg: 270, seed: 9 },
    { kind: 'stick-fence', at: [38.6, 34.35], deg: 270, seed: 11 },
    // land
    { kind: 'wreck', at: [-48.2, 18.8], deg: 90 },
    { kind: 'mast', at: [-52.5, 10.8], deg: 90, seed: 0 },
    { kind: 'mast', at: [-22.5, 10.8], deg: 90 },
    { kind: 'mast', at: [8, 10.9], deg: 90, seed: 2 },
    { kind: 'mast', at: [38, 10.8], deg: 90, seed: 3 },
  ],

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
      id: 'assay', kind: 'wood', at: [-27, -27.5], size: [8, 8], height: 3.0, front: 'e', falseFront: 1.2, sign: 'ASSAY OFFICE',
      porch: { side: 'e', depth: 2.2 },
      doors: [{ side: 'e', offset: 0, width: 1.2 }],
      windows: [{ side: 'e', offset: -2.6, width: 1.0 }, { side: 'e', offset: 2.6, width: 1.0 }],
    },
    // East side, fronts to the west
    {
      id: 'bank', kind: 'stone', at: [15, 3], size: [11, 12], height: 3.8, front: 'w', falseFront: 1.0, sign: 'BANK',
      doors: [{ side: 'w', offset: 0, width: 1.3 }],
      windows: [{ side: 'w', offset: -3.6 }, { side: 'w', offset: 3.6 }],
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
    { kind: 'well', at: [0, 2] },
    { kind: 'wagon', at: [-2.5, 16.5] },
    { kind: 'wagon', at: [4, -30], rot: 90 },
    // Two hand carts to roll up the street as cover (Robin, 2026-12-23): the first stops at the wagon ahead of it,
    // the second goes up the hotel's west side
    { kind: 'cart', at: [-2.2, 31.5], rot: 90 },
    { kind: 'cart', at: [-17.4, -3.2], rot: 90 },
    { kind: 'barrel', at: [-6.1, 14.6] },
    { kind: 'barrel', at: [-6.0, 15.4] },
    { kind: 'barrel', at: [6.6, 10.4] },
    { kind: 'barrel', at: [14.2, -8.4] },
    { kind: 'barrel', at: [-15.2, -15.0] },
    { kind: 'barrel', at: [-15.0, -14.1] },
    { kind: 'barrel', at: [3.0, 26.0] },
    { kind: 'barrel', at: [3.8, 26.4] },
    { kind: 'crate', at: [3.3, 27.4], holds: 'ammo-revolver' },
    // Between the jail and the corral: something to stand behind
    { kind: 'crate', at: [13.6, 31.9] },
    { kind: 'crate', at: [14.55, 31.9] },
    { kind: 'crate', at: [5.5, 2.0] },
    { kind: 'crate', at: [5.5, 2.95] },
    { kind: 'crate', at: [6.45, 2.4] },
    { kind: 'crate', at: [5.5, 2.5], y: 0.9, holds: 'ammo-revolver' },
    { kind: 'crate', at: [-9.0, -29.0] },
    { kind: 'crate', at: [-8.05, -29.2] },
    { kind: 'crate', at: [-8.5, -29.1], y: 0.9, holds: 'ammo-rifle' },
    { kind: 'trough', at: [-5.9, 6], rot: 90 },
    { kind: 'trough', at: [10.4, -5.6] },
    { kind: 'hitch', at: [-6.1, -2], rot: 90 },
    { kind: 'hitch', at: [-6.1, 21], rot: 90 },
    { kind: 'hitch', at: [8.7, 5], rot: 90 },
    // Before the hotel, one rail on each side of its steps
    { kind: 'hitch', at: [-6.4, -5.6] },
    { kind: 'hitch', at: [6.4, -5.6] },
    { kind: 'hitch', at: [-10.8, -39.85] }, // by the freight office
    { kind: 'lamppost', at: [7.4, 15.9] },
    { kind: 'lamppost', at: [-7.4, 11.3] },
    { kind: 'lamppost', at: [3.6, -5.4] },
    { kind: 'lamppost', at: [-3.6, -5.4] },
    { kind: 'lamppost', at: [14.6, -27.6] },
    { kind: 'lamppost', at: [-15.4, -27.6] },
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
    { kind: 'bottle', at: [0.62, 1.45], y: 0.9 },
    { kind: 'bottle', at: [-0.58, 2.55], y: 0.9 },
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
    // Inside the bank and the freight office
    { kind: 'chair', at: [2.4, -51.75] },
    { kind: 'bar', at: [15, 3], size: [0.8, 1.1, 7] },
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
    { kind: 'rock', at: [-40, -24], size: [4, 2.2, 3] },
    { kind: 'rock', at: [30, -44], size: [5, 3, 4] },
    { kind: 'rock', at: [-46, 6], size: [3, 1.6, 3] },
    { kind: 'rock', at: [49, 6], size: [4, 2, 3] },
    { kind: 'rock', at: [-20, -36], size: [3, 1.5, 2.5] },
    { kind: 'rock', at: [22, -38], size: [3, 1.8, 3] },
    { kind: 'rock', at: [-38, -50], size: [6, 3.4, 5] },
    { kind: 'rock', at: [38, 38], size: [5, 2.6, 4] },
    { kind: 'tree', at: [-26.4, 7.6] },
    { kind: 'tree', at: [26, 8] },
    { kind: 'tree', at: [30, -32] },
    { kind: 'tree', at: [-28, -34] },
    { kind: 'tree', at: [-30, 40] },
    { kind: 'cactus', at: [30, 36] },
    { kind: 'cactus', at: [-43, 30] },
    { kind: 'cactus', at: [-36, -10] },
    { kind: 'cactus', at: [33, -52] },
    { kind: 'cactus', at: [37, 0] },
    { kind: 'cactus', at: [-40, -40] },
  ],

  // Ten outlaws (Robin, 2026-12-24: "Enemies are too many and attack you too fast. You get swarmed immiedetly.";
  // there were fifteen). They stand apart, so the fights come one after another: one man walking the street,
  // two in the saloon, one in the bank, two round the hotel, two in the yard, two in the freight office. The
  // store by the start is empty: a quiet room. Gone: a second man in the street, the rifle over the saloon's
  // porch (he saw the whole street from the start), one in the store, a third in the saloon, a third by the boss.
  enemies: [
    // The street
    { id: 'street1', type: 'gunman', at: [2, 12], face: 180, patrol: [[3, -2]] },
    { id: 'porch1', type: 'gunman', post: 'hotel/lobby' },
    // On the hotel's balcony, round its west corner: he does not see the start
    { id: 'roof1', type: 'rifleman', post: 'hotel/balconywest' },
    // Behind the bars: no outlaws, and not counted
    ...['prisoner1', 'prisoner2', 'prisoner4', 'prisoner5'].map((q) => ({ id: q, type: 'prisoner', post: `jail/${q}` })),
    // Indoors
    { id: 'saloon1', type: 'gunman', at: [-14.5, 7.8], face: 270 },
    { id: 'lieutenant', type: 'shotgunner', name: 'Big Lem', at: [-17.2, 2], face: 270, carries: 'key-iron' },
    { id: 'bank1', type: 'gunman', at: [17.5, 3], face: 90 },
    // The yard and the freight office
    { id: 'yard1', type: 'gunman', at: [-7, -32], face: 180, patrol: [[7, -34.5]] },
    { id: 'yard2', type: 'shotgunner', at: [2.5, -38], face: 180 },
    { id: 'freight2', type: 'rifleman', at: [7.5, -44.5], face: 180, hold: true },
    { id: 'boss', type: 'boss', name: 'Josiah Crane', at: [3, -51], face: 180, fight: 'duel' },
  ],

  pickups: [
    { kind: 'tonic', at: [-19.5, 41] },
    { kind: 'ammo-revolver', at: [-19.5, 35.5] },
    { kind: 'ammo-revolver', at: [4.4, 27.6] },
    { kind: 'tonic', at: [-16, 18.6] },
    { kind: 'ammo-revolver', at: [-19.5, 25] },
    { kind: 'weapon-rifle', at: [13.4, 22.0], y: 0.12 }, // in the sheriff's office
    { kind: 'ammo-rifle', at: [14.5, 27.0], y: 0.12 },
    { kind: 'ammo-rifle', at: [13, 21], y: 3.54 }, // on the jail's roof: up the ladder in the passage and out of the hatch, or up the one at the back
    // The new guns (Robin, 2026-12-24); where they lie is Wade, GD's. The buffalo rifle is up on the jail's roof, with
    // the whole street under it; the sawn-off is behind the hotel's desk; two spare knives lie about.
    { kind: 'weapon-longrifle', at: [12.9, 19.5], y: 3.54 },
    { kind: 'ammo-longrifle', at: [13, 25.6], y: 3.54 },
    { kind: 'weapon-sawnoff', at: [-4.2, -17.4], y: 0.3 },
    { kind: 'knife', at: [-12.2, -4.6] },
    { kind: 'knife', at: [9, -43] },
    { kind: 'weapon-shotgun', at: [-20.1, 3] },
    { kind: 'ammo-shotgun', at: [-20.1, 5.5] },
    { kind: 'tonic', at: [-11, -4.6] },
    { kind: 'canteen', at: [18.5, 7] },
    { kind: 'ammo-revolver', at: [18.5, -1] },
    { kind: 'ammo-rifle', at: [7, -15.2], y: 4.3 }, // the suite
    { kind: 'tonic', at: [-8.6, -20.3], y: 0.3 }, // the kitchen
    { kind: 'ammo-longrifle', at: [-3, -11.8], y: 14.8 }, // the hotel's roof, for those who climb all the way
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

  // Three gold stars (Robin, 2026-12-27), far from one another and from the wanted man. The places are Wade, GD's.
  stars: [
    { post: 'ranch/bunks', where: 'in the last house to the east' },
    { at: [-29.6, -29.8], where: 'in the assay office' },
    { post: 'hotel/room4', where: "on the hotel's top floor" },
  ],

  secrets: [{ id: 'store-roof', name: 'The roof of the general store', at: [-15, 22], size: [11, 9], y: 3.7 }],
};
