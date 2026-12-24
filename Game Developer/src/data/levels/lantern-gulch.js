// Level 2: what is left of the gang, camped in a gulch at night. The dark is the player's friend: an outlaw sees
// half as far, so Shift (sneak) and Ctrl (crouch) get him close. No doors, no keys: nobody rides out.
// The way a level is written is at the top of bitter-wells.js. Names are stand-ins; the layout is Wade, GD's.

export default {
  id: 'lantern-gulch',
  name: 'Lantern Gulch',
  brief: 'The rest of the gang is camped in the gulch. Come in quietly. Nobody rides out.',
  sky: 'night',
  seed: 1882,
  par: 240,
  bounds: [-28, -46, 28, 32],
  spawn: { at: [0, 27], yaw: 0 },
  goal: { type: 'all' },
  loadout: ['rifle', 'shotgun', 'sawnoff', 'longrifle'], // what he found in Bitter Wells comes along
  roads: [{ from: [0, 32], to: [0, -40], width: 7 }],
  scatter: { sage: 160, chamisa: 60, grass: 300 },

  props: [
    // The walls of the gulch
    { kind: 'cliff', at: [-24, -7], size: [8, 15, 78] },
    { kind: 'cliff', at: [24, -7], size: [8, 15, 78] },
    { kind: 'cliff', at: [0, -43], size: [40, 15, 6] },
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

  enemies: [
    { id: 'sentry', type: 'gunman', at: [1, 6], face: 180, patrol: [[4, -3]] },
    { id: 'ledge1', type: 'rifleman', at: [-18, -10], y: 2.6, face: 200 },
    { id: 'ledge2', type: 'rifleman', at: [18, -22], y: 3.2, face: 160 },
    { id: 'fire1', type: 'gunman', at: [-2.2, -22], face: 250 },
    { id: 'fire2', type: 'gunman', at: [2.4, -23], face: 110 },
    { id: 'fire3', type: 'gunman', at: [0.4, -27], face: 10 },
    { id: 'wagon1', type: 'shotgunner', at: [-8, -18.5], face: 180 },
  ],

  pickups: [
    { kind: 'ammo-rifle', at: [-5, 14] },
    { kind: 'tonic', at: [8.6, 6] },
    { kind: 'ammo-revolver', at: [-2, -6.6] },
    { kind: 'ammo-shotgun', at: [11, -11] },
    { kind: 'tonic', at: [-8.5, -26.5] },
    { kind: 'ammo-revolver', at: [4.4, -19] },
    { kind: 'canteen', at: [13.6, -26] },
  ],

  secrets: [],
};
