#!/usr/bin/env node
// The acts in the great tent (level 6, the Paper Circus): the curtain, the white horses, the lions (Hank, SD, 2026-12-28).
//     node sfx\wave-14-acts\build.js [name ...]
//
// Asked by Wade, GD the same day, after I had seen that they had no sound of their own. His times, read in his code too:
//   the curtain   9 m wide, 4.8 high, on the stage; goes up as the rope is pulled, 2.0 s, slow at both ends (its speed is
//                 6k(1-k), the most at 1.0 s), once. He who pulls the rope stands on the band's balcony, 43 m away: it is always
//                 heard from there. So it is made as heard over the whole tent, with the tent's echo in it.
//   the horses    three, white, round the middle ring; a stride is 0.62 s for all three, each 0.37 of a stride ahead of the one
//                 before. The horse's body is highest at 0.09 of a stride and lowest at 0.59 (Virgil, AD's gallop()).
//   the lions     one through each side ring, a leap every 2.6 s: 0.78 s crouched, 1.04 s in the air, then he turns.
//
// They are cut out of paper like the audience (sfx\wave-12-show): with every sound they make a little of the paper they are
// made of. Real recordings, all CC0 or public domain: sfx\ref\acts\ and the folders beside it (sfx\ref\DOWNLOADS-2026-12-28.md).
// No free recording of a lion was found that needs no sign-in: the lion is a real bear's growl (US Fish and Wildlife Service) and
// a real cat's roar, both slowed until they are a lion's size.
'use strict';
const fs = require('fs');
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-14-acts', REF = 'sfx/ref/', PRE = 2;
fs.mkdirSync(OUT, { recursive: true });

// ---- the tools (as in sfx\wave-12-show\build.js) ------------------------------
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
// a tent round a dry sound: canvas gives back little, late and dull
function tent(x, seed, fallMs, topHz) { const ir = K.shape(K.glide(K.noise(fallMs, 'white', seed), topHz, 420, 'lp', 0.7), 8, 0, fallMs * 0.8); return K.convolve(x, K.mix([[ir, 34, 0]], fallMs + 34)); }

// ---- the curtain ------------------------------------------------------------------------------------------------------
// Heavy cloth drawn up on ropes: the gilt batten leaves the boards, thirty folds gather and flap, the ropes run through three
// blocks that squeak in turn, and at 1.95 s the batten meets the top and the cloth settles.
function curtain() {
  const LEN = 2700, F = 'acts/bsb_1633.flac', speed = (k) => 6 * k * (1 - k), swell = [[0, -26], [150, -15], [450, -6], [1000, 0], [1550, -6], [1850, -14], [2000, -24], [2300, -40]];
  const flaps = K.mix([[part(F, 900, 1300, 0.62, 200, 500), 100, -3], [part(F, 2000, 1200, 0.7, 250, 500), 650, 0], [part(F, 8900, 1300, 0.66, 250, 500), 850, -2], [part(F, 9900, 900, 0.78, 150, 400), 1150, -3]], LEN);
  const cloth = draw(K.lp(K.hp(tame(flaps, 9), 140), 4200), swell);
  const swish = draw(K.wobble(K.lp(K.hp(K.noise(LEN, 'pink', 1401), 500), 3600), 0.5, 11, 1402), swell);              // thirty folds over one another
  const run = bend(K.mix([1818, 1819, 1820, 1818].map((n, i) => [part('ropes/bsb_' + n + '.ogg', 60, 1080, 1, 180, 180), i * 900, 0]), 4000), 2000, (u) => 0.35 + 0.75 * speed(u) / 1.5);
  const ropes = draw(K.lp(K.hp(K.cut(run, 0, LEN), 350), 5000), swell);
  const squeak = (from, rate) => K.lp(K.hp(part('circus/bsb_1093.flac', from, 330, rate, 60, 160), 500), 4500);
  const wood = (n, rate, fall) => K.lp(hit('rubberduck/wood_hit_0' + n + '.ogg', 220, rate, fall), 2600);
  const settle = K.lp(K.hp(part(F, 2600, 520, 0.6, 20, 420), 120), 2400);
  const dry = K.mix([[even(cloth, -20), 0, 0], [even(swish, -22.5), 0, 0], [even(ropes, -28), 0, 0], [squeak(1330, 1.25), 380, -11], [squeak(2830, 1.35), 790, -9], [squeak(4050, 1.2), 1220, -11],
    [wood(3, 0.75, 90), 40, -13], [wood(5, 0.62, 150), 1950, -2], [wood(1, 0.7, 120), 1985, -8], [settle, 1960, -5]], LEN);
  const back = tent(dry, 1403, 620, 2400);
  return K.fade(K.norm(K.trim(K.hp(K.mix([[K.lp(dry, 4800), 0, 0], [even(back, K.toDb(K.rms(dry)) - 5), 0, 0]], LEN + 500), 80), -46, PRE, 10), -1), 0, 200);
}

// ---- the horses ---------------------------------------------------------------------------------------------------------
// One horse at a canter, eight strides, for the first of the three: hind foot, the two feet across together, the leading
// forefoot, and all four in the air. Hooves in sawdust: a real hoof with its knock taken off, soft weight, and the sawdust thrown.
const STRIDE = 620, N8 = 8;
function mare() {
  const r = K.rng(1411), L = [], LEN = STRIDE * N8;
  const thud = (db, t, light) => { const v = 'abcd'[Math.floor(r() * 4)], q = 0.86 + 0.12 * r();
    L.push([K.lp(K.hp(hit('animals/bsb_1854_' + v + '.flac', 110, q, 70), 190), 2300), t, db], [K.lp(K.hp(hit('kenney/impactSoft_heavy_00' + Math.floor(r() * 5) + '.ogg', 130, 1.05 + 0.15 * r(), 85), 90), 700), t, db - (light ? 11 : 7)]);
    const dust = K.shape(K.lp(K.hp(K.noise(150, 'pink', 1420 + Math.floor(r() * 9999)), 900), 4600), 12, 8, 95); L.push([K.norm(dust, 0), t + 4, db - 9 - 3 * r()]); };
  for (let s = 0; s < N8; s++) { const at = (k) => STRIDE * (s + k) + (r() - 0.5) * 12, lift = (r() - 0.5) * 2.4, p = at(0.59);
    thud(-6 + lift, at(0.335), true); thud(-1 + lift, p, false); thud(-4 + lift, p + 11 + 9 * r(), true); thud(-2.5 + lift, at(0.845), false);
    // her breath, once a stride, as the forefeet come down; the harness, and the card she is cut from
    L.push([K.lp(K.hp(part('animals/bsb_0287.ogg', 80, 280, 0.95 + 0.15 * r(), 70, 150), 500), 3200), at(0.8), -19 + 3 * r()]);
    L.push([K.lp(K.hp(hit('kenney/handleSmallLeather' + (s % 2 ? '2' : '') + '.ogg', 170, 1.1 + 0.2 * r(), 120), 400), 5000), at(0.62), -19 + 3 * r()]);
    L.push([rustle(r, 260, 0.9, 5200), at(0.05), -25 + 3 * r()]); }
  const dry = wrap(K.mix(L, LEN + 900), LEN);
  // a breath of the tent behind it, so the hooves do not stand in nothing
  return round(dry, (x) => K.hp(tame(K.mix([[x, 0, 0], [even(tent(x, 1412, 420, 1800).subarray(0, x.length), K.toDb(K.rms(x)) - 15), 0, 0]], x.length / 48), 12), 60));
}

// ---- the lion -----------------------------------------------------------------------------------------------------------
// He growls as he gathers himself and lets it go as he springs: it swells over the crouch, is loudest at about 0.6 s and dies
// in the air. A cat's roar at half its speed for the size and the breath, a bear's growl under it for the chest, twenty-odd beats a
// second as a big cat's throat has them, his teeth in front, and the paper he is made of buzzing with it.
function lion(v) {
  const i = v - 1, cat = ['1882', '1884', '1883'][i], rate = [0.52, 0.47, 0.56][i], r = K.rng(1430 + v), LEN = 1500, PEAK = [600, 640, 520][i];
  const src = load('acts/bsb_' + cat + '.ogg'), roar = K.norm(K.cut(K.rate(src, rate), 0, LEN), 0), chest = part('acts/bear_0' + [1, 2, 1][i] + '.flac', [60, 40, 60][i], 1250, [0.6, 0.66, 0.68][i], 120, 500);
  // the throat's beat, never quite even
  const beat = (x, hz, depth) => { const y = new Float32Array(x.length); let p = 0, j = 1; for (let n = 0; n < x.length; n++) { p += hz * j / K.SR; if (p >= 1) { p -= 1; j = 0.82 + 0.36 * r(); } const g = Math.pow(Math.max(0, 1 - p), 1.6); y[n] = x[n] * (1 - depth + depth * 1.7 * g); } return y; };
  const throat = (x) => K.peak(K.peak(K.peak(x, 260, 4, 1.1), 560, 4, 1.4), 1250, 3, 1.4);
  const teeth = K.lp(K.hp(K.cut(K.rate(load('acts/bsb_1881.ogg'), 0.7), 0, LEN), 1500), 5200);
  const voice = K.mix([[even(beat(K.lp(K.hp(roar, 75), 3600), [25, 21, 28][i], 0.72), -20), 0, 0], [even(beat(K.lp(K.hp(chest, 90), 1800), [25, 21, 28][i], 0.5), -20), 30, -3], [even(teeth, -20), 40, -11]], LEN);
  const shaped = draw(tame(throat(voice), 9), [[0, -22], [PEAK * 0.5, -9], [PEAK, 0], [PEAK + 180, -2], [PEAK + 420, -12], [PEAK + 720, -34], [LEN, -50]]);
  const line = follow(shaped, 4, 40), m = K.rms(line), paper = times(K.mix([0, 1, 2, 3, 4, 5, 6].map((k) => [rustle(r, 460, 0.9), k * 200, 0]), LEN), line.map((q) => Math.min(3, q / m)));
  return finish(K.mix([[shaped, 0, 0], [even(paper, K.toDb(K.rms(shaped)) - 15), 0, 0]], LEN), 6000, -40, 60, 65);
}

const SOUNDS = {
  curtain_up: { count: 1, make: curtain },
  mare_canter: { count: 1, loop: true, make: mare },
  lion_growl: { count: 3, make: lion },
};
module.exports = { SOUNDS };
if (require.main === module) { const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
    for (let v = 1; v <= s.count; v++) { const x = s.loop ? K.norm(s.make(v), -1) : s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
      console.log((name + '_' + v).padEnd(15) + (x.length / 48000).toFixed(3).padStart(7) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' rms ' + K.toDb(K.rms(x)).toFixed(1) + '  ' + K.envLine(x, x.length / 48 / 62)); } } }
