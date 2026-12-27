#!/usr/bin/env node
// Silver Stair (Wade, GD's working name): a silver town hung on a cliff in the snow, and the cable cart up to it (Hank, SD,
// 2026-12-27; all "mine" until Robin has heard it). Robin, the same day, in Wade, GD's chat: "Snow seems great!", "I like town on a
// cliff. Would be cool if you enter by going in on a cable cart up the mountain".
//     node sfx\wave-11-snow\build.js [name ...]        writes work\sfx\wave-11-snow\<name>_<n>.wav (a stereo loop: _L, _R)
//
// The cable cart (cable_: cart_start and cart_stop are the street's runaway cart), the place (cloud_wind, cliff_wind, step_snow, land_snow), the church bell and the slide of snow it brings down
// (bell_snow, slide_), the ice axe in the hand (axe_), the trapper (trap_, snow_whirl). Real recordings wherever there is one;
// what nobody could record, the slide, is thunder, falling stones, clods and noise. Recordings and licences: sfx\ref\README.md.
//
// And the ore cart he rides into the mountain (ore_, hall_bed; the same day). Robin, in Virgil, AD's chat: "Would be cool with a cart
// that goes into the mountain also." The ride as Wade, GD's code runs it: 150 m in 32 s; 2.4 to 4.7 m a second in the open, up to 7.2 in
// the rock and the hall, the brake for the last 2.5 s (_ride.js says what it is today).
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

// ---- the ore cart ----
// a recording played at a speed that changes: [ms of the result, speed], straight between
function vary(file, fromMs, pts, lenMs) { const x = rec(file), y = new Float32Array(K.n(lenMs)); let p = fromMs * 48, k = 0; for (let i = 0; i < y.length; i++) { const t = i / 48; while (k < pts.length - 2 && t > pts[k + 1][0]) k++; const [a, ra] = pts[k], [b, rb] = pts[k + 1], u = Math.max(0, Math.min(1, (t - a) / (b - a))); const j = Math.floor(p), f = p - j; y[i] = (x[j] || 0) * (1 - f) + (x[j + 1] || 0) * f; p += ra + (rb - ra) * u; } return y; }
const at20 = (x) => K.gain(x, -20 - K.toDb(K.rms(x)));
const IRON = 'ore/bsb_3341.ogg', DOLLY = 'cart/bsb_1316.ogg', SHEET = (i) => 'rubberduck/metal_sheet_0' + (1 + ((i % 6) + 6) % 6) + '.ogg';
// iron wheels on iron: a freight train going by, slowed to the weight of one cart
const wheels = (from, ms, r, hp, lp) => at20(K.lp(K.hp(K.hp(K.rate(K.cut(rec(IRON), from, ms * r + 20), r), hp), hp), lp));
// walls round a sound: its echo alone, brought to -20 dB rms, so its place under the dry sound is one number
function walls(x, seed, fall, fromHz, toHz, near) { const ir = K.shape(K.glide(K.noise(fall, 'white', seed), fromHz, toHz, 'lp', 0.7), 3, 0, fall); (near || []).forEach(([ms, db], i) => { const a = K.n(ms), b = K.lp(K.shape(K.noise(5, 'white', seed + 20 + i), 0, 0, 5), 2600); for (let j = 0; j < b.length; j++) ir[a + j] += b[j] * K.lin(db) * 9; }); return at20(K.cut(K.convolve(x, ir), 0, x.length / 48)); }
const ORE = 14000, OFOLD = 2000, SLEEPER = ORE / 94, TURN = ORE / 51;
// What both loops are made of, so that one may be faded into the other at any moment: the wheels, the iron box shaking, a timber under
// the irons every 0.6 m, one dry wheel that complains once a turn, and comes and goes. As at 4 m a second.
function rolling(side) { const all = ORE + OFOLD, q = K.rng(3201), L = [];
  L.push([wheels(9700, all, 0.72, 90, 5200), 0, 0], [wheels(side < 0 ? 16800 : 13300, all, 0.72, 160, 5200), 0, -4], [at20(K.lp(K.hp(K.rate(K.cut(rec(DOLLY), side < 0 ? 300 : 5200, all * 0.6 + 20), 0.6), 320), 3600)), 0, -7]);
  for (let i = 0; i * SLEEPER < all; i++) { const g = -15 - 5 * K.rng(3300 + i % 94)(); L.push([K.shape(softThud(i % 94, 110, 0.9, 260), 6, 20, 90), i * SLEEPER, g]); }
  for (let i = 0; i * TURN < all; i++) { const u = (i % 51) / 51, g = -30 + 8 * Math.sin(2 * Math.PI * u) * Math.sin(2 * Math.PI * 3 * u + 1); L.push([K.lp(K.hp(part('cart/bsb_2516.ogg', 1240 + 25 * (i % 3), 120, 0.62, 25, 70), 700), 3000), i * TURN + 9 * (K.rng(3400 + i % 51)() - 0.5), g + (side < 0 ? 0 : -4)]); }
  return K.mix(L, all); }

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
  // ================= the ore cart =================
  // Out over the roofs: wheels on irons, timber under them, and air on both sides. 14 s, as at 4 m a second; the game plays it by the speed.
  ore_bed: () => {
    const all = ORE + OFOLD, mk = (side) => { const own = side < 0 ? [[creak(2, 480, 620, 0.55), 3900, -21], [creak(0, 220, 560, 0.5), 11200, -22]] : [[creak(3, 260, 700, 0.55), 7300, -21]]; return fold(K.mix([[K.loshelf(rolling(side), 140, -3), 0, 0], ...own], all), ORE, OFOLD); };
    return pair(mk(-1), mk(1), -3);
  },
  // In the rock: the very same wheels, and the walls an arm's length off on both sides, throwing every bit of it back. Heavier below.
  ore_rock: () => {
    const mk = (side) => { const dry = rolling(side); return fold(K.peak(K.mix([[dry, 0, 0], [K.loshelf(walls(dry, 3500 + side, 620, 2600, 260, [[6 - side, 2], [8.5 + side, 0], [15, -3], [23 + side, -5]]), 150, 2), 0, 3 + K.toDb(K.rms(dry)) + 20]]), 125, 4, 0.9), ORE, OFOLD); };
    return pair(mk(-1), mk(1), -3);
  },
  // The great hall (30 by 18 by 13 m): still, cold air with the mountain's wind far off in the tunnels, the frozen fall dripping on one
  // side, a drop now and then somewhere else, the ice and the timber giving a little. The fire is not in it: that has a place of its own. 32 s.
  hall_bed: () => {
    const len = 32000, f = 4000, all = len + f, q = K.rng(3601), D = [[], []], DROPS = [['1385', 13324], ['1385', 11860], ['1385', 17744], ['1387', 16543], ['1387', 12413], ['1385', 7460]];
    const put = (x, at, db, side) => { for (const a of at < f ? [at, at + len] : [at]) { D[0].push([x, a, db - (side > 0 ? 8 * side : 0)]); D[1].push([x, a, db + (side < 0 ? 8 * side : 0)]); } };
    const drop = (i, r) => { const [n, a] = DROPS[i % 6]; return K.lp(K.hp(K.norm(K.shape(K.rate(K.cut(rec('ore/bsb_' + n + '.ogg'), a - 3, 170 * r), r), 1, 60, 150), 0), 240), 4200); };
    for (let i = 0; i < 13; i++) put(drop(i * 5 + (i % 4), 0.8 + 0.25 * q()), 700 + i * 2430 + 700 * (q() - 0.5), -12 - 5 * q(), -0.8);         // the fall
    [[2900, 0.62, 0.9], [9800, 0.7, 0.3], [15400, 0.55, 1], [21700, 0.75, 0.6], [28300, 0.6, 0.9]].forEach(([t, r, side], i) => put(drop(i + 2, r), t, -16 - 2 * (i % 2), side));
    [[6100, 170, -0.6], [18600, 480, -0.9], [25900, 800, -0.5]].forEach(([t, from, side]) => put(K.lp(K.norm(K.shape(K.rate(K.cut(rec('snow/bsb_2206.ogg'), from, 220), 0.6), 3, 60, 240), 0), 3000), t, -20, side));
    [[12700, 1, 0.7], [23500, 3, 0.2]].forEach(([t, n, side]) => put(creak(n, 260, 760, 0.42), t, -23, side));
    const mk = (i) => { const dry = K.mix(D[i], all), wet = walls(dry, 3610 + i, 2700, 3200, 420), air = K.wobble(bed('snow/bsb_1714.ogg', [4000, 60000][i], all, 45, 230), 0.4, 0.7, 3620 + i), draught = K.wobble(K.peak(bed('snow/bsb_0153.ogg', [20000, 80000][i], all, 130, 420), 215, 7, 2.2), 0.7, 0.4, 3630 + i);
      return fold(K.mix([[dry, 0, -4], [wet, 0, 3 + K.toDb(K.rms(dry)) + 20], [air, 0, -9], [draught, 0, -15]], all), len, f); };
    return pair(mk(0), mk(1), -5);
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

  // ================= the ore cart =================
  // On the game's "in", 0.9 s before it goes: one boot on the iron floor, the other, the block knocked from under the wheel (0.80 s), it
  // skids off over the timber, the axle turns with a groan and the wheels take hold; gone again at 2.9 s, when the loop has come up.
  ore_start: { count: 1, make() {
    const boot = (i, r) => K.mix([[softThud(i, 150, 0.95, 520), 0, -2], [K.lp(click(SHEET(i), 170, 0.55 * r, 110), 1700), 1, 0], [K.lp(click('kenney/footstep_wood_00' + i + '.ogg', 90, 0.9, 200), 3200), 0, -7]]);
    const knock = K.mix([[hit('rubberduck/wood_hammer_01.ogg', 150, 0.78, 130), 0, 0], [K.lp(click(MED(1), 70, 0.6, 200), 3600), 1, -8], [K.lp(click(WOOD(3), 130, 0.7, 90), 1800), 1, -3]]);
    const roll = K.norm(ride(K.lp(K.hp(vary(IRON, 12000, [[0, 0.3], [2000, 0.62]], 2000), 80), 4200), [[0, -26], [500, -13], [1300, -2], [1500, 0], [2000, -30]]), 0), box = K.norm(ride(K.lp(K.hp(vary(DOLLY, 6900, [[0, 0.3], [2000, 0.6]], 2000), 300), 3200), [[0, -22], [1200, -3], [1500, 0], [2000, -30]]), 0);
    return end(K.mix([[boot(1, 1), PRE, -6], [cloth(2, 220, 0.85), PRE + 60, -13], [boot(3, 0.92), PRE + 330, -4], [cloth(3, 180, 0.9), PRE + 400, -14], [knock, PRE + 800, 0], [K.lp(hit('rubberduck/wood_falling_01.ogg', 380, 0.85, 330), 2800), PRE + 880, -11],
      [K.lp(K.hp(part('cart/bsb_2516.ogg', 1205, 420, 0.36, 60, 220), 260), 2400), PRE + 930, -14], [slam(0.5, 150), PRE + 960, -10], [roll, PRE + 900, -5], [box, PRE + 900, -13]]), 6500, -46, 45, 300);
  } },
  // One pair of wheels over a joint in the irons: a dull knock with iron on its front, the timber under it, the box shaken. The game plays
  // it twice, for the front wheels and the back ones.
  ore_joint: { count: 3, make(v) { const r = [1, 0.93, 1.06][v - 1];
    return end(K.mix([[K.lp(click(MED(v), 110, 0.6 * r, 140), 4600), PRE, 0], [K.lp(K.hp(click('rubberduck/metal_hit_02.ogg', 110, 0.62 * r, 500), 700), 4200), PRE + 0.3, -4], [K.lp(click(WOOD(v), 130, 0.55 * r, 80), 1100), PRE + 1, -3], [softThud(v, 120, 0.8 * r, 300), PRE, -8], [K.shape(K.lp(click(SHEET(v + 2), 260, 0.62 * r, 260), 2400), 8, 50, 260), PRE + 12, -8], [K.shape(K.lp(K.hp(K.rate(K.cut(rec(DOLLY), 2000 + 4100 * v, 200), 0.75), 400), 3200), 10, 40, 190), PRE + 20, -2]]), 5200, -40, 60, 70);
  } },
  // The brake bites: iron on iron, a roar with a howl in it, both lower and rougher as the wheels slow (it catches and lets go, quicker
  // than one can count at first, then slower). 2.6 s; the game cuts it off as the cart stands.
  ore_brake: { count: 1, make() {
    const T = 2600, sp = (t) => Math.max(0, 1 - t / T);                       // how fast it still goes, 1 to 0
    const judder = (x, depth) => { const y = new Float32Array(x.length), q = K.rng(3701); let ph = 0, a = 1; for (let i = 0; i < x.length; i++) { const u = sp(i / 48); ph += (8 + 26 * u) / 48000; if (ph >= 1) { ph -= 1; a = 0.6 + 0.4 * q(); } const d = depth * (1 - 0.6 * u); y[i] = x[i] * (1 - d + d * a * Math.pow(1 - ph, 1.6)); } return y; };
    const grind = K.norm(ride(judder(K.peak(K.lp(K.hp(K.hp(vary('ore/bsb_3039.ogg', 13000, [[0, 1.15], [T, 0.42]], T), 260), 260), 5200), 1500, 4, 0.7), 0.6), [[0, -20], [70, 0], [1300, -1], [2300, -4], [T, -14]]), 0);
    const howl = (from, a, b, env) => K.norm(ride(judder(K.lp(K.sat(K.norm(vary('ore/bsb_0683.ogg', from, [[0, a], [T, b]], T), 0), 3), 4200), 0.75), env), 0);
    const h1 = howl(20970, 0.74, 0.4, [[0, -30], [160, -5], [500, 0], [1500, -4], [2100, -16], [T, -40]]), h2 = howl(18760, 0.7, 0.5, [[0, -40], [900, -40], [1050, -6], [1700, 0], [2200, -10], [2500, -40], [T, -40]]);
    const shake = K.norm(ride(judder(K.lp(K.hp(vary(DOLLY, 8800, [[0, 0.95], [T, 0.4]], T), 280), 3600), 0.4), [[0, -14], [200, 0], [1800, -3], [T, -12]]), 0);
    return end(K.mix([[K.lp(click(MED(4), 90, 0.7, 180), 3600), PRE, -7], [grind, PRE, -2], [h1, PRE, -9], [h2, PRE, -11], [shake, PRE, -10]]), 6500, -46, 45, 60);
  } },
  // And it stands: the cart against the timber, the empty box jumping, once back and still.
  ore_stop: { count: 1, make() {
    const bump = K.mix([[K.lp(click(WOOD(0), 210, 0.55, 60), 1500), 0, 0], [slam(0.56, 190), 1, -3], [softThud(1, 200, 0.75, 380), 0, -3], [K.lp(click(SHEET(4), 260, 0.55, 150), 2200), 6, -7]]);
    return end(K.mix([[bump, PRE, 0], [K.lp(bump, 1200), PRE + 210, -13], [K.shape(K.lp(K.hp(K.rate(K.cut(rec(DOLLY), 6100, 500), 0.7), 320), 3000), 5, 90, 420), PRE + 18, -8], [creak(1, 700, 500, 0.55), PRE + 90, -13]]), 6500, -46, 45, 160);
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
  // The iron spike in his left hand, up the ice: a thin point with nothing heavy behind it. A small bright tick, one clean crack of ice (where the axe
  // has a whole piece giving way), the heel of the hand behind it, and a few splinters. Half the axe's length, an octave over it, so the two hands are two tools.
  spike_ice: { count: 3, make(v) {
    const point = K.lp(click('rubberduck/metal_hit_0' + [5, 4, 5][v - 1] + '.ogg', 95, [1.8, 1.95, 2.05][v - 1], 1700), 7500), ice = K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(rec('snow/bsb_2205.ogg'), [694, 536, 1134][v - 1], 90), [1.0, 0.94, 1.06][v - 1]), 500), 8500), 0, 22, 70), 0);
    return end(K.mix([[K.shape(point, 0, 8, 60), PRE, -5], K.onPeak(ice, PRE + 4, 0), [K.lp(click(WOOD(v + 1), 45, 1.45, 300), 2000), PRE, -8], [chips(3120 + v, 6, 150, 1.1), PRE + 38, -7]]), 9000, -40, 260, 30);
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
