#!/usr/bin/env node
// The mine under Lantern Gulch (level 2), and a lever that more levels will have. Built offline (Hank, SD, 2026-12-28; all
// "mine" until Robin has heard it).
//     node sfx\wave-15-mine\build.js [name ...]
//
// Robin, 2026-12-28, in Wade, GD's chat: "Make the other levels longer. THis was a great change." So the gulch has a mine now: a
// tunnel to a station, a high room dug out after the silver, a hall on pillars of rock, and in the middle a way that is buried.
// He lights the charge that lies there and runs (the fuse burns 6 s); the heap is gone in the instant it goes off, so it
// is the ear that is told how the rock comes down.
//
// Real recordings, all CC0: a wheelbarrow of limestone tipped out and filled (bsb_1634, 1635), stones of 1 to 3 kg let fall
// (snow\bsb_1022), a trailer's iron handbrake (mine\bsb_1231), drops of water (ore\), the wind heard from inside a house
// (snow\bsb_1714), beams and boards (barn\, woodcrack\, rubberduck\), metal (rubberduck\, kenney\). Dust and rumble are noise.
'use strict';
const fs = require('fs');
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-15-mine', REF = 'sfx/ref/', PRE = 2;
fs.mkdirSync(OUT, { recursive: true });
const load = (f) => K.load(REF + f), even = (x, db) => K.gain(x, db - K.toDb(K.rms(x)));
function fold(w, lenMs, foldMs) { const N = K.n(lenMs), f = K.n(foldMs), y = new Float32Array(N); if (w.length < N + f) throw new Error('fold: ' + ((N + f - w.length) / 48).toFixed(0) + ' ms short');
  for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i]; return y; }
function wrap(x, lenMs) { const N = K.n(lenMs), y = new Float32Array(N); for (let i = 0; i < x.length; i++) y[i % N] += x[i]; return y; }
const part = (file, fromMs, lenMs, rate, inMs, outMs) => K.norm(K.fade(K.cut(K.rate(K.cut(load(file), fromMs, lenMs * rate + 10), rate), 0, lenMs), inMs, outMs), 0);
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
const finish = (x, lpHz, tailDb, outMs, hpHz) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 60), lpHz || 10000), tailDb || -48, PRE, 10), -1), 0, outMs || 10);
// rough rock on every side of a dry sound: what comes back of it, fallMs long, soon dull, for rock this rough scatters the highs
function rock(x, seed, fallMs, fromHz, toHz, firstMs) { const ir = K.shape(K.glide(K.noise(fallMs, 'white', seed), fromHz, toHz, 'lp', 0.7), 5, 0, fallMs * 0.75); return K.convolve(x, K.mix([[ir, firstMs, 0], [K.shape(K.lp(K.noise(40, 'white', seed + 1), 2600), 1, 0, 30), firstMs * 2.3, -6]], fallMs + firstMs)); }
// a slow change of level over the whole of x: points [ms, 0 to 1]
const line = (x, pts) => { const y = new Float32Array(x.length); for (let i = 0, k = 0; i < x.length; i++) { const t = i / 48; while (k < pts.length - 2 && t > pts[k + 1][0]) k++; const [a, b] = [pts[k], pts[k + 1]], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); y[i] = x[i] * (a[1] + (b[1] - a[1]) * u); } return y; };
const STONES = [208, 1721, 4652, 8294, 10105, 11701];   // where single stones strike in bsb_1022
const stone = (n, lenMs, rate) => part('snow/bsb_1022.ogg', STONES[n % 6] - 4, lenMs, rate, 1, lenMs * 0.6);

// ---- the rock comes down ----------------------------------------------------------------------------------------------
// It begins in the blast's own instant and lies under it for the first quarter of a second. The props break, then the
// great blocks (stones at under half their speed) go over one another in a slide of rubble; it thins out from 1.4 s; the last
// stones roll out one by one and the dust runs on by itself to the end.
function rockFall() {
  const LEN = 3900, r = K.rng(1501), L = [];
  const slide = (from, len, rate, seed) => K.lp(part('mine/bsb_1634.ogg', from, len, rate, 40, len * 0.35), 7000);
  L.push([slide(6180, 1900, 0.55), 90, -1], [K.lp(slide(5900, 2350, 0.42), 4500), 220, 0], [slide(6350, 1100, 0.75), 700, -7]);
  // the great blocks: thick and fast at first, then fewer
  [[130, 0], [300, 2], [440, 4], [590, 1], [760, 3], [930, 5], [1120, 0], [1330, 2], [1560, -1], [1760, -3]].forEach(([t, db], i) => { const x = K.lp(K.hp(stone(i, 420, 0.4 + 0.12 * r()), 70), 4200); L.push([x, t, db]); });
  // smaller ones that jump off them, and the last to come to rest
  [[520, -4], [850, -3], [1230, -3], [1450, -3], [1680, -2], [1950, -2], [2170, -4], [2290, -8], [2620, -1], [2770, -5], [2860, -9], [2925, -13], [2970, -17]].forEach(([t, db], i) => L.push([stone(i + 2, 200, 0.62 + 0.25 * r()), t, db]));
  L.push([K.lp(part('woodcrack/crack09.flac', 210, 620, 0.6, 1, 380), 3600), 60, -4], [K.lp(hit('rubberduck/wood_breaking_01.ogg', 420, 0.62, 300), 3000), 330, -7]);
  // the ground shakes, and is still when the great blocks lie
  const shake = K.wobble(K.lp(K.hp(K.noise(2300, 'pink', 1511), 45), 170), 0.7, 11, 1512); L.push([K.norm(line(shake, [[0, 0], [160, 0.9], [900, 1], [1500, 0.45], [2300, 0]]), 0), 60, -10]);
  // gravel that runs after it, and the dust
  for (const [t, from, rate, db] of [[1500, 480, 0.8, -13], [2050, 7380, 0.9, -17], [2500, 10380, 1, -22]]) L.push([K.lp(part('mine/bsb_1635.flac', from, 900, rate, 60, 600), 6500), t, db]);
  const dust = K.wobble(K.lp(K.hp(K.noise(3700, 'pink', 1521), 1800), 6500), 0.55, 9, 1522); L.push([K.norm(line(dust, [[0, 0], [500, 1], [1500, 0.8], [2600, 0.45], [3700, 0]]), 0), 150, -15]);
  const dry = K.mix(L, LEN), wet = rock(dry, 1531, 1300, 3600, 450, 16);
  return finish(K.cut(K.mix([[dry, 0, 0], [even(wet, K.toDb(K.rms(dry)) - 9), 0, 0]], LEN), 0, LEN), 9000, -54, 500, 55);
}

// ---- the lever ----------------------------------------------------------------------------------------------------------
// A bar of iron as long as his leg, on a plate. The catch lets go, the bar goes over with a short dry groan, and is thrown home at
// 0.33 s: iron on iron, the weight of the rods behind it in the wall, and the catch falls in after.
function lever(v) {
  const i = v - 1, B = 'mine/bsb_1231.ogg', HOME = 330;
  const groan = K.lp(K.hp(part(B, [280, 4290][i], 250, [0.62, 0.7][i], 40, 110), 220), 3400);
  const tick = (n, len, rate) => K.hp(hit('rubberduck/metal_hit_0' + n + '.ogg', len, rate, len * 0.6), 500);
  const blow = K.lp(K.hp(hit('kenney/impactMetal_medium_00' + [2, 4][i] + '.ogg', 200, [0.6, 0.55][i], 160), 120), 4200), plate = K.lp(hit('rubberduck/metal_slam_01.ogg', 380, [0.82, 0.74][i], 260), 1500);
  const rods = K.lp(hit('rubberduck/metal_sheet_0' + [5, 3][i] + '.ogg', 420, [0.55, 0.5][i], 300), 1300), clang = K.lp(K.hp(part(B, [2060, 9330][i], 170, 0.7, 0.5, 120), 500), 5200);
  const post = K.lp(hit('kenney/impactWood_heavy_00' + [2, 4][i] + '.ogg', 160, 0.62, 110), 900);
  return finish(K.mix([[tick(3, 80, 1.15), 0, -9], [tick(1, 60, 0.9), 26, -15], [groan, 60, -10], [clang, HOME, -3], [blow, HOME, 0], [plate, HOME + 1, -3], [rods, HOME + 2, -9], [post, HOME + 1, -5], [tick([1, 3][i], 90, 0.8), HOME + [118, 104][i], -11]], 900), 8000, -46, 80, 70);
}

// ---- the air under the hill --------------------------------------------------------------------------------------------
// A loop of 28 s. Next to nothing, and close: a draught goes through the tunnels from the mouth to the back, long and low. The roof is held up by timber,
// and the timber speaks: one long groan and two ticks. Grit runs down a wall, a pebble after it. Water drops, three times, far off in the dark. All of it
// comes back from the rock.
const AIR = 28000, AF = 3500;
function mineAir() {
  const draught = K.wobble(K.peak(K.peak(K.lp(K.hp(K.cut(load('snow/bsb_1714.ogg'), 78000, AIR + AF), 60), 480), 96, 3, 1.2), 210, 3, 1.4), 0.45, 0.16, 1541);
  const tick = (n, r) => K.lp(hit('rubberduck/wood_hit_0' + n + '.ogg', 140, r, 90), 1500);
  const groan = K.lp(K.hp(part('barn/bsb_0539.ogg', 13440, 1500, 0.36, 300, 800), 90), 900);
  const drop = (n, r) => { const [f, at] = [['1385', 13324], ['1387', 16543], ['1385', 17744]][n]; return K.lp(K.hp(K.norm(K.shape(K.rate(K.cut(load('ore/bsb_' + f + '.ogg'), at - 3, 170 * r), r), 1, 60, 150), 0), 260), 4200); };
  const grit = K.lp(K.hp(part('mine/bsb_1635.flac', 4400, 1300, 0.8, 200, 800), 500), 4200);
  const L = [[drop(0, 0.85), 2600, -4], [tick(5, 0.55), 6100, -8], [groan, 6700, -11], [grit, 12300, -9], [stone(3, 160, 0.9), 13150, -15], [stone(1, 120, 1.05), 13330, -20], [drop(1, 0.75), 16900, -6], [tick(7, 0.6), 21400, -11], [drop(2, 0.95), 24300, -3]];
  const dry = K.mix(L, AIR), far = rock(dry, 1551, 2300, 3200, 380, 24);
  const heard = wrap(K.mix([[dry, 0, -9], [even(far, K.toDb(K.rms(dry)) - 1), 0, 0]], AIR + 2500), AIR);
  const x = K.mix([[fold(even(draught, -26), AIR, AF), 0, 0], [even(heard, -34), 0, 0]], AIR);
  // It is begun 10.5 s in: packing leaves a small step at a file's ends, and here there is none (work\jointest.js tries the places)
  const N = x.length, y = new Float32Array(N); for (let i = 0; i < N; i++) y[i] = x[(i + K.n(10500)) % N]; return y;
}

const SOUNDS = {
  mine_air: { count: 1, loop: true, make: mineAir },
  rock_fall: { count: 1, make: rockFall },
  lever_throw: { count: 2, make: lever },
};
module.exports = { SOUNDS };
if (require.main === module) { const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
    for (let v = 1; v <= s.count; v++) { const x = s.loop ? K.norm(s.make(v), -1) : s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
      console.log((name + '_' + v).padEnd(15) + (x.length / 48000).toFixed(2).padStart(6) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' rms ' + K.toDb(K.rms(x)).toFixed(1) + '  ' + K.envLine(x, x.length / 48 / 60).slice(0, 62)); } } }
