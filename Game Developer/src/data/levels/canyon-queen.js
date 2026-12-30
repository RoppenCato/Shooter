// Level 4: a grand hotel on a mesa in the mountains, held by a gang. Robin, 2026-12-26: "Now i want you to make a
// level, which is a massive hotel in the mountains. You should start on a path leading up to the hotel. You cant
// see it from the start, it should be a great reveal as you come up around the path further up. The hotel should
// overlook great canyons around. The hotel should have a big basement, and some smaller houses around. Secret
// tunnels connecting. There should be a grand reception and big grand stairs."
//
// How it lies, from the start: a path up the west face of a mountain with the canyon beside it, round a corner
// into a cleft in the rock, round a second corner into a long slot that climbs north, and at the far end of the
// slot the hotel stands in the light across a timber bridge. The mesa it stands on has canyon on every side. Round
// the hotel: a gatehouse at the bridge, a stable, a bath house, a chapel, a pavilion on the north rim. Under each
// of them a shaft goes down to a tunnel, and the tunnels end at hidden doors in the hotel's cellar.
//
// Since 2026-12-28 (Robin: "Make the other levels longer. THis was a great change.") he is sent through it, in nine
// parts: up the path; the gatekeeper has the key to the house's doors; the guest book on the desk says who has the
// vault's; the deacon has it, in the chapel out behind the house; down the chapel's hatch and through the tunnel; the vault, where
// the ballroom's key lies; the captain who has locked himself in there has the colonel's; and up to him. Who finds another way in is not sent back for the first key. And
// easier: the test player fell on the drive and in the lobby in the first three minutes, so fewer look at the drive at once, and
// the men of the rooms keep to them.
//
// The way a level is written is at the top of bitter-wells.js; the land's form is in src/data/land.js; the hotel
// and the small houses are plans in src/data/grand.js. The layout, the outlaws and every number are Wade, GD's
// ("mine"); the names are stand-ins (docs/names.md).

import { CELLAR_DOORS, COAL_YARD, GRAND, HOTEL, SHAFTS, UNDER } from '../grand.js';
import { cut, landFloor } from '../land.js';

const TOP = 20; // the mesa's top, over the canyon's floor
const SLAB = 0.8; // how thick the mesa is over the tunnels
const FLOOR = TOP + UNDER.tunnel; // the tunnels' floor, level with the cellar's
const ROOF = TOP - SLAB; // their roof: the mesa's underside

const houses = [
  { id: 'hotel', plan: 'grand-hotel', at: [0, -43], front: 's', y: TOP, locks: { front: 'brass', kitchen: 'brass', side: 'brass', library: 'brass', garden: 'brass', 'west wing': 'brass', 'east wing': 'brass', cage: 'silver', dance: 'gold', 'dance side': 'gold', ballroom: 'gold', band: 'gold' } },
  { id: 'gate', plan: 'grand-gatehouse', at: [16, -9], front: 's', y: TOP }, // east of the bridge's end, clear of the hotel's front as it is first seen
  { id: 'stable', plan: 'grand-stable', at: [-38, -44], front: 's', y: TOP },
  { id: 'baths', plan: 'grand-baths', at: [38, -44], front: 's', y: TOP },
  { id: 'chapel', plan: 'grand-chapel', at: [-34, -70], front: 's', y: TOP },
  { id: 'pavilion', plan: 'grand-pavilion', at: [0, -76], front: 's', y: TOP },
];
const house = (id) => houses.find((h) => h.id === id);
const H = house('hotel').at;
/** The ground a house stands on: left open in the mesa, because the house has its own floor and what is under it. */
const footprint = (h) => {
  const [w, , d] = GRAND[h.plan].size;
  return [h.at[0] - w / 2, h.at[1] - d / 2, h.at[0] + w / 2, h.at[1] + d / 2];
};
const BODY = [H[0] - HOTEL.X, H[1] - HOTEL.Z, H[0] + HOTEL.X, H[1] + HOTEL.Z]; // the hotel's cellar
const hotelGround = [BODY[0], BODY[1], BODY[2], BODY[3] + HOTEL.porch]; // and its veranda
const coalYard = [H[0] + COAL_YARD[0], H[1] + COAL_YARD[1], H[0] + COAL_YARD[2], H[1] + COAL_YARD[3]]; // the coal chute's mouth, in the yard east of the house

// ---- The land. The mesa is no square: a body, a south end where the bridge lands, a headland to the north.
const MESA = [
  [-50, -78, 50, -10],
  [-34, -10, 34, -4],
  [-30, -84, 30, -78],
];
const land = {
  low: 4, // who comes lower than this has fallen into the canyon
  flats: [
    { rect: [-39, 100, -33, 112], y: 8 }, // the start: the road he came by runs on south
    { rect: [-33, 103, -29, 109], y: 8 }, // a turnout cut into the rock, where a rider leaves his horse
    { rect: [-38.5, 70.5, -33.5, 76], y: 11 }, // the first corner
    { rect: [-40, 65.5, -33.5, 70.5], y: 11 }, // the lookout's camp, north of it, open to the canyon
    { rect: [-21, 75.5, -17, 79], y: 12.85 }, // a bay off the cleft
    { rect: [2.5, 44, 6.5, 50], y: 17.5 }, // two bays off the slot
    { rect: [-6.5, 30, -2.5, 36], y: 19 },
    { rect: [-2.5, 70.5, 2.5, 75.5], y: 15 }, // the second corner
    { rect: [-8, 18, 8, 24], y: TOP }, // the ledge at the slot's mouth, where the bridge starts
    ...MESA.map((rect) => ({ rect, y: TOP, under: ROOF })),
  ],
  ramps: [
    { rect: [-38.5, 76, -33.5, 100], dir: 'n', y0: 8, y1: 11 }, // up the mountain's west face
    { rect: [-33.5, 70.5, -2.5, 75.5], dir: 'e', y0: 11, y1: 15 }, // the cleft
    { rect: [-2.5, 24, 2.5, 70.5], dir: 'n', y0: 15, y1: TOP }, // the slot
  ],
  rock: [
    { rect: [-33.5, 75.5, 64, 112], top: 27 }, // the mountain south of the cleft
    { rect: [-40, 18, 0, 70.5], top: 34 }, // and north of it, west of the slot
    { rect: [0, 18, 64, 75.5], top: 31 }, // east of the slot
  ],
  holes: [hotelGround, coalYard, ...houses.slice(1).map(footprint)],
  // For the picture alone (src/view/mountain.js).
  layers: {}, // the walls of rock stand in beds
  deep: -70, // the canyon's floor far down
  mouths: [{ rect: [-0.9, -84.7, 0.9, -83.9], y0: FLOOR, y1: ROOF }], // where a tunnel opens in the cliff
  bridges: [{ rect: [-3, -4, 3, 18], y: TOP }],
  cuts: [[-0.9, -84.7, 0.9, -84]], // nothing is drawn where the tunnel comes out of the cliff
  // Where the rock falls away at once, with no shoulder of ground beyond the edge.
  sheer: [
    { rect: [-9, -4, 9, 18] }, // under the bridge
    { rect: [-64, -4, 64, 18], margin: 2.5 }, // the chasm it crosses
    { rect: [-46, 85, -38.4, 90.5] }, // where the path's rail is gone
    { rect: [-4, -92, 4, -84] }, // the window in the cliff
  ],
  // Stones wedged high in the slot, fallen from above and caught between its walls.
  stones: [
    { at: [0.3, 28.2, 54], r: 3.8, squash: 0.6 },
    { at: [-0.4, 29.2, 37], r: 3.5, squash: 0.65 },
  ],
  // The drives on the mesa: from the bridge to the steps, to each small house, round the back to the pavilion.
  drives: [
    { from: [0, -4], to: [0, -25], width: 7 },
    { from: [-12, -15], to: [12, -15], width: 9 },
    { from: [0, -23], to: [-31, -37], width: 4 },
    { from: [0, -23], to: [33, -38.5], width: 4 },
    { from: [-27, -30], to: [-27, -60], width: 3 },
    { from: [-27, -60], to: [-34, -62], width: 3 },
    // Round the two wings behind the house, and out of the court between them to the pavilion.
    { from: [-27, -60], to: [-27, -72.5], width: 3 },
    { from: [-27, -72.5], to: [0, -72.5], width: 3 },
    { from: [27, -45], to: [27, -72.5], width: 3 },
    { from: [27, -72.5], to: [0, -72.5], width: 3 },
    { from: [0, -70], to: [0, -72.5], width: 3.5 },
  ],
};
const on = (x, z) => landFloor(land, x, z);

// ---- The tunnels: each a run of cells under the mesa, from a hidden door in the cellar to a shaft under a house.
const shaftAt = (id) => {
  const h = house(id);
  const [sx, sz] = SHAFTS[h.plan];
  return [h.at[0] + sx, h.at[1] + sz];
};
const cell = ([x, z]) => ({ rect: [x - 0.55, z - 0.55, x + 0.55, z + 0.55], shaft: true });
const door = (k) => [H[0] + CELLAR_DOORS[k][0], H[1] + CELLAR_DOORS[k][1]];
const W = 0.9; // half a tunnel's width
const [gx, gz] = shaftAt('gate');
const [sx, sz] = shaftAt('stable');
const [bx, bz] = shaftAt('baths');
const [cx, cz] = shaftAt('chapel');
const [px, pz] = shaftAt('pavilion');
const [south, west, east, north] = [door('south'), door('west'), door('east'), door('north')];
const MOUTH = -84.6; // the north tunnel comes out of the cliff here, over the canyon
const BRANCH = -66; // where the chapel's tunnel leaves the north one
const tunnels = {
  south: [{ rect: [south[0] - W, south[1], south[0] + W, gz + W] }, { rect: [south[0] + W, gz - W, gx - 0.55, gz + W] }, cell([gx, gz])],
  west: [{ rect: [sx - W, west[1] - W, west[0], west[1] + W] }, { rect: [sx - W, sz + 0.55, sx + W, west[1] - W] }, cell([sx, sz])],
  east: [{ rect: [east[0], east[1] - W, bx + W, east[1] + W] }, { rect: [bx - W, bz + 0.55, bx + W, east[1] - W] }, cell([bx, bz])],
  north: [{ rect: [north[0] - W, MOUTH, north[0] + W, north[1]] }, { rect: [north[0] + W, pz - 0.55, px - 0.55, pz + 0.55] }, cell([px, pz])],
  chapel: [{ rect: [cx - W, BRANCH - W, north[0] - W, BRANCH + W] }, { rect: [cx - W, cz + 0.55, cx + W, BRANCH - W] }, cell([cx, cz])],
};
const cells = Object.values(tunnels).flat();
land.tunnels = cells.map((c) => ({ ...c, y0: FLOOR, y1: ROOF })); // for the picture: where the timbers go
const slab = (r, y0, y1, mat, more = {}) => ({ at: [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], size: [r[2] - r[0], y1 - y0, r[3] - r[1]], y: y0, mat, ...more });
const dug = [];
{
  const T = 0.5; // a tunnel's wall
  // Walls stand wherever a cell's rim is not another cell, the cellar, or the open air at the cliff.
  const free = [...cells.map((c) => c.rect), BODY, [north[0] - W, MOUTH - 1, north[0] + W, MOUTH]];
  const done = [];
  for (const c of cells) {
    dug.push(slab(c.rect, FLOOR - 0.4, FLOOR, 'ground'));
    if (!c.shaft) dug.push(slab(c.rect, ROOF - 0.1, ROOF, 'rock'));
    const ring = [c.rect[0] - T, c.rect[1] - T, c.rect[2] + T, c.rect[3] + T];
    for (const r of cut(ring, [...free, ...done])) dug.push(slab(r, FLOOR - 0.4, ROOF, 'rock'));
    done.push(ring);
  }
}

// ---- Rails and low walls: where the land ends in air. Each with the air over it, so nobody jumps onto one.
const edges = [];
const lowWall = (r, y, mat = 'stone', high = 0.9) => {
  edges.push(slab(r, y, y + high, mat));
  edges.push(slab(r, y + high, y + high + 0.75, mat, { how: 'air' }));
};
/** A hand rail along x = c (axis "z") or z = c (axis "x") from a0 to a1, in pieces that follow the ground. */
const rail = (axis, c, a0, a1, inner) => {
  const n = Math.max(1, Math.ceil((a1 - a0) / 3));
  for (let k = 0; k < n; k++) {
    const u0 = a0 + ((a1 - a0) * k) / n;
    const u1 = a0 + ((a1 - a0) * (k + 1)) / n;
    const ys = [u0 + 0.01, (u0 + u1) / 2, u1 - 0.01].map((u) => (axis === 'z' ? on(c + inner * 0.3, u) : on(u, c + inner * 0.3))).filter((y) => y !== null);
    const y0 = Math.min(...ys);
    const high = Math.max(...ys) - y0 + 1.0;
    const r = axis === 'z' ? [c - 0.05, u0, c + 0.05, u1] : [u0, c - 0.05, u1, c + 0.05];
    edges.push(slab(r, y0, y0 + high, 'wood', { how: 'rail' }));
    edges.push(slab(r, y0 + high, y0 + high + 0.7, 'wood', { how: 'air' }));
  }
};
// The mountain path's open side, with a gap where the rail has gone over the edge.
rail('z', -38.95, 100, 112, 1);
rail('z', -38.45, 89.5, 100, 1);
rail('z', -38.45, 76, 86, 1);
rail('z', -38.45, 70.5, 76, 1);
rail('z', -39.95, 65.5, 70.5, 1);
rail('x', 70.55, -40, -38.5, -1);
// The ledge at the slot's mouth, and the bridge.
rail('x', 18.05, -8, -3, 1);
rail('x', 18.05, 3, 8, 1);
edges.push(slab([-3, -4, 3, 18], TOP - 0.4, TOP, 'planks'));
for (const s of [-1, 1]) {
  edges.push(slab([s * 2.95 - 0.05, -4, s * 2.95 + 0.05, 18], TOP, TOP + 1.05, 'wood', { how: 'rail' }));
  edges.push(slab([s * 2.95 - 0.05, -4, s * 2.95 + 0.05, 18], TOP + 1.05, TOP + 1.8, 'wood', { how: 'air' }));
}
// The mesa's rim: a low stone wall all the way round, open at the bridge.
{
  const T = 0.5; // it stands just outside the walked ground, its foot in the rock
  const done = [];
  for (const r of MESA) {
    const ring = [r[0] - T, r[1] - T, r[2] + T, r[3] + T];
    for (const p of cut(ring, [...MESA, [-3, -5, 3, 18], ...done])) {
      edges.push(slab(p, TOP - 0.6, TOP + 0.9, 'stone'));
      edges.push(slab(p, TOP + 0.9, TOP + 1.65, 'stone', { how: 'air' }));
    }
    done.push(ring);
  }
}
// The window in the cliff at the north tunnel's end.
lowWall([north[0] - W, MOUTH, north[0] + W, MOUTH + 0.3], FLOOR, 'rock', 0.95);

// ---- The forecourt: a fountain in the middle of the drive.
const FOUNT = [0, -15];
const court = [];
for (const [dx, dz, w, d] of [[0, -2.3, 5, 0.4], [0, 2.3, 5, 0.4], [-2.3, 0, 0.4, 4.2], [2.3, 0, 0.4, 4.2]]) court.push({ at: [FOUNT[0] + dx, FOUNT[1] + dz], size: [w, 0.62, d], y: TOP, mat: 'stone' });
court.push({ at: FOUNT, size: [4.2, 0.4, 4.2], y: TOP, mat: 'water' });
court.push({ at: FOUNT, size: [1.0, 1.5, 1.0], y: TOP, mat: 'stone' });
court.push({ at: FOUNT, size: [1.7, 0.16, 1.7], y: TOP + 1.5, mat: 'stone' });
court.push({ at: FOUNT, size: [0.4, 0.9, 0.4], y: TOP + 1.66, mat: 'stone' });

// ---- The terrace behind the house (Virgil, AD's garden, `SOLID` in assets/models/queen/terrace.js; drawn there, so `hid` here). The two straw butts are the only real cover.
const terrace = [
  [-13.4, -80.95, 1.7, 0.48, 0.5, 'stone'], [13.6, -80.95, 1.7, 0.48, 0.5, 'stone'], [25.3, -80.95, 1.7, 0.48, 0.5, 'stone'], // the benches
  [38.4, -57.0, 0.5, 0.46, 1.7, 'wood'], // the archers' bench
  [-25.05, -79.925, 1.7, 0.4, 0.95, 'wood'], [-25.05, -78.525, 1.7, 0.4, 0.95, 'wood'], // the glass frames
  [32.5, -76.3, 1.24, 1.55, 0.3, 'hay'], [35.6, -76.4, 1.24, 1.55, 0.3, 'hay'], // the butts
  [10.7, -78.4, 0.44, 1.0, 0.44, 'stone'], [-8.7, -83.2, 0.5, 1.3, 0.5, 'wood'], [-16.3, -77.95, 0.3, 1.8, 0.3, 'wood'], // the sundial, the telescope, the scarecrow
].map(([x, z, w, h, d, mat]) => ({ at: [x, z], size: [w, h, d], y: TOP, mat, how: 'hid' }));

const inHotel = (x, z, y, more = {}) => ({ in: 'hotel', at: [x, z], y, ...more });
const { BF, G, F1, F2 } = HOTEL;

export default {
  id: 'canyon-queen',
  name: 'The Canyon Queen',
  brief: "Rook was never a colonel. He has taken the whole hotel, kept the best rooms for himself and locked them. Every key in the house leads to another, and the first one hangs in the gatehouse by the bridge. The front door is not the only way in.",
  sky: 'mansion',
  queen: true, // Virgil, AD's land, bridge and small houses round it (assets/models/queen/queen.js)
  // For the ear alone (src/audio/sound.js): where the air changes, after Hank, SD's table of 2026-12-27.
  sounds: ['wave-4-hotel', 'wave-9-bosses/boss_whistle', 'wave-9-bosses/boss_sabre', 'wave-9-bosses/boss_cut', 'wave-16-ways/page_turn'], // this level's own set of sound: fetched when it starts, not with the first load
  air: {
    slot: [[-33.5, 70.5, 2.5, 79], [-6.5, 26, 6.5, 70.5]], // the cleft and the slot: the wind squeezed
    bridge: [[-3, -4, 3, 18]],
    // The paving (Virgil, AD), where a boot rings: the ring round the fountain [x, z, r] and the drive; behind the house the rim walk with its two ends, and the flags in the court.
    stone: [
      [0, -15, 8], [-3, -27, 3, -4],
      [-29.5, -83.4, 29.5, -81.5], [-29.5, -81.5, -27.7, -75], [27.7, -81.5, 29.5, -75],
      [-1.2, -69.4, 1.2, -65], [-2.8, -65, 2.8, -59.5], [-11.4, -60.4, -2.8, -58], [2.8, -61.7, 6.6, -60.1],
    ],
    calm: [[-45, -73, 45, -15], [-29, -15, 29, -9], [-25, -79, 25, -73]], // on the mesa, more than 5 m from a rim: no gusts
    under: { rect: [-50, -84.7, 50, -4], below: TOP - 0.5 }, // under the mesa's top: the cellar inside `cellar`, a tunnel elsewhere
    cellar: [-23, -56, 23, -30],
    window: [0, -84.4], // the north tunnel's end, open to the canyon
    fountain: [FOUNT[0], TOP + 0.6, FOUNT[1]],
    clock: [8.6, TOP + 2.1, -34.4], // the long-case clock in the lobby (the plan draws it)
    house: [-23, -56, 23, -30], // the clock is heard under this roof only
    // Where the works of the house are heard from (the plan draws them, src/data/grand.js): each a hand's width clear of what it is in.
    engine: [15.6, 18.3, -39.2],
    pond: [17, 21.9, -62.9],
    hearths: [[8.15, 21.2, -41.4], [9.8, 29.1, -36.6], [19.1, 25.6, -36.5]], // the lobby, the colonel's rooms, the smoking lounge
    billiard: [10.6, 25, -37.8, 13.4, 25.87, -36.3], // the billiard table, for its balls
  },
  seed: 1884,
  par: 1080,
  bounds: [-64, -92, 64, 112],
  spawn: { at: [-36, 106], y: 8, yaw: 0 }, // at the foot of the path, looking up it
  front: { at: [2.2, 27], y: 21.9, yaw: 8, pitch: 9 }, // out of the slot: the bridge and the house
  song: 'song_canyon_queen',
  goal: { type: 'boss', enemy: 'rook', said: "Runs at you with his sabre, in a straight line. Step aside." },
  parts: [
    { said: 'Go up the path. The hotel lies beyond the rocks', done: { at: [-8, -10, 8, 24] } },
    { said: 'The house is locked. The gatekeeper, right behind the bridge, has the key', done: [{ key: 'brass' }, { at: BODY }] },
    { said: 'Go into the hotel', done: { at: BODY } },
    { said: 'Who has the key to the vault? Look in the guest book, on the desk in the reception', done: [{ pull: 'book' }, { key: 'silver' }] },
    { said: 'Deacon Sloane has it. He is in the chapel, out behind the house to the north-west', done: { key: 'silver' } },
    { said: 'The vault is in the cellar, at its east end. A hatch in the chapel leads down there too', done: { open: 'hotel-cage' } },
    { said: 'The gold key lies by the safe. It is the key to the ballroom', done: { key: 'gold' } },
    { said: 'Captain Lorne has locked himself in the ballroom, on the first floor in the west. He has the colonel’s key', done: { key: 'iron' } },
    { said: 'The colonel’s rooms are on the second floor, in the east', done: { open: 'hotel-suite' } },
  ],
  pulls: [{ id: 'book', in: 'hotel', at: [-6.66, 4.9], y: G + 1.2, text: 'Read the guest book', sound: 'page' }],
  land,
  scatter: { sage: 260, chamisa: 90, grass: 520 },
  houses: [
    ...houses,
    // What only stands on the ground (src/data/camps.js): the coach that brought the guests, by the bridge's end; casks in the great cellar
    { id: 'coach', plan: 'coach', at: [9.0, -9.6], front: 's', y: TOP },
    { id: 'casks', plan: 'cask-lanes', at: [-13.6, -50.4], front: 's', y: TOP - 3.2 },
  ],
  boxes: [...dug, ...edges, ...court, ...terrace],

  props: [
    // On the path: a wagon that came no farther, what fell off it.
    { kind: 'wagon', at: [-35.2, 79.5], y: on(-35.2, 79.5), rot: 90 },
    { kind: 'crate', at: [-36.9, 81.6], y: on(-36.9, 81.6) + 0.05 },
    { kind: 'barrel', at: [-34.4, 96.5], y: on(-34.4, 96.5) + 0.05 },
    { kind: 'lantern', at: [-34.1, 74.6], y: 11.02 },
    { kind: 'crate', at: [-20.5, 71.4], y: on(-20.5, 71.4) + 0.05 },
    { kind: 'crate', at: [-19.5, 71.5], y: on(-19.5, 71.5) + 0.05 },
    { kind: 'barrel', at: [-9.4, 74.7], y: on(-9.4, 74.7) + 0.05 },
    { kind: 'lantern', at: [-2.0, 74.2], y: 15.02 }, // a good metre from the rock, or it burns a white disc on it
    { kind: 'lantern', at: [2.1, 48], y: on(2.1, 48) + 1.9 },
    { kind: 'lantern', at: [-2.1, 33], y: on(-2.1, 33) + 1.9 },
    // The ledge and the bridge's two ends.
    { kind: 'crate', at: [6.2, 22.6] },
    { kind: 'crate', at: [7.15, 22.7] },
    { kind: 'barrel', at: [-6.6, 22.9] },
    { kind: 'lamppost', at: [-3.6, 19.0] },
    { kind: 'lamppost', at: [3.6, 19.0] },
    { kind: 'lamppost', at: [-3.6, -5.2] },
    { kind: 'lamppost', at: [3.6, -5.2] },
    // The forecourt: the drive's lamps, a wagon being unloaded, things to stand behind.
    { kind: 'lamppost', at: [-5.5, -22.5] },
    { kind: 'lamppost', at: [5.5, -22.5] },
    { kind: 'lamppost', at: [-18, -24.5] },
    { kind: 'lamppost', at: [18, -24.5] },
    { kind: 'wagon', at: [-11.5, -17.5] },
    { kind: 'crate', at: [-9.0, -19.6] },
    { kind: 'crate', at: [-8.0, -19.4] },
    { kind: 'crate', at: [-8.5, -19.5], y: TOP + 0.9 },
    { kind: 'barrel', at: [-13.4, -20.4] },
    { kind: 'barrel', at: [11.6, -21.5] },
    { kind: 'barrel', at: [12.4, -21.9] },
    { kind: 'crate', at: [14.0, -14.0], holds: 'ammo-revolver' },
    { kind: 'cart', at: [-5.0, -9.5] },
    // By the stable: hay, a trough, a rail to tie a horse to.
    { kind: 'trough', at: [-29.5, -39.0], rot: 90 },
    { kind: 'hitch', at: [-36.5, -33.6] },
    { kind: 'hay', at: [-30.8, -33.2] },
    { kind: 'hay', at: [-30.6, -34.1] },
    { kind: 'barrel', at: [-44.8, -35.0] },
    // Behind the hotel: the kitchen's yard, and the way to the pavilion.
    { kind: 'crate', at: [-8.6, -57.2] },
    { kind: 'barrel', at: [8.4, -57.1] },
    { kind: 'barrel', at: [9.2, -57.3] },
    { kind: 'lamppost', at: [-6, -64] },
    { kind: 'lamppost', at: [6, -64] },
    { kind: 'lamppost', at: [28, -52] },
    { kind: 'lamppost', at: [-27, -58] },
    // The turnout at the foot of the path, the lookout's camp, and what stands in the bays along the way.
    { kind: 'hitch', at: [-30.9, 104.0] },
    { kind: 'trough', at: [-30.0, 108.0], rot: 90 },
    { kind: 'campfire', at: [-31.6, 106.2] },
    { kind: 'bedroll', at: [-30.4, 105.6] },
    { kind: 'tent', at: [-35.6, 67.4] },
    { kind: 'campfire', at: [-38.0, 68.9] },
    { kind: 'bedroll', at: [-38.8, 67.5] }, // its pillow clear of the sand at the wall (Virgil, AD's road)
    { kind: 'crate', at: [-34.3, 69.7] },
    { kind: 'barrel', at: [-34.2, 66.2] },
    { kind: 'crate', at: [-20.2, 78.2] },
    { kind: 'crate', at: [-19.2, 78.3] },
    { kind: 'barrel', at: [-17.7, 78.1] },
    { kind: 'tree', at: [5.3, 47.6] },
    { kind: 'crate', at: [3.5, 44.8] },
    { kind: 'barrel', at: [5.7, 45.0] },
    { kind: 'cactus', at: [-5.6, 31.0] },
    { kind: 'crate', at: [-5.5, 34.9] },
    { kind: 'lantern', at: [-3.0, 34.8], y: 19.02 },
    // The mesa: trees along the drive and round the houses, cactus and rock at the rim, a water tower, a corral,
    // benches by the fountain, what a hotel leaves standing about.
    { kind: 'tree', at: [-7.6, -8.6] },
    { kind: 'tree', at: [-8.0, -21.5] },
    { kind: 'tree', at: [8.0, -21.5] },
    { kind: 'tree', at: [-14, -25.2] },
    { kind: 'tree', at: [14, -25.2] },
    { kind: 'tree', at: [-46, -19] },
    { kind: 'tree', at: [-45, -61] },
    { kind: 'tree', at: [46, -21] },
    { kind: 'tree', at: [45.5, -66] },
    { kind: 'tree', at: [-23, -80.5] },
    { kind: 'tree', at: [22, -81] },
    { kind: 'tree', at: [-30, -13.5] },
    { kind: 'tree', at: [28, -14.5] },
    { kind: 'tree', at: [25, -63] },
    { kind: 'tree', at: [-26.5, -52] },
    { kind: 'tree', at: [9.5, -74.5] },
    { kind: 'tree', at: [-7.4, -67.6] }, // in the court behind the house
    { kind: 'tree', at: [7.6, -63.6] }, // two metres north of where it stood: off the paved path to the winter garden's door (Virgil, AD)
    { kind: 'cactus', at: [-47.2, -33] },
    { kind: 'cactus', at: [47.4, -52] },
    { kind: 'cactus', at: [-12, -81.4] },
    { kind: 'cactus', at: [38, -71] },
    { kind: 'cactus', at: [-46.5, -73.5] },
    { kind: 'cactus', at: [31, -7] },
    { kind: 'rock', at: [-44, -14.5], size: [3.2, 1.6, 2.6] },
    { kind: 'rock', at: [43.5, -74], size: [4, 2.2, 3] },
    { kind: 'rock', at: [-47, -67], size: [2.6, 1.4, 3.2] },
    { kind: 'rock', at: [46.5, -30], size: [2.4, 1.3, 2.2] },
    { kind: 'rock', at: [19, -78], size: [3, 1.5, 2.4] },
    { kind: 'rock', at: [-27, -6.6], size: [2.2, 1.2, 2] },
    { kind: 'watertower', at: [-45, -51] },
    { kind: 'fence', at: [-27.5, -30.5], size: [7, 1.1, 0.12] },
    { kind: 'fence', at: [-24, -34], size: [0.12, 1.1, 7] },
    { kind: 'well', at: [30, -32] },
    { kind: 'privy', at: [46.6, -43] },
    { kind: 'wagon', at: [-11.5, -11.2], rot: 20 },
    { kind: 'cart', at: [25.5, -26.2] },
    { kind: 'hay', at: [-46.4, -37.5] },
    { kind: 'crate', at: [9.8, -26.2] },
    { kind: 'crate', at: [10.8, -26.3] },
    { kind: 'barrel', at: [-9.6, -26.2] },
    { kind: 'barrel', at: [24.2, -8.2] },
    { kind: 'lamppost', at: [-6.5, -15] },
    { kind: 'lamppost', at: [6.5, -15] },
    { kind: 'lamppost', at: [-20, -26.3] },
    { kind: 'lamppost', at: [20, -26.3] },
    { kind: 'lamppost', at: [-32, -62] },
    { kind: 'lamppost', at: [0, -70.5] },
    // In the tunnels: a lamp at every turn, and what was left down there.
    { kind: 'lantern', at: [south[0] - 0.7, -20], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [gx - 1.6, gz - 0.75], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [-33, west[1] - 0.75], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [sx + 0.75, sz + 3], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [33, east[1] - 0.75], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [bx - 0.75, bz + 4], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [-0.75, -62], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [0.75, -72], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [-16, BRANCH + 0.75], y: FLOOR + 1.7 },
    { kind: 'lantern', at: [cx + 0.75, -71], y: FLOOR + 1.7 },
    { kind: 'crate', at: [south[0] + 0.4, -24.5], y: FLOOR, holds: 'ammo-shotgun' },
    { kind: 'barrel', at: [-28.5, west[1] + 0.5], y: FLOOR },
    { kind: 'crate', at: [38.2, east[1] + 0.4], y: FLOOR, holds: 'tonic' },
    { kind: 'barrel', at: [-8.5, BRANCH - 0.5], y: FLOOR },
    { kind: 'crate', at: [0.4, -81.2], y: FLOOR, holds: 'ammo-longrifle' },
  ],

  horses: [
    { id: 'yours', at: [-34.6, 108.3], deg: 300, y: 8 }, // the horse he rode up on
    { id: 'dun', at: [-36.5, -32.2], deg: 0, tied: [-36.5, TOP + 1.0, -33.6] },
    { id: 'black', at: [-27.8, -39.4], deg: 80 },
  ],

  enemies: [
    // The path: one man in the cleft, who looks down it to the first corner.
    { id: 'cleft', type: 'gunman', at: [-9, 73], y: on(-9, 73), face: 90 },
    // The bridge's far end and the gatehouse.
    { id: 'bridge', type: 'gunman', at: [-1.6, -7.5], face: 180, leash: 7 },
    { id: 'gate', type: 'gunman', name: 'Lyle Fenn', bounty: 60, post: 'gate/guard', leash: 4, keeps: true, carries: 'key-brass' },
    // The forecourt, the veranda and the balcony over it.
    { id: 'court', type: 'gunman', at: [6, -18], face: 180, patrol: [[-6, -19], [-6, -11], [6, -11]] },
    { id: 'steps', type: 'shotgunner', post: 'hotel/steps', leash: 6, keeps: true },
    { id: 'porch', type: 'gunman', post: 'hotel/porch west', leash: 6, keeps: true },
    { id: 'balcony', type: 'rifleman', post: 'hotel/balcony east', hold: true },
    // The small houses.
    { id: 'groom', type: 'gunman', post: 'stable/groom' },
    { id: 'bather', type: 'gunman', post: 'baths/pool' },
    { id: 'bell', type: 'rifleman', post: 'chapel/bell', hold: true },
    { id: 'sloane', type: 'shotgunner', name: 'Deacon Sloane', bounty: 120, in: 'chapel', at: [0, -4.2], y: UNDER.floor, face: 180, leash: 5, keeps: true, carries: 'key-silver' },
    { id: 'pews', type: 'gunman', post: 'chapel/aisle', leash: 5, keeps: true },
    { id: 'view', type: 'gunman', post: 'pavilion/view' },
    // The ground floor: the reception, the stairs, the dining room and the kitchen, the saloon, the office.
    // A man of a room keeps to his room and its door (a short leash): the lobby is open through three floors, and
    // with the usual 16 m the men of two floors came down into it together (the bot's playtest, 2026-12-27).
    { id: 'lobby', type: 'gunman', post: 'hotel/lobby', leash: 7, keeps: true },
    { id: 'dealer', type: 'gunman', post: 'hotel/cards', leash: 8, keeps: true },
    { id: 'stairs', type: 'shotgunner', post: 'hotel/stairs', leash: 7, keeps: true },
    { id: 'diner', type: 'gunman', post: 'hotel/dining', leash: 8, keeps: true },
    { id: 'cook', type: 'shotgunner', post: 'hotel/kitchen', leash: 8, keeps: true },
    { id: 'barman', type: 'gunman', post: 'hotel/bar', leash: 8, keeps: true },
    { id: 'clerk', type: 'gunman', post: 'hotel/office', leash: 8, keeps: true },
    // The galleries and the floors of rooms.
    { id: 'gallery', type: 'rifleman', post: 'hotel/gallery west', leash: 6, keeps: true },
    { id: 'first', type: 'gunman', post: 'hotel/first east', leash: 7, keeps: true },
    // The ballroom, locked: the captain, one who drinks with him, and one with a rifle on the band's balcony over them.
    { id: 'lorne', type: 'shotgunner', name: 'Captain Lorne', bounty: 160, post: 'hotel/ballroom', leash: 7, keeps: true, carries: 'key-iron' },
    { id: 'guest', type: 'gunman', in: 'hotel', at: [-20.2, 9.4], y: F1, face: 90, leash: 7, keeps: true },
    { id: 'fiddler', type: 'rifleman', post: 'hotel/band', hold: true }, // on the band's balcony, over the dance floor
    { id: 'gambler', type: 'gunman', post: 'hotel/games', leash: 7, keeps: true },
    { id: 'smoker', type: 'shotgunner', post: 'hotel/lounge', leash: 7, keeps: true },
    { id: 'sleeper', type: 'gunman', post: 'hotel/first west', leash: 7, keeps: true },
    { id: 'upstairs', type: 'gunman', post: 'hotel/second hall', leash: 7, keeps: true },
    { id: 'guard', type: 'shotgunner', post: 'hotel/suite door', leash: 5, keeps: true },
    { id: 'roof', type: 'rifleman', post: 'hotel/roof', hold: true },
    { id: 'lookout', type: 'gunman', post: 'hotel/tower', hold: true }, // in the tower room, over the hatch down to the colonel
    // Behind the house (Robin, 2026-12-27: "fill it with enemies"): the library and the rooms shut up behind it,
    // the winter garden, the court between the wings, a rifle on the west wing's roof.
    { id: 'librarian', type: 'gunman', post: 'hotel/library', leash: 8, keeps: true },
    { id: 'bookman', type: 'shotgunner', post: 'hotel/reader', leash: 6, keeps: true },
    { id: 'hider', type: 'gunman', post: 'hotel/shut', hold: true },
    { id: 'gardener', type: 'gunman', post: 'hotel/garden', leash: 8, keeps: true },
    { id: 'palms', type: 'gunman', post: 'hotel/palms', leash: 6, keeps: true },
    { id: 'yard', type: 'gunman', at: [2.4, -66.6], face: 0, leash: 10, patrol: [[-6.5, -66], [-6.5, -59.5], [6.5, -59.5], [6.5, -66]] },
    { id: 'wingroof', type: 'rifleman', post: 'hotel/west roof', hold: true },
    // The cellar and the tunnels.
    { id: 'wine', type: 'gunman', post: 'hotel/wine', leash: 9, keeps: true },
    { id: 'boiler', type: 'shotgunner', post: 'hotel/boiler', leash: 9, keeps: true },
    { id: 'keeper', type: 'gunman', post: 'hotel/stores', leash: 9, keeps: true },
    { id: 'vault', type: 'shotgunner', post: 'hotel/strongroom', hold: true }, // behind the bars, with the key
    { id: 'mole', type: 'gunman', at: [south[0], -16], y: FLOOR, face: 180, hold: true },
    { id: 'digger', type: 'gunman', at: [-12, BRANCH], y: FLOOR, face: 270, hold: true },
    // The colonel, in his rooms on the second floor, and the man he keeps by him.
    { id: 'aide', type: 'gunman', post: 'hotel/suite window' },
    { id: 'rook', type: 'boss', post: 'hotel/suite', name: 'Colonel Rook', bounty: 750, fight: 'sabre' },
  ],

  pickups: [
    { kind: 'ammo-revolver', at: [-34.6, 72.0] },
    { kind: 'ammo-rifle', at: [6.7, 21.2] },
    { kind: 'tonic', at: [-6.6, 21.6] }, // by the bridge, before the first real fight
    { kind: 'ammo-revolver', at: [-5.4, 21.4] },
    { kind: 'tonic', at: [13.0, -20.6] }, // behind the barrels on the drive
    { kind: 'tonic', in: 'gate', at: [-2.4, 1.0], y: UNDER.floor },
    { kind: 'weapon-marshal', in: 'gate', at: [-1.4, 2.2], y: UNDER.floor }, // the gatekeeper's own, and its rounds: whoever has got here has shot a good deal
    { kind: 'ammo-revolver', at: [15.4, -25.0] }, // at the veranda's foot
    { kind: 'ammo-revolver', at: [-12.5, -19.5] },
    { kind: 'ammo-shotgun', in: 'stable', at: [4.2, -3.4], y: UNDER.floor },
    { kind: 'tonic', in: 'stable', at: [-4.4, -1.4], y: UNDER.floor + 2.7 },
    { kind: 'canteen', in: 'baths', at: [3.6, 5.0], y: UNDER.floor },
    { kind: 'ammo-rifle', in: 'chapel', at: [0, -6.2], y: UNDER.floor },
    { kind: 'ammo-longrifle', in: 'chapel', at: [0.9, 6.1], y: UNDER.floor + 8.0 },
    { kind: 'canteen', in: 'pavilion', at: [-2.6, -2.4], y: UNDER.floor },
    // The hotel
    inHotel(-7.9, 5.6, G, { kind: 'tonic' }),
    inHotel(-8.2, 1.9, G, { kind: 'ammo-revolver' }), // behind the desk
    { kind: 'tonic', in: 'chapel', at: [-3.2, -5.6], y: UNDER.floor },
    inHotel(8.2, 4.0, G, { kind: 'weapon-heavy' }),
    inHotel(-21.0, 11.9, G, { kind: 'ammo-rifle' }),
    inHotel(-20.6, -7.6, G, { kind: 'canteen' }),
    inHotel(21.6, -0.2, G, { kind: 'ammo-shotgun' }),
    inHotel(20.4, -8.4, G, { kind: 'ammo-longrifle' }),
    inHotel(15.5, -12.0, G, { kind: 'tonic' }), // in the passage behind the bookcase
    inHotel(-16.0, -7.0, F1, { kind: 'ammo-revolver' }),
    inHotel(16.0, 7.5, F1, { kind: 'tonic' }),
    inHotel(-19.4, 3.4, F2, { kind: 'ammo-rifle' }), // on the band's balcony
    inHotel(11.0, -8.6, F2 - 1.8, { kind: 'ammo-shotgun' }), // on the east stairs' top landing
    inHotel(20.0, 4.4, F2, { kind: 'tonic' }),
    inHotel(6, -6, HOTEL.RF, { kind: 'ammo-rifle' }),
    inHotel(21.2, 10.0, HOTEL.RF, { kind: 'tonic' }), // in the tower room
    inHotel(-20.6, -14.4, G, { kind: 'ammo-revolver' }), // the library
    inHotel(-18.6, -24.4, G, { kind: 'tonic' }), // the shut rooms
    inHotel(-12.6, -21.2, G, { kind: 'ammo-longrifle' }),
    inHotel(18.6, -15.0, G, { kind: 'canteen' }), // the winter garden
    inHotel(-21.5, -15.0, F1, { kind: 'ammo-rifle' }), // on the west wing's roof
    // The cellar: the key to the ballroom lies by the safe, and he who has shut himself in there has the colonel's.
    inHotel(20.2, -4.6, BF, { kind: 'key-gold' }),
    inHotel(16.5, -10.2, BF, { kind: 'ammo-dynamite' }),
    inHotel(1.6, 7.0, BF, { kind: 'tonic' }),
    inHotel(-19.6, 7.2, BF, { kind: 'canteen' }),
    inHotel(11.4, 9.8, BF, { kind: 'ammo-shotgun' }),
  ],

  // Three gold stars (Robin, 2026-12-27), each hidden in a way of its own and with a hint (Robin, 2026-12-28; the ways:
  // src/sim/stars.js). The places and the hints are Wade, GD's.
  stars: [
    { with: 'bather', hint: 'He sits in the bath house, and he has not left his treasure outside.' },
    inHotel(8.2, 7.4, BF, { box: 'barrel', hint: 'One barrel in the wine cellar holds no wine. Its lid shines. Open it.' }),
    inHotel(0, 5.4, 9.9, { hangs: true, hint: 'In the great hall, higher than the big lamp. Look up from the stairs.' }),
  ],

  secrets: [
    { id: 'books', at: [H[0] + 17.5, H[1] - 12.05], size: [9, 1.3], y: TOP + G, name: 'The passage behind the bookcase' },
    { id: 'south', at: [south[0], -22], size: [1.8, 6], y: FLOOR, name: 'The tunnel to the gatehouse' },
    { id: 'west', at: [-31, west[1]], size: [6, 1.8], y: FLOOR, name: 'The tunnel to the stable' },
    { id: 'east', at: [31, east[1]], size: [6, 1.8], y: FLOOR, name: 'The tunnel to the bath house' },
    { id: 'window', at: [north[0], MOUTH + 2.2], size: [1.8, 4], y: FLOOR, name: 'The window in the cliff' },
    { id: 'chute', at: [H[0] + 24.4, H[1] + 1.7], size: [2.8, 0.9], y: FLOOR, name: 'The coal chute' },
    { id: 'shut', at: [H[0] - 17, H[1] - 23.6], size: [11, 6], y: TOP + G, name: 'The shut rooms' },
    { id: 'tower', at: [H[0] + 21.05, H[1] + 11.05], size: [3.2, 3.2], y: TOP + HOTEL.RF, name: 'The tower room' },
  ],
};
