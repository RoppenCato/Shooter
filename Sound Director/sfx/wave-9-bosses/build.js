#!/usr/bin/env node
// The bosses, each with a fight of his own (Hank, SD, 2026-12-27; all "mine" until Robin has heard it).
// Robin, the same day, in Wade, GD's chat: "Make the bosses have something special to them that makes them feel different.
// Like the one in the circus can be a clown qnd mid fight he runs into "crazy house" and you fight him there."
// Asked by Wade, GD: `boss_` before every key, 160 KB in all, each man's sounds fetched with his own level.
//     node sfx\wave-9-bosses\build.js [name ...]        writes work\sfx\wave-9-bosses\<name>_<n>.wav
//
//   Quill, the clown (the circus)      boss_laugh (4)
//   Hollis (the train)                 boss_steam
//   Rook, the colonel (the hotel)      boss_whistle (a bugle), boss_sabre, boss_cut (2)
//   Shrike (the lake)                  boss_cask (2), boss_slam
//   Varn (the gulch)                   boss_snuff
//   dynamite, whoever throws it        boss_fuse (a loop), boss_blast (2)
//
// All placed in the world by the game, so all dry. Recordings: sfx\ref\boss (BigSoundBank, CC0; a sabre from the
// Survival game's shelf, CC0), and what the studio had. sfx\ref\README.md says which is in which.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-9-bosses', REF = 'sfx/ref/', PRE = 2;
const load = (f) => K.load(REF + f), pick = (list, v) => list[(v - 1) % list.length];

// a strike from a recording: from 2 ms before its onset, lenMs of the result at `rate`, dying over fallMs
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs);
  return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
// a stretch of a recording as it is: fromMs for lenMs (of the result) at `rate`, fading in and out
function part(file, fromMs, lenMs, rate, inMs, outMs) { return K.norm(K.fade(K.cut(K.rate(K.cut(load(file), fromMs, lenMs * rate + 10), rate), 0, lenMs), inMs, outMs), 0); }
// The quiet parts brought up to the loud ones: over thrDb (under the peak) the level rises only 1 in `ratio`.
function level(x, thrDb, ratio, atMs, relMs) { const y = new Float32Array(x.length), a = Math.exp(-1 / (K.SR * atMs / 1000)), r = Math.exp(-1 / (K.SR * relMs / 1000)), p = K.peakOf(x).peak, thr = p * K.lin(thrDb); let e = 0;
  for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); e = v > e ? a * e + (1 - a) * v : r * e + (1 - r) * v; y[i] = x[i] * (e > thr ? Math.pow(e / thr, 1 / ratio - 1) : 1); } return K.norm(y, 0); }
// a gain drawn as points: [[ms, dB], ...]
function draw(x, pts) { const y = new Float32Array(x.length); let k = 0; for (let i = 0; i < x.length; i++) { const t = i * 1000 / K.SR; while (k < pts.length - 2 && t >= pts[k + 1][0]) k++; const [a, p] = pts[k], [b, q] = pts[k + 1]; y[i] = x[i] * K.lin(t <= a ? p : t >= b ? q : p + (q - p) * (t - a) / (b - a)); } return y; }
const finish = (x, lpHz, tailDb, hpHz, outMs) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 40), lpHz || 10000), tailDb || -48, PRE, 10), -1), 0, outMs || 10);

const SOUNDS = {
  // Quill, as he runs to the next room. A man's real laugh, plain (one man, four takes): a wind-up, a high "HAAA",
  // then ha, ha, ha, falling, and a long one as he goes. The player finds him by it, so:
  //   - it is a row of sharp starts, seven or eight of them, which is what an ear places best;
  //   - its last ha's, far under the first on the recording, are brought up (level), or two rooms off only the first would
  //     be left;
  //   - it sits between 700 Hz and 4 kHz, which a wall and a small speaker both let through; nothing low.
  // A twelfth quicker than the recording: thinner, sillier, not an ogre.
  boss_laugh: { count: 4, make(v) {
    const [id, from, len] = [['2096', 110, 2150], ['2094', 90, 2300], ['2097', 100, 2150], ['2095', 280, 2250]][v - 1];
    let x = K.hp(part('boss/bsb_' + id + '.ogg', from, len, 1.08, 12, 420), 260);
    x = level(x, -20, 2.6, 4, 90);
    return finish(K.peak(K.peak(x, 2200, 3, 1), 450, -2, 1), 9000, -40, 200, 60);
  } },

  // Dynamite burning: a real fuse, its spitting and its hiss. The file is 2.2 s, as long as it burns, and loops.
  boss_fuse: { count: 1, loop: true, make() {
    const n = 2200, x = 260, src = K.cut(load('boss/bsb_1307.ogg'), 1500, n + x), y = new Float32Array(K.n(n)), m = K.n(x);
    for (let i = 0; i < y.length; i++) y[i] = src[i + m] || 0;                       // the end runs into the start: a crossfade over the last 260 ms
    for (let i = 0; i < m; i++) { const k = i / m, o = y.length - m + i; y[o] = src[o + m] * Math.cos(k * Math.PI / 2) + src[i] * Math.sin(k * Math.PI / 2); }
    // a fuse on the recording is nearly all over 4 kHz; the powder's own rush under it, so it is not only a hiss
    return K.lp(K.peak(K.loshelf(K.hp(y, 300), 2200, 7), 1500, 3, 0.8), 9000);
  } },

  // Dynamite, near. The biggest thing in the game, and heard eight times: so it is big by being LOW and LONG, not by
  // being sharp. The crack on its front is duller than a gun's; the weight is a real cannon and a real firecracker's
  // blow slowed; then the roll, and what it threw up comes down.
  boss_blast: { count: 2, make(v) {
    const s = 900 + v, r = K.rng(s);
    const front = K.shape(K.lp(K.head(load('bsb/bsb_29' + pick(['49', '51'], v) + '.flac'), 24, 0.2), 5200), 0, 3, 30);
    let body = K.mix([[K.noise(620, 'white', s + 1), 0, -3], [K.noise(620, 'pink', s + 2), 0, 4]]);
    body = K.glide(body, 5200, 420, 'lp', 0.8, 520); body = K.peak(K.peak(body, [165, 145][v - 1], 4, 1.2), 620, 5, 0.9);
    body = K.sat(K.norm(K.shape(body, 0.6, 60, 620), 0), 2.4);
    const cannon = K.norm(K.shape(K.lp(K.rate(K.cut(load('guns/nri-cannon.mp3'), 157, 1000), [0.8, 0.72][v - 1]), 2400), 0.5, 90, 1100), 0);
    const blow = K.norm(K.shape(K.rate(K.head(load('boss/bsb_1137.ogg'), 400, 0.5), [0.6, 0.52][v - 1]), 0, 60, 420), 0);
    const push = K.shape(K.sweep(420, 105, 34), 2, 40, 420);
    const dry = K.sat(K.norm(K.loshelf(K.mix([K.onPeak(front, PRE + 2, -3), [body, PRE, 0], [cannon, PRE, -7], [blow, PRE, -6], [push, PRE + 2, -13]]), 110, -4), 0), [9, 5][v - 1]);
    const th = K.norm(K.shape(K.lp(K.hp(K.cut(load('bsb/bsb_3180.flac'), 2300 + 1500 * v, 1500), 60), 700), 90, 160, 1500), 0);
    const down = [[230, 'rubberduck/wood_falling_01.ogg', 0.7, -12], [390, 'stone/stone_1.flac', 0.8, -14], [520, 'rubberduck/wood_falling_05.ogg', 0.8, -13], [610, 'stone/stone_3.flac', 0.9, -16], [760, 'rubberduck/wood_falling_03.ogg', 0.9, -15], [930, 'stone/stone_5.flac', 1, -19]]
      .map(([t, f, q, d]) => [K.lp(hit(f, 260, q, 220), 4500), PRE + t + 70 * r(), d]);
    const dust = K.norm(K.shape(K.lp(K.hp(K.noise(1100, 'pink', s + 5), 700), 3800), 220, 120, 900), 0);
    return finish(K.mix([[dry, 0, 0], [th, 60, -8], [dust, 160, -19], ...down], 1750), 9000, -44, 28, 160);
  } },

  // Hollis opens the valve in the cab: a burst that fills the car, then five seconds of hiss that thins: it loses its
  // weight first, then its width, and dies. Real steam let off a locomotive for the burst, a real pressure cooker for
  // the hiss, slowed.
  boss_steam: { count: 1, make() {
    const ms = 5400, burst = K.norm(K.shape(K.lp(part('train/bsb_3011.ogg', 1010, 1250, 0.8, 4, 200), 7000), 6, 420, 1500), 0);
    const kick = K.norm(K.shape(K.lp(K.hp(K.noise(420, 'brown', 77), 70), 380), 5, 60, 330), 0);
    const src = load('lake/bsb_0805.flac'), one = K.rate(K.cut(src, 700, 3900), 0.5), hiss = K.cut(one, 0, ms);
    const wide = K.glide(hiss, 700, 2600, 'hp', 0.7, ms * 0.85), low = K.glide(K.hp(K.norm(K.noise(ms, 'pink', 78), 0), 300), 3800, 700, 'lp', 0.7, ms * 0.5);
    const e = [[0, -60], [14, 0], [600, -1], [1300, -7], [2600, -13], [4200, -21], [4900, -31], [5400, -52]];
    return finish(K.mix([[burst, PRE, 0], [kick, PRE, -8], [draw(K.norm(wide, 0), e), PRE, 0], [draw(low, [[0, -60], [14, 0], [900, -4], [2400, -18], [3600, -40], [5400, -70]]), PRE, -11]], ms), 9500, -46, 60, 250);
  } },

  // Colonel Rook calls his guards: an army bugle (a real one), two short and one long, twice. Single notes cut from a
  // recording and set in an order of my own: it is no known call.
  boss_whistle: { count: 1, make() {
    const d = (at) => part('boss/bsb_3263.ogg', at, 128, 1, 3, 34), f = (at, len) => part('boss/bsb_3263.ogg', at, len, 1, 3, 90);
    const L = [[d(5928), 0, -1.5], [d(7232), 128, -2.5], [f(9864, 300), 256, 0], [d(7974), 610, -1], [d(3716), 738, -2], [f(6884, 370), 866, 0]].map(([x, t, g]) => [x, PRE + t, g]);
    const dry = K.mix(L), hall = K.echo(dry, { seed: 5, returns: [[31, -15, 2600], [57, -18, 2000]], tail: { startMs: 40, fallMs: 520, db: -19, fromHz: 2600, toHz: 900, riseMs: 30 } });
    return finish(K.mix([[dry, 0, 0], [hall, 0, 0]]), 8000, -40, 250, 120);
  } },

  // His sabre out of its sheath: the warning. A real one drawn, a fifth slower so it is long steel, and at the end the
  // blade is free and rings.
  boss_sabre: { count: 1, make() {
    const scrape = draw(part('boss/sabre_draw_1.flac', 20, 500, 0.82, 6, 40), [[0, -9], [420, 0], [500, 0]]);
    const ring = K.norm(K.shape(K.hp(part('boss/bsb_0129.ogg', 285, 640, 0.86, 3, 160), 900), 0, 60, 900), 0);
    const tip = hit('boss/sabre_draw_3.flac', 200, 0.9, 170), sheath = K.lp(hit('kenney/handleSmallLeather.ogg', 90, 0.8, 70), 2200);
    return finish(K.mix([[sheath, PRE, -10], [scrape, PRE + 20, -5], [tip, PRE + 440, -6], [ring, PRE + 470, 0]]), 7500, -42, 180, 80);
  } },

  // The sabre swung: long steel through the air, wider and lower than the knife, and a thin edge of ring in it.
  // The rules call it as the blow lands, so there is next to no run-up: the loudest moment is within 60 ms.
  boss_cut: { count: 2, make(v) {
    const air = part('boss/bsb_0128.ogg', 96, 320, [1.05, 0.92][v - 1], 16, 110), edge = K.hp(part('library/swish_seax_' + [1, 3][v - 1] + '.wav', 0, 330, 0.8, 6, 90), 700);
    const steel = K.hp(part('boss/bsb_0127.ogg', 110, 280, [1.1, 1.0][v - 1], 30, 200), 2200);
    const at = K.peakOf(air).ms; return finish(K.mix([[air, PRE, 0], [K.cut(edge, Math.max(0, K.peakOf(edge).ms - at)), PRE, -4], [steel, PRE + Math.max(0, at - 30), -13]]), 9000, -38, 120, 40);
  } },

  // A full barrel thrown by Shrike bursts on a floor. The barrel the game has (smash_barrel) breaks empty: this one
  // comes down heavy first, and forty gallons of beer go out over the boards.
  boss_cask: { count: 2, make(v) {
    const drop = K.lp(hit('kenney/impactWood_heavy_00' + pick([3, 0], v) + '.ogg', 260, [0.55, 0.5][v - 1], 220), 1600);
    const knock = hit('rubberduck/wood_hit_05.ogg', 200, [0.6, 0.52][v - 1], 200);
    const low = K.shape(K.sweep(190, 95, 44), 1, 20, 170);
    const burst = K.cut(K.rate(K.head(load('woodcrack/crack' + pick(['07', '10'], v) + '.flac'), 700, 1, 30), 0.82), 0, 620);
    const slosh = K.cut(K.rate(K.head(load('library/splash_a_' + pick([1, 3], v) + '.wav'), 900, 2), 0.62), 0, 900), spill = K.cut(K.rate(K.head(load('library/fish_splash_a_' + pick([1, 3], v) + '.wav'), 900, 2), 0.7), 0, 800);
    const run = K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(load('library/rain_water_a_1.wav'), 900 + 900 * v, 900), 0.8), 400), 5000), 120, 160, 800), 0);
    const hoop = K.hp(hit('rubberduck/metal_falling_0' + v + '.ogg', 340, 0.75, 300), 450);
    return finish(K.mix([[drop, PRE, -4], [knock, PRE, -1], [low, PRE, -10], [K.norm(burst, 0), PRE + 1, 0], [K.norm(slosh, 0), PRE + 30, -4], [K.norm(spill, 0), PRE + 60, -5], [run, PRE + 240, -9],
      [hit('rubberduck/wood_falling_0' + pick([3, 1], v) + '.ogg', 260, 0.72, 220), PRE + 330 + 30 * v, -11], [hoop, PRE + 420 + 40 * v, -16]], 1250), 8500, -42, 45, 120);
  } },

  // Shrike's mallet on boards: a big head of wood (a real one, a judge's, at under half its speed), the floor giving
  // under it, and what stands on it jumping.
  boss_slam: { count: 1, make() {
    const head = hit('boss/bsb_1588.ogg', 420, 0.42, 700), knock = hit('rubberduck/wood_hit_05.ogg', 340, 0.55, 500), plank = hit('kenney/impactPlank_medium_002.ogg', 330, 0.62, 420);
    const front = K.hp(hit('boss/bsb_1588.ogg', 60, 0.8, 40), 900);
    const rattle = K.lp(K.hp(hit('rubberduck/wood_falling_06.ogg', 300, 0.7, 260), 200), 3200);
    const boards = K.lp(K.norm(K.shape(K.rate(K.head(load('rubberduck/wood_hit_02.ogg'), 420, 1), 0.4), 4, 90, 600), 0), 2600);
    // the floor of boards ringing on: the step on a wooden bridge's plank, larger; without it a mallet is only a knock
    const deck = K.norm(K.shape(K.lp(K.hp(K.rate(K.head(load('woodcrack/crack09.flac'), 700, 1), 0.6), 90), 1500), 2, 60, 520), 0);
    const blow = K.sat(K.norm(K.hp(K.mix([[front, PRE, -5], [head, PRE, 0], [knock, PRE, -2], [plank, PRE, -3]]), 65), 0), 3);
    return finish(K.mix([[blow, 0, 0], [deck, PRE + 6, -8], [boards, PRE + 8, -12], [rattle, PRE + 95, -14], [K.rate(rattle, 0.85), PRE + 230, -19]], 680), 8500, -42, 40, 60);
  } },

  // Varn blows out his lamps, all at once: a real man blowing hard (a candle), then the flames go, one on top of the
  // other, a soft low "whup" each, and the air falls in. After it there must be nothing: it ends short.
  boss_snuff: { count: 1, make() {
    const blow = K.lp(K.rate(K.head(load('boss/bsb_1602.ogg'), 430, 6, 24), 0.82), 5200), L = [[K.norm(K.fade(blow, 10, 120), 0), PRE, -2]];
    [[235, 190, 0], [262, 160, -2], [300, 215, -1], [331, 145, -4], [372, 175, -5]].forEach(([t, hz, d], k) => {
      const w = K.norm(K.shape(K.lp(K.lp(K.hp(K.noise(230, 'pink', 40 + k), hz * 0.6), hz * 4), hz * 5), 9, 12, 150), 0), top = K.shape(K.bp(K.noise(90, 'white', 50 + k), 1700 + 300 * k, 0.9), 4, 6, 60);
      L.push([w, PRE + t, d], [K.norm(top, 0), PRE + t, d - 13]); });
    L.push([K.norm(K.shape(K.lp(K.hp(K.noise(420, 'brown', 61), 55), 170), 60, 40, 260), 0), PRE + 225, -5]);
    return finish(K.mix(L, 760), 7000, -40, 55, 90);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.loop ? K.norm(s.make(v), -1) : s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log((name + '_' + v).padEnd(16) + (x.length / 48000).toFixed(2) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0) + ' ms  loud ' + K.loud(x).toFixed(1) + '  ' + K.envLine(x, x.length / 48000 * 1000 / 60)); }
}
