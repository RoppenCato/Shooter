#!/usr/bin/env node
// The show in the great tent (level 6, the Paper Circus): its sounds, built offline (Hank, SD, 2026-12-28).
//     node sfx\wave-12-show\build.js [name ...]
//
// Robin, 2026-12-28, in Wade, GD's chat: "The circus level needs to be bigger and also have those massive tents with
// audience seats etc and swings comjng down feom the roof, flaming rings etc. Right now it looks more like the backstage
// of a circus." What happens there (Wade, GD): a dim tent of 88 x 64 m, a paper audience in ten rows. He pulls a rope: the
// rings catch fire, the swings come down on their ropes, the audience cheers. He takes a swing and flies through the
// rings to the next platform; under it all hangs a net.
//
// What is heard (mine). THE AUDIENCE IS PEOPLE CUT OUT OF PAPER: real crowds, and with every sound they make the paper
// they are made of. Their murmur is two real crowds on top of each other, dull, so that no word can be made out, and the
// rustle of a real newspaper follows their voices, as if the words themselves rustled. They clap with paper hands (stiff
// card in the claps). THE SHOW IS ROPE, WOOD AND FIRE: everything that hangs, hangs on ropes that creak. The fire is a
// real ring of petrol, 1.5 m across, set alight. The guns stay the loudest thing by far.
//
// No free recording of a crowd going "ooh" or drawing its breath was found that needs no sign-in, so those two are made
// from single voices: one man's "oooh" and one breath, many times over, no two alike, under a real crowd.
//
// Real recordings, all CC0: BigSoundBank's and one voice from OpenGameArt in sfx\ref\show\ (sfx\ref\DOWNLOADS-2026-12-28.md),
// the circus's, the ropes and the wind from the folders beside it. Only the air under the tent's bed is noise.
// Loops are stored at 16 or 24 kHz (_loops.js); the two beds have one side and the game plays them twice at once.
'use strict';
const fs = require('fs');
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-12-show', REF = 'sfx/ref/', PRE = 2;
fs.mkdirSync(OUT, { recursive: true });

// ---- the tools ------------------------------------------------------------------------------------------------------
const load = (f) => K.load(REF + f);
const even = (x, db) => K.gain(x, db - K.toDb(K.rms(x)));                 // by its average level
const pick = (l, v) => l[(v - 1) % l.length];
// a loop of lenMs from lenMs + foldMs of sound: the tail folded under the head
function fold(w, lenMs, foldMs) { const N = K.n(lenMs), f = K.n(foldMs), y = new Float32Array(N); if (w.length < N + f) throw new Error('fold: ' + ((N + f - w.length) / 48).toFixed(0) + ' ms short');
  for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i]; return y; }
// a loop of lenMs from a longer timeline: what runs over the end is laid on the start
function wrap(x, lenMs) { const N = K.n(lenMs), y = new Float32Array(N); for (let i = 0; i < x.length; i++) y[i % N] += x[i]; return y; }
// a filter run over a loop with itself before and after it, so that it has no beginning and no end
function round(x, fn) { const n = x.length, d = new Float32Array(n * 3); for (let k = 0; k < 3; k++) d.set(x, n * k); return fn(d).slice(n, 2 * n); }
// a stretch of a recording: fromMs (of the file) for lenMs (of the result) at `rate`, fading in and out
const part = (file, fromMs, lenMs, rate, inMs, outMs) => K.norm(K.fade(K.cut(K.rate(K.cut(load(file), fromMs, lenMs * rate + 10), rate), 0, lenMs), inMs, outMs), 0);
// a strike from 2 ms before its onset, falling away over fallMs
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
// one event of a longer recording: found by its loudest moment within winMs of fromMs, cut from leadMs before it
function ev(file, fromMs, winMs, leadMs, lenMs, rate, fallMs) { const src = load(file), p = K.peakOf(K.cut(src, fromMs, winMs)).ms;
  return K.norm(K.shape(K.fade(K.cut(K.rate(K.cut(src, Math.max(0, fromMs + p - leadMs * rate), lenMs * rate + 30), rate), 0, lenMs), Math.min(leadMs * 0.8, 40), 8), 0, leadMs + lenMs * 0.25, fallMs || lenMs), 0); }
// a gain drawn as points [[ms, dB], ...]
function draw(x, pts) { const y = new Float32Array(x.length); let k = 0;
  for (let i = 0; i < x.length; i++) { const t = i * 1000 / K.SR; while (k < pts.length - 2 && t >= pts[k + 1][0]) k++; const [a, p] = pts[k], [b, q] = pts[k + 1]; y[i] = x[i] * K.lin(p + (q - p) * Math.max(0, Math.min(1, (t - a) / (b - a)))); } return y; }
// a recording whose speed (and pitch) moves: ratio(0..1) says how fast it is read along its length
function bend(x, lenMs, ratio) { const N = K.n(lenMs), y = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) { const j = Math.floor(p), f = p - j; if (j + 1 >= x.length) break; y[i] = x[j] + (x[j + 1] - x[j]) * f; p += ratio(i / N); } return y; }
// how loud a sound is from moment to moment, as a line: quick up, slower down
function follow(x, upMs, downMs) { const y = new Float32Array(x.length), a = Math.exp(-1 / K.n(upMs)), b = Math.exp(-1 / K.n(downMs)); let e = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); e = v > e ? a * e + (1 - a) * v : b * e + (1 - b) * v; y[i] = e; } return y; }
const times = (x, c) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * c[i % c.length]; return y; };
// slow swells taken out by `much` (0 to 1), for a loop that is to lie still
function still(x, ms, much) { const e = follow(x, ms, ms), m = K.rms(x), y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * Math.pow(m / Math.max(e[i] * 1.25, m * 0.15), much); return y; }
// the hardest cracks held down: nothing goes far over `over` dB above the sound's own average. A hand on the volume that
// moves 5 ms ahead of the crack (the crack's own shape is not touched, so it does not rasp)
function tame(x, over) {
  const t = K.rms(x) * K.lin(over), W = K.n(5), N = x.length, need = new Float32Array(N + 2 * W).fill(1), y = new Float32Array(N);
  for (let i = 0; i < N; i++) { const v = Math.abs(x[i]); if (v > t) need[i + W] = t / v; }
  const low = new Float32Array(N + 2 * W), q = []; let h = 0;                       // the least of what is needed within 5 ms either way
  for (let i = 0; i < N + 2 * W; i++) { while (q.length > h && need[q[q.length - 1]] >= need[i]) q.pop(); q.push(i); while (q[h] < i - 2 * W) h++; low[i] = need[q[h]]; }
  let sum = 0; for (let i = 0; i < W; i++) sum += low[i + W];                       // and that, smoothed over 5 ms
  for (let i = 0; i < N; i++) { sum += low[Math.min(N + 2 * W - 1, i + 2 * W)] - low[i + W]; y[i] = x[i] * Math.min(1, sum / W); }
  return y;
}
const finish = (x, lpHz, tailDb, outMs, hpHz) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 60), lpHz || 10000), tailDb || -48, PRE, 10), -1), 0, outMs || 10);

// ---- the paper ------------------------------------------------------------------------------------------------------
// A real newspaper handled (bsb_1250): its busy stretches, [from, to] in ms. rustle() is one gesture from them.
const NEWS = 'show/bsb_1250.ogg', BUSY = [[1550, 2900], [6350, 8000], [12000, 13300], [22400, 23500], [24300, 25400]];
const rustle = (r, lenMs, rate, lpHz) => { const [a, b] = BUSY[Math.floor(r() * BUSY.length)], room = Math.max(0, b - a - lenMs * rate); return K.lp(K.hp(part(NEWS, a + r() * room, lenMs, rate, lenMs * 0.3, lenMs * 0.5), 500), lpHz || 6500); };
// the same as a carpet lenMs long, with no holes: gestures laid close
function carpet(lenMs, seed, rate) { const r = K.rng(seed), L = []; for (let t = 0; t < lenMs; t += 260) L.push([even(rustle(r, 700, rate * (0.9 + 0.2 * r())), -24), t, 0]); return still(K.mix(L, lenMs), 60, 0.7); }
// stiff card struck, the clap of a paper hand: a book closing, quicker, no ring
const card = (r) => K.lp(K.hp(ev('library/book_close_c_' + (1 + Math.floor(r() * 4)) + '.wav', 0, 400, 4, 70, 1.5 + 0.7 * r(), 55), 350), 4200);

// ---- the voices -----------------------------------------------------------------------------------------------------
// one man's "oooh" (190 Hz) as twenty people: each at a pitch of its own (112 to 350 Hz), a moment late, its tune rising and
// falling by `up` and `down`
function many(seed, count, lenMs, up, down, lateMs) {
  const r = K.rng(seed), src = K.hp(load('show/oga_oooo.ogg'), 90), L = [];
  for (let k = 0; k < count; k++) {
    const base = 0.6 * Math.pow(3, (k + r()) / count), len = lenMs * (0.75 + 0.3 * r()), top = 0.28 + 0.2 * r(), late = lateMs * r() * r();
    const tune = (u) => base * (u < top ? 1 + (up - 1) * Math.sin(Math.PI / 2 * u / top) : up + (down - up) * Math.pow((u - top) / (1 - top), 1.3)) * (1 + 0.008 * Math.sin(40 * u + 6 * k));
    let x = bend(K.cut(src, 110 + 260 * r()), Math.min(len, 1500 / base), tune);
    x = K.fade(x, 70 + 60 * r(), x.length / 48 * 0.55);
    L.push([K.norm(K.peak(K.peak(x, 420, 6, 1), 820, 5, 1.2), 0), late, -4 * r() - (base > 1.4 ? 3 : 0)]);
  }
  return K.mix(L, lenMs + lateMs);
}
// the crowd's "yeah" made into an "ooh": real throats, slowed, all that makes it an "eh" taken off
const throats = (fromMs, lenMs, rate) => K.norm(K.peak(K.lp(K.lp(K.hp(part('show/bsb_0236.ogg', fromMs, lenMs, rate, 160, lenMs * 0.5), 170), 820), 900), 430, 5, 1), 0);
// one breath drawn in, as sixteen: a woman and a man out of breath, a man's long one
const IN = [['show/bsb_1405.ogg', 520, 1150], ['show/bsb_1345.flac', 40, 640], ['show/bsb_1345.flac', 1500, 620], ['bsb/bsb_1103.ogg', 0, 600], ['bsb/bsb_1103.ogg', 2300, 620]];
function breaths(seed, count, lenMs, lateMs) { const r = K.rng(seed), L = [];
  for (let k = 0; k < count; k++) { const [f, a, n] = IN[k % IN.length], len = lenMs * (0.8 + 0.4 * r()), rate = n / len * 0.95, x = part(f, a, len, rate, len * 0.45, len * 0.16);
    L.push([K.norm(K.hp(x, 500), 0), lateMs * r(), -5 * r()]); }
  return K.lp(K.mix(L, lenMs * 1.3 + lateMs), 8000); }

// ---- the audience's bed ---------------------------------------------------------------------------------------------
// Ten rows of paper people talking before a show, a loop of 16 s. A theatre's interval (slower) and a crowd after a concert
// (quicker): two rooms and two languages at once, dull as through card, so nobody hears a word. The newspaper follows
// their voices, 12 dB under; now and then somebody turns a page or shifts on the bench.
const BED = 16000, BF = 3000;
function crowdBed() {
  const ms = BED + BF, a = K.cut(K.rate(load('show/bsb_0642.flac'), 0.92), 300, ms), b = K.cut(K.rate(load('show/bsb_3515.flac'), 1.07), 500, ms);
  let talk = K.mix([[even(a, -22), 0, 0], [even(b, -22), 0, -1]], ms);
  talk = still(K.lp(K.lp(K.hp(talk, 170), 2300), 3200), 500, 0.6);
  talk = K.peak(talk, 700, 2, 0.8);
  const says = even(times(carpet(ms, 1201, 0.8), follow(K.hp(talk, 300), 12, 70)), -34);
  const r = K.rng(1202), L = [];
  for (const t of [900, 2700, 4300, 5100, 7400, 9000, 10900, 12200, 13800, 15200]) L.push([K.lp(rustle(r, 420 + 500 * r(), 0.8 + 0.25 * r()), 5000), t, -6 * r()]);
  for (const t of [3400, 8300, 14600]) L.push([K.lp(hit('kenney/footstep_wood_00' + Math.floor(r() * 5) + '.ogg', 110, 0.8, 80), 1300), t, -4]);
  return K.mix([[fold(even(talk, -24), BED, BF), 0, 0], [fold(says, BED, BF), 0, 0], [even(wrap(K.mix(L, BED + 1500), BED), -37), 0, 0]], BED);
}

// ---- the tent's own air ---------------------------------------------------------------------------------------------
// Far larger than the old tent's: a loop of 20 s. The same real flag in the wind at under half its speed, so the cloth is
// a roof and not a sheet: it fills and settles and never flaps. The gusts outside, only their low part; a great pole takes
// the weight twice (a loaded swing's timber, very slow), a guy rope answers once.
const AIR = 20000, AF = 3000;
function tentAir() {
  const flag = K.lp(K.hp(K.cut(K.rate(load('circus/bsb_1632.flac'), 0.47), 0, AIR + AF), 70), 1500);
  const cloth = fold(K.hishelf(still(tame(flag, 9), 160, 0.6), 700, -5), AIR, AF);
  const wind = wrap(K.mix([2, 4, 1, 3].map((v, k) => [K.norm(K.fade(K.rate(load('library/gust_a_' + v + '.wav'), [0.6, 0.66, 0.58, 0.7][k]), 900, 900), 0), k * AIR / 4, 0]), AIR + 12000), AIR);
  const L = [
    [K.lp(K.lp(part('circus/bsb_1093.flac', 200, 2600, 0.42, 500, 1100), 1100), 1500), 4200, 0],
    [K.lp(K.lp(part('circus/bsb_1093.flac', 5400, 2400, 0.38, 500, 1100), 1000), 1500), 13400, -2],
    [K.lp(part('show/bsb_3418.flac', 1600, 1500, 0.6, 300, 800), 2200), 9200, -8],
  ];
  return K.mix([[even(round(cloth, (x) => tame(x, 8)), -24), 0, 0], [even(round(wind, (x) => tame(K.lp(K.hp(x, 90), 480), 6)), -31), 0, 0], [even(round(wrap(K.mix(L, AIR + 3000), AIR), (x) => K.hp(x, 110)), -36), 0, 0]], AIR);
}

// ---- the winch ------------------------------------------------------------------------------------------------------
// The swings let down from the roof: a loop of 3 s. A real hand winch, slower, its pawl falling eight times a second, no two
// falls alike; the drum rolling on its boards; rope running over a block, which squeaks once in the loop.
const WIN = 3000, PAWL = [100, 1000, 1110, 1205, 1285, 1360, 1445, 1535, 1905, 2030, 2145, 2260, 2500, 2610, 2710, 3210, 3290, 3450];
function winch() {
  const r = K.rng(1210), L = [];
  for (let k = 0; k < 24; k++) L.push([K.lp(K.peak(ev('snow/bsb_0902.ogg', PAWL[(k * 7) % PAWL.length] - 12, 50, 5, 110, 0.62 + 0.05 * r(), 85), 520, 5, 1), 4200), 20 + k * 125 + (r() - 0.5) * 9, -3.5 * r() - (k % 4 ? 2 : 0)]);
  const claws = wrap(K.mix(L, WIN + 400), WIN);
  const drum = fold(K.lp(K.hp(K.cut(K.rate(load('cart/bsb_2516.ogg'), 0.62), 5200, WIN + 800), 90), 900), WIN, 800);
  const run = wrap(K.mix([0, 1, 2, 3, 4].map((k) => [part('ropes/bsb_18' + [18, 19, 20][k % 3] + '.ogg', 130, 1050, 0.6, 400, 450), k * 600, 0]), WIN + 1100), WIN), rope = round(run, (x) => still(K.lp(K.hp(x, 400), 4200), 120, 0.7));
  const block = wrap(K.mix([[K.lp(part('circus/bsb_1094.flac', 1500, 620, 1.25, 160, 300), 3800), 1650, 0]], WIN + 700), WIN);
  return K.mix([[even(claws, -22), 0, 0], [even(drum, -27), 0, 0], [even(rope, -33), 0, 0], [even(block, -36), 0, 0]], WIN);
}

// ---- a ring of fire -------------------------------------------------------------------------------------------------
// A loop of 8 s. The real ring of petrol burning, a little quicker (so it is brighter than a bonfire), the flutter of a
// smaller petrol fire in it, and a real wood fire's crackle on top, its hardest cracks held down.
const RNG = 8000, RF = 1500;
function ringFire() {
  const ms = RNG + RF, roar = still(K.hp(K.cut(K.rate(load('show/bsb_1343.flac'), 1.2), 6500, ms), 90), 300, 0.5);
  const flutter = still(K.hp(K.cut(K.rate(load('show/bsb_1340.ogg'), 0.72), 2650, ms), 140), 400, 0.4);
  const crack = tame(tame(K.lp(K.hp(K.cut(load('show/bsb_0987.flac'), 1000, ms), 900), 8500), 11), 12);
  const body = (x) => K.peak(K.loshelf(tame(tame(x, 9), 9), 180, -4), 480, 6, 0.8);
  return fold(K.mix([[even(body(roar), -24), 0, 0], [even(body(flutter), -25), 0, 0], [even(crack, -33), 0, 0]], ms), RNG, RF);
}

// ---- the air past him on a swing ------------------------------------------------------------------------------------
// A loop of 6 s with no gusts in it: a real strong wind, held still, so that what swells and falls is only the swing.
const SWA = 6000, SF = 1500;
function swingAir() { const x = still(still(K.lp(K.hp(K.cut(K.rate(load('snow/bsb_0154.ogg'), 1.35), 2000, SWA + SF), 260), 3600), 250, 0.8), 40, 0.4); return fold(K.peak(even(x, -24), 900, 3, 0.7), SWA, SF); }

// ---- the sounds -----------------------------------------------------------------------------------------------------
const CREAK = 'circus/bsb_1093.flac', wood = (n, len, rate, lpHz) => K.lp(hit('rubberduck/wood_hit_0' + n + '.ogg', len, rate, len * 0.8), lpHz || 3500);
const SOUNDS = {
  crowd_bed: { count: 1, loop: true, make: crowdBed },

  // The show begins. The crowd shouts (forty throats, deeper than recorded: grown people), again a little later, then
  // claps; newspapers are waved. Whole within a third of a second; from 2.4 s it sinks back towards the murmur.
  crowd_cheer: { count: 1, make: () => {
    const r = K.rng(1220), L = [];
    L.push([part('show/bsb_0236.ogg', 60, 3000, 0.82, 60, 1400), 0, 0], [part('show/bsb_0237.ogg', 120, 3300, 0.77, 90, 1500), 210, -1.5], [part('show/bsb_0236.ogg', 700, 1900, 0.72, 200, 900), 1150, -4]);
    L.push([part('show/bsb_0020.ogg', 3000, 4300, 0.93, 900, 2000), 100, -6]);
    for (let k = 0; k < 11; k++) L.push([rustle(r, 420, 1.0 + 0.4 * r(), 8000), 80 + k * 290 + 90 * r(), -11 - 0.5 * k]);
    return finish(draw(K.peak(K.mix(L, 4500), 900, 2, 0.8), [[0, 0], [2400, 0], [4400, -20]]), 9000, -44, 500, 140);
  } },

  // He swings: "oooh". It rises with him and falls as he comes down; no hard front, so it never hides a shot.
  crowd_ooh: { count: 3, make: (v) => {
    const i = v - 1, len = [1350, 1200, 1550][i], r = K.rng(1230 + v);
    const x = K.mix([[even(many(1231 + v * 7, 22, len, [1.16, 1.1, 1.24][i], [0.86, 0.9, 0.8][i], 190), -20), 0, 0], [even(throats([150, 500, 80][i], len, [0.74, 0.8, 0.68][i]), -20), 30, -2], [even(K.lp(K.hp(part('show/bsb_0237.ogg', [1500, 200, 1600][i], len, [0.8, 0.86, 0.74][i], 220, len * 0.5), 700), 2300), -31), 70, 0],
      [even(K.hp(part('show/bsb_1405.ogg', 1990, len * 0.8, 0.9, 120, len * 0.5), 700), -34), 60, 0], [even(rustle(r, 600, 0.9), -34), 90, 0], [even(rustle(r, 500, 1), -38), 420, 0]], len + 250);
    return finish(draw(x, [[0, -7], [len * 0.35, 0], [len * 0.6, 0], [len + 200, -18]]), 6500, -40, 200, 120);
  } },

  // He falls: they all draw breath at once, and some let out a small "oh". Short, and then nothing: the silence after it is
  // part of it. The paper crackles as they start up from the benches.
  crowd_gasp: { count: 2, make: (v) => {
    const r = K.rng(1240 + v), len = [380, 440][v - 1];
    const oh = many(1243 + v, 9, 420, 1.3, 1.1, 90), start = [];
    for (let k = 0; k < 4; k++) start.push([rustle(r, 230, 1.3 + 0.3 * r(), 8000), 60 + k * 85, -3 * k]);
    return finish(K.mix([[even(breaths(1241 + v, 16, len, 70), -20), 0, 0], [even(oh, -25), 170, 0], [even(K.mix(start, 700), -31), 0, 0]], 950), 8500, -40, 90, 200);
  } },

  // An act is done: they clap, with paper hands. Real claps of forty people, and stiff card struck among them, thick at
  // first and then one by one.
  crowd_clap: { count: 2, make: (v) => {
    const r = K.rng(1250 + v), L = [];
    if (v === 1) L.push([part('show/bsb_3518.ogg', 2100, 3300, 0.94, 180, 1300), 0, 0], [part('show/bsb_2363.ogg', 1500, 2900, 0.86, 250, 1400), 60, -1]);
    else L.push([part('show/bsb_2363.ogg', 2900, 3300, 0.92, 200, 1500), 0, 0], [part('show/bsb_3518.ogg', 4950, 2900, 0.88, 160, 1200), 40, 0]);
    for (let k = 0; k < 70; k++) { const u = (k + r()) / 70; L.push([card(r), 60 + 3300 * Math.pow(u, 1.35), -7 - 9 * r() - 3 * u]); }
    for (let k = 0; k < 5; k++) L.push([rustle(r, 380, 1.1, 7000), 150 + k * 430, -13 - k]);
    return finish(draw(K.mix(L, 3700), [[0, 0], [1700, 0], [3600, -17]]), 8500, -42, 350, 160);
  } },

  // The rope is pulled: his hand on it, it runs and stretches, a block turns over his head, and up there a heavy catch
  // falls (0.62 s in, the loudest moment: peak_ms). After it the first ring.
  show_rope: { count: 1, make: () => finish(K.mix([
    [K.lp(hit('ropes/bsb_3421.ogg', 160, 1.0, 120), 6000), 0, -9], [part('ropes/bsb_1820.ogg', 40, 330, 0.9, 40, 160), 90, -12],
    [K.lp(ev(CREAK, 2600, 400, 170, 430, 1.35, 380), 3600), 150, -8],
    [ev('wells/bsb_1540.ogg', 1250, 200, 5, 320, 0.8, 240), 620, 0], [wood('7', 170, 0.7, 1800), 622, -3], [wood('5', 130, 0.85, 1600), 790, -13], [K.lp(part('ropes/bsb_3423.ogg', 60, 260, 0.8, 30, 180), 4500), 700, -17]], 1150), 8000, -46, 80, 70) },

  // A ring catches: a big soft whoomp. Real petrol set alight, three times over: slowed for the body, quicker for the
  // breath of it (a small speaker hears that one), and the burning ring itself running on under the loop. Three files, each a
  // little higher: played in order the rings climb.
  ring_light: { count: 3, make: (v) => {
    const k = [0.84, 0.92, 1.01][v - 1], P = 'show/bsb_1340.ogg';
    return finish(K.mix([[part(P, 0, 560, 0.78 * k, 25, 300), 0, 0], [K.hp(part(P, 40, 420, 1.5 * k, 60, 260), 260), 40, 0], [K.hp(part(P, 60, 300, 2.5 * k, 50, 200), 500), 90, -4],
      [even(K.peak(part('show/bsb_1343.flac', 60, 1500, 1.05 * k, 120, 1000), 480, 5, 0.8), -21), 60, 0], [K.hp(part('show/bsb_0987.flac', 9800 + 700 * v, 900, 1, 150, 600), 1200), 240, -23]], 1650), 8500, -42, 400, 55);
  } },

  ring_fire: { count: 1, loop: true, make: ringFire },

  // The fire takes him as he goes through wrong: a quick lick of flame, and cloth that singes.
  ring_burn: { count: 2, make: (v) => finish(K.mix([[K.hp(part('show/bsb_1340.ogg', 30, 260, [2.6, 2.9][v - 1], 15, 130), 260), 0, 0], [K.lp(hit('kenney/cloth' + [2, 4][v - 1] + '.ogg', 200, 1.1, 150), 6500), 15, -3],
    [K.lp(K.hp(part('boss/bsb_1307.ogg', 2100 + 500 * v, 420, 1.1, 40, 330), 1200), 8000), 40, -1]], 560), 8500, -44, 60, 120) },

  winch: { count: 1, loop: true, make: winch },

  // The swings are down: the pawl drops home, the ropes take the weight, the bars knock and hang.
  winch_stop: { count: 1, make: () => finish(K.mix([[ev('wells/bsb_1540.ogg', 1250, 200, 5, 260, 0.92, 200), 0, 0], [K.lp(ev('snow/bsb_0902.ogg', 1340, 60, 5, 120, 0.55, 95), 4000), 95, -5],
    [K.lp(ev(CREAK, 5450, 400, 120, 520, 0.95, 420), 3000), 60, -5], [wood('3', 120, 0.9, 2600), 300, -8], [wood('6', 110, 1, 2600), 430, -13]], 950), 7500, -46, 90, 70) },

  // His hands on the bar and his weight on the ropes: a double slap on wood, then the ropes stretch.
  swing_take: { count: 2, make: (v) => { const i = v - 1; return finish(K.mix([[wood([2, 4][i], 90, 1.15, 4200), 0, -3], [K.lp(hit('kenney/handleSmallLeather' + ['', '2'][i] + '.ogg', 140, 1.1, 110), 6000), 4, -5], [wood([4, 2][i], 80, 1.25, 4200), 48, -6],
    [K.lp(ev(CREAK, [8150, 2650][i], 400, 140, 420, [1.15, 1.25][i], 360), 3600), 70, 0], [K.lp(part('ropes/bsb_342' + [0, 4][i] + '.ogg', 20, 240, 0.85, 20, 170), 6000), 110, -7]], 620), 7500, -46, 60, 90); } },

  // The ropes as he goes through the lowest point, where he weighs most: one creak a pass, four files, 1 and 3 on the way out, 2 and 4
  // on the way back. Slow and big, wood and rope together, no knock in it.
  swing_creak: { count: 4, make: (v) => { const i = v - 1, [a, n] = [[60, 880], [1230, 790], [5330, 860], [6700, 780]][i], q = [0.84, 0.8, 0.78, 0.86][i], len = n / q;
    return finish(K.mix([[K.lp(part(CREAK, a, len, q, 90, 330), 2900), 0, 0], [K.lp(K.hp(part('show/bsb_3418.flac', [2080, 1000, 7700, 11000][i], len, 0.8, 200, 400), 350), 5000), 30, -9]], len + 40), 6000, -40, 160, 110); } },

  swing_air: { count: 1, loop: true, make: swingAir },

  // He lets go: the hands off the bar, the ropes go slack and slap, the empty bar knocks on them.
  swing_let: { count: 2, make: (v) => { const i = v - 1; return finish(K.mix([[K.lp(hit('kenney/cloth' + [1, 3][i] + '.ogg', 150, 1.2, 110), 6500), 0, -6], [K.lp(part('ropes/bsb_18' + ['18', '19'][i] + '.ogg', 60, 260, 1.15, 25, 190), 6500), 10, -3],
    [wood([8, 6][i], 90, 1.1, 3800), 120, -4], [wood([6, 9][i], 80, 1.2, 3800), 235, -9], [K.lp(part(CREAK, [4100, 1350][i], 260, 1.4, 40, 170), 3800), 60, -8]], 560), 8000, -46, 60, 110); } },

  // The net has him: it gives (a real trampoline landed on, slowed), every rope of it creaks (a real net of ropes between
  // trees), and it throws him up a little and takes him again, softer.
  net_catch: { count: 2, make: (v) => { const i = v - 1, J = 'show/bsb_1535.flac', N = 'show/bsb_3418.flac';
    return finish(K.mix([[K.peak(K.hp(tame(K.lp(ev(J, [3450, 6500][i], 300, 25, 520, 0.72, 400), 2600), 7), 90), 420, 5, 0.8), 0, -3], [K.lp(hit('kenney/impactSoft_heavy_00' + [1, 3][i] + '.ogg', 180, 0.8, 140), 900), 18, -5],
      [K.lp(K.hp(tame(ev(N, [2100, 11100][i], 300, 90, 620, 0.95, 480), 7), 300), 6500), 20, 7], [K.lp(K.hp(tame(ev(N, [7850, 25050][i], 300, 80, 480, 1.1, 380), 7), 300), 6500), 170, 4],
      [K.lp(ev(J, [350, 1350][i], 300, 25, 360, 0.8, 260), 2200), 620, -7], [K.lp(K.hp(tame(ev(N, [1550, 12500][i], 300, 90, 420, 1.05, 330), 7), 300), 6500), 600, 1]], 1200), 7000, -42, 160, 60); } },

  tent_air: { count: 1, loop: true, make: tentAir },

  // Not asked (mine): an act is done and the band's drummer says so. A side drum's roll that grows for 1.2 s, then the big
  // drum and a cymbal. No tune, so it fits under any song.
  act_drum: { count: 1, make: () => { const S = 'music/samples/band/', at = 1200;
    const r = K.rng(1290), L = [], cym = K.load(S + 'cymbal_swell_1.ogg'), p = K.peakOf(cym).ms;
    for (let t = 0, k = 0; t < at - 30; t += 40 + 5 * r(), k++) L.push([K.norm(K.load(S + 'snare_soft_' + (1 + (k * 2 + Math.floor(2 * r())) % 5) + '.ogg'), 0), t, (k % 2 ? -1.5 : 0) - 2 * r()]);
    const roll = K.mix(L, at + 400);
    return finish(K.mix([[draw(K.fade(K.norm(roll, 0), 80, 200), [[0, -24], [at * 0.7, -10], [at, -3]]), 0, 0], [K.norm(K.load(S + 'snare_1.ogg'), 0), at, 0], [K.norm(K.load(S + 'drum_1.ogg'), 0), at, -4], [K.norm(K.load(S + 'drum_big_1.ogg'), 0), at, -9],
      [K.shape(K.fade(K.norm(K.cut(cym, p - 12, 1500), 0), 4, 200), 0, 60, 900), at - 8, 0]], at + 1500), 9000, -42, 400, 50); } },
};
module.exports = { SOUNDS };

// ---- build ----------------------------------------------------------------------------------------------------------
if (require.main === module) { const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
    for (let v = 1; v <= s.count; v++) { const x = s.loop ? K.norm(s.make(v), -1) : s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
      const st = x.length / 48 / 44; console.log((name + '_' + v).padEnd(15) + (x.length / 48000).toFixed(2).padStart(6) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' rms ' + K.toDb(K.rms(x)).toFixed(1) + '  ' + K.envLine(x, st)); } } }
