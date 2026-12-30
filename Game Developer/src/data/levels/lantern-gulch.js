// Level 2: what is left of the gang, camped in a gulch at night. The dark is the player's friend: an outlaw sees half as
// far, so Ctrl (crouch) gets him close. Since 2026-12-28 (Robin: "Make the other levels longer. THis was a great change.") a
// long one, in eight parts: the camp, where Dutch Weller has the key to the gate in the cleft; the wash, a crooked way
// between the rocks with lanterns along it; the diggings, where the foreman has the key to the mine; the mine, where the
// roof has come down over the way on and he lights the charge that lies there; and out at the back into the hollow
// nobody sees from the gulch, where Silas Varn has his cabin (2026-12-27, for Robin's "add a boss to each level that you
// can find deep in the level somewhere"). The mine is a plan of its own: src/data/mine.js.
// The way a level is written is at the top of bitter-wells.js. Names are stand-ins; the layout is Wade, GD's.

const MINE = [0, -184]; // its middle; its mouth to the south at -160, its back way out at -208
const H = -156; // how far north the hollow lies of where it was: straight behind the camp

export default {
  id: 'lantern-gulch',
  name: 'Lantern Gulch',
  brief: "What is left of Crane's gang went up the gulch with Varn, and Varn took the dynamite along. They have a gate behind the camp and a mine behind the gate, and he is on the far side of the hill. Go in quiet.",
  sky: 'night',
  ear: { mine: [MINE[0] - 25, MINE[1] - 24, MINE[0] + 25, MINE[1] + 24] }, // the hill he goes through: the mine's own air, the night left outside
  sounds: ['wave-9-bosses/boss_fuse', 'wave-9-bosses/boss_blast', 'wave-9-bosses/boss_snuff', 'wave-15-mine', 'wave-13-wells/gate_open', 'wave-13-wells/gate_close'], // the wanted man's own, fetched when the level starts
  seed: 1882,
  par: 720,
  bounds: [-40, -246, 40, 32],
  spawn: { at: [0, 27], yaw: 0 },
  front: { at: [7, -57 + H], y: 1.7, yaw: 34, pitch: 5 }, // the cabin in the hollow, a light in its window
  song: 'song_lantern_gulch',
  goal: { type: 'boss', enemy: 'varn', said: "Throws dynamite. Hit him as he throws, and it lands at his own feet." },
  parts: [
    { said: 'Find Dutch Weller in the camp. He has the key to the gate behind it', done: { key: 'brass' } },
    { said: 'The gate is in the cleft in the rock, behind the camp to the left', done: { open: 'cleft-gate' } },
    { said: 'Follow the lanterns up the wash', done: { at: [-34, -160, 34, -114] } },
    { said: 'The foreman has the key to the mine. Look in his office, on the right', done: { key: 'iron' } },
    { said: 'Go into the mine, at the end of the diggings', done: { open: 'mine-gate' } },
    { said: 'The way on is buried, and there is a charge laid to clear it. Fetch its fuse from the powder store, to the right', done: { pull: 'fuse' } },
    { said: 'Light the charge by the fallen rock, straight ahead from the mouth, and run', done: { pull: 'charge' } },
    { said: 'Go through the hill and out at the back', done: { at: [-24, -246, 24, -209] } },
  ],
  gates: [
    { id: 'cleft-gate', at: [-15.5, -46], width: 3, height: 3.0, along: 'x', locked: 'brass' },
    { id: 'mine-gate', at: [MINE[0], MINE[1] + 21.9], width: 3.38, height: 2.6, along: 'x', locked: 'iron' },
    { id: 'rockfall', at: [MINE[0], MINE[1] - 7.9], width: 3.38, height: 2.88, along: 'x', fall: true, charge: 2.0, hint: 'The rock has come down here. It takes the charge that lies before it' },
  ],
  pulls: [
    { id: 'fuse', in: 'mine', at: [20.4, -5.2], y: 0.8, text: 'Take the fuse cord', sound: 'take' },
    { id: 'charge', in: 'mine', at: [0, -5.8], y: 0.4, text: 'Light the fuse, and run', needs: 'fuse', without: 'It has no fuse. There is cord in the powder store, to the right of the way in', stick: [MINE[0], 0.4, MINE[1] - 6.0], sound: 'match' },
  ],
  roads: [
    { from: [0, 32], to: [0, -36], width: 7 },
    { from: [0, -36], to: [-15.5, -39], width: 3 },
    { from: [-15.5, -39], to: [-15.5, -56], width: 2.6 },
    // up the wash
    { from: [-15.5, -56], to: [-8, -68], width: 4 },
    { from: [-8, -68], to: [12, -71], width: 5 },
    { from: [12, -71], to: [14, -88], width: 5 },
    { from: [14, -88], to: [-3, -98], width: 5 },
    { from: [-3, -98], to: [-3, -118], width: 5 },
    // over the diggings to the mine
    { from: [-3, -118], to: [0, -160], width: 7 },
    { from: [0, -128], to: [14, -128], width: 3 },
    { from: [0, -138], to: [-14, -138], width: 4 },
    // the hollow
    { from: [-15.5, -52 + H], to: [-15.5, -55 + H], width: 2.6 },
    { from: [-15.5, -55 + H], to: [0, -62 + H], width: 3 },
  ],
  scatter: { sage: 420, chamisa: 170, grass: 800, out: 0.7 },

  props: [
    // The walls of the gulch
    { kind: 'cliff', at: [-24, -7], size: [8, 15, 78] },
    { kind: 'cliff', at: [24, -7], size: [8, 15, 78] },
    { kind: 'cliff', at: [-34, -9], size: [13, 11, 82] },
    { kind: 'cliff', at: [34, -9], size: [13, 12, 82] },
    // The rock behind the camp, and the cleft through it: 3 m wide, in the dark corner behind the tent
    { kind: 'cliff', at: [-18.5, -46], size: [3, 15, 12] },
    { kind: 'cliff', at: [3, -46], size: [34, 15, 12] },
    { kind: 'lantern', at: [-13.4, -39.4], y: 0 }, // by the cleft: the one hint of it
    { kind: 'lantern', at: [-14.35, -44.6], y: 0 }, // the gang left it by their gate (Virgil, AD: else it is not seen at night)
    // The wash: between the rocks it goes east, then north, then west again
    { kind: 'cliff', at: [-30, -59], size: [18, 15, 18] },
    { kind: 'cliff', at: [14, -58], size: [36, 14, 13] },
    { kind: 'cliff', at: [-22, -76], size: [20, 14, 22] },
    { kind: 'cliff', at: [-36, -78], size: [9, 11, 24] },
    { kind: 'cliff', at: [-1, -82], size: [18, 12, 14] },
    { kind: 'cliff', at: [35, -68], size: [9, 16, 14] },
    { kind: 'cliff', at: [30, -88], size: [18, 15, 30] },
    { kind: 'cliff', at: [14, -108], size: [22, 13, 11] },
    { kind: 'cliff', at: [32, -109], size: [17, 11, 12] },
    { kind: 'cliff', at: [-27, -100], size: [22, 16, 26] },
    { kind: 'cliff', at: [-13, -110], size: [8, 9, 6] },
    { kind: 'rock', at: [-15.2, -63.2], size: [3, 2.0, 2.4] },
    { kind: 'rock', at: [-2.4, -66.4], size: [3, 1.5, 2.4] },
    { kind: 'rock', at: [5.4, -73], size: [2.8, 1.8, 2.6] },
    { kind: 'rock', at: [20.4, -79.6], size: [3, 2.4, 3.2] },
    { kind: 'rock', at: [10.2, -83], size: [3, 1.4, 2.4] },
    { kind: 'rock', at: [18.2, -94.4], size: [4.4, 3.0, 4.2] }, // a ledge for a rifle
    { kind: 'rock', at: [6.2, -92.4], size: [2.6, 1.6, 3] },
    { kind: 'rock', at: [-8.2, -92.8], size: [3.4, 1.7, 2.6] },
    { kind: 'rock', at: [-13.4, -101], size: [3, 2.2, 3.4] },
    { kind: 'rock', at: [1.2, -106.4], size: [2.4, 1.5, 2.2] },
    { kind: 'tree', at: [-11.6, -71.8] },
    { kind: 'tree', at: [20.2, -100.2] },
    { kind: 'cactus', at: [2.2, -73.6] },
    { kind: 'cactus', at: [-14.4, -94] },
    { kind: 'lantern', at: [-12.9, -57.2], y: 0 },
    { kind: 'lantern', at: [-2.4, -66.4], y: 1.5 },
    { kind: 'lantern', at: [10.2, -83], y: 1.4 },
    { kind: 'lantern', at: [6.2, -92.4], y: 1.6 },
    { kind: 'lantern', at: [-7.4, -106], y: 0 },
    { kind: 'wagon', at: [15.4, -87.2], rot: 90 },
    { kind: 'barrel', at: [17.0, -89.4] },
    { kind: 'crate', at: [13.2, -85.2] },
    // One who digs by himself, in a pocket off the wash
    { kind: 'campfire', at: [26.4, -69.4] },
    { kind: 'tent', at: [28.6, -72], rot: 90 },
    { kind: 'bedroll', at: [25.6, -67.2] },
    { kind: 'crate', at: [23.8, -66.4], holds: 'ammo-rifle' },
    { kind: 'barrel', at: [28.8, -66] },
    // The diggings
    { kind: 'cliff', at: [-37, -137], size: [10, 16, 52] },
    { kind: 'cliff', at: [37, -137], size: [10, 14, 52] },
    { kind: 'cliff', at: [-14.6, -158.6], size: [23, 14, 5] },
    { kind: 'cliff', at: [14.6, -158.6], size: [23, 16, 5] },
    { kind: 'cliff', at: [-34, -160], size: [16, 13, 9] },
    { kind: 'cliff', at: [34, -160], size: [16, 15, 9] },
    { kind: 'cliff', at: [-30, -118], size: [9, 10, 10] },
    { kind: 'watertower', at: [7.4, -121.5] },
    { kind: 'campfire', at: [-7.4, -147.6] },
    { kind: 'tent', at: [-12.4, -150.6] },
    { kind: 'tent', at: [-15.6, -148.4], rot: 90 },
    { kind: 'tent', at: [11, -150.4], rot: 90 },
    { kind: 'bedroll', at: [-5.6, -149.4] },
    { kind: 'wagon', at: [5.8, -137.5] },
    { kind: 'cart', at: [-6.2, -128.4], rot: 90 },
    { kind: 'cart', at: [9.6, -143.2] },
    { kind: 'trough', at: [11.4, -121.4], rot: 90 },
    { kind: 'trough', at: [11.4, -119.2], rot: 90 },
    { kind: 'crate', at: [-9.4, -121.4] },
    { kind: 'crate', at: [-10.35, -121.6] },
    { kind: 'crate', at: [-9.9, -121.5], y: 0.9, holds: 'ammo-revolver' },
    { kind: 'crate', at: [4.4, -149.4] },
    { kind: 'crate', at: [5.35, -149.2] },
    { kind: 'barrel', at: [4.6, -148.4] },
    { kind: 'barrel', at: [-4.2, -138.8] },
    { kind: 'barrel', at: [-4.9, -139.2] },
    { kind: 'barrel', at: [12.4, -131.6] },
    { kind: 'barrel', at: [-3.4, -154.4] },
    { kind: 'crate', at: [3.3, -154.6] },
    { kind: 'privy', at: [27.6, -147.4] },
    { kind: 'hay', at: [-12.4, -144.2], rot: 90 },
    // What was dug out of the hill lies in heaps
    { kind: 'rock', at: [22, -152], size: [8, 3.4, 5] },
    { kind: 'rock', at: [27, -153.6], size: [5, 2.2, 4] },
    { kind: 'rock', at: [-25.6, -152.6], size: [7, 2.8, 5] },
    { kind: 'rock', at: [-20.6, -153.8], size: [4, 1.7, 3] },
    { kind: 'rock', at: [-1.6, -131.6], size: [2.4, 1.3, 2] },
    { kind: 'rock', at: [26.6, -118.6], size: [4, 2.6, 4] },
    { kind: 'tree', at: [27.4, -137.4] },
    { kind: 'tree', at: [-28.6, -127.6] },
    { kind: 'cactus', at: [14.4, -115.6] },
    { kind: 'lamppost', at: [-2.8, -156.4] },
    { kind: 'lamppost', at: [2.8, -134.2] },
    { kind: 'lamppost', at: [12.9, -126.2] },
    { kind: 'lamppost', at: [-11.8, -134.4] },
    { kind: 'lantern', at: [-9.9, -121.5], y: 1.8 },
    { kind: 'lantern', at: [19.4, -148.7], y: 0 }, // by the barrow at the great heap (Virgil, AD)
    { kind: 'lantern', at: [-21.8, -149.4], y: 0 }, // and at the western one
    // The hill over the mine, its long sides
    { kind: 'cliff', at: [-33.4, -184], size: [15, 15, 50] },
    { kind: 'cliff', at: [33.4, -184], size: [15, 14, 50] },
    { kind: 'cart', in: 'mine', at: [3.2, 4.1], rot: 0 }, // off its track in the station: a push, and it is cover
    // The hollow: no square, its walls step in and out
    { kind: 'cliff', at: [3, -53.5 + H], size: [30, 15, 4] },
    { kind: 'cliff', at: [-20.2, -53.5 + H], size: [6, 14, 4] },
    { kind: 'cliff', at: [-24, -68 + H], size: [8, 16, 44] },
    { kind: 'cliff', at: [24, -68 + H], size: [8, 14, 44] },
    { kind: 'cliff', at: [-34, -68 + H], size: [13, 12, 44] },
    { kind: 'cliff', at: [34, -68 + H], size: [13, 11, 44] },
    { kind: 'cliff', at: [0, -87.5 + H], size: [40, 17, 5] },
    { kind: 'cliff', at: [16.5, -56 + H], size: [7, 12, 8] },
    { kind: 'cliff', at: [-17.5, -76 + H], size: [5, 13, 9] },
    { kind: 'cliff', at: [-13, -83.5 + H], size: [14, 11, 5] },
    { kind: 'rock', at: [17.6, -71 + H], size: [4.8, 3.6, 5] },
    { kind: 'rock', at: [-7, -57.5 + H], size: [3.2, 1.6, 2.2] },
    { kind: 'rock', at: [6.4, -57 + H], size: [2.6, 1.3, 2] },
    { kind: 'rock', at: [-10.5, -69.5 + H], size: [2.6, 1.5, 3] },
    { kind: 'tree', at: [-14.6, -66 + H] },
    { kind: 'tree', at: [11.5, -83 + H] },
    { kind: 'cactus', at: [18.4, -63 + H] },
    { kind: 'campfire', at: [10, -64.5 + H] },
    { kind: 'bedroll', at: [12.2, -66.2 + H] },
    { kind: 'crate', at: [7.4, -66.4 + H] },
    { kind: 'barrel', at: [6.3, -66.6 + H] },
    { kind: 'wagon', at: [-8.5, -78 + H] },
    { kind: 'hay', at: [-4.6, -62.6 + H] },
    { kind: 'trough', at: [-6.2, -65.4 + H], rot: 90 },
    { kind: 'privy', at: [9, -80.5 + H] },
    { kind: 'lantern', at: [-12.2, -56.4 + H], y: 0 },
    { kind: 'lantern', at: [7.4, -66.4 + H], y: 0.9 },
    // The first valley: a wagon that broke down with its ore, three graves by the burnt cabin
    { kind: 'wagon', at: [-9.6, 5.4], rot: 62 },
    { kind: 'crate', at: [-6.6, 7.4] }, { kind: 'crate', at: [-6.9, 3.2] }, { kind: 'crate', at: [-5.95, 3.4] }, { kind: 'barrel', at: [-11.8, 8.4] },
    { kind: 'barrel', at: [2.6, 16.4] }, { kind: 'lantern', at: [15.6, 9.6] },
    // The narrow way to the wash, and the digger's camp that stands empty where it widens
    { kind: 'cart', at: [-7.4, -38.6], rot: 80 }, { kind: 'barrel', at: [-12.6, -39.0] },
    { kind: 'tent', at: [-7.2, -55.4], rot: 90 }, { kind: 'campfire', at: [-11.0, -57.8] }, { kind: 'bedroll', at: [-9.4, -59.4], rot: 30 },
    { kind: 'crate', at: [-17.4, -54.4] }, { kind: 'crate', at: [-16.45, -54.2] }, { kind: 'crate', at: [-17.0, -54.3], y: 0.9, holds: 'ammo-rifle' },
    { kind: 'barrel', at: [-18.0, -56.0] }, { kind: 'lantern', at: [-16.4, -54.2], y: 0.9 },
    // Ledges where a rifleman keeps watch
    { kind: 'rock', at: [-18, -10], size: [4, 2.6, 6] },
    { kind: 'rock', at: [18, -22], size: [4, 3.2, 6] },
    // Rocks to move between on the way in
    { kind: 'rock', at: [-6, 12], size: [3, 1.5, 2] },
    { kind: 'rock', at: [7, 4], size: [2.5, 1.7, 3] },
    { kind: 'rock', at: [-3.5, -5], size: [3, 1.4, 2] },
    { kind: 'rock', at: [10, -9], size: [3, 2, 2.5] },
    { kind: 'rock', at: [-12, 20], size: [4, 2.4, 3] },
    { kind: 'rock', at: [13, 16], size: [3, 1.8, 4] },
    { kind: 'tree', at: [-15, 3] },
    { kind: 'tree', at: [15, -3] },
    { kind: 'cactus', at: [-9, 24] },
    { kind: 'cactus', at: [16, 26] },
    // The camp
    { kind: 'campfire', at: [0, -24] },
    { kind: 'tent', at: [-8.5, -29] },
    { kind: 'tent', at: [8.5, -31], rot: 90 },
    { kind: 'wagon', at: [-11, -17], rot: 90 },
    { kind: 'crate', at: [5.5, -19] },
    { kind: 'crate', at: [6.45, -19.2] },
    { kind: 'crate', at: [6, -19.1], y: 0.9 },
    { kind: 'barrel', at: [-4.5, -30] },
    { kind: 'barrel', at: [12.5, -25] },
    { kind: 'lantern', at: [-11, -14.6], y: 0 },
    { kind: 'lantern', at: [6, -19.1], y: 1.8 },
    { kind: 'bedroll', at: [2.5, -27.5] },
    { kind: 'bedroll', at: [-3, -26.5] },
  ],

  houses: [
    { id: 'office', plan: 'bw-assay', at: [21, -128], front: 'w' }, // the foreman's, on the right as one comes up the wash
    { id: 'shed', plan: 'barn', at: [-22, -138], front: 'e' }, // where the ore was broken
    { id: 'claim', plan: 'casa', at: [-19.5, -121], front: 's' }, // the men who dug here lived in it
    { id: 'mine', plan: 'mine', at: MINE, front: 's' },
    { id: 'cabin', plan: 'cabin', at: [1, -73 + H], front: 's' },
    // On the way in, and in the wash (src/data/camps.js)
    { id: 'burnt', plan: 'burnt-cabin', at: [8.2, 12.2], front: 's' }, // whoever lived here had a claim that Varn wanted
    { id: 'sluice', plan: 'sluice', at: [9.4, -67.4], front: 's' },
  ],

  enemies: [
    { id: 'sentry', type: 'gunman', at: [1, 6], face: 180, patrol: [[4, -3]] },
    { id: 'ledge1', type: 'rifleman', at: [-18, -10], y: 2.6, face: 200 },
    { id: 'ledge2', type: 'rifleman', at: [18, -22], y: 3.2, face: 160 },
    { id: 'fire1', type: 'gunman', at: [-2.2, -22], face: 250 },
    { id: 'fire2', type: 'gunman', at: [2.4, -23], face: 110 },
    { id: 'dutch', type: 'shotgunner', name: 'Dutch Weller', bounty: 60, at: [0.4, -27.4], face: 10, leash: 12, carries: 'key-brass' },
    { id: 'wagon1', type: 'gunman', at: [-8, -18.5], face: 180 },
    // The wash
    { id: 'wash1', type: 'gunman', at: [3.4, -69.4], face: 90, leash: 9 },
    { id: 'digger', type: 'shotgunner', at: [25.2, -70.8], face: 300, leash: 8, keeps: true },
    { id: 'ledge3', type: 'rifleman', at: [18.2, -94.4], y: 3.0, face: 160, hold: true },
    { id: 'wash2', type: 'gunman', at: [-6.4, -97.6], face: 250, leash: 9 },
    // The diggings
    { id: 'gate1', type: 'gunman', at: [-3, -123], face: 180, patrol: [[5, -126]], leash: 10 },
    { id: 'claim1', type: 'shotgunner', post: 'claim/sala', leash: 5, keeps: true },
    { id: 'foreman', type: 'shotgunner', name: 'Abel Stroud', bounty: 80, in: 'office', at: [0, -1.4], y: 0.3, face: 180, leash: 5, keeps: true, carries: 'key-iron' },
    { id: 'shed1', type: 'gunman', in: 'shed', at: [2.4, 1.2], y: 0, face: 180, leash: 8 },
    { id: 'shed2', type: 'rifleman', in: 'shed', at: [0, 4.7], y: 3, face: 180, leash: 3, hold: true },
    { id: 'tents1', type: 'gunman', at: [-9.0, -146.2], face: 200, leash: 10 },
    { id: 'tents2', type: 'gunman', at: [8.4, -148.4], face: 160, leash: 9 },
    // The mine
    { id: 'station1', type: 'gunman', post: 'mine/station', leash: 6, keeps: true },
    { id: 'station2', type: 'shotgunner', post: 'mine/table', leash: 6, keeps: true },
    { id: 'stope1', type: 'gunman', post: 'mine/stope', leash: 6, keeps: true },
    { id: 'stage1', type: 'rifleman', post: 'mine/stage', leash: 4, keeps: true },
    { id: 'drift1', type: 'gunman', post: 'mine/drift', leash: 5, keeps: true },
    { id: 'hall1', type: 'gunman', post: 'mine/hall', leash: 8, keeps: true },
    { id: 'hall2', type: 'shotgunner', post: 'mine/hall east', leash: 8, keeps: true },
    { id: 'hall3', type: 'gunman', post: 'mine/hall west', leash: 6, keeps: true },
    // The hollow
    { id: 'cleft', type: 'gunman', at: [-9.6, -60.4 + H], face: 130, leash: 9 },
    { id: 'fire4', type: 'gunman', at: [12, -62.6 + H], face: 200, leash: 9 },
    { id: 'cabin', type: 'shotgunner', post: 'cabin/front', leash: 7 },
    { id: 'varn', type: 'boss', post: 'cabin/kitchen', name: 'Silas Varn', bounty: 400, fight: { kind: 'dynamite', posts: ['cabin/bedroom', 'cabin/front', 'cabin/kitchen'] } },
  ],

  pickups: [
    { kind: 'weapon-lasso', at: [-5, 14] }, // left on the first rock: there are two men on the ledges ahead
    { kind: 'ammo-rifle', at: [-12.8, -14.4] },
    { kind: 'tonic', at: [8.6, 6] },
    { kind: 'weapon-quick', at: [-2, -6.6] }, // the first camp's, with its rounds
    { kind: 'ammo-shotgun', at: [11, -11] },
    { kind: 'tonic', at: [-8.5, -26.5] },
    { kind: 'weapon-dynamite', at: [4.4, -19] }, // by the camp's crates: Varn's
    { kind: 'ammo-revolver', at: [4.6, -20.4] },
    { kind: 'canteen', at: [13.6, -26] },
    { kind: 'tonic', at: [-17.6, -37.6] },
    // The wash
    { kind: 'ammo-revolver', at: [-13.4, -61] },
    { kind: 'tonic', at: [21, -71.6] },
    { kind: 'ammo-shotgun', at: [29.4, -68.4] },
    { kind: 'canteen', at: [27.4, -70.4] }, // the digger's
    { kind: 'ammo-revolver', at: [16.8, -86] },
    { kind: 'canteen', at: [-12, -98] },
    // The diggings
    { kind: 'ammo-rifle', at: [9.6, -123.4] },
    { kind: 'tonic', in: 'claim', at: [2.6, 2.6], y: 0.12 },
    { kind: 'ammo-revolver', in: 'claim', at: [2.6, -2.4], y: 0.12 },
    { kind: 'tonic', in: 'office', at: [2.6, -2.8], y: 0.3 },
    { kind: 'ammo-shotgun', in: 'office', at: [-2.8, 2.6], y: 0.3 },
    { kind: 'ammo-rifle', in: 'shed', at: [-4.6, -3.4], y: 3 },
    { kind: 'ammo-revolver', in: 'shed', at: [-4.8, 3.6], y: 0 },
    { kind: 'canteen', at: [-13.6, -146] },
    { kind: 'ammo-revolver', at: [12.4, -146.6] },
    // The mine
    { kind: 'tonic', in: 'mine', at: [5.9, 5.8], y: 0 },
    { kind: 'ammo-revolver', in: 'mine', at: [-4.4, 5.9], y: 0 },
    { kind: 'ammo-rifle', in: 'mine', at: [-13.4, -4.4], y: 2.7 },
    { kind: 'tonic', in: 'mine', at: [-19.6, -5.2], y: 2.7 },
    { kind: 'ammo-dynamite', in: 'mine', at: [20.4, -1.2], y: 0 },
    { kind: 'ammo-longrifle', in: 'mine', at: [21.8, -4.6], y: 0 },
    { kind: 'ammo-shotgun', in: 'mine', at: [3.2, -11.4], y: 0 },
    { kind: 'tonic', in: 'mine', at: [7.4, -14.4], y: 0 },
    { kind: 'ammo-revolver', in: 'mine', at: [-10.6, -20.6], y: 0 },
    // The hollow
    { kind: 'ammo-revolver', at: [-15.4, -57 + H] },
    { kind: 'ammo-rifle', at: [8.4, -68 + H] },
    { kind: 'ammo-dynamite', at: [-6.6, -76.4 + H] },
    { kind: 'ammo-shotgun', in: 'cabin', at: [-1.6, 0.6], y: 0.3 },
    { kind: 'tonic', at: [-5.2, -80.4 + H] },
  ],

  // Three gold stars (Robin, 2026-12-27), each hidden in a way of its own and with a hint (Robin, 2026-12-28; the ways:
  // src/sim/stars.js). The places and the hints are Wade, GD's.
  stars: [
    { at: [-15.4, 24.6], y: 5.2, hangs: true, hint: 'Look up, near where you came in. It hangs by the rock wall on the left, out of reach.' },
    { in: 'mine', at: [15.6, 7.9 - 0.2], y: 0, box: 'barrel', hint: 'In the mine, before the buried way, go right and then right again. Where that tunnel ends stands a barrel, and its lid shines. Open it.' },
    { with: 'fire4', hint: 'He sits alone by the fire east of the cabin, and he is richer than he looks.' },
  ],

  secrets: [
    { id: 'digger', name: "The digger's own claim", at: [26.6, -69], size: [8, 7], y: 0 },
    { id: 'vein', name: 'The vein of silver', at: [MINE[0] - 17.5, MINE[1] - 5.2], size: [9, 3.4], y: 2.7 },
  ],
};
