#!/usr/bin/env node
// Wave 2, the guns: the repeater, the coach gun, the sawn-off, the buffalo rifle and the knife (Hank, SD, 2026-12-24;
// all "mine" until Robin has heard them). Robin, 2026-12-24, in Virgil, AD's chat: "add more guns, like * shotgun *
// sawn off shotgun * rifle * sniper (aim with right click) * knife (throw with right click)".
//   node sfx\wave-2-guns\build.js [name ...]     writes work\sfx\wave-2-guns\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// No gun recording is on this PC yet, so the four shots are the six-shooter's family: a real whip's crack on the front,
// dense noise shaped as a blast, a real low tom and a gliding tone as the thump, powder hiss, and the place answering
// with a slice of real thunder in its roll. What makes each gun its own is in GUNS below: how high it barks, how long
// the blast lasts, how much thump, how harsh, and how long and from how far the echo comes back.
// The iron is cut from recordings of real metal and wood (Kenney, rubberduck, a rat trap's snap), as the six-shooter's.
// The knife is the library's: Robin's picks from the Survival game (the seax's swish, the thrown axe, the stab, the
// axe on wood), re-cut for a bowie knife. Origins and licences: sfx\ref\README.md.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-2-guns';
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
  // the repeater, a lever rifle: a long barrel, so a sharp, tight crack with less boom, and an echo that carries
  rifle: { seed: 1100, sat: 1.35, bark: [760, 800, 730], o: { bodyMs: 78, crackDb: 0, bodyDb: -1.5, thumpDb: -16.5, hissDb: -20, fromHz: 11000, toHz: 1100, drive: 2.4 },
    roll: { ms: 1500, db: -20, ret: [[70, -15, 4200], [128, -17, 3200], [236, -20, 2300], [390, -23, 1500], [610, -27, 1000]] }, farLp: 1750 },
  // the coach gun, one barrel: a wide, low boom with a long blast and a lot of powder; less crack than any other
  shotgun: { seed: 1300, sat: 1.3, bark: [350, 372, 335], o: { bodyMs: 150, crackDb: -3, bodyDb: -2, thumpDb: -9, hissDb: -15, hissMs: 260, toHz: 480, drive: 2.6, thumpMs: 190, tomRate: 0.52, toneFrom: 105, toneTo: 40 },
    roll: { ms: 1250, db: -19.5, ret: [[50, -14, 3000], [96, -17, 2200], [170, -20, 1600], [262, -24, 1100]] }, farLp: 1250 },
  // the sawn-off: the same shell out of half the barrel: higher, harsher and pushed harder, the powder still burning
  // as it leaves; the blast goes wide, so the nearest walls answer at once and loud
  sawnoff: { seed: 1500, bark: [455, 480, 435], o: { bodyMs: 115, crackDb: -1, thumpDb: -11.5, hissDb: -12, hissMs: 280, fromHz: 12000, toHz: 800, drive: 3.2, harsh: 6 },
    roll: { ms: 950, db: -18.5, ret: [[38, -12, 3800], [77, -15, 3000], [140, -19, 2100], [220, -23, 1400]] }, farLp: 1500 },
  // the buffalo rifle (the game's sniper): a great deal of powder behind a heavy ball: the deepest and longest boom, a
  // hard crack on it, and a long roll that comes back late, from the hills and not from the street
  sniper: { seed: 1700, sat: 1.5, bark: [290, 305, 278], o: { bodyMs: 210, crackDb: -1, bodyDb: -1.5, thumpDb: -6.5, hissDb: -16, hissMs: 300, toHz: 420, drive: 3.0, thumpMs: 260, tomRate: 0.45, toneFrom: 95, toneTo: 34 },
    roll: { ms: 2500, db: -16, ret: [[120, -12, 2600], [255, -14, 2000], [470, -16.5, 1500], [780, -19, 1100], [1150, -22, 800]] }, farLp: 1100 },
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
    if (both) dry = K.sat(K.norm(K.mix([[dry, 0, 0], [gun({ ...o, seed: seed + 53, bark: o.bark * 0.93, crackDb: o.crackDb - 4 }), 10 + 2 * v, -1]]), 0), 2.0);
    const R = G.roll, returns = R.ret.map(([ms, db, hz], i) => [ms + jit(seed + i, ms * 0.1), db + (both ? 1 : 0), hz]);
    const wet = street(dry, { seed, rollMs: R.ms * (both ? 1.2 : 1), rollDb: R.db + (both ? 1.5 : 0), returns });
    const x = finish(K.sat(K.mix([[dry, 0, 0], [wet, 0, 0]]), G.sat || 1.15)), l = K.loud(x);
    if (l > bl) { bl = l; best = x; }
  }
  return best;
}
// An outlaw's, close (up to about 20 m): the same gun, not at the ear: less crack and thump, a short echo.
function nearShot(name, v) {
  const G = GUNS[name], seed = G.seed + 200 + v * 3;
  const o = { ...G.o, seed, bark: G.bark[(v - 1) % 3] * 0.98, crackDb: G.o.crackDb - 2, thumpDb: G.o.thumpDb - 3.5, hissDb: G.o.hissDb - 4 };
  const dry = gun(o), R = G.roll;
  const wet = street(dry, { seed, rollMs: R.ms * 0.55, rollDb: R.db - 3, returns: R.ret.slice(0, 3).map(([ms, db, hz], i) => [ms * 0.8 + jit(seed + i, 6), db - 1, hz * 0.9]) });
  return finish(K.sat(K.mix([[dry, 0, 0], [wet, 0, 0]]), 1.1), 9000);
}
// The same gun across the town (from about 60 m): the crack is gone, a dull thump, and the echoes are most of it.
function farShot(name, v) {
  const G = GUNS[name], seed = G.seed + 300 + v * 3, lpHz = G.farLp;
  const raw = gun({ ...G.o, seed, bark: G.bark[(v - 1) % 3] * 0.96, bodyMs: G.o.bodyMs * 1.15, crackDb: -14, thumpDb: G.o.thumpDb + 3.5, hissDb: -40 });
  const dry = K.shape(K.lp(K.lp(K.hp(raw, 70), lpHz * 0.77), lpHz), 3, 400, 200);
  const R = G.roll, returns = R.ret.slice(0, 4).map(([ms, db, hz], i) => [ms * 1.75 + jit(seed + i, 14), -9 - 2.6 * i, Math.min(1500, hz * 0.4)]);
  const wet = street(dry, { seed, rollMs: R.ms * 1.3, rollDb: -15, fromHz: lpHz * 0.82, toHz: 320, returns });
  return finish(K.lp(K.mix([[dry, 0, 0], [wet, 0, 0]]), lpHz * 1.3), 5000);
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

// The repeater's lever. Down: the lever leaves the stock, the bolt runs back over the hammer and cocks it, the lever
// stops at the bottom of its swing (the loudest moment, 0.064 s in), the empty case is thrown up and out.
function leverDown(v, rate, noCase) {       // noCase: nothing in the chamber to throw out (the lever worked on the draw)
  const r = K.rng(600 + v);
  const L = [[tick(v, 1.25 * rate), PRE, -10], [slide(610 + v, 42, 5200, 2200), PRE + 14, -17], [tick(v + 1, 1.1 * rate), PRE + 38 + 3 * r(), -8],
    [K.mix([[click('bsb/bsb_1236.ogg', 30, 0.95 * rate, 350), 0, 0], [click(MED(v + 1), 70, 0.9 * rate, 200), 0.2, -3]]), PRE + 62 - 0.8, 0]];
  if (!noCase) L.push([knock(620 + v, 'rubberduck/metal_hit_0' + [5, 4, 2][(v - 1) % 3] + '.ogg', 0.86 + 0.05 * r()), PRE + 84 + 5 * r(), -13]);
  return K.mix(L);
}
// Home: the bolt runs forward with a round before it, the round goes into the chamber, the lever shuts against the
// stock: lower and firmer than the way down (the loudest moment, 0.072 s in). The answer to "down".
function leverUp(v, rate) {
  const r = K.rng(640 + v);
  return K.mix([[slide(650 + v, 48, 2000, 4600), PRE, -16], [click(MED(v), 40, 1.15 * rate, 400), PRE + 44 + 3 * r(), -9],
    [K.mix([[click('bsb/bsb_1235.ogg', 34, 0.9 * rate, 300), 0, 0], [click(MED(v + 2), 90, 0.78 * rate, 160), 0.2, -3], [click(WOOD([1, 3, 0][(v - 1) % 3]), 55, 1.3, 250), 0.3, -11]]), PRE + 70 - 0.8, 0]]);
}
// a hand's small cloth rip and wet for the knife
const rip = (v) => K.norm(K.shape(K.hp(K.rate(K.head(rec('kenney/cloth' + [1, 2, 4][(v - 1) % 3] + '.ogg'), 110, 0.5, 20), 1.5), 900), 0.5, 10, 60), 0);

const SOUNDS = {
  // ================= the repeater (the game's `rifle`) =================
  rifle_shot: { count: 3, make: (v) => earShot('rifle', v) },
  rifle_near: { count: 3, make: (v) => nearShot('rifle', v) },
  rifle_far: { count: 3, make: (v) => farShot('rifle', v) },
  // The lever, in two sounds so the game lays each where the hand is (Virgil, AD's `fire`, 2026-12-24: down 0.165 s
  // after the shot, home 0.315 s). Down is the higher, home the lower: a question and its answer after every shot.
  rifle_lever_down: { count: 3, make: (v) => finish(leverDown(v, 1), 10000) },
  rifle_lever_up: { count: 3, make: (v) => finish(leverUp(v, 1), 9500) },
  // The reload begun (`reloadStart`, 0.64 s; Virgil, AD: ready at 0.45): the rifle rolled over so the gate faces
  // you, cloth and leather all the way round, and the gun settling in the hand at 0.45 (the loudest moment).
  rifle_start: { count: 1, make() {
    const roll = K.norm(K.shape(K.head(rec('kenney/handleSmallLeather2.ogg'), 200, 0, 20), 0.5, 80, 200), 0);
    return finish(K.mix([[soft('kenney/cloth3.ogg', 300, 5000, 10), PRE, -8], [roll, PRE + 170, -6], [click(WOOD(1), 70, 1.15, 180), PRE + 448, 0], [tick(1, 1.2), PRE + 508, -9]]), 8000);
  } },
  // A round through the gate in the rifle's side (`reloadRound`): the nose pushes the gate in, brass runs down the
  // tube, the gate springs shut behind the rim: the seat, 0.108 s in, as the six-shooter's round (Virgil, AD's moment).
  // Four at random: a tube of twelve is too long to count by ear.
  rifle_round: { count: 4, make(v) {
    const r = K.rng(700 + v), up = [1, 1.04, 0.97, 1.07][v - 1];
    const seat = K.mix([[click('bsb/bsb_1236.ogg', 26, 1.22 * up, 500), 0, -1], [click(MED(v + 3), 45, 1.12 * up, 300), 0.1, 0],
      [K.norm(K.shape(K.head(rec('rubberduck/metal_spring_01.ogg'), 45, 0.5), 1, 4, 50), 0), 2, -15]]);
    return finish(K.mix([[click('kenney/impactMetal_light_00' + [1, 4, 2, 0][v - 1] + '.ogg', 10, 1.7 * up, 2500), PRE, -16],
      [slide(710 + v, 62, 5200 * up, 2000 * up), PRE + 40 + 5 * r(), -14], [seat, PRE + 108 - 0.8, 0]]), 9500);
  } },
  // The reload over (`reloadEnd`, 0.30 s; Virgil, AD: "the hand passes the loading gate and it snaps shut" at 0.06,
  // "the hand comes home on the wood at 0.20", the lever is NOT worked). Two beats: the gate's small bright brass
  // snap, and 0.14 s after it the palm taking the fore-end (the loudest moment): wood, a soft weight under it, the
  // iron answering small. Cloth under both as the rifle rolls back.
  rifle_end: { count: 1, make() {
    const palm = K.norm(K.shape(K.hp(K.lp(K.head(rec('kenney/impactSoft_heavy_001.ogg'), 90, 0.5), 2400), 160), 0.5, 15, 90), 0);
    const gate = K.mix([[click('bsb/bsb_1236.ogg', 22, 1.4, 900), 0, 0], [click('kenney/impactMetal_light_002.ogg', 26, 1.7, 2500), 0.1, -4],
      [K.norm(K.shape(K.head(rec('rubberduck/metal_spring_01.ogg'), 40, 0.5), 1, 4, 40), 0), 1.5, -14]]);
    return finish(K.mix([[soft('kenney/cloth1.ogg', 170, 5000, 10), PRE, -9], [gate, PRE + 56 - 0.8, -3], [palm, PRE + 195, -8], [click(WOOD(3), 80, 1.1, 220), PRE + 196, 0], [tick(2, 1.25), PRE + 234, -11]]), 9500);
  } },
  // The rifle coming up (`weapon`, the clip 0.42 s; Virgil, AD: the lever is worked as it comes, down at 0.16, home
  // at 0.27): cloth, a hand taking the wood, and the lever once with no case to throw out: a round under the hammer.
  // The loudest moment is the lever home. The file starts with the clip.
  rifle_draw: { count: 1, make() {
    return finish(K.mix([[soft('kenney/cloth2.ogg', 170, 4500, 12), PRE, -9], [click(WOOD(3), 70, 1.05, 150), PRE + 70, -7],
      [leverDown(3, 1.06, true), 157 - 62, -3.5], [leverUp(2, 1.03), 267 - 70, 0]]), 9500);
  } },
  // After an empty click (`dry`; Virgil, AD: "The lever goes only a third of the way, to look, then shut", down at
  // 0.20, shut at 0.30; "A quieter lever would fit"): the lever let down a little, no stop at the bottom and no case,
  // and shut again 0.10 s after (the loudest moment), lighter than the lever after a shot.
  rifle_dry_lever: { count: 2, make(v) {
    const shut = K.mix([[click('bsb/bsb_1235.ogg', 28, 1.0, 400), 0, 0], [click(MED(v + 2), 60, 0.9, 220), 0.2, -5], [click(WOOD(v === 1 ? 1 : 3), 40, 1.4, 300), 0.3, -12]]);
    return finish(K.mix([[tick(v, 1.2), PRE, -6], [slide(660 + v, 30, 4800, 2600), PRE + 6, -16], [slide(670 + v, 26, 2400, 4200), PRE + 64, -18], [shut, PRE + 100 - 0.8, 0]]), 9500);
  } },
  // The hammer on an empty chamber (`dry`): a flat clack, heavier than the six-shooter's, the wood in it.
  rifle_dry: { count: 2, make(v) {
    return finish(K.mix([[click('bsb/bsb_1236.ogg', 30, v === 1 ? 0.76 : 0.72, 250), PRE, 0], [click(MED(v === 1 ? 3 : 0), 80, 0.74, 160), PRE + 0.2, -3], [click(WOOD(v === 1 ? 2 : 4), 50, 1.5, 300), PRE + 0.4, -13]]), 5000);
  } },
  // To the shoulder (Mouse 2 held, 0.16 s): cloth, and the butt set into the shoulder. Quiet: it is pressed often.
  rifle_aim: { count: 2, make(v) {
    const butt = K.norm(K.shape(K.hp(K.lp(K.head(rec('kenney/impactSoft_heavy_00' + (v === 1 ? 1 : 3) + '.ogg'), 90, 0.5), 2200), 180), 0.5, 15, 90), 0);
    return finish(K.mix([[soft('kenney/cloth' + (v === 1 ? 1 : 4) + '.ogg', 150, 5000), PRE, 0], [butt, PRE + 105, -7], [click(WOOD(v === 1 ? 0 : 2), 40, 1.4, 300), PRE + 106, -6]]), 7000);
  } },

  // ================= the coach gun (the game's `shotgun`) =================
  shotgun_shot: { count: 3, make: (v) => earShot('shotgun', v) },
  shotgun_both: { count: 2, make: (v) => earShot('shotgun', v, true) },        // Mouse 2, both barrels at once
  shotgun_near: { count: 3, make: (v) => nearShot('shotgun', v) },
  shotgun_far: { count: 3, make: (v) => farShot('shotgun', v) },
  // Broken open (`reloadStart`): the top lever thumbed over, the lugs let go, the barrels drop on their stop (the
  // loudest moment), the empties drawn out 0.10 s after. TWO FILES BY COUNT: file k for k empty shells (Virgil, AD,
  // 2026-12-24: opens 0.15 s, the shells out 0.25 s).
  shotgun_open: { count: 2, make(k) {
    const r = K.rng(800 + k);
    const L = [[tick(2, 1.0), PRE, -8], [click(MED(4), 30, 1.25, 500), PRE + 62, -9], [clack(1, 0.66, { snap: 'bsb/bsb_1236.ogg', weight: -5, wood: -9 }), PRE + 150 - 0.8, 0]];
    for (let i = 0; i < k; i++) L.push([hull(0.95 - 0.07 * i), PRE + 250 + 34 * i + 4 * r(), -9 - i]);
    return finish(K.mix(L), 9000);
  } },
  // A shell dropped into a barrel: brass and paper down the tube, a hollow seat (0.06 s in). TWO FILES IN ORDER: the
  // second a little higher (Virgil, AD's `reload`: one at 0.60, the other at 0.75; `reloadOne`: file 1 alone).
  shotgun_shell: { count: 2, make(v) {
    const up = v === 1 ? 1 : 1.06;
    const seat = K.mix([[click('rubberduck/misc_15.ogg', 55, 0.84 * up, 120), 0, 0], [click(MED(2), 60, 0.68 * up, 150), 0.2, -6], [click('rubberduck/metal_hit_04.ogg', 26, 0.62 * up, 1800), 0.2, -14]]);
    return finish(K.mix([[slide(820 + v, 55, 2600 * up, 900 * up), PRE, -13], [seat, PRE + 60 - 0.8, 0]]), 7000);
  } },
  // Snapped shut: the heaviest and firmest clack in the game, steel and wood, and the top lever springing home after.
  shotgun_shut: { count: 2, make: (v) => finish(K.mix([[clack(v, 0.66, { weight: -4, wood: -9, ring: 160 }), PRE, 0], [tick(v, 1.1), PRE + 46 + 4 * v, -12]]), 8000) },
  // The two hammers thumbed back in one move of the thumb (Virgil, AD, 2026-12-24: "Both hammers go in one move"):
  // two heavy clicks 0.04 s apart, the second the loudest moment: "ready".
  shotgun_cock: { count: 2, make(v) {
    const gap = 36 + 5 * v;
    return finish(K.mix([[tick(v, 1.15), PRE, -11], [fullCock(v, 0.82), PRE + 30, -1.5], [fullCock(v + 1, 0.77), PRE + 30 + gap, 0]]), 9000);
  } },
  // The coach gun coming up (`weapon`, the clip 0.42 s; Virgil, AD: the hammers back at 0.24): cloth, a hand on the
  // fore-end, the two hammers in one move (0.20 and 0.24 s in). The file starts with the clip.
  shotgun_draw: { count: 1, make() {
    return finish(K.mix([[soft('kenney/cloth4.ogg', 170, 4500, 12), PRE, -9], [click(WOOD(2), 80, 0.95, 140), PRE + 80, -5], [fullCock(1, 0.82), PRE + 196, -1.5], [fullCock(2, 0.77), PRE + 236, 0]]), 9000);
  } },
  // A hammer on an empty barrel (`dry`): the dullest and lowest of the empty clicks.
  shotgun_dry: { count: 2, make(v) {
    return finish(K.mix([[click('bsb/bsb_1236.ogg', 30, v === 1 ? 0.7 : 0.66, 220), PRE, 0], [click(MED(v === 1 ? 0 : 3), 90, 0.62, 140), PRE + 0.2, -3], [click('rubberduck/metal_slam_01.ogg', 50, 1.3, 120), PRE + 0.3, -12]]), 4500);
  } },

  // ================= the sawn-off (new; `sawnoff` is my name for it until Wade, GD has his) =================
  // Its shells, hammers and empty click are the coach gun's: shotgun_shell, shotgun_cock, shotgun_dry.
  sawnoff_shot: { count: 3, make: (v) => earShot('sawnoff', v) },
  sawnoff_both: { count: 2, make: (v) => earShot('sawnoff', v, true) },
  sawnoff_near: { count: 3, make: (v) => nearShot('sawnoff', v) },
  sawnoff_far: { count: 3, make: (v) => farShot('sawnoff', v) },
  // Opened with a flick of the wrist (Virgil, AD): the air of the wrist, the latch, the short barrels dropping (the
  // loudest moment, 0.10 s in; lighter and higher than the long gun's), the empties thrown clear 0.10 s after.
  // TWO FILES BY COUNT, as the coach gun's.
  sawnoff_open: { count: 2, make(k) {
    const r = K.rng(900 + k), air = K.norm(K.shape(K.hp(K.cut(rec('library/swish_seax_1.wav'), 20, 90), 300), 30, 10, 50), 0);
    const L = [[air, PRE, -15], [tick(2, 1.15), PRE + 14, -9], [clack(2, 0.82, { snap: 'bsb/bsb_1236.ogg', weight: -9, wood: -12 }), PRE + 100 - 0.8, 0]];
    for (let i = 0; i < k; i++) L.push([hull(1.02 - 0.07 * i), PRE + 200 + 24 * i + 4 * r(), -8 - i]);
    return finish(K.mix(L), 9500);
  } },
  // Flicked shut: the air, the snap (0.08 s in), a small rattle of the latch after.
  sawnoff_shut: { count: 2, make(v) {
    const air = K.norm(K.shape(K.hp(K.cut(rec('library/swish_seax_' + (v + 1) + '.wav'), 20, 90), 300), 40, 10, 40), 0);
    return finish(K.mix([[air, PRE, -14], [clack(v, 0.82, { weight: -8, wood: -11 }), PRE + 80 - 0.8, 0], [tick(v, 1.3), PRE + 118, -11], [tick(v + 1, 1.45), PRE + 139, -15]]), 9000);
  } },
  // Out of its leather, one hand (the clip 0.30 s; Virgil, AD: the hammers back at 0.20): leather, and the two
  // hammers in one move (0.165 and 0.20 s in). The file starts with the clip.
  sawnoff_draw: { count: 1, make() {
    const leather = K.norm(K.shape(K.head(rec('kenney/handleSmallLeather.ogg'), 140, 2, 20), 8, 50, 130), 0);
    return finish(K.mix([[leather, PRE, -7], [fullCock(2, 0.86), PRE + 161, -1.5], [fullCock(3, 0.8), PRE + 196, 0]]), 9000);
  } },

  // ================= the buffalo rifle (new; the game's sniper, `sniper` until Wade, GD has his name) =================
  sniper_shot: { count: 3, make: (v) => earShot('sniper', v) },
  sniper_near: { count: 2, make: (v) => nearShot('sniper', v) },
  sniper_far: { count: 2, make: (v) => farShot('sniper', v) },
  // The lever down (Virgil, AD: 0.20 s into the reload): the lever leaves the guard, the heavy block falls (the
  // loudest moment), and 0.05 s after it the long brass case rings out and lands.
  sniper_open: { count: 1, make() {
    const big = (rt, len) => click('rubberduck/metal_hit_04.ogg', len, rt, 1400);
    const fall = K.mix([[click('bsb/bsb_1236.ogg', 34, 0.62, 200), 0, -2], [click(MED(3), 110, 0.5, 120), 0.2, 0], [click('rubberduck/metal_slam_01.ogg', 90, 0.9, 80), 0.2, -3]]);
    return finish(K.mix([[tick(0, 0.95, 800), PRE, -9], [fall, PRE + 130 - 0.8, 0], [big(0.56, 170), PRE + 180, -8], [big(0.6, 90), PRE + 400, -15], [big(0.64, 60), PRE + 490, -21]]), 9500);
  } },
  // The long round in: the nose in the chamber, a long slide of brass, a low solid seat (0.14 s in). Two, at random.
  sniper_round: { count: 2, make(v) {
    const up = v === 1 ? 1 : 1.04;
    const seat = K.mix([[click(MED(1), 60, 0.72 * up, 160), 0, 0], [click(MED(4), 50, 0.64 * up, 140), 0.1, -4], [click('kenney/impactMetal_light_001.ogg', 22, 1.1 * up, 1200), 0.1, -12]]);
    return finish(K.mix([[click('kenney/impactMetal_light_003.ogg', 12, 1.3 * up, 2000), PRE, -17], [slide(1020 + v, 105, 4200 * up, 1300 * up), PRE + 22, -13], [seat, PRE + 140 - 0.8, 0]]), 8500);
  } },
  // The lever up: the block rises and locks behind the round (0.072 s in).
  sniper_shut: { count: 2, make: (v) => finish(K.mix([[slide(1030 + v, 40, 1200, 2400), PRE, -19], [tick(v, 0.95, 800), PRE + 30, -10], [clack(v, 0.7, { weight: -6 }), PRE + 72 - 0.8, 0]]), 8500) },
  // The big side hammer drawn back, slow: half cock, then full (the loudest moment, 0.13 s in).
  sniper_cock: { count: 2, make(v) {
    return finish(K.mix([[tick(v, 1.0, 900), PRE, -8], [click(MED(v), 30, 1.0, 400), PRE + 0.3, -12], [tick(v + 1, 0.9, 900), PRE + 62, -6], [fullCock(v, 0.7), PRE + 128, 0]]), 8500);
  } },
  // To the eye (Mouse 2): cloth, the butt into the shoulder, a small touch of the brass tube.
  sniper_aim: { count: 1, make() {
    const butt = K.norm(K.shape(K.hp(K.lp(K.head(rec('kenney/impactSoft_heavy_002.ogg'), 100, 0.5), 2000), 170), 0.5, 18, 100), 0);
    return finish(K.mix([[soft('kenney/cloth3.ogg', 170, 5000), PRE, 0], [click('kenney/impactMetal_light_003.ogg', 30, 1.6, 1500), PRE + 70, -10], [butt, PRE + 120, -7], [click(WOOD(4), 45, 1.2, 250), PRE + 121, -6]]), 7000);
  } },
  // A breath drawn in and held as he looks through the glass (Virgil, AD: "perhaps a breath"). A real man's breath in
  // (BigSoundBank's "Breathless man", an in-breath between two pants), slowed a little so it is a calm one.
  sniper_breath: { count: 2, make(v) {
    const at = v === 1 ? 2000 : 6200, x = K.rate(K.cut(rec('bsb/bsb_1103.ogg'), at, 640), 0.8);
    return finish(K.shape(K.fade(K.hp(x, 250), 90, 0), 0, 480, 260), 7000);
  } },
  // The buffalo rifle coming up (the clip 0.60 s; Virgil, AD: the hammer back at 0.42): cloth, a hand on the long
  // barrel's wood, the hammer drawn slow (half cock 0.36, full 0.42 s in). The file starts with the clip.
  sniper_draw: { count: 1, make() {
    return finish(K.mix([[soft('kenney/cloth2.ogg', 240, 4000, 12), PRE, -9], [click(WOOD(0), 90, 0.9, 130), PRE + 190, -4], [tick(1, 0.95, 900), PRE + 358, -8], [fullCock(1, 0.7), PRE + 416, 0]]), 8500);
  } },
  // After an empty click (`dry`; Virgil, AD: the lever a third down at 0.20 to look, shut again at 0.30): the block
  // let down a little and shut, lower and heavier than the repeater's, with no case. The shut is the loudest moment.
  sniper_dry_lever: { count: 1, make() {
    return finish(K.mix([[tick(1, 0.9, 800), PRE, -6], [slide(1040, 32, 2600, 1500), PRE + 6, -17], [slide(1041, 28, 1300, 2300), PRE + 62, -19], [clack(1, 0.75, {}), PRE + 100 - 0.8, 0]]), 8500);
  } },
  // The hammer on an empty breech: the heaviest of the empty clicks.
  sniper_dry: { count: 1, make() {
    return finish(K.mix([[click('bsb/bsb_1236.ogg', 32, 0.62, 200), PRE, 0], [click(MED(3), 100, 0.56, 130), PRE + 0.2, -3], [click('rubberduck/metal_slam_01.ogg', 60, 1.1, 100), PRE + 0.3, -10]]), 4500);
  } },

  // ================= the knife (new; a bowie knife) =================
  // The slash and the backhand (Virgil, AD: the blade passes 0.12 s into each clip): the library's seax swish, which is
  // Robin's own pick of a light swing played faster (his pick, the Survival game, 2026-10-15). Plain; the third a
  // little quicker. Its loudest moment is about 0.05 s in: the game lands that on the blade's pass.
  knife_slash: { count: 3, make(v) { const x = rec('library/swish_seax_' + v + '.wav'); return finish(v === 3 ? K.rate(x, 1.07) : x, 9000); } },
  // The blade across a man: skin (Robin's picked slap), the wet of a cut, a little cloth giving.
  knife_cut: { count: 3, make(v) {
    const meat = K.norm(K.fade(K.cut(rec('library/sacrifice_stab_a_' + v + '.wav'), 0, 190), 0, 90), 0);
    return finish(K.mix([K.onPeak(rec('library/hit_w_' + [2, 4, 1][v - 1] + '.wav'), PRE + 8, -3), K.onPeak(meat, PRE + 8, -2), [rip(v), PRE + 3, -9]]), 9000);
  } },
  // Thrown (Mouse 2; Virgil, AD: it leaves the hand 0.15 s into the clip): the library's thrown axe, played quicker
  // for a lighter blade (the loudest moment is the hand's swing: land it on 0.15 s), then the knife turning in the
  // air as it goes away: four short whups, each quieter and duller.
  knife_throw: { count: 3, make(v) {
    const r = K.rng(1200 + v);
    const rel = K.norm(K.rate(rec('library/axe_throw_a_' + [2, 1, 3][v - 1] + '.wav'), [1.2, 1.1, 1.15][v - 1]), 0);
    const whup = (i) => K.norm(K.lp(K.shape(K.hp(K.rate(K.cut(rec('library/swish_seax_' + (1 + (v + i) % 3) + '.wav'), 22, 80), 1.25 + 0.05 * i), 350), 14, 6, 38), 5200 - 900 * i), 0);
    const L = [[rel, PRE, 0]], at = K.peakOf(rel).ms + 70;
    for (let i = 0; i < 4; i++) L.push([whup(i), PRE + at + i * (88 + 4 * r()), -7 - 4.5 * i]);
    return finish(K.mix(L), 9000);
  } },
  // Stuck in wood: the library's axe on wood (Robin's pick), played quicker for a thinner blade, a bite on its front,
  // and the blade shaking itself still.
  knife_stuck_wood: { count: 3, make(v) {
    const chop = K.norm(K.fade(K.cut(K.rate(K.head(rec('library/chop_a_' + v + '.wav'), 330, 1, 25), 1.45), 0, 200), 0, 110), 0);
    const quiver = K.lp(K.wobble(click('rubberduck/metal_hit_03.ogg', 300, [0.5, 0.54, 0.47][v - 1], 250), 0.85, 34, 1300 + v), 3200);
    return finish(K.mix([K.onPeak(chop, PRE + 5, 0), K.onPeak(click('kenney/chop.ogg', 60, 1.15, 500), PRE + 5, -5), [quiver, PRE + 9, -7]]), 8000);
  } },
  // Stuck in a man: the library's stab (the Survival game's knife into the beast), Robin's picked slap on it, a dull thud under, cloth.
  knife_stuck_man: { count: 3, make(v) {
    const thud = K.norm(K.shape(K.lp(K.head(rec('kenney/impactPunch_heavy_00' + [1, 3, 0][v - 1] + '.ogg'), 110, 0.5), 2500), 0.3, 20, 100), 0);
    return finish(K.mix([K.onPeak(rec('library/sacrifice_stab_a_' + [2, 1, 3][v - 1] + '.wav'), PRE + 9, 0), K.onPeak(thud, PRE + 9, -10), K.onPeak(rec('library/hit_w_' + [3, 1, 2][v - 1] + '.wav'), PRE + 9, -5), [rip(v + 1), PRE + 3, -11]]), 9000);
  } },
  // On stone: steel on rock, and three bounces, each shorter and higher, as a blade comes to rest.
  knife_clatter: { count: 3, make(v) {
    const r = K.rng(1400 + v);
    const steel = (rt, len) => K.mix([[click('rubberduck/metal_sheet_04.ogg', len, rt, 700), 0, 0], [click('rubberduck/metal_hit_01.ogg', len * 0.6, rt * 1.2, 900), 0.2, -6]]);
    const stone = K.norm(K.shape(K.head(rec('stone/stone_' + [1, 3, 5][v - 1] + '.flac'), 90, 0.5), 0, 15, 80), 0);
    const a = 92 + 14 * r(), b = a + 66 + 10 * r(), c = b + 46 + 8 * r();
    return finish(K.mix([[steel(1.2, 130), PRE, 0], K.onPeak(stone, PRE + 1, -5), [steel(1.36, 85), PRE + a, -6], [steel(1.5, 55), PRE + b, -11], [steel(1.66, 40), PRE + c, -16]]), 10000);
  } },
  // Drawn: leather letting go, a breath of steel on it (no ring: a knife does not sing out of a leather sheath), the
  // hand closing on the grip.
  knife_draw: { count: 1, make() {
    const leather = K.norm(K.shape(K.head(rec('kenney/handleSmallLeather.ogg'), 170, 2, 20), 6, 70, 150), 0);
    const steel = K.norm(K.shape(K.glide(K.hp(K.noise(120, 'white', 1500), 2500), 4000, 8000, 'lp', 1.0), 50, 20, 60), 0);
    return finish(K.mix([[leather, PRE, 0], [steel, PRE + 60, -14], [rec('library/axe_catch_a_1.wav'), PRE + 185, -8]]), 10000);
  } },

  // ================= asked for by Wade, GD, 2026-12-24: what the knife meets besides a man =================
  // The slash that meets wood (a wall, a post, a door; the game's `slash` with a world hit): the edge biting and
  // skidding: a small chop, the board's own knock, a short dry scrape. No quiver: the blade does not stay.
  knife_wall_wood: { count: 3, make(v) {
    const scrape = K.norm(K.shape(K.glide(K.hp(K.noise(70, 'white', 1600 + v), 1400), 5200, 2400, 'lp', 1.0), 2, 12, 50), 0);
    return finish(K.mix([[click('kenney/chop.ogg', 55, [1.3, 1.2, 1.38][v - 1], 500), PRE, 0], [click(WOOD([4, 1, 2][v - 1]), 70, 1.25, 220), PRE + 0.3, -4], [scrape, PRE + 6, -10]]), 9000);
  } },
  // The slash that meets stone or iron: steel ringing off it once and skidding: the clatter's steel, one touch of a
  // pick on rock under it, a short bright scrape. One hit, no bounce: the knife is still in the hand.
  knife_wall_stone: { count: 3, make(v) {
    const steel = (rt, len) => K.mix([[click('rubberduck/metal_sheet_04.ogg', len, rt, 700), 0, 0], [click('rubberduck/metal_hit_01.ogg', len * 0.6, rt * 1.2, 900), 0.2, -6]]);
    const scrape = K.norm(K.shape(K.glide(K.hp(K.noise(80, 'white', 1650 + v), 2200), 6500, 3000, 'lp', 1.0), 2, 15, 60), 0);
    return finish(K.mix([[K.lp(steel([1.22, 1.12, 1.3][v - 1], 110), 6500), PRE, 0], [click('kenney/impactMining_00' + [1, 3, 0][v - 1] + '.ogg', 70, 1.1, 300), PRE + 0.3, -4], [scrape, PRE + 5, -13]]), 8000);
  } },
  // A thrown knife into the dirt (hay and cloth too; `knifeHit`, stuck, ground): a short dull chuff, grit thrown up,
  // the blade's small "tk" in it. Soft: nothing rings in the ground.
  knife_stuck_dirt: { count: 3, make(v) {
    const seed = 1700 + v * 3, r = K.rng(seed);
    const thud = K.norm(K.shape(K.hp(K.lp(K.head(rec('kenney/impactSoft_heavy_00' + [1, 3, 0][v - 1] + '.ogg'), 110, 0.5), 2200), 200), 0.3, 20, 90), 0);
    const spit = K.norm(K.shape(K.glide(K.hp(K.noise(90, 'white', seed), 1000), 5200 + 600 * r(), 1600, 'lp', 0.8, 60), 0.6, 8, 70), 0);
    const grains = K.norm(K.shape(K.wobble(K.hp(K.noise(200, 'pink', seed + 1), 1800), 0.95, 70, seed + 2), 25, 30, 150), 0);
    return finish(K.mix([[thud, PRE, -5], [spit, PRE + 0.5, 0], [click('kenney/impactMetal_light_00' + [2, 0, 4][v - 1] + '.ogg', 14, 1.5, 2500), PRE + 1, -10], [grains, PRE + 22, -7]]), 7500);
  } },
  // The knife taken back (pulled out of what it stuck in, or lifted from the ground): a short breath of steel coming
  // free, the hand closing on the grip (the library's caught axe, Robin's pick, played a little quicker). Not a gun
  // picked up.
  pickup_knife: { count: 2, make(v) {
    const free = K.norm(K.shape(K.glide(K.hp(K.noise(100, 'white', 1750 + v), 1800), 2500, 6000, 'lp', 1.0), 40, 15, 45), 0);
    return finish(K.mix([[free, PRE, -9], [click(WOOD(v === 1 ? 0 : 3), 40, 1.5, 400), PRE + 4, -14], [K.rate(rec('library/axe_catch_a_' + (v + 1) + '.wav'), v === 1 ? 1.08 : 1.15), PRE + 70, 0]]), 10000);
  } },
  // A man cut from behind who never saw it (Wade, GD: "A quiet end would fit the rule"): no cry. A grunt stopped
  // short in the throat (the outlaws' own grunts, lower and cut off), and his breath going out of him (a real man's
  // breath out, BigSoundBank's "Breathless man", slowed). In place of `outlaw_died`; the cut and the body's fall
  // are the game's own.
  outlaw_died_quiet: { count: 3, make(v) {
    const g = K.head(rec('yell/' + ['3grunt5', '3grunt1', '3grunt3'][v - 1] + '.flac'), 190, 1, 30);
    const grunt = K.norm(K.lp(K.shape(K.rate(g, 0.88), 0, 60, 110), 2600), 0);
    const out = K.rate(K.cut(rec('bsb/bsb_1103.ogg'), [21120, 9850, 19750][v - 1], 560), 0.85);
    const breath = K.norm(K.shape(K.lp(K.hp(out, 200), 4000), 25, 160, 420), 0);
    return finish(K.mix([[grunt, PRE, -3], [breath, PRE + 70, 0]]), 7000);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.some(w => name === w || name.startsWith(w + '_'))) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    const b = [K.lp(x, 250), K.hp(K.lp(x, 1000), 250), K.hp(K.lp(x, 4000), 1000), K.hp(x, 4000)].map(y => K.rms(y) ** 2), t = b.reduce((a, c) => a + c, 0) || 1;
    console.log(`${name}_${v}`.padEnd(21) + (x.length / 48).toFixed(0).padStart(5) + ' ms pk@' + K.peakOf(x).ms.toFixed(0).padStart(4) + ' loud ' + K.loud(x).toFixed(1).padStart(6) + '  ' + b.map(q => String(Math.round(100 * q / t)).padStart(3)).join('') + '  ' + K.envLine(x, 20).slice(0, 60)); }
}
