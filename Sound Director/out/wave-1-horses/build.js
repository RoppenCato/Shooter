#!/usr/bin/env node
// Wave 1, the horses: a hoof set down, a stamp, pawing, the rope and the rail taking his weight (Hank, SD, 2026-12-24;
// all "mine" until Robin has heard them). Robin, 2026-12-24, in Virgil, AD's chat: "Make horses that can stand a little
// bit of everywhere it makes sense, outside salons etc." Virgil, AD's twelve horses tell four moments
// (Art Director\out\horses\NOTES.md): herd.on(what, [x, y, z], strength, id) with 'stamp', 'step', 'snort', 'pull'.
//   node sfx\wave-1-horses\build.js [name ...]     writes work\sfx\wave-1-horses\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// THERE IS NO HORSE IN THESE YET. No recording of a horse is on this PC, so the hooves are built from recorded steps on
// dirt, the log's thud Robin picked in the Survival game (the common library's `logthud_v`) and a heavy soft impact:
// a stand-in for a real hoof, to be made again from a real horse walking once Robin says yes to the download. The
// snort is not made at all: a blowing horse cannot be made from anything but a horse.
// The rope and the rail need no horse: cloth, leather, the library's creak (`creak_b`, his pick) and a wood knock.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-horses';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample

const load = (f) => K.load(REF + f);
// a recording from its own first sound, lenMs long at `rate`, falling away inside its length
function take(file, lenMs, rate, fallMs) {
  let x = K.head(load(file), lenMs * (rate || 1) + 6, 1, 30);
  if (rate && rate !== 1) x = K.rate(x, rate);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.45, fallMs || lenMs * 0.9), 0);
}
// a knock from just before its own loudest moment (preMs), lenMs long at `rate`
function knock(file, lenMs, rate, preMs, fallMs) {
  const raw = load(file), r = rate || 1;
  let x = K.cut(raw, Math.max(0, K.peakOf(raw).ms - (preMs === undefined ? 6 : preMs) * r), lenMs * r + 6);
  if (r !== 1) x = K.rate(x, r);
  return K.norm(K.shape(K.fade(K.cut(x, 0, lenMs), 1, 0), 0, lenMs * 0.35, fallMs || lenMs * 0.9), 0);
}
// a stretch of a long recording: fromMs for lenMs (of the result) at `rate`, swelling in and out
function stretch(file, fromMs, lenMs, rate, inMs, outMs) {
  let x = K.cut(load(file), fromMs, lenMs * rate + 6);
  if (rate !== 1) x = K.rate(x, rate);
  return K.norm(K.fade(K.cut(x, 0, lenMs), inMs === undefined ? 30 : inMs, outMs === undefined ? lenMs * 0.4 : outMs), 0);
}
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 40), lpHz || 7000), -55, PRE, 12), -1), 0, 8); }

// the hoof itself, shared by the three: a hard dry knock (the horn and the iron), packed dirt under it, his weight
function hoof(v, hard) {
  const kn = K.hp(knock('library/logthud_v_' + [1, 3, 2, 1][v - 1] + '.wav', 150, [1.0, 0.94, 1.06, 0.9][v - 1] * (hard ? 0.88 : 1), 4), 170);
  const dirt = K.hp(knock('kenney/footstep0' + [7, 1, 8, 0][v - 1] + '.ogg', 180, [0.9, 0.86, 0.9, 0.88][v - 1] * (hard ? 0.92 : 1), 6), 110);
  const weight = K.lp(take('kenney/impactSoft_heavy_00' + [1, 3, 0, 4][v - 1] + '.ogg', hard ? 240 : 170, hard ? 0.9 : 1.0), 200);
  return K.mix([[dirt, 0, hard ? -5 : -2], [kn, 0, hard ? 0 : -1], [weight, 1, hard ? -11 : -15]]);
}
// grit: a moment of a small wheel rolling on a gravel path, only what is above 1.2 kHz
const grit = (v, lenMs) => K.hp(stretch('cart/bsb_1317.ogg', [6900, 7600, 8300, 9100][v - 1], lenMs, 1, 2, lenMs * 0.8), 1200);

const SOUNDS = {
  // A hoof set down (`step`: he shifts his feet, or lands from a fright; strength 0.35 to 1). Lower and rounder than
  // a boot, and no scuff: a horse sets a foot down, he does not walk on it.
  horse_step: { count: 4, make(v) {
    return finish(K.mix([[hoof(v, false), PRE, 0]]), 5000);
  } },

  // A forefoot put down hard (`stamp`, strength 1): the same hoof, harder and heavier, a little grit thrown.
  horse_stamp: { count: 3, make(v) {
    return finish(K.mix([[hoof(v, true), PRE, 0], [grit(v, 90), PRE + 8, -16]]), 6000);
  } },

  // Pawing (`stamp`, strength 0.5): the hoof put down lighter and drawn back through the dirt for half a second.
  horse_paw: { count: 3, make(v) {
    const drag = K.lp(K.hp(stretch('stone/grind_1.wav', [300, 900, 1500][v - 1], 430, [1.15, 1.25, 1.1][v - 1], 50, 260), 450), 4200);
    return finish(K.mix([[hoof(v + 1, false), PRE, -3], [drag, PRE + 35, -7], [grit(v + 1, 380), PRE + 45, -13]]), 6000);
  } },

  // The rope and the rail take his weight (`pull`, a tied horse frightened by a shot; strength: how near the shot
  // was). The rope snaps tight, the rail knocks in its posts and creaks under him, the bridle's leather after.
  horse_pull: { count: 3, make(v) {
    const rope = K.lp(take('kenney/cloth' + [1, 3, 1][v - 1] + '.ogg', 170, [0.7, 0.76, 0.64][v - 1]), 900);
    const rail = K.lp(knock('rubberduck/wood_hit_08.ogg', 140, [0.9, 0.84, 0.96][v - 1], 5), 1800);
    const creak = stretch('library/creak_b_' + [2, 1, 3][v - 1] + '.wav', [225, 700, 40][v - 1], [430, 440, 400][v - 1], [0.85, 0.82, 0.9][v - 1], 25, 160);
    const leather = K.lp(stretch('kenney/clothBelt2.ogg', 90, 300, 0.8, 30, 140), 5000);
    const again = K.lp(knock('rubberduck/wood_hit_08.ogg', 110, [1.05, 1.0, 1.1][v - 1], 5), 1500);
    return finish(K.mix([[rope, PRE, -6], [rail, PRE + 22, -5], [creak, PRE + 55, 0], [leather, PRE + 120, -13], [again, PRE + [455, 520, 480][v - 1], -11]]), 6500);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 20).slice(0, 60)); }
}
