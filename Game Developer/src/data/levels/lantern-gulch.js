// Lantern Gulch: what is left of the gang, camped in a gulch at night. The dark is the player's friend: an outlaw sees
// half as far, so Ctrl (crouch) gets him close. Behind the camp a cleft in the rock leads to a hollow
// nobody sees from the gulch, where their leader has his cabin (2026-12-27, for Robin's "add a boss to each level that
// you can find deep in the level somewhere").
// The way a level is written is at the top of bitter-wells.js. Names are stand-ins; the layout is Wade, GD's.

export default {
  id: 'lantern-gulch',
  name: 'Lantern Gulch',
  brief: "What is left of Crane's gang went up the gulch with Varn, and Varn took the dynamite along. His cabin is in the hollow behind the camp. Find the cleft in the rock, and go in quiet.",
  sky: 'night',
  sounds: ['wave-9-bosses/boss_fuse', 'wave-9-bosses/boss_blast', 'wave-9-bosses/boss_snuff'], // the wanted man's own, fetched when the level starts
  seed: 1882,
  par: 360,
  bounds: [-28, -90, 28, 32],
  spawn: { at: [0, 27], yaw: 0 },
  front: { at: [7, -57], y: 1.7, yaw: 34, pitch: 5 }, // the cabin in the hollow, a light in its window
  song: 'song_lantern_gulch',
  goal: { type: 'boss', enemy: 'varn', said: "Throws dynamite. Hit him as he throws, and it lands at his own feet." },
  roads: [
    { from: [0, 32], to: [0, -36], width: 7 },
    { from: [0, -36], to: [-15.5, -39], width: 3 },
    { from: [-15.5, -39], to: [-15.5, -55], width: 2.6 },
    { from: [-15.5, -55], to: [0, -62], width: 3 },
  ],
  scatter: { sage: 160, chamisa: 60, grass: 300 },

  props: [
    // The walls of the gulch
    { kind: 'cliff', at: [-24, -7], size: [8, 15, 78] },
    { kind: 'cliff', at: [24, -7], size: [8, 15, 78] },
    // The rock behind the camp, and the cleft through it: 3 m wide, in the dark corner behind the tent
    { kind: 'cliff', at: [-18.5, -46], size: [3, 15, 12] },
    { kind: 'cliff', at: [3, -46], size: [34, 15, 12] },
    // The hollow: no square, its walls step in and out
    { kind: 'cliff', at: [-24, -68], size: [8, 16, 44] },
    { kind: 'cliff', at: [24, -68], size: [8, 14, 44] },
    { kind: 'cliff', at: [0, -87.5], size: [40, 17, 5] },
    { kind: 'cliff', at: [16.5, -56], size: [7, 12, 8] },
    { kind: 'cliff', at: [-17.5, -76], size: [5, 13, 9] },
    { kind: 'cliff', at: [-13, -83.5], size: [14, 11, 5] },
    { kind: 'rock', at: [17.6, -71], size: [4.8, 3.6, 5] },
    { kind: 'rock', at: [-7, -57.5], size: [3.2, 1.6, 2.2] },
    { kind: 'rock', at: [6.4, -56], size: [2.6, 1.3, 2] },
    { kind: 'rock', at: [-10.5, -69.5], size: [2.6, 1.5, 3] },
    { kind: 'tree', at: [-14.6, -66] },
    { kind: 'tree', at: [11.5, -83] },
    { kind: 'cactus', at: [18.4, -63] },
    { kind: 'campfire', at: [10, -64.5] },
    { kind: 'bedroll', at: [12.2, -66.2] },
    { kind: 'crate', at: [7.4, -66.4] },
    { kind: 'barrel', at: [6.3, -66.6] },
    { kind: 'wagon', at: [-8.5, -78] },
    { kind: 'hay', at: [-4.6, -62.6] },
    { kind: 'trough', at: [-6.2, -65.4], rot: 90 },
    { kind: 'privy', at: [9, -80.5] },
    { kind: 'lantern', at: [-13.4, -39.4], y: 0 }, // by the cleft: the one hint of it
    { kind: 'lantern', at: [-12.2, -54.4], y: 0 },
    { kind: 'lantern', at: [7.4, -66.4], y: 0.9 },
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

  houses: [{ id: 'cabin', plan: 'cabin', at: [1, -73], front: 's' }],

  enemies: [
    { id: 'sentry', type: 'gunman', at: [1, 6], face: 180, patrol: [[4, -3]] },
    { id: 'ledge1', type: 'rifleman', at: [-18, -10], y: 2.6, face: 200 },
    { id: 'ledge2', type: 'rifleman', at: [18, -22], y: 3.2, face: 160 },
    { id: 'fire1', type: 'gunman', at: [-2.2, -22], face: 250 },
    { id: 'fire2', type: 'gunman', at: [2.4, -23], face: 110 },
    { id: 'fire3', type: 'gunman', at: [0.4, -27], face: 10 },
    { id: 'wagon1', type: 'shotgunner', at: [-8, -18.5], face: 180 },
    // The hollow
    { id: 'cleft', type: 'gunman', at: [-9.6, -60.4], face: 130, leash: 9 },
    { id: 'fire4', type: 'gunman', at: [12, -62.6], face: 200, leash: 9 },
    { id: 'cabin', type: 'shotgunner', post: 'cabin/front', leash: 7 },
    { id: 'varn', type: 'boss', post: 'cabin/kitchen', name: 'Silas Varn', bounty: 400, fight: { kind: 'dynamite', posts: ['cabin/bedroom', 'cabin/front', 'cabin/kitchen'] } },
  ],

  pickups: [
    { kind: 'weapon-lasso', at: [-5, 14] }, // left on the first rock: there are two men on the ledges ahead
    { kind: 'ammo-rifle', at: [-12.8, -14.4] },
    { kind: 'tonic', at: [8.6, 6] },
    { kind: 'ammo-revolver', at: [-2, -6.6] },
    { kind: 'ammo-shotgun', at: [11, -11] },
    { kind: 'tonic', at: [-8.5, -26.5] },
    { kind: 'weapon-dynamite', at: [4.4, -19] }, // by the camp's crates: Varn's
    { kind: 'ammo-revolver', at: [4.6, -20.4] },
    { kind: 'canteen', at: [13.6, -26] },
    { kind: 'tonic', at: [-17.6, -37.6] },
    { kind: 'ammo-revolver', at: [-15.4, -56.4] },
    { kind: 'ammo-rifle', at: [8.4, -68] },
    { kind: 'ammo-dynamite', at: [-6.6, -76.4] },
    { kind: 'ammo-shotgun', in: 'cabin', at: [-1.6, 0.6], y: 0.3 },
    { kind: 'tonic', at: [-5.2, -80.4] },
  ],

  // Three gold stars (Robin, 2026-12-27), each hidden in a way of its own and with a hint (Robin, 2026-12-28; the ways:
  // src/sim/stars.js). The places and the hints are Wade, GD's.
  stars: [
    { at: [-15.4, 24.6], y: 5.2, hangs: true, hint: 'Look up, near where you came in. It hangs by the rock wall, out of reach.' },
    { at: [-12.9, -19.2], box: 'barrel', hint: 'Behind the wagon in the camp stands a barrel nobody drinks from. Its lid shines. Open it.' },
    { with: 'fire4', hint: 'He sits alone by the rocks east of the cabin, and he is richer than he looks.' },
  ],

  secrets: [],
};
