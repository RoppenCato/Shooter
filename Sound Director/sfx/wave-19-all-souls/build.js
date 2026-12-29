#!/usr/bin/env node
// All Souls (level 9): a hill of graves at night, tombs, catacombs, a cathedral with an organist, an undertaker among his coffins. Built offline (Hank, SD, 2026-12-28; all "mine" until Robin has heard it).
//     node sfx\wave-19-all-souls\build.js [name ...]
//
// Robin, 2026-12-28, in Wade, GD's chat: "A massive cemetary with catacombs. A massive cathedral and some smaller houses. Very dark and creepy.", and later the same day: "Focus on the cemetary
// level should be dark and scary. Good crypts and big dungeon." The plan: ..\Game Developer\docs\plan-two-levels.md; the times: ..\Game Developer\src\data\night.js and bosses.js.
// Scary by what is really there and by how still it is before it: no whisper, no sting of music, nothing that sounds like a film's "boo" (Wade, GD). His gang plays at ghosts: the white figure
// is a man in a sheet, and that is what one hears. "Creepy, never cruel."
//
// Real recordings, all CC0 (which one is where: sfx\ref\README.md), none downloaded for this: a tomb's stone being moved, trees that squeak in the wind, a long creaking door, stones, drops,
// matches, a bottle breaking, petrol set alight, a crow, earth poured out, a man's breath. The great rooms and the low air are noise. The organ (organ_loft, organ_stop) is made by organ.js.
'use strict';
const P = require('../_parts.js'), { K, PRE, load, whole, even, clip, part, hit, thud, cloth, finish, line, ride, at, fold, wrap, spread, room } = P;
const OUT = 'work/sfx/wave-19-all-souls';
const TOMB = 'graves/bsb_0580.ogg', DOOR = 'graves/bsb_0306.ogg', YEWS = 'graves/yews_1051.flac', AIR = 'snow/bsb_1714.ogg';
// the rooms: the crypt and the catacombs (stone, near, 1.3 s), the cathedral (4 s, and its first answer comes late)
const crypt = (x, seed, db) => room(x, seed, 1500, 1900, 260, 45, db, 700), nave = (x, seed, db, extra) => room(x, seed, 4600, 2600, 260, 95, db, extra || 2600);
const drip = (i, r) => K.norm(K.shape(K.hp(K.rate(K.head(load(i % 2 ? 'ore/bsb_1387.ogg' : 'ore/bsb_1385.ogg'), 240 * r, 1, 24), r), 300), 0, 40, 110), 0);
const oldDoor = (from, len, rate, lp) => K.peak(K.lp(K.hp(part(DOOR, from, len, rate, len * 0.12, len * 0.3), 190), lp || 3000), 700, 4, 0.7);
const slab = (from, len, rate, lp) => K.norm(K.lp(K.peak(K.loshelf(K.hp(part(TOMB, from, len, rate, len * 0.12, len * 0.25), 60), 210, -8), 900, 6, 0.6), lp || 2600), 0);
const grit = (from, len, rate) => K.lp(K.hp(part('mine/bsb_1635.flac', from, len, rate, len * 0.2, len * 0.5), 400), 4200);
// a box of thin boards, shut on nothing: what makes a coffin a coffin is that it is hollow
const box = (i, r, len) => K.norm(K.peak(K.mix([[K.lp(hit('kenney/impactPlank_medium_00' + (i % 5) + '.ogg', len || 300, r, (len || 300) * 0.7), 2600), 0, 0], [K.lp(hit('rubberduck/wood_slam_0' + (1 + i % 4) + '.ogg', len || 300, r * 0.9, (len || 300) * 0.8), 1800), 1, -2]]), 185 * r / 0.7, 6, 1.2), 0);

// ================= the places =================
// The hill at night: wind in the yews that comes and goes, boughs that squeak on each other, and under it the same low air as on the snow's cliff, far quieter. No cricket: too late in the year.
function graves() {
  const LEN = 28000, f = 3500, yews = K.lp(K.hp(K.cut(load(YEWS), 500, LEN + f), 130), 3400), low = K.lp(K.hp(K.rate(K.cut(load(AIR), 2000, 20500), 0.64), 45), 300);
  const slow = [[0, -4], [4000, 0], [8000, -6], [12500, -1], [17500, -8], [22500, -2], [28000, -4], [31500, -0.5]];
  return K.norm(fold(ride(K.mix([[even(yews, -26), 0, 0], [even(clip(low, LEN + f), -26), 0, -1]], LEN + f), slow), LEN, f), -1);
}
// Under the hill: a draught that comes from deep in and goes back again, slowly, as if the place breathed (it is only the wind over some hole above); drops, each with the passage behind it.
function cata() {
  const LEN = 28000, f = 3000, r = K.rng(1951), L = [], deep = K.wobble(K.noise(LEN + f, 'brown', 1952), 0.3, 1.1, 1953), hollow = K.norm(K.lp(K.hp(K.peak(K.peak(deep, 96, 9, 2.2), 163, 8, 2.4), 70), 620), 0), air = K.lp(K.hp(K.rate(K.cut(load(AIR), 5000, 18000), 0.55), 140), 1300);
  const breath = [[0, -9], [3400, -1], [6800, -10], [10800, -2], [14400, -11], [18200, 0], [22000, -9], [25400, -3], [28000, -9], [31000, -2]];
  for (const [t, i, k, g] of [[700, 0, 0.8, 0], [2300, 1, 1.05, -7], [5200, 0, 0.8, -2], [6100, 1, 0.92, -9], [9700, 0, 0.82, -1], [11900, 1, 1.12, -8], [14300, 0, 0.8, -3], [15000, 0, 0.8, -8], [18800, 1, 0.95, -5], [20600, 0, 0.8, -1], [23400, 1, 1.05, -8], [25300, 0, 0.81, -3]]) L.push([drip(i, k), t + 60 * r(), g]);
  const drops = room(K.mix(L, LEN), 1955, 2200, 2400, 320, 70, -5, 2600);
  const bed = fold(ride(K.mix([[even(hollow, -27), 0, 0], [K.peak(even(clip(air, LEN + f), -27), 420, 5, 0.8), 0, 3]], LEN + f), breath), LEN, f);
  return K.norm(K.mix([[bed, 0, 0], [K.gain(wrap(drops, LEN), -K.toDb(K.peakOf(drops).peak) - 15), 0, 0]], LEN), -1);
}
// The old prison under it: lower, wider, wet. The same draught an octave down, black water that moves against a wall, a chain somewhere that has not hung still since they left.
function deep() {
  const LEN = 28000, f = 3000, r = K.rng(2221), L = [], floor = K.wobble(K.noise(LEN + f, 'brown', 2222), 0.35, 0.8, 2223), hum = K.norm(K.lp(K.hp(K.peak(K.peak(floor, 82, 9, 2.2), 123, 8, 2.4), 60), 520), 0), air = K.peak(K.lp(K.hp(K.rate(K.cut(load(AIR), 9000, 14500), 0.45), 130), 1000), 330, 6, 0.8), water = K.lp(K.hp(spread(K.rate(load('lake/bsb_1444.flac'), 0.6), LEN + f, 2600, 2224), 140), 1500);
  for (const [t, i, k, g] of [[1200, 0, 0.62, 0], [4700, 1, 0.8, -6], [8300, 0, 0.62, -2], [10100, 0, 0.66, -7], [13800, 1, 0.74, -4], [17400, 0, 0.62, -1], [21900, 1, 0.8, -7], [25200, 0, 0.64, -3]]) L.push([drip(i, k), t + 60 * r(), g]);
  [[6300, 300, 700, 0.5, -9], [15500, 1500, 900, 0.44, -7], [23300, 700, 600, 0.52, -11]].forEach(([t, from, len, k, g]) => L.push([K.lp(K.hp(part('snow/bsb_0359.ogg', from, len, k, 60, len * 0.6), 250), 2200), t, g]));
  const things = room(K.mix(L, LEN), 2225, 3400, 2000, 240, 110, -4, 3600), bed = fold(ride(K.mix([[even(hum, -27), 0, 0], [even(clip(air, LEN + f), -27), 0, 1], [even(water, -27), 0, -3]], LEN + f), [[0, -4], [5000, 0], [10500, -7], [16000, -1], [21500, -8], [26000, -2], [28000, -4], [31000, -1.5]]), LEN, f);
  return K.norm(K.mix([[bed, 0, 0], [K.gain(wrap(things, LEN), -K.toDb(K.peakOf(things).peak) - 13), 0, 0]], LEN), -1);
}
// The church (2026-12-29: Robin picked "The crooked church.": black timber, storey on storey, all of it leaning and held up by whole trunks; until then this was a cathedral of stone). High and still, but it is wood and it stands
// askew: every eight seconds or so a beam takes the weight from another, a long way up. Wood gives back about half as long as stone, and no hiss. Not for Pell's hall: there a creak must be his lid and nothing else (cata_air there).
const church = (x, seed, db, extra) => room(x, seed, 2500, 1900, 300, 55, db, extra || 1700);
function naveAir() {
  const LEN = 28000, f = 3500, hang = K.wobble(K.noise(LEN + f, 'brown', 1961), 0.22, 0.5, 1962), low = K.norm(K.lp(K.hp(K.peak(hang, 104, 7, 1.4), 70), 380), 0), high = K.lp(K.hp(K.rate(K.cut(load(AIR), 1000, 14800), 0.45), 200), 1200);
  const groan = (from, len, r) => K.norm(K.lp(K.hp(part('barn/bsb_0539.ogg', from, len, r, len * 0.3, len * 0.45), 110), 1500), 0), strain = (from, len, r) => K.norm(K.lp(K.hp(part('water/tree_creak.flac', from, len, r, len * 0.15, len * 0.4), 150), 1800), 0), hull = (i, len, r) => K.norm(K.lp(part('library/creak_b_' + i + '.wav', 0, len, r, 40, len * 0.4), 1900), 0);
  const L = [[groan(13440, 1500, 0.34), 2600, -2], [K.lp(hit('kenney/impactWood_medium_003.ogg', 160, 0.5, 120), 1300), 4150, -8], [hull(1, 1500, 0.55), 9700, -6], [K.lp(hit('rubberduck/wood_hit_07.ogg', 220, 0.6, 150), 1500), 10900, -9], [strain(900, 2200, 0.62), 16400, -3], [K.hp(hit('glass/bsb_0487.ogg', 60, 0.62, 40), 900), 21200, -19], [groan(3130, 1100, 0.3), 23400, -6], [K.lp(hit('kenney/impactWood_medium_001.ogg', 160, 0.56, 120), 1300), 24300, -12]];
  const things = church(K.mix(L, 25500), 1965, 0, 3000), bed = fold(ride(K.mix([[even(low, -27), 0, 0], [K.peak(even(clip(high, LEN + f), -27), 520, 4, 0.8), 0, 3]], LEN + f), [[0, -2], [7000, 0], [15000, -3], [22000, -0.5], [28000, -2], [31500, -1]]), LEN, f);
  return K.norm(K.mix([[bed, 0, 0], [K.gain(wrap(things, LEN), -K.toDb(K.peakOf(things).peak) - 11), 0, 0]], LEN), -1);
}
// A crow that something has woken, somewhere among the yews: one call; two; one and its wings going.
function crow(v) {
  const c = (r) => K.norm(K.fade(K.rate(K.trim(load('sonicpi/misc_crow.flac'), -40, 5, 60), r), 5, 150), 0), wing = (t, k) => [K.lp(K.hp(hit('kenney/cloth' + (1 + (k % 4)) + '.ogg', 90, 1.35, 60), 300), 2600), t, -11 - 2 * k];
  const L = v === 1 ? [[c(0.84), 0, 0]] : v === 2 ? [[c(0.88), 0, 0], [c(0.85), 640, -3]] : [[c(0.8), 0, 0], ...[0, 1, 2, 3, 4, 5].map((k) => wing(430 + 118 * k, k))];
  return finish(room(K.lp(K.mix(L), 3000), 1970 + v, 1700, 1800, 300, 130, -9, 900), 3000, -38, 500, 200);
}
// The iron gates far down the hill: one wing moves on its hinge and touches the other. Never slammed.
function gate(v) {
  const i = v - 1, L = [[K.peak(K.lp(K.hp(part('ways/bsb_0303.ogg', [120, 420, 60][i], [900, 700, 1100][i], [0.52, 0.6, 0.47][i], 300, 300), 260), 2400), 900, 5, 1), 0, 0], [oldDoor([1300, 2700, 3600][i], [1000, 800, 1200][i], 0.62, 1800), 60, -7]];
  if (i !== 1) L.push([K.lp(hit('rubberduck/metal_hit_0' + [2, 0, 4][i] + '.ogg', 420, 0.5, 300), 1900), [980, 0, 1190][i], -5], [K.lp(hit('rubberduck/metal_slam_01.ogg', 500, 0.6, 330), 1300), [981, 0, 1191][i], -8]);
  return finish(room(K.mix(L), 1975 + v, 1500, 1500, 280, 120, -9, 700), 2400, -38, 500, 130);
}
// Now and then, in the catacombs, a stone moves: a hand's breadth, and stops, and a little dirt comes after.
function shift(v) {
  const i = v - 1; return finish(crypt(K.mix([[slab([4600, 8000, 11200][i], [760, 980, 620][i], [0.72, 0.64, 0.8][i], 1900), 0, 0], [K.lp(hit('stone/stone_' + [1, 5, 2][i] + '.flac', 220, 0.5, 150), 1500), [690, 900, 560][i], -3], [grit(400 + 700 * i, 620, 0.8), [760, 960, 640][i], -12]]), 1980 + v, -8), 3200, -40, 400, 60);
}

// The cells: a chain that turns on its hook and touches the wall; a door of iron, two floors down, that somebody has not shut.
function chain(v) {
  const i = v - 1, L = i < 2 ? [[K.lp(K.hp(part('snow/bsb_0359.ogg', [300, 1500][i], [900, 1200][i], [0.6, 0.52][i], 80, 500), 260), 3000), 0, 0], [K.lp(hit('rubberduck/metal_hit_02.ogg', 300, 0.6, 200), 2400), [420, 700][i], -8]] : [[K.peak(K.lp(K.hp(part('ways/bsb_0304.ogg', 400, 1000, 0.44, 250, 300), 240), 2000), 700, 5, 1), 0, -2], [K.lp(hit('rubberduck/metal_slam_01.ogg', 700, 0.5, 450), 1600), 1050, 0]];
  return finish(room(K.mix(L), 2230 + v, 3000, 1700, 230, 110, -7, 1300), 2800, -40, 700, 120);
}
// The turnkey's ring of keys, a step at a time: he is heard before he is seen, and it is the ring one needs.
const keys = (v) => finish(K.mix([[K.lp(K.hp(K.head(load('rubberduck/keys_0' + [1, 4, 6][v - 1] + '.ogg'), 330, 1, 60), 700), 6500), 0, 0], [cloth(v, 120, 0.9), 0, -14]], 420), 7000, -40, 120, 500);

// ================= stone, wood and earth =================
// A stone lid pushed off a tomb by hand: it sticks (0), goes in two shoves, and its edge drops the last finger's breadth (2.0 s).
function lid(v) {
  const i = v - 1, a = slab([150, 14950][i], 900, 0.86, 3000), b = slab([4700, 17200][i], 1000, 0.92, 3000), bite = K.lp(K.hp(part('stone/grind_1.wav', [120, 480][i], 420, 0.7, 40, 200), 120), 3000);
  return finish(crypt(K.mix([[bite, 0, -5], [a, 40, 0], [b, 1010, 0], [grit(200 + 900 * i, 800, 0.9), 300, -14], [K.lp(hit('mine/bsb_1634.ogg', 420, 0.5, 260), 1600), 1960, -1], [thud(i, 260, 0.62, 700), 1960, -7], [grit(1500, 700, 0.8), 2030, -13]], 2500), 1984 + v, -12), 4200, -42, 350, 50);
}
// A man who lay still in an open grave gets up: the boards under him, earth running off him, cloth, one breath pulled in. No groan and no word: that he says nothing is what is wrong with him.
// Two in the earth (1, 2); two in the walls of the dungeon, where he lay among bones and they fall when he moves (3, 4). 1.6 s until he stands.
function rise(v) {
  if (v > 2) { const q = K.rng(2200 + v), L = []; for (let i = 0, t = 40; t < 1150; i++) { L.push([K.lp(K.hp(hit(['rubberduck/wood_hit_0' + (1 + i % 9) + '.ogg', 'kenney/impactWood_medium_00' + (i % 5) + '.ogg'][i % 2], 90, 1.35 + 0.8 * q(), 50), 500), 5200), t, -5 - 9 * q()]); t += 25 + 150 * q() * (1 + t / 700); }
    const b = K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(load('show/bsb_1345.flac'), [3200, 1500][v - 3], 640), 0.74), 260), 3200), 160, 220, 320), 0); return finish(crypt(K.mix([...L, [cloth(v - 2, 320, 0.7), 260, -3], [grit(900 * (v - 2), 600, 0.9), 420, -10], [cloth(v, 260, 0.8), 800, -6], [K.lp(hit('kenney/footstep_concrete_00' + (v - 2) + '.ogg', 130, 0.72, 90), 2400), 1000, -2], [b, 1020, -5]], 1750), 2210 + v, -13), 5200, -40, 250, 110); }
  const i = v - 1, earth = K.lp(K.hp(part('cart/bsb_1317.ogg', [300, 1500][i], 1100, [0.82, 0.74][i], 160, 700), 180), 4200), breath = K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(load('show/bsb_1345.flac'), [1500, 40][i], 640), 0.8), 300), 3400), 160, 200, 300), 0);
  return finish(K.mix([[K.lp(hit('kenney/impactPlank_medium_00' + (1 + i) + '.ogg', 240, 0.6, 170), 1500), 0, -5], [part('ropes/bsb_342' + (2 + i) + '.ogg', 200, 600, 0.6, 120, 300), 60, -10], [earth, 130, 0], [grit(600 + 800 * i, 700, 0.9), 260, -7], [cloth(1 + i, 300, 0.75), 330, -4], [cloth(3 + i, 260, 0.8), 760, -6], [thud(i, 200, 0.7, 700), 900, -3], [breath, 980, -5]], 1750), 5000, -40, 250, 80);
}

// ================= the lantern and the lamp oil =================
// Lit: a match struck on the frame (0), its flare, the wick takes (0.42), the glass let down (0.72). It gives light at 0.45 s.
const lit = (v) => finish(K.mix([[K.lp(K.hp(part(v === 1 ? 'ropes/bsb_1271.ogg' : 'ropes/bsb_0004.ogg', v === 1 ? 4190 : 200, 460, 0.9, 2, 280), 500), 7500), 0, 0], [K.lp(K.hp(part('show/bsb_1340.ogg', 60, 420, 2.4, 60, 260), 260), 2600), 330, -9], [K.lp(hit('rubberduck/metal_hit_0' + (2 + v) + '.ogg', 70, 0.9, 40), 4200), 700, -10], [K.hp(hit('glass/bsb_0487.ogg', 90, 0.72, 60), 700), 718, -11]], 900), 8000, -44, 80, 200);
// Shut: the slide goes down over the light: a scrape of tin and a small click. Nothing is blown out; it burns on behind the iron.
const shut = (v) => finish(K.mix([[K.lp(K.hp(part('ways/bsb_0303.ogg', 300 + 200 * v, 130, 1.5, 15, 50), 900), 6000), 0, -7], [K.hp(hit('rubberduck/metal_hit_0' + (1 + v) + '.ogg', 90, 1.05, 50), 500), 105, 0], [K.lp(hit('kenney/impactMetal_light_00' + (1 + v) + '.ogg', 90, 0.8, 60), 5000), 106, -4]], 260), 7500, -54, 70, 250);
// The bottle leaves his hand: his sleeve, the bottle's turn in the air, the rag's flame beating.
const thrown = (v) => finish(K.mix([[K.lp(whole('library/swing_e_1.wav', [0.8, 0.86][v - 1]), 3600), 0, 0], [cloth(v, 160, 0.9), 0, -6], ...[0, 1, 2].map((k) => [K.shape(K.lp(K.hp(K.noise(110, 'pink', 2010 + k + 5 * v), 220), 1500 - 250 * k), 25, 20, 45), 170 + 105 * k, -9 - 3 * k])], 560), 5200, -40, 120, 180);
// It breaks and the oil takes: glass (0), the breath of it catching (0.05 to 0.6), and it burns. oil_burn comes in under its end.
const GLASS = 'glass/bsb_0649.ogg';
const broken = (v) => { const g = K.norm(K.head(K.cut(load(GLASS), [44060, 22940][v - 1], 700), 520, 1, 28), 0), whoof = K.lp(K.hp(part('show/bsb_1340.ogg', 30, 900, [1.5, 1.35][v - 1], 40, 520), 90), 2400), air = K.norm(K.shape(K.glide(K.noise(800, 'pink', 2020 + v), 500, 1900, 'lp', 0.7), 130, 120, 380), 0); return finish(K.mix([[g, 0, 0], [whoof, 50, 1], [air, 40, -4], [K.lp(K.hp(part('show/bsb_0987.flac', 9800 + 700 * v, 800, 1, 150, 500), 1100), 6500), 300, -15]], 1250), 8500, -40, 450, 75); };
function burn() { const LEN = 5000, f = 900, roar = K.lp(K.hp(K.cut(K.rate(load('show/bsb_1343.flac'), 1.25), 7000, LEN + f), 110), 1300), flut = K.lp(K.hp(K.cut(K.rate(load('show/bsb_1340.ogg'), 0.72), 2650, LEN + f), 160), 1600), crack = K.lp(K.hp(K.cut(load('show/bsb_0987.flac'), 1000, LEN + f), 900), 6000);
  return K.norm(fold(K.sat(K.norm(K.mix([[even(roar, -26), 0, 0], [even(flut, -26), 0, -2], [even(crack, -26), 0, -8]], LEN + f), 0), 1.8), LEN, f), -1); }
const out = () => finish(K.mix([[K.shape(K.glide(K.noise(700, 'pink', 2031), 1500, 260, 'lp', 0.7), 90, 40, 260), 0, 0], [K.lp(K.hp(part('show/bsb_1340.ogg', 2100, 420, 1.2, 60, 260), 150), 1200), 20, -4], [K.hp(K.shape(K.lp(K.noise(600, 'white', 2032), 5000), 120, 30, 200), 1400), 240, -17]], 900), 5000, -40, 300, 130);

// ================= Lazarus Pell =================
const boot = (i, r) => K.mix([[box(i, r, 220), 0, 0], [K.lp(hit('kenney/footstep_wood_00' + (i % 5) + '.ogg', 110, 0.76, 80), 2000), 0, -2]]);
// `enter`: the lid falls to over him (0); then, through the boards and the wall, two steps that go away, and nothing.
const through = (x) => K.peak(K.loshelf(K.lp(x, 950), 200, -8), 480, 5, 0.8);
const slam = (v) => { const i = v - 1; return finish(crypt(K.mix([[box(i, [0.62, 0.57, 0.68][i], 420), 0, 0], [K.lp(hit('rubberduck/wood_slam_0' + (1 + i) + '.ogg', 300, 0.74, 200), 3400), 0.5, -2], [thud(i, 180, 0.7, 600), 0, -10], [K.hp(K.lp(hit('kenney/impactPlank_medium_00' + (i + 1) + '.ogg', 120, 0.95, 70), 5000), 400), 0.3, i ? -3 : 0], [K.lp(hit('kenney/impactMetal_light_00' + i + '.ogg', 90, 0.6, 60), 3600), 46, -14], [box(i + 2, 0.72, 200), 92, -15], [through(boot(i, 0.72)), 520, -12], [through(boot(i + 2, 0.68)), 940, -16]]), 1994 + v, -7), 5200, -44, 350, 70); };
// `creak`: the one fair thing about him. A lid opens slowly, 1.25 s, and stops when he is out. All of it lies between 500 and 4000 Hz and none of it is a single tone: that is what the ear
// needs to say WHERE. Three lids, so that it is never the same one twice.
function open(v) {
  const i = v - 1, len = 1250, x = K.peak(K.lp(K.hp(part(DOOR, [400, 1900, 3200][i], len, [0.8, 0.98, 0.68][i], 40, 60), 420), 5200), [1150, 1500, 850][i], 5, 0.7), hinge = K.lp(K.hp(part('ways/bsb_0304.ogg', [200, 500, 800][i], len, [0.72, 0.86, 0.62][i], 60, 80), 500), 5200), q = K.rng(2040 + v), L = [];
  // the wood gives in small dry ticks, closer and closer
  for (let t = 20, n = 0; t < len - 30; n++) { L.push([K.shape(K.hp(hit('woodcrack/crack0' + [7, 1, 6][n % 3] + '.flac', 60, 1 + 0.5 * q(), 30), 700), 0, 6, 26), t, -7 - 5 * q()]); t += 150 - 95 * t / len + 40 * q(); }
  return finish(room(K.mix([[ride(x, [[0, -7], [250, -3], [1000, 0], [1250, -2]]), 0, 0], [ride(hinge, [[0, -12], [700, -4], [1250, 0]]), 0, -6], ...L, [K.lp(hit('kenney/impactWood_medium_00' + i + '.ogg', 90, 0.8, 60), 2600), 0, -6]], len), 1988 + v, 900, 2400, 400, 30, -15, 250), 6000, -40, 200, 300);
}
// `step`: the lid is thrown back against the wall (0) and he stands in it: a boot on the edge (0.17), the other on the stones (0.42).
const comes = (v) => finish(crypt(K.mix([[K.lp(hit('rubberduck/wood_slam_0' + (2 + v) + '.ogg', 360, 0.7, 240), 3600), 0, 0], [box(v + 1, 0.66, 420), 0, 0], [K.hp(K.lp(hit('kenney/impactPlank_medium_00' + v + '.ogg', 130, 0.9, 80), 5000), 400), 0, -3], [thud(v, 200, 0.6, 420), 0, -7], [box(v, 0.74, 220), 105, -9], [boot(v, 0.92), 172, -5], [K.lp(hit('kenney/footstep_concrete_00' + v + '.ogg', 120, 0.76, 90), 2600), 420, -7]]), 2050 + v, -10), 5200, -44, 350, 70);
// `dark`: a wind goes through his hall and the lights go, row after row, near to far, and the guest's lantern with them. 2.4 s.
const gust = (seed, ms, pts) => ride(K.norm(K.glide(K.noise(ms, 'pink', seed), 260, 900, 'lp', 0.8), 0), pts), snuff = (i) => K.shape(K.glide(K.noise(150, 'pink', 2070 + i), 2600, 420, 'lp', 0.7), 6, 12, 50);
const dark = () => { const q = K.rng(2060), L = [[gust(2061, 2400, [[0, -30], [500, -4], [1000, 0], [1700, -8], [2400, -34]]), 0, 0], [K.lp(K.hp(part('library/gust_a_2.wav', 0, 1500, 0.6, 500, 700), 90), 900), 100, -4]]; for (let i = 0; i < 13; i++) L.push([snuff(i), 420 + 1450 * Math.pow(i / 13, 0.85) + 50 * q(), -3 - 0.7 * i]); return finish(crypt(K.mix(L, 2500), 2065, -9), 4200, -40, 600, 80); };

// ================= the frights: each happens once =================
// `slam`: the iron gates fall shut behind him: they swing for 0.7 s with a dry hinge, and then all of their bars ring, the latch drops, and it is still.
function gates() {
  const swing = K.peak(K.lp(K.hp(part('ways/bsb_0303.ogg', 60, 690, 0.8, 200, 40), 300), 3800), 1100, 5, 1), bars = [[1, 0.62, 0], [2, 0.55, 7], [4, 0.7, 13], [5, 0.48, 3]].map(([n, r, t]) => [K.lp(hit('rubberduck/metal_hit_0' + n + '.ogg', 1300, r, 950), 4200), 722 + t, -4]);
  return finish(room(K.mix([[ride(swing, [[0, -14], [500, -3], [690, 0]]), 0, -7], [oldDoor(1300, 640, 0.9, 2600), 40, -13], [K.lp(hit('rubberduck/metal_slam_01.ogg', 900, 0.5, 600), 3600), 722, 0], [K.lp(hit('mine/bsb_1231.ogg', 700, 0.5, 450), 2600), 722, -4], ...bars, [thud(2, 260, 0.6, 500), 700, -5], [K.lp(hit('rubberduck/metal_hit_03.ogg', 200, 0.8, 120), 5200), 790, -6], [K.lp(hit('kenney/impactMetal_medium_002.ogg', 220, 0.7, 150), 4200), 1010, -5], [K.lp(hit('rubberduck/metal_hit_02.ogg', 160, 0.9, 90), 4800), 1130, -12]]), 2101, 3400, 2600, 260, 120, -6, 1900), 6500, -46, 900, 70);
}
// `crows`: something wakes them all at once, ten or more: wings first, then every one of them says so, and they go off over the hill. 5 s.
function crows() {
  const q = K.rng(2111), caw = K.trim(load('sonicpi/misc_crow.flac'), -40, 5, 60), L = [], fall = (t) => -13 * Math.pow(t / 5000, 1.2);
  [[0, 0.8], [90, 0.68], [210, 0.88], [420, 0.74], [760, 0.82], [1250, 0.7], [1900, 0.86]].forEach(([t, r]) => L.push([K.lp(K.hp(K.fade(K.rate(K.trim(load('wells/bsb_0840.ogg'), -40, 3, 60), r), 2, 300), 220), 5200), t, fall(t) - 1 - 3 * q()]));
  [[30, 2], [160, 3], [340, 4], [640, 2], [1050, 3]].forEach(([t, n]) => L.push([K.lp(K.hp(K.rate(K.trim(load('animals/bsb_289' + n + '.ogg'), -40, 3, 60), 0.8), 250), 4800), t, fall(t) - 5]));
  for (let i = 0, t = 260; t < 4300; i++) { const r = 0.74 + 0.3 * q(); L.push([K.lp(K.norm(K.fade(K.rate(caw, r), 4, 120), 0), 4200 - 0.55 * t), t, fall(t) - 5 - 5 * q()]); if (q() < 0.45) L.push([K.lp(K.norm(K.fade(K.rate(caw, r * 0.97), 4, 120), 0), 4000 - 0.55 * t), t + 560, fall(t + 560) - 7 - 4 * q()]); t += 110 + 90 * i * q(); }
  return finish(room(K.mix(L, 4900), 2112, 1600, 2200, 320, 120, -13, 500), 6000, -40, 900, 180);
}
// `candles`: one after another, the farthest first, each a little nearer, until the last one beside him; and the air that did it reaches him last. 3.2 s.
function candles() {
  const L = []; const n = 11; for (let i = 0; i < n; i++) { const u = i / (n - 1), t = 60 + 2700 * u; L.push([K.lp(snuff(20 + i), 900 + 4500 * u * u), t, -15 + 15 * u], [K.shape(K.hp(K.noise(420, 'pink', 2140 + i), 1800), 60, 30, 130), t + 40, -34 + 15 * u]); }
  return finish(crypt(K.mix([...L, [gust(2131, 3200, [[0, -40], [1500, -22], [2500, -7], [2850, -3], [3200, -26]]), 0, -2]], 3250), 2132, -11), 5200, -42, 400, 110);
}
// `ghost`: a sheet that drags, bare feet that run on stone, and the air that closes behind him. No voice. 4 s, loudest in the middle; the game moves it along with the figure.
function ghost() {
  const q = K.rng(2151), L = [], swell = [[0, -16], [900, -5], [1900, 0], [3000, -6], [4000, -24]];
  for (let i = 0, t = 120; t < 3700; i++) { L.push([K.lp(K.hp(hit('kenney/footstep_carpet_00' + (i % 5) + '.ogg', 110, 1.02 + 0.1 * q(), 70), 160), 2600), t, at(swell, t) - 4 - 2 * q()], [K.lp(K.hp(hit('kenney/cloth' + (1 + i % 4) + '.ogg', 300, 0.62 + 0.12 * q(), 240), 260), 3800), t + 70, at(swell, t) - 3 - 3 * q()]); t += 235 + 25 * q(); }
  const linen = K.wobble(K.lp(K.hp(K.noise(4000, 'pink', 2152), 700), 2800), 0.6, 8, 2153), air = K.peak(K.glide(K.noise(4000, 'pink', 2154), 1300, 420, 'lp', 0.7), 460, 9, 2.2);
  return finish(crypt(K.mix([...L, [ride(even(linen, -26), swell), 0, 0], [ride(even(air, -24), [[0, -30], [1300, -6], [2300, 0], [4000, -30]]), 0, 0]], 4000), 2155, -9), 4800, -44, 500, 140);
}
// `lid`: a slab of stone falls off a tomb: its edge, its face, once more on its corner, and what was under it for a hundred years runs after.
const fallen = () => finish(room(K.mix([[K.norm(K.lp(hit('mine/bsb_1634.ogg', 900, 0.42, 600), 2600), 0), 0, 0], [K.lp(hit('library/rock_split_a_1.wav', 300, 0.62, 200), 5200), 1, -2], [K.lp(hit('stone/stone_1.flac', 300, 0.42, 220), 3000), 3, -2], [thud(0, 320, 0.5, 420), 0, -4], [K.lp(hit('stone/stone_5.flac', 300, 0.5, 200), 3200), 265, -4], [thud(3, 220, 0.6, 500), 266, -8], [K.lp(hit('stone/stone_2.flac', 260, 0.62, 160), 3400), 430, -9], [K.lp(hit('stone/stone_3.flac', 220, 0.7, 130), 3400), 540, -14], [grit(500, 1000, 0.8), 180, -9]]), 2161, 2800, 2300, 240, 55, -4, 1500), 6000, -46, 700, 50);
// `knock`: three, from inside a coffin, all the same, with all the time in the world between them: 0, 0.8 and 1.6 s. A knuckle on thick boards, and the hollow behind it.
const knock = () => { const k = (g) => [K.mix([[box(1, 0.72, 300), 0, 0], [K.lp(hit('rubberduck/wood_hit_05.ogg', 160, 0.68, 100), 3200), 0, 0], [K.hp(K.lp(hit('kenney/impactWood_medium_002.ogg', 60, 0.8, 34), 4200), 600), 0, -3]]), 0, g]; return finish(room(K.mix([[k(0)[0], 0, 0], [k(0)[0], 800, -0.5], [k(0)[0], 1600, 0.5]]), 2171, 1700, 1900, 260, 50, -8, 800), 4600, -44, 500, 75); };
// `breath`: somebody stands behind him. In (0.25 to 0.9), and slowly out (1.1 to 2.3), at his left ear; the lantern gutters at once, and takes again by itself at 2.6 s. Two files, left and right.
function breath(v) {
  const hz = v === 1 ? 5200 : 1500, far = v === 1 ? 0 : -9, late = v === 1 ? 0 : 0.6, b = (f, from, len, r, a, z) => K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(load(f), from, len * r + 40), r), 170), hz), a, len - a - z, z * 0.6), 0);
  return K.fade(K.gain(K.mix([[b('show/bsb_1405.ogg', 520, 700, 0.74, 330, 150), 250 + late, far - 5], [K.peak(b('show/bsb_1345.flac', 1560, 1250, 0.62, 260, 700), 420, 5, 0.9), 1080 + late, far], [K.lp(K.hp(part('kenney/cloth3.ogg', 0, 260, 0.7, 60, 150), 300), hz), 900 + late, far - 15],
    [K.lp(snuff(40), 3000), 20, -8], [snuff(41), 130, -13], [K.lp(K.hp(part('show/bsb_1340.ogg', 60, 330, 2.4, 60, 200), 260), 2600), 2560, -14]], 2900), -3), 1, 120);
}
// `bell`: one stroke, far up in the tower, that nobody rang. 6 s.
const tower = () => { const b = K.fade(K.rate(load('graves/bell_0830.flac'), 0.43), 3, 1500); return finish(room(K.mix([[K.lp(K.hp(b, 110), 2600), 0, 0], [K.lp(K.hp(K.rate(b, 0.5 / 0.43 * 1.006), 200), 1800), 4, -14]]), 2181, 13000, 1900, 240, 160, -4, 4200), 3000, -52, 2200, 100); };

const SOUNDS = {
  graves_air: { make: graves }, cata_air: { make: cata }, deep_air: { make: deep }, nave_air: { make: naveAir }, crow_far: { count: 3, make: crow }, gate_far: { count: 3, make: gate }, stone_shift: { count: 3, make: shift }, chain_far: { count: 3, make: chain },
  fright_slam: { make: gates }, fright_crows: { make: crows }, fright_candles: { make: candles }, fright_ghost: { make: ghost }, fright_lid: { make: fallen }, fright_knock: { make: knock }, fright_breath: { count: 2, make: breath }, fright_bell: { make: tower },
  lid_drag: { count: 2, make: lid }, grave_rise: { count: 4, make: rise }, keys_ring: { count: 3, make: keys }, coffin_slam: { count: 3, make: slam }, coffin_open: { count: 3, make: open }, pell_step: { count: 2, make: comes }, pell_dark: { make: dark },
  lantern_on: { count: 2, make: lit }, lantern_off: { count: 2, make: shut }, oil_throw: { count: 2, make: thrown }, oil_break: { count: 2, make: broken }, oil_burn: { make: burn }, oil_out: { make: out },
};
module.exports = { SOUNDS };
if (require.main === module) P.run(SOUNDS, OUT);
