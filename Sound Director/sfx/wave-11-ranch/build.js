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

const SOUNDS = {
  ranch_hens: { count: 4, make: (v) => finish(hens(...[['ranch/bsb_0976.ogg', 100, 900], ['ranch/bsb_0976.ogg', 1220, 900], ['ranch/bsb_0976.ogg', 6310, 1200], ['ranch/bsb_0976.ogg', 1980, 940, [540, 930, -15]]][v - 1]), 7500, -40, 250, 60) },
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
