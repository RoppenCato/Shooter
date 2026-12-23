#!/usr/bin/env node
// The sound under Virgil, AD's three takes on blood and gunfire (Hank, SD, 2026-12-22; mine).
//   node sfx\concepts-fx\film.js hands   writes work\film\six-shooter.wav, the sound under his film of the hands (below)
//   node sfx\concepts-fx\film.js      writes work\film\sharp.wav (takes 1 and 2) and work\film\wet.wav (take 3),
//                                     each 15.208 s (365 frames at 24 a second), from the delivered masters at the
//                                     game's own gains (out\wave-1-guns, out\wave-1-hits).
// The times are Virgil, AD's, in seconds from the start of a take: six shots on the beat of 100 to the minute, the
// hammer back on the half beat, the reload a round every 0.3 s, three fanned shots, and from 10.2 s the stretch from
// 1.1 to 2.35 s again, four times slower. The sound slows with the picture: the same stretch of this mix at a
// quarter of its speed, two octaves down.
// A sound's loudest moment is laid on its time (peak_ms from the manifest), so a round SEATS on its beat.
'use strict';
const K = require('../../tools/sfxkit.js');
const SETS = { g: 'wave-1-guns', h: 'wave-1-hits' }, MAN = {};
for (const [k, set] of Object.entries(SETS)) MAN[k] = require(`../../out/${set}/game/${set}.json`).sounds;
const LEN = 365 / 24 * 1000;                        // ms: one take
const NEAR = 70, FAR = 150;                         // ms from the shot to its bullet landing: a man at 15 m, at 35 m

// one sound of a set: [samples, where its first sample lands, dB], its loudest moment at atMs
function S(k, name, v, atMs, o) {
  o = o || {}; const m = MAN[k][name];
  let x = K.load(`out/${SETS[k]}/${name}_${v}.wav`);
  if (o.cutMs) x = K.fade(K.cut(x, 0, o.cutMs), 0, 20);
  if (o.far) x = K.lp(x, 3200);                     // across the street: the top lost to the air
  return [x, atMs - m.peak_ms[v - 1], K.toDb(m.gain) + (o.far ? -8 : 0) + (o.db || 0)];
}
// take 3 only, the hit that hangs (a red mist that swells for about a second): a long wet splat and a breath of mist
function hang(atMs, db) {
  const wet = K.norm(K.shape(K.hp(K.head(K.load('sfx/ref/flesh/splat_5.flac'), 800, 1, 20), 300), 2, 200, 550), 0);
  const mist = K.norm(K.shape(K.bp(K.noise(1100, 'pink', 71), 1900, 0.7), 260, 140, 650), 0);
  return [[wet, atMs, db - 12], [mist, atMs + 20, db - 24]];
}

function take(wet) {
  const L = [], shots = [600, 1200, 1800, 2400, 3000, 3600];
  shots.forEach((t, i) => { L.push(S('g', 'revolver_shot', i % 3 + 1, t)); L.push(S('g', 'revolver_cock', i % 3 + 1, t + 300)); });
  L.push(S('h', 'bullet_ground', 1, 600 + NEAR));                                   // into the dirt
  L.push(S('h', 'outlaw_hurt', 1, 1200 + NEAR));                                    // a man hit
  L.push(S('h', 'outlaw_died', 1, 1800 + NEAR), S('h', 'outlaw_fall', 1, 2420));    // the man killed; his body lands
  L.push(S('h', 'bullet_wood', 2, 2400 + FAR, { far: 1 }));                         // the wagon, far
  L.push(S('h', 'bullet_ground', 3, 3000 + FAR, { far: 1 }));                       // dirt, far
  L.push(S('h', 'outlaw_hurt', 3, 3600 + FAR, { far: 1 }));                         // the far man hit
  if (wet) L.push(...hang(1200 + NEAR, K.toDb(MAN.h.outlaw_hurt.gain)), ...hang(1800 + NEAR, K.toDb(MAN.h.outlaw_died.gain)), ...hang(3600 + FAR, K.toDb(MAN.h.outlaw_hurt.gain) - 8));
  L.push(S('g', 'revolver_open', 1, 4800, { cutMs: 240 }));                         // the gate, without its own three cases
  for (let k = 1; k <= 6; k++) { const t = 5400 + 300 * (k - 1);                    // a round seats on the beat; its empty case rings between
    L.push(S('g', 'revolver_round', k, t), S('g', 'revolver_shell', k, t + 150)); }
  L.push(S('g', 'revolver_gate', 1, 7200), S('g', 'revolver_cock', 2, 7500));
  [7800, 7950, 8100].forEach((t, i) => L.push(S('g', 'revolver_fan', i + 1, t)));
  L.push(S('h', 'outlaw_died', 3, 8100 + FAR, { far: 1 }), S('h', 'outlaw_fall', 3, 8720, { far: 1 }));
  if (wet) L.push(...hang(8100 + FAR, K.toDb(MAN.h.outlaw_died.gain) - 8));
  let mix = K.mix(L, LEN);
  // the slow part: 1.1 to 2.35 s of this same mix at a quarter of its speed, laid from 10.2 s
  const slow = K.fade(K.lp(K.rate(K.cut(mix, 1100, 1250), 0.25), 5000), 15, 250);
  mix = K.mix([[mix, 0, 0], [slow, 10200, -5]], LEN);
  const pk = K.peakOf(mix).peak;
  return pk > K.lin(-1) ? K.gain(mix, -1 - K.toDb(pk)) : mix;
}

// ---- the second film: Virgil, AD's six-shooter in the hands (Art Director\out\six-shooter\six-shooter.mp4, 17.6 s) ----
// The same fight to 10.2 s, with what is new in it: the draw (the hammer's click at 0.20 s), an empty pull at 4.10
// and the hammer back at 4.40, the empties knocked out right after the gate (`revolver_open`, the file for six), the
// hammer after the gate at 7.36. On his clips of 2026-12-23 also: the cylinder's click after each round's seat (in
// `revolver_round` itself), the cylinder spun after the last round (`revolver_spin`), the fanning hand on the hammer
// (`revolver_slap`). Then the
// reload (4.6 to 5.75 s) and the fanning (7.7 to 8.4 s) again, four times slower: the same stretches of this mix at
// a quarter of their speed.
function hands() {
  const LEN2 = 17600, L = [], shots = [600, 1200, 1800, 2400, 3000, 3600];
  const draw = K.load('out/wave-1-guns/revolver_hammer_1.wav'), dpk = MAN.g.revolver_hammer.peak_ms[0];
  L.push([K.fade(K.cut(draw, Math.max(0, dpk - 200)), 4, 0), Math.max(0, 200 - dpk), K.toDb(MAN.g.revolver_hammer.gain)]);   // the draw: its click at 0.20
  shots.forEach((t, i) => { L.push(S('g', 'revolver_shot', i % 3 + 1, t)); L.push(S('g', 'revolver_cock', i % 3 + 1, t + 300)); });
  L.push(S('h', 'bullet_ground', 1, 600 + NEAR), S('h', 'outlaw_hurt', 1, 1200 + NEAR));
  L.push(S('h', 'outlaw_died', 1, 1800 + NEAR), S('h', 'outlaw_fall', 1, 2420));
  L.push(S('h', 'bullet_wood', 2, 2400 + FAR, { far: 1 }), S('h', 'bullet_ground', 3, 3000 + FAR, { far: 1 }), S('h', 'outlaw_hurt', 3, 3600 + FAR, { far: 1 }));
  L.push(S('g', 'revolver_dry', 1, 4100), S('g', 'revolver_cock', 3, 4400));          // the hammer falls on nothing; drawn back
  L.push(S('g', 'revolver_open', 6, 4800));                                           // the gate, and six empties: five knocked out, the one that sticks
  for (let k = 1; k <= 6; k++) L.push(S('g', 'revolver_round', k, 5400 + 300 * (k - 1)));
  L.push(S('g', 'revolver_spin', 1, 6900 + 176));                                     // the cylinder spun: it comes to rest 0.176 s after the last seat
  L.push(S('g', 'revolver_gate', 1, 7200), S('g', 'revolver_cock', 2, 7360));
  [7800, 7950, 8100].forEach((t, i) => L.push(S('g', 'revolver_fan', i + 1, t), S('g', 'revolver_slap', i + 1, t + 126)));   // the fanning hand has the hammer back 0.126 s after each
  L.push(S('h', 'outlaw_died', 3, 8100 + FAR, { far: 1 }), S('h', 'outlaw_fall', 3, 8720, { far: 1 }));
  let mix = K.mix(L, LEN2);
  const slow = (fromMs, lenMs) => K.fade(K.lp(K.rate(K.cut(mix, fromMs, lenMs), 0.25), 5000), 15, 200);
  mix = K.mix([[mix, 0, 0], [slow(4600, 1150), 10200, -3], [slow(7700, 700), 14800, -3]], LEN2);
  const pk = K.peakOf(mix).peak;
  return pk > K.lin(-1) ? K.gain(mix, -1 - K.toDb(pk)) : mix;
}
if (process.argv[2] === 'hands') {
  const x = hands(); K.save('work/film/six-shooter.wav', x);
  console.log(`six-shooter.wav  ${(x.length / 48000).toFixed(3)} s  peak ${K.toDb(K.peakOf(x).peak).toFixed(1)} dBFS  rms ${K.toDb(K.rms(x)).toFixed(1)} dB`);
  process.exit(0);
}

for (const [name, wet] of [['sharp', false], ['wet', true]]) {
  const x = take(wet); K.save(`work/film/${name}.wav`, x);
  console.log(`${name}.wav  ${(x.length / 48000).toFixed(3)} s  peak ${K.toDb(K.peakOf(x).peak).toFixed(1)} dBFS  rms ${K.toDb(K.rms(x)).toFixed(1)} dB`);
}
