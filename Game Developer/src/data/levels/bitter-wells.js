// Level 1: a frontier town at golden hour, and since 2026-12-28 (Robin: "It felt like the levels were too small. It only
// takes like 5 min to clear a level") a long one, in six parts: Big Lem in the saloon has the key to the hotel; the
// paymaster on its top floor has the key to the freight office; there lies the key to the gate north of the town;
// a gully leads up from the gate to the old mission, where the town's water comes from, and there is Crane. The parts are in
// `parts`, and he who falls gets up where the last one ended (src/sim/parts.js).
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
  brief: "Crane's gang has had the town for nine days. He has shut the wells up at the old mission, and a cup of water costs a dollar. His men sleep in the hotel. Go in, take their keys, and go up there.",
  sky: 'golden',
  seed: 1881,
  par: 900,
  bounds: [-54, -212, 54, 48],
  spawn: { at: [-15.5, 38.5], yaw: 270 }, // inside the livery stable, looking out of its open doors
  front: { at: [4.2, 30.5], y: 1.8, yaw: 6, pitch: 5 }, // up the street, the hotel at its end
  song: 'song_bitter_wells',
  sounds: ['wave-13-wells/church_air', 'wave-13-wells/court_air', 'wave-13-wells/well_drop', 'wave-13-wells/gate_open', 'wave-13-wells/gate_close'], // fetched when it starts
  // Where the mission's own air is heard, and its wells.
  ear: { church: [-2.6, -198, 7.6, -172.4], court: [-21.1, -193.2, -1.9, -175.3], wells: [[0, 0.6, 2], [-2, 0.8, -156], [-12.4, 0.8, -184.4]] },
  goal: { type: 'boss', enemy: 'boss', said: "Lets the other man draw first. Six shots, and then he has to load." },
  parts: [
    { said: 'Find Big Lem in the saloon. He has the key to the hotel', done: [{ key: 'brass' }, { at: [-11.5, -25.2, 11.5, -11, 0, 14] }] }, // or in by the balcony, up the stairs outside
    { said: 'Go into the hotel. The paymaster is on the top floor', done: { key: 'iron' } },
    { said: 'His key opens the freight office, north of the hotel', done: { open: 'freight-door1' } },
    { said: 'Find the gate key in the freight office', done: { key: 'gate' } },
    { said: 'Go out by the north gate, east of the freight office, and up the gully', done: { at: [-34, -160, 34, -138] } },
  ],
  // The gate the gang has set across the way north, between two rocks.
  gates: [{ id: 'north-gate', at: [24, -66], width: 4.4, height: 3.2, along: 'x', locked: 'gate' }],
  boxes: [
    // The gate's posts, the beam over it and the palisade to the rock on either side
    { at: [21.6, -66], size: [0.4, 4.3, 0.4], mat: 'post', how: 'hid' },
    { at: [26.4, -66], size: [0.4, 4.3, 0.4], mat: 'post', how: 'hid' },
    { at: [24, -66], size: [5.6, 0.32, 0.3], y: 3.75, mat: 'post', how: 'hid' },
    ...[20.35, 20.75, 21.15, 26.85, 27.25, 27.65].map((x, i) => ({ at: [x, -66], size: [0.36, 3 + ((i * 5) % 4) * 0.14, 0.3], mat: 'post', how: 'hid' })),
    // A low wall of mud brick round the plaza, broken down here and there
    { at: [-20, -141.6], size: [12, 1.0, 0.6], mat: 'adobe', how: 'hid' },
    { at: [-31, -141.6], size: [5, 0.7, 0.6], mat: 'adobe', how: 'hid' },
    { at: [8, -141.6], size: [9, 1.0, 0.6], mat: 'adobe', how: 'hid' },
    { at: [19, -141.6], size: [6, 0.8, 0.6], mat: 'adobe', how: 'hid' },
    { at: [-7.2, -141.6], size: [0.9, 2.4, 0.9], mat: 'adobe', how: 'hid' },
    { at: [1.6, -141.6], size: [0.9, 2.4, 0.9], mat: 'adobe', how: 'hid' },
    // The graveyard's wall, east of the church
    { at: [15.4, -186], size: [0.5, 0.9, 6], mat: 'adobe', how: 'hid' },
    { at: [15.4, -198.5], size: [0.5, 0.9, 11], mat: 'adobe', how: 'hid' },
    { at: [27, -204], size: [23, 0.9, 0.5], mat: 'adobe', how: 'hid' },
    { at: [38.4, -196], size: [0.5, 0.9, 16], mat: 'adobe', how: 'hid' },
    { at: [31, -187.8], size: [15, 0.9, 0.5], mat: 'adobe', how: 'hid' },
  ],
  roads: [
    { from: [0, 48], to: [0, -6], width: 13 },
    { from: [-54, 13.5], to: [54, 13.5], width: 5 },
    // round the hotel, and the yard behind it
    { from: [-17.2, -4], to: [-17.2, -36], width: 7 },
    { from: [16.6, -4], to: [16.6, -36], width: 7 },
    { from: [-20, -4], to: [20, -4], width: 7 },
    { from: [-20, -34], to: [20, -34], width: 12 },
    // through the north gate, up the gully and over the plaza to the church
    { from: [15, -36], to: [24, -58], width: 5 },
    { from: [24, -58], to: [24.5, -84], width: 4 },
    { from: [24.5, -84], to: [14, -102], width: 5 },
    { from: [14, -102], to: [-13, -105], width: 6 },
    { from: [-13, -105], to: [-19, -120], width: 4 },
    { from: [-19, -120], to: [-3, -140], width: 5 },
    { from: [-3, -140], to: [2, -170], width: 9 },
    { from: [-26, -152], to: [26, -152], width: 4 },
  ],
  scatter: { sage: 620, chamisa: 470, grass: 1700, out: 0.7 }, // out: that part of what grows outside the level
  // The rock north of the town hides what lies behind it: from the town's ground (the eye south of `from`, lower than `under`)
  // nothing that stands wholly north of `behind` is drawn.
  veil: { from: -58, under: 8, behind: -92 },

  houses: [
    // four floors in the middle of it all, its door down the street. The gang sleeps there and has locked every door to the street
    { id: 'hotel', plan: 'hotel', at: [0, -18], front: 's', locks: Object.fromEntries(['door1', 'door2', 'door3', 'door4', 'door5', 'door6'].map((d) => [d, 'brass'])) },
    { id: 'jail', plan: 'jail', at: [19.5, 23.5], front: 'w' }, // with the sheriff's office, on the street
    { id: 'family', plan: 'family', at: [28, -19], front: 'w' }, // east of the hotel
    { id: 'balcony', plan: 'balcony', at: [-28.5, -14], front: 'e' }, // west of it, looking at its side
    { id: 'cabin', plan: 'cabin', at: [-33, 1.5], front: 's' }, // on the cross road, behind the saloon
    { id: 'casa', plan: 'casa', at: [-34, 21.5], front: 'n' }, // over the road from it
    { id: 'ranch', plan: 'ranch', at: [40, 23.5], front: 'n' }, // the last house to the east
    // The old wooden houses, drawn by Virgil, AD (assets/models/town)
    { id: 'stable', plan: 'bw-stable', at: [-16, 38.5], front: 'e' }, // the livery by the start, its doors open
    { id: 'saloon', plan: 'bw-saloon', at: [-15, 2], front: 'e' },
    { id: 'freight', plan: 'bw-freight', at: [0, -48], front: 's' }, // the north end, locked; its shelf of parcels is in its plan
    { id: 'store', plan: 'bw-store', at: [-15, 22], front: 'e' }, // its counter and its shelves are in its plan; its roof is the hidden place
    { id: 'bank', plan: 'bw-bank', at: [15, 3], front: 'w' }, // its counter is in its plan
    { id: 'assay', plan: 'bw-assay', at: [-27, -27.5], front: 'e' },
    // Up at the wells: the mission (src/data/mission.js) behind its plaza, two homes and a barn
    { id: 'mission', plan: 'mission', at: [-4, -184], front: 's' },
    { id: 'padre', plan: 'casa', at: [-34, -152], front: 'e' },
    { id: 'keeper', plan: 'casa', at: [33, -149], front: 'w' },
    { id: 'barn', plan: 'barn', at: [36, -170], front: 'w' },
    // In the gully: the gang's watch walk along the rock (src/data/camps.js), a second way past the men at the fire
    { id: 'walk', plan: 'watch-walk', at: [4.8, -112.9], front: 's' },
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
    { id: 'livery', at: [-12.75, 35.72], deg: 167 }, // the first thing you see: in its stall, its head over the door
    { id: 'corral1', at: [15.1, 38.05], deg: 180 }, // drinks
    { id: 'corral2', at: [18.45, 37.9], deg: 2 }, // at the hay
    { id: 'freight1', at: [-10.6, -38.1], deg: 3, tied: [-10.7, 0.88, -39.85] },
    { id: 'wells1', at: [14.4, -146.3], deg: 4, tied: [14.4, 0.88, -148] },
    { id: 'wells2', at: [15.8, -146.2], deg: 352, tied: [15.7, 0.88, -148] },
    { id: 'wells3', at: [-18.6, -163.4], deg: 92 },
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
    // up at the wells
    { kind: 'wreck', at: [4.5, -108.5], deg: 90 },
    { kind: 'wreck', at: [17.4, -59.4], deg: 20, seed: 3 }, // behind the freight office
    { kind: 'barrow', at: [23.6, -50.4], deg: 210 },
    { kind: 'chopping', at: [12.8, -53.0], deg: 90, seed: 6 },
    { kind: 'horno', at: [-26.6, -159.6], deg: 90 },
    { kind: 'washing', at: [-36, -161.5], deg: 0, seed: 6 },
    { kind: 'pump', at: [-3.6, -158.4], deg: 0 },
    { kind: 'half-barrel', at: [-1.2, -169.2], deg: 0 },
    { kind: 'half-barrel', at: [6.2, -169.2], deg: 0, seed: 2 },
    { kind: 'chopping', at: [27.4, -141.4], deg: 90, seed: 5 },
    { kind: 'barrow', at: [28.6, -161.6], deg: 0 },
    // the graves
    ...[[19, -201], [22, -201.2], [25.2, -200.8], [28.6, -201.1], [32, -200.9], [35.4, -201.2], [19.4, -196], [23, -196.2], [29.6, -195.9], [33.2, -196.1], [20.2, -191.4], [26.4, -191.2], [35, -191.5]].map(([x, z], i) => ({ kind: i % 3 === 1 ? 'headboard' : 'cross', at: [x, z], deg: 0, seed: i })),
    { kind: 'deadtree', at: [27, -198], deg: 0 },
    { kind: 'deadtree', at: [28.4, -90.6], deg: 140, seed: 2 }, // in the gully, where it bends
  ],

  buildings: [], // none of Wade, GD's plain ones is left: every house of the town is drawn by Virgil, AD ("houses", above)

  props: [
    // The street: things to stand behind
    { kind: 'well', at: [0, 2] },
    { kind: 'wagon', at: [-2.5, 16.5] },
    { kind: 'wagon', at: [4, -30], rot: 90 },
    // Two hand carts to roll up the street as cover (Robin, 2026-12-23): the first stops at the wagon ahead of it,
    // the second goes up the hotel's west side
    { kind: 'cart', at: [-2.2, 31.5], rot: 90 },
    { kind: 'cart', at: [-17.4, -8.4], rot: 90 },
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
    { kind: 'barrel', at: [-10.2, 26.0] },
    // Inside the saloon (its bar, its shelf of bottles and its piano are in its plan)
    { kind: 'table', at: [-13, 6] },
    { kind: 'table', at: [-13, -1] },
    { kind: 'table', at: [-15.6, -3.6] },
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
    { kind: 'table', at: [2.5, -52.6] },
    // Behind it, on the way to the toll gate: where the freighters leave what is broken
    { kind: 'wagon', at: [16.6, -51.2], rot: 74 },
    { kind: 'crate', at: [13.2, -57.4] }, { kind: 'crate', at: [14.15, -57.3] }, { kind: 'crate', at: [13.7, -57.35], y: 0.9 },
    { kind: 'barrel', at: [19.8, -53.4] }, { kind: 'barrel', at: [20.5, -53.1] }, { kind: 'barrel', at: [12.6, -48.6] },
    { kind: 'fence', at: [14.8, -46.4], size: [6, 1.1, 0.12] },
    { kind: 'hay', at: [27.2, -53.2], rot: 20 }, { kind: 'trough', at: [28.6, -57.6], rot: 90 },
    { kind: 'barrel', at: [21.6, -57.6] }, { kind: 'barrel', at: [22.3, -57.9] },
    // The rock north of the town: a wall of it from one side of the land to the other, and a gully through
    { kind: 'cliff', at: [-47, -72], size: [18, 11, 18] },
    { kind: 'cliff', at: [-29, -74], size: [22, 15, 23] },
    { kind: 'cliff', at: [-9, -72], size: [22, 12, 20] },
    { kind: 'cliff', at: [10.6, -71.5], size: [20, 16, 17] },
    { kind: 'cliff', at: [36.6, -70], size: [19, 14, 16] },
    { kind: 'cliff', at: [51, -74], size: [16, 10, 22] },
    { kind: 'cliff', at: [9, -84], size: [20, 13, 12] },
    { kind: 'cliff', at: [-10, -86], size: [18, 17, 14] },
    { kind: 'cliff', at: [40.5, -88], size: [22, 17, 24] },
    { kind: 'cliff', at: [41, -110], size: [23, 12, 24] },
    { kind: 'cliff', at: [-38, -96], size: [30, 13, 26] },
    { kind: 'cliff', at: [-42, -120], size: [34, 16, 26] },
    { kind: 'cliff', at: [6, -123], size: [36, 14, 16] },
    { kind: 'cliff', at: [32, -127], size: [24, 18, 18] },
    { kind: 'cliff', at: [-3, -132.5], size: [17, 9, 7] },
    { kind: 'cliff', at: [-39, -134], size: [30, 11, 8] },
    { kind: 'cliff', at: [44, -139], size: [20, 12, 10] },
    // round the plateau
    { kind: 'cliff', at: [-51, -148], size: [12, 13, 26] },
    { kind: 'cliff', at: [-50, -172], size: [16, 17, 26] },
    { kind: 'cliff', at: [-47, -196], size: [18, 12, 26] },
    { kind: 'cliff', at: [51, -157], size: [10, 15, 28] },
    { kind: 'cliff', at: [51, -184], size: [14, 11, 30] },
    { kind: 'cliff', at: [47, -205], size: [18, 16, 16] },
    { kind: 'cliff', at: [-28, -209], size: [24, 15, 8] },
    { kind: 'cliff', at: [-6, -210], size: [24, 11, 6] },
    { kind: 'cliff', at: [19, -210.5], size: [30, 14, 7] },
    // in the gully: ledges for a rifle, stones to go between
    { kind: 'rock', at: [-20.5, -101], size: [5, 3.0, 5.5] },
    { kind: 'rock', at: [25.4, -109], size: [6, 3.6, 5] },
    { kind: 'rock', at: [27.4, -84.5], size: [3, 1.6, 2.6] },
    { kind: 'rock', at: [20.6, -93.5], size: [3.4, 1.9, 2.8] },
    { kind: 'rock', at: [12.4, -97], size: [2.6, 1.4, 3] },
    { kind: 'rock', at: [10.5, -106.5], size: [3, 1.7, 2.4] },
    { kind: 'rock', at: [-3.4, -100.4], size: [3.4, 1.5, 2.6] },
    { kind: 'rock', at: [-9.4, -109], size: [3, 2.0, 3] },
    { kind: 'rock', at: [-23.4, -114], size: [2.4, 1.5, 2.6] },
    { kind: 'rock', at: [-15.4, -126.6], size: [3, 1.7, 3] },
    { kind: 'rock', at: [-22, -131], size: [3.6, 2.2, 3] },
    { kind: 'crate', at: [2.0, -107.2], holds: 'ammo-rifle' },
    { kind: 'crate', at: [6.9, -110.4] },
    { kind: 'barrel', at: [1.4, -109.3] },
    { kind: 'campfire', at: [-6.5, -105.6] },
    { kind: 'bedroll', at: [-5.2, -108.0] },
    { kind: 'lantern', at: [21.9, -64.9], y: 0 },
    { kind: 'cactus', at: [17.4, -101] },
    { kind: 'cactus', at: [-18, -109.6] },
    { kind: 'tree', at: [21.4, -103.5] },
    // The plaza: the well the whole town drank from, the gang's water wagon and casks, a fire
    { kind: 'well', at: [-2, -156] },
    { kind: 'trough', at: [-5.4, -154.6], rot: 90 },
    { kind: 'wagon', at: [9.5, -157.5], rot: 90 },
    { kind: 'cart', at: [2.6, -147.6], rot: 90 },
    { kind: 'barrel', at: [7.4, -160.2] },
    { kind: 'barrel', at: [6.6, -160.5] },
    { kind: 'barrel', at: [7.0, -161.3] },
    { kind: 'barrel', at: [11.9, -154.4] },
    { kind: 'crate', at: [-11.4, -150.6] },
    { kind: 'crate', at: [-12.35, -150.8] },
    { kind: 'crate', at: [-11.9, -150.7], y: 0.9, holds: 'ammo-revolver' },
    { kind: 'crate', at: [-14.6, -166.2] },
    { kind: 'barrel', at: [-13.6, -166.4] },
    { kind: 'hitch', at: [15, -148] },
    { kind: 'tent', at: [19.6, -157.6] },
    { kind: 'tent', at: [22.6, -163.2], rot: 90 },
    { kind: 'campfire', at: [16.6, -161.2] },
    { kind: 'bedroll', at: [18.2, -162.4] },
    { kind: 'crate', at: [13.8, -163.6] },
    { kind: 'crate', at: [14.75, -163.4], holds: 'ammo-shotgun' },
    { kind: 'lamppost', at: [-8.4, -169.8] },
    { kind: 'lamppost', at: [8.6, -169.6] },
    { kind: 'lamppost', at: [-3.4, -142.6] },
    { kind: 'tree', at: [-22, -148.4] },
    { kind: 'tree', at: [-17.4, -158.6] },
    { kind: 'tree', at: [21.6, -145.4] },
    { kind: 'tree', at: [12.6, -176] },
    { kind: 'tree', at: [-33.5, -176] },
    { kind: 'cactus', at: [-31.4, -186] },
    { kind: 'cactus', at: [27, -181] },
    { kind: 'hay', at: [27.4, -167.4], rot: 90 },
    { kind: 'hay', at: [27.4, -174.2] },
    { kind: 'hay', at: [35.4, -168.2] },
    { kind: 'privy', at: [-39.4, -196] },
    { kind: 'rock', at: [-36, -168], size: [4, 2.2, 3.4] },
    { kind: 'rock', at: [-34, -200], size: [5, 2.6, 4] },
    // In the court: a well too, and what the gang keeps there
    { kind: 'well', at: [-12.4, -184.4] },
    { kind: 'barrel', at: [-15.6, -187.6] },
    { kind: 'barrel', at: [-16.3, -186.9] },
    { kind: 'crate', at: [-9.0, -181.2] },
    { kind: 'crate', at: [-9.0, -180.25] },
    { kind: 'crate', at: [-9.0, -180.7], y: 0.9 },
    { kind: 'tree', at: [-16.2, -181.2] },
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
    { id: 'porch1', type: 'gunman', post: 'hotel/lobby', leash: 9 },
    // On the hotel's balcony, round its west corner: he does not see the start
    { id: 'roof1', type: 'rifleman', post: 'hotel/balconywest' },
    // Behind the bars: no outlaws, and not counted
    ...['prisoner1', 'prisoner2', 'prisoner4', 'prisoner5'].map((q) => ({ id: q, type: 'prisoner', post: `jail/${q}` })),
    // Indoors
    { id: 'saloon1', type: 'gunman', at: [-14.5, 7.8], face: 270 },
    { id: 'lieutenant', type: 'shotgunner', name: 'Big Lem', at: [-17.2, 2], face: 270, carries: 'key-brass' },
    { id: 'bank1', type: 'gunman', at: [17.5, 3], face: 90 },
    // The yard and the freight office
    { id: 'yard1', type: 'gunman', at: [-7, -32], face: 180, patrol: [[7, -34.5]] },
    { id: 'yard2', type: 'shotgunner', at: [2.5, -38], face: 180 },
    { id: 'freight2', type: 'rifleman', at: [7.5, -44.5], face: 180, hold: true },
    { id: 'clerk', type: 'shotgunner', name: 'Hob Kettle', at: [3, -51], face: 180, leash: 9, carries: 'key-gate' },
    // The hotel, floor by floor (Robin, 2026-12-28: "The hotell in the first level needs to have more bad guys, even in some
    // bed rooms"). Each keeps to his room (`keeps`): a room is a fight of its own,
    // and nobody comes down the stairs in a crowd or fires from every window into the street.
    { id: 'diner', type: 'shotgunner', post: 'hotel/restaurant', leash: 6, keeps: true },
    { id: 'cook', type: 'gunman', post: 'hotel/kitchen', leash: 8, keeps: true },
    { id: 'cards', type: 'gunman', post: 'hotel/parlour', leash: 5, keeps: true },
    { id: 'gallery', type: 'gunman', post: 'hotel/gallery', leash: 6, keeps: true },
    { id: 'drinker', type: 'gunman', post: 'hotel/gathering', leash: 5, keeps: true },
    { id: 'suite', type: 'shotgunner', post: 'hotel/suite', leash: 8, keeps: true },
    { id: 'bed2', type: 'gunman', in: 'hotel', at: [4.6, -3], y: 4.3, face: 0, leash: 8, keeps: true },
    { id: 'reader', type: 'gunman', post: 'hotel/library', leash: 5, keeps: true },
    { id: 'third', type: 'gunman', post: 'hotel/corridor3', leash: 7, keeps: true, patrol: [[6.4, -18]] },
    { id: 'sleeper', type: 'shotgunner', post: 'hotel/room3', leash: 5, keeps: true },
    { id: 'bed3west', type: 'gunman', in: 'hotel', at: [-9.8, 3], y: 7.8, face: 180, leash: 4, keeps: true },
    { id: 'bed3north', type: 'gunman', in: 'hotel', at: [-5, -3], y: 7.8, face: 0, leash: 8, keeps: true },
    { id: 'fourth', type: 'gunman', post: 'hotel/corridor4east', leash: 7, keeps: true },
    { id: 'bed4', type: 'shotgunner', post: 'hotel/room4', leash: 4, keeps: true },
    { id: 'bed4west', type: 'gunman', in: 'hotel', at: [-9.8, -3], y: 11.3, face: 0, leash: 8, keeps: true },
    { id: 'bed4east', type: 'gunman', in: 'hotel', at: [9.4, 3], y: 11.3, face: 180, leash: 4, keeps: true },
    { id: 'paymaster', type: 'rifleman', name: 'Cass Pruitt', bounty: 90, post: 'hotel/topfloor', leash: 6, keeps: true, carries: 'key-iron' },
    // Who looks into the homes finds somebody there now and then
    { id: 'burglar', type: 'gunman', post: 'family/study', leash: 6, keeps: true },
    { id: 'lookout', type: 'rifleman', post: 'balcony/balcony', hold: true },
    { id: 'squatter', type: 'shotgunner', post: 'ranch/living', leash: 6, keeps: true },
    // The gully
    { id: 'gully1', type: 'gunman', at: [24.4, -89], face: 180, leash: 9 },
    { id: 'ledge1', type: 'rifleman', at: [-20.5, -101], y: 3.0, face: 270, hold: true },
    { id: 'wash1', type: 'shotgunner', at: [-1.6, -106.6], face: 270, leash: 10 },
    { id: 'wash2', type: 'gunman', at: [-8.0, -103.4], face: 270, leash: 10 },
    { id: 'gully2', type: 'gunman', at: [-18.8, -124], face: 180, leash: 9 },
    // The plaza and the homes on it
    { id: 'well1', type: 'gunman', at: [-7, -152], face: 180, patrol: [[6, -150.5]], leash: 12 },
    { id: 'camp1', type: 'gunman', at: [15.2, -159.4], face: 120, leash: 10 },
    { id: 'camp2', type: 'shotgunner', at: [18.2, -160.6], face: 60, leash: 10 },
    { id: 'padre1', type: 'gunman', post: 'padre/sala', leash: 7 },
    { id: 'keeper1', type: 'rifleman', post: 'keeper/roof', hold: true },
    { id: 'barn1', type: 'gunman', at: [35, -172], face: 90, leash: 9 },
    // The mission
    { id: 'court1', type: 'shotgunner', post: 'mission/court', leash: 8 },
    { id: 'walk1', type: 'gunman', post: 'mission/walk', leash: 8, patrol: [[-20, -178.2]] },
    { id: 'cell1', type: 'gunman', post: 'mission/cell2', leash: 5 },
    { id: 'hall1', type: 'shotgunner', post: 'mission/hall', leash: 6 },
    { id: 'roof2', type: 'rifleman', post: 'mission/roof', hold: true },
    { id: 'loft1', type: 'rifleman', post: 'mission/loft', leash: 4 },
    { id: 'boss', type: 'boss', name: 'Josiah Crane', post: 'mission/altar', fight: 'duel', leash: 20 },
  ],

  pickups: [
    { kind: 'tonic', at: [-19.5, 41] },
    { kind: 'ammo-revolver', at: [-19.5, 35.5] },
    { kind: 'ammo-revolver', at: [4.4, 27.6] },
    { kind: 'weapon-broom', at: [4.4, 26.4] },
    { kind: 'tonic', at: [-16, 18.6] },
    { kind: 'ammo-revolver', at: [-19.5, 25] },
    { kind: 'weapon-rifle', at: [13.4, 22.0], y: 0.12 }, // in the sheriff's office
    { kind: 'ammo-rifle', at: [14.5, 27.0], y: 0.12 },
    { kind: 'ammo-rifle', at: [13, 21], y: 3.54 }, // on the jail's roof: up the ladder in the passage and out of the hatch, or up the one at the back
    // The new guns (Robin, 2026-12-24); where they lie is Wade, GD's. The sawn-off and the
    // scoped rifle lie in later levels since 2026-12-27 (one or two new weapons on each map); two spare knives lie about.
    { kind: 'knife', at: [12.9, 19.5], y: 3.54 },
    { kind: 'ammo-longrifle', at: [13, 25.6], y: 3.54 },
    { kind: 'ammo-shotgun', at: [-4.2, -17.4], y: 0.3 },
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
    // The other one, in the very first room: up the ladder to the stable's loft (Wade, GD, 2026-12-27)
    { kind: 'ammo-shotgun', at: [-20.4, 39.45], y: 3.11 }, // on the box by the window; without a shotgun he gets rounds for it (ofUse)
    { kind: 'ammo-revolver', at: [-18.5, 38.6], y: 2.75 },
    // The hotel, on the way up
    { kind: 'ammo-revolver', in: 'hotel', at: [-9.6, 3.2], y: 4.3 },
    { kind: 'tonic', in: 'hotel', at: [-9.6, 4.4], y: 7.8 },
    { kind: 'ammo-revolver', in: 'hotel', at: [9.6, 4.4], y: 7.8 },
    { kind: 'ammo-shotgun', in: 'hotel', at: [-4.8, -4.4], y: 7.8 },
    { kind: 'tonic', in: 'hotel', at: [9.6, 4.4], y: 11.3 },
    { kind: 'ammo-rifle', in: 'hotel', at: [-4.8, 4.4], y: 11.3 },
    // The gully and the plaza
    { kind: 'ammo-revolver', at: [21.6, -80] },
    { kind: 'tonic', at: [27, -98.6] },
    { kind: 'ammo-shotgun', at: [-7.6, -107.6] },
    { kind: 'ammo-rifle', at: [-24.4, -110.6] },
    { kind: 'tonic', at: [-20.4, -134] },
    { kind: 'ammo-revolver', at: [-13.6, -143.4] },
    { kind: 'ammo-shotgun', at: [21.4, -160.6] },
    { kind: 'canteen', at: [-3.6, -153.6] },
    { kind: 'tonic', in: 'padre', at: [2.4, 1.2], y: 0.12 },
    { kind: 'ammo-revolver', in: 'padre', at: [2.4, -2.2], y: 0.12 },
    { kind: 'ammo-longrifle', in: 'keeper', at: [-1, 1.4], y: 3.32 },
    { kind: 'tonic', in: 'keeper', at: [3.4, 2.6], y: 0.12 },
    { kind: 'ammo-rifle', in: 'barn', at: [-4.6, -3.4], y: 3 },
    { kind: 'knife', in: 'barn', at: [4.4, 3.6], y: 0 },
    // The mission
    { kind: 'tonic', in: 'mission', at: [-3.4, -10.4], y: 0.12 },
    { kind: 'ammo-revolver', in: 'mission', at: [-18.4, -12.4], y: 0.12 },
    { kind: 'ammo-shotgun', in: 'mission', at: [-19.4, 4.2], y: 0.12 },
    { kind: 'ammo-revolver', in: 'mission', at: [3.6, -17.4], y: 0.12 },
    { kind: 'tonic', in: 'mission', at: [9.8, -16.2], y: 0.12 },
    { kind: 'tonic', in: 'mission', at: [10.6, 6.4], y: 0.12 },
    { kind: 'ammo-revolver', in: 'mission', at: [2.4, -4.6], y: 0.12 },
    { kind: 'ammo-longrifle', in: 'mission', at: [-20, -12], y: 3.6 },
    { kind: 'tonic', in: 'mission', at: [-1, -13], y: 3.6 },
  ],

  // Three gold stars (Robin, 2026-12-27), each hidden in a way of its own and with a hint (Robin, 2026-12-28; the ways:
  // src/sim/stars.js). The places and the hints are Wade, GD's.
  stars: [
    { in: 'mission', at: [6.5, 12.3], y: 9.6, hangs: true, hint: 'It hangs before a bell. No ladder goes there, but a bullet does.' },
    { in: 'hotel', at: [10.9, 5.9], y: 7.8, box: 'trunk', hint: 'A guest in the hotel packed a trunk and never left. Climb two stairs. It is the front room on the right as you face the hotel, and the lid shines. Open it.' },
    { with: 'squatter', hint: 'The man in the last house to the east has it in his pocket.' },
  ],

  secrets: [
    { id: 'store-roof', name: 'The roof of the general store', at: [-15, 22], size: [11, 9], y: 3.7 },
    { id: 'stable-loft', name: "The stable's loft", at: [-19.2, 39.4], size: [2.6, 2.6], y: 2.75 },
    { id: 'mission-roof', name: 'The roof of the mission', at: [-23, -187], size: [6, 22], y: 3.6 },
  ],
};
