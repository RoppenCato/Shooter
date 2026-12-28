#!/usr/bin/env node
// Low Water (level 9): a dry town under a huge dam of timber; the dam breaks; back over the flooded roofs. Built offline (Hank, SD, 2026-12-28; all "mine" until Robin has heard it).
//     node sfx\wave-18-low-water\build.js [name ...]
//
// Robin, 2026-12-28, in Wade, GD's chat: "Two ideas: * Your Town under the dam ...". The plan: ..\Game Developer\docs\plan-two-levels.md. A grey morning before rain.
//
// Real recordings, all CC0 (which one is where: sfx\ref\README.md), none downloaded for this: wood that cracks and creaks, thunder, falling stones, a barrow of limestone, waves on
// a beach, water under a pontoon and in a mill, drops, oars, a pot on the boil, a church bell, a man out of breath. The great water and its weight are noise.
'use strict';
const P = require('../_parts.js'), { K, PRE, load, whole, even, clip, part, hit, thud, cloth, finish, line, ride, at, fold, wrap, spread, room, rush } = P;
const OUT = 'work/sfx/wave-18-low-water';

// timber: a beam of a man's thickness that gives (dry front, splinters), and one that only complains
const CRACK = ['woodcrack/crack09.flac', 'woodcrack/crack07.flac', 'woodcrack/crack01.flac', 'woodcrack/crack06.flac', 'woodcrack/crack10.flac', 'woodcrack/crack03.flac'];
const beam = (i, r, len) => { const x = hit(CRACK[((i % 6) + 6) % 6], len || 420, r, (len || 420) * 0.6); return K.norm(K.mix([[x, 0, 0], [K.lp(hit('kenney/impactWood_heavy_00' + (i % 5) + '.ogg', 260, 0.42 + 0.1 * r, 200), 900), 1, -3], [K.lp(hit('rubberduck/wood_breaking_0' + (1 + i % 2) + '.ogg', 380, r * 0.8, 260), 3200), 14, -8]]), 0); };
const groan = (from, len, rate, lp) => K.lp(K.hp(part('barn/bsb_0539.ogg', from, len, rate, len * 0.3, len * 0.45), 70), lp || 1400);
const strain = (from, len, rate) => K.lp(K.hp(part('water/tree_creak.flac', from, len, rate, len * 0.15, len * 0.4), 110), 2200);
const wave = (n, r, a, z) => { const x = K.lp(K.hp(whole('water/wave_0' + n + '.flac', r), 60), 5200); return K.norm(K.fade(clip(x, [3500, 2150, 1950, 3300][n - 1] / r), a || 200, z || 600), 0); };
const boards = (i, r, len) => K.lp(hit('rubberduck/wood_falling_0' + (1 + ((i * 2) % 6)) + '.ogg', len || 420, r, (len || 420) * 0.85), 3200);
const drop = (i, r) => K.norm(K.shape(K.hp(K.rate(K.head(load('library/fish_plop_a_' + (1 + i % 3) + '.wav'), 260 * r, 1, 24), r), 260), 0, 60, 120), 0);

// ================= the dam breaks =================
// Heard by a man in the gate house on its top. 0 s: one great beam under him goes. 0.5 to 1.9: the wall tears open from the middle, beam after beam, faster and faster, the whole of
// it groaning, the ground shaking. 2.0: it lets go. 2.0 to 6: everything the valley held goes through at once, with timber knocking in it. 6.3: down there it reaches the first
// houses, one breath later the church, and its bell is struck once. From 7.5 it is a river. Two files, left and right, started together.
const BREAK = 9600, BURST = 2000;
function damBreak(side) {
  const s = side === 1 ? -1 : 1, r = K.rng(1801), q = K.rng(1810 + side), L = [], to = (x, t, db, pan) => { const g = Math.min(1, 1 + s * (pan || 0)); if (g > 0.03) L.push([x, t + (g < 0.999 ? (1 - g) * 0.5 : 0), db + K.toDb(g)]); };
  // the first beam
  to(beam(0, 0.5, 900), 0, -3, 0); to(K.shape(K.sweep(520, 78, 34), 3, 60, 300), 4, -4, 0); to(beam(3, 0.36, 700), 90, -10, 0.3 * s);
  // it tears: ever closer, ever louder, walking out from the middle to both ends
  let t = 460, n = 0; while (t < BURST - 40) { const u = (t - 460) / (BURST - 500), pan = (n % 2 ? 1 : -1) * (0.15 + 0.75 * u) * (0.7 + 0.3 * r()); to(beam(n, 0.42 + 0.34 * r(), 380), t, -8 + 5 * u - 3 * r(), pan); if (n % 3 === 0) to(boards(n, 0.5 + 0.2 * r()), t + 40, -10 + 4 * u, -pan); t += 330 * Math.pow(1 - u, 1.1) + 46 + 30 * r(); n++; }
  L.push([ride(groan(900, 2100, 0.34, 1100), [[0, -12], [1500, 0], [2100, -20]]), 180, -7], [strain(400, 1700, 0.4), 420, -11]);
  // the weight of it: what shakes the house he stands in
  const low = K.norm(K.lp(K.sat(K.norm(K.wobble(K.noise(BREAK, 'brown', 1820), 0.5, 6, 1821), 0), 2.8), 130), 0), LOW = [[0, -26], [400, -20], [1800, -8], [2050, 0], [3400, -1], [5200, -6], [7200, -13], [9600, -24]];
  L.push([ride(low, LOW), 0, -5]);
  // the burst: thunder with its own front, the wall going in one piece
  const th = part('bsb/bsb_3180.flac', 1000, 3600, 0.8, 8, 1800); L.push([K.loshelf(K.lp(th, 2200), 120, -4), BURST - 30, 3]);
  [[0, 0.4, 0, 0], [70, 0.46, -2, 0.5], [160, 0.38, -2, -0.6], [330, 0.5, -5, 0.2], [520, 0.44, -6, -0.3]].forEach(([d, k, g, p], i) => { to(beam(i, k, 900), BURST + d, g + 4, p); to(boards(i, k + 0.12, 900), BURST + d + 30, g + 1, -p); });
  // the water: it opens in a third of a second, and it never stands still
  const N = BREAK - BURST + 200, up = K.glide(K.noise(700, 'pink', 1830 + side), 300, 5200, 'lp', 0.7, 520), on = K.glide(K.noise(N - 660, 'pink', 1840 + side), 5200, 1500, 'lp', 0.7, N - 900), body = K.wobble(K.wobble(K.peak(K.hp(K.mix([[K.fade(up, 0, 40), 0, 0], [K.fade(on, 40, 0), 660, 0]], N), 80), 620, 5, 0.6), 0.42, 9, 1850 + side), 0.3, 31, 1860 + side);
  const WATER = [[0, -30], [140, -8], [380, 0], [2400, -1], [3900, -5], [5200, -9], [6400, -13], [N, -24]]; L.push([ride(K.norm(body, 0), WATER), BURST - 60, 4]);
  // real waves in it, slowed: the great lumps that go over the edge
  [[180, 0.52, 0], [900, 0.6, -2], [1650, 0.55, -2], [2500, 0.66, -5], [3500, 0.7, -9], [4700, 0.8, -13]].forEach(([d, k, g], i) => to(wave(1 + (i + side) % 4, k, 160, 900), BURST + d, g - 1, (i % 2 ? 0.35 : -0.35)));
  // the wall's stones and timber in it
  [[250, 0.42], [1100, 0.36], [2150, 0.4]].forEach(([d, k], i) => L.push([K.lp(part('mine/bsb_1634.ogg', 5900 + 220 * i, 1500, k, 90, 900), 2600), BURST + d, -7 - 3 * i]));
  for (let i = 0; i < 26; i++) { const d = 300 + 4600 * Math.pow(q(), 1.15), g = at(WATER, d); to(K.lp(hit('kenney/impactWood_heavy_00' + (i % 5) + '.ogg', 240, 0.45 + 0.35 * q(), 190), 1500), BURST + d, g - 5 - 5 * q(), q() * 1.6 - 0.8); }
  // it reaches the town, far below: house after house, and the church
  const FAR = 6250; [[0, 0.4, 0], [310, 0.5, -0.5], [540, 0.36, 0.5], [900, 0.45, -0.2], [1350, 0.4, 0.4]].forEach(([d, k, p], i) => { to(K.lp(beam(i + 1, k, 700), 1100), FAR + d, -8 - 1.6 * i, p); to(K.lp(boards(i, k, 700), 900), FAR + d + 50, -9 - 1.6 * i, p); });
  L.push([K.lp(K.hp(K.shape(K.rate(K.cut(load('graves/bell_0830.flac'), 0, 1000), 0.62), 2, 200, 900), 160), 1500), FAR + 760, -13]);
  return K.lp(K.hp(K.mix(L, BREAK), 30), 7800);
}
// both sides brought to one peak together, and pressed a little, so it is big by its body and not by one splinter
let sides = null;
function damSide(v) { if (!sides) { const a = [damBreak(1), damBreak(2)], g = 1 / Math.max(K.peakOf(a[0]).peak, K.peakOf(a[1]).peak), b = a.map((x) => K.sat(x.map((q) => q * g), 1.9)), k = K.lin(-1) / Math.max(K.peakOf(b[0]).peak, K.peakOf(b[1]).peak); sides = b.map((x) => K.fade(x.map((q) => q * k), 1, 900)); } return sides[v - 1]; }

// ================= the places =================
// The valley on a grey morning. Dry grass, a wind that has not made up its mind, and nothing else: no bird, no cricket. Thunder is a sound of its own, for it must not come round again.
function valley() {
  const LEN = 26000, f = 3000, grass = K.lp(K.hp(K.rate(K.cut(load('ranch/bsb_0908.ogg'), 9000, 26000), 0.84), 160), 2600), air = K.lp(K.hp(K.rate(K.cut(load('snow/bsb_1714.ogg'), 4000, 24600), 0.8), 60), 420);
  const slow = [[0, -3], [5000, 0], [9500, -5], [15000, -1], [20000, -6], [24000, -3.5], [26000, -3], [29000, -1.2]];
  return K.norm(fold(ride(K.mix([[even(clip(grass, LEN + f), -24), 0, 0], [even(clip(air, LEN + f), -24), 0, -4]], LEN + f), slow), LEN, f), -1);
}
const thunder = (v) => finish(K.peak(K.lp(v === 1 ? part('bsb/bsb_3180.flac', 1100, 5200, 0.62, 500, 3600) : K.rate(K.fade(K.cut(load('snow/bsb_3115.flac'), 0, 3700), 300, 2400), 0.66), 620), 260, 7, 0.6), 620, -40, 1500, 60);

// The foot of the dam: water that comes through where it should not (thin, steady, in two places), drops into a puddle, and a wall of timber with a lake behind it: it presses, all the time.
function damAir() {
  const LEN = 24000, f = 2500, r = K.rng(1871), mill = load('lake/bsb_2768.flac'), seep = K.lp(K.hp(spread(mill, LEN + f, 1500, 1872), 900), 5200), pour = K.lp(K.hp(K.rate(spread(mill, LEN * 0.7 + f, 1500, 1873), 0.68), 260), 1500);
  const press = K.norm(K.lp(K.hp(K.wobble(K.noise(LEN + f, 'brown', 1874), 0.6, 0.7, 1875), 38), 120), 0), L = [];
  for (let t = 200; t < LEN - 100; t += 190 + 900 * r() * r()) L.push([drop(Math.floor(r() * 3), 0.9 + 0.6 * r()), t, -17 - 9 * r()]);
  [[2600, 2700, 900, 0.33, -13], [9800, 3100, 13300, 0.3, -11], [15900, 2300, 2400, 0.36, -15], [20600, 2900, 13900, 0.28, -12]].forEach(([t, len, from, k, g]) => L.push([groan(from, len, k, 700), t, g]));
  const bed = fold(K.mix([[even(clip(seep, LEN + f), -34), 0, 0], [even(clip(pour, LEN + f), -34), 0, 2], [even(press, -33), 0, 3]], LEN + f), LEN, f);
  return K.norm(K.mix([[bed, 0, 0], [K.gain(wrap(K.lp(K.mix(L, LEN + 1500), 4200), LEN), -8), 0, 0]], LEN), -1);
}
// Once in a while the dam says something: two beams that crack, two that only groan.
function damCrack(v) {
  if (v < 3) return finish(room(K.mix([[beam([1, 4][v - 1], [0.56, 0.48][v - 1], 700), 0, 0], [K.hp(K.lp(hit('woodcrack/crack0' + [8, 3][v - 1] + '.flac', 300, 0.74, 170), 4200), 300), 0, -1], [K.shape(K.sweep(200, 110, 60), 2, 30, 110), 2, -12], [groan([14000, 2100][v - 1], 1100, 0.38, 900), 120, -9], [boards(v, 0.8, 300), [260, 190][v - 1], -16]], 1300), 1880 + v, 1500, 2200, 300, 60, -13, 700), 5200, -42, 400, 95);
  const i = v - 3; return finish(room(K.mix([[strain([1150, 350][i], [1500, 1900][i], [0.42, 0.36][i]), 0, 0], [groan([1300, 13600][i], [1700, 2100][i], [0.36, 0.31][i], 1000), 90, -2], [K.lp(beam(2 + i, 0.6, 260), 1800), [1180, 1420][i], -11]], 2300), 1884 + i, 1300, 1500, 260, 60, -14, 500), 3800, -40, 500, 60);
}

// The drowned town: slow water against walls, a long way between two strokes, timber that knocks and lies still again.
function flood() {
  const LEN = 28000, f = 3000, r = K.rng(1891), pont = load('lake/bsb_1444.flac'), slow = K.lp(K.hp(spread(K.rate(pont, 0.7), LEN + f, 2600, 1892), 90), 2400), near = K.lp(K.hp(spread(pont, LEN + f, 2200, 1893), 380), 3800), L = [];
  [1700, 2450, 6900, 11300, 11720, 16800, 19400, 20050, 25200].forEach((t, i) => { const k = 0.62 + 0.3 * r(); L.push([K.lp(hit('library/logthud_v_' + (1 + i % 3) + '.wav', 260, k, 200), 1300), t, -23 - 6 * r()]); if (i % 3 === 0) L.push([K.lp(part('ropes/bsb_342' + (i % 6) + '.ogg', 300, 900, 0.6, 200, 500), 1500), t + 300, -29]); });
  [4300, 9200, 14200, 22600].forEach((t, i) => L.push([wave(1 + i, 0.72, 700, 1400), t - 700, -25]));
  const bed = fold(ride(K.mix([[even(slow, -27), 0, 0], [even(near, -27), 0, -5]], LEN + f), [[0, -2], [4000, 0], [8000, -3], [13500, 0], [18000, -4], [23000, -1], [28000, -2], [31000, -0.5]]), LEN, f);
  return K.norm(K.mix([[bed, 0, 0], [wrap(K.mix(L, LEN + 2500), LEN), 0, -4]], LEN), -1);
}
// The church stands in it to the belfry, and the water has hold of the bell. Not rung: leaned on. Soft, uneven, the last one only the clapper dragging round.
function bell(v) {
  const b = (from, g, lp) => K.lp(K.hp(K.fade(K.rate(load('graves/bell_0830.flac'), 0.55), 14, 700), 120), lp), i = v - 1;
  const L = [[b(0, 0, 1700), 0, 0]]; if (i === 0) L.push([b(0, 0, 900), 1500, -9]); if (i === 1) L.push([b(0, 0, 1100), 760, -5], [b(0, 0, 800), 1930, -13]);
  if (i === 2) L[0][2] = -5, L.push([K.lp(part('ways/bsb_0304.ogg', 300, 900, 0.42, 200, 500), 900), 260, -10], [b(0, 0, 900), 1240, -3]);
  return finish(room(K.mix(L, 3600), 1896 + v, 1600, 1500, 240, 50, -9, 300), 2600, -40, 900, 90);
}

// ================= the scow =================
function scowDrift() {
  const LEN = 12000, f = 1500, r = K.rng(1901), pont = load('lake/bsb_1444.flac'), hull = K.lp(K.hp(spread(K.rate(pont, 1.25), LEN + f, 1400, 1902), 220), 4600), stir = K.lp(K.hp(spread(K.rate(K.cut(load('water/bsb_0651.ogg'), 15400, 7600), 0.5), LEN + f, 1200, 1903), 160), 1900), L = [];
  [[900, 0, 0.72], [3300, 3, 0.66], [5900, 1, 0.78], [8200, 4, 0.7], [10700, 2, 0.75]].forEach(([t, n, k], i) => L.push([K.lp(K.hp(part('ropes/bsb_342' + n + '.ogg', 200 + 260 * i, 800, k, 160, 380), 160), 2600), t, -21 - 4 * r()]));
  [2100, 7100, 9600].forEach((t, i) => L.push([K.lp(hit('kenney/impactPlank_medium_00' + i + '.ogg', 170, 0.62, 120), 1200), t, -24 - 3 * r()]));
  const bed = fold(K.mix([[even(hull, -27), 0, 0], [even(stir, -27), 0, -2]], LEN + f), LEN, f);
  return K.norm(K.mix([[bed, 0, 0], [wrap(K.mix(L, LEN + 1000), LEN), 0, 0]], LEN), -1);
}
// One push of the pole: it goes in, finds the street, and he leans on it: the hull answers, the water behind it. The pole runs back up through his hands.
function pole(v) {
  const i = v - 1, k = [0.86, 0.8, 0.92][i], oar = K.lp(K.hp(whole('library/oar_a_' + v + '.wav', k), 150), 4200);
  return finish(K.mix([[drop(i, 0.7), 0, -4], [K.norm(K.fade(oar, 20, 260), 0), 30, 0], [K.lp(hit('library/logthud_v_' + v + '.wav', 170, 0.92, 120), 900), 235, -7], [K.lp(K.hp(part('ropes/bsb_342' + [2, 5, 0][i] + '.ogg', 420, 620, 0.8, 120, 320), 200), 2600), 420, -10], [K.lp(K.hp(part('ropes/bsb_1818.ogg', 300 + 300 * i, 330, 0.9, 90, 150), 500), 3600), 860, -15], [drop(i + 1, 1.1), 1130 + 40 * i, -13], [wave(1 + i, 0.95, 260, 700), 40, -14]], 1500), 5200, -40, 180, 80);
}
// She meets a wall: heavy and slow, everything loose on her shifts, and the water between slaps up.
function bump(v) {
  const i = v - 1; return finish(K.mix([[K.lp(hit('library/logthud_v_' + v + '.wav', 420, [0.52, 0.47, 0.56][i], 300), 1400), 0, 0], [K.lp(hit('kenney/impactWood_heavy_00' + [1, 3, 0][i] + '.ogg', 260, 0.5, 200), 1500), 2, -2], [thud(i, 260, 0.6, 500), 0, -3], [boards(i, [1.05, 0.95, 1.1][i], 320), 70, -13], [K.lp(K.hp(part('ropes/bsb_342' + [4, 1, 3][i] + '.ogg', 200, 620, 0.66, 100, 380), 150), 2200), 130, -9], [K.lp(K.hp(whole('library/splash_a_' + v + '.wav', 0.72), 260), 3600), [150, 110, 170][i], -7], [wave(1 + i, 1.05, 120, 700), 60, -13]], 1250), 4800, -40, 220, 60);
}

// ================= Enoch Tarr's water =================
// He opens another sluice: a bar knocked out (0), the board goes up in its iron slot, screaming, stopped at 0.75 s; and the water stands in the opening like a wall, and then runs. 3.8 s.
function sluice() {
  const L = [[K.lp(hit('rubberduck/metal_slam_01.ogg', 300, 0.74, 230), 3600), 0, -3], [K.lp(hit('kenney/impactWood_heavy_001.ogg', 200, 0.6, 150), 1400), 2, -3], [K.lp(K.hp(part('ways/bsb_0303.ogg', 60, 560, 0.62, 40, 160), 180), 3800), 170, -4], [K.lp(K.hp(part('snow/bsb_0902.ogg', 400, 560, 0.7, 20, 120), 220), 3600), 180, -10], [K.lp(hit('kenney/impactWood_heavy_004.ogg', 260, 0.5, 200), 1200), 750, -1], [K.lp(hit('kenney/impactMetal_medium_003.ogg', 260, 0.5, 200), 3000), 751, -6]];
  L.push([ride(rush(3200, 1921, 700, 4600, 0.4, 11), [[0, -30], [180, -7], [420, 0], [1300, -3], [2200, -9], [3200, -30]]), 620, 1], [ride(K.norm(K.lp(K.sat(K.norm(K.noise(2600, 'brown', 1925), 0), 2), 140), 0), [[0, -20], [250, 0], [1200, -6], [2600, -30]]), 700, -8]);
  L.push([wave(3, 0.62, 60, 900), 760, -1], [wave(2, 0.7, 200, 900), 1500, -6]); [1250, 1700, 2300].forEach((t, i) => L.push([K.lp(hit('library/logthud_v_' + (1 + i) + '.wav', 240, 0.6, 180), 1200), t, -9 - 3 * i]));
  return finish(K.mix(L, 3850), 6500, -44, 700, 45);
}
const inWater = (v, k) => K.mix([[K.lp(whole('library/fish_splash_a_' + (v === 1 ? 1 : 3) + '.wav', k), 5600), 0, 0], [K.lp(K.hp(whole('library/splash_a_' + (v === 1 ? 3 : 1) + '.wav', k * 0.9), 200), 4800), 18, -4]]);
const fizz = (from, len, rate) => { const x = spread(K.rate(load('lake/bsb_0491.ogg'), rate), len, 300, from); return K.norm(K.lp(K.hp(x, 130), 2200), 0); };
// He dives off a roof: feet leave the shingles, the water shuts over him, and what he had of air goes up behind him.
const dive = (v) => finish(K.mix([[K.lp(hit('kenney/footstep_wood_00' + v + '.ogg', 90, 0.8, 70), 1800), 0, -12], [K.norm(inWater(v, [0.64, 0.7][v - 1]), 0), 210, 0], [K.shape(K.sweep(220, 130, 70), 6, 40, 130), 232, -12], [K.hp(thud(v, 240, 0.8, 900), 110), 222, -7], [ride(fizz(1930 + v, 1150, 0.62), [[0, -24], [160, -3], [500, -5], [1150, -26]]), 380, -5]], 1600), 6000, -42, 260, 60);
// Where he swims, by what comes up: a handful, then a few, then a handful. The ear must find it over the flood, so it lies between 300 and 1500 Hz and never quite stops. A loop.
function bubbles() {
  const LEN = 6000, r = K.rng(1941), L = [];
  for (const [t, n, g] of [[150, 13, 0], [1350, 6, -4], [2250, 15, 0], [3700, 8, -3], [4650, 14, -1]]) for (let i = 0; i < n; i++) { const u = i / n, k = 0.55 + 0.75 * u + 0.35 * r(); L.push([K.lp(drop(Math.floor(r() * 3), k), 2600), t + 780 * Math.pow(u, 0.8) + 50 * r(), g - 5 - 6 * r()]); }
  const boil = fold(ride(fizz(1942, LEN + 900, 0.7), [[0, -6], [600, 0], [1200, -9], [2500, 0], [3400, -10], [5000, -1], [6000, -6], [6900, -0.5]]), LEN, 900);
  return K.norm(K.mix([[K.norm(wrap(K.mix(L, LEN + 700), LEN), 0), 0, 0], [K.norm(boil, 0), 0, -4]], LEN), -1);
}
// He comes up: the water breaks and runs off him, and he draws the breath he was dying for.
const gasp = (v) => K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(load('bsb/bsb_1103.ogg'), [2050, 6250][v - 1], 640), [0.94, 0.86][v - 1]), 320), 5200), 40, 260, 260), 0);
const up = (v) => finish(K.mix([[K.lp(K.hp(whole('library/splash_a_' + [2, 3][v - 1] + '.wav', [0.74, 0.68][v - 1]), 180), 5600), 0, 0], [wave([3, 2][v - 1], 1.15, 30, 700), 20, -7], [gasp(v), [240, 210][v - 1], -3], [K.lp(K.hp(part('bsb/bsb_1103.ogg', [21100, 9860][v - 1], 420, 0.92, 40, 260), 300), 4200), 980, -9], ...[520, 640, 790, 1010, 1240].map((t, i) => [drop(i, 1.1 + 0.12 * i), t, -13 - i])], 1600), 6500, -42, 200, 110);

// ================= the harpoon gun =================
// One shot, very hard. Not a revolver's crack: a short iron barrel, a big slow charge, and three pounds of iron leaving it, with the line running out behind.
function shot(v) {
  const i = v - 1, body = K.norm(K.shape(K.lp(K.hp(K.sat(K.norm(K.peak(K.noise(420, 'white', 1956 + v), 480 - 40 * i, 9, 0.8), 0), 2.4), 210), 1300), 1.5, 45, 130), 0), thump = K.norm(K.shape(K.sweep(300, 128 - 8 * i, 38), 1.2, 40, 150), 0), blast = K.norm(K.shape(K.lp(K.hp(K.sat(K.norm(K.noise(260, 'white', 1951 + v), 0), 2), 180), 2600), 0.6, 26, 80), 0), front = K.norm(K.shape(K.hp(K.head(load('bsb/bsb_29' + [49, 51][i] + '.flac'), 60, 0.4, 14), 900), 0, 6, 22), 0);
  const iron = K.lp(K.hp(hit('rubberduck/metal_slam_01.ogg', 260, 0.9 - 0.05 * i, 160), 420), 4600), rope = K.lp(K.hp(part('ropes/bsb_1795.ogg', 700 + 400 * i, 620, 1.5, 10, 480), 500), 5200), roll = K.lp(part('bsb/bsb_3180.flac', 1200, 1300, 1, 20, 900), 1400);
  return finishHard(K.mix([[front, 0, 0], [blast, 0.4, 1.5], [body, 0.6, 1], [thump, 1, -8], [iron, 3, -6], [rope, 45, -11], [K.lp(K.hp(part('ropes/bsb_1820.ogg', 200, 560, 1.3, 20, 380), 600), 5200), 70, -14], [K.hp(roll, 120), 60, -11]], 1400), 8500, -46, 420, 38, 2);
}
// The same with his head under: no crack at all. A blow in the chest, the iron's long hum, and the gas going up.
const under = () => finish(K.mix([[K.norm(K.shape(K.sweep(420, 104, 44), 3, 70, 200), 0), 0, -4], [K.hp(K.lp(shot(1), 700), 150), 0, 2], [K.shape(K.lp(K.hp(K.noise(420, 'pink', 1961), 260), 1100), 12, 60, 220), 6, -3], [ride(fizz(1962, 1200, 0.5), [[0, -20], [120, 0], [500, -5], [1200, -30]]), 70, 0]], 1450), 1900, -42, 350, 38);
// pressed a little, so it is hard by its body and not by one thin peak
function finishHard(x, lpHz, tailDb, outMs, hpHz, drive) { return finish(K.sat(K.norm(x, 0), drive), lpHz, tailDb, outMs, hpHz); }
const quiver = (ms, hz, seed) => { const x = new Float32Array(K.n(ms)); for (let i = 0; i < x.length; i++) { const t = i / 48000; x[i] = (Math.sin(2 * Math.PI * hz * t) + 0.5 * Math.sin(2 * Math.PI * hz * 2.76 * t)) * Math.exp(-t * 11) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 17 * t + seed)); } return x; };   // the shaft trembling, felt more than heard
const wood = (v) => finish(K.mix([[K.norm(K.head(load('circus/bsb_2531.ogg'), 200, 1, 20), 0), 0, -3], [K.lp(hit('library/logthud_v_' + (v + 1) + '.wav', 280, 0.72, 180), 2200), 1, 0], [K.lp(hit(CRACK[v * 2], 260, 0.8, 160), 4200), 2, -2], [thud(v, 160, 0.8, 500), 0, -4], [K.lp(quiver(420, [148, 132][v - 1], v), 900), 12, -13], [boards(v, 1.5, 200), 90, -14]], 620), 7000, -44, 120, 55);
const man = (v) => finishHard(K.mix([[K.norm(load('library/sacrifice_stab_a_' + [1, 3][v - 1] + '.wav'), 0), 0, 0], [K.lp(hit('flesh/lowpunch_' + v + '.flac', 200, 0.72, 140), 1400), 8, 0], [K.lp(hit('flesh/slap_0' + [2, 6][v - 1] + '.flac', 90, 0.66, 70), 2400), 10, -4], [cloth(v, 200, 0.9), 6, -10], [K.lp(hit('kenney/beltHandle1.ogg', 200, 0.9, 140), 3000), 60, -14]], 520), 7000, -42, 60, 50, 1.8);
// Loaded: the iron lifted (0), down the barrel (0.35 to 0.95), home with a knock (1.0), the hammer back (1.45). 1.6 s.
const loadIt = () => finish(K.mix([[K.lp(hit('kenney/handleSmallLeather2.ogg', 240, 0.9, 190), 3400), 0, -10], [K.lp(hit('rubberduck/metal_hit_01.ogg', 120, 0.62, 90), 3600), 60, -9], [K.lp(K.hp(part('ways/bsb_0303.ogg', 250, 600, 1.15, 60, 60), 520), 5200), 350, -9], [K.lp(K.hp(part('ropes/bsb_1819.ogg', 300, 560, 1.1, 60, 160), 600), 4600), 380, -13], [K.lp(hit('rubberduck/metal_slam_01.ogg', 260, 0.95, 170), 3600), 1000, -1], [K.lp(hit('kenney/impactWood_medium_002.ogg', 150, 0.62, 100), 1500), 1001, -5], [K.hp(hit('rubberduck/hammer_03.ogg', 40, 0.72, 26), 500), 1390, -10], [K.lp(K.hp(hit('bsb/bsb_1236.ogg', 60, 0.62, 36), 300), 6000), 1452, 0], [K.lp(hit('kenney/impactMetal_medium_001.ogg', 90, 0.66, 60), 3800), 1452.4, -4]], 1650), 8500, -46, 50, 90);

// ================= the bridge from the mill =================
// The flume's last piece, twelve metres of planks on two ropes, hangs on its end till he turns the winch. The picture lets it fall ever faster and it lies at 2.2 s (view\flood.js), so the
// rope runs the same way: nothing for half a second, then the drum turns nine times before 2.2 s, each turn sooner than the last. In two sounds: the drum is a metre from his hands, the blow comes from over the street.
const FALLS = 2200, faster = (x, from, pts, len) => { const y = new Float32Array(K.n(len)); let p = from * 48; for (let i = 0; i < y.length; i++) { const j = Math.floor(p) % (x.length - 1), f = p - Math.floor(p); y[i] = x[j] * (1 - f) + x[j + 1] * f; p += at(pts, i / 48); } return y; };
function bridgeRope() {
  const r = K.rng(1971), len = 3250, L = [];
  // the catch knocked out of the wheel, and the drum takes the weight
  L.push([K.lp(hit('kenney/impactMetal_medium_001.ogg', 110, 0.62, 80), 4200), 0, -5], [K.lp(hit('snow/bsb_0902.ogg', 60, 0.6, 46), 4600), 3, -7], [strain(700, 640, 0.6), 40, -13], [groan(1300, 700, 0.55, 1300), 60, -11]);
  // the drum: two knocks a turn, one harder than the other, till the bridge lies; then it runs on, slack, and stands
  for (let i = 1; i <= 18; i++) { const u = Math.sqrt(i / 18); L.push([K.lp(K.mix([[hit('kenney/impactWood_medium_00' + (i % 5) + '.ogg', 120, 0.62 + 0.14 * u, 80), 0, 0], [thud(i, 130, 0.72, 420), 0, -8]]), 1900 + 1200 * u), FALLS * u - 6 + 10 * r(), -12 + 7 * u - (i % 2 ? 2.5 : 0) - 1.5 * r()]); }
  [[2290, -9], [2430, -12], [2660, -16]].forEach(([t, g], i) => L.push([K.lp(hit('kenney/impactWood_medium_00' + i + '.ogg', 130, 0.5, 90), 1300), t, g]));
  // its axle, dry, climbing with it
  const axle = K.lp(K.hp(faster(K.cut(load('cart/bsb_2516.ogg'), 5200, 6000), 0, [[0, 0.3], [600, 0.45], [2200, 0.98], [2450, 0.5], [2900, 0.2]], 2900), 140), 2400);
  L.push([ride(K.norm(axle, 0), [[0, -34], [300, -20], [1200, -9], [2150, -2], [2300, -10], [2900, -40]]), 0, -8]);
  // two ropes over the edge of the boards: a hiss that rises
  const strand = (n, seed) => K.lp(K.hp(faster(spread(part('ropes/bsb_18' + n + '.ogg', 220, 860, 1, 20, 20), 5200, 160, seed), 0, [[0, 0.5], [500, 0.62], [2200, 1.35], [2400, 0.7], [2700, 0.5]], 2700), 380), 5200), RUN = [[0, -40], [350, -22], [1000, -10], [2170, 0], [2240, -9], [2500, -24], [2700, -44]];
  L.push([ride(K.norm(strand(19, 1973), 0), RUN), 0, 0], [ride(K.norm(strand(20, 1974), 0), RUN), 0, -3]);
  // it lies: both ropes go slack and drop on the boards
  L.push([K.lp(part('ropes/bsb_1818.ogg', 520, 260, 0.7, 4, 210), 3400), 2236, -9], [cloth(2, 220, 0.6, 8), 2262, -12], [thud(3, 160, 0.9, 700), 2300, -12]);
  return finish(room(K.mix(L, len), 1975, 420, 2600, 700, 14, -13, 250), 6200, -44, 260, 85);
}
// The blow, 0 s: its whole end on the leads and the stone of the church, every plank of it answering; it jumps once (0.26 s) and lies (0.43); a few stones go down into the water, and the far side of the street gives it back.
function bridgeLand() {
  // the front is one hard crack of wood, the body the boards above 170 Hz, the weight short and under them
  const slap = (k, i) => K.norm(K.mix([[K.hp(K.lp(hit(CRACK[i % 6], 130, k * 1.25, 60), 5200), 420), 0, 1], [K.hp(K.lp(hit('rubberduck/wood_slam_02.ogg', 460, k * (1 + 0.06 * i), 260), 4200), 170), 0, 2], [K.hp(hit('kenney/impactPlank_medium_004.ogg', 260, k * 1.3, 170), 200), 0.5, -1], [K.lp(hit('kenney/impactWood_heavy_00' + (i + 1) % 5 + '.ogg', 260, k * 0.8, 150), 900), 0.5, -4]]), 0), L = [];
  L.push([slap(0.62, 1), 0, 0], [K.shape(K.sweep(320, 124, 52), 1.5, 40, 150), 0.5, -9], [thud(1, 300, 0.56, 480), 0.5, -8], [K.lp(hit('stone/stone_2.flac', 240, 0.6, 170), 3000), 2, -5]);
  // the planks run after one another, away from the end that struck
  [[34, 1.02, -8], [62, 0.9, -8], [88, 1.1, -10], [121, 0.96, -10], [150, 1.14, -13], [186, 1.04, -14]].forEach(([t, k, g], i) => L.push([K.hp(K.lp(hit(['kenney/impactPlank_medium_002.ogg', 'rubberduck/wood_hit_02.ogg', 'kenney/impactPlank_medium_000.ogg', 'rubberduck/wood_hit_04.ogg'][i % 4], 170, k, 110), 4200), 240), t, g + 2]));
  L.push([boards(1, 0.72, 520), 40, -5], [boards(4, 0.8, 420), 180, -9], [slap(0.66, 2), 262, -8], [thud(2, 220, 0.6, 480), 262, -15], [slap(0.74, 0), 431, -15], [groan(2100, 900, 0.5, 1200), 330, -15]);
  // what it broke off the wall
  L.push([K.lp(K.hp(part('mine/bsb_1634.ogg', 5950, 700, 0.9, 30, 460), 200), 3800), 70, -14]); [[690, 0.72, -13], [835, 1, -17], [1120, 0.86, -18]].forEach(([t, k, g], i) => L.push([drop(i, k), t, g], [K.lp(K.hp(whole('library/fish_splash_a_' + (1 + i % 3) + '.wav', 0.9), 300), 4200), t + 6, g - 6]));
  return finish(K.sat(K.norm(room(K.mix(L, 1700), 1981, 900, 1900, 420, 95, -12, 500), 0), 2.6), 6200, -42, 520, 48);
}

const SOUNDS = {
  dam_break: { count: 2, make: damSide }, valley_air: { make: valley }, thunder_far: { count: 2, make: thunder }, dam_air: { make: damAir }, dam_crack: { count: 4, make: damCrack },
  flood_air: { make: flood }, bell_drown: { count: 3, make: bell }, scow_drift: { make: scowDrift }, scow_pole: { count: 3, make: pole }, scow_bump: { count: 3, make: bump },
  sluice_open: { make: sluice }, tarr_dive: { count: 2, make: dive }, tarr_bubbles: { make: bubbles }, tarr_up: { count: 2, make: up },
  harpoon_shot: { count: 2, make: shot }, harpoon_under: { make: under }, harpoon_wood: { count: 2, make: wood }, harpoon_man: { count: 2, make: man }, harpoon_load: { make: loadIt },
  bridge_rope: { make: bridgeRope }, bridge_land: { make: bridgeLand },
};
module.exports = { SOUNDS };
if (require.main === module) P.run(SOUNDS, OUT);
