// Low Water: a town under a dam. He walks through it dry, up to the top of the dam; the dam breaks, and he comes back down the same
// street in a boat, between the upper windows. Robin, 2026-12-28: "Your Town under the dam". The names, the way through and every
// number are Wade, GD's ("mine"). What it is built of is in src/data/lowwater.js, with the heights.
//
// The way: down the road and up the street · the clerk's key, upstairs in the water company's house · the west stair · along the top of
// the dam to the gate house, and the fuse · the middle of the dam goes, and the water takes the town · down to the landing, the harpoon
// gun and the scow · down the street under fire to the hotel · the winch's handle in the sawyer's room, over the roofs and the rope
// bridge to the saw mill · the winch lets the flume's last piece down · over the flume to the church's roof, and Enoch Tarr.

import { G, UP, ROOF, CREST, BROOK, FLOOD, LAND, BOUNDS, TOWN_BOXES, TOWN_STAIRS, DAM, LANDING, SCOW, MILL } from '../lowwater.js';

const at = (rect, y0, y1) => ({ at: [...rect, y0, y1] });
const TOP = [-40, -60, 40, -48]; // the top of the dam
const CHURCH = [-24, 62, -6, 74];
const HOTEL = [-21, 27.8, -5.9, 46.2];
const SAW = [21.9, 25.8, 34.2, 44.2];
const F1 = UP - G;
const RF = ROOF - G;
const { w: sw, l: sl } = SCOW;
const side = (x0, x1) => [x0, 0, -sl + 0.1, x1, 0.95, sl - 0.1, 'planks', 'gate'];
const east = (id, plan, x, z) => ({ id, plan, at: [x, z], y: G, front: 'e' }); // on the west side of the street, looking east
const west = (id, plan, x, z) => ({ id, plan, at: [x, z], y: G, front: 'w' });
const come = { comes: 'flood' };
const lamp = (x, z) => ({ kind: 'lamppost', at: [x, z], y: G });
const thing = (kind, x, z, y = G, rot = 0) => ({ kind, at: [x, z], y, rot });

export default {
  id: 'low-water',
  name: 'Low Water',
  brief: 'Enoch Tarr wants the valley, and the town of Low Water is in it. He has laid powder in the dam above it. Get up there before he lights it.',
  sky: 'lowwater',
  seed: 1117,
  par: 1500,
  sounds: ['wave-15-mine/lever_throw', 'wave-13-wells/gate_open', 'wave-13-wells/gate_close', 'wave-16-ways/bolt_draw', 'wave-9-bosses/boss_whistle', 'wave-18-low-water'],
  ear: { dam: { foot: DAM.face, top: CREST, across: 30, y: G, crack: [G + 2, CREST - 2], belfry: [-8.4, ROOF + 4.6, 68], sluice: [22, 9, DAM.face], bridge: { winch: [24.4, ROOF + 1, 42.7], lands: [-6, ROOF, 63.3] } } },
  bounds: BOUNDS,
  spawn: { at: [0, 115], y: 10, yaw: 0 },
  front: { at: [-3.4, 74], y: G + 1.7, yaw: 2, pitch: 6 },
  song: 'song_low_water', // High Ground (Robin, 2026-12-29: "For low water - C")
  goal: { type: 'boss', enemy: 'tarr', said: 'A man of the river. He goes under water and comes up on another roof. Watch for his bubbles, and hit him while his gun is wet.' },
  water: { y: BROOK },
  flood: {
    pull: 'fuse', then: 'winch', after: 2.8, lag: 4.5, time: 15, rise: 7, y: [FLOOD[0], FLOOD[0], FLOOD[1], FLOOD[2]],
    ashore: [[25.2, -43.4, UP], [-6.9, 37, UP], [-6.9, 13.2, UP], [-6.9, -9.6, UP], [6.9, 28.8, UP], [6.9, 12.6, UP], [6.9, -1.6, UP], [23, 34.8, UP], [6.9, 56.6, UP], [-15, 63.4, ROOF]],
  },
  parts: [
    { said: 'Go down the road into Low Water.', done: [at([-38, -52, 38, 84], 0, 20)] },
    { said: 'The stair up the dam is locked. The water company’s clerk has the key: the pale house at the top of the street, on the left. He is upstairs.', done: [{ key: 'iron' }, at(TOP, CREST - 1, CREST + 6), { flood: true }] },
    { said: 'Open the gate to the dam’s stair. It is on the left, at the foot of the dam.', done: [{ open: 'stair-gate' }, at(TOP, CREST - 1, CREST + 6), { flood: true }] },
    { said: 'Climb to the top of the dam.', done: [at(TOP, CREST - 1, CREST + 6), { flood: true }] },
    { said: 'The powder is in the gate house, at the far end of the dam. Go along the top.', done: { pull: 'fuse' } },
    { said: 'Out at the far door and down the stair. There is a boat at the landing, and a gun in the shed beside it.', done: { pull: 'boat' } },
    { said: 'Keep your head down. She floats down to the hotel.', done: [at(HOTEL, UP - 0.5, ROOF + 6), at(SAW, UP - 0.5, ROOF + 6), { pull: 'handle' }] },
    { said: 'Tarr is on the church. A winch in the saw mill lets a bridge down to it, and the sawyer has its handle in his room: upstairs in the hotel, the last door on the left.', done: { pull: 'handle' } },
    { said: 'Go up to the hotel’s roof, over the rope bridge, and down through the store to the saw mill.', done: [at(SAW, UP - 0.5, ROOF + 6), { pull: 'winch' }] },
    { said: 'The winch is under the mill’s roof. Up the stair.', done: { pull: 'winch' } },
    { said: 'The bridge is down. Follow the flume to the church.', done: at(CHURCH, ROOF - 0.5, ROOF + 6) },
  ],
  gates: [
    { id: 'stair-gate', at: [-20.1, -49.3], y: G, width: 1.8, height: 2.5, along: 'z', locked: 'iron', stays: true, hint: 'The stair up the dam. The clerk of the water company has the key: the pale house at the top of the street, on the left' },
    { id: 'flume', at: [28 + MILL.gate, 43.9], y: ROOF, width: 1.9, height: 2.6, along: 'x', locked: 'winch', stays: true, hint: 'The gate of the flume. The winch beside it lifts it' },
  ],
  pulls: [
    { id: 'fuse', at: [26.75, -56.9], y: CREST + 0.6, text: 'Stamp out the fuse', sound: 'none' },
    { id: 'boat', on: 'scow', at: [0, 2.3], y: 0.8, text: 'Push the scow off', needs: 'fuse', without: 'A scow on dry land. There is no water under her', go: 'scow', sound: 'none' },
    { id: 'handle', at: [-14.6, 45.5], y: UP + 1.4, text: 'Take the winch’s handle', sound: 'none', look: 'crank', face: 180, wall: [-14.6, 45.72], lines: ['WINCH', 'at the saw mill'] },
    { id: 'winch', at: [24.4, 42.7], y: ROOF + 1.0, text: 'Turn the winch', needs: 'handle', look: 'winch', drum: [24.4, ROOF + 0.8, 42.9, 0.8], rope: [[27.75, ROOF + 2.95, 43.85], [28 + MILL.gate, ROOF + 2.95, 43.85], [28 + MILL.gate, ROOF + 2.5, 43.9]], without: 'The winch has no handle. The sawyer keeps it in his room in the hotel, the last door on the left upstairs', opens: ['flume'], sound: 'lever' },
  ],
  // What tells where the winch and its handle are (Robin, 2026-12-30: "there was bad visual cues for it").
  plates: [
    { at: [-17.61, 44.86], y: UP + 1.6, face: 270, lines: ['SAWYER', 'of the saw mill'], size: [0.62, 0.34] },
    { at: [-7.69, 43.62], y: UP + 1.6, face: 90, lines: ['SAWYER', 'of the saw mill'], size: [0.62, 0.34] },
    { at: [24.4, 43.86], y: ROOF + 1.7, face: 180, lines: ['WINCH', 'for the bridge to the church', 'handle: hotel, sawyer’s room'], size: [1.9, 1.0] },
  ],
  lifts: [
    {
      id: 'scow', look: 'scow', moored: true, way: SCOW.way, speed: 2.5,
      boxes: [
        [-sw, -0.4, -sl, sw, 0, sl, 'planks'],
        [-sw, 0, -sl, sw, 0.95, -sl + 0.1, 'planks'], [-sw, 0, sl - 0.1, sw, 0.6, sl, 'planks'],
        side(-sw, -sw + 0.1), side(sw - 0.1, sw),
        [-sw + 0.1, 0, -sl + 0.1, -0.2, 0.95, -sl + 0.9, 'wood'], [0.3, 0, 0.8, sw - 0.1, 0.95, 1.6, 'wood'],
      ],
    },
  ],
  land: LAND,
  houses: [
    east('church', 'low-church', -15, 68),
    east('hotel', 'low-hotel', -14.2, 37),
    east('boarding', 'low-boarding', -13.2, 12),
    east('office', 'low-office', -13.7, -7),
    west('smithy', 'low-smithy', 13.2, 60),
    // Those who are leaving: over the brook, and in the street (src/data/camps.js)
    { id: 'leaving1', plan: 'leaving', at: [25.0, 53.6], front: 's', y: G },
    { id: 'leaving2', plan: 'leaving', at: [-5.2, 79.4], front: 'n', y: G },
    west('store', 'low-store', 13.2, 33),
    west('assay', 'low-assay', 12.7, 14),
    west('saloon', 'low-saloon', 13.2, -6),
    { id: 'mill', plan: 'low-mill', at: [28, 35], y: G, front: 's' },
    { id: 'gates', plan: 'low-gates', at: [DAM.gates, -55.05], y: CREST, front: 's' },
    { id: 'valve', plan: 'low-valve', at: [32, -66.9], y: CREST, front: 's' },
    // Behind the street: small houses, of which only the roofs look out of the water.
    east('shack1', 'cabin', -30.4, 20), { id: 'shack2', plan: 'cabin', at: [30.4, 66], y: G, front: 's' }, { id: 'shack3', plan: 'cabin', at: [30.2, 4], y: G, front: 's' },
  ],
  boxes: TOWN_BOXES,
  stairs: TOWN_STAIRS,
  props: [
    lamp(-5.2, 56), lamp(5.2, 47), lamp(-5.2, 24), lamp(5.2, 4), lamp(-5.2, -15.4), lamp(5.2, 80),
    thing('wagon', 3.2, 71.4, G, 12), thing('wagon', -3.0, 21.6, G, 96), thing('cart', 2.6, 42.6, G, 40), thing('cart', -26.4, 52, G, 70), thing('wagon', 10.6, -31, G, 80),
    thing('trough', 4.9, 57.6), thing('trough', -4.8, 32.4, G, 90), thing('hitch', 4.9, 35.6, G, 90), thing('hitch', -4.9, 9.8, G, 90), thing('trough', 4.8, -9.4, G, 90),
    ...[[-3.6, 52.4], [-2.6, 52.4], [-3.1, 52.4, 0.9], [3.8, 24.4], [3.8, 25.4], [-1.4, 4.6], [-0.4, 4.6], [3.4, -16.4], [2.4, -16.4], [2.9, -16.4, 0.9], [-17.6, 24.6], [-18.6, 24.6], [23.6, 47.4], [24.6, 47.4], [-24.4, -30.4], [-10, -42.4], [-9, -42.4], [5.4, -44.4]].map(([x, z, up = 0]) => thing('crate', x, z, G + up)),
    ...[[4.2, 53.0], [-4.8, 47.8], [4.7, 21.8], [-4.6, 0.4], [4.4, -13.4], [16.9, 25.0], [16.9, 24.2], [23.6, 24.4], [-24, -41], [14.6, -46.4], [-21.4, 55.4], [15.2, 71.0]].map(([x, z]) => thing('barrel', x, z)),
    // On the road down: what the first ones to leave could not get up the hill
    { kind: 'piano', at: [-4.8, 101.4], rot: 100 }, { kind: 'chair', at: [-3.4, 100.2], rot: 40 }, { kind: 'crate', at: [4.4, 96.6] }, { kind: 'crate', at: [5.3, 97.0] }, { kind: 'barrel', at: [4.9, 93.8] }, { kind: 'cart', at: [-4.6, 90.4], rot: 64 },
    thing('hay', 15.6, 51.4), thing('hay', -21.2, 3.4), thing('well', -30, 38), thing('privy', -34.4, 30, G, 90), thing('privy', 34.6, 58, G, 270), thing('privy', -34.4, -2, G, 90),
    ...[[-34, 58], [-33, 46], [-35, 12], [-31, -20], [-35, -34], [35, 52], [34.4, 20], [27, 16], [34.6, -8], [27.4, -28], [35, -34], [25.4, 76], [-30, 78]].map(([x, z]) => thing('tree', x, z)),
    { kind: 'crate', at: [36.6, -46.6], y: UP }, { kind: 'crate', at: [36.6, -45.6], y: UP }, { kind: 'barrel', at: [31.6, -47.2], y: UP }, { kind: 'barrel', at: [32.4, -47.4], y: UP },
    { kind: 'crate', at: [-28.4, -56.6], y: CREST }, { kind: 'crate', at: [-9.0, -53.4], y: CREST }, { kind: 'crate', at: [-9.0, -54.4], y: CREST }, { kind: 'barrel', at: [0.6, -53.3], y: CREST }, { kind: 'barrel', at: [8.4, -56.9], y: CREST }, { kind: 'crate', at: [17.4, -56.8], y: CREST },
    { kind: 'campfire', at: [-28.4, -26], y: G },
  ],
  enemies: [
    // The dry town.
    { id: 'road1', type: 'gunman', at: [2.4, 78], y: G, face: 180, patrol: [[-2.6, 66, G]] },
    { id: 'pew1', type: 'gunman', post: 'church/nave', leash: 9 },
    { id: 'pew2', type: 'shotgunner', post: 'church/altar', leash: 8 },
    { id: 'smith', type: 'shotgunner', post: 'smithy/below', leash: 8 },
    { id: 'street1', type: 'gunman', at: [-3.2, 49.2], y: G, face: 180 },
    { id: 'street2', type: 'gunman', at: [3.0, 38], y: G, face: 180, patrol: [[-2.6, 24, G]] },
    { id: 'desk', type: 'gunman', post: 'hotel/below' },
    { id: 'guest1', type: 'shotgunner', post: 'hotel/room 2', leash: 7 },
    { id: 'guest2', type: 'rifleman', post: 'hotel/balcony 1', hold: true },
    { id: 'clerk2', type: 'gunman', post: 'store/below' },
    { id: 'sawyer1', type: 'gunman', post: 'mill/saw' },
    { id: 'sawyer2', type: 'shotgunner', post: 'mill/deck 3', leash: 8 },
    { id: 'lodger1', type: 'gunman', post: 'boarding/below', leash: 8 },
    { id: 'lodger2', type: 'gunman', post: 'boarding/balcony 1' },
    { id: 'assayer', type: 'shotgunner', post: 'assay/below', leash: 8 },
    { id: 'street3', type: 'gunman', at: [1.6, 6.8], y: G, face: 180, patrol: [[-2.4, -6, G]] },
    { id: 'drinker1', type: 'gunman', post: 'saloon/below' },
    { id: 'drinker2', type: 'gunman', at: [10.4, -4.4], y: G + 0.2, face: 90, leash: 7 },
    { id: 'drinker3', type: 'gunman', post: 'saloon/balcony 2' },
    { id: 'office1', type: 'gunman', post: 'office/below' },
    { id: 'office2', type: 'shotgunner', post: 'office/hall', leash: 8 },
    { id: 'clerk', type: 'gunman', name: 'Horace Dill', bounty: 120, post: 'office/room 1', leash: 5, keeps: true, carries: 'key-iron' },
    { id: 'yard1', type: 'gunman', at: [-3, -24.6], y: G, face: 180, patrol: [[-10, -31, G]] },
    { id: 'yard2', type: 'shotgunner', at: [6.4, -34], y: G, face: 180 },
    { id: 'yard3', type: 'rifleman', at: [-16.4, -41], y: G, face: 200 },
    { id: 'yard4', type: 'gunman', at: [-27, -41.8], y: G, face: 90 },
    // The top of the dam.
    { id: 'crest1', type: 'gunman', at: [-19, -56], y: CREST, face: 90 },
    { id: 'crest2', type: 'rifleman', at: [-11.4, -55.8], y: CREST, face: 90 },
    { id: 'crest3', type: 'gunman', at: [-1.6, -54.4], y: CREST, face: 90, patrol: [[6.8, -54.4, CREST]] },
    { id: 'crest4', type: 'shotgunner', at: [11.4, -56], y: CREST, face: 90 },
    { id: 'crest5', type: 'rifleman', at: [17.8, -54.4], y: CREST, face: 90 },
    { id: 'match', type: 'gunman', name: 'Silas Crow', bounty: 160, post: 'gates/wheel', leash: 5, keeps: true },
    // The drowned one: on the balconies and the roofs along the way of the scow.
    { ...come, id: 'wet1', type: 'gunman', post: 'saloon/balcony 1' },
    { ...come, id: 'wet2', type: 'rifleman', post: 'saloon/roof' },
    { ...come, id: 'wet3', type: 'gunman', post: 'office/balcony 1' },
    { ...come, id: 'wet4', type: 'gunman', post: 'office/roof 2' },
    { ...come, id: 'wet5', type: 'gunman', post: 'assay/balcony 2' },
    { ...come, id: 'wet6', type: 'rifleman', post: 'boarding/roof' },
    { ...come, id: 'wet7', type: 'gunman', post: 'store/balcony 1' },
    { ...come, id: 'inn1', type: 'gunman', post: 'hotel/balcony 4' },
    { ...come, id: 'inn2', type: 'shotgunner', post: 'hotel/hall' },
    { ...come, id: 'inn3', type: 'gunman', post: 'hotel/room 4' },
    { ...come, id: 'inn4', type: 'gunman', post: 'hotel/roof 3' },
    { ...come, id: 'inn5', type: 'rifleman', post: 'store/roof 2', hold: true },
    { ...come, id: 'shop1', type: 'shotgunner', post: 'store/hall' },
    { ...come, id: 'saw1', type: 'gunman', post: 'mill/deck' },
    { ...come, id: 'saw3', type: 'gunman', post: 'mill/gallery' },
    { ...come, id: 'forge1', type: 'rifleman', post: 'smithy/roof 3' },
    {
      id: 'tarr', type: 'boss', name: 'Enoch Tarr', bounty: 1500, at: [-19.8, 63.4], y: ROOF, face: 270, comes: 'then',
      fight: {
        kind: 'diver',
        posts: [
          { at: [-15, 63.4], y: ROOF, face: 0, edge: [-15, 60.0] },
          { at: [-14, 72.7], y: ROOF, face: 180, edge: [-14, 76.0] },
          { at: [-22.6, 68], y: ROOF, face: 90, edge: [-26.4, 68] },
          { at: [9.4, 65.0], y: ROOF, face: 90, edge: [9.4, 68.4] },
          { at: [13.2, 54.9], y: ROOF, face: 90, edge: [13.2, 51.6] },
          { at: [12, 74.8], y: ROOF, face: 60, edge: [12, 71.6] },
          { at: [-4.7, 69.4], y: UP, face: 90, edge: [-1.6, 69.4] },
          { at: [6.8, 63.6], y: UP, face: 90, edge: [3.6, 63.6] },
        ],
      },
    },
  ],
  pickups: [
    { kind: 'weapon-harpoon', at: [35.2, -41.4], y: UP + 0.85 },
    { kind: 'ammo-harpoon', at: [36.2, -41.4], y: UP + 0.85 },
    { kind: 'ammo-revolver', at: [30.6, -40], y: UP }, { kind: 'tonic', at: [28.4, -47.2], y: UP }, { kind: 'ammo-shotgun', at: [34.4, -46.8], y: UP },
    // Dry.
    { kind: 'ammo-revolver', at: [-3.6, 75], y: G }, { kind: 'tonic', at: [4.9, 24.9], y: G }, { kind: 'canteen', at: [-2.0, 5.8], y: G }, { kind: 'ammo-revolver', in: 'church', at: [3.4, -7.4] }, { kind: 'tonic', in: 'church', at: [-3.4, -7.4] },
    { kind: 'weapon-anchor', in: 'smithy', at: [-3.6, 3.4] }, { kind: 'ammo-revolver', in: 'hotel', at: [-4.6, -4.8] }, { kind: 'tonic', in: 'hotel', at: [6.4, -4.4] },
    { kind: 'ammo-rifle', in: 'store', at: [-2.8, -2.4] }, { kind: 'ammo-shotgun', in: 'store', at: [3.6, 4.4] }, { kind: 'tonic', in: 'boarding', at: [-3.4, -1.4] },
    { kind: 'ammo-revolver', in: 'assay', at: [-3.6, -0.6] }, { kind: 'canteen', in: 'saloon', at: [-5.4, 5.0] }, { kind: 'ammo-revolver', in: 'saloon', at: [5.0, -1.6] },
    { kind: 'ammo-rifle', in: 'office', at: [4.8, 4.8] }, { kind: 'tonic', in: 'office', at: [-1.4, 3.6], y: F1 }, { kind: 'ammo-revolver', in: 'office', at: [4.4, 3.4], y: F1 },
    { kind: 'ammo-shotgun', at: [-26.4, -38.6], y: G }, { kind: 'tonic', at: [-35.4, -47.4], y: G }, { kind: 'ammo-dynamite', at: [13.4, -36.6], y: G }, { kind: 'ammo-revolver', at: [26, 37], y: G + 0.2 },
    // On the dam.
    { kind: 'ammo-rifle', at: [-27, -53.6], y: CREST }, { kind: 'tonic', at: [-15.6, -53.6], y: CREST }, { kind: 'ammo-revolver', at: [4.4, -53.4], y: CREST }, { kind: 'ammo-longrifle', at: [14.6, -57], y: CREST }, { kind: 'tonic', in: 'gates', at: [-3.2, 1.8], y: 0.12 },
    // Over the water.
    { kind: 'ammo-revolver', in: 'hotel', at: [-7.6, 2.0], y: F1 }, { kind: 'tonic', in: 'hotel', at: [-3.4, 1.2], y: F1 }, { kind: 'tonic', in: 'hotel', at: [-6.4, -4.4], y: RF }, { kind: 'tonic', in: 'hotel', at: [2.4, 5.2], y: F1 }, { kind: 'ammo-shotgun', in: 'hotel', at: [7.8, 0.4], y: F1 }, { kind: 'ammo-harpoon', in: 'hotel', at: [-1.6, 2.4], y: RF }, { kind: 'ammo-rifle', in: 'hotel', at: [4.4, 1.2], y: RF },
    { kind: 'ammo-revolver', in: 'boarding', at: [3.6, 1.4], y: F1 }, { kind: 'ammo-shotgun', in: 'boarding', at: [3.4, 3.6], y: RF }, { kind: 'ammo-revolver', in: 'assay', at: [3.0, 2.4], y: F1 }, { kind: 'tonic', in: 'saloon', at: [0.6, 3.8], y: F1 },
    { kind: 'tonic', in: 'store', at: [3.2, 3.4], y: F1 }, { kind: 'ammo-revolver', in: 'store', at: [-1.0, 2.4], y: F1 }, { kind: 'ammo-harpoon', in: 'store', at: [4.4, 4.2], y: RF },
    { kind: 'ammo-revolver', in: 'mill', at: [4.6, -7.4], y: F1 }, { kind: 'tonic', in: 'mill', at: [-4.8, 7.8], y: F1 }, { kind: 'ammo-harpoon', in: 'mill', at: [4.8, 7.8], y: RF }, { kind: 'ammo-rifle', in: 'mill', at: [4.8, -1.6], y: RF },
    { kind: 'tonic', in: 'smithy', at: [4.6, -2.6], y: RF }, { kind: 'ammo-harpoon', in: 'smithy', at: [-4.6, 3.6], y: RF }, { kind: 'ammo-revolver', in: 'smithy', at: [2.4, -2.6], y: RF }, { kind: 'ammo-shotgun', in: 'smithy', at: [-4.8, 4.4], y: F1 },
    { kind: 'tonic', in: 'church', at: [-5.2, -5.4], y: RF }, { kind: 'ammo-harpoon', in: 'church', at: [-5.2, 3.0], y: RF }, { kind: 'ammo-revolver', in: 'church', at: [5.2, -7.8], y: RF }, { kind: 'ammo-harpoon', in: 'church', at: [0, -8.3], y: RF },
  ],
  stars: [
    { at: [31.0, -66.0], y: CREST, hint: 'On the dam. A little house stands out in the lake over there, at the end of a foot bridge behind the gate house. The stair by the landing still goes up.' },
    { in: 'boarding', at: [-4.7, 2.2], y: F1, box: 'trunk', hint: 'In the boarding house, the brown one north of the hotel. In a trunk upstairs, in the room to the left. Come in by the balcony.' },
    { at: [-8.4, 63.9], y: ROOF + 4.9, hangs: true, hint: 'On the church, where the bridge comes in. They hoisted the bell on a beam up there. Look up, and shoot it down.' },
  ],
  secrets: [],
  scatter: {},
};
