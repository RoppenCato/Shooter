// The guns' own recipe and the small iron, shared since wave 23 (Hank, SD, 2026-12-30). Every wave before it (1, 2, 10) carries its own copy; these are wave 10's words.
'use strict';
const K = require('../tools/sfxkit.js');
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample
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
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 30), lpHz || 11000), -60, PRE, 10), -1), 0, 5); }
const jit = (seed, ms) => (K.rng(seed)() * 2 - 1) * ms;

// ---- the shots -----------------------------------------------------------------------------------------------
// The dry gun at the ear, without its echo (the six-shooter's recipe, with more to turn). o: seed, bark (Hz, the gun's
// own colour), bodyMs (how long the blast takes to die), crackDb, thumpDb, hissDb; fromHz/toHz (how bright the blast
// starts and ends), bodyDb (the blast against the crack), drive (how hard it is pushed), harsh (dB at 1.9 kHz), thumpMs, tomRate, toneFrom/toneTo (the thump).
function gun(o) {
  const r = K.rng(o.seed);
  const crack = K.shape(K.hp(K.noise(14, 'white', o.seed), 1600), 0.06, 0.4, 10);
  const whip = K.shape(K.head(rec('bsb/bsb_2949.flac'), 24, 0.2), 0, 3, 30);
  let body = K.mix([[K.noise(o.bodyMs + 40, 'white', o.seed + 1), 0, 0], [K.noise(o.bodyMs + 40, 'pink', o.seed + 2), 0, 4]]);
  body = K.glide(body, o.fromHz || 9500, o.toHz || 650, 'lp', 0.8, o.bodyMs * 0.8);
  body = K.peak(K.peak(body, o.bark, 8, 1.3), o.bark * 2.6, 3, 1.5);
  if (o.harsh) body = K.peak(body, 1900, o.harsh, 0.9);
  body = K.sat(K.norm(K.shape(body, 0.25, 5, o.bodyMs), 0), o.drive || 2.2);
  const tMs = o.thumpMs || 150;
  const tom = K.shape(K.lp(K.rate(rec('sonicpi/drum_tom_lo_hard.flac'), (o.tomRate || 0.62) + 0.04 * r()), 150), 0, 20, tMs);
  const tone = K.shape(K.sweep(tMs * 0.87, o.toneFrom || 125, o.toneTo || 50), 1.2, 10, tMs * 0.73);
  const thump = K.norm(K.mix([[tom, 0, 0], [tone, 0, -3]]), 0);
  const hiss = K.shape(K.bp(K.noise(o.hissMs || 200, 'white', o.seed + 3), 4200, 0.8), 6, 10, (o.hissMs || 200) * 0.85);
  const t = PRE + 0.4;
  return K.mix([K.onPeak(crack, t, o.crackDb), K.onPeak(whip, t, o.crackDb - 5), [body, PRE, o.bodyDb === undefined ? -3 : o.bodyDb], [thump, PRE, o.thumpDb], [hiss, PRE + 4, o.hissDb]]);
}
// The place answering: single returns off the fronts and the hills, then the roll, darker as it dies, with a slice of
// real thunder under it so the roll is not even.
function street(dry, o) {
  const src = K.hp(dry, 170);
  const wet = K.echo(src, { seed: o.seed, returns: o.returns, tail: { startMs: 28, fallMs: o.rollMs, db: o.rollDb, fromHz: o.fromHz || 4500, toHz: o.toHz || 480, wobble: 0.55, riseMs: 45 } });
  const th = rec('bsb/bsb_3180.flac'), at = 2000 + 900 * (o.seed % 5);
  const thunder = K.norm(K.shape(K.lp(K.hp(K.cut(th, at, o.rollMs), 70), 520), 70, 60, o.rollMs * 0.85), 0);
  return K.mix([[wet, 0, 0], [thunder, 35, o.rollDb - 5]]);
}
// In the player's hands, at the ear: the whole sound with its echo, from what makes the gun its own: G = { seed, bark: [Hz of file 1, 2, 3], sat, real: [recording, ms, rate, dB, lowpass] or none,
// o: what gun() reads, roll: { ms, db, ret: [ms after the shot, dB, how bright] } }. Noise is luck: each shot is made from four rolls and the fullest is kept.
function earShot(G, v) {
  let best = null, bl = -1e9;
  for (let k = 0; k < 4; k++) {
    const seed = G.seed + v * 7 + k * 1000, o = { ...G.o, seed, bark: G.bark[(v - 1) % 3] }; let dry = gun(o);
    if (G.real) { const [files, ms, r, db, lpHz] = G.real; dry = K.mix([[dry, 0, 0], [K.norm(K.shape(K.lp(K.hp(K.rate(K.head(rec(files[(v - 1) % files.length]), ms * r + 30, 0.5, 20), r), 90), lpHz), 0.3, ms * 0.25, ms), 0), PRE, db]]); }
    const R = G.roll, returns = R.ret.map(([ms, db, hz], i) => [ms + jit(seed + i, ms * 0.1), db, hz]), wet = street(dry, { seed, rollMs: R.ms, rollDb: R.db, returns });
    const x = finish(K.sat(K.mix([[dry, 0, 0], [wet, 0, 0]]), G.sat || 1.15)), l = K.loud(x);
    if (l > bl) { bl = l; best = x; }
  }
  return best;
}
// ---- the iron ------------------------------------------------------------------------------------------------
const TICKS = ['rubberduck/hammer_03.ogg', 'rubberduck/hammer_02.ogg', 'rubberduck/hammer_04.ogg'];
const tick = (i, rate, hpHz) => click(TICKS[((i % 3) + 3) % 3], 13, rate, hpHz || 1250);          // one small click of a lock
const MED = (i) => 'kenney/impactMetal_medium_00' + (((i % 5) + 5) % 5) + '.ogg';
const WOOD = (i) => 'kenney/impactWood_medium_00' + (((i % 5) + 5) % 5) + '.ogg';
// a hammer at full cock: a snap with steel under it and a short ring (the six-shooter's; slower is a bigger hammer)
function fullCock(v, rate) {
  return K.mix([[click('bsb/bsb_1236.ogg', 34, rate, 400), 0, 0], [click(MED([2, 0, 3][(v - 1) % 3]), 60, 1.04 * rate, 220), 0.2, -5],
    [click('rubberduck/metal_hit_0' + [1, 5, 4][(v - 1) % 3] + '.ogg', 40, 1.3 * rate, 600), 0.4, -13]]);
}
// one empty brass case leaving its chamber: a short bright ring and one faint clink in the air
function knock(seed, file, rate) {
  const r = K.rng(seed), ting = (rt, len) => click(file, len, rt, 2500);
  return K.mix([[ting(rate, 60), 0, 0], [ting(rate * 1.09, 30), 30 + 16 * r(), -11]]);
}
// brass sliding on steel: a short breath of noise that falls (going in) or rises (a bolt running forward)
function slide(seed, ms, fromHz, toHz) {
  return K.norm(K.shape(K.glide(K.hp(K.noise(ms + 10, 'white', seed), 1200), fromHz, toHz, 'lp', 1.2), ms * 0.25, ms * 0.1, ms * 0.9), 0);
}
// a heavy part of a gun coming to its stop: a snap, steel under it, and if asked the weight (a low slam) and the wood
function clack(v, rate, o) {
  o = o || {};
  const L = [[click(o.snap || 'bsb/bsb_1235.ogg', 36, 0.9 * rate, 300), 0, 0], [click(MED([0, 3, 2][(v - 1) % 3]), o.ring || 90, 0.8 * rate, 160), 0.2, -3]];
  if (o.weight !== undefined) L.push([click('rubberduck/metal_slam_01.ogg', 80, rate, 90), 0.2, o.weight]);
  if (o.wood !== undefined) L.push([click(WOOD([1, 3, 0][(v - 1) % 3]), 60, 1.2 * rate, 200), 0.3, o.wood]);
  return K.mix(L);
}
// a shotgun shell's hollow knock: a tube's knock with a little brass in it
const hull = (rate, len) => K.mix([[click('rubberduck/misc_15.ogg', len || 45, rate, 150), 0, 0], [click('rubberduck/metal_hit_04.ogg', 30, 0.7 * rate, 2000), 0.2, -15]]);
// cloth or leather moving: the head of a recording, shaped soft
const soft = (file, ms, lpHz, a) => K.norm(K.shape(K.lp(K.head(rec(file), ms, 1, 20), lpHz || 4500), a || 15, ms * 0.35, ms * 0.9), 0);

module.exports = { K, PRE, rec, click, finish, jit, gun, street, earShot, tick, MED, WOOD, fullCock, knock, slide, clack, hull, soft };
