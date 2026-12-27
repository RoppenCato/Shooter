#!/usr/bin/env node
// Level 4, "The Canyon Queen": a grand hotel on a mesa over canyons at dusk (Hank, SD, 2026-12-26; all "mine" until
// Robin has heard it). Robin, 2026-12-26, in Wade, GD's chat: "Now i want you to make a level, which is a massive
// hotel in the mountains. You should start on a path leading up to the hotel... The hotel should overlook great
// canyons around. The hotel should have a big basement, and some smaller houses around. Secret tunnels connecting.
// There should be a grand reception and big grand stairs." And: "Make sure its not so square and empty. It should
// feel immersive".
//   node sfx\wave-4-hotel\build.js [name ...]   writes work\sfx\wave-4-hotel\<name>_<n>.wav (48 kHz, one side each)
//
// WHAT IS A RECORDING AND WHAT IS MADE. The common library first (Robin, 2026-11-01): it has a real wind (the
// Survival game's gust_a, four gusts cut from BigSoundBank's "Strong wind #1") and real rain on water (its
// rain_water_a, BigSoundBank's "Rain on puddle"); Robin's verdict on both there: they play in that game. So the
// mountain wind is that wind, chained into a loop, with shaped noise only under it to fill the lulls; the slot's moan
// is that wind through a narrow band; the house hears it through its walls; the fountain is that rain, slower, under
// bubbles made by sums (each a small tone that rises and dies, as a bubble in water does). The drips are such bubbles
// too, and the tunnels' air is noise: no recording of a cave is in the studio. The stone, the wood, the creaks, the
// clock's works and the man's cry are plain recordings (all CC0, sfx\ref\README.md).
//
// THE LOOPS ARE SHORT AND HAVE ONE SIDE, because this level has 0.4 MB and noise is the dearest thing there is to
// store. A bed (wind_mountain, wind_slot, hotel_hush, tunnel_air) is played by the game twice at once: one copy to
// the left at its own speed, one to the right started half the loop in and 6 in 100 slower. The two never meet the
// same way twice in three minutes, so a loop of 12 to 16 s does the work of a long one with two sides. They are
// stored at 16 kHz (nothing in them is above 7 kHz; the fountain and the clock at 24 kHz); _loops.js encodes them.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-4-hotel';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every one-shot's first sample

const load = (f) => K.load(REF + f);
const even = (x, db) => K.gain(x, db - K.toDb(K.rms(x)));                 // by its average level
// a loop of lenMs from lenMs + foldMs of sound: the tail folded under the head, so the end runs into the start
function fold(w, lenMs, foldMs) {
  const N = K.n(lenMs), f = K.n(foldMs), y = new Float32Array(N);
  for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i];
  return y;
}
// a loop of lenMs from a longer timeline: what runs over the end is laid on the start
function wrap(x, lenMs) {
  const N = K.n(lenMs), y = Float32Array.from(x.subarray(0, N));
  for (let i = N; i < x.length; i++) y[(i - N) % N] += x[i];
  return y;
}
// a filter run twice round a loop, the second round kept: the loop's start then carries on from its end
function round(x, fx) { const two = new Float32Array(x.length * 2); two.set(x); two.set(x, x.length); return Float32Array.from(fx(two).subarray(x.length)); }
// a strike from a recording: from 2 ms before its onset, lenMs of the result at `rate`, dying over fallMs
function hit(file, lenMs, rate, fallMs) {
  const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs);
  return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0);
}
// a piece of a recording (its quiet ends cut off first): fromMs for lenMs (of the result) at `rate`, fading in and out
function piece(file, fromMs, lenMs, rate, inMs, outMs) {
  let x = K.cut(K.trim(load(file), -45, 2, 30), fromMs, lenMs * rate + 6);
  if (rate !== 1) x = K.rate(x, rate);
  return K.norm(K.fade(K.cut(x, 0, lenMs), inMs === undefined ? 25 : inMs, outMs === undefined ? lenMs * 0.35 : outMs), 0);
}
function finish(x, lpHz, tailDb) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 50), lpHz || 8000), tailDb || -55, PRE, 12), -1), 0, 8); }
function report(name, x) {
  const st = K.n(2000); let line = '';
  for (let i = 0; i + st <= x.length && line.length < 80; i += st) line += ' ' + K.toDb(K.rms(x.subarray(i, i + st))).toFixed(0);
  console.log(name.padEnd(16) + (x.length / 48000).toFixed(2).padStart(6) + ' s  peak ' + K.toDb(K.peakOf(x).peak).toFixed(1) + '  rms ' + K.toDb(K.rms(x)).toFixed(1) + '  loud ' + K.loud(x).toFixed(1) + '  seam ' + x[x.length - 1].toFixed(3) + ' -> ' + x[0].toFixed(3) + '\n   rms every 2 s:' + line);
}
// a smooth line that wanders between 0 and 1, about hz turns a second
function curve(N, hz, seed) {
  const r = K.rng(seed), step = Math.max(1, Math.round(K.SR / hz)), y = new Float32Array(N); let a = r(), b = r();
  for (let i = 0; i < N; i++) { if (i && i % step === 0) { a = b; b = r(); } const k = (i % step) / step; y[i] = a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * k)); }
  return y;
}
// wind in a gap: a narrow band whose pitch wanders from lo to hi by the line c (0 to 1)
function moan(x, lo, hi, q, c) {
  const y = new Float32Array(x.length), d = 1 / q; let low = 0, band = 0;
  for (let i = 0; i < x.length; i++) { const f = 2 * Math.sin(Math.PI * lo * Math.pow(hi / lo, c[i]) / K.SR); low += f * band; const high = x[i] - low - d * band; band += f * high; y[i] = band; }
  return y;
}
// such a line that ends where it starts, for a loop: `turns` turns round N samples
function loopCurve(N, turns, seed) {
  const r = K.rng(seed), p = []; for (let k = 0; k < turns; k++) p.push(r());
  const y = new Float32Array(N); for (let i = 0; i < N; i++) { const u = i / N * turns, k = Math.floor(u), t = u - k, a = p[k % turns], b = p[(k + 1) % turns]; y[i] = a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * t)); }
  return y;
}
// times a line: x[i] * (floor + (1 - floor) * c[i]^power)
function swell(x, c, floor, power) { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * (floor + (1 - floor) * Math.pow(c[i], power || 1)); return y; }
// Bubbles in water: each a small tone that rises a little and dies fast (the larger the bubble, the lower and the
// longer). perSec of them between fLo and fHi, laid round a loop of N samples. `at` gives the moments for single drops.
function bubble(y, at, f, amp, ring, r) {
  const N = y.length, d = (0.043 * f + 0.0014 * Math.pow(f, 1.5)) / (ring || 1), sig = (0.08 + 0.5 * r()) * d, len = Math.floor(K.SR * 6.9 / d); let ph = 0;
  for (let i = 0; i < len; i++) { const t = i / K.SR; ph += 2 * Math.PI * f * (1 + sig * t) / K.SR; y[(at + i) % N] += amp * Math.min(1, i / 24) * Math.exp(-d * t) * Math.sin(ph); }
}
function bubbles(ms, perSec, fLo, fHi, seed) {
  const N = K.n(ms), y = new Float32Array(N), r = K.rng(seed), count = Math.round(ms / 1000 * perSec);
  for (let k = 0; k < count; k++) { const f = fLo * Math.pow(fHi / fLo, r()); bubble(y, Math.floor(r() * N), f, Math.pow(r(), 2.2) * Math.pow(fLo / f, 0.45), 1, r); }
  return y;
}

// ---- the winds ----------------------------------------------------------------------------------------------------
// The real wind: the library's gusts (five seconds each, each rising and dying) chained round a loop, each a little
// slower or faster than recorded, the next one rising as the last one dies.
function realWind(lenMs, order, rates) {
  const step = lenMs / order.length;
  return wrap(K.mix(order.map((v, k) => [K.norm(K.rate(load('library/gust_a_' + v + '.wav'), rates[k]), 0), k * step, 0]), lenMs + 8000), lenMs);
}
const WIND = 16000, WFOLD = 3000;
// Out of doors on the mountain: the path on its west face, the mesa's rim, the bridge. The real wind, slower than
// recorded so the air is bigger, five gusts round the loop. Under it, made: the hollow of the canyon (a low band that
// wanders, as wind over a great space does) and a little dry air on rock and brush, so the lulls are never empty.
function mountain() {
  const ms = WIND + WFOLD, N = K.n(ms);
  const real = round(realWind(WIND, [1, 2, 3, 4, 2], [0.9, 0.86, 0.92, 0.88, 1.04]), (y) => K.hp(y, 60));
  const hollow = swell(moan(K.noise(ms, 'pink', 44), 120, 230, 2.2, curve(N, 0.12, 45)), curve(N, 0.17, 46), 0.35, 1);
  const air = K.wobble(K.wobble(K.bp(K.noise(ms, 'white', 47), 1250, 0.5), 0.7, 0.24, 48), 0.4, 1.9, 49);
  const brush = K.wobble(K.hp(K.lp(K.noise(ms, 'white', 50), 4800), 2400), 0.9, 0.33, 51);
  const under = fold(K.mix([[even(hollow, -27), 0, 0], [even(air, -31), 0, 0], [even(brush, -40), 0, 0]], ms), WIND, WFOLD);
  return K.mix([[even(real, -19), 0, 0], [under, 0, 0]], WIND);
}
// In the cleft and the slot (rock 5 m apart, 15 m high): the wind squeezed. The same real wind, driven through two
// narrow bands: a moan that wanders between two notes and a thin whistle over it that comes and goes; a little of
// the wind itself for the rush of air, without its weight.
const SLOT = 12000;
function slot() {
  const N = K.n(SLOT);
  const real = realWind(SLOT, [3, 1, 4, 2], [1.0, 1.06, 0.96, 1.1]);
  const twice = (c) => { const y = new Float32Array(2 * N); y.set(c); y.set(c, N); return y; };          // a line for two rounds of the loop
  const low = round(real, (y) => moan(y, 190, 330, 7, twice(loopCurve(N, 3, 62))));
  const high = swell(round(real, (y) => moan(y, 520, 760, 11, twice(loopCurve(N, 4, 65)))), loopCurve(N, 4, 66), 0, 2.2);
  const rush = round(real, (y) => K.lp(K.hp(y, 320), 2400));
  return K.mix([[even(low, -21), 0, 0], [even(high, -33), 0, 0], [even(rush, -27), 0, 0], [even(K.hp(real, 120), -30), 0, 0]], SLOT);
}

// ---- indoors: a big wooden house at dusk ----------------------------------------------------------------------------
// The wind is outside the walls (only its weight comes through), the rooms' own still air, and the house working as
// the day's heat leaves it: a board ticks, a beam gives, something settles a floor above. Three such moments in the
// loop (played twice at once, that is one every two or three seconds, from one side or the other), none within two seconds
// of its join, no two alike. No clock in it: the clock is clock_tick, a sound with a place, so that it is heard in the
// lobby and not in the cellar.
const HUSH = 14000, HFOLD = 2500;
function hush() {
  const ms = HUSH + HFOLD, N = K.n(ms);
  const outside = round(realWind(HUSH, [2, 4, 1, 3], [0.84, 0.8, 0.86, 0.82]), (y) => K.lp(K.hp(y, 60), 320));                     // the real wind, through the walls
  const rooms = K.wobble(K.lp(K.hp(K.noise(ms, 'pink', 83), 150), 900), 0.25, 0.3, 84);
  const flue = swell(moan(K.noise(ms, 'pink', 85), 260, 340, 6, curve(N, 0.1, 86)), curve(N, 0.14, 87), 0, 2.5);       // a chimney far off in the house
  const air = K.mix([[even(outside, -24), 0, 0], [fold(K.mix([[even(rooms, -31), 0, 0], [even(flue, -38), 0, 0]], ms), HUSH, HFOLD), 0, 0]], HUSH);
  const far = (x, lpHz) => { const d = K.lp(x, lpHz); return K.mix([[d, 0, 0], [K.echo(d, { returns: [[31, -9, lpHz * 0.7], [58, -13, lpHz * 0.5]], tail: { startMs: 40, fallMs: 700, db: -15, fromHz: lpHz * 0.8, toHz: 300 }, seed: 9 }), 0, 0]]); };
  const tick = (f, rate, lpHz) => far(K.norm(K.shape(K.head(K.rate(load(f), rate), 140, 2, 30), 0, 20, 110), 0), lpHz);
  const creak = (f, from, len, rate, lpHz) => far(piece(f, from, len, rate, 40, len * 0.5), lpHz);
  const L = [[air, 0, 0],
    [tick('woodcrack/crack03.flac', 0.7, 1500), 2600, -6],                       // a board, near
    [creak('library/creak_b_3.wav', 60, 520, 0.6, 1100), 7400, -10],              // a beam giving
    [tick('rubberduck/wood_hit_05.ogg', 0.8, 800), 11000, -12],                   // something a floor above, twice
    [tick('woodcrack/crack08.flac', 0.62, 1200), 11450, -15]];
  return wrap(K.mix(L, HUSH + 1200), HUSH);
}
// The long-case clock in the lobby: its works, the case's wood answering, tick and tock a second apart. Four beats,
// no two quite the same, so the loop is four seconds.
function clock() {
  const r = K.rng(1880), L = [];
  const works = K.hp(K.cut(K.trim(load('rubberduck/lock_open_01.ogg'), -45, 2, 30), 0, 60), 900);
  for (let k = 0; k < 4; k++) {
    const tock = k % 2 === 1, rate = (tock ? 0.8 : 0.98) * (0.98 + 0.04 * r());
    const click = K.norm(K.shape(K.rate(works, rate), 0, 8, 45), 0);
    const wood = K.lp(K.hp(hit('kenney/impactWood_medium_00' + [1, 3, 2, 4][k] + '.ogg', 150, tock ? 0.66 : 0.8, 110), 180), tock ? 900 : 1300);
    const wheel = K.hp(K.norm(K.shape(K.rate(works, rate * 1.5), 0, 3, 20), 0), 2500);       // the escape wheel dropping, a moment after
    L.push([click, 6 + k * 1000, tock ? -2 : 0], [wood, 6 + k * 1000, tock ? -5 : -8], [wheel, 6 + k * 1000 + 46 + 6 * r(), -15]);
  }
  const dry = K.mix(L, 4000);
  const lobby = K.echo(dry, { returns: [[19, -15, 2500], [37, -19, 1800]], tail: { startMs: 30, fallMs: 600, db: -24, fromHz: 2500, toHz: 500 }, seed: 5 });      // the lobby's stone floor
  return K.norm(round(wrap(K.mix([[dry, 0, 0], [lobby, 0, 0]], 4700), 4000), (y) => K.lp(K.hp(y, 150), 7000)), -1);
}

// ---- water ----------------------------------------------------------------------------------------------------------
// The fountain in the forecourt: water running off a stone bowl into a basin four metres wide. Many small streams into
// still water: the patter (the Survival game's rain on water, slower and darker, so the drops are larger), bubbles
// large and small under it, the sheet of water coming off the bowl's edge, a little of the basin's own low sound.
const FOUNT = 10000, FFOLD = 1500;
function fountain() {
  const ms = FOUNT + FFOLD;
  const rain = K.rate(load('library/rain_water_a_1.wav'), 0.62);          // 16 s becomes 25.8 s, an octave less a third down
  const patter = K.lp(K.hp(K.cut(rain, 1000, ms), 400), 6500);
  const sheet = K.wobble(K.wobble(K.bp(K.noise(ms, 'white', 91), 1900, 0.6), 0.35, 11, 92), 0.3, 2.2, 93);
  const basin = K.wobble(K.lp(K.hp(K.noise(ms, 'pink', 94), 110), 320), 0.4, 3.1, 95);
  const air = fold(K.mix([[even(patter, -22), 0, 0], [even(sheet, -33), 0, 0], [even(basin, -36), 0, 0]], ms), FOUNT, FFOLD);
  const small = bubbles(FOUNT, 150, 900, 4200, 96), big = bubbles(FOUNT, 26, 320, 900, 97), plop = bubbles(FOUNT, 2.2, 240, 420, 98);
  const all = K.sat(K.norm(K.mix([[air, 0, 0], [even(small, -24), 0, 0], [even(big, -24), 0, 0], [even(plop, -31), 0, 0]], FOUNT), -1), 3);      // the loudest bubbles held in
  return K.norm(round(all, (y) => K.lp(K.hp(y, 90), 10000)), -1);
}
// The tunnels under the mesa: close air (a low weight on the ears, the least hiss), and water finding its way down
// through the rock: five drips in the loop (ten, played twice at once), near and far, each into its own small pool
// so no two have one note, each with the tunnel's short ring after it.
const TUNNEL = 14000, TFOLD = 2500;
function tunnel() {
  const ms = TUNNEL + TFOLD, N = K.n(ms), r = K.rng(1884);
  const weight = swell(K.lp(K.hp(K.noise(ms, 'brown', 101), 45), 130), curve(N, 0.13, 102), 0.5, 1);
  const close = K.wobble(K.bp(K.noise(ms, 'pink', 103), 420, 0.5), 0.3, 0.23, 104);
  const air = fold(K.mix([[even(weight, -23), 0, 0], [even(close, -32), 0, 0]], ms), TUNNEL, TFOLD);
  const ring = (x, seed) => K.echo(x, { returns: [[14, -7, 3500], [29, -10, 2800], [47, -13, 2200], [83, -16, 1500]], tail: { startMs: 50, fallMs: 900, db: -13, fromHz: 2800, toHz: 500 }, seed });
  const L = [[air, 0, 0]];
  // [at ms, the pool's note Hz, dB, how far (a low-pass)]
  const drips = [[1400, 1650, -6, 6000], [4300, 1180, -13, 2400], [4650, 2050, -16, 3000], [7700, 1320, -4, 6500], [10900, 1900, -10, 3200]];
  drips.forEach(([at, hz, db, lpHz], k) => {
    const y = new Float32Array(K.n(400));
    bubble(y, K.n(4), hz, 1, 2.6, r); bubble(y, K.n(4 + 22 + 30 * r()), hz * (1.25 + 0.3 * r()), 0.35, 2, r);            // the drop, and the small one it throws up
    const tickN = K.shape(K.hp(K.noise(6, 'white', 200 + k), 2500), 0.2, 0.5, 4);                                       // the drop meeting the water
    const dry = K.lp(K.mix([[K.norm(y, 0), 0, 0], [K.norm(tickN, 0), 3, -14]]), lpHz);
    L.push([K.mix([[dry, 0, 0], [ring(dry, 300 + k), 0, 0]]), at, db]);
  });
  return K.norm(wrap(K.mix(L, TUNNEL + 1500), TUNNEL), -1);
}

// ---- the rooms (added 2026-12-27; Wade, GD's request the same day, after Robin's "basement + engine room") ----------------
// Build these alone, so no file the game already plays is written anew:
//   node sfx\wave-4-hotel\build.js hotel_engine garden_pond hearth_fire billiard_balls
//
// The hotel's steam engine in the cellar: older and slower than the brewery's (wave-5-lake's steam_engine, which
// has 45 turns a minute). Thirty turns a minute, so a breath a second, strong then weak. Each breath is longer and
// lower; the weak one has a wheeze in it (a gland that leaks); once a turn a worn bearing knocks, just before the
// strong breath; the belt up to the shaft under the ceiling slaps where its joint goes over the pulley, and the
// shaft rumbles; all of it in a stone cellar. Made, as the brewery's is: no recording of an engine is on this PC.
// The knock, the valve and the belt are real iron and leather.
const HENG = 6000, HBEAT = 1000, HFOLD2 = 1000;
function hotelEngine() {
  const L = [];
  for (let k = 0; k < 6; k++) {
    const strong = k % 2 === 0, at = 40 + k * HBEAT, ms = 780;
    const breath = K.shape(K.glide(K.noise(ms, 'pink', 700 + k), strong ? 760 : 660, strong ? 250 : 230, 'bp', 0.9), 16, 70, strong ? 640 : 520);
    const hushN = K.shape(K.lp(K.hp(K.noise(ms, 'white', 710 + k), 1200), 2800), 20, 40, 380);
    const thump = K.shape(K.sweep(300, strong ? 62 : 56, 38), 5, 40, 250);
    L.push([K.norm(breath, 0), at, strong ? 0 : -4], [K.norm(hushN, 0), at, strong ? -6 : -8], [K.norm(thump, 0), at, strong ? -12 : -15]);
    if (!strong) {
      const N = K.n(520), c = new Float32Array(N); for (let i = 0; i < N; i++) c[i] = i / N;
      L.push([K.norm(K.shape(moan(K.noise(520, 'white', 720 + k), 900, 1500, 9, c), 120, 80, 300), 0), at + 60, -17]);        // the wheeze
    }
    L.push([K.hp(hit('kenney/impactMetal_light_00' + (k % 2 ? 2 : 4) + '.ogg', 90, 0.9, 70), 700), at + HBEAT * 0.5, -21 - (k % 2) * 2]);   // the valve
  }
  for (let t = 0; t < 3; t++) {                                                                                             // once a turn
    const at = 40 + t * 2000;
    L.push([K.lp(hit('kenney/impactMetal_medium_00' + [1, 3, 0][t] + '.ogg', 180, 0.62, 140), 2600), at + 1640, -11 - (t % 2)]);      // the worn bearing
    L.push([K.lp(hit('rubberduck/hammer_0' + [2, 4, 3][t] + '.ogg', 90, 0.7, 70), 1800), at + 1668, -17]);
    L.push([K.lp(hit('kenney/clothBelt' + (t % 2 ? '2' : '') + '.ogg', 200, 0.8, 160), 1500), at + 430, -15]);                     // the belt's joint
  }
  const dry = wrap(K.mix(L, HENG + 1200), HENG);
  const cellar = K.echo(dry, { returns: [[17, -10, 2800], [29, -12, 2200], [46, -15, 1600]], tail: { startMs: 40, fallMs: 520, db: -18, fromHz: 2200, toHz: 400 }, seed: 740 });
  const beat = wrap(K.mix([[dry, 0, 0], [cellar, 0, 0]], HENG + 1500), HENG);
  const N = K.n(HENG), rev = new Float32Array(N), ms = HENG + HFOLD2;
  for (let i = 0; i < N; i++) rev[i] = 0.5 + 0.5 * Math.sin(2 * Math.PI * 3 * i / N);                                        // three turns of the flywheel in the loop
  const hum = swell(round(K.noise(HENG, 'brown', 730), (y) => K.lp(K.hp(y, 40), 105)), rev, 0.5, 1);
  const shaft = fold(K.wobble(K.lp(K.hp(K.noise(ms, 'pink', 731), 150), 430), 0.3, 6, 732), HENG, HFOLD2);
  const leak = round(K.noise(HENG, 'white', 733), (y) => K.lp(K.hp(y, 2500), 5500));
  return K.mix([[even(beat, -18), 0, 0], [even(hum, -33), 0, 0], [even(shaft, -33), 0, 0], [even(leak, -45), 0, 0]], HENG);
}

// The winter garden's pond: a basin under glass, fed by one thin spout. Not the forecourt's fountain: a thread of
// water falling a hand's height into still water (small bubbles close together, none large), real water on water
// under it (the library's rain on a puddle, only its top), now and then a drop from a palm's leaf (the library's
// real small stone into a pond), and the glass house saying all of it back, short and bright.
const POND = 8000, PFOLD = 1500;
function pond() {
  const ms = POND + PFOLD;
  const thread = bubbles(POND, 90, 1300, 5200, 750), mid = bubbles(POND, 22, 600, 1300, 751);
  const patter = fold(K.lp(K.hp(K.cut(K.rate(load('library/rain_water_a_1.wav'), 0.8), 6000, ms), 900), 7000), POND, PFOLD);
  const still = fold(K.wobble(K.lp(K.hp(K.noise(ms, 'pink', 752), 150), 500), 0.3, 0.4, 753), POND, PFOLD);
  const L = [[even(thread, -23), 0, 0], [even(mid, -26), 0, 0], [even(patter, -27), 0, 0], [even(still, -41), 0, 0]];
  [[1700, 2, 1.15, -13], [5200, 1, 1.3, -17], [6050, 3, 1.05, -15]].forEach(([at, v, rate, db]) => L.push([K.lp(hit('library/fish_plop_a_' + v + '.wav', 280, rate, 220), 4500), at, db]));
  const dry = K.sat(K.norm(wrap(K.mix(L, POND + 600), POND), -1), 2.5);
  const glass = K.echo(dry, { returns: [[9, -13, 6000], [21, -16, 5000], [34, -19, 4000]], tail: { startMs: 30, fallMs: 380, db: -23, fromHz: 5000, toHz: 1500 }, seed: 755 });
  return K.norm(round(wrap(K.mix([[dry, 0, 0], [glass, 0, 0]], POND + 1000), POND), (y) => K.lp(K.hp(y, 120), 10000)), -1);
}

// A hearth: a log fire in a stone fireplace, one loop for all three of the hotel's. The flames (a low roar that
// trembles, and a flutter over it); the crackle is real, the library's fire (the Survival game's, which plays
// there), cut into forty short pieces and laid in a new order at new speeds, so that it never comes round the way a
// two-second recording would; a few louder snaps of real wood; and once in the loop a log settles and the sparks
// hiss. A fire is its crackle on a small speaker; the roar needs the computer or headphones.
const FIRE = 10000, FIFOLD = 2000;
function hearth() {
  const ms = FIRE + FIFOLD, r = K.rng(760), L = [];
  const roar = fold(K.wobble(K.wobble(K.lp(K.hp(K.noise(ms, 'brown', 761), 60), 420), 0.5, 6.5, 762), 0.35, 0.7, 763), FIRE, FIFOLD);
  const flutter = fold(K.wobble(K.bp(K.noise(ms, 'pink', 764), 700, 0.6), 0.6, 9, 765), FIRE, FIFOLD);
  const src = [K.norm(load('library/fire_burn_man_a_1.wav'), -1), K.norm(load('library/fire_burn_man_a_2.wav'), -6)];
  for (let k = 0; k < 40; k++) {
    const s = src[k % 2], rate = 0.72 + 0.5 * r(), len = 380 + 420 * r(), from = r() * (s.length / 48 - len * rate - 20);
    L.push([K.fade(K.cut(K.rate(K.cut(s, from, len * rate + 10), rate), 0, len), 60, 140), k * FIRE / 40 + 120 * r(), -3 * r()]);
  }
  const crackle = wrap(K.mix(L, FIRE + 1200), FIRE), S = [];
  [[900, 1, 1.5, -9], [2350, 3, 1.8, -13], [3900, 2, 1.35, -6], [5600, 4, 1.6, -12], [7250, 1, 1.25, -10], [8700, 3, 1.7, -8]].forEach(([at, v, rate, db]) =>
    S.push([K.hp(hit('rubberduck/wood_cracking_0' + v + '.ogg', 60, rate, 45), 1200), at, db]));
  // the log settling at 6.4 s: a soft thud, the sparks going up, three quick snaps
  S.push([K.lp(hit('library/logthud_v_2.wav', 200, 1.15, 170), 500), 6400, -10], [K.norm(K.shape(K.lp(K.hp(K.noise(700, 'white', 766), 3000), 8000), 60, 80, 520), 0), 6430, -19]);
  [[6470, 2, 1.9], [6560, 4, 2.1], [6690, 1, 1.75]].forEach(([at, v, rate], k) => S.push([K.hp(hit('rubberduck/wood_cracking_0' + v + '.ogg', 45, rate, 32), 1800), at, -12 - 2 * k]));
  const snaps = wrap(K.mix(S, FIRE + 1000), FIRE);
  return K.lp(K.sat(K.norm(K.mix([[even(crackle, -24), 0, 0], [even(roar, -30), 0, 0], [even(flutter, -34), 0, 0], [K.gain(snaps, -23), 0, 0]], FIRE), -3), 4), 10000);
}

// ---- the sounds -------------------------------------------------------------------------------------------------------
const SOUNDS = {
  wind_mountain: { count: 1, loop: true, make: mountain },
  wind_slot: { count: 1, loop: true, make: slot },
  hotel_hush: { count: 1, loop: true, make: hush },
  clock_tick: { count: 1, loop: true, make: clock },
  fountain: { count: 1, loop: true, make: fountain },
  tunnel_air: { count: 1, loop: true, make: tunnel },
  hotel_engine: { count: 1, loop: true, make: hotelEngine },
  garden_pond: { count: 1, loop: true, make: pond },
  hearth_fire: { count: 1, loop: true, make: hearth },

  // Billiard balls on the table in the games room, for the moment the table is struck (a ball into it, a man thrown
  // against it): the balls on the cloth jump and knock. A real clack of stone on stone, made small and quick, is the
  // nearest thing on this PC to ivory on ivory; then a ball runs to the cushion. 1: two balls meet. 2: one runs into
  // a group. 3: several scatter, and one drops into a pocket's net.
  billiard_balls: { count: 3, make(v) {
    const click = (s, rate, lenMs) => K.hp(hit('stone/stone_' + s + '.flac', lenMs || 38, rate, 26), 900);
    const tok = (k, rate) => K.lp(K.hp(hit('kenney/impactMining_00' + k + '.ogg', 60, rate, 40), 500), 4200);
    const cushion = (k, rate) => K.lp(hit('kenney/impactSoft_heavy_00' + k + '.ogg', 150, rate, 120), 520);
    const bed = K.lp(hit('kenney/impactWood_heavy_00' + [2, 0, 3][v - 1] + '.ogg', 140, 0.8, 110), 320);              // the slate and the wood under the cloth
    const L = [[bed, PRE, -27]];
    const hits = v === 1 ? [[0, 1, 1.9, 0], [228, 5, 2.15, -14]]
      : v === 2 ? [[0, 3, 1.8, 0], [58, 2, 2.1, -4], [92, 5, 2.3, -8], [316, 1, 2.0, -15]]
        : [[0, 2, 1.75, 0], [41, 1, 2.05, -3], [77, 5, 1.9, -5], [128, 3, 2.25, -8], [214, 2, 2.4, -12], [498, 1, 1.6, -9]];
    hits.forEach(([at, s, rate, db], k) => L.push([click(s, rate), PRE + at, db], [tok(k % 3, rate * 0.8), PRE + at, db - 3]));
    L.push([cushion([1, 3, 0][v - 1], 1.4), PRE + (v === 1 ? 330 : v === 2 ? 240 : 290), -26]);
    if (v === 3) L.push([cushion(2, 1.1), PRE + 470, -19], [K.hp(hit('kenney/handleSmallLeather.ogg', 120, 1.0, 100), 600), PRE + 480, -17]);   // the pocket's net takes one
    return finish(K.mix(L), 9000);
  } },

  // A gust: on the bridge, at the mesa's rim. The same real wind (the Survival game's gust_a; Robin's verdict there:
  // it plays), two seconds from the middle of three of the gusts, as recorded and a little faster than the bed has them.
  wind_gust: { count: 3, make(v) {
    const g = K.cut(K.rate(load('library/gust_a_' + [3, 4, 1][v - 1] + '.wav'), [1.12, 1.18, 1.08][v - 1]), [1500, 1300, 1700][v - 1], 2200);
    return K.norm(K.fade(K.lp(K.hp(K.shape(g, 800, 250, 1150), 80), 3200), 0, 300), -1);
  } },

  // A hidden door of stone (the cellar's "loose stones" and "coal bunker"): a block breaks free, drags over stone in
  // small jumps with sand in the joint, and stops against the rock. Said once for the door opening or closing.
  secret_stone: { count: 3, make(v) {
    const len = [1050, 980, 1120][v - 1];
    let drag = piece('stone/grind_1.wav', [120, 760, 2700][v - 1], len, [0.84, 0.9, 0.8][v - 1], 40, 170);
    drag = K.peak(K.hp(K.wobble(K.wobble(drag, 0.5, 13, 40 + v), 0.3, 31, 50 + v), [240, 150, 260][v - 1]), 1300, 10, 0.8);                  // stone moves in jumps; some grit for a small speaker
    const sand = K.hp(piece('cart/bsb_1317.ogg', [6900, 7600, 8300][v - 1], len, 0.8, 60, 220), 900);
    const jolt = K.lp(hit('sonicpi/drum_tom_lo_hard.flac', 260, 0.5, 200), 140);
    const free = hit('stone/stone_' + [1, 3, 5][v - 1] + '.flac', 130, 0.72, 100);
    const stop = K.hp(K.lp(hit('kenney/impactMining_00' + [0, 2, 1][v - 1] + '.ogg', 220, [0.6, 0.6, 0.75][v - 1], 160), 2400), [90, 90, 200][v - 1]);
    const stopLow = K.lp(hit('sonicpi/drum_tom_lo_hard.flac', 300, 0.45, 240), 120);
    const end = PRE + 30 + len - 70;
    const dry = K.mix([[jolt, PRE, -14], [free, PRE, -7], [drag, PRE + 30, -2], [sand, PRE + 30, -8], [stop, end, -4], [stopLow, end, [-15, -15, -21][v - 1]]]);
    const room = K.echo(dry, { returns: [[23, -14, 2500], [41, -17, 1800]], tail: { startMs: 30, fallMs: 420, db: -20, fromHz: 2200, toHz: 500 }, seed: 20 + v });
    return finish(K.mix([[dry, 0, 0], [room, 0, 0]]), 7000, -45);
  } },

  // A hidden door of wood (the wine rack, the shelf, the bookcase): the catch gives, a loaded piece of furniture
  // swings on a hinge that has had no oil in years (one long groan with a squeal in it), and settles.
  secret_wood: { count: 3, make(v) {
    const len = [980, 920, 1040][v - 1];
    const latch = K.hp(hit('rubberduck/wood_hit_0' + [4, 8, 2][v - 1] + '.ogg', 90, 1.0, 60), 300);
    const groan = piece('library/creak_b_1.wav', [0, 60, 20][v - 1], len, [0.8, 0.86, 0.74][v - 1], 30, 260);            // Robin's pick in the Survival game: a hull creaking, also a wooden door
    const hinge = K.hp(piece('kenney/creak' + [2, 1, 2][v - 1] + '.ogg', [320, 160, 330][v - 1], 640, [0.5, 0.46, 0.56][v - 1], 50, 220), 350);
    const squeal = K.hp(piece('rubberduck/wood_squeak_0' + [1, 2, 1][v - 1] + '.ogg', [80, 45, 100][v - 1], 300, [0.6, 0.7, 0.66][v - 1], 30, 150), 1200);
    const weight = K.lp(hit('kenney/impactWood_heavy_00' + [1, 3, 0][v - 1] + '.ogg', 240, 0.7, 180), 700);
    const settle = hit('rubberduck/wood_close_0' + [1, 2, 1][v - 1] + '.ogg', 170, [0.85, 0.9, 0.8][v - 1], 120);
    const dry = K.mix([[latch, PRE, -6], [weight, PRE + 8, -10], [groan, PRE + 30, -1], [hinge, PRE + [180, 140, 220][v - 1], -5], [squeal, PRE + [520, 460, 580][v - 1], -13], [settle, PRE + 30 + len - 60, -8]]);
    const room = K.echo(dry, { returns: [[21, -16, 2800], [39, -19, 2000]], tail: { startMs: 30, fallMs: 380, db: -23, fromHz: 2500, toHz: 600 }, seed: 30 + v });
    return finish(K.mix([[dry, 0, 0], [room, 0, 0]]), 7500, -45);
  } },

  // A man goes over the edge into the canyon, heard from the rim. No comedy: one hoarse cry, short, that drops a
  // little as he drops and is taken by the distance in a second, and the canyon's walls saying it back twice, fainter each time. No
  // landing: the floor is too far down to hear.
  fell_canyon: { count: 2, make(v) {
    const src = v === 1 ? K.cut(load('yell/1yell7.flac'), 520, 470) : K.cut(load('yell/3yell12.flac'), 80, 840);     // 1: a cry that falls of itself; 2: a rough one
    const cry = K.norm(K.fade(src, 8, 120), 0), y = []; let p = 0;
    const r0 = [0.8, 0.88][v - 1], r1 = [0.68, 0.78][v - 1];                              // read slower and slower: the pitch falls with him
    while (p < cry.length - 2) { const j = Math.floor(p), t = p - j; y.push(cry[j] * (1 - t) + cry[j + 1] * t); p += r0 + (r1 - r0) * (p / cry.length); }
    const gone = K.glide(Float32Array.from(y), 5200, 750, 'lp', 0.7071), N = gone.length;
    for (let i = 0; i < N; i++) gone[i] *= K.lin(-20 * Math.pow(i / N, 0.8));           // taken by the distance
    const walls = K.echo(gone, { returns: [[380, -11, 1500], [830, -16, 1000]], tail: { startMs: 250, fallMs: 1400, db: -20, fromHz: 1700, toHz: 400, wobble: 0.3 }, seed: 60 + v });
    return finish(K.mix([[K.hp(gone, 180), PRE, 0], [K.hp(walls, 200), PRE, 0]]), 6000, -42);
  } },
  // The player's own fall, at the ear: the breath knocked out of him, then only the air going past, faster and
  // faster, for a second and a quarter. It ends as the screen does; nothing lands.
  fell_canyon_own: { count: 1, make() {
    const ms = 1300, N = K.n(ms), c = new Float32Array(N), up = new Float32Array(N);
    for (let i = 0; i < N; i++) { c[i] = Math.pow(i / N, 0.8); up[i] = Math.pow(i / N, 1.6); }
    const rush = swell(moan(K.noise(ms, 'white', 71), 260, 1500, 1.1, c), up, 0.04, 1);
    const low = swell(K.lp(K.hp(K.noise(ms, 'brown', 72), 50), 170), up, 0.1, 1);
    const flap = K.wobble(swell(K.bp(K.noise(ms, 'white', 73), 2600, 0.8), up, 0, 1.5), 0.6, 17, 74);                 // his coat
    const gasp = K.hp(K.norm(K.fade(K.cut(load('yell/3grunt3.flac'), 0, 430), 4, 150), 0), 160);
    return K.fade(K.norm(K.lp(K.hp(K.mix([[gasp, PRE, -7], [even(rush, -15), 0, 0], [even(low, -17), 0, 0], [even(flap, -26), 0, 0]], ms), 50), 7000), -1), 0, 45);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) {
    const x = s.loop ? K.norm(s.make(v), -1) : s.make(v);
    K.save(`${OUT}/${name}_${v}.wav`, x);
    if (s.loop) report(name, x);
    else console.log((name + '_' + v).padEnd(20) + (x.length / 48000).toFixed(3) + ' s  peak ' + K.toDb(K.peakOf(x).peak).toFixed(1) + ' at ' + K.peakOf(x).ms.toFixed(0) + ' ms  loud ' + K.loud(x).toFixed(1));
  }
}
