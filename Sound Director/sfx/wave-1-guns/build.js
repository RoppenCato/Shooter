#!/usr/bin/env node
// Wave 1, the guns: every sound of the six-shooter (Hank, SD, 2026-12-22; all "mine" until Robin has heard them).
//   node sfx\wave-1-guns\build.js [name ...]     writes work\sfx\wave-1-guns\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// The gun is a single-action six-shooter of about 1880, loaded with black powder: a boom with a crack on its front.
// Robin's other games have no gun recordings, so the shot is built from what is on this PC: a real whip's crack (the
// first milliseconds), dense noise shaped as a blast (what gun it is), a real low tom and a gliding low tone (the thump),
// a breath of powder hiss, and the street's echo with a slice of real thunder in its roll.
// The iron (hammer, gate, rounds) is cut from recordings of real metal: Kenney's light and medium metal impacts, a rat
// trap's snap, rubberduck's hammer taps and small metal hits (the falling brass), and a leather handle for the holster.
// Origins and licences: sfx\ref\README.md.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-guns';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample

// a click cut from a recording: from its own first sound, lenMs long, played at `rate`, falling away inside its length
function click(file, lenMs, rate, hpHz) {
  const raw = K.load(REF + file);
  let x = K.cut(raw, Math.max(0, K.peakOf(raw).ms - 0.8 * (rate || 1)), lenMs * (rate || 1) + 4);   // from just before its loudest moment
  if (rate && rate !== 1) x = K.rate(x, rate);
  if (hpHz) x = K.hp(x, hpHz);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.25, lenMs * 1.6), 0);
}
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 30), lpHz || 11000), -60, PRE, 10), -1), 0, 5); }

// ---- the shot ------------------------------------------------------------------------------------------------
// The dry gun at the ear, without its echo. o: seed, bark (Hz, the gun's own colour), bodyMs (how long the blast takes
// to die), crackDb, thumpDb, hissDb.
function gun(o) {
  const r = K.rng(o.seed);
  // the crack: the first 3 ms, bright; a real whip's crack laid on it so the front is a recording, not only noise
  const crack = K.shape(K.hp(K.noise(14, 'white', o.seed), 1600), 0.06, 0.4, 10);
  const whip = K.shape(K.head(K.load(REF + 'bsb/bsb_2949.flac'), 24, 0.2), 0, 3, 30);
  // the blast: dense noise, bright at first and dark within bodyMs, pushed up at the bark; soft-clipped as a loud
  // sound is on any recording
  let body = K.mix([[K.noise(o.bodyMs + 40, 'white', o.seed + 1), 0, 0], [K.noise(o.bodyMs + 40, 'pink', o.seed + 2), 0, 4]]);
  body = K.glide(body, 9500, 650, 'lp', 0.8, o.bodyMs * 0.8);
  body = K.peak(K.peak(body, o.bark, 8, 1.3), o.bark * 2.6, 3, 1.5);
  body = K.sat(K.norm(K.shape(body, 0.25, 5, o.bodyMs), 0), 2.2);
  // the thump: a real low tom slowed down under a low-pass, and a low tone that glides down (no pitch to the ear)
  const tom = K.shape(K.lp(K.rate(K.load(REF + 'sonicpi/drum_tom_lo_hard.flac'), 0.62 + 0.04 * r()), 150), 0, 20, 150);
  const tone = K.shape(K.sweep(130, 125, 50), 1.2, 10, 110);
  const thump = K.norm(K.mix([[tom, 0, 0], [tone, 0, -3]]), 0);
  // the powder: a short breath of hiss after the blast
  const hiss = K.shape(K.bp(K.noise(200, 'white', o.seed + 3), 4200, 0.8), 6, 10, 170);
  const t = PRE + 0.4;
  return K.mix([K.onPeak(crack, t, o.crackDb), K.onPeak(whip, t, o.crackDb - 5), [body, PRE, -3], [thump, PRE, o.thumpDb], [hiss, PRE + 4, o.hissDb]]);
}
// The street answering: single returns off the fronts across the street, then the roll, darker as it dies, with a
// slice of real thunder under it so the roll is not even.
function street(dry, o) {
  const src = K.hp(dry, 170);
  const wet = K.echo(src, { seed: o.seed, returns: o.returns, tail: { startMs: 28, fallMs: o.rollMs, db: o.rollDb, fromHz: o.fromHz || 4500, toHz: o.toHz || 480, wobble: 0.55, riseMs: 45 } });
  const th = K.load(REF + 'bsb/bsb_3180.flac'), at = 2000 + 900 * (o.seed % 5);
  const thunder = K.norm(K.shape(K.lp(K.hp(K.cut(th, at, o.rollMs), 70), 520), 70, 60, o.rollMs * 0.85), 0);
  return K.mix([[wet, 0, 0], [thunder, 35, o.rollDb - 5]]);
}
const jit = (seed, ms) => (K.rng(seed)() * 2 - 1) * ms;

// ---- the iron ------------------------------------------------------------------------------------------------
const TICKS = ['rubberduck/hammer_03.ogg', 'rubberduck/hammer_02.ogg', 'rubberduck/hammer_04.ogg'];
const tick = (i, rate) => click(TICKS[i % 3], 13, rate, 1250);          // one small click of the lockwork
// the hammer at full cock: a snap with steel under it and a short ring
function fullCock(v, rate) {
  return K.mix([[click('bsb/bsb_1236.ogg', 34, rate, 400), 0, 0], [click('kenney/impactMetal_medium_00' + [2, 0, 3][(v - 1) % 3] + '.ogg', 60, 1.04 * rate, 220), 0.2, -5],
    [click('rubberduck/metal_hit_0' + [1, 5, 4][(v - 1) % 3] + '.ogg', 40, 1.3 * rate, 600), 0.4, -13]]);
}
// one empty brass case landing: a bright ring and two short bounces
function shell(seed, file, rate) {
  const r = K.rng(seed), ting = (rt, len) => click(file, len, rt, 2500), b1 = 44 + 14 * r(), b2 = b1 + 26 + 8 * r();
  return K.mix([[ting(rate, 80), 0, 0], [ting(rate * 1.07, 50), b1, -8], [ting(rate * 1.12, 32), b2, -15]]);
}

const SOUNDS = {
  // Mouse 1, one careful shot every 0.4 s: the whole sound, the street's echo rolling off for about a second.
  revolver_shot: { count: 3, make(v) {
    const seed = 40 + v * 7, dry = gun({ seed, bark: [520, 550, 500][v - 1], bodyMs: 95, crackDb: [0, -0.5, 0][v - 1], thumpDb: -12.5, hissDb: -18 });
    const wet = street(dry, { seed, rollMs: 1150, rollDb: -21, returns: [[54 + jit(seed, 6), -15, 3800], [92 + jit(seed + 1, 8), -18, 2800], [163 + jit(seed + 2, 12), -21, 2000], [248 + jit(seed + 3, 15), -25, 1300]] });
    return finish(K.sat(K.mix([[dry, 0, 0], [wet, 0, 0]]), 1.15));
  } },
  // Mouse 2, the hammer fanned, a shot every 0.13 s: the same gun, a third of the roll, so seven a second do not pile
  // up into a roar. The last one's short roll is the burst's tail.
  revolver_fan: { count: 3, make(v) {
    const seed = 90 + v * 5, dry = gun({ seed, bark: [540, 510, 560][v - 1], bodyMs: 80, crackDb: [0, -0.5, 0][v - 1], thumpDb: -13.5, hissDb: -20 });
    const wet = street(dry, { seed, rollMs: 420, rollDb: -25, returns: [[52 + jit(seed, 6), -17, 3400], [95 + jit(seed + 1, 8), -22, 2400]] });
    return finish(K.sat(K.mix([[dry, 0, 0], [wet, 0, 0]]), 1.15));
  } },
  // An outlaw's six-shooter, close (`enemyShot`, weapon revolver, up to about 20 m): the same gun, not at the ear. A
  // little less crack and thump, and a short echo: the game places it and the distance takes the rest.
  revolver_near: { count: 3, make(v) {
    const seed = 140 + v * 3, dry = gun({ seed, bark: [530, 500, 555][v - 1], bodyMs: 90, crackDb: -2, thumpDb: -16, hissDb: -22 });
    const wet = street(dry, { seed, rollMs: 600, rollDb: -24, returns: [[41 + jit(seed, 6), -16, 3600], [88 + jit(seed + 1, 8), -20, 2600], [150 + jit(seed + 2, 10), -24, 1800]] });
    return finish(K.sat(K.mix([[dry, 0, 0], [wet, 0, 0]]), 1.1), 9000);
  } },
  // The same gun across the town (from about 60 m): the crack is gone. A dull thump, then the echoes off the
  // buildings, which are now most of the sound, and a long dark roll.
  revolver_far: { count: 3, make(v) {
    const seed = 170 + v * 3, raw = gun({ seed, bark: [520, 490, 545][v - 1], bodyMs: 110, crackDb: -14, thumpDb: -9, hissDb: -40 });
    const dry = K.shape(K.lp(K.lp(K.hp(raw, 70), 1300), 1700), 3, 400, 200);        // the top lost to the air, the front softened
    const wet = street(dry, { seed, rollMs: 1500, rollDb: -15, fromHz: 1400, toHz: 320, returns: [[95 + jit(seed, 12), -9, 1500], [178 + jit(seed + 1, 16), -11.5, 1200], [305 + jit(seed + 2, 20), -14, 950], [470 + jit(seed + 3, 25), -18, 750]] });
    return finish(K.lp(K.mix([[dry, 0, 0], [wet, 0, 0]]), 2200), 5000);
  } },
  // The gun drawn (`weapon`, 0.3 s): leather, then the hammer thumbed back: three small clicks and the full cock.
  revolver_hammer: { count: 1, make() {
    const leather = K.shape(K.head(K.load(REF + 'kenney/handleSmallLeather.ogg'), 150, 2, 20), 8, 60, 160);
    return finish(K.mix([[K.norm(leather, 0), PRE, -9], [tick(0, 1.5), PRE + 96, -11], [tick(1, 1.35), PRE + 142, -9], [tick(2, 1.25), PRE + 184, -7], [fullCock(1, 1.0), PRE + 232, 0]]), 9500);
  } },
  // The hammer thumbed back after a careful shot (played by the game 0.2 s after `shot` without alt; Robin, 2026-12-22:
  // "The reloading and gun handling needs to feel satisfying"). The four clicks of a single-action, quick: three small
  // ones climbing, then the full cock, firm, about 90 ms in. It is the answer to the shot, every time.
  revolver_cock: { count: 3, make(v) {
    const r = K.rng(260 + v), a = 29 + 5 * r(), b = a + 27 + 4 * r(), c = b + 29 + 5 * r();
    return finish(K.mix([[tick(v, 1.52), PRE, -12], [tick(v + 1, 1.4), PRE + a, -9], [tick(v + 2, 1.28), PRE + b, -6], [fullCock(v, 0.97 + 0.06 * r()), PRE + c, 0]]), 9500);
  } },
  // The reload begun (`reloadStart`): the hammer to half cock, the gate flipped open, and the empty brass let fall:
  // three cases ringing as they land, each lower than the one before, like a short run down a scale.
  revolver_open: { count: 2, make(v) {
    const seed = 300 + v, S = ['rubberduck/metal_hit_04.ogg', 'rubberduck/metal_hit_05.ogg', 'rubberduck/metal_hit_02.ogg'];
    const at = v === 1 ? [246, 322, 398] : [258, 318, 410];
    const shells = at.map((t, i) => [shell(seed + i, S[(i + v) % 3], [0.94, 0.86, 0.78][i] * (v === 1 ? 1 : 1.05)), PRE + t + jit(seed + 9 + i, 8), [-11, -13, -12][i]]);
    return finish(K.mix([[click('rubberduck/hammer_02.ogg', 14, 1.4, 1200), PRE, -8], [click('rubberduck/hammer_04.ogg', 16, 1.2, 1000), PRE + 58, -5],
      [click('kenney/impactMetal_light_004.ogg', 38, 1.25, 600), PRE + 168, 0], [click('kenney/impactMetal_medium_004.ogg', 40, 1.3, 300), PRE + 168.2, -6], ...shells]), 11000);
  } },
  // One empty case landing, alone (an extra, made for Virgil, AD's film, where the brass falls one case a round; for
  // the game only if it does the same, and then `revolver_open` loses its three). SIX IN ORDER, each a little lower
  // than the last (4 % a step): a run down, while the rounds' seats run up.
  revolver_shell: { count: 6, make(v) {
    return finish(shell(330 + v, 'rubberduck/metal_hit_04.ogg', 0.98 * Math.pow(0.96, v - 1)), 11000);
  } },
  // A round going in (`reloadRound`): the cylinder turned a click, brass sliding into the chamber, the rim seating.
  // SIX FILES IN ORDER, not six at random: file n is the n-th round in the cylinder, and each seats a little higher
  // than the last (5 % a step), so the ear hears the gun fill; the sixth is the top, and the gate answers it low.
  // The seat is the loudest moment, about 108 ms in.
  revolver_round: { count: 6, make(v) {
    const seed = 200 + v, r = K.rng(seed), up = Math.pow(1.05, v - 1);
    const slide = K.shape(K.glide(K.hp(K.noise(60, 'white', seed), 1500), 6000 * up, 2400 * up, 'lp', 1.2), 14, 4, 55);
    const seat = K.mix([[click('kenney/impactMetal_medium_001.ogg', 50, up, 300), 0, 0], [click('kenney/impactMetal_medium_004.ogg', 42, 0.95 * up, 220), 0.1, -6],
      [click('kenney/impactMetal_light_001.ogg', 22, 1.5 * up, 1500), 0.1, -10]]);
    const a = 62 + 6 * r();
    return finish(K.mix([[tick(v, 1.45 + 0.1 * r()), PRE, -9], [K.norm(slide, 0), PRE + a, -14], [seat, PRE + 108 - 0.8, 0]]), 9500);
  } },
  // The gate snapped shut (`reloadEnd`): the lowest and firmest click the gun has, the end of the phrase: one snap
  // with the weight of the frame in it, and a small rattle after.
  revolver_gate: { count: 1, make() {
    return finish(K.mix([[click('bsb/bsb_1235.ogg', 36, 0.84, 300), PRE, 0], [click('kenney/impactMetal_medium_000.ogg', 90, 0.72, 160), PRE + 0.2, -3],
      [click('kenney/impactMetal_light_001.ogg', 90, 0.8, 400), PRE + 0.2, -9], [click('rubberduck/hammer_03.ogg', 12, 1.3, 1500), PRE + 66, -15]]), 8000);
  } },
  // The hammer falling on an empty chamber (`dry`): one flat, dull clack. Lower and duller than the gate, so the ear
  // knows at once that nothing fired.
  revolver_dry: { count: 2, make(v) {
    const snap = click('bsb/bsb_1236.ogg', 28, v === 1 ? 0.88 : 0.82, 300);      // the other snap (1235) is the gate's: the two must not be mistaken
    const steel = click('kenney/impactMetal_medium_00' + (v === 1 ? 0 : 3) + '.ogg', 70, 0.9, 200);
    const spring = K.norm(K.shape(K.head(K.load(REF + 'rubberduck/metal_spring_01.ogg'), 60, 0.5), 2, 5, 70), 0);
    return finish(K.mix([[snap, PRE, 0], [steel, PRE + 0.2, -4], [spring, PRE + 6, -20]]), 5500);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 70)); }
}
