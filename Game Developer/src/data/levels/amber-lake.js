// Level 5: Amber Lake. Robin, 2026-12-27: "create a new map. And get creative! I want the theme to be: cozy big
// village by a big lake. Connected over some small island in the lake, with bridges. Some type of working facility
// going on (theme of the place)."
//
// Everything below is Wade, GD's ("mine") until Robin says otherwise: the works is a brewery, Brandt's, on its own
// island; the village lies on the west and south shores; between them a fair island, a coopers' island, and three
// bridges, each of its own kind. It is the morning of the hop harvest fair, and the fair was left in a hurry.
// The water is no wall: he wades where it is shallow and swims where it is deep, slowly and without his gun
// (src/sim/player.js); the outlaws stay out of it.
//
// Since 2026-12-28 (Robin: "Make the other levels longer. THis was a great change.") one is sent through all of it, in seven
// parts: the bridge off the green is locked, and its key is upstairs in the inn; the covered bridge's is in the church on the
// south shore; over the islands to the brewery; the foreman has the brewhouse's key, in the brewer's house on the hill; and the
// gate before the malt loft's stair is lifted by the steam engine. Who swims or wades is ahead of the parts, and they let him.
//
// The way a level is written is at the top of bitter-wells.js; the land's form is in src/data/land.js; the
// houses' plans are in src/data/lake.js. x runs east, z south, y up.

import { cut, landFloor } from '../land.js';
import { BREWHOUSE, WHEEL } from '../lake.js';

const WATER = 3.4; // the lake's surface
const L = 4; // the shores and the islands
const HILL = L + BREWHOUSE.hill; // the brewery island's hill
const FORD = 2.7; // the cattle ford's bed: knee deep and a little more
const BED = 2.0; // where a beach goes under

// ---- Where things stand.
const BREW = [62, -13]; // the brewhouse: its plan's z = 1 is the hill's foot
const WHEELHOUSE = [33.6, -6];
const ENGINE = [80, -1];
const MALT = [48, -30];
const ICE = [94.2, -31.5];

const houses = [
  // The three bridges, and the fair on the first island.
  { id: 'bridge', plan: 'lake-stone-bridge', at: [-53, 21], y: L },
  { id: 'fair', plan: 'lake-fair', at: [-36.5, 21.5], y: L },
  { id: 'covered', plan: 'lake-covered-bridge', at: [-21.25, 17], y: L },
  { id: 'trestle', plan: 'lake-trestle', at: [24.25, 8], y: L },
  // The village on the west shore: homes either side of the shore road, the bakery and the inn on the green.
  { id: 'home1', plan: 'lake-cottage', at: [-98, -46], front: 'e', y: L },
  { id: 'home2', plan: 'lake-cottage-small', at: [-71, -50], front: 'w', y: L },
  { id: 'home3', plan: 'lake-cottage-long', at: [-98.5, -27], front: 'e', y: L },
  { id: 'home4', plan: 'lake-cottage', at: [-70.5, -33], front: 'w', y: L },
  { id: 'home5', plan: 'lake-cottage-small', at: [-97.5, -8], front: 'e', y: L },
  { id: 'bakery', plan: 'lake-bakery', at: [-71, 0], y: L },
  { id: 'inn', plan: 'lake-inn', at: [-95, 22], front: 'e', y: L },
  { id: 'home6', plan: 'lake-cottage', at: [-70, 44], front: 'w', y: L },
  { id: 'school', plan: 'lake-school', at: [-97, 48], front: 'e', y: L },
  { id: 'jetty1', plan: 'lake-jetty', at: [-62, -42], front: 'e', y: L },
  // The south shore: the church, three homes, a jetty.
  { id: 'church', plan: 'lake-church', at: [-38, 72], front: 'n', y: L },
  { id: 'home7', plan: 'lake-cottage-long', at: [-12, 68], front: 'n', y: L },
  { id: 'home8', plan: 'lake-cottage', at: [10, 67], front: 'n', y: L },
  { id: 'home9', plan: 'lake-cottage-small', at: [30, 66], front: 'n', y: L },
  { id: 'jetty3', plan: 'lake-jetty', at: [-24, 50], front: 'n', y: L },
  // The coopers' island.
  { id: 'cooperage', plan: 'lake-cooperage', at: [-2, -1], y: L },
  { id: 'casks', plan: 'lake-cask-yard', at: [4, 15], y: L },
  { id: 'jetty2', plan: 'lake-jetty', at: [-6, 24], y: L },
  // The brewery island: the yard below, the hill behind.
  { id: 'wheelhouse', plan: 'lake-wheelhouse', at: WHEELHOUSE, y: L },
  { id: 'brewhouse', plan: 'lake-brewhouse', at: BREW, y: L, locks: { gate: 'silver', side: 'silver', hill: 'silver' } },
  { id: 'engine', plan: 'lake-enginehouse', at: ENGINE, y: L },
  { id: 'casks2', plan: 'lake-cask-yard', at: [44, 3], y: L },
  { id: 'pier', plan: 'lake-pier', at: [60, 16], y: L },
  { id: 'garden', plan: 'lake-beer-garden', at: [82, 10.5], y: L },
  { id: 'malthouse', plan: 'lake-malthouse', at: MALT, y: HILL },
  { id: 'hops1', plan: 'lake-hop-row', at: [67, -29], y: HILL },
  { id: 'hops2', plan: 'lake-hop-row', at: [67, -33], y: HILL },
  { id: 'hops3', plan: 'lake-hop-row', at: [67, -37], y: HILL },
  { id: 'brewer', plan: 'lake-brewers-house', at: [83, -33], front: 'w', y: HILL },
  { id: 'icehouse', plan: 'lake-icehouse', at: ICE, y: L },
  // The meadow between the cottages and the church, and the brewery's floor of hops (src/data/camps.js)
  { id: 'hay1', plan: 'hay-stooks', at: [-60.4, 55.6], front: 's', y: L },
  { id: 'hay2', plan: 'hay-stooks', at: [-49.6, 56.4], front: 'n', y: L },
  { id: 'hives', plan: 'beehives', at: [-66.4, 51.6], front: 's', y: L },
  { id: 'hops', plan: 'hop-loft', at: BREW, front: 's', y: L + BREWHOUSE.F2 },
];

// ---- The land. The lake's bed is at 0; every shore and island is a flat at L, the brewery's hill a flat at HILL.
const { X: BX, Z: BZ } = BREWHOUSE;
const cellars = [BREW[0] - BX + 0.1, BREW[1] - BZ + 0.1, BREW[0] + BX - 0.1, BREW[1] + 1]; // the brewhouse's lowest floor, dug into the hill
const vault = [BREW[0] - 1.8, BREW[1] - BZ - 2.75, BREW[0] + 1.8, BREW[1] - BZ + 0.1]; // and the brewer's own vault behind it
const grass = (rect, y = L) => ({ rect, y, under: 0 });
// No shore is a ruled line. A shore is a body of ground and a fringe of strips, each a stride and a half deep and
// as long as a slow wave says; the strips keep to the picture's net (1.5 m, and halves of it), so the land's
// picture needs few lines more for them. The rules' bank stands straight at each strip's end; the picture runs a
// bank of earth out from it under the water (src/view/mountain.js).
const snap = (v) => Math.round(v / 0.75) * 0.75;
const wave = (t, a, b) => 0.5 * Math.sin(t * 0.13 + a) + 0.33 * Math.sin(t * 0.31 + b) + 0.17 * Math.sin(t * 0.71 + a + b); // -1 to 1
const rows = (z0, z1, west, east) => {
  const out = [];
  for (let z = z0; z < z1 - 0.01; z += 1.5) {
    const [a, b] = [snap(west(z + 0.75)), snap(east(z + 0.75))];
    if (b - a > 0.7) out.push([a, z, b, z + 1.5]);
  }
  return out;
};
const cols = (x0, x1, north, south) => {
  const out = [];
  for (let x = x0; x < x1 - 0.01; x += 1.5) {
    const [a, b] = [snap(north(x + 0.75)), snap(south(x + 0.75))];
    if (b - a > 0.7) out.push([x, a, x + 1.5, b]);
  }
  return out;
};
/** An island: a rounded square about its middle, its shore pushed in and out a little all the way round. */
const isle = (cx, cz, rx, rz, seed) => {
  const half = (z) => rx * (1 - Math.min(1, Math.abs(z - cz) / rz) ** 2.6) ** (1 / 2.6);
  const z0 = Math.round((cz - rz) / 1.5) * 1.5;
  const z1 = Math.round((cz + rz) / 1.5) * 1.5;
  return rows(z0, z1, (z) => (half(z) < 2 ? 0 : cx - half(z) - 1.3 * wave(z, seed, seed + 1.9)), (z) => (half(z) < 2 ? 0 : cx + half(z) + 1.3 * wave(z, seed + 3.1, seed + 0.6)));
};
// Beaches: where the ground goes down into the water, and a swimmer comes out. And the ford.
const beaches = [
  { rect: [-63, -24, -57, -16.5], dir: 'w', y0: BED, y1: L }, // the village's bathing place
  { rect: [-41, 30, -33, 36], dir: 'n', y0: BED, y1: L }, // the fair island's south side
  { rect: [4, -12, 12, -6], dir: 's', y0: BED, y1: L }, // the coopers' island, north
  { rect: [-6, 43.5, 2, 49.5], dir: 's', y0: BED, y1: L }, // the south shore
  { rect: [94.5, 4, 99.5, 10], dir: 'w', y0: BED, y1: L }, // the yard's east end
  { rect: [92.5, -28, 96.5, -23], dir: 'n', y0: BED, y1: L }, // the islet
  { rect: [16, 13, 20, 16], dir: 'w', y0: FORD, y1: L }, // the ford: down from the coopers' island
  { rect: [28.5, 13, 32.5, 16], dir: 'e', y0: FORD, y1: L }, // and up into the yard
];
const wet = beaches.map((b) => b.rect);
const shore = (rects, y = L) => rects.flatMap((r) => cut(r, wet)).map((r) => grass(r, y));
const land = {
  flats: [
    // The west shore: the road he came by runs on north. Its edge wanders between 63 and 58 west.
    grass([-108, -64.5, -63, 94.5]),
    ...shore(rows(-64.5, 94.5, () => -63, (z) => -60.5 + 2.5 * wave(z, 0.7, 2.1))),
    grass([-63, 14, -60, 28]), // the green's bank, where the stone bridge leaves
    // The south shore, to its end in the east.
    grass([-63, 54, 43.5, 94.5]),
    ...shore(cols(-63, 43.5, (x) => 50.5 + 3.4 * wave(x, 1.3, 4.4) + (x > 33 ? ((x - 33) / 10.5) ** 2 * 22 : 0), () => 54)),
    grass([-6, 49.5, 2, 54]), // behind its beach
    grass([-26, 50, -22, 54]), // and under its jetty's foot
    // The fair island.
    ...shore(isle(-36.5, 21.5, 12.5, 12.5, 0.4)),
    grass([-46, 14.5, -27, 26.5]), // from bridge to bridge
    // The coopers' island.
    ...shore(isle(0.25, 8, 16.5, 16.5, 2.2)),
    grass([-15.5, 14, -8, 20]),
    grass([8, 5.5, 16, 10.5]),
    grass([10, 12.5, 16, 16.5]),
    grass([-7.5, 20, -4.5, 24]),
    // The brewery's yard: trodden earth all over, a built quay to the south and along the race.
    { rect: [32.5, -12, 94.5, 16], y: L },
    ...cut([94.5, -12, 99, 16], [[94.5, 4, 99.5, 10]]).flatMap((r) => rows(r[1], r[3], () => 94.5, (z) => 95.6 + 1.6 * wave(z, 5.2, 0.3)).map((q) => ({ rect: q, y: L }))),
    // The hill: the malt house, the hops, the brewer's own corner. Its west and north sides fall to the lake.
    grass([36, -40.5, 78, -12], HILL),
    grass([78, -40.5, 88.5, -24], HILL),
    ...shore(rows(-40.5, -12, (z) => 34.4 - 1.5 * wave(z, 3.3, 1.2), () => 36), HILL),
    ...shore(cols(36, 88.5, (x) => -42 - 1.4 * wave(x, 0.9, 5.5), () => -40.5), HILL),
    // The islet behind the hill, where the ice is kept.
    ...shore(isle(94.5, -31.5, 4.7, 5.4, 4.1)),
    grass([91, -35, 97.5, -28]),
    { rect: [20, 13, 28.5, 16], y: FORD }, // the cattle ford's bed
  ],
  ramps: [
    { rect: [78, -24, 88.5, -12], dir: 'n', y0: L, y1: HILL }, // the cart road up the hill
    { rect: [42, -12, 46, -3], dir: 'n', y0: L, y1: HILL }, // the steps up to the malt house
    ...beaches,
  ],
  // The hills behind the village: a bluff of rock in pieces, each its own height and its own step out, so that it
  // is no ruled wall.
  rock: [
    ...Array.from({ length: 27 }, (_, i) => -64.5 + 6 * i).map((z) => ({ rect: [-112.5, z, -108 + snap(0.8 + 0.8 * wave(z, 4.1, 1.7)), z + 6], top: Math.round(8.6 + 2.6 * wave(z, 2.2, 0.9)) })),
    ...Array.from({ length: 26 }, (_, i) => -108 + 6 * i).map((x) => ({ rect: [x, 94.5 - snap(0.8 + 0.8 * wave(x, 0.6, 3.3)), Math.min(43.5, x + 6), 97.5], top: Math.round(8.6 + 2.6 * wave(x, 5.0, 2.4)) })),
  ],
  holes: [cellars, vault],
  // For the picture alone (src/view/mountain.js).
  shore: 190, // how far off the lake's other shore lies
  drives: [
    // The shore road, the green, the way to the bridge and on round the south shore.
    { from: [-86, -64], to: [-86, 10], width: 5 },
    { from: [-86, 10], to: [-80, 21], width: 5 },
    { from: [-88, 21], to: [-60, 21], width: 5 },
    { from: [-80, 21], to: [-80, 58], width: 4 },
    { from: [-80, 58], to: [-38, 60], width: 4 },
    { from: [-38, 60], to: [30, 60], width: 3.5 },
    { from: [-78, 6], to: [-71, 4], width: 3 },
    // Over the islands.
    { from: [-46, 21], to: [-40, 21.5], width: 4.4 },
    { from: [-33, 21.5], to: [-27, 17], width: 4 },
    { from: [-15.5, 17], to: [0, 9], width: 4 },
    { from: [0, 9], to: [16, 8], width: 4 },
    { from: [0, 9], to: [-2, 3], width: 4 },
    { from: [10, 9], to: [17, 14.5], width: 3 },
    // On the hill.
    { from: [44, -12], to: [44, -26], width: 3 },
    { from: [44, -24.5], to: [57.6, -24.5], width: 3 },
    { from: [57.6, -22], to: [57.6, -26], width: 2.4 },
    { from: [83, -24], to: [79, -32], width: 4 },
    { from: [57.6, -25], to: [79, -27], width: 2.4 },
  ],
};
const on = (x, z) => landFloor(land, x, z);

// ---- Rails where the hill ends over the yard, and what else the level builds for itself.
const slab = (r, y0, y1, mat, more = {}) => ({ at: [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], size: [r[2] - r[0], y1 - y0, r[3] - r[1]], y: y0, mat, ...more });
const built = [];
const rail = (r, y) => {
  built.push(slab(r, y, y + 1.0, 'wood', { how: 'rail' }));
  built.push(slab(r, y + 1.0, y + 1.7, 'wood', { how: 'air' }));
};
// The bluff goes on over its pieces: as high as Virgil, AD draws it (assets/models/lake/bluff.js; the lowest of the edge over each
// piece, measured in the page: west from the north, then south from the west) it is rock that stops a ball and takes a mark, and over
// that nothing but a stop for a man. Before, one crate at the lowest piece (2 m) and he stood inside the hill (Wade, GD, mine).
const CROWN = [
  13.9, 14.7, 13.3, 12.7, 12.9, 11.3, 11.3, 10.7, 10.7, 11.9, 11.3, 11.5, 12.1, 10.9, 10.7, 11.7, 11.7, 11.9, 13.3, 10.5, 9.5, 10.3, 8.7, 8.1, 10.1, 12.9, 11,
  10.3, 10.1, 10.1, 11.3, 13.3, 11.3, 10.7, 10.9, 11.3, 9.7, 9.3, 10.9, 12.1, 12.1, 13.3, 12.3, 9.3, 9.1, 9.1, 10.3, 12.1, 12.7, 10.1, 9.9, 9.9, 0,
];
for (const [i, k] of land.rock.entries()) {
  const crown = Math.max(k.top, CROWN[i] ?? 0);
  if (crown > k.top) built.push(slab(k.rect, k.top, crown, 'rock', { how: 'hid' }));
  built.push(slab(k.rect, crown, 18, 'edge', { how: 'air' }));
}
rail([36, -12.1, 42, -12], HILL);
rail([46, -12.1, BREW[0] - BX, -12], HILL);
rail([BREW[0] + BX, -12.1, 78, -12], HILL);
rail([77.9, -24, 78, -12.1], HILL); // beside the cart road, where it is cut into the hill
// The quay: a kerb of stone along the yard's south side and along the race, its foot in the water.
for (const r of [[32.5, 16, 57.5, 16.35], [62.5, 16, 94.5, 16.35], [32.15, -12, 32.5, 6.4], [32.15, 9.6, 32.5, 13]]) built.push(slab(r, WATER - 1.4, L + 0.12, 'stone'));
// The steps' open sides: a rail that climbs with them, in pieces.
for (const x of [41.95, 46.05]) {
  for (let z = -12; z < -3.01; z += 1.5) {
    const low = on(44, z + 1.49);
    built.push(slab([x - 0.05, z, x + 0.05, z + 1.5], low, low + 1.5, 'wood', { how: 'rail' }));
    built.push(slab([x - 0.05, z, x + 0.05, z + 1.5], low + 1.5, low + 2.2, 'wood', { how: 'air' }));
  }
}
// The quay's edge: mooring posts.
for (const x of [40, 48, 72, 80, 88]) built.push(slab([x - 0.16, 15.5, x + 0.16, 15.82], L, L + 0.7, 'wood'));
// Stepping stones off the fair island's north side: a way out to a rock for the one who looks.
const STONE = [-35.6, 0.4]; // the rock they lead to
for (const [x, z, r] of [[-36, 7.4, 0.7], [-35.2, 5.3, 0.65], [-36.6, 3.3, 0.7], [...STONE, 1.5]]) built.push(slab([x - r, z - r, x + r, z + r], 0, WATER + 0.25, 'stone'));

// Nobody walks round the gate on the stone bridge by its parapets.
for (const z of [-2.1, 2.1]) built.push(slab([-60, 21 + z - 0.35, -59.4, 21 + z + 0.35], L + 1.3, L + 3.2, 'stone', { how: 'air' }));

const P = (kind, x, z, more = {}) => ({ kind, at: [x, z], y: on(x, z) ?? L, ...more });
const trees = [
  // Along the shore road and behind the homes.
  [-90, -60], [-80.5, -55], [-104, -52], [-91, -38], [-79.5, -40], [-104, -36], [-64.5, -58], [-65, -26], [-91, -17], [-104, -16], [-79.5, -12], [-66, -10],
  // The green.
  [-82, 12], [-66, 12], [-68, 30], [-84, 33], [-75, 36],
  // South of the green, and along the south shore.
  [-104, 36], [-88, 58], [-104, 62], [-70, 56], [-66, 70], [-56, 58], [-50, 80], [-26, 58], [-22, 80], [-2, 56], [0, 82], [20, 56], [22, 80], [38, 58], [40, 76],
  // The islands.
  [-44, 14], [-29, 29], [-44.5, 29.5], [-13, -5], [-12, 21], [13, -5.5], [12.5, 21.5],
  // The brewery: by the garden, on the hill.
  [91, 13], [73, 13.5], [38, -37], [39, -16], [57, -37.5], [76, -38], [86, -26.5], [95.5, -34.5],
];

export default {
  id: 'amber-lake',
  name: 'Amber Lake',
  brief: "On the morning of the harvest fair Shrike came over the bridges and took Brandt's Brewery. The village ran. He sits at the top of the brewhouse, where the malt is kept. You can wade the shallows and swim the deep, but not with a gun in your hand.",
  sky: 'lake',
  lake: true, // Virgil, AD draws the water, the far land and the houses (assets/models/lake/amber.js)
  haze: 0.75,
  seed: 1886,
  par: 1260,
  bounds: [-112.5, -64.5, 103.5, 97.5],
  spawn: { at: [-86, -59], y: L, yaw: 180 }, // on the shore road, coming into the village from the north
  front: { at: [-58, 6], y: 9, yaw: 291, pitch: 3, zoom: 0.52 }, // over the water to the brewery
  song: 'song_amber_lake',
  goal: { type: 'boss', enemy: 'shrike', said: "Throws full barrels. Shoot them in the air. When the mallet comes down, jump." },
  land,
  water: { y: WATER },
  parts: [
    { said: 'The bridge off the green is locked. Gil Sadler has the key, upstairs in the inn', done: [{ key: 'brass' }, { at: [-49, 8, 94, 36] }] },
    { said: 'The covered bridge beyond the fair is locked too. The sexton Amos Rudd has that key, in the church on the south shore', done: [{ key: 'iron' }, { at: [-14, -9, 94, 25] }] },
    { said: 'Over the stone bridge, across the fair and through the covered bridge, to the coopers’ island', done: { at: [-14, -9, 94, 25] } },
    { said: 'Go on to the brewery: over the trestle, or through the ford beside it', done: { at: [32.5, -40, 94, 16] } },
    { said: 'The brewhouse is locked. The foreman Dell Crane has the key, in the brewer’s house on the hill', done: { key: 'silver' } },
    { said: 'The stair to the malt loft is shut, and only steam lifts that gate. Start the engine, in the engine house by the yard’s chimney', done: { pull: 'engine' } },
    { said: 'Go up through the brewhouse, to the malt loft', done: { at: [BREW[0] - BX, BREW[1] - BZ, BREW[0] + BX, BREW[1] + BZ, L + BREWHOUSE.F3 - 0.5, L + BREWHOUSE.F3 + 3] } },
  ],
  gates: [
    { id: 'green-gate', at: [-59.7, 21], y: L, width: 3.6, height: 2.6, along: 'z', locked: 'brass', hint: 'Locked. Gil Sadler has the key, upstairs in the inn' },
    { id: 'covered-gate', at: [-26.55, 17], y: L, width: 3.76, height: 2.7, along: 'z', locked: 'iron', hint: 'Locked. The sexton has the key, in the church on the south shore' },
    { id: 'loft-gate', at: [BREW[0] + 6.88, BREW[1] + 2.78], y: L + BREWHOUSE.F2, width: 1.4, height: 2.6, along: 'x', locked: 'lever', stays: true, after: 5, sound: 'gate_chains', hint: 'Only the engine lifts it. It stands in the yard, by the chimney' },
    { id: 'hoist-gate', at: [BREW[0] - 3.6, BREW[1] + BZ - 0.2], y: L + BREWHOUSE.F3, width: 1.5, height: 2.2, along: 'x', locked: 'lever', stays: true, high: true, after: 0.34, hint: 'Bolted on the inside' },
  ],
  pulls: [
    { id: 'engine', in: 'engine', at: [-0.7, 3.04], y: 1.6, text: 'Start the engine', opens: ['loft-gate'], sound: 'lever', look: 'lever', face: 180 },
    { id: 'hoist-bolt', in: 'brewhouse', at: [-2.7, BZ - 0.45], y: BREWHOUSE.F3 + 1.2, stand: [BREW[0] - BX, BREW[1] - BZ, BREW[0] + BX, BREW[1] + BZ - 0.3], text: 'Draw the bolt', opens: ['hoist-gate'], sound: 'bolt' },
  ],
  scatter: { chamisa: 20, grass: 220 }, // the green grass of the banks is Virgil, AD's (assets/models/lake/grown.js)
  houses,
  boxes: built,
  // For the picture alone: the great wheel that turns in the race, and where smoke and steam leave the works.
  // (One turn of the wheel is Hank, SD's loop of eight seconds and eight paddles.)
  wheels: [{ at: [WHEELHOUSE[0] + WHEEL.x, L + WHEEL.y, WHEELHOUSE[1]], r: WHEEL.r, wide: WHEEL.wide, axis: 'x', turn: (2 * Math.PI) / 8 }],
  // For the ear alone (src/audio/sound.js): the level's own set of sounds, and where the works are heard from.
  sounds: ['wave-5-lake', 'wave-4-hotel', 'wave-9-bosses/boss_cask', 'wave-9-bosses/boss_slam', 'wave-15-mine/lever_throw', 'wave-16-ways/engine_start', 'wave-16-ways/gate_chains', 'wave-16-ways/bolt_draw', 'wave-13-wells/gate_open', 'wave-13-wells/gate_close'], // the hotel's set for the bottle rack's sound (a hidden door)
  ear: {
    wheel: [WHEELHOUSE[0] + WHEEL.x, L + WHEEL.y, WHEELHOUSE[1]],
    engine: [ENGINE[0], L + 1.5, ENGINE[1]],
    starts: 'engine', // it stands still until this lever is thrown
    coppers: [-3.4, 0, 3.4].map((x) => [BREW[0] + x, L + BREWHOUSE.F1 + 1.4, BREW[1] - 2.6]),
    steam: [BREW[0], L + BREWHOUSE.top + 4, BREW[1]],
  },
  stacks: [
    { at: [ENGINE[0] + 4.7, L + 18.1, ENGINE[1] - 3.8], kind: 'smoke', size: 1.5 }, // the engine house's chimney
    { at: [MALT[0] + 5.1, HILL + 11.0, MALT[1]], kind: 'smoke', size: 0.9, pale: 0.6 }, // the kiln's cowl
    // The coppers' steam rises beside the tower: Virgil, AD draws it (assets/models/lake/smoke.js).
  ],

  props: [
    ...trees.map(([x, z]) => P('tree', x, z)),
    // The start: a wagon left on the road, what was on it.
    P('wagon', -88.5, -48, { rot: 90 }),
    P('crate', -86.6, -46.4),
    P('barrel', -89.8, -44.6),
    P('hay', -82.6, -52),
    // The road through the village: carts, troughs, wood, fences round the gardens.
    P('trough', -82.4, -36, { rot: 90 }),
    P('hitch', -82.2, -31, { rot: 90 }),
    P('cart', -84.5, -22),
    P('barrel', -75.2, -29),
    P('crate', -93.4, -22.4),
    P('crate', -93.2, -21.2),
    P('hay', -92, -12.6),
    P('hay', -91, -11.4),
    P('barrel', -75.4, -6),
    P('fence', -92.5, -40, { rot: 90, size: [6, 1.0, 0.12] }),
    P('fence', -92.5, -33.5, { rot: 90, size: [4, 1.0, 0.12] }),
    P('fence', -77, -45, { rot: 90, size: [5, 1.0, 0.12] }),
    P('fence', -77, -27, { rot: 90, size: [5, 1.0, 0.12] }),
    P('fence', -92.5, -2, { rot: 90, size: [5, 1.0, 0.12] }),
    // The green: the well, benches' worth of cover, the bridge's mouth.
    P('well', -75, 26),
    P('wagon', -82, 29.5),
    P('barrel', -80.2, 31.2),
    P('crate', -84, 27.6),
    P('hay', -66.5, 16.2),
    P('crate', -63.2, 17.4),
    P('barrel', -63.4, 24.8),
    P('hitch', -87.6, 14.4, { rot: 90 }),
    P('trough', -87.6, 29.8, { rot: 90 }),
    P('lamppost', -62.5, 17.8),
    P('lamppost', -62.5, 24.2),
    P('lamppost', -83.5, 6),
    P('lamppost', -83.5, -20),
    P('lamppost', -88.5, -42),
    P('lamppost', -77.5, 40),
    // South of the green and along the south shore.
    P('fence', -77, 44, { rot: 90, size: [6, 1.0, 0.12] }),
    P('cart', -82, 46),
    P('hay', -90.5, 40.5),
    P('barrel', -76.5, 51),
    P('wagon', -54, 61.5),
    P('crate', -51.4, 62.6),
    P('fence', -46, 64, { size: [6, 1.0, 0.12] }),
    P('fence', -30, 64, { size: [5, 1.0, 0.12] }),
    P('hay', -20, 62.4),
    P('barrel', -4.6, 63),
    P('crate', 2.4, 62.4),
    P('trough', 17, 62.2),
    P('cart', 22, 60.5),
    P('lamppost', -44, 61.5),
    P('lamppost', -4, 58),
    P('lamppost', 24, 61.8),
    // The coopers' island: staves and hoops by the wagon load.
    P('wagon', -9, 9),
    P('crate', -11, 6.4),
    P('barrel', -7.2, 12.2),
    P('barrel', -6.4, 11.4),
    P('hay', 9.6, 2.4),
    P('crate', 10.6, 5.2),
    P('barrel', 13.4, 11.6),
    P('lamppost', -14, 14.2),
    P('lamppost', 14.5, 5.4),
    P('lamppost', 14.5, 10.6),
    // The brewery's yard: drays, casks, coal for the engine.
    P('lamppost', 34.2, 5.4),
    P('lamppost', 34.2, 10.6),
    P('wagon', 52, 9.5, { rot: 90 }),
    P('barrel', 50.2, 11.6),
    P('barrel', 51, 12.4),
    P('crate', 54.6, 11.2),
    P('wagon', 70.5, 3.5),
    P('barrel', 73, 2),
    P('crate', 68.4, 5.6),
    P('crate', 68.6, 6.8),
    P('hay', 38.5, -9.5),
    P('trough', 49, -9.6),
    P('hitch', 53, -6, { rot: 90 }),
    P('cart', 66, 8),
    P('barrel', 71.4, -5.2),
    P('barrel', 72.2, -5.8),
    P('crate', 86.6, -7.4),
    P('crate', 87.4, -8.6),
    P('hay', 90.5, -4),
    P('lamppost', 56.6, -2.6),
    P('lamppost', 67.4, -2.6),
    P('lamppost', 76.6, -10.4),
    P('lamppost', 57, 14.6),
    // The hill: the hop pickers' baskets and carts, the brewer's fence.
    P('cart', 58.5, -27),
    P('crate', 60.2, -31),
    P('hay', 74.4, -31),
    P('barrel', 56.6, -35.2),
    P('crate', 46.4, -19.6),
    P('barrel', 40.6, -22.4),
    P('fence', 78.4, -36.5, { rot: 90, size: [6, 1.0, 0.12] }),
    P('lamppost', 47.4, -14.2),
    P('lamppost', 76.6, -25.6),
  ],

  // Four men fewer and one rifle fewer since 2026-12-27 (mine): the outlaws had been stuck behind doors they could not
  // walk through; with those mended the fair and the yard came down on him all together.
  enemies: [
    // The village: few, and far apart. The gang is at the brewery; these were left to watch the road.
    { id: 'road', type: 'gunman', at: [-84.5, -30], y: L, face: 0, patrol: [[-84.5, -30], [-84.5, -6]] },
    { id: 'porch', type: 'gunman', post: 'home4/door' },
    { id: 'green', type: 'gunman', at: [-73, 22.5], y: L, face: 270, leash: 9 },
    { id: 'inn-door', type: 'gunman', post: 'inn/door', leash: 7, keeps: true },
    { id: 'inn-bar', type: 'gunman', post: 'inn/bar', leash: 8, keeps: true },
    { id: 'inn-balcony', type: 'rifleman', post: 'inn/balcony', hold: true },
    { id: 'inn-landing', type: 'gunman', name: 'Gil Sadler', bounty: 70, post: 'inn/landing', leash: 6, keeps: true, carries: 'key-brass' },
    { id: 'baker', type: 'gunman', post: 'bakery/room', leash: 6, keeps: true },
    // The stone bridge and the fair.
    { id: 'bridge', type: 'gunman', post: 'bridge/east', leash: 8 },
    { id: 'band', type: 'gunman', post: 'fair/band', leash: 10 },
    { id: 'fair-west', type: 'gunman', post: 'fair/table' },
    { id: 'stall', type: 'shotgunner', post: 'fair/stall' },
    // The covered bridge and the coopers.
    { id: 'covered', type: 'shotgunner', post: 'covered/east', leash: 7 },
    { id: 'cooper', type: 'gunman', post: 'cooperage/bench', leash: 9, keeps: true },
    { id: 'cooper-fire', type: 'gunman', post: 'cooperage/fire', leash: 9, keeps: true },
    { id: 'casks', type: 'gunman', post: 'casks/yard', leash: 8 },
    { id: 'coopers-jetty', type: 'gunman', post: 'jetty2/end', leash: 8 },
    // The trestle and the yard.
    { id: 'trestle', type: 'rifleman', post: 'trestle/east', leash: 8 },
    { id: 'yard-west', type: 'gunman', at: [40, 9], y: L, face: 90, patrol: [[40, 9], [40, -6], [50, -6]] },
    { id: 'wheel', type: 'gunman', post: 'wheelhouse/door', leash: 6 },
    { id: 'gate', type: 'shotgunner', post: 'brewhouse/gate', leash: 9 },
    { id: 'barge', type: 'gunman', post: 'pier/barge', hold: true },
    { id: 'engine', type: 'gunman', post: 'engine/engine', leash: 7, keeps: true },
    // The brewhouse, floor by floor.
    // (Short leashes: a man of one floor stays on it. With the usual ones the whole house came down to the gate.)
    { id: 'vats', type: 'gunman', post: 'brewhouse/vats', leash: 6, keeps: true },
    { id: 'cellar', type: 'gunman', post: 'brewhouse/cellar', leash: 6, keeps: true },
    { id: 'cellar-deep', type: 'shotgunner', post: 'brewhouse/cellar deep', leash: 5, keeps: true },
    { id: 'coppers', type: 'gunman', post: 'brewhouse/coppers', leash: 6, keeps: true },
    { id: 'coppers-east', type: 'rifleman', post: 'brewhouse/coppers east', leash: 6, keeps: true },
    { id: 'mash', type: 'shotgunner', post: 'brewhouse/mash', leash: 6, keeps: true },
    { id: 'loft', type: 'gunman', post: 'brewhouse/loft', leash: 6, keeps: true },
    { id: 'hoist', type: 'gunman', post: 'brewhouse/hoist', leash: 5, keeps: true },
    { id: 'shrike', type: 'boss', post: 'brewhouse/boss', name: 'Ezra Shrike', bounty: 900, fight: 'casks', leash: 9, keeps: true },
    // The hill.
    { id: 'hill-door', type: 'gunman', post: 'brewhouse/hill door', leash: 9 },
    { id: 'malt', type: 'gunman', post: 'malthouse/floor', leash: 7, keeps: true },
    { id: 'hops', type: 'gunman', at: [67, -31], y: HILL, face: 90, patrol: [[58, -31], [76, -31], [76, -35], [58, -35]] },
    { id: 'brewer', type: 'shotgunner', name: 'Dell Crane', bounty: 170, post: 'brewer/room', leash: 7, keeps: true, carries: 'key-silver' },
    // The south shore: a lookout in the church's bell loft, who sees the islands, and the men under him.
    { id: 'bell', type: 'rifleman', post: 'church/bell', hold: true },
    { id: 'church', type: 'gunman', name: 'Amos Rudd', bounty: 90, post: 'church/aisle', leash: 8, keeps: true, carries: 'key-iron' },
    { id: 'lane', type: 'gunman', at: [-10, 59.5], y: L, face: 90, patrol: [[-10, 59.5], [16, 59.5]] },
    { id: 'school', type: 'gunman', post: 'school/room', leash: 7, keeps: true },
  ],

  pickups: [
    // The village.
    { kind: 'ammo-revolver', at: [-87.4, -45.2], y: L },
    { kind: 'ammo-revolver', in: 'home2', at: [-2.2, 1.6], y: 0.3 },
    { kind: 'ammo-revolver', at: [-87.6, -20.4], y: L },
    { kind: 'weapon-hayfork', at: [-87.6, -19.0], y: L },
    { kind: 'ammo-revolver', in: 'home5', at: [2.4, -1.2], y: 0.3 },
    { kind: 'ammo-revolver', in: 'bakery', at: [1.6, 2.4], y: 0.3 },
    { kind: 'ammo-revolver', in: 'inn', at: [0.8, 0.4], y: 0.3 },
    { kind: 'ammo-revolver', at: [-76.8, 40.4], y: L }, // on the road round to the church
    { kind: 'ammo-revolver', at: [-48.6, 62.2], y: L },
    { kind: 'ammo-revolver', in: 'church', at: [-2.9, -5.6], y: 0.3 },
    { kind: 'tonic', in: 'church', at: [2.9, 3.0], y: 0.3 },
    { kind: 'canteen', in: 'home2', at: [1.2, 1.8], y: 0.3 },
    { kind: 'ammo-rifle', in: 'home3', at: [-3.0, 2.3], y: 0.3 },
    { kind: 'ammo-shotgun', in: 'bakery', at: [2.4, 1.9], y: 0.3 },
    { kind: 'tonic', in: 'inn', at: [4.4, -1.3], y: 0.3 },
    { kind: 'weapon-longrifle', in: 'inn', at: [-0.4, 0.9], y: 3.3 }, // upstairs, where the windows look over the water
    { kind: 'ammo-rifle', at: [-74.4, 27.6], y: L },
    { kind: 'ammo-revolver', in: 'school', at: [2.6, -2.2], y: 0.3 },
    // The fair and the coopers.
    { kind: 'ammo-shotgun', at: [-42.6, 15.9], y: L },
    { kind: 'canteen', at: [-30.6, 27.4], y: L },
    { kind: 'tonic', at: [-41.5, 24.6], y: L },
    { kind: 'tonic', at: [-12.5, 13.5], y: L },
    { kind: 'ammo-revolver', in: 'cooperage', at: [-4.0, -2.3], y: 0.3 },
    { kind: 'tonic', in: 'cooperage', at: [3.9, -2.0], y: 0.3 },
    { kind: 'ammo-rifle', at: [5.6, 18.6], y: L },
    { kind: 'ammo-revolver', at: [-38.4, 13.6], y: L },
    { kind: 'ammo-revolver', at: [12.6, 7.4], y: L },
    // The south shore.
    { kind: 'ammo-longrifle', in: 'church', at: [1.9, -4.9], y: 0.3 },
    { kind: 'tonic', in: 'home7', at: [2.6, 1.2], y: 0.3 },
    { kind: 'ammo-shotgun', in: 'home8', at: [-2.2, 1.6], y: 0.3 },
    // The yard.
    { kind: 'ammo-revolver', at: [45.6, 6.6], y: L },
    { kind: 'ammo-revolver', in: 'engine', at: [-3.6, 1.8], y: 0.3 },
    { kind: 'ammo-shotgun', in: 'wheelhouse', at: [2.6, -0.2], y: 0.3 },
    { kind: 'tonic', in: 'engine', at: [0.4, 1.6], y: 0.3 },
    { kind: 'ammo-dynamite', in: 'pier', at: [1.2, 8.4], y: 0 }, // somebody fishes the quick way
    { kind: 'tonic', at: [80.4, 8.9], y: L },
    { kind: 'tonic', at: [34.5, 9.6], y: L },
    // The brewhouse.
    { kind: 'ammo-revolver', in: 'brewhouse', at: [3.6, 7.6], y: BREWHOUSE.G },
    { kind: 'tonic', in: 'brewhouse', at: [-3.0, 7.4], y: BREWHOUSE.G },
    { kind: 'ammo-shotgun', in: 'brewhouse', at: [-5.2, -6.6], y: BREWHOUSE.G },
    { kind: 'tonic', in: 'brewhouse', at: [5.4, 4.0], y: BREWHOUSE.F1 },
    { kind: 'ammo-rifle', in: 'brewhouse', at: [-1.0, 7.4], y: BREWHOUSE.F1 },
    { kind: 'ammo-revolver', in: 'brewhouse', at: [4.6, 5.0], y: BREWHOUSE.F2 },
    { kind: 'tonic', in: 'brewhouse', at: [-3.4, -5.2], y: BREWHOUSE.F2 },
    { kind: 'ammo-shotgun', in: 'brewhouse', at: [-2.6, 5.6], y: BREWHOUSE.F3 },
    // The hill.
    { kind: 'ammo-rifle', in: 'malthouse', at: [1.6, 2.2], y: 0.3 },
    { kind: 'tonic', in: 'brewer', at: [2.6, 1.4], y: 0.3 },
    { kind: 'ammo-revolver', in: 'brewer', at: [-3.2, 0.4], y: 0.3 },
    { kind: 'ammo-revolver', at: [70.4, -35], y: HILL },
    // The hidden places.
    { kind: 'tonic', in: 'brewhouse', at: [0.9, -10.3], y: BREWHOUSE.G },
    { kind: 'ammo-longrifle', in: 'brewhouse', at: [0.2, -10.9], y: BREWHOUSE.G },
    { kind: 'tonic', in: 'icehouse', at: [0.9, -0.2], y: 0.05 },
    { kind: 'ammo-longrifle', in: 'icehouse', at: [-0.9, 0.4], y: 0.05 },
    { kind: 'ammo-rifle', in: 'church', at: [0.9, 5.4], y: 6.8 },
    { kind: 'ammo-shotgun', at: STONE, y: WATER + 0.25 },
  ],

  // Three gold stars (Robin, 2026-12-27), each hidden in a way of its own and with a hint (Robin, 2026-12-28; the ways:
  // src/sim/stars.js). The places and the hints are Wade, GD's.
  stars: [
    { with: 'school', hint: 'Somebody sits in the school who did not come to learn.' },
    { in: 'cooperage', at: [4.4, -0.2], y: 0.3, box: 'barrel', hint: 'The coopers on the island made one barrel too many. It stands in a corner of their shop, and its lid shines. Open it.' },
    { in: 'brewhouse', at: [-3.6, 11], y: 6.4, hangs: true, hint: 'It hangs over the yard, where the brewers haul up their sacks.' },
  ],

  secrets: [
    { id: 'vault', at: [BREW[0], BREW[1] - BZ - 1.2], size: [2.6, 2.2], y: L + BREWHOUSE.G, name: "The brewer's vault" },
    { id: 'ice', at: ICE, size: [4, 4], y: L, name: 'The ice house' },
    { id: 'bell', at: [-38, 72 - 5.7], size: [3, 3], y: L + 6.8, name: 'The bell loft' },
    { id: 'rock', at: STONE, size: [3, 3], y: WATER + 0.25, name: 'The rock off the fair island' },
  ],
};
