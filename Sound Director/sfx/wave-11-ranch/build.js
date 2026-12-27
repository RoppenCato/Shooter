#!/usr/bin/env node
// The ranch between the levels, at golden hour: nobody shoots there (Hank, SD, 2026-12-27; all "mine" until Robin has
// heard it). Robin, the same day, in Wade, GD's chat: "I think in between levels we could have that you are on your ranch (and
// your house). Then you go to a board outside to pick a level or something."
//     node sfx\wave-11-ranch\build.js [name ...]      writes work\sfx\wave-11-ranch\<name>_<n>.wav (ranch_air_L, _R)
//
// The air is one bed; what lives in it is placed by the game: these hens, and what the game has already: `mill_creak`,
// `horse_snort`, `horse_stamp`. Real recordings only (BigSoundBank, CC0; sfx\ref\README.md).
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-11-ranch', REF = 'sfx/ref/', PRE = 2;
const load = (f) => K.load(REF + f);
function hit(file, lenMs, rate, fallMs) { const x = K.cut(K.rate(K.head(load(file), lenMs * rate + 30, 2, 30), rate), 0, lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
const finish = (x, lpHz, tailDb, hpHz, outMs) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 60), lpHz || 9000), tailDb || -46, PRE, 10), -1), 0, outMs || 20);

// Wind in tall dry grass, 40 s, seamless (the last 4 s folded under the first 4). Its two sides are two stretches of one
// recording, half a minute apart, with a little of each in the other, so it is wide and not two places. A field cricket
// in it, to the right, far under the grass, and it stops for a while twice. No bird: the evening is going out.
const LEN = 40000, FOLD = 4000;
function fold(x) { const N = K.n(LEN), f = K.n(FOLD), y = new Float32Array(N); for (let i = 0; i < N; i++) y[i] = i < f ? x[i] * Math.sin(Math.PI / 2 * i / f) + x[N + i] * Math.cos(Math.PI / 2 * i / f) : x[i]; return y; }
function air() {
  const g = load('ranch/bsb_0908.ogg'), a = K.norm(K.hp(K.hp(K.cut(g, 300, LEN + FOLD), 110), 110), 0), b = K.norm(K.hp(K.hp(K.cut(g, 40500, LEN + FOLD), 110), 110), 0);
  const c = load('ranch/bsb_1020.ogg'), song = K.lp(K.hp(K.norm(c, 0), 2500), 6200), cr = new Float32Array(K.n(LEN + FOLD));
  for (const [at, from, len] of [[4500, 1500, 9500], [19000, 14000, 8000], [31500, 23000, 5500]]) { const p = K.fade(K.cut(song, from, len), 900, 1500), o = K.n(at); for (let i = 0; i < p.length; i++) cr[o + i] += p[i]; }
  const side = (own, other, crDb) => fold(K.mix([[own, 0, 0], [other, 0, -9], [cr, 0, crDb]], LEN + FOLD));
  const L = side(a, b, -40), R = side(b, a, -33), g2 = -6 - K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak));
  return [K.gain(L, g2), K.gain(R, g2)];
}
// hens at peace: tuk, tuk, tuk, as they walk; the cry inside a file (where there is one) taken down to a mutter
const hens = (file, from, len, hush) => { const x = K.cut(load(file), from, len); if (hush) { const [a, b, db] = hush; for (let i = K.n(a); i < Math.min(x.length, K.n(b)); i++) { const t = i / 48, k = Math.min(1, (t - a) / 30, (b - t) / 30); x[i] *= K.lin(db * Math.max(0, k)); } } return K.norm(K.fade(x, 8, 60), 0); };

// ----- the barn and the hay (the same evening; Wade, GD asked: he jumps 3 m from a loft into a heap, and walks in it)
// a stretch of a recording: from (ms), as long as it is heard (ms), its speed, in and out (ms)
const part = (file, from, len, r, a, b) => K.norm(K.fade(K.cut(K.rate(K.cut(load(file), from, len * r + 10), r), 0, len), a, b), 0);
// one stem that snaps close to the microphone must not lead: the loud moments come nearer the quiet ones
const even = (x, amt) => { const e = new Float32Array(x.length), up = Math.exp(-1 / 72), dn = Math.exp(-1 / 960); let v = 0, top = 0; for (let i = 0; i < x.length; i++) { const q = Math.abs(x[i]); v = q > v ? q + (v - q) * up : q + (v - q) * dn; e[i] = v; if (v > top) top = v; } return K.norm(x.map((q, i) => q * Math.pow(Math.max(e[i] / top, 0.02), -amt)), 0); };
const GRASS = 'barn/bsb_1843.ogg', LONG = 'barn/bsb_0855.ogg', DRY = 'leaves/bsb_2889.flac';

const CAT = [1900, 6525];           // the purr: from a breath's turn to a breath's turn (ms), so that it goes round

const SOUNDS = {
  // Into the heap from the loft, 3 m: no thump. A deep rustle that opens and takes him (dry stems by the armful, at half their speed), only the
  // softest weight under it, coming in late, and then the hay settling round him.
  land_hay: { count: 3, make(v) {
    const arms = K.shape(even(K.lp(part(DRY, [230, 1370, 9540][v - 1], 560, [0.5, 0.54, 0.47][v - 1], 14, 260), 4200), 0.35), 20, 90, 640), deep = K.shape(K.lp(K.hp(part(DRY, [3760, 6050, 8480][v - 1], 480, 0.3, 18, 240), 160), 1100), 28, 100, 520);
    const stems = K.shape(even(K.lp(part(LONG, [19020, 1290, 9240][v - 1], 480, 0.8, 10, 200), 7000), 0.4), 14, 110, 520), body = K.shape(K.lp(K.head(load('kenney/impactSoft_heavy_00' + [0, 2, 4][v - 1] + '.ogg'), 240, 0.5), 260), 22, 40, 170);
    const settle = K.lp(part(GRASS, [8380, 15260, 16650][v - 1], 230, 0.85, 40, 130), 6500);
    return finish(K.mix([[K.norm(arms, 0), PRE, 0], [K.norm(deep, 0), PRE, -3], [K.norm(stems, 0), PRE + 6, -5], [K.norm(body, 0), PRE + 14, -7], [settle, PRE + [270, 300, 250][v - 1], -11]]), 7500, -36, 70, 90);
  } },
  // A boot in loose hay: short, dry, and nothing hard in it.
  step_hay: { count: 4, make(v) {
    const from = [4400, 5110, 15225, 16645][v - 1], stems = K.shape(even(K.lp(part(GRASS, from, 240, [0.82, 0.78, 0.8, 0.76][v - 1], 6, 110), 7000), 0.45), 8, 60, 260), dry = K.shape(K.lp(part(DRY, [400, 1500, 3800, 9700][v - 1], 220, 0.62, 10, 120), 4500), 14, 45, 230);
    return finish(K.mix([[K.norm(stems, 0), PRE, 0], [K.norm(dry, 0), PRE + 4, -4], [K.shape(K.lp(K.head(load('kenney/impactSoft_heavy_00' + v + '.ogg'), 110, 0.5), 320), 10, 15, 80), PRE + 8, -9]]), 7000, -38, 110, 50);
  } },
  ranch_hens: { count: 4, make: (v) => finish(hens(...[['ranch/bsb_0976.ogg', 100, 900], ['ranch/bsb_0976.ogg', 1220, 900], ['ranch/bsb_0976.ogg', 6310, 1200], ['ranch/bsb_0976.ogg', 1980, 940, [540, 930, -15]]][v - 1]), 7500, -40, 250, 60) },
  // The barn, small and rare: something in it lives. The owl on the middle beam, a real barn owl's hiss, taken down to a sleepy breath: slower, softer,
  // short, and heard under the roof (its tail).
  barn_owl: { count: 3, make(v) {
    const x = K.shape(K.lp(K.hp(part('barn/bsb_1400.ogg', [250, 4850, 14250][v - 1], [900, 760, 1050][v - 1], [0.8, 0.84, 0.77][v - 1], 220, 380), 350), 3000), 180, 260, 900), roof = K.lp(K.convolve(x, K.shape(K.noise(420, 'white', 4100 + v), 4, 0, 420)), 2400);
    return finish(K.mix([[K.norm(x, 0), PRE, 0], [K.norm(roof, 0), PRE + 12, -13]]), 3600, -40, 260, 120);
  } },
  // A beam gives a little, high up in the dark: a barn's own old hinge at a third of its speed, and a hull that creaks (Robin's pick in the Survival game).
  barn_creak: { count: 3, make(v) {
    const hinge = K.lp(K.hp(part('barn/bsb_0539.ogg', [440, 3130, 13400][v - 1], [760, 620, 700][v - 1], [0.36, 0.42, 0.33][v - 1], 40, 300), 180), 2600), hull = K.lp(part('library/creak_b_' + (1 + v) + '.wav', 0, [700, 800, 640][v - 1], [0.7, 0.62, 0.78][v - 1], 30, 300), 1800);
    const both = K.mix([[K.norm(hull, 0), 0, 0], [hinge, [90, 40, 130][v - 1], -5]]), roof = K.lp(K.convolve(both, K.shape(K.noise(380, 'white', 4110 + v), 4, 0, 380)), 1600);
    return finish(K.mix([[both, PRE, 0], [K.norm(roof, 0), PRE + 14, -14]]), 3200, -38, 110, 140);
  } },
  // The cat asleep in the hay up there: heard only by a man who stands over it. In and out, once and round again.
  barn_cat: { count: 1, make() {
    const x = K.lp(K.hishelf(K.hp(load('barn/bsb_0436.ogg'), 90), 350, 7), 3200), N = K.n(CAT[1]), f = K.n(120), a = K.n(CAT[0]), y = new Float32Array(N); for (let i = 0; i < N; i++) y[i] = i < f ? x[a + i] * Math.sin(Math.PI / 2 * i / f) + x[a + N + i] * Math.cos(Math.PI / 2 * i / f) : x[a + i]; return K.norm(even(y, 0.3), -3);
  } },
  // The board outside: his knuckle on the wood when he picks a level, and the paper on it.
  board_pick: { count: 2, make(v) {
    const knock = hit('rubberduck/wood_hit_0' + [3, 1][v - 1] + '.ogg', 140, 1.05, 110), body = K.lp(hit('kenney/impactPlank_medium_00' + [1, 3][v - 1] + '.ogg', 170, 0.95, 130), 1400), paper = K.norm(K.shape(K.lp(K.hp(K.head(load('kenney/bookFlip' + v + '.ogg'), 230, 2, 26), 700), 6000), 20, 60, 190), 0);
    return finish(K.mix([[knock, PRE, 0], [body, PRE, -5], [paper, PRE + 70, -14]]), 7000, -44, 90, 40);
  } },
};
const want = process.argv.slice(2);
if (!want.length || want.includes('ranch_air')) { const [L, R] = air(); K.save(`${OUT}/ranch_air_L.wav`, L); K.save(`${OUT}/ranch_air_R.wav`, R);
  const m = new Float32Array(L.length); for (let i = 0; i < m.length; i++) m[i] = (L[i] + R[i]) / 2; let line = ''; const st = K.n(2000); for (let i = 0; i + st <= m.length; i += st) line += ' ' + K.toDb(K.rms(m.subarray(i, i + st))).toFixed(0);
  console.log(`ranch_air  loud ${K.loud(m).toFixed(1)} dB; rms every 2 s:${line}; seam L ${L[L.length - 1].toFixed(4)} ${L[0].toFixed(4)}, R ${R[R.length - 1].toFixed(4)} ${R[0].toFixed(4)}`); }
for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x); console.log((name + '_' + v).padEnd(14) + (x.length / 48000).toFixed(2) + ' s  loud ' + K.loud(x).toFixed(1) + '  ' + K.envLine(x, x.length / 48 / 60)); } }
