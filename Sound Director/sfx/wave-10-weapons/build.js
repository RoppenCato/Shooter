#!/usr/bin/env node
// Five weapons more, a man pulled off his feet, and a weapon found (Hank, SD, 2026-12-27; all "mine" until Robin has
// heard them). Robin, the same day, in Wade, GD's chat: "Do dynamite, lasso, six-shooters and a small pistol (like a lady
// would use). I also want a heavy revolver."
//     node sfx\wave-10-weapons\build.js [name ...]        writes work\sfx\wave-10-weapons\<name>_<n>.wav
//
// The weapon's name first, as `rifle_shot`: heavy_, pair_, derringer_, dynamite_, lasso_. Then outlaw_pulled, outlaw_rise and
// weapon_found. The helpers, the shot's recipe and the iron are wave-2-guns' own, copied. At the ear unless a line says placed.
// Recordings and licences: sfx\ref\README.md.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-10-weapons';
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
// What makes each gun its own. roll.ret: [ms after the shot, dB, how bright] for each single return.
const GUNS = {
  // the heavy revolver: twice the powder of the six-shooter behind a bigger ball: deeper, slower to open and slow to
  // die, and the street answers for two seconds. It keeps a hard front: it is a hand gun, not the buffalo rifle.
  // `real`: a real cannon under it, small, so there is black powder in the boom and not only noise
  heavy: { seed: 1900, sat: 1.5, bark: [375, 395, 360], real: -8, o: { bodyMs: 175, crackDb: -0.5, bodyDb: -1, thumpDb: -8, hissDb: -15, hissMs: 320, fromHz: 8200, toHz: 400, drive: 3.0, thumpMs: 230, tomRate: 0.48, toneFrom: 108, toneTo: 38 },
    roll: { ms: 2100, db: -17, ret: [[60, -13, 3200], [115, -15, 2400], [208, -17.5, 1700], [350, -20, 1200], [570, -24, 900]] } },
  // the lady's pistol: a thimble of powder in a barrel as long as a finger: a dry snap, no thump, and nothing answers but
  // the nearest wall. `cap`: a real cap gun's bang is its front
  derringer: { seed: 2300, sat: 1.1, bark: [1180, 1260, 1120], cap: -4, o: { bodyMs: 42, crackDb: -1, bodyDb: -2, thumpDb: -21, hissDb: -25, hissMs: 90, fromHz: 9000, toHz: 1300, drive: 2.0, thumpMs: 80 },
    roll: { ms: 300, db: -30, ret: [[34, -19, 3400], [71, -24, 2400]] } },
};
// In the player's hands, at the ear: the whole sound with its echo. `both`: two barrels at once, a hair apart.
// Noise is luck: one roll of it is 2 dB thinner than the next. Each shot is made from four rolls and the fullest
// (by the hearing-weighted measure) is kept, so a gun is as loud at its peak as it can be and its three shots agree.
function earShot(name, v, both) {
  const G = GUNS[name], first = G.seed + v * 7 + (both ? 400 : 0);
  let best = null, bl = -1e9;
  for (let k = 0; k < 4; k++) {
    const seed = first + k * 1000, o = { ...G.o, seed, bark: G.bark[(v - 1) % 3] };
    let dry = gun(o);
    if (G.real !== undefined) dry = K.mix([[dry, 0, 0], [K.norm(K.shape(K.lp(K.hp(K.rate(K.cut(rec('guns/nri-cannon.mp3'), 157, 900), 1.15 + 0.03 * v), 70), 3200), 0.5, 60, 700), 0), PRE, G.real]]);
    if (G.cap !== undefined) dry = K.mix([[dry, 0, 0], K.onPeak(K.norm(K.shape(K.lp(K.rate(K.head(rec('ropes/bsb_199' + (v === 2 ? 8 : 7) + '.ogg'), 60, 0.3), [0.7, 0.72, 0.66][v - 1]), 7500), 0, 6, 55), 0), PRE + 0.4, G.cap)]);
    if (both) dry = K.sat(K.norm(K.mix([[dry, 0, 0], [gun({ ...o, seed: seed + 53, bark: o.bark * 0.93, crackDb: o.crackDb - 4 }), 10 + 2 * v, -1]]), 0), 2.0);
    const R = G.roll, returns = R.ret.map(([ms, db, hz], i) => [ms + jit(seed + i, ms * 0.1), db + (both ? 1 : 0), hz]);
    const wet = street(dry, { seed, rollMs: R.ms * (both ? 1.2 : 1), rollDb: R.db + (both ? 1.5 : 0), returns });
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

// a strike from a recording: from its onset, lenMs of the result at `rate`, dying over fallMs
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = K.cut(K.rate(K.head(rec(file), lenMs * r + 30, 2, 30), r), 0, lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
// a stretch of a recording as it is: fromMs for lenMs (of the result) at `rate`, fading in and out
function part(file, fromMs, lenMs, rate, inMs, outMs) { return K.norm(K.fade(K.cut(K.rate(K.cut(rec(file), fromMs, lenMs * rate + 10), rate), 0, lenMs), inMs, outMs), 0); }
const end = (x, lpHz, tailDb, hpHz, outMs) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 40), lpHz || 9500), tailDb || -48, PRE, 10), -1), 0, outMs || 15);
const cloth = (i, ms, rate) => K.norm(K.shape(K.lp(K.hp(K.rate(K.head(rec('kenney/cloth' + i + '.ogg'), ms * rate + 20, 2, 26), rate), 180), 5200), ms * 0.2, ms * 0.3, ms * 0.8), 0);
const grit = (seed, ms, a) => K.norm(K.shape(K.wobble(K.lp(K.hp(K.noise(ms, 'pink', seed), 1300), 7000), 0.85, 48, seed + 1), a || 8, ms * 0.25, ms * 0.8), 0);
// a guitar's string, as in the gold stars (wave-8-stings), at a pitch in Hz
function string(hz, lenMs, fallMs) { const src = K.hp(K.hp(rec('strings/gonze_string_d.flac'), 240), 240), one = (c) => { const r = hz / 293.2 * Math.pow(2, c / 1200); return K.cut(K.rate(K.cut(src, Math.max(0, K.onset(src, 24) - 2 * r), lenMs * r + 30), r), 0, lenMs); };
  return K.norm(K.fade(K.shape(K.mix([[one(-3), 0, 0], [one(4), 9, -4]], lenMs), 0, 60, fallMs), 0.5, 20), 0); }

// a note that is to ring is lifted again as it falls (wave-8-stings): dbPerSec for the first overMs, the strike untouched
const ring = (x, dbPerSec, overMs) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * K.lin(dbPerSec * Math.max(0, Math.min(i / K.SR, overMs / 1000) - 0.04)); return y; };

const SOUNDS = {
  // ================= the heavy revolver =================
  heavy_shot: { count: 3, make: (v) => earShot('heavy', v) },
  // Out of its leather: more leather than the six-shooter, and a hammer as big as a thumb, back in three slow clicks.
  heavy_draw: { count: 1, make() {
    return end(K.mix([[soft('kenney/beltHandle1.ogg', 230, 3600, 14), PRE, -8], [soft('kenney/handleSmallLeather2.ogg', 170, 3000, 10), PRE + 70, -10], [tick(0, 1.1), PRE + 160, -11], [tick(1, 0.98), PRE + 215, -9], [tick(2, 0.9), PRE + 268, -7], [fullCock(1, 0.74), PRE + 325, 0]]), 8500);
  } },
  // The hammer thumbed back after a shot: the six-shooter's four clicks, slower and lower: 0.14 s to the last.
  heavy_cock: { count: 3, make(v) {
    const r = K.rng(1960 + v), a = 42 + 5 * r(), b = a + 40 + 5 * r(), c = b + 44 + 6 * r();
    return end(K.mix([[tick(v, 1.12), PRE, -11], [tick(v + 1, 1.02), PRE + a, -9], [tick(v + 2, 0.93), PRE + b, -6], [fullCock(v, 0.72 + 0.04 * r()), PRE + c, 0]]), 8500);
  } },
  // The reload begun: the hammer to half cock, the gate open, the empties falling out all together (they are heavy: lower).
  heavy_open: { count: 1, make() {
    const L = [[soft('kenney/handleSmallLeather2.ogg', 110, 3500, 1), PRE, -16], [tick(1, 1.05), PRE + 70, -8], [tick(2, 0.9), PRE + 100, -5], [click('kenney/impactMetal_light_004.ogg', 46, 0.95, 450), PRE + 175, 0], [click(MED(4), 60, 0.95, 220), PRE + 175.2, -4]];
    [225, 246, 262, 285, 318].forEach((t, i) => L.push([knock(1970 + i, 'rubberduck/metal_hit_0' + [4, 5, 2][i % 3] + '.ogg', 0.78 - 0.035 * i), PRE + t, -12]));
    return end(K.mix(L), 9500);
  } },
  // One round in: six in order, each a shade higher, as the six-shooter's; a longer slide and a seat with weight.
  heavy_round: { count: 6, make(v) {
    const up = Math.pow(1.045, v - 1), r = K.rng(1980 + v);
    const seat = K.mix([[click(MED(1), 64, 0.78 * up, 220), 0, 0], [click(MED(4), 60, 0.72 * up, 160), 0.1, -4], [click('kenney/impactMetal_light_001.ogg', 26, 1.15 * up, 1200), 0.1, -10]]);
    return end(K.mix([[click('kenney/impactMetal_light_001.ogg', 11, 1.45 * up, 2200), PRE, -18], [slide(1990 + v, 74, 4600 * up, 1700 * up), PRE + 40, -13], [seat, PRE + 118, 0], [tick(v, 1.1 + 0.08 * r()), PRE + 186, -9]]), 8500);
  } },
  // The gate shut: the lowest click any gun of his has.
  heavy_gate: { count: 1, make() {
    return end(K.mix([[click('bsb/bsb_1235.ogg', 44, 0.64, 240), PRE, 0], [click(MED(0), 120, 0.55, 120), PRE + 0.2, -2], [click('rubberduck/metal_slam_01.ogg', 90, 0.8, 90), PRE + 0.4, -10], [tick(0, 1.0), PRE + 78, -14]]), 7500);
  } },
  heavy_dry: { count: 2, make(v) {
    return end(K.mix([[click('bsb/bsb_1236.ogg', 36, v === 1 ? 0.66 : 0.62, 220), PRE, 0], [click(MED(v === 1 ? 0 : 3), 90, 0.66, 150), PRE + 0.2, -3]]), 4800);
  } },
  // The blow with the barrel: the arm and a pound and a half of iron through the air (Robin's heavy swing from the
  // Survival game, lower) ...
  heavy_swing: { count: 2, make(v) {
    const a = K.norm(K.rate(rec('library/swing_f_1.wav'), [0.94, 0.86][v - 1]), 0), b = K.norm(K.rate(rec('library/swish_club_' + v + '.wav'), 0.9), 0);
    const at = PRE + 125;                    // the iron passes 0.125 s after the press; the blow lands at 0.15 (his `at`)
    return end(K.mix([[cloth(2 + v, 130, 1), PRE, -14], K.onPeak(a, at, 0), K.onPeak(b, at, -6)]), 6500, -40);
  } },
  // ... and a man: his club's hit, heavy (Robin's pick), and iron on it, dull: it is the barrel's flat side, not a bell.
  heavy_hit: { count: 3, make(v) {
    const body = K.norm(rec('library/heavyhit_club_v_' + v + '.wav'), 0), at = K.peakOf(body).ms;
    const iron = K.lp(click(MED([2, 0, 3][v - 1]), 46, 0.7, 300), 3200), bone = click('rubberduck/wood_hit_0' + [4, 7, 4][v - 1] + '.ogg', 30, [1.5, 1.6, 1.4][v - 1], 900);
    return end(K.mix([[body, PRE, 0], K.onPeak(iron, PRE + at, -7), K.onPeak(bone, PRE + at, -8)]), 7500, -44);
  } },

  // The same blow against stone, adobe or iron: the barrel rings short and dull, and a little of the wall comes off.
  heavy_stone: { count: 2, make(v) {
    const iron = click(MED([0, 3][v - 1]), 90, [0.78, 0.72][v - 1], 260), ring = K.lp(click('rubberduck/metal_hit_0' + [4, 5][v - 1] + '.ogg', 120, 0.62, 500), 3600), rock = K.lp(hit('stone/stone_' + [1, 5][v - 1] + '.flac', 130, 1.1, 100), 5000);
    return end(K.mix([[iron, PRE, 0], [ring, PRE + 0.2, -9], [rock, PRE, -4], [K.lp(grit(2380 + v, 170, 10), 5000), PRE + 30, -15]]), 8000, -44, 90, 40);
  } },

  // ================= two six-shooters =================
  // Both drawn at once, laid on Virgil, AD's clip: out of two leathers 0.03, round on the finger and into the palms 0.27, the
  // hammers back 0.34 and 0.38. The head is not trimmed.
  pair_draw: { count: 1, make() {
    const L = [[soft('kenney/handleSmallLeather.ogg', 130, 4500, 8), 12, -7], [soft('kenney/handleSmallLeather2.ogg', 140, 4000, 8), 30, -8], [K.shape(K.bp(K.wobble(K.noise(170, 'pink', 2140), 0.8, 16, 2141), 900, 0.9), 90, 30, 50), 105, -15]];
    const put = (x, ms, db) => L.push(K.onPeak(x, ms, db));
    [128, 176, 214, 244].forEach((t, i) => put(tick(i, 1.25 + 0.08 * i), t, -14 + i));
    put(K.lp(hit('flesh/slap_06.flac', 50, 0.8, 40), 2600), 270, -8); put(K.lp(hit('flesh/slap_02.flac', 50, 0.75, 40), 2400), 279, -9);
    put(fullCock(1, 1.0), 340, -1); put(fullCock(2, 0.93), 380, 0);
    return K.fade(K.norm(K.lp(K.hp(K.mix(L, 430), 60), 9500), -1), 0, 25);
  } },
  // The left hand's shot: your own six-shooter's three, a shade lower, so the ear counts two guns. The right hand's are
  // `revolver_shot` as they are.
  pair_left: { count: 3, make: (v) => K.norm(K.rate(K.load('out/wave-1-guns/revolver_shot_' + [2, 3, 1][v - 1] + '.wav'), 0.93), -1) },
  // Twelve rounds in one move, 3.2 s, laid on the moments of Virgil, AD's clip (assets\models\pair\pair.json, 2026-12-27), in
  // seconds from the start: both gates open 0.20 and 0.24, the empties out together 0.30, the right gun's six 1.03 to 1.53,
  // its gate 1.63, the left gun's six (the lower gun) 2.09 to 2.59, its gate 2.69, both spun on the finger and caught 2.98,
  // the hammers 3.10. The head is not trimmed: a time in the clip is that time in the file.
  pair_reload: { count: 1, make() {
    const r = K.rng(2100), L = [[soft('kenney/beltHandle2.ogg', 200, 3600, 10), 0, -13]], put = (x, ms, db) => L.push(K.onPeak(x, ms, db));
    [[70, 1.4], [98, 1.2], [112, 1.3], [140, 1.1]].forEach(([t, q], i) => put(tick(i, q), t, -10));
    put(click('kenney/impactMetal_light_004.ogg', 38, 1.25, 600), 200, -4); put(click('kenney/impactMetal_light_004.ogg', 38, 1.12, 600), 240, -4);
    for (let i = 0; i < 12; i++) put(knock(2110 + i, 'rubberduck/metal_hit_0' + [4, 5, 2][i % 3] + '.ogg', 1.0 - 0.02 * i + 0.05 * r()), 300 + i * 19 + (i ? 10 * r() : 0), (i ? -11 : -7) - (i % 3));
    for (let i = 0; i < 10; i++) put(K.norm(K.lp(knock(2130 + i, 'rubberduck/metal_hit_0' + [5, 4, 2][i % 3] + '.ogg', 0.8 + 0.2 * r()), 6500), 0), 560 + i * 34 + 50 * r(), -20 - 0.4 * i);   // they land
    // one gun: the hand to the belt, six rounds a tenth of a second apart, each a shade higher, and the gate
    const gun = (at, shut, q, seed) => {
      L.push([soft('kenney/handleSmallLeather2.ogg', 150, 3000, 14), at - 230, -17], [cloth(1 + seed % 4, 130, 1.1), at - 190, -19]);
      for (let i = 0; i < 6; i++) { const up = q * Math.pow(1.045, i), t = at + 100 * i, seat = K.mix([[click(MED(1), 46, up, 300), 0, 0], [click(MED(4), 38, 0.95 * up, 220), 0.1, -6]]);
        L.push([slide(seed + i, 34, 6000 * up, 2400 * up), t - 32, -18]); put(seat, t, -4 + 0.8 * (r() - 0.5)); put(tick(i, 1.4 * q), t + 48, -15); }
      put(K.mix([[click('bsb/bsb_1235.ogg', 36, 0.86 * q, 300), 0, 0], [click(MED(0), 80, 0.74 * q, 160), 0.2, -3]]), shut, -1.5);
    };
    gun(1030, 1630, 1, 2150); gun(2090, 2690, 0.9, 2170);
    // spun: the guard goes round his finger three times, quicker each time, and two grips slap into two palms
    [2768, 2838, 2892, 2934].forEach((t, i) => { put(tick(i, 1.25 + 0.08 * i), t, -15 + i); put(tick(i + 1, 1.12 + 0.08 * i), t + 9, -16 + i); });
    L.push([K.shape(K.bp(K.wobble(K.noise(230, 'pink', 2190), 0.8, 14, 2191), 900, 0.9), 120, 50, 60), 2750, -15]);
    put(K.lp(hit('flesh/slap_06.flac', 60, 0.75, 45), 2600), 2980, -7); put(K.lp(hit('flesh/slap_02.flac', 60, 0.7, 45), 2400), 2992, -8); put(tick(2, 0.95), 2982, -8);
    put(fullCock(1, 1.0), 3096, -0.5); put(fullCock(2, 0.93), 3114, 0);
    return K.fade(K.norm(K.lp(K.hp(K.mix(L, 3200), 90), 9500), -1), 0, 30);
  } },

  // ================= the lady's pistol =================
  derringer_shot: { count: 3, make: (v) => earShot('derringer', v) },
  // Out of a sleeve: a breath of cloth and one tiny click. Almost nothing.
  derringer_draw: { count: 1, make: () => end(K.mix([[cloth(1, 130, 1.25), PRE, 0], [tick(1, 1.75, 1800), PRE + 128, -5]]), 7500) },
  derringer_dry: { count: 2, make: (v) => end(K.mix([[tick(v, 1.5, 900), PRE, 0], [click('kenney/impactMetal_light_00' + v + '.ogg', 30, 1.5, 800), PRE + 0.2, -7]]), 7000) },
  // The barrels tipped up on their hinge and the two little cases picked out; two rounds; shut. Three files: 1.1 s is a
  // clip of Virgil, AD's, and the moments are his.
  derringer_open: { count: 1, make: () => end(K.mix([[tick(0, 1.7, 1500), PRE, -5], [click('kenney/impactMetal_light_004.ogg', 34, 1.7, 900), PRE + 42, 0], [knock(2201, 'rubberduck/metal_hit_04.ogg', 1.25), PRE + 150, -9], [knock(2202, 'rubberduck/metal_hit_05.ogg', 1.18), PRE + 196, -10]]), 10000) },
  derringer_round: { count: 2, make: (v) => end(K.mix([[slide(2210 + v, 26, 7000, 3600), PRE, -14], [click('kenney/impactMetal_light_001.ogg', 26, 1.7 + 0.12 * v, 1200), PRE + 34, 0], [click(MED(1), 24, 1.7, 700), PRE + 34.2, -8]]), 10000) },
  derringer_shut: { count: 1, make: () => end(K.mix([[click('bsb/bsb_1236.ogg', 26, 1.4, 700), PRE, 0], [click(MED(3), 40, 1.5, 500), PRE + 0.2, -5], [tick(2, 1.6, 1500), PRE + 52, -11]]), 9000) },

  // ================= dynamite in his own hand =================
  // A stick out of the belt: his coat, and the waxed paper of it against the others.
  dynamite_draw: { count: 1, make() {
    const paper = K.norm(K.shape(K.lp(K.hp(K.head(rec('kenney/bookFlip2.ogg'), 190, 2, 26), 600), 5200), 15, 50, 150), 0);
    return end(K.mix([[cloth(2, 170, 0.95), PRE, -2], [paper, PRE + 70, -4], [K.lp(hit('kenney/bookPlace1.ogg', 90, 1.25, 70), 2600), PRE + 210, 0]]), 6000, -42, 90, 40);
  } },
  // The fuse catching, from the press (the name is older than the clip: there is no match). A lit cigar in his left hand touches the
  // fuse 0.10 s after the press (Virgil, AD's `light`): a sleeve, a small spit of powder, and the wick takes over; dynamite_fuse
  // comes under it from 0.25 s. The head is not trimmed.
  dynamite_match: { count: 2, make(v) {
    const AT = 100, r = K.rng(2240 + v), wick = K.hp(part('boss/bsb_1308.ogg', [5400, 6900][v - 1], 520, 1, 60, 230), 700);
    const spit = K.norm(K.shape(K.hp(K.cut(rec('boss/bsb_1308.ogg'), [6100, 7400][v - 1], 170), 900), 1.5, 25, 130), 0), front = K.norm(K.shape(K.bp(K.noise(40, 'white', 2242 + v), 3200, 0.8), 0.6, 4, 26), 0);
    const L = [[cloth(1 + v, 120, 1.1), 0, -17], [wick, AT - 10, -9], [spit, AT - 1, -3], K.onPeak(front, AT, 0)];
    for (let i = 0; i < 4; i++) L.push([K.norm(K.shape(K.hp(K.noise(9, 'white', 2250 + 7 * v + i), 1800), 0.3, 1, 7), 0), AT + 22 + 38 * i + 24 * r(), -8 - 2 * i]);
    return K.fade(K.norm(K.lp(K.peak(K.loshelf(K.hp(K.mix(L, 620), 200), 2400, 8), 1100, 4, 0.8), 6800), -1), 0, 60);   // the wick's own colour, as in dynamite_fuse
  } },
  // The fuse a foot from his face: a loop of 2.0 s. Another recording than the one Varn's stick has, nearer and drier, with the
  // small spits kept, and quiet: it is the wait that is loud.
  dynamite_fuse: { count: 1, loop: true, make() {
    const n = 2000, x = 260, src = K.cut(rec('boss/bsb_1308.ogg'), 5200, n + x), y = new Float32Array(K.n(n)), m = K.n(x);
    for (let i = 0; i < y.length; i++) y[i] = src[i + m] || 0;
    for (let i = 0; i < m; i++) { const k = i / m, o = y.length - m + i; y[o] = src[o + m] * Math.cos(k * Math.PI / 2) + src[i] * Math.sin(k * Math.PI / 2); }
    return K.lp(K.peak(K.loshelf(K.hp(y, 260), 2400, 9), 1100, 4, 0.8), 7500);
  } },
  // Thrown: his arm, the coat, and the stick turning over as it goes, the fuse with it.
  dynamite_throw: { count: 2, make(v) {
    const arm = K.norm(K.fade(K.cut(K.rate(rec('library/axe_throw_a_' + [1, 3][v - 1] + '.wav'), [0.88, 0.82][v - 1]), [0, 95][v - 1], 220), 12, 50), 0), at = K.peakOf(arm).ms;
    const L = [[cloth(v, 150, 0.95), PRE, -9], [arm, PRE, 0]];
    for (let i = 0; i < 3; i++) L.push([K.shape(K.lp(K.hp(part('boss/bsb_1308.ogg', 3000 + 300 * i, 90, 1, 30, 40), 700), 5200 - 1300 * i), 20, 10, 80), PRE + at + 60 + i * 95, -13 - 5 * i]);
    return end(K.mix(L), 7500, -42);
  } },
  // Laid down: paper and sawdust on the ground, a small dull knock, and his hand leaves it.
  dynamite_lay: { count: 2, make(v) {
    return end(K.mix([[K.lp(hit('kenney/bookPlace' + v + '.ogg', 150, 0.9, 120), 3200), PRE, 0], [K.lp(hit('kenney/impactSoft_heavy_00' + [1, 3][v - 1] + '.ogg', 140, 1.3, 110), 900), PRE + 1, -4], [grit(2250 + v, 160, 20), PRE + 14, -16], [cloth(3, 120, 1.1), PRE + 120, -17]]), 6000, -42);
  } },

  // ================= the lasso =================
  // The coil off his belt: leather, the rope's rounds rubbing on each other, and it hangs in his hand.
  lasso_draw: { count: 1, make() {
    const rub = part('ropes/bsb_1818.ogg', 420, 200, 0.9, 40, 90), sag = K.lp(part('ropes/bsb_3421.ogg', 740, 150, 0.8, 8, 90), 4500);
    return end(K.mix([[soft('kenney/handleSmallLeather2.ogg', 150, 3400, 10), PRE, -6], [rub, PRE + 50, -4], [sag, PRE + 200, 0], [cloth(1, 150, 0.9), PRE + 190, -5]]), 6500, -42, 100, 40);
  } },
  // The loop round once over his head: a real rope swung (BigSoundBank's whoosh made with a long rope), quick, because the loop
  // leaves his hand 0.18 s after the press: past his ear at 0.10 s, and the throw's own sound takes over.
  lasso_whirl: { count: 2, make(v) {
    const x = part('ropes/bsb_1795.ogg', 235, 200, [1.3, 1.42][v - 1], 25, 60);
    return end(K.mix([[cloth(4, 90, 1.1), PRE, -13], K.onPeak(x, PRE + 98, 0)]), 6500, -36, 90, 40);
  } },
  // Let go: the biggest round of all, on its way out at once.
  lasso_throw: { count: 2, make(v) {
    const go = part('ropes/bsb_1796.ogg', 250, 300, [1.35, 1.46][v - 1], 12, 130), hand = part('ropes/bsb_1820.ogg', 640, 200, 1.25, 20, 100);
    return end(K.mix([[go, PRE, 0], [hand, PRE + 70, -8]]), 7500, -40, 90, 60);
  } },
  // The rope running out through his hand while the loop flies: it reaches 13 m in 0.5 s. Stop it (0.05 s) when the loop lands.
  lasso_run: { count: 2, make(v) {
    const x = part('ropes/bsb_18' + [18, 19][v - 1] + '.ogg', [620, 320][v - 1], 560, 1.15, 40, 160);
    return end(K.mix([[x, PRE, 0], [K.hp(part('ropes/bsb_1820.ogg', 300, 520, 1.3, 50, 180), 1200), PRE + 10, -6]]), 7500, -42, 120, 60);
  } },
  // It has a man: the loop slaps round his coat, runs shut, and bites.
  lasso_man: { count: 2, make(v) {
    const slap = K.lp(hit('flesh/slap_0' + [2, 6][v - 1] + '.flac', 90, 0.8, 70), 3000), zip = part('ropes/bsb_1820.ogg', [700, 560][v - 1], 170, 1.7, 15, 40), bite = part('ropes/bsb_342' + [5, 1][v - 1] + '.ogg', [40, 740][v - 1], 240, 0.85, 4, 120);
    return end(K.mix([[slap, PRE, 0], [cloth(v, 160, 0.9), PRE, -5], [zip, PRE + 45, -5], [bite, PRE + 195, -4]]), 7000, -42, 90, 50);
  } },
  // It has a post or a beam: rope on wood, the wood's own knock, and it draws tight.
  lasso_wood: { count: 2, make(v) {
    const zip = part('ropes/bsb_1820.ogg', [560, 700][v - 1], 150, 1.6, 12, 40), bite = part('ropes/bsb_342' + [1, 5][v - 1] + '.ogg', [740, 40][v - 1], 260, 0.75, 4, 130);
    return end(K.mix([[hit('rubberduck/wood_hit_0' + [3, 1][v - 1] + '.ogg', 150, 0.95, 120), PRE, 0], [K.lp(hit('flesh/slap_0' + [6, 2][v - 1] + '.flac', 60, 1.0, 45), 4000), PRE, -6], [zip, PRE + 50, -6], [bite, PRE + 190, -4]]), 7500, -42, 90, 50);
  } },
  // He pulls: the rope snaps straight, and creaks with all that hangs on it.
  lasso_pull: { count: 2, make(v) {
    const snap = K.lp(hit('ropes/bsb_3424.ogg', 90, 0.6, 70), 5000), thud = K.lp(hit('kenney/impactSoft_heavy_00' + [0, 2][v - 1] + '.ogg', 160, 1.0, 130), 500);
    const creak = part('ropes/bsb_342' + [3, 2][v - 1] + '.ogg', [1100, 500][v - 1], 520, 0.72, 12, 220), twist = K.lp(part('ropes/bsb_3420.ogg', 230, 420, 0.6, 20, 200), 4500);
    return end(K.mix([[snap, PRE, -1], [thud, PRE, -7], [creak, PRE + 25, 0], [twist, PRE + 60, -4], [cloth(1 + v, 170, 0.9), PRE, -8]]), 6500, -42, 70, 60);
  } },
  // It has nothing: the loop falls in the dust, two soft slaps, and the slack after it.
  lasso_miss: { count: 2, make(v) {
    const lay = (i, q) => K.lp(hit('kenney/impactSoft_heavy_00' + i + '.ogg', 120, q, 90), 1500), flop = (i, q) => K.lp(hit('kenney/cloth' + i + '.ogg', 110, q, 80), 3600);
    return end(K.mix([[lay([2, 4][v - 1], 1.5), PRE, -6], [flop(2, 0.9), PRE, 0], [grit(2300 + v, 220, 6), PRE + 4, -6], [lay([4, 2][v - 1], 1.7), PRE + 95 + 12 * v, -11], [flop(3, 1), PRE + 95 + 12 * v, -5], [K.lp(part('ropes/bsb_1819.ogg', 1000, 230, 1.1, 40, 150), 4000), PRE + 170, -15]]), 6500, -42, 60, 50);
  } },

  // ================= a man pulled off his feet (placed at him) =================
  // The rope takes him: a grunt with no voice left behind it. Not a cry: his friends do not always hear. His body in the dirt is
  // `outlaw_fall` (or `_wood`, `_hard`), when the picture lands him.
  outlaw_pulled: { count: 3, make(v) {
    const g = K.head(rec('yell/' + ['3grunt3', '3grunt5', '3grunt1'][v - 1] + '.flac'), 260, 1, 30), grunt = K.norm(K.lp(K.shape(K.rate(g, [0.98, 1.04, 0.94][v - 1]), 0, 70, 150), 3200), 0);
    const out = K.rate(K.cut(rec('bsb/bsb_1103.ogg'), [9850, 19750, 21120][v - 1], 360), 1.05), breath = K.norm(K.shape(K.lp(K.hp(out, 250), 4200), 20, 80, 260), 0);
    return end(K.mix([[grunt, PRE, 0], [breath, PRE + 95, -6], [cloth(v, 170, 0.9), PRE, -9]]), 6500, -42);
  } },
  // Dragged over the ground at the rope's end, 1.4 s at the most: his coat and his heels in the dirt. It goes with him; stop it (0.1 s)
  // when the rope lets him lie.
  outlaw_dragged: { count: 2, make(v) {
    const n = 1450, rub = K.shape(K.wobble(K.lp(K.hp(K.noise(n, 'pink', 2360 + v), 380), 3200), 0.7, 9, 2364 + v), 60, 1000, 900), sand = K.wobble(K.lp(K.hp(K.noise(n, 'white', 2370 + v), 2400), 6500), 0.95, 34, 2374 + v);
    const L = [[K.norm(rub, 0), PRE, -3], [K.norm(K.shape(sand, 60, 900, 900), 0), PRE, -13]];
    [40, 330, 700, 1010].forEach((t, i) => L.push([K.lp(hit('kenney/impactSoft_heavy_00' + ((i + v) % 5) + '.ogg', 150, 0.9 + 0.08 * i, 120), 1100), PRE + t + 40 * v, -3 - 2.5 * i], [cloth(1 + (i + v) % 4, 190, 0.8), PRE + t + 60, -8 - 2 * i]));
    return end(K.mix(L, n + 60), 6000, -44, 70, 180);
  } },
  // He gets up again, 1.0 s: a hand in the grit, a knee, a boot, and a breath through his teeth.
  outlaw_rise: { count: 2, make(v) {
    const boot = (i, q) => K.lp(hit('kenney/footstep0' + i + '.ogg', 150, q, 120), 4200);
    const br = K.norm(K.shape(K.lp(K.hp(K.cut(rec('bsb/bsb_1103.ogg'), [9850, 21120][v - 1], 520), 300), 3800), 60, 160, 420), 0);
    return end(K.mix([[grit(2330 + v, 260, 60), PRE, -7], [cloth(1 + v, 240, 0.85), PRE + 90, -5], [boot(2, 0.8), PRE + 420, -4], [grit(2334 + v, 180, 20), PRE + 420, -9], [br, PRE + 480, -6], [boot([8, 3][v - 1], 0.86), PRE + 860, 0], [cloth(4, 200, 0.95), PRE + 800, -8], [grit(2338 + v, 120, 6), PRE + 866, -12]]), 6000, -44, 60, 50);
  } },

  // ================= a weapon found for the first time (his for good) =================
  // Warmer than picking up rounds: leather, the weight of it coming into his hand, the hammer let down slowly, and two low
  // strings of the gold stars' guitar under it, home on D. The stars ring high and quick; this one is low and stays.
  weapon_found: { count: 1, make() {
    const low = K.norm(K.lp(K.peak(string(146.83, 2300, 5000), 146.83, 2, 1.4), 3000), 0), up = K.norm(K.lp(ring(string(220, 2100, 4500), 10, 900), 3800), 0), warm = K.norm(K.lp(ring(string(369.99, 1900, 4000), 14, 900), 4600), 0);
    return end(K.mix([[soft('kenney/handleSmallLeather.ogg', 190, 3800, 12), PRE, -10], [click(MED(2), 90, 0.8, 200), PRE + 120, -9], [tick(1, 1.0), PRE + 250, -15], [low, PRE + 150, -1], [up, PRE + 300, -1], [warm, PRE + 450, 0]], 2300), 8000, -46, 70, 500);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.loop ? K.norm(s.make(v), -1) : s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log((name + '_' + v).padEnd(18) + (x.length / 48000).toFixed(2) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0).padStart(4) + ' ms  loud ' + K.loud(x).toFixed(1) + '  ' + K.envLine(x, x.length / 48 / 50)); }
}
