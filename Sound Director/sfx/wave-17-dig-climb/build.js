#!/usr/bin/env node
// Digging in snow, and climbing over a fence. Built offline (Hank, SD, 2026-12-28; all "mine" until Robin has heard it).
//     node sfx\wave-17-dig-climb\build.js [name ...]
//
// Robin, 2026-12-28, in Wade, GD's chat: "I also didnt figure out how to get rid of those piles of snow." and "i couldnt jump fences to reach lower areas". So the ice axe digs a drift
// away in four blows (dug; the fourth falls together with drift_go, wave-16-ways), and he heaves himself over whatever is chest high (over).
//
// Real recordings, all CC0: boots in snow (library\step_snow_b, Robin's pick in his Survival game; snow\snowB), a man out of breath (bsb\bsb_1103), a slap (flesh\), wood, cloth,
// leather and soft blows (kenney\). The powder is noise.
'use strict';
const fs = require('fs');
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-17-dig-climb', REF = 'sfx/ref/', PRE = 2;
fs.mkdirSync(OUT, { recursive: true });
const load = (f) => K.load(REF + f);
const part = (file, fromMs, lenMs, rate, inMs, outMs) => K.norm(K.fade(K.cut(K.rate(K.cut(load(file), fromMs, lenMs * rate + 10), rate), 0, lenMs), inMs, outMs), 0);
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = K.cut(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), 0, lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
const finish = (x, lpHz, tailDb, outMs, hpHz) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 60), lpHz || 10000), tailDb || -48, PRE, 10), -1), 0, outMs || 10);
const thud = (i, len, r, lp) => K.lp(hit('kenney/impactSoft_heavy_00' + (i % 5) + '.ogg', len, r, len * 0.85), lp);
const cloth = (i, len, r, a) => K.norm(K.shape(K.lp(K.hp(K.rate(K.head(load('kenney/cloth' + i + '.ogg'), len * r + 20, 2, 26), r), 200), 5200), a || len * 0.2, len * 0.3, len * 0.7), 0);
// a recording's quiet and loud parts brought nearer to each other, so one hard grain does not hold the whole crunch down (as in wave-11-snow)
const even = (x, amt) => { const e = new Float32Array(x.length), up = Math.exp(-1 / (0.0015 * K.SR)), dn = Math.exp(-1 / (0.02 * K.SR)); let v = 0, top = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); v = a > v ? a + (v - a) * up : a + (v - a) * dn; e[i] = v; if (v > top) top = v; } return K.norm(x.map((a, i) => a * Math.pow(Math.max(e[i] / top, 0.02), -amt)), 0); };
const SNOW = [['library/step_snow_b_1.wav', 165], ['library/step_snow_b_2.wav', 0], ['library/step_snow_b_3.wav', 0], ['library/step_snow_b_4.wav', 0], ['snow/snowB_1.wav', 95], ['snow/snowB_4.wav', 78]];
const snow = (i, len, r, a) => { const [f, from] = SNOW[i % 6]; return K.norm(K.shape(even(K.hp(K.cut(K.rate(K.cut(load(f), from, len * r + 20), r), 0, len), 90), 0.6), a || 2, len * 0.28, len * 0.8), 0); };

// ---- the axe into a drift ------------------------------------------------------------------------------------------------------
// Snow that has lain and set, as high as a door. The blow goes in to the shaft: the crust gives (the front), and the deep snow stops it, soft and heavy. At about 0.13 s he
// wrenches it loose and a piece comes away; three or four lumps fall at his feet, and powder. No steel rings: it is inside the snow. The next blow comes 0.62 s after.
function dug(v) {
  const i = v - 1, r = K.rng(1700 + v), L = [], WRENCH = [128, 142, 118, 150][i];
  L.push([K.norm(K.hp(K.hp(snow(i, 250, [0.9, 0.84, 0.94, 0.8][i]), 260), 200), 0), 0, 0], [K.norm(K.hp(snow(i + 2, 110, 1.2), 900), 0), 0, -4], [K.hp(thud(i, 210, [0.8, 0.74, 0.84, 0.7][i], 520), 75), 1, -4], [K.hp(thud(i + 2, 120, 1.15, 1500), 220), 3, -6]);
  L.push([K.lp(hit('kenney/impactWood_medium_00' + (i + 1) % 5 + '.ogg', 60, 0.9, 40), 900), 1, -11]);                                   // the shaft in his hands
  L.push([K.norm(K.hp(snow(i + 3, 230, [0.72, 0.78, 0.7, 0.76][i], 14), 240), 0), WRENCH, -6.5], [K.hp(thud(i + 1, 130, 0.95, 800), 110), WRENCH + 18, -13]);                  // the piece comes away
  const n = [4, 3, 4, 3][i]; for (let k = 0; k < n; k++) { const t = WRENCH + 62 + (225 * k) / n + 30 * r(), g = -8 - 2.2 * k - 2 * r(); L.push([K.hp(thud(k + v, 70, 1.15 + 0.5 * r(), 1500), 150), t, g], [K.norm(K.hp(snow(k + i, 120, 0.95 + 0.35 * r(), 3), 300), 0), t, g + 3]); }
  L.push([K.shape(K.norm(K.wobble(K.lp(K.hp(K.noise(420, 'pink', 1710 + v), 1200), 5200), 0.6, 26, 1720 + v), 0), 20, 90, 170), 30, -17]);
  return finish(K.fade(K.cut(K.mix(L, 540), 0, 520), 0, 90), 6500, -44, 40, 55);
}

// ---- over the fence --------------------------------------------------------------------------------------------------------------
// He has jumped at it (jump, 0.2 s before). Both hands on the rail, palms and a little wood, not a knock on a door; his clothes and belt drag over it as he goes up, with the breath
// that costs; a boot brushes it; he is over after 0.1 s and down after 0.4 to 0.5 (land). So the most of it is done by 0.4 s. The same for a wall or a crate: no creak, no splinter.
function over(v) {
  const i = v - 1, palm = (n, r) => K.lp(hit('flesh/slap_0' + n + '.flac', 70, r, 45), 2400), rail = (n, r) => K.lp(K.hp(hit('kenney/impactWood_medium_00' + n + '.ogg', 110, r, 75), 130), 1700);
  const breath = K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(load('bsb/bsb_1103.ogg'), [9880, 21130, 19800][i], 300), [1.06, 1, 1.1][i]), 380), 4200), 22, 70, 105), 0);
  const SECOND = [38, 52, 30][i], BOOT = [262, 238, 282][i];
  return finish(K.fade(K.cut(K.mix([
    [palm([2, 6, 2][i], [0.62, 0.66, 0.56][i]), 0, -3], [rail([1, 3, 0][i], [0.72, 0.66, 0.78][i]), 1, -1], [thud(i, 90, 1.1, 700), 0, -7],
    [palm([6, 2, 6][i], [0.58, 0.6, 0.62][i]), SECOND, -7], [rail([2, 4, 1][i], [0.8, 0.74, 0.7][i]), SECOND + 1, -6],
    [cloth([1, 2, 4][i], 300, [0.8, 0.86, 0.78][i], 60), 45, -2], [K.lp(part('kenney/' + ['handleSmallLeather', 'handleSmallLeather2', 'clothBelt'][i] + '.ogg', [20, 10, 60][i], 270, 0.86, 50, 160), 3600), 70, -6],
    [breath, 70, -7],
    [K.lp(hit('kenney/footstep_wood_00' + [1, 3, 2][i] + '.ogg', 90, 0.85, 60), 1500), BOOT, -13], [cloth([4, 1, 2][i], 210, [1.05, 0.98, 1.1][i], 25), BOOT + 30, -12]], 640), 0, 600), 0, 130), 6500, -42, 40, 90);
}

const SOUNDS = { dug: { count: 4, make: dug }, over: { count: 3, make: over } };
module.exports = { SOUNDS };
if (require.main === module) { const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
    for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
      console.log((name + '_' + v).padEnd(8) + (x.length / 48000).toFixed(3).padStart(6) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0).padStart(4) + ' ms  loud ' + K.loud(x).toFixed(1) + ' rms ' + K.toDb(K.rms(x)).toFixed(1) + '  ' + K.envLine(x, 10).slice(0, 64)); } } }
