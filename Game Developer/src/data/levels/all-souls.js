// All Souls: a graveyard as big as a town, six crypts in the face of a hill, a dungeon on two floors under it, and a cathedral on top.
// Robin, 2026-12-28: "A massive cemetary with catacombs. A massive cathedral and some smaller houses. Very dark and creepy", then "Focus
// on the cemetary level should be dark and scary. Good crypts and big dungeon." The names, the way through and every number are Wade, GD's
// ("mine"). What it is built of is in src/data/souls.js, with the heights and the map in words.
//
// The way: in at the gates, which fall shut; the gravedigger's key opens the founders' tomb, and under a lid lies the stair. West past the
// dead in their shelves to the chapel of bones and its lever; back east through the bars, past the coffins, down the well. South by the
// cells to the turnkey; west through the great hall and over the black water to the last gate; up the long stair into the cathedral. The
// organist's key opens the iron behind the altar, and down there the undertaker gets out of his coffins.

import { LAND, YARD_HOUSES, graveBoxes, COFFINS, HALL, LID, CHURCH, G, HILL, U, L, POOL, WATER, PELL, NAVE as F, EDGE, GATE } from '../souls.js';

const box = (x0, z0, x1, z1, y0, y1, mat, how) => ({ at: [(x0 + x1) / 2, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], y: y0, mat, ...(how ? { how } : {}) });
const UPPER = [-46, -63, 42, 4, U - 1, U + 4.4]; // anywhere on the upper floor of the dungeon

const boxes = [
  ...graveBoxes,
  // The wall round the yard: stone to the hip and iron over it; nobody goes over. The gates are in the south.
  ...[[-EDGE, 14, -EDGE + 0.5, GATE], [EDGE - 0.5, 14, EDGE, GATE], [-EDGE, GATE - 0.25, -2.9, GATE + 0.25], [2.9, GATE - 0.25, EDGE, GATE + 0.25]].flatMap((r) => [box(...r, G, G + 1.1, 'stone'), box(...r, G + 1.1, G + 6, 'iron', 'air')]),
  ...[-1, 1].map((s) => box(s * 2.5 - 0.5, GATE - 0.6, s * 2.5 + 0.5, GATE + 0.6, G, G + 4.4, 'stone')),
  // The road outside ends between the trees.
  box(-16, 111.6, 16, 112, G, G + 5, 'edge', 'air'), box(-16, GATE, -15.6, 112, G, G + 5, 'edge', 'air'), box(15.6, GATE, 16, 112, G, G + 5, 'edge', 'air'),
  // The terrace over the crypts: a low wall along its edge, open at the stair, and railings to the cathedral's towers.
  box(-EDGE, 13.4, -4, 13.8, HILL, HILL + 1.0, 'stone'), box(4, 13.4, EDGE, 13.8, HILL, HILL + 1.0, 'stone'),
  box(-EDGE, 13.4, -4, 13.8, HILL + 1.0, HILL + 3, 'stone', 'air'), box(4, 13.4, EDGE, 13.8, HILL + 1.0, HILL + 3, 'stone', 'air'),
  ...[-1, 1].flatMap((s) => [box(Math.min(s * 19.5, s * EDGE), -6.4, Math.max(s * 19.5, s * EDGE), -6.0, HILL, HILL + 1.1, 'stone'), box(Math.min(s * 19.5, s * EDGE), -6.4, Math.max(s * 19.5, s * EDGE), -6.0, HILL + 1.1, HILL + 6, 'iron', 'air'), box(s * EDGE - 0.25, -6, s * EDGE + 0.25, 14, HILL, HILL + 1.1, 'stone'), box(s * EDGE - 0.25, -6, s * EDGE + 0.25, 14, HILL + 1.1, HILL + 6, 'iron', 'air')]),
  // The grand stair's cheeks, with a lamp at each foot.
  ...[-1, 1].flatMap((s) => [box(s * 4.35 - 0.35, 14, s * 4.35 + 0.35, 25.6, G, G + 1.0, 'stone'), ...[0, 1, 2, 3, 4].map((i) => box(s * 4.35 - 0.35, 14, s * 4.35 + 0.35, 23.2 - i * 2.1, G + 1.0 + i * 1.2, G + 2.2 + i * 1.2, 'stone'))]),
  // The step up to the great doors.
  box(-3.4, -6, 3.4, -5, HILL, HILL + 0.2, 'stone'),
  // At the side of each open grave the earth out of it, and in it something to climb out by.
  { at: [-22.4, 63.1], size: [1.6, 0.7, 2.2], y: G, mat: 'ground', how: 'hid' }, { at: [17.6, 52.8], size: [1.6, 0.7, 2.2], y: G, mat: 'ground', how: 'hid' }, { at: [-35.2, 38.1], size: [1.6, 0.7, 2.2], y: G, mat: 'ground', how: 'hid' },
];

const at = (rect, y0, y1) => ({ at: [...rect, y0, y1] });
const lamp = (x, z, y) => ({ kind: 'lamppost', at: [x, z], y });

export default {
  id: 'all-souls',
  name: 'All Souls',
  brief: 'Lazarus Pell buries the whole county, and digs up most of it again. He keeps what they were buried with. Go in after dark, when he is home. Take a lantern.',
  sky: 'souls',
  seed: 1031,
  par: 1500,
  lantern: true,
  muffle: 5,
  sounds: ['wave-15-mine/lever_throw', 'wave-16-ways/bolt_draw', 'wave-13-wells/gate_open', 'wave-13-wells/gate_close', 'wave-16-ways/gate_chains', 'wave-19-all-souls'],
  // Where the four airs lie, and who is heard before he is seen (src/audio/sound.js, `graves`).
  ear: { graves: { face: 14, church: [-CHURCH.arms, CHURCH.end, CHURCH.arms, CHURCH.front], floor: F, vault: -70, low: 6, shuts: 'front-gate', stair: [26, G], organ: [0, F + 8, -8], organist: 'organist', turnkey: 'turnkey', gates: [[-38, G + 1.5, 14], [25, G + 1.5, 14], [38, G + 1.5, 14], [0, G + 1.5, GATE]] } },
  bounds: [-EDGE, -110, EDGE, 112],
  spawn: { at: [0, 104], y: G, yaw: 0 },
  front: { at: [-3, 80], y: G + 1.7, yaw: 2, pitch: 14 },
  // Robin, 2026-12-29: "The songs for all souls are all good. Can we use them in differebt places or sometjing?" Which where is mine: No Flowers
  // among the graves, Knock Twice under the ground, Evensong in the church once the organist is down (src/audio/sound.js, `songHere`).
  songs: { hill: 'song_all_souls_hill', crypt: 'song_all_souls_under', low: 'song_all_souls_under', hall: 'song_all_souls_under', nave: 'song_all_souls_church' },
  goal: { type: 'boss', enemy: 'pell', said: 'He goes into one coffin and comes out of another. Listen for the lid, and look for the light under it.' },
  water: { y: WATER },
  parts: [
    { said: 'Go in at the gates of All Souls.', done: at([-EDGE, 14, EDGE, GATE - 3], G - 2, HILL + 6) },
    { said: 'The gravedigger has the key to the founders’ tomb. His cottage is on the left, by the west wall.', done: [{ key: 'iron' }, at(UPPER.slice(0, 4), UPPER[4], UPPER[5])] },
    { said: 'Open the founders’ tomb. It is in the face of the hill, just left of the great stair.', done: [{ open: 'founders' }, at(UPPER.slice(0, 4), UPPER[4], UPPER[5])] },
    { said: 'Push the lid off the middle tomb. There is a stair under it.', done: [{ pull: 'lid' }, at(UPPER.slice(0, 4), UPPER[4], UPPER[5])] },
    { said: 'Go down.', done: at(UPPER.slice(0, 4), UPPER[4], UPPER[5]) },
    { said: 'Bars shut the way east. The lever is in the chapel of bones: go west past the dead, then north.', done: [{ pull: 'bones' }, { open: 'bars' }] },
    { said: 'The bars are up. Go east from the chapel, past the coffins, to the old well.', done: [at([22, -61, 41, -43], U - 1, U + 4), at([20, -61, 42, -3], L - 1, L + 4)] },
    { said: 'Take the stair down the well.', done: at([20, -61, 42, -3], L - 1, L + 1.2) },
    { said: 'The turnkey has the key to the last gate. His room is at the end of the cells.', done: { key: 'brass' } },
    { said: 'Go through the great hall to the far side, and over the black water.', done: [at([-44, -36, -26, -10], POOL - 1, L + 3), at([-41, -10, -24, 19], L - 1, L + 4)] },
    { said: 'Open the last gate with the turnkey’s key.', done: { open: 'last-gate' } },
    { said: 'Climb the long stair.', done: at([-20, -80, 20, -6], F - 0.6, F + 12) },
    { said: 'The organist has the key to the iron gate behind the altar. He plays in the loft over the great doors. Go up the west tower.', done: { key: 'gold' } },
    { said: 'Open the iron gate behind the altar.', done: { open: 'altar-gate' } },
  ],
  gates: [
    { id: 'front-gate', at: [0, GATE], y: G, width: 4, height: 3.4, along: 'x', open: true, look: 'iron', hint: 'It has shut behind you, and it will not move' },
    { id: 'founders', at: [-12, 13.7], y: G, width: 1.9, height: 2.5, along: 'x', locked: 'iron', stays: true, hint: 'The founders’ tomb. The gravedigger has the key, in his cottage by the west wall' },
    { id: 'lid', at: [(LID[0] + LID[2]) / 2, (LID[1] + LID[3]) / 2], y: G, width: LID[3] - LID[1], height: 0.95, deep: LID[2] - LID[0], along: 'z', locked: 'lid', stays: true, high: true, look: 'lid', sound: 'lid_drag', hint: 'The lid is loose. Push it from the foot of the tomb' },
    { id: 'miser', at: [12, 13.7], y: G, width: 1.9, height: 2.5, along: 'x', open: true, look: 'grate', sound: 'gate_chains', hint: 'It fell shut behind you. There must be a way to lift it from in here' },
    { id: 'bars', at: [-24, -52.2], y: U, width: 3.6, height: 2.9, along: 'z', locked: 'lever', stays: true, look: 'grate', sound: 'gate_chains', hint: 'Bars, down to the floor. The lever is in the chapel of bones' },
    { id: 'last-gate', at: [-23.6, 13.75], y: L, width: 3.5, height: 2.9, along: 'z', locked: 'brass', stays: true, look: 'iron', hint: 'The last gate. The turnkey has the key, in his room past the cells' },
    { id: 'great-doors', at: [0, -6.45], y: F, width: 3.4, height: 4.6, along: 'x', locked: 'bar', stays: true, hint: 'The great doors of All Souls. They are barred from inside' },
    { id: 'altar-gate', at: [0, -70.2], y: F + 1, width: 2.6, height: 2.6, along: 'x', locked: 'gold', stays: true, look: 'iron', hint: 'An iron gate, and a stair behind it. The organist has the key, up in the loft' },
  ],
  pulls: [
    { id: 'lid', at: [-12, 8.0], y: G + 0.8, text: 'Push the lid off', opens: ['lid'], sound: 'none' },
    { id: 'miser', at: [14.94, 8.4], y: G + 1.3, text: 'Pull the lever', opens: ['miser'], sound: 'lever', look: 'lever', face: 270 },
    { id: 'bones', at: [-35.5, -59.74], y: U + 1.75, text: 'Throw the lever', opens: ['bars'], sound: 'lever', look: 'lever', face: 0 },
    { id: 'bar', at: [1.2, -7.1], y: F + 1.3, text: 'Lift the bar from the doors', opens: ['great-doors'], sound: 'bolt' },
  ],
  land: LAND,
  houses: [{ id: 'under', plan: 'souls-under', at: [0, 0] }, { id: 'cathedral', plan: 'souls-cathedral', at: [0, 0] }, ...YARD_HOUSES],
  boxes,
  props: [
    // Few lamps, far apart: each is a place to get to.
    lamp(-3.6, 85, G), lamp(3.6, 66, G), lamp(-3.6, 50.4, G), lamp(-32.4, 52, G), lamp(32.4, 50.6, G), lamp(-5.6, 26, G), lamp(5.6, 26, G), lamp(-36, 20, G), lamp(28, 18.6, G),
    lamp(-6.6, 1, HILL), lamp(6.6, 1, HILL),
    { kind: 'wagon', at: [24.6, 60], y: G, rot: 84 }, { kind: 'cart', at: [-26.4, 66.8], y: G, rot: 70 },
    { kind: 'crate', at: [29.0, 66.4], y: G }, { kind: 'crate', at: [28.8, 65.4], y: G }, { kind: 'crate', at: [28.9, 65.9], y: G + 0.9 }, { kind: 'barrel', at: [-32.0, 63.6], y: G }, { kind: 'barrel', at: [27.4, 37.4], y: G }, { kind: 'crate', at: [7.6, 82.4], y: G },
    { kind: 'campfire', at: [21.4, 55.4], y: G },
  ],
  enemies: [
    // The yard. Two of them are not where a man would look.
    { id: 'gate1', type: 'gunman', at: [1.4, 72], y: G, face: 180, patrol: [[-0.6, 48, G]] },
    { id: 'yard1', type: 'rifleman', at: [-19, 47.4], y: G, face: 90 },
    { id: 'yard2', type: 'shotgunner', at: [22.6, 53.4], y: G, face: 90, patrol: [[8, 52.8, G]] },
    { id: 'grave1', type: 'gunman', at: [-9.4, 66.2], y: G, face: 90, lies: 6 },
    { id: 'grave2', type: 'gunman', at: [8.2, 42.6], y: G, face: 270, lies: 6 },
    { id: 'grave3', type: 'shotgunner', at: [-24.4, 55], y: G, face: 270, lies: 5 },
    { id: 'lodge', type: 'gunman', post: 'lodge/room', leash: 6, keeps: true },
    { id: 'digger', type: 'shotgunner', name: 'Jonah Creel', bounty: 90, post: 'cottage/room', leash: 5, keeps: true, carries: 'key-iron' },
    { id: 'maker', type: 'gunman', post: 'maker/room', leash: 6, keeps: true },
    { id: 'court1', type: 'gunman', at: [-26, 18.4], y: G, face: 90, patrol: [[-7.4, 18.6, G]] },
    { id: 'court2', type: 'shotgunner', at: [18, 18.2], y: G, face: 90, patrol: [[34, 18.4, G]] },
    { id: 'terrace', type: 'rifleman', at: [9.6, 11.6], y: HILL, face: 180, hold: true },
    // The soldiers' crypt: eight lie there, and two of them have boots on.
    { id: 'dead1', type: 'gunman', at: [-40.65, 10.2], y: G + 0.3, face: 270, lies: 3.6 },
    { id: 'dead2', type: 'shotgunner', at: [-35.35, 6.7], y: G + 0.3, face: 90, lies: 3 },
    // The upper dungeon.
    { id: 'hall1', type: 'gunman', at: [-14.2, -9.6], y: U, face: 180, wakes: 'coffin-hall', lies: 0.5 },
    { id: 'hall2', type: 'gunman', at: [-10, -9.0], y: U, face: 0 },
    { id: 'monks', type: 'shotgunner', at: [-31, -8.6], y: U, face: 270, patrol: [[-39, -8.4, U]] },
    { id: 'bone1', type: 'gunman', at: [-41.8, -14.6], y: U + 0.3, face: 270, lies: 4.4 },
    { id: 'bone2', type: 'gunman', at: [-36.4, -21.4], y: U + 0.3, face: 90, lies: 4 },
    { id: 'chapel1', type: 'shotgunner', at: [-35.4, -57.2], y: U, face: 180 },
    { id: 'chapel2', type: 'rifleman', at: [-29.0, -47.4], y: U, face: 90 },
    { id: 'chapel3', type: 'gunman', at: [-42.4, -56.0], y: U, face: 270, wakes: 'bones', lies: 0.5 },
    { id: 'store1', type: 'gunman', at: [-4.4, -50.2], y: U, face: 90 },
    { id: 'store2', type: 'shotgunner', at: [4.8, -55.4], y: U, face: 90 },
    { id: 'balcony', type: 'rifleman', at: [7.8, -40.8], y: U, face: 180, hold: true },
    { id: 'well1', type: 'gunman', at: [24.4, -46], y: U, face: 90 },
    { id: 'well2', type: 'gunman', at: [31.6, -49.4], y: L, face: 90 },
    { id: 'roof1', type: 'gunman', at: [34.4, -10], y: U, face: 0, lies: 6 },
    // The prison.
    { id: 'cell1', type: 'gunman', at: [23.1, -26.4], y: L + 0.3, face: 270, lies: 6.4 },
    { id: 'cell2', type: 'shotgunner', at: [40.9, -31.2], y: L + 0.3, face: 90, lies: 6 },
    { id: 'warder', type: 'gunman', at: [32, -20], y: L, face: 0, patrol: [[32.4, -34, L]] },
    { id: 'turnkey', type: 'shotgunner', name: 'Micah Grole', bounty: 130, at: [33.4, -5.2], y: L, face: 0, leash: 6, keeps: true, carries: 'key-brass' },
    // The great hall: they are at work.
    { id: 'great1', type: 'gunman', at: [-4.4, -30.2], y: L, face: 0 },
    { id: 'great2', type: 'shotgunner', at: [6.8, -23.6], y: L, face: 270, patrol: [[-6, -18.8, L]] },
    { id: 'great3', type: 'gunman', at: [12.8, -29.6], y: L, face: 180 },
    { id: 'great4', type: 'gunman', at: [-14.6, -31.4], y: L, face: 270 },
    { id: 'water1', type: 'rifleman', at: [-41.6, -33.4], y: L, face: 270 },
    { id: 'water2', type: 'gunman', at: [-34.6, -13.0], y: L, face: 0 },
    { id: 'last1', type: 'shotgunner', at: [-32, 9.6], y: L, face: 0 },
    { id: 'last2', type: 'gunman', at: [-27, 14.6], y: L, face: 90 },
    // The cathedral.
    { id: 'nave1', type: 'gunman', post: 'cathedral/nave' },
    { id: 'nave2', type: 'shotgunner', post: 'cathedral/aisle' },
    { id: 'cross1', type: 'gunman', post: 'cathedral/crossing' },
    { id: 'arm1', type: 'rifleman', post: 'cathedral/arm' },
    { id: 'choir1', type: 'gunman', post: 'cathedral/choir' },
    { id: 'organist', type: 'gunman', name: 'Edwin Thorne', bounty: 210, post: 'cathedral/organ', hold: true, carries: 'key-gold' },
    { id: 'pell', type: 'boss', name: 'Lazarus Pell', bounty: 1400, at: [0, -98.4], y: PELL, face: 180, fight: { kind: 'coffins', posts: COFFINS.map((q) => (q.face === 180 ? { at: [q.x, q.z + 0.95], y: PELL, face: 180 } : { at: [q.x - Math.sign(q.x) * 0.95, q.z], y: PELL, face: q.face })) } },
  ],
  // What happens once, in the dark (src/sim/night.js).
  frights: [
    { id: 'gates-shut', what: 'slam', when: at([-12, 70, 12, 82.5], G - 1, G + 4), at: [0, G + 1.5, GATE], shuts: 'front-gate', says: 'The gates have fallen shut' },
    { id: 'crows', what: 'crows', when: at([-12, 56, 6, 66], G - 1, G + 4), at: [-7.4, G + 7, 62] },
    { id: 'walker', what: 'ghost', when: at([-34, 36, -4, 50], G - 1, G + 4), from: [-16, G, 34], to: [-27, G, 27], time: 5 },
    { id: 'toll', what: 'bell', when: at([-14, 19, 14, 30], G - 1, G + 8), at: [-15.7, F + 22, -9.6] },
    { id: 'bride-dark', what: 'candles', when: at([-28.2, 5.8, -21.8, 11.4], G - 1, G + 3), rect: [-28.4, 5.4, -21.6, 13.4] },
    { id: 'bride-knock', what: 'knock', when: { fright: 'bride-dark' }, wait: 4.6, at: [-25, G + 0.7, 8.6] },
    { id: 'shut-in', what: 'slam', when: at([9, 6, 15, 9.6], G - 1, G + 3), at: [12, G + 1.2, 13.7], shuts: 'miser', says: 'The gate has come down behind you' },
    { id: 'coffin-hall', what: 'lid', when: at([-13.2, -8.4, -10.4, -3.4], U - 1, U + 3), at: [-14.2, U + 0.5, -11.2] },
    { id: 'monks-breath', what: 'breath', when: at([-27, -10.8, -23, -6.2], U - 1, U + 3), at: [-20, U + 1.5, -8.5] },
    { id: 'long-gallery', what: 'ghost', when: at([-41.2, -31, -36.6, -26], U - 1, U + 3), from: [-38.9, U, -43.6], to: [-38.9, U, -48.5], time: 4 },
    { id: 'bones-dark', what: 'candles', when: { pull: 'bones' }, wait: 0.8, rect: [-45, -62, -26, -45] },
    { id: 'store-knock', what: 'knock', when: at([-8, -57, 0, -47], U - 1, U + 3), at: [-6.6, U + 0.9, -57.6] },
    { id: 'cell-lid', what: 'breath', when: at([28, -37, 36, -33], L - 1, L + 3), at: [25, L + 1.4, -36] },
    { id: 'water-ghost', what: 'ghost', when: at([-34, -31.4, -29, -29.6], L - 1, L + 2), from: [-31, WATER, -19], to: [-41, WATER, -21], time: 7 },
    { id: 'stair-dark', what: 'candles', when: at([-2, -4, 2, 4], 9, 18), rect: [-2.4, -8, 2.4, 14] },
    { id: 'choir-toll', what: 'bell', when: { key: 'gold' }, wait: 1.5, at: [-15.7, F + 22, -9.6] },
  ],
  pickups: [
    { kind: 'weapon-oil', in: 'cottage', at: [-1.6, 0.6] },
    { kind: 'ammo-shotgun', in: 'lodge', at: [-3.4, 2.2] },
    { kind: 'ammo-oil', at: [-42.4, -33.0], y: L },
    { kind: 'ammo-revolver', at: [-2.4, 79], y: G },
    { kind: 'ammo-shotgun', in: 'lodge', at: [3.0, -0.6] },
    { kind: 'tonic', in: 'cottage', at: [2.8, 0.4] },
    { kind: 'ammo-revolver', in: 'maker', at: [-2.8, 1.6] },
    { kind: 'tonic', in: 'mason', at: [1.8, 1.4] },
    { kind: 'ammo-shotgun', in: 'mason', at: [2.2, -0.6] },
    { kind: 'canteen', at: [-40, 19], y: G },
    { kind: 'ammo-revolver', at: [-37.0, 6.2], y: G },
    { kind: 'ammo-rifle', at: [23.4, 8.2], y: G },
    { kind: 'tonic', at: [40.6, 11.6], y: G },
    { kind: 'ammo-revolver', at: [-8.4, 5.2], y: G },
    { kind: 'ammo-revolver', at: [-16.2, -9.6], y: U },
    { kind: 'tonic', at: [-35.4, -11.8], y: U },
    { kind: 'ammo-shotgun', at: [-38.6, -43.6], y: U },
    { kind: 'ammo-revolver', at: [-43.8, -59.6], y: U },
    { kind: 'tonic', at: [-27.2, -60.6], y: U },
    { kind: 'ammo-dynamite', at: [6.6, -47.0], y: U },
    { kind: 'ammo-revolver', at: [-2.0, -58.2], y: U },
    { kind: 'ammo-shotgun', at: [39.4, -59.4], y: U },
    { kind: 'canteen', at: [40.6, -9.0], y: U },
    { kind: 'ammo-revolver', at: [35.8, -56], y: L },
    { kind: 'tonic', at: [24.2, -16.2], y: L },
    { kind: 'ammo-rifle', at: [37.2, -19.4], y: L },
    { kind: 'ammo-shotgun', at: [37.0, -4.6], y: L },
    { kind: 'tonic', at: [16.6, -40.4], y: L },
    { kind: 'ammo-revolver', at: [-16.4, -17.6], y: L },
    { kind: 'ammo-longrifle', at: [-16.6, -40.6], y: L },
    { kind: 'tonic', at: [-39.8, 17.8], y: L },
    { kind: 'ammo-revolver', at: [-25.2, 3.4], y: L },
    { kind: 'ammo-shotgun', at: [5.8, 9.2], y: L },
    { kind: 'tonic', at: [-10.8, -16.4], y: F },
    { kind: 'ammo-revolver', at: [11.0, -29.6], y: F },
    { kind: 'ammo-rifle', at: [-18.6, -54.6], y: F },
    { kind: 'ammo-shotgun', at: [18.8, -45.4], y: F },
    { kind: 'tonic', at: [6.4, -72.4], y: F + 1 },
    { kind: 'ammo-revolver', at: [-6.4, -72.4], y: F + 1 },
    { kind: 'ammo-longrifle', at: [6.4, -78.8], y: F + 1 },
    { kind: 'tonic', at: [2.4, -86], y: PELL },
    { kind: 'ammo-revolver', at: [-8.8, -103.4], y: PELL }, { kind: 'ammo-shotgun', at: [8.8, -103.4], y: PELL },
  ],
  stars: [
    { at: [12, 6.7], y: G, box: 'trunk', hint: 'In the miser’s crypt, the first to the right of the great stair. He was buried with it. Mind the gate.' },
    { at: [38.6, -16.2], y: L + 0.05, hint: 'In the prison, in the last cell on the right. Its bars do not open, but the cell beside it has a hole in the wall.' },
    { at: [-14.4, -9.4], y: F + 15.5, hangs: true, hint: 'In the west tower of the cathedral, where the stair goes up to the organ. Look up past the bell rope, and shoot it down.' },
  ],
  secrets: [{ id: 'cell', at: [38.8, -16.6], size: [5.6, 4], y: L, name: 'The shut cell' }],
  scatter: {},
};
