// Level 6: the paper circus, by night. Robin, 2026-12-27: "Oh do the circus. I want it to have lots of those
// "papercut figures" style if you know what i mean. With moving parts and layers."
//
// Everything below is Wade, GD's ("mine") until Robin says otherwise. He comes to a fence of card and a jester's
// face as high as a house, and walks in through its mouth. Behind it: the midway with its stalls, a shooting gallery
// (shoot down every target and its clockwork opens the prize door), a paper theatre with a sea, a carousel, a
// menagerie, a big wheel, a crooked house and a house of mirrors, a small street of our own houses in ink, and the big
// top, where the ringmaster stands on his stage among his own likenesses. Card hides a man and stops no ball.
// All of it is drawn by Virgil, AD (assets/models/circus), who also moved the houses and their men to where they stand.
//
// The way a level is written is at the top of bitter-wells.js; the places' plans are in src/data/circus.js, the
// figures in src/data/paper.js, the tents in src/data/tents.js. x runs east, z south, y up. The ground lies at 0.
//
// Robin, 2026-12-28: "The circus level needs to be bigger and also have those massive tents with audience seats etc and
// swings comjng down feom the roof, flaming rings etc. Right now it looks more like the backstage of a circus." So the fence
// behind the old big top has a gate in it now, and beyond the gate a street of lamps runs up to the Grand Tent
// (src/data/bigshow.js, src/view/bigshow.js): three rings, a full house of paper people, and Quill behind the curtain.
// The way through it: the stage manager in the small tent has the key to the show gate; in the Grand Tent the rope that
// begins the show hangs beside the curtain (until 2026-12-30 it hung on the band's balcony, at the other end, and Robin "couldnt
// figure out how to open the curtains"); the curtain goes up; and when it goes badly for Quill he runs all the way back to the
// crooked house on the plaza, which is shut until then.

import { TOP } from '../circus.js';
import { BIG as G } from '../bigshow.js';

const BIG = [0, -33]; // the small big top, where the evening begins
const GRAND = [0, -124]; // the Grand Tent
const NORTH = -178; // the fence behind it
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
for (let i = 0; i < 37; i++) {
  panel(-53.4, 39 - i * PANEL, 270);
  panel(53.4, 39 - i * PANEL, 90);
}
for (let i = 0; i < 18; i++) panel(-51 + i * PANEL, NORTH, 180);
// The fence between the fair and the Grand Tent, with the show gate in the middle of it.
for (let i = 0; i < 8; i++) for (const s of [-1, 1]) panel(s * (6.4 + i * PANEL), -60, 180);
// The last 1.9 m to the side fences: a panel behind the others. (Until 2026-12-28 one walked round the locked gate there; a bot found it.)
for (const s of [-1, 1]) panel(s * 50.3, -60.25, 180);

const TREES = ['tree-red', 'tree-gold', 'tree-night'];
const trees = [
  // Before the gate, and over the fence.
  [-13, 46.5, 1.25], [14.5, 47, 1.35], [-24, 49, 1.6], [26, 48.6, 1.5], [-37, 46.4, 1.4], [39, 46.6, 1.6],
  // Within.
  [-15.5, 38, 1.0], [15.5, 39.4, 1.1], [-27.6, 37.6, 1.4], [31.4, 38.2, 1.5], [-36.6, 33.4, 1.3], [49, 20, 1.4], [-48, 8, 1.3], [49.5, 3, 1.5],
  [-13, -64, 1.3], [16, -63.6, 1.2], [-49, -66, 1.6], [49.5, -73, 1.5], [-49.6, -98, 1.6], [50, -104, 1.7], [-50, -146, 1.5], [49.6, -140, 1.6],
  [-41, -164, 1.4], [38, -172, 1.6], [-14, -174, 1.5], [22, -13, 1.1], [-22.5, -17, 1.2], [-49, -44, 1.5], [48.5, -26, 1.5], [22, -52, 1.3], [-20, -54, 1.4], [48, -52, 1.6],
].map(([x, z, size], i) => F(TREES[i % 3], x, z, z < -40 ? 180 : x < -30 ? 270 : x > 30 ? 90 : 180, { size, phase: i * 1.3 }));

// ---- The midway's masts, the flags between them, and the lanterns on the same ropes.
const MASTS = [36.5, 28, 19.5];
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
  // Before the crooked house.
  F('fiddler', 22.4, 1.6, 180, { size: 1.25 }),
  F('drummer', 26.4, 3.0, 180, { size: 1.25 }),
  F('finger', 24.6, 4.6, 90, { solid: false, flip: true }),
  // The big top's front: its sign over the door, the players beside it.
  F('moon', 0, -17.4, 180, { y: 7.4, size: 1.5 }),
  F('star', -3.6, -17.4, 180, { y: 6.8, size: 1.3 }),
  F('star', 3.6, -17.4, 180, { y: 6.8, size: 1.3, phase: 3 }),
  F('ringmaster', -4.4, -16.6, 180, { size: 1.6, phase: 1 }),
  F('lion', 4.9, -16.4, 180, { size: 1.15 }),
  // The back lot: what is not in use, and what leans on the back of the crooked house.
  F('gears', -12, -52, 180, { size: 1.6 }),
  F('ship', 14.5, -51, 180, { size: 1.0 }),
  F('elephant', 33.5, -53.5, 180, { size: 0.95, phase: 2 }),
  // The street of lamps before the Grand Tent: flags over it, the players along it, their names on every post.
  ...[-66, -74.5, -83].flatMap((z, i) => [
    F('bunting-long', 0, z, 180, { y: 6.1, phase: i }),
    ...[-4.6, -1.6, 1.6, 4.6].map((x, k) => F('lantern', x, z, 180, { y: 5.9 - 1.3 * (1 - (x / 7) ** 2), size: 1.05, phase: i + k })),
  ]),
  F('ringmaster', -6.4, -62.6, 180, { size: 1.5 }),
  F('finger', 5.0, -63.4, 180, { solid: false, flip: true }),
  F('strongman', -6.6, -79.4, 270, { size: 1.3 }),
  F('dancer', 6.6, -70.6, 90, { size: 1.35 }),
  F('juggler', 6.8, -86.6, 90, { size: 1.3 }),
  F('elephant', -9.4, -89.6, 180, { size: 1.35 }),
  F('elephant', 9.6, -89.8, 180, { size: 1.35, phase: 2, flip: true }),
  F('lion', -4.9, -90.2, 180, { size: 1.0 }),
  F('giraffe', -29.0, -85.0, 180, { size: 1.15 }),
  F('giraffe', -33.4, -84.0, 180, { size: 1.0, phase: 2 }),
  F('peacock', 21.8, -66.0, 180, { size: 0.95 }),
  F('balloon', -36, -76, 180, { y: 15, size: 1.6 }),
  F('balloon', 37, -96, 180, { y: 24, size: 1.3, phase: 3 }),
  F('bird', -5, -84, 180, { y: 11 }),
  F('bird', 6.4, -86, 180, { y: 12.4, size: 0.9, phase: 2, flip: true }),
  // Behind it: what the evening is made of.
  F('gears', 26.5, -160.4, 180, { size: 1.6 }),
  F('ship', -29.5, -162, 180, { size: 1.0 }),
  F('cactus', 9.4, -171.6, 180, { size: 1.2 }),
  F('drummer', -8.6, -164.8, 180, { size: 1.15 }),
];

const cards = [
  // Men of card in the grounds: they snap up, and do no harm.
  { kind: 'card-gunman', at: [-3.6, 24.4], y: 0, face: 180, pop: { near: 10 } },
  { kind: 'card-rifleman', at: [10.4, 13.6], y: 0, face: 180, pop: { near: 9 } },
  { kind: 'card-gunman', at: [-29.6, -3.4], y: 0, face: 270, pop: { near: 9 } },
  { kind: 'card-gunman', at: [-14, -51.4], y: 0, face: 180, pop: { near: 9 } },
  { kind: 'card-quill', at: [3.2, -26.6], y: 0.03, face: 180, pop: { near: 9.5 } },
  { kind: 'card-gunman', at: [-3.8, -73.2], y: 0, face: 180, pop: { near: 9 } },
  { kind: 'card-rifleman', at: [4.2, -84.4], y: 0, face: 180, pop: { near: 9 } },
  { kind: 'card-gunman', at: [47.6, -118], y: 0, face: 180, pop: { near: 9 } },
  { kind: 'card-gunman', at: [-48, -132], y: 0, face: 180, pop: { near: 9 } },
];

export default {
  id: 'paper-circus',
  name: 'The Paper Circus',
  brief: "It came in the night, and nobody heard a wagon. Go in through the jester's mouth. Half of what you see in there is paper. Paper hides a man, but it stops no bullet. The great tent stands behind the small one, and Quill is waiting for his audience.",
  sky: 'circus',
  circus: true, // Virgil, AD draws all of it (assets/models/circus)
  seed: 1889,
  par: 1080,
  bounds: [-58, -181, 58, 58],
  spawn: { at: [0, 54.5], yaw: 0 },
  front: { at: [0, 57.5], y: 1.7, yaw: 6, pitch: 17, zoom: 0.9 }, // the jester's mouth
  song: 'song_paper_circus',
  goal: { type: 'boss', enemy: 'quill', said: "A clown. When it goes badly he runs for the crooked house and laughs. Follow the laugh." },
  sounds: ['wave-7-circus', 'circus-organ', 'wave-9-bosses/boss_laugh', 'wave-12-show', 'wave-14-acts', 'wave-13-wells/gate_open', 'wave-13-wells/gate_close'], // this level's own set of sound: fetched when it starts, not with the first load
  // Where its machines are heard from: the carousel, the big wheel's axle, the clockworks; and the big tent's floor.
  ear: {
    carousel: [RIDE[0], 2, RIDE[1]],
    bigwheel: [-41, 6, -26],
    clocks: [[-26.6, 1.2, 24], [27.5, 1.6, 23], [-12, 1.6, -52], [-35.4, 0.8, -26]],
    tent: [-17.5, -46.5, 17.5, -19.5],
    grand: [-41, -152, 41, -96], // the Grand Tent
    indoors: [[24.6, -17.9, 46.6, -1]], // the crooked house: its roof is in the picture only
  },
  roads: [
    { from: [0, 58], to: [0, 9], width: 8 },
    { from: [-22, 3], to: [24, 3], width: 6 },
    { from: [0, -3], to: [0, -19], width: 7 },
    { from: [-44, -4], to: [-20, 3], width: 5 },
    { from: [24, 3], to: [30, 3], width: 5 },
    { from: [0, -48], to: [0, -92], width: 8 },
  ],
  scatter: { sage: 0, chamisa: 0, grass: 0 },

  houses: [
    { id: 'booth', plan: 'circus-booth', at: [8.6, 48.6] },
    { id: 'sweets', plan: 'circus-stall-sweets', at: [-10.4, 34], front: 'e' },
    { id: 'bottles', plan: 'circus-stall-bottles', at: [10.4, 34], front: 'w' },
    { id: 'masks', plan: 'circus-stall-masks', at: [-10.4, 12.6], front: 'e' },
    { id: 'gallery', plan: 'circus-gallery', at: [-22, 24], front: 'e' },
    { id: 'theatre', plan: 'circus-theatre', at: [25, 23], front: 'w' },
    { id: 'carousel', plan: 'circus-carousel', at: RIDE },
    { id: 'crooked', plan: 'circus-crooked', at: [35.6, -9.4] },
    { id: 'mirrors', plan: 'circus-mirrors', at: [42.4, 27.6] },
    { id: 'rigging', plan: 'circus-rigging', at: [0, 0] },
    { id: 'boarding', plan: 'family', at: [-46.6, 18] },
    { id: 'rosa', plan: 'balcony', at: [-34, 18] },
    { id: 'cantina', plan: 'casa', at: [-45, 34.6], front: 'n' },
    { id: 'wheel', plan: 'circus-wheel', at: [-41, -26] },
    { id: 'lion', plan: 'circus-cage-lion', at: [-37, -11] },
    { id: 'bear', plan: 'circus-cage-bear', at: [-48, -6], front: 'e' },
    { id: 'peacock', plan: 'circus-cage-peacock', at: [-25.6, -13], front: 'w' },
    { id: 'bigtop', plan: 'circus-bigtop', at: BIG },
    { id: 'red', plan: 'circus-caravan-red', at: [29, -44], front: 's' },
    { id: 'teal', plan: 'circus-caravan-teal', at: [43, -38], front: 'w' },
    { id: 'gold', plan: 'circus-caravan-gold', at: [10.6, -55.4], front: 's' },
    // Beyond the show gate.
    { id: 'grand', plan: 'circus-grand', at: GRAND },
    { id: 'tickets-grand', plan: 'circus-booth', at: [9.4, -76.8] },
    { id: 'sweets-grand', plan: 'circus-stall-sweets', at: [-11.4, -70], front: 'e' },
    { id: 'masks-grand', plan: 'circus-stall-masks', at: [12.4, -67.4], front: 'w' },
    { id: 'lion-grand', plan: 'circus-cage-lion', at: [-24, -73.4] },
    { id: 'bear-grand', plan: 'circus-cage-bear', at: [-38, -68.6] },
    { id: 'wine', plan: 'circus-caravan-red', at: [27.4, -73.6], front: 's' },
    { id: 'sea', plan: 'circus-caravan-teal', at: [39.4, -83.4], front: 'w' },
    { id: 'yard-gold', plan: 'circus-caravan-gold', at: [-22, -170.4], front: 's' },
    { id: 'yard-red', plan: 'circus-caravan-red', at: [17.4, -169.4], front: 's' },
    { id: 'yard-peacock', plan: 'circus-cage-peacock', at: [44.4, -160.6], front: 'w' },
  ],
  gates: [
    { id: 'show-gate', at: [0, -60], width: 6.4, height: 4.2, along: 'x', locked: 'gate', bolt: 'n', stays: true, hint: 'The show gate is locked. The stage manager has the key, in the tent behind you.' },
    { id: 'crooked-front', at: [28, -1.1], y: 0.62, width: 2.6, height: 2.7, along: 'x', locked: 'crooked', stays: true, hint: 'Closed tonight. Something is laughing in there.' },
    { id: 'crooked-side', at: [32.3, -1.2], y: 0.0, width: 2.4, height: 2.9, along: 'x', locked: 'crooked', stays: true, hint: 'Closed tonight. Something is laughing in there.' },
    { id: 'crooked-back', at: [33.4, -17.98], y: 1.24, width: 1.42, height: 2.7, along: 'x', locked: 'crooked', stays: true, hint: 'Nailed shut from within.' },
  ],
  pulls: [{ id: 'show-rope', in: 'grand', at: [G.rope[0], G.rope[1]], y: G.rope[2], text: 'Raise the curtain', sound: 'rope', look: 'rope' }],
  show: {
    pull: 'show-rope',
    opens: ['grand-curtain', 'grand-back'],
    behind: [GRAND[0] - 16.2, GRAND[1] - 30.9, GRAND[0] + 16.2, GRAND[1] - 18.6, G.house], // whoever is in here before that has begun it himself
    // For the picture alone: painted boards. { text, at: [x, z], y (their middle), size: [wide, high], turn (0 looks south) }.
    signs: [
      { text: 'TO THE GRAND TENT', at: [0, -59.86], y: 5.22, size: [6.2, 1.2] },
      { text: 'THE GREAT QUILL', at: [0, -90.6], y: 8.76, size: [11.4, 2.0] },
      { text: 'THE PAPER CIRCUS', at: [0, -141.7], y: 8.0, size: [13, 1.1] },
      { text: 'PULL', at: [G.rope[0], GRAND[1] - 18.03], y: 6.42, size: [3.0, 1.1] },
      { text: 'TO RAISE THE CURTAIN', at: [G.rope[0], GRAND[1] - 18.03], y: 5.5, size: [3.0, 0.5] },
    ],
  },
  parts: [
    { said: 'Find the stage manager in the big top. He has the key to the show gate.', done: { key: 'gate' } },
    { said: 'Unlock the show gate, behind the tent.', done: { open: 'show-gate' } },
    { said: 'The Grand Tent, at the end of the street of lamps. Go in.', done: { at: [-42, -153, 42, -93] } },
    { said: 'Quill waits behind the curtain. Pull the rope to the right of it.', done: { pull: 'show-rope' } },
  ],
  paper: {
    figures,
    cards,
    tents: [
      { id: 'big', at: BIG, y: 0, r: [19.6, 15], square: 2.8, eave: 4.8, peak: 14.8, peaks: [[-7.4, -33], [7.4, -33]], bands: 48, colors: ['#a5322a', '#ecdcb6'], trim: '#e3a42f', open: [[0, -18, 1.5], [0, -48, 1.5]] },
      { id: 'grand', at: GRAND, y: 0, r: G.r, square: G.square, eave: G.eave, peak: G.peak, peaks: [[GRAND[0] - G.pole, GRAND[1]], [GRAND[0] + G.pole, GRAND[1]]], bands: G.bands, colors: ['#a5322a', '#ecdcb6'], trim: '#e3a42f', open: [[0, -92, 3.4], [0, -156, 1.6], [44, -124, 2.2], [-44, -124, 2.2]], tiers: [[0.86, 0.02], [0.69, 0.1], [0.4, 0.38], [0, 0.64]] },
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
    // Round the carousel.
    { kind: 'hay', at: [-9.4, 5.8] },
    { kind: 'barrel', at: [-9.0, -1.6] },
    { kind: 'crate', at: [9.2, -1.4] },
    { kind: 'crate', at: [9.4, 7.2] },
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
    // Before the crooked house, and the store tent.
    { kind: 'crate', at: [26.4, 6.8] },
    { kind: 'barrel', at: [31.8, 5.8] },
    { kind: 'hay', at: [40.8, 4.8] },
    { kind: 'crate', at: [46.2, 12.4] },
    { kind: 'crate', at: [46.3, 13.5] },
    { kind: 'barrel', at: [45.4, 16.4] },
    // Before the big top's door.
    { kind: 'barrel', at: [-7.0, -13.4] },
    { kind: 'crate', at: [6.6, -12.4] },
    // The back lot.
    { kind: 'wagon', at: [24.4, -34.6], rot: 90 },
    { kind: 'barrel', at: [34.4, -36.4] },
    { kind: 'crate', at: [36.2, -45.4] },
    { kind: 'campfire', at: [35.6, -40.4] },
    { kind: 'hay', at: [21.6, -45.6] },
    { kind: 'cart', at: [-25.2, -40.6] },
    { kind: 'crate', at: [-36.6, -49.4] },
    { kind: 'trough', at: [-22.8, -50.4] },
    // The street of lamps, and the grounds on both sides of it.
    { kind: 'crate', at: [-3.6, -68.4] },
    { kind: 'barrel', at: [-4.4, -69.6] },
    { kind: 'hay', at: [3.6, -78.6] },
    { kind: 'hay', at: [4.8, -79.0] },
    { kind: 'wagon', at: [-3.0, -80.6], rot: 90 },
    { kind: 'barrel', at: [3.4, -88.0] },
    { kind: 'crate', at: [-16.4, -78.6] },
    { kind: 'hay', at: [-20.4, -80.8] },
    { kind: 'trough', at: [-30.6, -72.4] },
    { kind: 'wagon', at: [-43.4, -84.6] },
    { kind: 'cart', at: [19.4, -80.4] },
    { kind: 'crate', at: [22.4, -84.8] },
    { kind: 'campfire', at: [32.6, -79.4] },
    { kind: 'barrel', at: [35.6, -77.0] },
    { kind: 'hay', at: [30.0, -88.0] },
    // Down the tent's sides, among its ropes.
    { kind: 'crate', at: [48.4, -112.6] },
    { kind: 'barrel', at: [49.6, -121.4] },
    { kind: 'hay', at: [48.2, -133.4] },
    { kind: 'crate', at: [-48.6, -109.4] },
    { kind: 'wagon', at: [-49.8, -122.6], rot: 90 },
    { kind: 'barrel', at: [-47.8, -138.6] },
    // The yard behind it.
    { kind: 'campfire', at: [-3.2, -168.6] },
    { kind: 'crate', at: [-6.4, -170.8] },
    { kind: 'barrel', at: [0.6, -171.4] },
    { kind: 'wagon', at: [5.4, -163.6] },
    { kind: 'hay', at: [-14.4, -161.4] },
    { kind: 'hay', at: [-13.2, -161.0] },
    { kind: 'cart', at: [30.6, -167.4] },
    { kind: 'trough', at: [37.0, -158.6] },
    { kind: 'crate', at: [-36.0, -158.0] },
    { kind: 'barrel', at: [-34.8, -170.6] },
  ],

  enemies: [
    // The gate: one asleep over his tickets, one in the jester's mouth.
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
    // The crooked house and the mirror house.
    { id: 'shades-door', type: 'gunman', at: [24.6, 5.0], face: 90, leash: 9 },
    // (The crooked house is shut until Quill runs there. These three have waited in it all evening.)
    { id: 'first', type: 'gunman', post: 'crooked/hall', leash: 5, keeps: true },
    { id: 'wrong', type: 'gunman', post: 'crooked/wrong', leash: 5, keeps: true },
    { id: 'doors', type: 'gunman', post: 'crooked/doors', leash: 5, keeps: true },
    { id: 'glass', type: 'gunman', post: 'mirrors/hall', leash: 5 },
    { id: 'glass-corner', type: 'shotgunner', post: 'mirrors/corner', leash: 5 },
    // The big top.
    { id: 'top-door', type: 'gunman', at: [1.8, -13.4], face: 180, leash: 9 },
    { id: 'ring', type: 'gunman', post: 'bigtop/ring', leash: 7 },
    { id: 'ring-west', type: 'shotgunner', post: 'bigtop/ring west', leash: 7 },
    { id: 'benches-west', type: 'gunman', post: 'bigtop/west benches', leash: 7 },
    { id: 'benches-east', type: 'rifleman', post: 'bigtop/east benches', leash: 7 },
    { id: 'perch', type: 'rifleman', post: 'bigtop/west perch', hold: true },
    { id: 'under', type: 'shotgunner', post: 'bigtop/under', leash: 6 },
    { id: 'stage-west', type: 'gunman', post: 'bigtop/stage west', leash: 5 },
    { id: 'manager', type: 'shotgunner', post: 'bigtop/stage', leash: 5, name: 'Cornelius Flood', carries: 'key-gate' },
    // The back lot.
    { id: 'caravans', type: 'gunman', at: [32.4, -39.6], face: 270, patrol: [[32.4, -39.6], [38.6, -41.6]] },
    { id: 'dressing', type: 'shotgunner', at: [-35.4, -46], face: 270, leash: 7 },
    { id: 'back-door', type: 'gunman', at: [-3.4, -51.4], face: 90, patrol: [[-3.4, -51.4], [9.6, -51.0]] },
    // The street of lamps. They keep to their places: no more than a few come at him at once (Robin, 2026-12-24).
    { id: 'gate-man', type: 'gunman', at: [2.4, -65.2], face: 180, leash: 8, keeps: true },
    { id: 'sweets-grand', type: 'gunman', post: 'sweets-grand/counter', leash: 7, keeps: true },
    { id: 'masks-grand', type: 'shotgunner', post: 'masks-grand/counter', leash: 7, keeps: true },
    { id: 'tickets-grand', type: 'gunman', post: 'tickets-grand/booth', leash: 6, keeps: true },
    { id: 'street', type: 'gunman', at: [-1.2, -87.4], face: 180, patrol: [[-1.2, -87.4], [1.6, -82.0]], leash: 9, keeps: true },
    { id: 'beasts', type: 'gunman', at: [-29.4, -77.4], face: 270, patrol: [[-29.4, -77.4], [-39.0, -76.6]], leash: 9, keeps: true },
    { id: 'fire-side', type: 'rifleman', at: [34.2, -80.8], face: 90, leash: 9, keeps: true },
    // The Grand Tent before the show: men in the rings, on the seats and up on the poles.
    { id: 'grand-door', type: 'gunman', post: 'grand/door', leash: 7, keeps: true },
    { id: 'grand-ring', type: 'gunman', post: 'grand/ring', leash: 9, keeps: true },
    { id: 'grand-ring-north', type: 'gunman', post: 'grand/ring north', leash: 9, keeps: true },
    { id: 'grand-ring-west', type: 'shotgunner', post: 'grand/ring west', leash: 8, keeps: true },
    { id: 'grand-ring-east', type: 'gunman', post: 'grand/ring east', leash: 8, keeps: true },
    { id: 'grand-aisle-west', type: 'gunman', post: 'grand/aisle west', leash: 7, keeps: true },
    { id: 'grand-aisle-east', type: 'gunman', post: 'grand/aisle east', leash: 7, keeps: true },
    { id: 'grand-north-east', type: 'gunman', post: 'grand/aisle north east', leash: 7, keeps: true },
    { id: 'grand-end-west', type: 'gunman', post: 'grand/end west', leash: 7, keeps: true },
    { id: 'grand-end-east', type: 'gunman', post: 'grand/end east', leash: 7, keeps: true },
    { id: 'grand-perch', type: 'rifleman', post: 'grand/perch west', hold: true },
    { id: 'grand-tower', type: 'rifleman', post: 'grand/tower east', hold: true },
    { id: 'grand-under', type: 'shotgunner', post: 'grand/under west', leash: 6, keeps: true },
    { id: 'grand-band', type: 'shotgunner', post: 'grand/band', leash: 5, keeps: true },
    // Behind the curtain, until it goes up.
    { id: 'grand-stage-west', type: 'gunman', post: 'grand/stage west', leash: 6, keeps: true },
    { id: 'grand-stage-east', type: 'gunman', post: 'grand/stage east', leash: 6, keeps: true },
    { id: 'quill', type: 'boss', post: 'grand/stage', leash: 9, name: 'Ambrose Quill', bounty: 1000, fight: { kind: 'clown', to: 'the crooked house', via: [0, -159], opens: ['crooked-front', 'crooked-side', 'crooked-back'], posts: ['crooked/giant', 'crooked/parlour', 'crooked/wrong', 'crooked/doors', 'crooked/flip', 'crooked/waves'] } },
    // Down the sides of the tent, and the yard behind it.
    { id: 'side-east', type: 'gunman', at: [48.4, -119.4], face: 180, patrol: [[48.4, -119.4], [48.6, -106.6]], leash: 9, keeps: true },
    { id: 'side-west', type: 'gunman', at: [-48.4, -126.0], face: 180, patrol: [[-48.4, -126.0], [-48.0, -113.6]], leash: 9, keeps: true },
    { id: 'yard-fire', type: 'gunman', at: [-1.4, -167.2], face: 180, leash: 8, keeps: true },
    { id: 'yard-west', type: 'shotgunner', at: [-19.6, -165.0], face: 180, leash: 8, keeps: true },
    { id: 'yard-east', type: 'gunman', at: [24.0, -164.0], face: 180, patrol: [[24.0, -164.0], [35.0, -163.0]], leash: 8, keeps: true },
  ],

  pickups: [
    // The gate and the midway.
    { kind: 'ammo-revolver', at: [-8.6, 48.4] },
    { kind: 'canteen', in: 'booth', at: [-0.7, 0.4], y: 0.12 },
    { kind: 'weapon-rocket', in: 'sweets', at: [-1.5, -0.6], y: 0.1 },
    { kind: 'tonic', in: 'bottles', at: [-1.5, -0.6], y: 0.1 },
    { kind: 'ammo-revolver', in: 'masks', at: [-1.4, -0.4], y: 0.1 },
    // At the gallery's counter: a box for the one who plays.
    { kind: 'weapon-pair', in: 'gallery', at: [-3.4, 2.7], y: 0 }, // the trick shooter's
    { kind: 'ammo-rifle', in: 'gallery', at: [-1.2, 2.7], y: 0 },
    { kind: 'tonic', in: 'gallery', at: [-1.4, -3.6], y: 0.12 },
    { kind: 'ammo-longrifle', in: 'gallery', at: [-3.4, -3.6], y: 0.12 },
    { kind: 'ammo-shotgun', in: 'gallery', at: [0.4, -3.6], y: 0.12 },
    // The theatre.
    { kind: 'tonic', in: 'theatre', at: [4.6, -1.9], y: 0.9 },
    { kind: 'ammo-dynamite', in: 'theatre', at: [3.0, -3.6], y: 0.9 },
    // The carousel, the menagerie, the wheel.
    { kind: 'ammo-revolver', at: [10.4, 8.4] },
    { kind: 'canteen', at: [-15.4, 0.6] },
    { kind: 'ammo-shotgun', at: [-46.6, -11.6] },
    { kind: 'tonic', at: [-31.0, -9.4] },
    { kind: 'ammo-rifle', in: 'wheel', at: [-3.4, 0.4], y: 0.35 },
    { kind: 'tonic', at: [-46.4, -28.6] },
    // The crooked house, the mirror house and the store tent.
    { kind: 'ammo-revolver', at: [30.6, 4.4] },
    { kind: 'tonic', in: 'crooked', at: [8.6, 0.6], y: 0.72 },
    { kind: 'ammo-shotgun', in: 'mirrors', at: [5.6, 5.6], y: 0.18 },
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
    { kind: 'ammo-rocket', in: 'gold', at: [-0.3, 0.2], y: 0.8 },
    { kind: 'ammo-revolver', at: [-37.4, -45.4] },
    // The street of lamps, and the grounds beside it.
    { kind: 'ammo-revolver', at: [-6.4, -65.4] },
    { kind: 'tonic', in: 'sweets-grand', at: [-1.5, -0.6], y: 0.1 },
    { kind: 'ammo-rocket', in: 'masks-grand', at: [-1.4, -0.4], y: 0.1 },
    { kind: 'canteen', in: 'tickets-grand', at: [-0.7, 0.4], y: 0.12 },
    { kind: 'ammo-rifle', in: 'wine', at: [1.8, 0.7], y: 0.8 },
    { kind: 'tonic', in: 'sea', at: [1.8, 0.7], y: 0.8 },
    { kind: 'ammo-longrifle', in: 'sea', at: [-0.3, 0.2], y: 0.8 },
    { kind: 'ammo-dynamite', at: [-41.2, -80.6] },
    { kind: 'ammo-shotgun', at: [-26.6, -80.0] },
    // The Grand Tent: under the seats, on the platforms, by the rings.
    { kind: 'tonic', in: 'grand', at: [5.4, 25.4], y: 0.03 },
    { kind: 'ammo-revolver', in: 'grand', at: [-6.4, 25.4], y: 0.03 },
    { kind: 'ammo-shotgun', in: 'grand', at: [-20.6, 25.6], y: 0.03 },
    { kind: 'ammo-dynamite', in: 'grand', at: [20.8, 25.6], y: 0.03 },
    { kind: 'ammo-revolver', in: 'grand', at: [-28.6, 14.8], y: 0.03 },
    { kind: 'tonic', in: 'grand', at: [28.8, -15.0], y: 0.03 },
    { kind: 'ammo-rifle', in: 'grand', at: [14.6, 3.4], y: 0.03 },
    { kind: 'ammo-shotgun', in: 'grand', at: [-14.6, -3.6], y: 0.03 },
    { kind: 'tonic', in: 'grand', at: [-40.0, 1.4], y: 0.03 },
    { kind: 'ammo-revolver', in: 'grand', at: [40.0, -1.4], y: 0.03 },
    { kind: 'tonic', in: 'grand', at: [-2.8, 27.2], y: G.band },
    { kind: 'ammo-revolver', in: 'grand', at: [2.8, 27.4], y: G.band },
    { kind: 'ammo-longrifle', in: 'grand', at: [G.pole + 0.9, 0.7], y: G.perch },
    { kind: 'tonic', in: 'grand', at: [-G.tower, -0.7], y: G.perch },
    { kind: 'ammo-rifle', in: 'grand', at: [-11.0, -20.0], y: G.stage },
    { kind: 'tonic', in: 'grand', at: [11.0, -20.0], y: G.stage },
    { kind: 'ammo-shotgun', in: 'grand', at: [-9.0, -29.8], y: 0 },
    // The yard behind it.
    { kind: 'ammo-rifle', at: [48.6, -127.0] },
    { kind: 'tonic', at: [-48.4, -143.4] },
    { kind: 'ammo-revolver', at: [-8.6, -167.4] },
    { kind: 'ammo-longrifle', in: 'yard-gold', at: [1.8, 0.7], y: 0.8 },
    { kind: 'tonic', in: 'yard-gold', at: [-0.3, 0.2], y: 0.8 },
    { kind: 'ammo-shotgun', in: 'yard-red', at: [1.8, 0.7], y: 0.8 },
  ],

  // Three gold stars (Robin, 2026-12-27), each hidden in a way of its own and with a hint (Robin, 2026-12-28; the ways:
  // src/sim/stars.js). The places and the hints are Wade, GD's.
  stars: [
    { in: 'theatre', at: [3.6, -3.6], y: 0.9, hint: 'Behind the paper sky, where the audience never comes.' },
    // In the middle of the burning ring: he leaps through and has it, or shoots it down (it falls through the net).
    { in: 'grand', at: [0, 0], y: G.perch + 1.3, hangs: true, hint: 'High in the Grand Tent they leap through fire for it, every night.' },
    { post: 'teal/room', hint: 'The dancers keep it at home, behind a blue-green door.' },
  ],

  secrets: [
    { id: 'prizes', at: [-25.7, 24], size: [1.9, 11.4], y: 0.12, name: "The gallery's prizes" },
    { id: 'sky', at: [28.6, 23], size: [1.2, 11.4], y: 0.9, name: 'The other side of the paper sky' },
    { id: 'perch', at: [7.7, -33], size: [1.8, 2.0], y: TOP.perch, name: "The rope walker's perch" },
    { id: 'seats', at: [-14, -99.4], size: [20, 3.4], y: 0, name: 'Under the audience' },
    { id: 'tower', at: [-G.tower, -124], size: [2.4, 2.4], y: G.perch, name: 'The top of the west tower' },
    { id: 'gold', at: [10.6, -55.4], size: [5.2, 2.4], y: 0.8, name: "The ringmaster's caravan" },
  ],
};
