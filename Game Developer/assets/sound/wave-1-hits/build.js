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
// a soft rustle: the start of a cloth or leather recording, lenMs long, low-passed
const soft = (file, lenMs, lpHz) => K.norm(K.shape(K.lp(K.head(K.load(REF + file), lenMs, 1, 30), lpHz), 6, lenMs * 0.4, lenMs * 0.7), 0);
// a spur's ching: 60 ms from the brightest moment of a recording of keys, played faster, only what is above 3 kHz
const spur = (v, seed) => { const f = ['04', '06', '05', '01', '04', '06'][(v - 1) % 6], raw = K.load(REF + 'rubberduck/keys_' + f + '.ogg'), rt = 1.25 + 0.3 * K.rng(seed)();
  return K.norm(K.shape(K.hp(K.rate(K.cut(raw, Math.max(0, K.peakOf(raw).ms - 4), 60 * rt + 8), rt), 3000), 1, 10, 48), 0); };
// a step from its heel: the recording from just before its own loudest moment, lenMs long, played at `rate`
const heelFirst = (file, lenMs, rate) => { const raw = K.load(REF + file); let x = K.cut(raw, Math.max(0, K.peakOf(raw).ms - 8), lenMs * rate + 8); x = K.rate(x, rate);
  return K.norm(K.shape(x, 3, lenMs * 0.5, lenMs * 0.6), 0); };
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
  // A bullet into iron (`shot` hitting mat `iron`: a stove, a boiler, the train's plates; Wade, GD's request, 2026-12-28): soft lead
  // flat on heavy plate. A hard clank, the lead spattering, the plate's ring and the hull behind it, all short, for iron this thick does
  // not sing. Dull beside `star_shot`, which is gold and rings high. No whine, as for stone.
  bullet_iron: { count: 3, make(v) {
    const i = v - 1, seed = 640 + v * 3, r = K.rng(seed);
    const clank = click('kenney/impactMetal_medium_00' + [0, 3, 1][i] + '.ogg', 150, [0.78, 0.7, 0.86][i], 300, 130);
    const bite = K.norm(K.hp(click('rubberduck/metal_hit_0' + [3, 1, 3][i] + '.ogg', 90, [1.15, 0.8, 1.3][i], 1000, 60), 1100), 0);
    const hull = K.lp(take('rubberduck/metal_sheet_0' + [5, 3, 5][i] + '.ogg', 330, [0.72, 0.62, 0.86][i], 200), 1500);
    // what says iron and not a box: the plate's own tones between 1 and 3 kHz, a real clang at about half its speed
    const ring = K.norm(K.hp(K.lp(take('rubberduck/metal_hit_0' + [2, 2, 4][i] + '.ogg', 260, [0.56, 0.47, 0.42][i], 170), 4500), 900), 0);
    const weight = K.lp(K.hp(take('rubberduck/metal_slam_01.ogg', 130, [1.15, 1, 1.3][i], 90), 110), 700);
    const lead = K.shape(K.lp(K.hp(K.noise(60, 'white', seed), 3000), 7500), 0.5, 6, 32);
    return finish(K.mix([[clank, PRE, 0], [bite, PRE, 0], [K.norm(hull, 0), PRE + 1, [-12, -15, -11][i]], [ring, PRE, [-6, -5, -5][i]], [K.norm(weight, 0), PRE + 1, -11], [K.norm(lead, 0), PRE + 1.5 + 2 * r(), -6]], 400), 9000);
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
  // A hit on the head (`enemyHurt` or `enemyDied` with `head`): played ON TOP of the hurt or the kill, in place of
  // Wade, GD's ring. A hard dry crack and a little wet: bone, not a bell. Very short, bright, so it tells through.
  outlaw_head: { count: 3, make(v) {
    const crack = click('rubberduck/wood_hit_0' + [4, 7, 4][v - 1] + '.ogg', 38, [1.7, 1.85, 1.55][v - 1], 1200);
    const snap = click('flesh/punch_' + [2468, 2465, 2463][v - 1] + '.flac', 30, 1.35, 1500);
    const wet = K.hp(K.shape(K.head(K.load(REF + 'flesh/splat_' + [3, 6, 1][v - 1] + '.flac'), 120, 0.5, 14), 1, 20, 90), 1500);
    // 8 ms of quiet first: the crack lands just after the hit's own slap, so the two peaks never add up
    return K.mix([[finish(K.mix([[crack, PRE, 0], [snap, PRE + 0.3, -3], [K.norm(wet, 0), PRE + 6, -12]]), 12000), 8, 0]]);
  } },
  // A ball to the head, the big one (2026-12-24). Robin, in Virgil, AD's chat: "Also add more blood if its a headshot,
  // and give an extra effect that you can really see and feel the impact". Virgil, AD's picture: "a great burst of red
  // paint at the very frame of the shot, the world held still for about 0.07 s, then paint falling over about 0.6 s";
  // he asked for "one hard sound of its own on the first frame, over the gun's shot, and room for the paint landing
  // after". So two beats in one file, as the picture has them. THE HARD HIT, 0.01 s in (after the hit's own slap, as
  // `outlaw_head`): bone breaking, a hard knock under it. Then the world holds; as it moves again, HOLD ms after the
  // file's start, THE BURST: a wet stab, the gout, the air it is thrown through, and the weight (under 300 Hz, never
  // leading). INSTEAD of `outlaw_head`, on top of the hurt or the kill.
  outlaw_head_burst: { count: 3, make(v) {
    const HOLD = 70, LEAD = 8, AT = PRE, B = PRE + HOLD - LEAD, seed = 880 + 5 * v;   // LEAD ms of quiet first, as outlaw_head: the crack lands 0.01 s in, the burst HOLD ms in
    const crack = click('rubberduck/wood_hit_04.ogg', 46, [1.5, 1.6, 1.4][v - 1], 900);
    const bone = click('woodcrack/crack' + ['07', '10', '01'][v - 1] + '.flac', 42, [1.25, 1.35, 1.2][v - 1], 700);
    const snap = click('flesh/punch_' + [2468, 2465, 2463][v - 1] + '.flac', 36, 1.2, 1100);
    const knock = K.lp(click('rubberduck/wood_hit_0' + [7, 4, 7][v - 1] + '.ogg', 70, 0.8, 180), 1400);
    const stab = K.hp(take('library/sacrifice_stab_a_' + v + '.wav', 200, 0.92, 170), 300);
    const gout = K.lp(K.hp(K.shape(K.head(K.load(REF + 'flesh/splat_' + [6, 1, 3][v - 1] + '.flac'), 280, 0.5, 14), 2, 70, 210), 400), 6000);
    const air = K.shape(K.glide(K.hp(K.noise(220, 'white', seed), 1500), 9000, 2500, 'lp', 0.7, 170), 3, 25, 180);
    const push = K.lp(take('flesh/lowpunch_' + v + '.flac', 150, 0.75, 120), 300);
    const thump = K.lp(take('sonicpi/drum_tom_lo_hard.flac', 150, [0.8, 0.86, 0.75][v - 1], 130), 220);        // felt, not heard: a low drum under the burst
    return K.mix([[finish(K.mix([[crack, AT, 0], [bone, AT + 0.4, -2], [snap, AT + 0.3, -4], [knock, AT + 1, -2],
      [stab, B, -4], [K.norm(gout, 0), B + 4, -7], [K.norm(air, 0), B, -17], [push, B + 2, -1], [thump, B, -14]]), 11000), LEAD, 0]]);
  } },
  // The paint landing after a ball to the head. Virgil, AD measured his finished effect (2026-12-24): after the shot
  // "the first at 0.42 s, most of it between 0.75 and 0.95, the last at 1.08"; "In the first 0.4 s nothing has landed
  // yet, it is still in the air". So the file begins with the first drop (0.42 s after the hit) and runs 0.7 s: thin
  // at first, thickest from 0.33 to 0.53 s in, the loudest moment MAIN ms in (0.85 s after the hit), a few late ones
  // to 0.66. Real drops (blood dripping, from Robin's Survival game), short heads of wet splats, a step in mud under
  // the main one. Placed at the man.
  outlaw_head_rain: { count: 3, make(v) {
    const seed = 930 + 11 * v, r = K.rng(seed), MAIN = 430;
    const drops = [];                                                    // every single drop in the three recordings
    for (let f = 1; f <= 3; f++) { const x = K.load(REF + 'library/blood_drip_a_' + f + '.wav'), w = K.n(5), thr = K.peakOf(x).peak * 0.1; let last = -1e9;
      for (let i = 0; i + w < x.length; i += w) { let p = 0; for (let k = i; k < i + w; k++) p = Math.max(p, Math.abs(x[k]));
        if (p > thr) { if (i - last > K.n(45)) drops.push(K.cut(x, Math.max(0, i * 1000 / K.SR - 2), 95)); last = i; } } }
    const pat = (i) => { const k = Math.floor(r() * drops.length), rt = 0.85 + 0.65 * r();
      return i % 3 === 2 ? K.hp(K.norm(K.shape(K.rate(K.head(K.load(REF + 'flesh/splat_' + [1, 2, 3, 5, 6][Math.floor(r() * 5)] + '.flac'), 70 * rt, 0.5, 14), rt), 1, 12, 60), 0), 500)
        : K.norm(K.shape(K.rate(drops[k], rt), 0.5, 20, 90), 0); };
    const T = [0, 95, 170, 235, 285, 325, 355, 385, 410, 455, 480, 505, 535, 575, 620, 660], L = [];
    T.forEach((t, i) => { const near = 1 - Math.min(1, Math.abs(t - MAIN) / 360); L.push([pat(i), PRE + t + (i ? (r() - 0.5) * 22 : 0), -17 + 8 * near + 3 * r()]); });
    const main = K.mix([[K.hp(K.norm(K.shape(K.head(K.load(REF + 'flesh/splat_' + [3, 6, 1][v - 1] + '.flac'), 130, 0.5, 14), 1, 30, 110), 0), 350), 0, 0],
      [K.hp(take('library/step_mud_a_' + [2, 1, 4][v - 1] + '.wav', 120, 1.15, 90), 250), 2, -6], [K.norm(K.shape(drops[(v * 3) % drops.length], 0.5, 20, 90), 0), 0.5, -3]]);
    L.push(K.onPeak(K.norm(main, 0), PRE + MAIN, 0));
    const dust = K.shape(K.wobble(K.hp(K.noise(560, 'pink', seed + 1), 1500), 0.8, 40, seed + 2), 220, 200, 320);
    L.push([K.norm(dust, 0), PRE + 180, -24]);
    return finish(K.mix(L), 9000);
  } },
  // The paint on a wall behind him (Virgil, AD, 2026-12-24: "A splash with paint running down goes on a wall behind
  // him, if one is within 6 m: 0.02 s and a little more by distance (4 m: 0.27 s). One wet slap"). A flat wet slap:
  // skin for its front, a wet splat and a short splash for the paint, a dull answer from the wall, and two or three
  // late drops as it starts to run. Placed at the wall, at the moment the paint reaches it.
  outlaw_head_wall: { count: 3, make(v) {
    const seed = 960 + 7 * v, r = K.rng(seed);
    const slap = click('flesh/slap_0' + [2, 5, 3][v - 1] + '.flac', 30, [0.9, 0.84, 0.96][v - 1], 500);
    const wet = K.hp(K.shape(K.head(K.load(REF + 'flesh/splat_' + [5, 2, 6][v - 1] + '.flac'), 190, 0.5, 14), 1, 40, 150), 350);
    const fish = K.hp(take('library/fish_land_a_' + [1, 3, 1][v - 1] + '.wav', 110, [1.0, 1.1, 0.9][v - 1], 90), 300);
    const splash = K.hp(take('library/splash_a_2.wav', 120, [1.0, 0.9, 1.12][v - 1], 100), 600);
    const wall = K.lp(take('kenney/impactSoft_heavy_00' + [1, 3, 0][v - 1] + '.ogg', 90, 0.9, 80), 600);
    const x0 = K.load(REF + 'library/blood_drip_a_' + v + '.wav'), drop = (at) => K.norm(K.shape(K.rate(K.head(x0, 80, 0.5, 20), 1.1 + 0.4 * r()), 0.5, 15, 70), 0);
    return finish(K.mix([[slap, PRE, 0], [K.norm(wet, 0), PRE + 1, -3], [fish, PRE + 2, -6], [splash, PRE + 6, -9], [wall, PRE + 1, -8],
      [drop(), PRE + 170 + 30 * r(), -15], [drop(), PRE + 250 + 40 * r(), -18], [drop(), PRE + 330 + 30 * r(), -20]]), 9000);
  } },
  // His hat coming down (Virgil, AD, 2026-12-24: "it leaves with the hit and comes down about 1.6 s after it, on the
  // ground. A soft landing would be good"). Felt on dirt: a soft hollow pat, the brim's small scuff, and once more,
  // smaller, as it settles. Quiet: a grace note after the shot has rolled away. Placed where it lands.
  outlaw_hat_land: { count: 3, make(v) {
    const seed = 980 + 5 * v, r = K.rng(seed);
    const pat = K.hp(K.lp(take('kenney/impactSoft_heavy_00' + [0, 2, 4][v - 1] + '.ogg', 90, [1.35, 1.5, 1.28][v - 1], 80), 2400), 330);      // a heavy soft thing, played faster: lighter
    const felt = K.hp(soft('kenney/cloth' + [2, 4, 1][v - 1] + '.ogg', 110, 4200), 300);
    const dust = K.shape(K.hp(K.noise(160, 'pink', seed), 1800), 8, 20, 120);
    const again = K.hp(K.lp(take('kenney/impactSoft_heavy_00' + [1, 3, 0][v - 1] + '.ogg', 60, 1.7, 60), 2600), 380);
    const gap = 105 + 25 * r();
    return finish(K.mix([[pat, PRE, 0], [felt, PRE + 2, -1], [K.norm(dust, 0), PRE + 6, -11], [again, PRE + gap, -8], [K.gain(felt, 0), PRE + gap + 1, -9]]), 7000);
  } },
  // A ball to the head that does not drop him (Virgil, AD, 2026-12-24: "a head hit that does not kill now has its
  // own smaller paint and a shorter hold, 0.05 s"). The same hard hit as outlaw_head_burst on the first frame, and
  // HOLD ms on a small dry spray where the big one has its gout: no weight under it, half as long. So the ear tells
  // "in the head, and he is still up" from the kill.
  outlaw_head_hurt: { count: 3, make(v) {
    const HOLD = 50, LEAD = 8, AT = PRE, B = PRE + HOLD - LEAD, seed = 1010 + 5 * v;
    const crack = click('rubberduck/wood_hit_04.ogg', 46, [1.6, 1.7, 1.5][v - 1], 900);
    const bone = click('woodcrack/crack' + ['10', '01', '07'][v - 1] + '.flac', 42, [1.35, 1.25, 1.3][v - 1], 700);
    const snap = click('flesh/punch_' + [2465, 2463, 2468][v - 1] + '.flac', 36, 1.25, 1100);
    const knock = K.lp(click('rubberduck/wood_hit_0' + [4, 7, 7][v - 1] + '.ogg', 60, 0.85, 180), 1400);
    const stab = K.hp(take('library/sacrifice_stab_a_' + [2, 3, 1][v - 1] + '.wav', 110, 1.1, 90), 500);
    const spit = K.lp(K.hp(K.shape(K.head(K.load(REF + 'flesh/splat_' + [2, 5, 3][v - 1] + '.flac'), 120, 0.5, 14), 2, 30, 90), 700), 6000);
    const air = K.shape(K.glide(K.hp(K.noise(120, 'white', seed), 1800), 9000, 3000, 'lp', 0.7, 90), 2, 15, 90);
    return K.mix([[finish(K.mix([[crack, AT, 0], [bone, AT + 0.4, -2], [snap, AT + 0.3, -4], [knock, AT + 1, -4],
      [stab, B, -9], [K.norm(spit, 0), B + 3, -11], [K.norm(air, 0), B, -19]]), 11000), LEAD, 0]]);
  } },
  // His gun meeting the ground (Virgil, AD's outlaws, 2026-12-24: figures.on('gun', at) at the true moment, 0.73 to
  // 1.0 s after the shot). On dirt: a dull pat, the iron heard only as a short dead knock inside it, a puff of dust.
  outlaw_gun_land: { count: 3, make(v) {
    const seed = 1040 + 3 * v;
    const pat = K.hp(K.lp(take('kenney/impactSoft_heavy_00' + [2, 4, 1][v - 1] + '.ogg', 110, [1.5, 1.62, 1.4][v - 1], 90), 2600), 260);
    const iron = K.lp(K.hp(click('kenney/impactMetal_light_00' + [0, 3, 1][v - 1] + '.ogg', 45, [0.8, 0.86, 0.75][v - 1], 300, 50), 400), 2200);
    const grit = K.shape(K.hp(K.noise(140, 'pink', seed), 1600), 4, 20, 110);
    return finish(K.mix([[pat, PRE, 0], [iron, PRE + 1, -7], [K.norm(grit, 0), PRE + 4, -12]]), 6000);
  } },
  // The same on boards (a porch, a floor, a stair): a knock of wood, the iron's clack, and once more, smaller, as it
  // turns over and lies.
  outlaw_gun_land_wood: { count: 3, make(v) {
    const r = K.rng(1070 + 3 * v), gap = 95 + 35 * r();
    const knock = K.hp(take('kenney/impactWood_medium_00' + [1, 3, 0][v - 1] + '.ogg', 130, [1.25, 1.35, 1.15][v - 1], 110), 220);
    const iron = K.lp(click('kenney/impactMetal_light_00' + [2, 4, 0][v - 1] + '.ogg', 70, [0.85, 0.9, 0.8][v - 1], 500, 80), 5000);
    const plank = K.lp(take('kenney/impactPlank_medium_00' + [0, 2, 4][v - 1] + '.ogg', 110, 0.9, 100), 900);
    const knock2 = take('kenney/impactWood_medium_00' + [4, 2, 3][v - 1] + '.ogg', 80, 1.3, 70);
    const iron2 = K.lp(click('kenney/impactMetal_light_00' + [1, 0, 3][v - 1] + '.ogg', 50, 1.0, 600, 60), 4500);
    return finish(K.mix([[knock, PRE, 0], [iron, PRE + 1.5, 0], [plank, PRE + 1, -10], [K.hp(knock2, 300), PRE + gap, -7], [iron2, PRE + gap + 1, -7]]), 9000);
  } },
  // He himself coming down on boards (figures.on('down', at) gives the place): the body as on the street, and under
  // it the porch's hollow boom and a board's rattle in place of the dust.
  outlaw_fall_wood: { count: 3, make(v) {
    const f = ['bsb/bsb_2455.flac', 'bsb/bsb_2453.flac', 'bsb/bsb_2452.flac'][v - 1];
    const raw = K.load(REF + f);
    const body = K.hp(K.norm(K.shape(K.cut(raw, Math.max(0, K.peakOf(raw).ms - 30), 420), 4, 170, 240), 0), 110);
    const boom = K.lp(take('kenney/impactWood_heavy_00' + [0, 2, 4][v - 1] + '.ogg', 260, [0.72, 0.78, 0.68][v - 1], 220), 1100);
    const plank = K.hp(take('kenney/impactPlank_medium_00' + [1, 3, 0][v - 1] + '.ogg', 150, 0.85, 130), 250);
    const rattle = K.hp(take('kenney/impactWood_medium_00' + [2, 4, 1][v - 1] + '.ogg', 70, 1.2, 60), 500);
    const knock = K.hp(take('kenney/impactWood_medium_00' + [0, 1, 3][v - 1] + '.ogg', 120, 0.9, 100), 250);
    const at = K.peakOf(body).ms;                                        // the boards answer on the body's own thump
    return finish(K.mix([[body, PRE, 0], K.onPeak(boom, PRE + at + 2, -6), K.onPeak(plank, PRE + at + 4, 0), K.onPeak(knock, PRE + at + 3, -1), [rattle, PRE + at + 75, -5]]), 7000);
  } },
  // He comes down from a roof (Virgil, AD, 2026-12-24: shot near a high edge "he goes over it, down to the street";
  // figures.on('down', at, id, speed) with a speed only after such a fall, 7.7 m a second from the hotel's porch roof,
  // 1.14 s after the shot). The street's fall made heavy: the same body played slower, a hard flat slap of the whole
  // man on the ground, weight under it, a smaller thump as he settles 0.13 s on, and a wider puff of dust.
  outlaw_fall_hard: { count: 3, make(v) {
    const seed = 1180 + 9 * v, f = ['bsb/bsb_2453.flac', 'bsb/bsb_2455.flac', 'bsb/bsb_2452.flac'][v - 1];
    const raw = K.load(REF + f);
    const body = K.norm(K.hp(K.shape(K.rate(K.cut(raw, Math.max(0, K.peakOf(raw).ms - 30), 520), [0.88, 0.84, 0.9][v - 1]), 4, 220, 300), 120), 0);
    const at = K.peakOf(body).ms;                                        // everything hard lands on the body's own thump
    const slap = K.hp(take('kenney/impactPunch_heavy_00' + [1, 3, 0][v - 1] + '.ogg', 140, [0.92, 1.0, 0.88][v - 1], 120), 350);
    const smack = click('flesh/punch_' + [2463, 2468, 2465][v - 1] + '.flac', 46, 0.9, 700);
    const grit = K.shape(K.hp(K.noise(110, 'white', seed + 3), 1200), 2, 20, 90);
    const low = K.lp(take('sonicpi/drum_tom_lo_hard.flac', 220, [0.7, 0.66, 0.74][v - 1], 190), 200);
    const settle = K.lp(take('kenney/impactSoft_heavy_00' + [3, 0, 2][v - 1] + '.ogg', 120, 0.85, 100), 1500);
    const dust = K.shape(K.wobble(K.hp(K.noise(520, 'pink', seed), 1300), 0.8, 45, seed + 1), 30, 90, 380);
    return finish(K.mix([[body, PRE, -4], K.onPeak(slap, PRE + at, 0), K.onPeak(smack, PRE + at + 1, -1), K.onPeak(low, PRE + at + 4, -13), [K.norm(grit, 0), PRE + at + 2, -9],
      [K.hp(settle, 200), PRE + at + 130, -8], [K.norm(dust, 0), PRE + at + 20, -11]]), 8000);
  } },
  // An outlaw's boot coming down (Virgil, AD, 2026-12-24: figures.on('step', at, id, speed), "each time a boot comes
  // down while a man walks or runs"; a walk every 0.44 s, a fight every 0.31 s; "the sign comes with the heel").
  // Not the player's own step: a heavier boot (other recordings, played slower), and behind the heel the small ching
  // of a spur, so the ear knows men are coming before the eye does. The heel is at the file's start.
  outlaw_step: { count: 4, make(v) {
    const seed = 1100 + 7 * v;
    const sole = heelFirst('kenney/footstep0' + [2, 8, 3, 9][v - 1] + '.ogg', 170, [0.9, 0.86, 0.92, 0.88][v - 1]);
    const heel = K.lp(take('kenney/footstep_concrete_000.ogg', 70, [0.8, 0.74, 0.86, 0.78][v - 1], 60), 700);
    const grit = K.shape(K.hp(K.noise(90, 'pink', seed), 1600), 4, 15, 70);
    return finish(K.mix([[sole, PRE, 0], [heel, PRE, -8], [K.norm(grit, 0), PRE + 6, -15], [spur(v, seed), PRE + 22, -12]]));
  } },
  // The same on boards (a porch, a floor, a stair): the heel's knock on a hollow board, the board's low answer, the
  // sole after, the spur.
  outlaw_step_wood: { count: 4, make(v) {
    const seed = 1140 + 7 * v;
    const knock = take('rubberduck/wood_hit_0' + [3, 1, 3, 6][v - 1] + '.ogg', 120, [0.8, 0.7, 0.72, 0.78][v - 1]);
    const low = take('kenney/footstep_wood_001.ogg', 90, [0.92, 0.84, 1.0, 0.88][v - 1]);
    const plank = take('kenney/impactPlank_medium_00' + [3, 1, 4, 2][v - 1] + '.ogg', 110, 0.85);
    const sole = take('kenney/footstep0' + [8, 2, 9, 3][v - 1] + '.ogg', 130, 0.95);
    return finish(K.mix([[knock, PRE, 0], [low, PRE, [-6, -6, -5, -6][v - 1]], [plank, PRE + 0.3, -9], [sole, PRE + 14, -15], [spur(v + 2, seed), PRE + 24, -13]]), 7000);
  } },
  // The player hit (`playerHurt`): at the ear, in his own body. The same hit as an outlaw's, darker and with more
  // weight (it is felt, not seen), and his own short grunt: a lower voice than the outlaws'.
  player_hurt: { count: 3, make(v) {
    const hit = flesh({ slap: ['slap_02', 'slap_05', 'slap_03'][v - 1], meat: ['meat_3', 'meat_1', 'meat_5'][v - 1], meatRate: 0.9, low: ['lowpunch_3', 'lowpunch_1', 'lowpunch_2'][v - 1],
      splat: ['splat_3', 'splat_1', 'splat_6'][v - 1], smackRate: [0.82, 0.86, 0.78][v - 1], meatDb: -9, wetDb: -15, lowDb: -9 });
    const grunt = take('yell/' + ['1yell2', '1yell9', '1yell7'][v - 1] + '.flac', [330, 300, 340][v - 1], 0.94, 190);
    return finish(K.mix([[K.lp(hit, 6500), 0, 0], [K.lp(grunt, 4500), PRE + 30 + jit(660 + v, 6), -10]]), 8000);
  } },
  // The player fallen (`died`): the last hit, the breath going out of him, his body down in the dust. One file.
  player_died: { count: 1, make() {
    const hit = flesh({ slap: 'slap_01', meat: 'meat_2', meatRate: 0.86, low: 'lowpunch_2', splat: 'splat_3', smackRate: 0.8, meatDb: -6, wetDb: -10, lowDb: -6 });
    let groan = K.rate(K.head(K.load(REF + 'yell/2yell6.flac'), 1650, 2, 30), 0.9);
    groan = K.norm(K.shape(groan, 30, 1250, 520), 0);
    const raw = K.load(REF + 'bsb/bsb_2454.flac');
    const body = K.norm(K.shape(K.cut(raw, Math.max(0, K.peakOf(raw).ms - 30), 460), 4, 190, 260), 0);
    const dust = K.shape(K.wobble(K.hp(K.noise(420, 'pink', 681), 1400), 0.8, 45, 682), 40, 70, 300);
    return finish(K.mix([[K.lp(hit, 6500), 0, 0], [K.lp(groan, 4500), PRE + 60, -7], [K.hp(body, 90), PRE + 1050, -5], [K.norm(dust, 0), PRE + 1090, -19]]), 7000);
  } },
  // An outlaw sees the player (`spotted`): his shout, from where he stands. One man's yell, plain.
  outlaw_spotted: { count: 3, make(v) {
    return finish(K.hp(take('yell/' + ['yell7', 'yell13', '3yell12'][v - 1] + '.flac', [620, 600, 700][v - 1], 1.0, 300), 180), 7000);
  } },
  // An outlaw hears something (`alert`): a short "huh", quieter.
  outlaw_alert: { count: 2, make(v) {
    return finish(K.hp(take('yell/' + ['3grunt5', '1yell6'][v - 1] + '.flac', [330, 420][v - 1], 1.0, 220), 180), 6000);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 70)); }
}
