#!/usr/bin/env node
// Wave 1, the hits: where a bullet lands, and the man it lands in (Hank, SD, 2026-12-22; all "mine" until Robin has
// heard them).   node sfx\wave-1-hits\build.js [name ...]   writes work\sfx\wave-1-hits\<name>_<n>.wav (48 kHz mono)
//
// Robin, 2026-12-22: "I want the blood and shooting effects to be expressive, impactful and artistic."
// Virgil, AD, the same day, on his pictures: a hit is one sharp moment (the man is one flat shape for 0.08 s, the
// blood biggest in that same instant); a kill is a sharp moment, a fall of 0.6 s and a landing.
// So: a hit on a man is a slap with meat under it and his grunt, all inside a third of a second. The shot that drops
// him is the same family, heavier, with his cry. Robin's rules from the earlier games hold (docs\rules.md): the
// slap, in the 1 to 4 kHz octaves, is the loudest moment; weight never leads; the plain recording first.
// Every layer is a recording Robin's Survival game already uses (punches, slaps, wet splats, men's yells: all CC0;
// sfx\ref\README.md), or wood and soft impacts from Kenney and rubberduck. Only the dirt's spit is shaped noise.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-hits';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample

// a piece cut from a recording: from just before its own loudest moment, lenMs long, played at `rate`
function click(file, lenMs, rate, hpHz, fallMs) {
  const raw = K.load(REF + file);
  let x = K.cut(raw, Math.max(0, K.peakOf(raw).ms - 0.8 * (rate || 1)), lenMs * (rate || 1) + 4);
  if (rate && rate !== 1) x = K.rate(x, rate);
  if (hpHz) x = K.hp(x, hpHz);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.25, fallMs || lenMs * 1.6), 0);
}
// a recording from its own first sound, whole or lenMs long, played at `rate`
function take(file, lenMs, rate, fallMs) {
  let x = K.head(K.load(REF + file), lenMs ? lenMs * (rate || 1) : undefined, 1, 30);
  if (rate && rate !== 1) x = K.rate(x, rate);
  if (lenMs) x = K.shape(x, 0, lenMs * 0.5, fallMs || lenMs * 0.6);
  return K.norm(x, 0);
}
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 35), lpHz || 11000), -58, PRE, 12), -1), 0, 8); }
const jit = (seed, ms) => (K.rng(seed)() * 2 - 1) * ms;

// the hit itself, without the voice. o: slap, meat, low, splat (files), smackRate, meatDb, wetDb (the splat's level),
// lowDb (the weight). The slap and the smack (a real punch, nearly all of it between 1 and 4 kHz) lead.
function flesh(o) {
  const slap = click('flesh/' + o.slap + '.flac', 26, 1.0, 900);                       // the first milliseconds: skin
  const meat = take('flesh/' + o.meat + '.flac', 150, o.meatRate || 1.0, 110);         // the body of it: a real punch
  const low = K.lp(take('flesh/' + o.low + '.flac', 90, 0.85, 80), 420);               // the weight: under 400 Hz, never leading
  const splat = K.hp(K.shape(K.head(K.load(REF + 'flesh/' + o.splat + '.flac'), 190, 0.5, 14), 1, 30, 150), 500);   // wet
  const smack = click('flesh/punch_2463.flac', 70, o.smackRate || 1.0, 600, 60);
  return K.mix([[slap, PRE, 0], [smack, PRE + 0.2, -1], [meat, PRE + 0.6, o.meatDb], [low, PRE + 3, o.lowDb], [K.norm(splat, 0), PRE + 5, o.wetDb]]);
}

const SOUNDS = {
  // A bullet into the street (`shot` hitting mat `ground`): a soft spit, a dull thud under it, a few grains after.
  bullet_ground: { count: 3, make(v) {
    const seed = 500 + v * 3, r = K.rng(seed);
    const spit = K.shape(K.glide(K.hp(K.noise(110, 'white', seed), 900), 6500 + 800 * r(), 1800, 'lp', 0.8, 70), 0.6, 8, 85);
    const thud = K.hp(K.lp(take('kenney/impactSoft_heavy_00' + [0, 2, 4][v - 1] + '.ogg', 110, 0.9 + 0.1 * r(), 90), 900), 140);
    const grains = K.shape(K.wobble(K.hp(K.noise(260, 'pink', seed + 1), 1800), 0.95, 70, seed + 2), 30, 40, 190);
    return finish(K.mix([[K.norm(spit, 0), PRE, 0], [thud, PRE + 1, -12], [K.norm(grains, 0), PRE + 25, -13]]), 8000);
  } },
  // A bullet into wood (`shot` hitting mat `wood`): a hard crack, the board's knock, splinters.
  bullet_wood: { count: 3, make(v) {
    const seed = 520 + v * 3, r = K.rng(seed);
    const crack = click('rubberduck/wood_hit_0' + [7, 4, 7][v - 1] + '.ogg', 60, [1.15, 1.2, 1.32][v - 1], 700);
    const knock = click('kenney/impactWood_heavy_00' + [1, 3, 0][v - 1] + '.ogg', 120, 0.95 + 0.08 * r(), 220);
    const splint = K.shape(K.hp(K.head(K.load(REF + 'rubberduck/wood_cracking_0' + [1, 3, 2][v - 1] + '.ogg'), 200, 1, 20), 1500), 2, 40, 150);
    return finish(K.mix([[crack, PRE, 0], [knock, PRE + 0.3, -9], [K.norm(splint, 0), PRE + 14 + 6 * r(), -8]]), 10000);
  } },
  // A bullet into stone or rock (`shot` hitting mat `stone` or `rock`): a hard chip (a real stone on stone), a
  // smaller chip flying off, grit. No whine yet: a whine is a tone, and a made tone is what Robin calls cyber.
  bullet_stone: { count: 3, make(v) {
    const seed = 600 + v * 3, r = K.rng(seed);
    const chip = click('stone/stone_' + [1, 2, 5][v - 1] + '.flac', 60, 1.0 + 0.08 * r(), 400);
    const chip2 = click('stone/stone_' + [3, 5, 1][v - 1] + '.flac', 35, 1.35 + 0.1 * r(), 900);
    const body = K.hp(K.lp(take('kenney/impactMining_00' + [0, 2, 1][v - 1] + '.ogg', 70, 1.6, 50), 900), 160);
    const grit = K.shape(K.wobble(K.hp(K.noise(220, 'white', seed + 1), 2500), 0.95, 80, seed + 2), 20, 30, 170);
    return finish(K.mix([[chip, PRE, 0], [body, PRE + 0.5, -22], [chip2, PRE + 38 + 14 * r(), -9], [K.norm(grit, 0), PRE + 15, -16]]), 11000);
  } },
  // A bullet into cloth (`shot` hitting mat `cloth`: an awning, a coat, a sack): a dull slap of cloth, nothing hard.
  bullet_cloth: { count: 3, make(v) {
    const seed = 620 + v * 3, r = K.rng(seed);
    const flap = click('kenney/cloth' + [2, 4, 1][v - 1] + '.ogg', 130, 1.25 + 0.1 * r(), 250);
    const thump = K.lp(take('kenney/impactSoft_heavy_00' + [1, 3, 0][v - 1] + '.ogg', 90, 1.1, 70), 600);
    const puff = K.shape(K.bp(K.noise(90, 'white', seed), 1600, 0.7), 0.5, 5, 70);
    return finish(K.mix([[flap, PRE, 0], [K.norm(puff, 0), PRE, -5], [thump, PRE + 1, -14]]), 7000);
  } },
  // A bullet passing close to the player (`enemyShot` that misses): a real arrow's pass played fast. Air, no tone.
  // Its loudest moment (peak_ms in the manifest) is when it passes the ear.
  bullet_pass: { count: 3, make(v) {
    const x = K.rate(K.load(REF + 'pass/pass_' + [2, 3, 4][v - 1] + '.flac'), [2.6, 2.3, 2.8][v - 1]);
    return finish(K.fade(K.hp(x, 500), 3, 30), 12000);
  } },
  // A bullet into a man (`enemyHurt`): one sharp moment. A slap, meat, a little wet, and his grunt close behind.
  outlaw_hurt: { count: 3, make(v) {
    const hit = flesh({ slap: ['slap_01', 'slap_06', 'slap_02'][v - 1], meat: ['meat_1', 'meat_5', 'meat_1'][v - 1], meatRate: [1.0, 1.0, 1.12][v - 1], low: ['lowpunch_1', 'lowpunch_2', 'lowpunch_3'][v - 1],
      splat: ['splat_1', 'splat_6', 'splat_1'][v - 1], smackRate: [1.0, 1.08, 0.94][v - 1], meatDb: -12, wetDb: -10, lowDb: -20 });
    const grunt = take('yell/' + ['3grunt4', '3grunt1', '3grunt3'][v - 1] + '.flac', [230, 300, 300][v - 1], [1.0, 0.96, 1.04][v - 1], 140);
    return finish(K.mix([[hit, 0, 0], [K.lp(grunt, 6000), PRE + 38 + jit(540 + v, 6), -10]]), 10000);
  } },
  // The bullet that drops him (`enemyDied`): the same hit with the weight let in and more wet, and his cry. The body
  // lands later (`outlaw_fall`).
  outlaw_died: { count: 3, make(v) {
    const hit = flesh({ slap: ['slap_03', 'slap_05', 'slap_01'][v - 1], meat: ['meat_2', 'meat_3', 'meat_2'][v - 1], meatRate: [1.0, 1.0, 0.92][v - 1],
      low: ['lowpunch_2', 'lowpunch_1', 'lowpunch_3'][v - 1], splat: ['splat_6', 'splat_1', 'splat_3'][v - 1], smackRate: [0.9, 0.84, 0.95][v - 1], meatDb: -11, wetDb: -7, lowDb: -12 });
    const crack = click('flesh/punch_' + [2468, 2465, 2468][v - 1] + '.flac', 40, 1.0, 700);
    const cry = take('yell/' + ['3yell3', '1yell8', '2yell1'][v - 1] + '.flac', [420, 560, 430][v - 1], 1.0, 260);
    return finish(K.sat(K.mix([[hit, 0, 0], [crack, PRE, -5], [K.lp(cry, 6500), PRE + 55 + jit(560 + v, 8), -8]]), 1.2), 10000);
  } },
  // The body landing in the street (0.6 s after the kill in Virgil, AD's film): a real fall, the dust after it.
  outlaw_fall: { count: 3, make(v) {
    const seed = 580 + v, f = ['bsb/bsb_2455.flac', 'bsb/bsb_2453.flac', 'bsb/bsb_2452.flac'][v - 1];
    const raw = K.load(REF + f);
    const body = K.norm(K.shape(K.cut(raw, Math.max(0, K.peakOf(raw).ms - 30), 420), 4, 170, 240), 0);     // from just before its own thump
    const dust = K.shape(K.wobble(K.hp(K.noise(380, 'pink', seed), 1400), 0.8, 45, seed + 1), 40, 60, 260);
    return finish(K.mix([[body, PRE, 0], [K.norm(dust, 0), PRE + 30, -17]]), 7000);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 70)); }
}
