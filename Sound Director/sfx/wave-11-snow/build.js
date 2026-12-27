#!/usr/bin/env node
// Silver Stair (Wade, GD's working name): a silver town hung on a cliff in the snow, and the cable cart up to it (Hank, SD,
// 2026-12-27; all "mine" until Robin has heard it). Robin, the same day, in Wade, GD's chat: "Snow seems great!", "I like town on a
// cliff. Would be cool if you enter by going in on a cable cart up the mountain".
//     node sfx\wave-11-snow\build.js [name ...]        writes work\sfx\wave-11-snow\<name>_<n>.wav (a stereo loop: _L, _R)
//
// The cable cart (cable_: cart_start and cart_stop are the street's runaway cart), the place (cloud_wind, cliff_wind, step_snow, land_snow), the church bell and the slide of snow it brings down
// (bell_snow, slide_), the ice axe in the hand (axe_), the trapper (trap_, snow_whirl). Real recordings wherever there is one;
// what nobody could record, the slide, is thunder, falling stones, clods and noise. Recordings and licences: sfx\ref\README.md.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-11-snow', REF = 'sfx/ref/', PRE = 2;
const cache = {};
const rec = (file) => cache[file] || (cache[file] = K.load(REF + file));

// a click cut from a recording: from its own loudest moment, lenMs long, played at `rate`, falling away inside its length
function click(file, lenMs, rate, hpHz) {
  const raw = rec(file);
  let x = K.cut(raw, Math.max(0, K.peakOf(raw).ms - 0.8 * (rate || 1)), lenMs * (rate || 1) + 4);
  if (rate && rate !== 1) x = K.rate(x, rate);
  if (hpHz) x = K.hp(x, hpHz);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.25, lenMs * 1.6), 0);
}
const TICKS = ['rubberduck/hammer_03.ogg', 'rubberduck/hammer_02.ogg', 'rubberduck/hammer_04.ogg'];
const tick = (i, rate, hpHz) => click(TICKS[((i % 3) + 3) % 3], 13, rate, hpHz || 1250);          // one small click of a lock
const MED = (i) => 'kenney/impactMetal_medium_00' + (((i % 5) + 5) % 5) + '.ogg';
const WOOD = (i) => 'kenney/impactWood_medium_00' + (((i % 5) + 5) % 5) + '.ogg';
const soft = (file, ms, lpHz, a) => K.norm(K.shape(K.lp(K.head(rec(file), ms, 1, 20), lpHz || 4500), a || 15, ms * 0.35, ms * 0.9), 0);
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = K.cut(K.rate(K.head(rec(file), lenMs * r + 30, 2, 30), r), 0, lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
// a stretch of a recording as it is: fromMs for lenMs (of the result) at `rate`, fading in and out
function part(file, fromMs, lenMs, rate, inMs, outMs) { return K.norm(K.fade(K.cut(K.rate(K.cut(rec(file), fromMs, lenMs * rate + 10), rate), 0, lenMs), inMs, outMs), 0); }
const end = (x, lpHz, tailDb, hpHz, outMs) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 40), lpHz || 9500), tailDb || -48, PRE, 10), -1), 0, outMs || 15);
const cloth = (i, ms, rate) => K.norm(K.shape(K.lp(K.hp(K.rate(K.head(rec('kenney/cloth' + i + '.ogg'), ms * rate + 20, 2, 26), rate), 180), 5200), ms * 0.2, ms * 0.3, ms * 0.8), 0);
const grit = (seed, ms, a) => K.norm(K.shape(K.wobble(K.lp(K.hp(K.noise(ms, 'pink', seed), 1300), 7000), 0.85, 48, seed + 1), a || 8, ms * 0.25, ms * 0.8), 0);

// a loop of lenMs, seamless: the last foldMs folded under the first (equal power)
function fold(x, lenMs, foldMs) { const N = K.n(lenMs), f = K.n(foldMs), y = new Float32Array(N); for (let i = 0; i < N; i++) y[i] = i < f ? x[i] * Math.sin(Math.PI / 2 * i / f) + (x[N + i] || 0) * Math.cos(Math.PI / 2 * i / f) : (x[i] || 0); return y; }
// both sides brought to one peak, and kept as they stand to each other
const pair = (L, R, db) => { const g = db - K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)); return [K.gain(L, g), K.gain(R, g)]; };
const bed = (file, from, ms, hp, lp) => { const x = K.lp(K.hp(K.hp(K.cut(rec(file), from, ms), hp), hp), lp); return K.gain(x, -20 - K.toDb(K.rms(x))); };      // a stretch at a level of its own: -20 dB rms
// a loudness that moves through [ms, dB] points, straight lines between
const ride = (x, pts) => { const y = new Float32Array(x.length); let k = 0; for (let i = 0; i < x.length; i++) { const t = i / 48; while (k < pts.length - 2 && t > pts[k + 1][0]) k++; const [a, da] = pts[k], [b, db] = pts[k + 1], u = Math.max(0, Math.min(1, (t - a) / (b - a))); y[i] = x[i] * K.lin(da + (db - da) * u); } return y; };
// a recording's quiet and loud parts brought nearer to each other (amt 0 to 1), so one hard grain does not hold the whole crunch down
const even = (x, amt) => { const e = new Float32Array(x.length), up = Math.exp(-1 / (0.0015 * K.SR)), dn = Math.exp(-1 / (0.02 * K.SR)); let v = 0, top = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); v = a > v ? a + (v - a) * up : a + (v - a) * dn; e[i] = v; if (v > top) top = v; } return K.norm(x.map((a, i) => a * Math.pow(Math.max(e[i] / top, 0.02), -amt)), 0); };
// one crunch of snow from a boot, its weight at the front: Robin's picked step, evened out
const crunch = (file, from, len, r) => K.norm(K.shape(even(K.hp(K.cut(K.rate(K.cut(rec(file), from, len * r + 20), r), 0, len), 90), 0.62), 5, len * 0.28, len * 1.1), 0);
const softThud = (i, len, r, lp) => K.lp(hit('kenney/impactSoft_heavy_00' + (((i % 5) + 5) % 5) + '.ogg', len, r, len * 0.85), lp);
const chain = (which, len, r) => K.lp(part('snow/bsb_0359.ogg', [2262, 3328][which], len, r, 4, len * 0.5), 6500);                 // a heavy chain moved
const creak = (n, from, len, r) => K.lp(part('ropes/bsb_342' + n + '.ogg', from, len, r, 15, len * 0.45), 5200);                    // a rope under load
const slam = (r, len) => K.mix([[click('rubberduck/metal_slam_01.ogg', len, r, 70), 0, 0], [click(MED(r > 0.7 ? 0 : 3), len, 0.62 * r, 90), 0.2, -4]]);     // iron on iron with weight behind it
// the big wheel's pawl: single teeth of a hand winch, lower. from/to: ms between two teeth at the start and at the end
function pawl(ms, from, to, r, seed, dbFrom, dbTo) { const L = [], q = K.rng(seed); let t = 0, i = 0; while (t < ms) { const u = t / ms; L.push(K.onPeak(K.lp(click('snow/bsb_0902.ogg', 34, r * (0.95 + 0.1 * q()), 260), 5200), t + 4, dbFrom + (dbTo - dbFrom) * u + 1.5 * (q() - 0.5))); t += from + (to - from) * u * u; i++; } return K.mix(L); }
const chips = (seed, n, span, r) => { const q = K.rng(seed), at = [412, 508, 890, 1240, 1324], L = []; for (let i = 0; i < n; i++) L.push([K.fade(K.cut(K.rate(K.hp(K.cut(rec('snow/bsb_2205.ogg'), at[Math.floor(q() * 5)] + 30 * q(), 60), 1800), r * (0.8 + 0.6 * q())), 0, 30), 0.5, 20), span * Math.pow(q(), 1.4), -4 - 14 * (i / n)]); return K.norm(K.mix(L), 0); };
const powder = (seed, ms, a, h, f, lp) => K.norm(K.shape(K.wobble(K.lp(K.hp(K.noise(ms, 'pink', seed), 1100), lp || 6000), 0.6, 26, seed + 1), a, h, f), 0);

const STEREO = {
  // ================= the cable cart =================
  // Riding up: the rope hums (a real one: a wind turbine's mast at low speed, recorded on the iron), the cart sways on its irons (a
  // big rope swinging under a load, its low squeaks), timber gives now and then, and there is nothing under the floor but air.
  // 24 s. The game may play it faster (cable_fast): everything in it goes up together, as it should.
  cable_bed: () => {
    const len = 24000, f = 3000, all = len + f, hum = (at) => K.peak(K.loshelf(bed('snow/bsb_3224.ogg', at, all, 50, 1500), 160, -7), 330, 6, 1.0);
    const sway = K.gain(K.peak(K.hp(K.hp(K.cut(rec('ropes/bsb_3426.ogg'), 10700, all), 130), 130), 420, 5, 0.8), 6);
    const L = [], R = [], both = (x, at, db, side) => { L.push([x, at, db - (side > 0 ? 7 : 0)]); R.push([x, at, db - (side < 0 ? 7 : 0)]); };
    both(sway, 0, -3, 0);
    [[3, 260, 700, 0.6, 5200, -17, -1], [1, 700, 620, 0.55, 9800, -19, 1], [2, 480, 640, 0.58, 14900, -17, -1], [0, 220, 560, 0.5, 19300, -19, 1], [3, 1000, 520, 0.52, 22600, -20, 1]].forEach(([n, from, ms, r, at, db, side]) => both(creak(n, from, ms, r), at, db, side));
    [[7000, 1], [12300, -1], [17600, 1]].forEach(([at, side], i) => both(K.lp(click(WOOD(i), 110, 0.62, 90), 1500), at, -18, side));
    const mk = (own, humAt, airAt) => fold(K.mix([[hum(humAt), 0, 0], [bed('snow/bsb_0153.ogg', airAt, all, 160, 3200), 0, -9], ...own], all), len, f);
    return pair(mk(L, 34000, 48000), mk(R, 9000, 96000), -5);
  },
  // ================= the place =================
  // Inside the cloud: a wind heard from inside a house (a storm, recorded indoors), so it is muffled and close about the head, with
  // a little wet air on top. No whistle, no far thing: there is nothing to be seen, and nothing to be heard. 26 s.
  cloud_wind: () => {
    const len = 26000, f = 4000, all = len + f, mk = (a, b) => fold(K.mix([[bed('snow/bsb_1714.ogg', a, all, 70, 700), 0, 0], [bed('snow/bsb_1714.ogg', b, all, 70, 700), 0, -9], [bed('snow/bsb_0154.ogg', a / 5, all, 700, 2600), 0, -17]], all), len, f);
    return pair(mk(1000, 62000), mk(62000, 1000), -5);
  },
  // Out of it: high and open. A strong wind over land, a thin whistle where it is cut by the rock, and dry snow running over
  // everything, a hiss that comes and goes with the gusts. 36 s.
  cliff_wind: () => {
    const len = 36000, f = 4000, all = len + f, whistle = K.gain(K.peak(bed('snow/bsb_0155.ogg', 1500, all, 330, 1800), 620, 5, 1.2), 0);
    const mk = (a, b, w, seed) => { const wind = bed('snow/bsb_0153.ogg', a, all, 110, 5200), env = K.lp(wind.map(Math.abs), 3), top = env.reduce((a2, b2) => Math.max(a2, b2), 0), grains = K.wobble(K.lp(K.hp(K.noise(all, 'pink', seed), 3600), 8500), 0.7, 21, seed + 1);
      const snow = new Float32Array(wind.length); for (let i = 0; i < snow.length; i++) snow[i] = grains[i] * Math.pow(Math.max(0, env[i] / top), 1.3);
      return fold(K.mix([[wind, 0, 0], [bed('snow/bsb_0153.ogg', b, all, 110, 5200), 0, -9], [whistle, 0, w], [K.gain(snow, -29 - K.toDb(K.rms(snow))), 0, 0]], all), len, f); };
    return pair(mk(0, 66000, -9, 3001), mk(66000, 0, -14, 3011), -5);
  },
};

const SOUNDS = {
  // Away: the brake lever thrown, the rope takes the weight (a jerk: chain, irons, timber), and the hum comes up.
  cable_start: { count: 1, make() {
    const hum = K.shape(K.peak(K.loshelf(part('snow/bsb_3224.ogg', 30000, 1700, 0.95, 900, 500), 160, -6), 330, 6, 1), 900, 300, 1500);
    return end(K.mix([[slam(0.86, 90), PRE, -5], [chain(0, 330, 0.75), PRE + 230, -7], [slam(0.55, 170), PRE + 330, 0], [K.lp(click(WOOD(2), 150, 0.6, 70), 1600), PRE + 334, -2], [creak(3, 260, 760, 0.6), PRE + 380, -5], [creak(1, 700, 500, 0.62), PRE + 980, -12], [hum, PRE + 300, -10]]), 7500, -46, 50, 260);
  } },
  // In: it bumps against the landing's timber, hangs back once and settles; behind it the big wheel runs down, tooth by tooth.
  cable_stop: { count: 1, make() {
    const bump = (r) => K.mix([[K.lp(click(WOOD(0), 190, r, 60), 1900), 0, 0], [slam(r, 150), 1, -4], [softThud(1, 200, 0.8, 420), 0, -2]]);
    const run = K.shape(K.glide(K.loshelf(part('snow/bsb_3224.ogg', 12000, 2900, 1.1, 20, 900), 160, -5), 1300, 160, 'lp', 0.8, 2700), 5, 300, 3400);
    return end(K.mix([[bump(0.62), PRE, 0], [chain(1, 260, 0.72), PRE + 40, -9], [bump(0.74), PRE + 430, -9], [creak(2, 480, 620, 0.6), PRE + 250, -10], [pawl(2700, 62, 330, 0.62, 3021, -9, -17), PRE + 110, 0], [run, PRE + 60, -9]]), 7000, -46, 50, 300);
  } },
  // Over a tower: the grip meets its first wheel, then the second (0.27 s apart), iron on iron over his head, and the cart shakes.
  cable_tower: { count: 2, make(v) {
    const r = [1, 0.93][v - 1], b = [270, 300][v - 1];
    return end(K.mix([[slam(0.66 * r, 190), PRE, 0], [K.lp(click('rubberduck/metal_hit_02.ogg', 160, 0.6 * r, 300), 3800), PRE, -6], [slam(0.6 * r, 200), PRE + b, -2], [K.lp(click('rubberduck/metal_hit_02.ogg', 160, 0.54 * r, 300), 3400), PRE + b, -8],
      [K.lp(click(WOOD(v), 140, 0.6, 70), 1500), PRE + 20, -5], [K.lp(click(WOOD(v + 1), 140, 0.55, 70), 1300), PRE + b + 25, -7], [chain(v - 1, 420, 0.78), PRE + b + 40, -9], [creak(v, [700, 480][v - 1], 620, 0.6), PRE + b + 90, -9]]), 7000, -44, 50, 200);
  } },
  // The brake let off: the lever, a bark of iron as the shoe comes free, the wheel runs away with it and the air begins to rush.
  cable_fast: { count: 1, make() {
    const bark = K.lp(K.hp(part('cart/bsb_2516.ogg', 1205, 400, 0.4, 12, 220), 600), 3800);
    const rush = K.shape(K.glide(bed('snow/bsb_0153.ogg', 12000, 1900, 200, 6000), 500, 3800, 'lp', 0.8, 1700), 1300, 150, 700), hum = K.shape(K.peak(K.loshelf(part('snow/bsb_3224.ogg', 30000, 1900, 1.25, 700, 400), 160, -6), 400, 6, 1), 1100, 250, 900);
    return end(K.mix([[slam(0.9, 90), PRE, -1], [bark, PRE + 60, -6], [chain(0, 260, 0.9), PRE + 90, -9], [pawl(1650, 210, 26, 0.8, 3031, -9, -11), PRE + 140, 0], [K.norm(rush, 0), PRE + 100, -8], [hum, PRE + 100, -11]]), 7500, -44, 60, 300);
  } },

  // Steps: the crunch Robin picked for the Survival game's snow (four of them), and two more of the same boots. On that recording the
  // loudest grain comes a quarter of a second in, too late for a man who runs: evened out, the weight is at the front.
  step_snow: { count: 6, make(v) {
    const [file, from, r] = [['library/step_snow_b_1.wav', 165, 0.94], ['library/step_snow_b_2.wav', 0, 1], ['library/step_snow_b_3.wav', 0, 1.02], ['library/step_snow_b_4.wav', 0, 0.96], ['snow/snowB_1.wav', 95, 1.12], ['snow/snowB_4.wav', 78, 1.2]][v - 1];
    return end(K.mix([[crunch(file, from, 290, r), PRE, 0], [softThud(v, 90, 1.2, 500), PRE, -9]]), 6500, -34, 90, 60);
  } },
  // Down into it: both boots, the crust gives, and the powder flies.
  land_snow: { count: 2, make(v) {
    const a = crunch('library/step_snow_b_' + [1, 3][v - 1] + '.wav', [60, 0][v - 1], 340, 0.95), b = crunch('library/step_snow_b_' + [4, 2][v - 1] + '.wav', 0, 340, 0.84);
    return end(K.mix([[softThud(v, 170, 0.95, 520), PRE, -3], [a, PRE, 0], [b, PRE + 18, -1], [powder(3040 + v, 330, 12, 40, 260), PRE + 10, -13], [cloth(v, 170, 0.9), PRE + 5, -12]]), 6500, -40, 60, 60);
  } },

  // ================= the bell, and what it does =================
  // One big bell, near: the last stroke of a real church bell, which nothing after it cuts off, played at under two thirds of its
  // speed: a bigger bell. The clapper on the front, and the rock across the gorge saying it back.
  bell_snow: { count: 1, make() {
    const x = K.fade(K.cut(K.rate(K.cut(rec('snow/bsb_0135.ogg'), 10003, 4000), 0.64), 0, 5000), 0.5, 2200), dry = K.norm(K.peak(x, 214, 2, 1.5), 0);
    const far = K.lp(dry, 1500);
    return end(K.mix([[dry, PRE, 0], [K.lp(click(MED(2), 60, 0.6, 200), 3500), PRE, -9], [far, PRE + 610, -17], [far, PRE + 1130, -22]], 5000), 8000, -50, 50, 900);
  } },
  // High up, the snow lets go: one crack like a far rifle that is no rifle, a deep breath under it, and the walls repeat it.
  slide_crack: { count: 1, make() {
    const crack = K.norm(K.mix([[K.norm(K.lp(K.hp(K.head(rec('library/rock_split_a_1.wav'), 420, 1, 20), 260), 3600), 0), 0, -3], [K.norm(K.shape(K.lp(K.hp(K.noise(90, 'white', 3051), 450), 2800), 0.3, 6, 85), 0), 0, 0]]), 0);
    const whumpf = K.shape(K.lp(K.sat(K.norm(K.noise(1700, 'brown', 3052), 0), 2), 150), 60, 160, 1500), th = K.norm(K.shape(K.lp(K.cut(rec('bsb/bsb_3180.flac'), 1200, 2100), 420), 80, 200, 1900), 0);
    return end(K.mix([[crack, PRE, 0], [K.norm(whumpf, 0), PRE + 30, -10], [th, PRE + 60, -14], [K.lp(crack, 2400), PRE + 330, -8], [K.lp(crack, 1800), PRE + 690, -12], [K.lp(crack, 1300), PRE + 1180, -16], [K.lp(crack, 1000), PRE + 1700, -21]]), 6000, -46, 32, 400);
  } },
  // It comes and it passes: 6.2 s, loudest at 3.0. First only the ground, then a wall of it (thunder, stones, clods the size of a
  // man, a house's boards going), the air it pushes ahead of itself, and away below him.
  slide_run: { count: 1, make() {
    const n = 6300, q = K.rng(3061), swell = [[0, -34], [900, -23], [1900, -12], [2600, -4], [3000, 0], [3500, -2.5], [4300, -10], [5200, -20], [6300, -38]];
    const at = (t) => { for (let i = 0; i < swell.length - 1; i++) if (t <= swell[i + 1][0]) return swell[i][1] + (swell[i + 1][1] - swell[i][1]) * (t - swell[i][0]) / (swell[i + 1][0] - swell[i][0]); return -38; };
    const low = K.norm(K.lp(K.sat(K.norm(K.wobble(K.noise(n, 'brown', 3062), 0.45, 7, 3063), 0), 2.6), 170), 0);
    const up = K.glide(K.noise(3000, 'pink', 3064), 380, 3400, 'lp', 0.7, 2900), down = K.glide(K.noise(n - 3000, 'pink', 3065), 3400, 320, 'lp', 0.7, 2600), roar = K.norm(K.wobble(K.mix([[K.fade(up, 0, 40), 0, 0], [K.fade(down, 40, 0), 2960, 0]], n), 0.5, 13, 3066), 0);
    const roll = K.norm(K.mix([[K.cut(rec('bsb/bsb_3180.flac'), 1000, 4000), 700, 0], [K.rate(K.cut(rec('snow/bsb_3115.flac'), 0, 3600), 0.8), 1500, 0]], n), 0);
    const L = [[ride(low, swell), 0, -7], [ride(K.peak(roar, 900, 4, 0.7), swell), 0, 1], [ride(K.loshelf(K.lp(roll, 1500), 150, -6), swell), 0, -3]];
    for (let i = 0; i < 80; i++) { const t = 900 + 4300 * Math.pow(q(), 0.9), g = at(t); L.push([K.hp(softThud(i, 130 + 90 * q(), 0.7 + 0.7 * q(), 900 + 2200 * q()), 90), t, g - 6 - 6 * q()], [K.norm(K.head(rec('library/step_snow_b_' + (1 + i % 4) + '.wav'), 260, 1, 18), 0), t, g - 8 - 6 * q()]); }
    [[208, 60], [1721, 70], [4652, 80], [8294, 70], [10105, 60], [11701, 50], [4652, 80], [1721, 70], [8294, 60]].forEach(([from, ms], i) => { const t = 1900 + i * 290 + 80 * q(); L.push([part('snow/bsb_1022.ogg', from, ms * 1.6, 0.55 + 0.2 * q(), 1, 50), t, at(t) - 7]); });
    [2480, 2760, 2950, 3240, 3620].forEach((t, i) => L.push([K.lp(hit('rubberduck/wood_falling_0' + [1, 3, 5, 1, 3][i] + '.ogg', 420, 0.62 + 0.05 * i, 380), 2600), t, at(t) - 6]));
    return K.fade(K.norm(K.lp(K.hp(K.mix(L, n), 32), 6500), -1), 30, 500);
  } },
  // And after: lumps that come late, a stone or two, and the powder settling. Quiet; it is the silence it makes that counts.
  slide_after: { count: 1, make() {
    const q = K.rng(3071), L = [[K.lp(K.shape(powder(3072, 4000, 80, 500, 3300, 4800), 0, 400, 3600), 5000), 0, -15]];
    [0, 260, 420, 900, 1180, 1750, 2400, 3150].forEach((t, i) => L.push([K.hp(softThud(i, 150, 1 + 0.5 * q(), 1500), 130), t + 40, -6 - 1.7 * i], [K.norm(K.head(rec('library/step_snow_b_' + (1 + i % 4) + '.wav'), 260, 1, 18), 0), t + 40, -1 - 1.7 * i]));
    [[640, 208], [1450, 4652], [2050, 11701], [2780, 10105]].forEach(([t, from], i) => L.push([part('snow/bsb_1022.ogg', from, 110, 0.9, 1, 60), t, -8 - 2 * i]));
    return end(K.mix(L, 4000), 6000, -50, 60, 700);
  } },

  // ================= the ice axe =================
  // Off his belt: leather, and the head rings once against the buckle.
  axe_draw: { count: 1, make: () => end(K.mix([[soft('kenney/handleSmallLeather.ogg', 170, 3600, 12), PRE, -3], [cloth(3, 150, 1), PRE + 30, -9], [K.lp(click('rubberduck/metal_hit_04.ogg', 150, 0.92, 700), 5200), PRE + 175, 0]]), 7500, -42, 90, 60) },
  // The air: a light heavy thing, quick. (Robin's picked swings from the Survival game.)
  axe_swing: { count: 2, make: (v) => end(K.mix([[K.norm(K.rate(rec('library/swing_e_1.wav'), [0.86, 0.79][v - 1]), 0), PRE, 0], [cloth(1 + v, 120, 1.05), PRE, -14]]), 6500, -36, 90, 40) },
  // It bites in ice: the pick (iron, short), the ice giving round it (real ice, broken), and splinters running away below.
  axe_ice: { count: 3, make(v) {
    const f = ['snow/bsb_2208.ogg', 'snow/bsb_2205.ogg', 'snow/bsb_2207.ogg'][v - 1], from = [228, 1320, 300][v - 1], ice = K.norm(K.shape(K.lp(K.rate(K.cut(rec(f), from, 230), [0.8, 0.78, 0.84][v - 1]), 7500), 0, 40, 210), 0);
    return end(K.mix([[K.lp(click(MED(v), 40, 1.15, 500), 5500), PRE, -3], [K.lp(click(WOOD(v), 70, 1.1, 180), 2400), PRE, -3], K.onPeak(ice, PRE + 5, 0), [K.shape(K.lp(K.rate(K.cut(rec('snow/bsb_2206.ogg'), [170, 480, 800][v - 1], 260), 0.85), 6000), 4, 60, 190), PRE + 16, -6], [chips(3080 + v, 10, 260, 1), PRE + 60, -5]]), 8500, -42, 140, 60);
  } },
  axe_flesh: { count: 2, make(v) {
    const stab = K.norm(rec('library/sacrifice_stab_a_' + [1, 3][v - 1] + '.wav'), 0), at = PRE + 12;
    return end(K.mix([K.onPeak(stab, at, 0), K.onPeak(K.lp(hit('flesh/slap_0' + [2, 6][v - 1] + '.flac', 90, 0.7, 70), 1800), at, -5), K.onPeak(softThud(v, 130, 1, 600), at, -4), [cloth(v, 120, 1), PRE, -11]]), 7000, -42, 60, 40);
  } },
  axe_wood: { count: 2, make(v) {
    const chop = K.norm(K.rate(K.head(rec('library/chop_a_' + v + '.wav'), 260, 1, 20), 1.12), 0), at = PRE + Math.min(20, K.peakOf(chop).ms);
    return end(K.mix([K.onPeak(chop, at, 0), K.onPeak(K.lp(click(MED(v + 1), 34, 1.05, 500), 4500), at, -7), K.onPeak(click(WOOD(v + 2), 80, 0.95, 200), at, -4)]), 7000, -42, 80, 40);
  } },
  axe_stone: { count: 2, make(v) {
    const ping = K.lp(K.mix([[click('rubberduck/metal_hit_0' + [4, 5][v - 1] + '.ogg', 170, [1.08, 1.0][v - 1], 700), 0, 0], [click(MED(v), 60, 1.05, 400), 0.2, -3]]), 6500);
    return end(K.mix([[ping, PRE, 0], [K.lp(hit('stone/stone_' + [3, 1][v - 1] + '.flac', 110, 1.3, 80), 6000), PRE, -3], [grit(3090 + v, 150, 4), PRE + 6, -13]]), 7500, -42, 110, 40);
  } },

  // ================= the trapper =================
  // A bear trap shuts: the pan, then two jaws as long as an arm. A real rat trap (Robin's pick for a trap in the Survival game) at half its speed for the spring and the bang,
  // iron on iron over it, the teeth ringing, and the chain it is held by.
  trap_snap: { count: 2, make(v) {
    const rat = rec('bsb/bsb_123' + [5, 6][v - 1] + '.ogg'), spring = K.norm(K.fade(K.rate(K.cut(rat, K.peakOf(rat).ms - 3, 130), [0.5, 0.46][v - 1]), 0.5, 60), 0), jaws = K.lp(K.mix([[slam([0.92, 0.85][v - 1], 170), 0, 0], [click('rubberduck/metal_hit_0' + [4, 5][v - 1] + '.ogg', 240, 0.7, 500), 0.2, -6]]), 6000);
    return end(K.mix([[tick(v, 0.9), PRE, -13], [spring, PRE + 26, -3], [jaws, PRE + 30, 0], [chain(v - 1, 300, 0.95), PRE + 110, -10], [K.norm(K.head(rec('library/step_snow_b_' + v + '.wav'), 200, 1, 18), 0), PRE + 34, -9]]), 7500, -44, 60, 60);
  } },
  // A ball sets one off: the ball on iron, high and hard, and the jaws 0.05 s after it.
  trap_shot: { count: 1, make() {
    const ball = K.lp(K.mix([[click('rubberduck/metal_hit_01.ogg', 160, 1.35, 900), 0, 0], [click(MED(2), 40, 1.5, 700), 0.2, -3]]), 8500);
    return end(K.mix([[ball, PRE, 0], [SOUNDS.trap_snap.make(2), PRE + 24, -1]]), 9000, -44, 60, 60);
  } },
  // He throws up the snow and is gone: both arms, the coat, a wall of powder, and it comes down where he was.
  snow_whirl: { count: 1, make() {
    const arms = K.lp(part('ropes/bsb_1796.ogg', 200, 420, 0.8, 30, 200), 2600), burst = K.norm(K.head(rec('library/step_snow_b_3.wav'), 400, 1, 18), 0);
    return end(K.mix([[burst, PRE, -4], [arms, PRE + 10, -2], [powder(3101, 1300, 90, 160, 1050, 6500), PRE + 20, -3], [cloth(2, 230, 0.75), PRE + 60, -5], [cloth(4, 230, 0.8), PRE + 260, -8], [powder(3103, 900, 250, 200, 450, 4200), PRE + 550, -13]]), 7000, -44, 110, 300);
  } },
};

const want = process.argv.slice(2);
for (const [name, make] of Object.entries(STEREO)) { if (want.length && !want.includes(name)) continue;
  const [L, R] = make(); K.save(`${OUT}/${name}_L.wav`, L); K.save(`${OUT}/${name}_R.wav`, R); const m = new Float32Array(L.length); for (let i = 0; i < m.length; i++) m[i] = (L[i] + R[i]) / 2;
  let line = ''; for (let i = 0, st = K.n(2000); i + st <= m.length; i += st) line += ' ' + K.toDb(K.rms(m.subarray(i, i + st))).toFixed(0);
  console.log(`${name}  ${(L.length / 48000).toFixed(0)} s, loud ${K.loud(m).toFixed(1)}; rms every 2 s:${line}; seam ${(L[L.length - 1] - L[0]).toFixed(3)} ${(R[R.length - 1] - R[0]).toFixed(3)}`); }
for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x); console.log((name + '_' + v).padEnd(15) + (x.length / 48000).toFixed(2) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0).padStart(4) + ' ms  loud ' + K.loud(x).toFixed(1).padStart(5) + '  ' + K.envLine(x, x.length / 48 / 50)); } }
