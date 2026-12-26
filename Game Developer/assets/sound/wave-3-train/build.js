#!/usr/bin/env node
// Level 3, "The Noon Train": being on a steam train under way (Hank, SD, 2026-12-26; all "mine" until Robin has heard
// it). Robin, 2026-12-26, in Wade, GD's chat: "Build a train level. A moving train that you are on. You need to
// progress all the way ti the front to take down the leader of the train." Wade, GD's level: seven wooden cars
// behind a wood burner of the 1870s, 13 m a second.
//   node sfx\wave-3-train\build.js [name ...]   writes work\sfx\wave-3-train\: train_bed_L.wav and _R.wav,
//                                               train_wind_L.wav and _R.wav (the two sides of the two beds; joined and
//                                               encoded by _stereo.js), and <name>_<n>.wav for the mono sounds
//
// A FIRST TRY WITHOUT A RECORDING OF A TRAIN. No steam engine, whistle or rail is in the studio: the rumble, the wind,
// the engine's chuff and the whistle are shaped noise and sines; the knocks, the creaks, the fall and the coupling
// are plain recordings (all CC0, sfx\ref\README.md). Real recordings of a steam train are found and listed for Robin
// (BigSoundBank, Joseph Sardin); on his yes the same names are made again from them.
//
// One clock for the whole train, so that it can run in step with the level's music at 100 beats a minute (a beat is
// 0.6 s, the music's small step 0.15 s). At 13 m a second:
//   a rail is 7.8 m: a joint every 0.6 s, one beat (iron rails of the 1870s were 7.3 to 9.1 m)
//   a truck's two axles are 1.95 m apart: clack-clack, 0.15 s, one small step
//   the engine's driving wheels are 1.66 m: a turn every 0.4 s, four chuffs a turn, ten chuffs a second
// The bed is 38.4 s (16 bars), the engine 4.8 s (2 bars), the wind 36 s (15 bars; it has no beat of its own).
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-3-train';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every one-shot's first sample
const BEAT = 600, STEP = 150, CHUFF = 100;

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
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 50), lpHz || 8000), -55, PRE, 12), -1), 0, 8); }
function report(name, x) {
  const st = K.n(BEAT * 4); let line = '';
  for (let i = 0; i + st <= x.length && line.length < 70; i += st) line += ' ' + K.toDb(K.rms(x.subarray(i, i + st))).toFixed(0);
  console.log(name.padEnd(16) + (x.length / 48000).toFixed(2).padStart(6) + ' s  peak ' + K.toDb(K.peakOf(x).peak).toFixed(1) + '  rms ' + K.toDb(K.rms(x)).toFixed(1) + '  loud ' + K.loud(x).toFixed(1) + '  seam ' + x[x.length - 1].toFixed(3) + ' -> ' + x[0].toFixed(3) + '\n   rms every 2.4 s:' + line);
}

// ---- the bed: the car's rumble, the wheels on the rail joints, the wooden car working -----------------------------
const BED = 38400, BFOLD = 2400;
// the weight of the car on the rail (low), the wooden box of the car (its hum), the wheels' iron on the rail (a hiss)
function rumble(seed) {
  const ms = BED + BFOLD;
  const low = K.wobble(K.wobble(K.lp(K.hp(K.noise(ms, 'brown', seed), 38), 150), 0.3, 11, seed + 1), 0.35, 0.9, seed + 2);
  const box = K.wobble(K.wobble(K.bp(K.noise(ms, 'pink', seed + 3), 240, 0.8), 0.3, 9, seed + 4), 0.4, 1.7, seed + 5);
  const mid = K.wobble(K.bp(K.noise(ms, 'pink', seed + 6), 520, 0.7), 0.45, 1.3, seed + 7);
  const iron = K.wobble(K.bp(K.noise(ms, 'white', seed + 8), 2300, 0.7), 0.5, 2.3, seed + 9);
  return fold(K.mix([[even(low, -25), 0, 0], [even(box, -22), 0, 0], [even(mid, -26), 0, 0], [even(iron, -41), 0, 0]], ms), BED, BFOLD);
}
// a wheel over a rail joint, heard through the car: iron, the floor's knock, the weight. dark: the car's other truck
function clack(v, dark) {
  const iron = K.lp(hit('kenney/impactMetal_medium_00' + [0, 2, 3, 4, 1][v] + '.ogg', 240, 0.42, 150), dark ? 800 : 2400);
  const floor = K.lp(hit('kenney/impactWood_heavy_00' + [1, 4, 0, 3, 2][v] + '.ogg', 200, 0.7, 120), dark ? 450 : 1200);
  const thump = K.lp(hit('sonicpi/drum_tom_lo_hard.flac', 220, 0.5, 150), 170);
  return K.norm(K.mix([K.onPeak(iron, 14, -3), K.onPeak(floor, 14, 0), K.onPeak(thump, 16, -7)]), 0);
}
// the wooden car working: a creak of its frame, a lamp's chain, a loose board
function creak(n, r) { return K.lp(piece('library/creak_b_' + n + '.wav', 0, 520, r, 40, 220), 2600); }
function kcreak(n, r) { return K.lp(piece('kenney/creak' + n + '.ogg', 0, 420, r, 30, 200), 3000); }
function chain(at, r) { return K.lp(K.hp(piece('bsb/bsb_0358.ogg', at, 320, r, 10, 200), 700), 5000); }
function rattle(n) { return K.lp(hit('kenney/impactPlank_medium_00' + n + '.ogg', 120, 0.9, 80), 2200); }

function bed() {
  const r = K.rng(26), clacks = [], darks = [];
  for (let i = 0; i < 5; i++) { clacks.push(clack(i, false)); darks.push(clack(i, true)); }
  const T = [];                                    // the joints: the truck under him (clack-clack), the car's other truck soft after it
  for (let j = 1; j <= BED / BEAT; j++) {
    const t = j * BEAT, a = Math.floor(r() * 5), b = (a + 1 + Math.floor(r() * 4)) % 5;
    T.push(K.onPeak(clacks[a], t + (r() - 0.5) * 8, -1.5 * r()));
    T.push(K.onPeak(clacks[b], t + STEP + (r() - 0.5) * 10, -2.5 - 1.5 * r()));
    T.push(K.onPeak(darks[b], t + 2 * STEP + (r() - 0.5) * 12, -11 - 2 * r()));
    T.push(K.onPeak(darks[a], t + 3 * STEP + (r() - 0.5) * 12, -13 - 2 * r()));
  }
  const wheels = wrap(K.mix(T, BED + 1500), BED);
  // [sound, at ms, dB under a clack, left dB, right dB]: nothing within two seconds of the loop's seam
  const things = [
    [creak(1, 0.7), 3350, -13, 0, -6], [chain(0, 1.0), 5900, -19, -7, 0], [kcreak(3, 0.6), 8700, -15, -5, 0],
    [rattle(1), 11330, -14, 0, -8], [creak(3, 0.62), 13900, -12, -6, 0], [chain(600, 0.9), 16250, -20, 0, -7],
    [kcreak(1, 0.55), 19100, -15, 0, -5], [rattle(3), 21750, -15, -8, 0], [creak(2, 0.75), 24500, -13, 0, -6],
    [chain(1200, 1.1), 27300, -19, -7, 0], [creak(4, 0.66), 30100, -12, -5, 0], [rattle(0), 32650, -14, 0, -8],
    [kcreak(2, 0.6), 35200, -16, 0, -5],
  ];
  const side = (seed, ch, lateMs) => {
    const L = [[rumble(seed), 0, 0], [wheels, 0, CLACK_DB], [K.lp(wheels, 900), lateMs, CLACK_DB - 9]];   // the clack once more off the car's far wall
    for (const [x, at, db, l, rr] of things) L.push([x, at, CLACK_DB + db + (ch === 'L' ? l : rr)]);
    return wrap(K.mix(L, BED + 500), BED);
  };
  return pair(side(31, 'L', 11), side(47, 'R', 17), -3);
}
const CLACK_DB = -1;        // a clack's peak against the rumble's layers above (their sum is about -20 dB rms)

// ---- the wind out in the open: on a roof, a platform, the flat car -------------------------------------------------
const WIND = 36000, WFOLD = 3000;
function air(seed) {
  const ms = WIND + WFOLD;
  const buffet = K.wobble(K.wobble(K.lp(K.hp(K.noise(ms, 'brown', seed), 32), 130), 0.75, 7, seed + 1), 0.45, 0.6, seed + 2);   // the wind beating on the ear
  const a = K.wobble(K.bp(K.noise(ms, 'pink', seed + 3), 380, 0.6), 0.6, 0.45, seed + 4);                                       // the push of the air, its colour
  const b = K.wobble(K.bp(K.noise(ms, 'pink', seed + 5), 700, 0.7), 0.7, 0.33, seed + 6);                                       //   moving between three bands
  const c = K.wobble(K.bp(K.noise(ms, 'white', seed + 7), 1250, 0.8), 0.8, 0.27, seed + 8);
  const hiss = K.wobble(K.hp(K.lp(K.noise(ms, 'white', seed + 9), 7000), 2400), 0.55, 0.5, seed + 10);                          // air past the ear
  const w = K.mix([[even(buffet, -21), 0, 0], [even(a, -20), 0, 0], [even(b, -23), 0, 0], [even(c, -28), 0, 0], [even(hiss, -36), 0, 0]], ms);
  return K.wobble(K.wobble(w, 0.3, 4.5, seed + 11), 0.35, 0.21, 77);       // a flutter of its own in each ear; one gust for both (the same seed)
}
function wind() {
  const mid = air(5), l = air(61), r = air(83);     // some of it the same in both ears, most of it each ear's own
  return pair(fold(K.mix([[mid, 0, -6], [l, 0, -2]]), WIND, WFOLD), fold(K.mix([[mid, 0, -6], [r, 0, -2]]), WIND, WFOLD), -3);
}
// the two sides of a bed, the louder one's peak at `db`
function pair(L, R, db) { const g = db - K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)); return [K.gain(L, g), K.gain(R, g)]; }

// ---- the engine working: ten chuffs a second, four to a turn of the wheels ----------------------------------------
const ENG = 4800, EFOLD = 800;
function engine() {
  const r = K.rng(1870), T = [], turn = [0, -4, -1.5, -5];               // the four beats of a turn are never alike
  for (let i = 1; i <= ENG / CHUFF; i++) {
    const hz = 560 + 200 * r(), len = 105;
    const puff = K.shape(K.lp(K.bp(K.noise(len, 'white', 300 + i), hz, 0.6), 2400), 5, 8, 85);            // the steam up the stack
    const bark = K.shape(K.bp(K.noise(len, 'white', 700 + i), 1500 + 500 * r(), 1.1), 2, 2, 34);          // its sharp front
    const whump = K.shape(K.lp(K.noise(len, 'brown', 1100 + i), 150), 6, 10, 90);                         // the weight under it
    const c = K.mix([[K.norm(puff, 0), 0, 0], [K.norm(bark, 0), 0, -8], [K.norm(whump, 0), 0, -9]]);
    T.push([c, i * CHUFF - 5 + (r() - 0.5) * 4, turn[i % 4] + (r() - 0.5) * 1.6]);
    if (i % 2 === 0) T.push(K.onPeak(K.lp(hit('kenney/impactMetal_medium_00' + [1, 4][(i / 2) % 2] + '.ogg', 120, 0.6, 70), 3000), i * CHUFF + 50, -17 - 3 * ((i / 2) % 2)));   // the rods
  }
  const beats = wrap(K.mix(T, ENG + 600), ENG);
  const ms = ENG + EFOLD;
  const roar = fold(even(K.wobble(K.lp(K.hp(K.noise(ms, 'pink', 9), 60), 480), 0.3, 2.5, 4), -21), ENG, EFOLD);            // the fire's draught
  const hiss = fold(even(K.wobble(K.hp(K.lp(K.noise(ms, 'white', 15), 8000), 3200), 0.5, 0.8, 6), -34), ENG, EFOLD);       // steam at the cylinders
  return K.norm(round(K.mix([[beats, 0, -1], [roar, 0, 0], [hiss, 0, 0]], ENG), (x) => K.lp(K.hp(x, 45), 7000)), -1);
}

// ---- the whistle: one plain bell of the 1870s, one note ------------------------------------------------------------
// blasts: [start ms, length ms]. The steam comes on with a breath and the note rises to its pitch; it sags as the
// cord is let go. Two bells a hair apart for its roughness; the steam's own noise at the note and above it.
function whistle(blasts, seed) {
  const F0 = 612, total = blasts[blasts.length - 1][0] + blasts[blasts.length - 1][1] + 260, N = K.n(total + PRE);
  const env = new Float32Array(N), hz = new Float32Array(N), chiff = new Float32Array(N);
  for (const [at, len] of blasts) {
    const a = K.n(at + PRE), up = K.n(55), hold = K.n(len), rel = K.n(190);
    for (let i = 0; i < hold + rel && a + i < N; i++) {
      const t = i / 48;                                                    // ms since the cord was pulled
      const e = i < up ? Math.pow(i / up, 1.5) : i < hold ? 1 - 0.1 * (i - up) / (hold - up) : 0.9 * Math.pow(1 - (i - hold) / rel, 1.6);
      env[a + i] = e; chiff[a + i] = Math.exp(-t / 45) * (i < up ? i / up : 1);
      hz[a + i] = F0 * (1 - 0.085 * Math.exp(-t / 55)) * (i < hold ? 1 : 1 - 0.07 * (i - hold) / rel);
    }
  }
  const flut = K.lp(K.noise(total + PRE, 'white', seed), 45), part = [1, 0.5, 0.33, 0.2, 0.1, 0.06, 0.03];
  const tone = new Float32Array(N); let p1 = 0, p2 = 0;
  for (let i = 0; i < N; i++) {
    if (!env[i]) continue;
    p1 += 2 * Math.PI * hz[i] / 48000; p2 += 2 * Math.PI * hz[i] * 1.013 / 48000;
    let s = 0; for (let h = 0; h < part.length; h++) s += part[h] * (Math.sin(p1 * (h + 1)) + 0.42 * Math.sin(p2 * (h + 1) + h));
    tone[i] = s * env[i] * (1 + 2.2 * flut[i]);
  }
  const white = K.noise(total + PRE, 'white', seed + 5);
  const breath = K.mix([[K.norm(K.bp(white, F0, 5), 0), 0, 0], [K.norm(K.bp(white, F0 * 2, 6), 0), 0, -5], [K.norm(K.hp(K.lp(white, 7000), 1800), 0), 0, -9]]);
  for (let i = 0; i < N; i++) breath[i] *= env[i] * (0.55 + 2.2 * chiff[i]);
  const dry = K.mix([[K.norm(tone, 0), 0, 0], [K.norm(breath, 0), 0, -11]]);
  // out over open land: two faint returns and a short roll
  const wet = K.echo(dry, { seed, returns: [[210, -24, 2400], [470, -29, 1700]], tail: { startMs: 40, fallMs: 700, db: -27, fromHz: 3000, toHz: 700 } });
  return K.fade(K.norm(K.trim(K.lp(K.hp(wet, 150), 6500), -50, PRE, 30), -1), 0, 60);
}

const SOUNDS = {
  train_engine: { count: 1, make() { return engine(); } },

  // 1: one long blast (the level starts). 2: two short ones. 3: a short and a long.
  train_whistle: { count: 3, make(v) { return whistle([[[0, 1900]], [[0, 380], [640, 420]], [[0, 330], [600, 1150]]][v - 1], 40 + v); } },

  // A man comes off the train onto the ground beside the rail (the player, or an outlaw shot off a roof): he hits,
  // rolls once or twice in the gravel of the roadbed, and is left behind at 13 m a second: the sound darkens and
  // dies as it goes back along the train. No voice in it: the game plays the man's own.
  fell_off: { count: 2, make(v) {
    const body = K.hp(K.lp(hit('bsb/bsb_245' + [3, 5][v - 1] + '.flac', 320, [0.95, 0.9][v - 1], 260), 3500), [90, 160][v - 1]);
    const soft = hit('kenney/impactSoft_heavy_00' + [3, 0][v - 1] + '.ogg', 200, 0.8, 160);
    const thump = K.lp(hit('sonicpi/drum_tom_lo_hard.flac', 240, 0.55, 180), 150);
    const grit = (at, len) => K.hp(piece('cart/bsb_1317.ogg', at, len, 0.9, 12, len * 0.6), 500);
    const scrape = K.lp(K.hp(piece('stone/grind_1.wav', [300, 1500][v - 1], 360, 1.1, 30, 240), 400), 5000);
    const again = K.lp(hit('bsb/bsb_245' + [2, 4][v - 1] + '.flac', 260, 0.9, 200), 2500);
    const t2 = [300, 340][v - 1], t3 = [640, 700][v - 1];
    const x = K.mix([[body, PRE, -2], [soft, PRE, -4], [thump, PRE, -10], [grit(6900, 260), PRE + 8, -1], [scrape, PRE + 90, -6],
      [again, PRE + t2, -9], [grit(7600, 300), PRE + t2 + 10, -4], [soft, PRE + t3, -15], [grit(8300, 420), PRE + t3 + 10, -7], [grit(9300, 380), PRE + t3 + 260, -11]]);
    const gone = K.glide(x, 8000, 1100, 'lp', 0.7071), N = gone.length, from = K.n(250), over = K.n(1150);
    for (let i = from; i < N; i++) gone[i] *= K.lin(-16 * Math.min(1, (i - from) / over));        // left behind
    return finish(gone, 8000);
  } },

  // Crossing from car to car: the link and the pin knocking as the slack runs in, the iron plate over the gap
  // shifting under a boot, the safety chain.
  coupling: { count: 3, make(v) {
    const clank = K.lp(hit('rubberduck/metal_slam_01.ogg', 300, [0.75, 0.8, 0.7][v - 1], 240), 5000);
    const iron = K.lp(hit('kenney/impactMetal_medium_00' + [2, 0, 4][v - 1] + '.ogg', 260, [0.62, 0.68, 0.58][v - 1], 200), 4500);
    const knock2 = K.lp(hit('rubberduck/metal_hit_0' + [2, 4, 5][v - 1] + '.ogg', 200, 0.8, 150), 4500);
    const plate = K.lp(K.hp(piece('rubberduck/metal_sheet_0' + [3, 6, 1][v - 1] + '.ogg', 0, 260, 0.8, 8, 170), 500), 4500);
    const links = K.lp(K.hp(piece('bsb/bsb_0358.ogg', [0, 700, 1400][v - 1], 300, 0.85, 8, 190), 800), 5500);
    const thump = K.lp(hit('sonicpi/drum_tom_lo_hard.flac', 200, 0.6, 150), 160);
    const t2 = [130, 160, 110][v - 1];
    return finish(K.mix([[clank, PRE, 0], [iron, PRE, -2], [thump, PRE, -12], [plate, PRE + 30, -9], [knock2, PRE + t2, -6], [links, PRE + t2 - 30, -11]]), 6500);
  } },
};

const want = process.argv.slice(2), on = (name) => !want.length || want.includes(name);
if (on('train_bed')) { const [L, R] = bed(); K.save(`${OUT}/train_bed_L.wav`, L); K.save(`${OUT}/train_bed_R.wav`, R); report('train_bed L', L); report('train_bed R', R); }
if (on('train_wind')) { const [L, R] = wind(); K.save(`${OUT}/train_wind_L.wav`, L); K.save(`${OUT}/train_wind_R.wav`, R); report('train_wind L', L); report('train_wind R', R); }
for (const [name, s] of Object.entries(SOUNDS)) {
  if (!on(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    if (name === 'train_engine') report(name, x);
    else console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 110)); }
}
