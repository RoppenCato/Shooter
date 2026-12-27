// Level 6: the paper circus, by night. Robin, 2026-12-27: "Oh do the circus. I want it to have lots of those
// "papercut figures" style if you know what i mean. With moving parts and layers."
//
// Everything below is Wade, GD's ("mine") until Robin says otherwise. He comes to a fence of card and a lion's
// head as high as a house, and walks in between its paws. Behind it: the midway with its stalls, a shooting gallery
// (shoot down every target and its clockwork opens the prize door), a paper theatre with a sea, a carousel, a
// menagerie, a big wheel, a house of shades where men throw their shadows on lit screens, and the big top, where
// the ringmaster stands on his stage among his own likenesses. Card hides a man and stops no ball.
//
// The way a level is written is at the top of bitter-wells.js; the places' plans are in src/data/circus.js, the
// figures in src/data/paper.js, the tents in src/data/tents.js. x runs east, z south, y up. The ground lies at 0.

import { TOP } from '../circus.js';

const BIG = [0, -33]; // the big top
const RIDE = [0, 3]; // the carousel
const FENCE = 1.5; // the fence's size: a panel is 6 m long and 4 m high
const PANEL = 4 * FENCE;

// ---- The figures that stand about the grounds.
const F = (kind, x, z, face = 180, more = {}) => ({ kind, at: [x, z], y: 0, face, ...more });
const fence = [];
const panel = (x, z, face, solid = true) => fence.push(F('fence', x, z, face, { size: FENCE, phase: 0, ...(solid ? {} : { solid: false }) }));
for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
  panel(s * (8.5 + i * PANEL), 42, 180);
  panel(s * (8.5 + i * PANEL), 41.9, 0, false); // and its other side, for the one who looks back
}
for (let i = 0; i < 17; i++) {
  panel(-53.4, 39 - i * PANEL, 270);
  panel(53.4, 39 - i * PANEL, 90);
}
for (let i = 0; i < 18; i++) panel(-51 + i * PANEL, -60, 180);

const TREES = ['tree-red', 'tree-gold', 'tree-night'];
const trees = [
  // Before the gate, and over the fence.
  [-13, 46.5, 1.25], [14.5, 47, 1.35], [-24, 49, 1.6], [26, 48.6, 1.5], [-37, 46.4, 1.4], [39, 46.6, 1.6],
  // Within.
  [-15.5, 38, 1.0], [15.5, 39.4, 1.1], [-34, 36, 1.4], [37, 35, 1.5], [-49, 22, 1.5], [49, 20, 1.4], [-48, 8, 1.3], [49.5, 3, 1.5],
  [22, -13, 1.1], [-22.5, -17, 1.2], [-49, -44, 1.5], [48.5, -26, 1.5], [22, -52, 1.3], [-20, -54, 1.4], [48, -52, 1.6],
].map(([x, z, size], i) => F(TREES[i % 3], x, z, z < -40 ? 180 : x < -30 ? 270 : x > 30 ? 90 : 180, { size, phase: i * 1.3 }));

// ---- The midway's masts, the flags between them, and the lanterns on the same ropes.
const MASTS = [36.5, 28, 19.5];
const masts = MASTS.flatMap((z) => [-7, 7].map((x) => ({ at: [x, z], y: 0, size: [0.18, 6.2, 0.18], mat: 'wood' })));
const flags = MASTS.flatMap((z, i) => [
  F('bunting-long', 0, z, 180, { y: 6.1, phase: i }),
  ...[-4.6, -1.6, 1.6, 4.6].map((x, k) => F('lantern', x, z, 180, { y: 5.9 - 1.3 * (1 - (x / 7) ** 2), size: 1.05, phase: i + k })),
]);

const figures = [
  F('gate', 0, 42),
  ...fence,
  ...trees,
  ...flags,
  // The way in: hands that point, a strong man and a juggler who call the people in.
  F('ringmaster', -7.6, 45.4, 180, { size: 1.5 }),
  F('finger', 4.6, 38.4, 180, { solid: false, flip: true }),
  F('strongman', -5.8, 31.0, 270, { size: 1.25 }),
  F('juggler', 6.0, 27.4, 90, { size: 1.25 }),
  F('dancer', -6.0, 16.6, 270, { size: 1.3 }),
  F('finger', 5.2, 13.4, 180, { solid: false }),
  F('cactus', -12.4, 40.4, 180, { size: 1.2 }),
  F('cactus', 12.6, 29.8, 90, { size: 1.1 }),
  // The balloon over the midway, birds over the carousel, a moon that looks down on the big top's door.
  F('balloon', 15, 8, 180, { y: 17, size: 1.5 }),
  F('balloon', -17, -4, 180, { y: 21, size: 1.2, phase: 4 }),
  F('bird', -7, 12, 180, { y: 9 }),
  F('bird', -4.6, 10.6, 180, { y: 10, size: 0.8, phase: 1 }),
  F('bird', 7.4, 9, 180, { y: 8.6, size: 0.9, phase: 2, flip: true }),
  // The menagerie.
  F('elephant', -34.5, 3.4, 270, { size: 1.15 }),
  F('giraffe', -43.6, 6.6, 270, { size: 1.15 }),
  F('giraffe', -46.6, 1.6, 270, { size: 1.0, phase: 2 }),
  F('peacock', -27.6, -9.4, 180, { size: 0.9 }),
  F('finger', -22.4, 6.6, 90, { solid: false }),
  // Before the house of shades.
  F('fiddler', 33.8, 3.6, 180, { size: 1.25 }),
  F('drummer', 36.8, 3.6, 180, { size: 1.25 }),
  F('finger', 24.6, 4.6, 90, { solid: false, flip: true }),
  // The big top's front: its sign over the door, the players beside it.
  F('moon', 0, -17.4, 180, { y: 7.4, size: 1.5 }),
  F('star', -3.6, -17.4, 180, { y: 6.8, size: 1.3 }),
  F('star', 3.6, -17.4, 180, { y: 6.8, size: 1.3, phase: 3 }),
  F('ringmaster', -4.4, -16.6, 180, { size: 1.6, phase: 1 }),
  F('lion', 4.9, -16.4, 180, { size: 1.15 }),
  // The back lot: what is not in use, and what leans on the back of the house of shades.
  F('giraffe', 28.6, -17.3, 0, { size: 0.8, solid: false }),
  F('strongman', 40.6, -17.2, 0, { size: 1.3, solid: false, phase: 2 }),
  F('sun', 45.0, -17.1, 0, { y: 2.2, size: 0.7, solid: false }),
  F('gears', -12, -52, 180, { size: 1.6 }),
  F('ship', 14.5, -51, 180, { size: 1.0 }),
  F('elephant', 33.5, -53.5, 180, { size: 0.95, phase: 2 }),
];

const cards = [
  // Men of card in the grounds: they snap up, and do no harm.
  { kind: 'card-gunman', at: [-3.6, 24.4], y: 0, face: 180, pop: { near: 10 } },
  { kind: 'card-rifleman', at: [10.4, 13.6], y: 0, face: 180, pop: { near: 9 } },
  { kind: 'card-gunman', at: [-29.6, -3.4], y: 0, face: 270, pop: { near: 9 } },
  { kind: 'card-gunman', at: [-14, -51.4], y: 0, face: 180, pop: { near: 9 } },
  { kind: 'card-quill', at: [3.2, -26.6], y: 0.03, face: 180, pop: { near: 9.5 } },
];

export default {
  id: 'paper-circus',
  name: 'The Paper Circus',
  brief: "Ambrose Quill's circus came in the night and set itself up outside the town: a circus of card and lamplight, with a gang in it. Go in through the lion's mouth. Half of what you see is paper. Paper hides a man, but it stops no bullet, and neither does canvas. The ringmaster is in the big top.",
  sky: 'night',
  seed: 1889,
  par: 600,
  bounds: [-58, -63, 58, 58],
  spawn: { at: [0, 54.5], yaw: 0 },
  goal: { type: 'boss', enemy: 'quill' },
  loadout: ['rifle', 'shotgun', 'sawnoff', 'longrifle'], // what he found before comes along
  sounds: ['wave-7-circus'], // this level's own set of sound: fetched when it starts, not with the first load
  // Where its machines are heard from: the carousel, the big wheel's axle, the clockworks; and the big tent's floor.
  ear: {
    carousel: [RIDE[0], 2, RIDE[1]],
    bigwheel: [-41, 6, -26],
    clocks: [[-26.6, 1.2, 24], [27.5, 1.6, 23], [-12, 1.6, -52], [-35.4, 0.8, -26]],
    tent: [-17.5, -46.5, 17.5, -19.5],
  },
  roads: [
    { from: [0, 58], to: [0, 9], width: 8 },
    { from: [-22, 3], to: [24, 3], width: 6 },
    { from: [0, -3], to: [0, -19], width: 7 },
    { from: [-44, -4], to: [-20, 3], width: 5 },
    { from: [24, 3], to: [30, 3], width: 5 },
  ],
  scatter: { sage: 60, chamisa: 40, grass: 360 },

  houses: [
    { id: 'booth', plan: 'circus-booth', at: [8.6, 48.6] },
    { id: 'sweets', plan: 'circus-stall-sweets', at: [-10.4, 34], front: 'e' },
    { id: 'bottles', plan: 'circus-stall-bottles', at: [10.4, 34], front: 'w' },
    { id: 'masks', plan: 'circus-stall-masks', at: [-10.4, 12.6], front: 'e' },
    { id: 'gallery', plan: 'circus-gallery', at: [-22, 24], front: 'e' },
    { id: 'theatre', plan: 'circus-theatre', at: [25, 23], front: 'w' },
    { id: 'carousel', plan: 'circus-carousel', at: RIDE },
    { id: 'shades', plan: 'circus-shades', at: [36, -8.6] },
    { id: 'wheel', plan: 'circus-wheel', at: [-41, -26] },
    { id: 'lion', plan: 'circus-cage-lion', at: [-37, -11] },
    { id: 'bear', plan: 'circus-cage-bear', at: [-48, -6], front: 'e' },
    { id: 'peacock', plan: 'circus-cage-peacock', at: [-25.6, -13], front: 'w' },
    { id: 'bigtop', plan: 'circus-bigtop', at: BIG },
    { id: 'red', plan: 'circus-caravan-red', at: [29, -44], front: 's' },
    { id: 'teal', plan: 'circus-caravan-teal', at: [43, -38], front: 'w' },
    { id: 'gold', plan: 'circus-caravan-gold', at: [5, -55.2], front: 's' },
  ],
  boxes: [
    ...masts,
    // Sawdust on the ground of the two small tents.
    ...[[-34, -47, 10.4, 4.4], [-34, -47, 7.2, 7.6], [44, 14, 8.2, 3.8], [44, 14, 5.2, 7.4]].map(([x, z, w, d], i) => ({ at: [x, z], y: 0, size: [w, 0.02 + (i % 2) * 0.01, d], mat: 'adobe', tint: [0.82, 0.62, 0.38] })),
  ],

  paper: {
    figures,
    cards,
    tents: [
      { id: 'big', at: BIG, y: 0, r: [19.6, 15], square: 2.8, eave: 4.8, peak: 14.8, peaks: [[-7.4, -33], [7.4, -33]], bands: 48, colors: ['#a5322a', '#ecdcb6'], trim: '#e3a42f', open: [[0, -18, 1.5], [0, -48, 1.5]] },
      { id: 'ride', at: RIDE, y: 0, r: [6.3, 6.3], square: 2, eave: 4.4, peak: 7.6, peaks: [RIDE], bands: 24, colors: ['#2f7f7c', '#f0e2c0'], trim: '#e3a42f', open: [[...RIDE, 30]] },
      { id: 'dress', at: [-34, -47], y: 0, r: [6, 4.6], square: 2.6, eave: 2.7, peak: 5.6, peaks: [[-34, -47]], bands: 26, colors: ['#1f4a63', '#ecdcb6'], trim: '#bd3527', open: [[-28.2, -47, 1.2]] },
      { id: 'store', at: [44, 14], y: 0, r: [4.6, 4.6], square: 2.4, eave: 2.7, peak: 5.4, peaks: [[44, 14]], bands: 24, colors: ['#7c2430', '#e3a42f'], trim: '#f0e2c0', open: [[39.5, 14, 1.1]] },
    ],
  },
  sets: [{ id: 'gallery', opens: 'gallery-prize', hint: 'The prize door. Shoot down every target to open it.', text: 'Every target is down. The prize door springs open.' }],

  props: [
    // Before the gate.
    { kind: 'wagon', at: [-10.5, 51.5], rot: 90 },
    { kind: 'barrel', at: [-8.6, 50.2] },
    { kind: 'crate', at: [5.4, 50.2] },
    { kind: 'hay', at: [12.4, 51.4] },
    { kind: 'lamppost', at: [-5.6, 47.4] },
    { kind: 'lamppost', at: [5.6, 47.4] },
    // The midway.
    { kind: 'crate', at: [-3.4, 36.2] },
    { kind: 'barrel', at: [-4.2, 35.0] },
    { kind: 'hay', at: [4.4, 31.4] },
    { kind: 'hay', at: [4.6, 30.2] },
    { kind: 'wagon', at: [2.6, 21.6], rot: 90 },
    { kind: 'barrel', at: [4.0, 20.2] },
    { kind: 'crate', at: [-5.2, 21.2] },
    { kind: 'crate', at: [-13.6, 21.4] },
    { kind: 'barrel', at: [-13.4, 27.8] },
    { kind: 'cart', at: [12.4, 18.6] },
    { kind: 'lamppost', at: [-14.6, 17.4] },
    { kind: 'lamppost', at: [-14.6, 30.8] },
    { kind: 'lamppost', at: [14.4, 29.6] },
    // Round the carousel.
    { kind: 'hay', at: [-9.4, 5.8] },
    { kind: 'barrel', at: [-9.0, -1.6] },
    { kind: 'crate', at: [9.2, -1.4] },
    { kind: 'crate', at: [9.4, 7.2] },
    { kind: 'lamppost', at: [-10.6, 2.6] },
    { kind: 'lamppost', at: [10.6, 2.6] },
    { kind: 'trough', at: [-15.6, -2.4], rot: 90 },
    // The menagerie and the wheel.
    { kind: 'hay', at: [-33.4, -7.2] },
    { kind: 'hay', at: [-32.2, -7.4] },
    { kind: 'trough', at: [-41.4, -6.8] },
    { kind: 'barrel', at: [-43.6, -2.4] },
    { kind: 'crate', at: [-30.6, 0.8] },
    { kind: 'wagon', at: [-38.6, -18.6] },
    { kind: 'crate', at: [-33.2, -20.6] },
    { kind: 'barrel', at: [-46.8, -20.8] },
    { kind: 'lamppost', at: [-31.4, -13.6] },
    { kind: 'lamppost', at: [-44.4, -12.4] },
    { kind: 'lamppost', at: [-33.6, -27.4] },
    // Before the house of shades, and the store tent.
    { kind: 'crate', at: [26.4, 6.8] },
    { kind: 'barrel', at: [31.8, 5.8] },
    { kind: 'hay', at: [40.8, 4.8] },
    { kind: 'lamppost', at: [25.4, 1.2] },
    { kind: 'crate', at: [46.2, 12.4] },
    { kind: 'crate', at: [46.3, 13.5] },
    { kind: 'barrel', at: [45.4, 16.4] },
    { kind: 'lantern', at: [44, 14], y: 0 },
    // Before the big top's door.
    { kind: 'barrel', at: [-7.0, -13.4] },
    { kind: 'crate', at: [6.6, -12.4] },
    { kind: 'lamppost', at: [-3.4, -14.6] },
    { kind: 'lamppost', at: [3.4, -14.6] },
    // The back lot.
    { kind: 'wagon', at: [24.4, -34.6], rot: 90 },
    { kind: 'barrel', at: [34.4, -36.4] },
    { kind: 'crate', at: [36.2, -45.4] },
    { kind: 'campfire', at: [35.6, -40.4] },
    { kind: 'hay', at: [21.6, -45.6] },
    { kind: 'lamppost', at: [12.6, -51.8] },
    { kind: 'lamppost', at: [-8.6, -51.4] },
    { kind: 'cart', at: [-25.2, -40.6] },
    { kind: 'crate', at: [-36.6, -49.4] },
    { kind: 'trough', at: [-22.8, -50.4] },
    { kind: 'lantern', at: [-34, -47], y: 0 },
    { kind: 'lamppost', at: [-25.6, -44.6] },
  ],

  enemies: [
    // The gate: one asleep over his tickets, one in the lion's mouth.
    { id: 'tickets', type: 'gunman', post: 'booth/booth', leash: 6 },
    { id: 'mouth', type: 'gunman', at: [1.4, 38.6], face: 180, patrol: [[1.4, 38.6], [-1.6, 33.2]] },
    // The midway.
    { id: 'sweets', type: 'gunman', post: 'sweets/counter', leash: 8 },
    { id: 'bottles', type: 'shotgunner', post: 'bottles/counter', leash: 8 },
    { id: 'midway', type: 'gunman', at: [-1.6, 17.4], face: 180, patrol: [[-1.6, 17.4], [-1.6, 25]] },
    { id: 'gallery', type: 'gunman', post: 'gallery/counter', leash: 7 },
    { id: 'masks', type: 'gunman', post: 'masks/counter', leash: 8 },
    // The paper theatre: one stands in the sea.
    { id: 'waves', type: 'gunman', post: 'theatre/waves', hold: true },
    { id: 'waves-east', type: 'rifleman', post: 'theatre/waves east', hold: true },
    { id: 'behind', type: 'shotgunner', post: 'theatre/behind', leash: 5 },
    // The carousel.
    { id: 'ride-east', type: 'gunman', at: [9.0, 3.2], face: 180, patrol: [[9.0, 3.2], [8.0, -6.6]] },
    { id: 'ride-west', type: 'gunman', at: [-8.6, -4.8], face: 270 },
    // The menagerie and the wheel.
    { id: 'keeper', type: 'gunman', at: [-37, -6.8], face: 270, patrol: [[-37, -6.8], [-30, -5.6]] },
    { id: 'bear', type: 'shotgunner', at: [-44.6, -9.6], face: 270, leash: 9 },
    { id: 'wheel', type: 'rifleman', post: 'wheel/platform', hold: true },
    { id: 'wheel-yard', type: 'gunman', at: [-36, -22.6], face: 180, leash: 9 },
    // The house of shades: their shadows are on the screens.
    { id: 'shades-door', type: 'gunman', at: [28.2, 4.0], face: 90, leash: 9 },
    { id: 'first', type: 'gunman', post: 'shades/first', leash: 5 },
    { id: 'second', type: 'gunman', post: 'shades/second', leash: 5 },
    { id: 'second-west', type: 'shotgunner', post: 'shades/second west', leash: 5 },
    { id: 'third', type: 'gunman', post: 'shades/third', leash: 5 },
    { id: 'third-east', type: 'gunman', post: 'shades/third east', leash: 5 },
    // The big top.
    { id: 'top-door', type: 'gunman', at: [1.8, -13.4], face: 180, leash: 9 },
    { id: 'ring', type: 'gunman', post: 'bigtop/ring', leash: 7 },
    { id: 'ring-west', type: 'shotgunner', post: 'bigtop/ring west', leash: 7 },
    { id: 'benches-west', type: 'gunman', post: 'bigtop/west benches', leash: 7 },
    { id: 'benches-east', type: 'rifleman', post: 'bigtop/east benches', leash: 7 },
    { id: 'perch', type: 'rifleman', post: 'bigtop/west perch', hold: true },
    { id: 'under', type: 'shotgunner', post: 'bigtop/under', leash: 6 },
    { id: 'stage-west', type: 'gunman', post: 'bigtop/stage west', leash: 5 },
    { id: 'quill', type: 'boss', post: 'bigtop/stage', leash: 6, name: 'Ambrose Quill', bounty: 1000 },
    // The back lot.
    { id: 'caravans', type: 'gunman', at: [32.4, -39.6], face: 270, patrol: [[32.4, -39.6], [38.6, -41.6]] },
    { id: 'dressing', type: 'shotgunner', at: [-35.4, -46], face: 270, leash: 7 },
    { id: 'back-door', type: 'gunman', at: [-3.4, -51.4], face: 90, patrol: [[-3.4, -51.4], [9.6, -51.0]] },
  ],

  pickups: [
    // The gate and the midway.
    { kind: 'ammo-revolver', at: [-8.6, 48.4] },
    { kind: 'canteen', in: 'booth', at: [-0.7, 0.4], y: 0.12 },
    { kind: 'ammo-shotgun', in: 'sweets', at: [-1.5, -0.6], y: 0.1 },
    { kind: 'tonic', in: 'bottles', at: [-1.5, -0.6], y: 0.1 },
    { kind: 'ammo-revolver', in: 'masks', at: [-1.4, -0.4], y: 0.1 },
    // At the gallery's counter: a box for the one who plays.
    { kind: 'ammo-revolver', in: 'gallery', at: [-3.4, 2.7], y: 0 },
    { kind: 'ammo-rifle', in: 'gallery', at: [-1.2, 2.7], y: 0 },
    { kind: 'tonic', in: 'gallery', at: [-1.4, -3.6], y: 0.12 },
    { kind: 'ammo-longrifle', in: 'gallery', at: [-3.4, -3.6], y: 0.12 },
    { kind: 'ammo-shotgun', in: 'gallery', at: [0.4, -3.6], y: 0.12 },
    // The theatre.
    { kind: 'tonic', in: 'theatre', at: [4.6, -1.9], y: 0.9 },
    { kind: 'ammo-rifle', in: 'theatre', at: [3.0, -3.6], y: 0.9 },
    // The carousel, the menagerie, the wheel.
    { kind: 'ammo-revolver', at: [10.4, 8.4] },
    { kind: 'canteen', at: [-15.4, 0.6] },
    { kind: 'ammo-shotgun', at: [-46.6, -11.6] },
    { kind: 'tonic', at: [-31.0, -9.4] },
    { kind: 'ammo-rifle', in: 'wheel', at: [-3.4, 0.4], y: 0.35 },
    { kind: 'tonic', at: [-46.4, -28.6] },
    // The house of shades and the store tent.
    { kind: 'ammo-revolver', in: 'shades', at: [8.0, 6.6], y: 0.1 },
    { kind: 'tonic', in: 'shades', at: [-8.0, 1.4], y: 0.1 },
    { kind: 'ammo-shotgun', in: 'shades', at: [8.0, -6.6], y: 0.1 },
    { kind: 'ammo-rifle', at: [44.6, 11.6] },
    { kind: 'tonic', at: [42.6, 16.6] },
    // Before the big top, and in it.
    { kind: 'ammo-revolver', at: [7.6, -13.4] },
    { kind: 'tonic', at: [-8.2, -14.2] },
    { kind: 'ammo-rifle', in: 'bigtop', at: [5.4, 8.6], y: 0.03 },
    { kind: 'ammo-shotgun', in: 'bigtop', at: [-14.9, 3.4], y: 0.03 },
    { kind: 'tonic', in: 'bigtop', at: [14.9, -4.6], y: 0.03 },
    { kind: 'ammo-revolver', in: 'bigtop', at: [-8.4, -5.8], y: 0.03 },
    { kind: 'tonic', in: 'bigtop', at: [8.4, -9.4], y: 0.03 },
    { kind: 'ammo-longrifle', in: 'bigtop', at: [8.2, -0.5], y: TOP.perch },
    { kind: 'tonic', in: 'bigtop', at: [7.4, 0.5], y: TOP.perch },
    // The back lot.
    { kind: 'ammo-rifle', in: 'red', at: [1.8, 0.7], y: 0.8 },
    { kind: 'tonic', in: 'teal', at: [1.8, 0.7], y: 0.8 },
    { kind: 'ammo-longrifle', in: 'gold', at: [1.8, 0.7], y: 0.8 },
    { kind: 'ammo-shotgun', in: 'gold', at: [-0.3, 0.2], y: 0.8 },
    { kind: 'ammo-revolver', at: [-37.4, -45.4] },
  ],

  // Three gold stars (Robin, 2026-12-27), far from one another and from the wanted man. The places are Wade, GD's.
  stars: [
    { in: 'theatre', at: [3.6, -3.6], y: 0.9, where: 'behind the paper sky of the theatre' },
    { in: 'wheel', at: [3.2, 0.4], y: 0.35, where: 'under the big wheel' },
    { post: 'teal/room', where: 'in the blue-green caravan' },
  ],

  secrets: [
    { id: 'prizes', at: [-25.7, 24], size: [1.9, 11.4], y: 0.12, name: "The gallery's prizes" },
    { id: 'sky', at: [28.6, 23], size: [1.2, 11.4], y: 0.9, name: 'The other side of the paper sky' },
    { id: 'perch', at: [7.7, -33], size: [1.8, 2.0], y: TOP.perch, name: "The rope walker's perch" },
    { id: 'gold', at: [5, -55.2], size: [5.2, 2.4], y: 0.8, name: "The ringmaster's caravan" },
  ],
};
