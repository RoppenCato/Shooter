#!/usr/bin/env node
// Three pieces for Silver Stair, the town on the cliff in the snow, for Robin to pick from (Hank, SD, 2026-12-27; all "mine").
//     node music\silver-stair\build.js [a b c]        writes work\music\silver-stair-<x>.wav
//
// Wade, GD's words: "cold, wide and slow at first, for the ride out of the cloud; something that can carry a fight. Not another waltz."
// So each has the tune from its first bar, slow and wide (the ride), and from bar 9 the same tune with the drums (the town).
//
//        lead          time and speed                 key              what drives it
//   A    a fiddle      4/4, 100 (the guns' beat)      D dorian         a hand drum in sixteenths, short cellos, an army snare
//   B    a horn        6/8, two steps to a bar, 76    E minor          the miners: a boot and a big drum, a hammer on iron
//   C    a clarinet    3+3+2, 116                     A phrygian       a piano's low hand, a drum with it, fiddles shivering
//
// Real players' notes (music\_band.js). No bell in any of them: the church bell belongs to the level, and must mean the snow.
'use strict';
const B = require('../_band.js'), want = process.argv.slice(2), on = (k) => !want.length || want.includes(k), OUT = 'work/music/silver-stair-';

// ================= A: The Long Rope. Bars of 4 beats, 2.4 s. 1-8 the ride, 9-16 the tune with the drums, 17-24 the second idea, 25-29 home =================
if (on('a')) {
  const S = B.song({ beat: 600, seed: 1881 }), R = [0, 1, 0.5, -1.5, 0, 1.5, 1, -1];
  const TUNE = ['d4:2 a4:2', 'c5:1.5 b4:0.5 a4:2', 'g4:1.5 a4:0.5 f4:1 e4:1', 'd4:4', 'd4:2 a4:2', 'c5:1.5 d5:0.5 e5:2', 'd5:1.5 c5:0.5 a4:1 g4:1', 'a4:4'];
  const TWO = ['e5:0.5 d5:0.5 c5:1 a4:2', 'g4:0.5 a4:0.5 c5:1 d5:2', 'e5:0.5 d5:0.5 c5:1 g4:1 a4:1', 'a4:4', 'f5:1 e5:1 d5:2', 'c5:0.5 d5:0.5 e5:1 a4:2', 'g4:1 a4:1 c5:1 b4:1', 'a4:3 r:1'];
  const HOME = ['d4:2 a4:2', 'c5:1.5 d5:0.5 e5:2', 'd5:1 c5:0.5 a4:0.5 g4:1 e4:1', 'd4:4', 'd4:4'];
  const CH = 'Dm Am C Dm Dm Am G Am  Dm Am C Dm Dm Am G Am  Am C C Dm Dm Am G Am  Dm Am G Dm Dm'.split(/\s+/);
  const V = { Dm: ['d2', 'd2', 'a2', ['d3', 'a3', 'f4']], Am: ['a1', 'a2', 'e2', ['e3', 'a3', 'c4']], C: ['c2', 'c2', 'g2', ['e3', 'g3', 'c4']], G: ['g1', 'g2', 'd2', ['d3', 'g3', 'b3']] };
  const fiddle = S.part('fiddle', { db: 0, pan: -0.12, send: -4 }), cello = S.part('cello', { db: -8, pan: 0.3, send: -6 }), organ = S.part('organ', { db: -12, pan: 0.05, send: -5 }), bass = S.part('bass', { db: -9, pan: 0, send: -14 }), short = S.part('cello_short', { db: -9, pan: 0.35, send: -9 });
  const big = S.part('drum', { db: -7, pan: 0, send: -6, name: 'big drum' }), hand = S.part('hand_soft', { db: -11, pan: -0.3, send: -9 }), hard = S.part('hand', { db: -9, pan: -0.3, send: -9 }), snare = S.part('snare_soft', { db: -13, pan: 0.18, send: -8 }), crack = S.part('snare', { db: -11, pan: 0.18, send: -7 });
  fiddle.tune(0, 4, TUNE, { slur: true, swell: 3, v: -1.5, arc: R }); fiddle.tune(8, 4, TUNE, { slur: true, swell: 2, v: 0.5, arc: R }); fiddle.tune(16, 4, TWO, { slur: true, swell: 2, v: 0.5, arc: R }); fiddle.tune(24, 4, HOME, { slur: true, swell: 2, v: 1, arc: [0, 1, 1, 0, -2] });
  cello.tune(8, 4, TUNE, { slur: true, oct: -1, swell: 2, arc: R }); cello.tune(16, 4, ['c4:4', 'e4:4', 'g3:4', 'f3:4', 'a3:4', 'c4:4', 'd4:4', 'c4:3 r:1'], { slur: true, v: -1 }); cello.tune(24, 4, HOME, { slur: true, oct: -1, swell: 2 });
  cello.tune(0, 4, ['d3:4', 'e3:4', 'g3:4', 'f3:4', 'a3:4', 'a3:4', 'b3:4', 'c4:4'], { slur: true, v: -4 });      // on the ride: one long low line that climbs under the tune
  CH.forEach((c, b) => { const [lo, n1, n5, up] = V[c], at = b * 4, last = b >= 27, fight = b >= 8 && !last;
    bass.note(lo, at, last ? 4 : 3.9, { v: b < 8 ? -1 : 0 }); up.forEach((n, i) => organ.note(n, at, 4.02, { v: (b < 8 ? 1.5 : -1.5) - 1.5 * i }));
    if (b < 8) { big.hit(at, { take: 1, v: -4 }); if (b >= 4) [0, 1, 1.5, 2, 3].forEach((t, i) => hand.hit(at + t, { v: -5 - (i % 2) * 3 })); if (b === 7) [2, 2.5, 3, 3.25, 3.5, 3.75].forEach((t, i) => snare.hit(at + t, { v: -8 + i * 1.6 })); return; }
    if (last) { big.hit(at, { take: 0, v: b === 28 ? -1 : 1 }); return; }
    const fill = b % 4 === 3;
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((t, i) => short.note([n1, n1, n1, n5, n1, n1, n5, n1][i], at + t, 0.45, { v: [0, -5, -3, -2, -1, -5, -3, -4][i] }));
    big.hit(at, { take: 0 }); big.hit(at + 2, { take: 0, v: -2 }); if (b % 2) big.hit(at + 3.5, { take: 1, v: -5 });
    for (let i = 0; i < 16; i++) { const t = i / 4, acc = [0, 9, 5, 7, 3, 9, 1, 7, 2, 9, 5, 7, 3, 7, 1, 5][i]; if (acc < 2) hard.hit(at + t, { v: -acc * 2 }); else hand.hit(at + t, { v: -acc }); }
    crack.hit(at + 1, { v: -3 }); crack.hit(at + 3, { v: -1 }); [0.75, 1.75, 2.5, 2.75].forEach((t) => snare.hit(at + t, { v: -4 }));
    if (fill) [3.25, 3.5, 3.75].forEach((t, i) => crack.hit(at + t, { v: -5 + 2 * i })); });
  S.render({ beats: 116, per: 4, tail: 2800, fade: 1500, lufs: -18, file: OUT + 'a', room: { db: -9.5, returns: [[210, -13, 3200], [430, -17, 2200]], tail: { startMs: 35, fallMs: 2300, db: -11, fromHz: 4200, toHz: 700, riseMs: 30 } } });
}

// ================= B: Hammer Song. Bars of 6 eighths, 1.58 s. 1-8 the horn over the gorge, 9-16 and 17-24 the song, 25-32 the second idea, 33-41 home =================
if (on('b')) {
  const S = B.song({ beat: 60000 / 76 / 3, seed: 1883 }), R = [0, 0.5, 0, 1, 1.5, 0.5, 0, -1];
  const CALL = ['e3:4 e3:2', 'b3:6', 'a3:4 b3:2', 'g3:6', 'e3:4 f#3:2', 'g3:3 a3:3', 'b3:6', 'b3:3 r:3'];
  const SONG = ['e3:2 e3:1 b3:3', 'a3:2 b3:1 g3:3', 'e3:2 f#3:1 g3:2 a3:1', 'b3:6', 'e4:2 d4:1 b3:3', 'a3:2 g3:1 e3:3', 'g3:2 a3:1 f#3:2 d3:1', 'e3:6'];
  const LONG = ['c4:6', 'b3:6', 'a3:6', 'b3:6', 'c4:6', 'd4:6', 'e4:6', 'b3:6'];
  const RUN = ['e4:1 g4:1 c5:1 b4:1 g4:1 e4:1', 'e4:1 g4:1 b4:1 a4:1 g4:1 f#4:1', 'e4:1 a4:1 c5:1 b4:1 a4:1 e4:1', 'f#4:1 b4:1 d5:1 c5:1 b4:1 f#4:1', 'g4:1 c5:1 e5:1 d5:1 c5:1 g4:1', 'f#4:1 a4:1 d5:1 c5:1 a4:1 f#4:1', 'g4:1 b4:1 e5:1 d5:1 b4:1 g4:1', 'f#4:2 a4:1 b4:3'];
  const CH = 'Em Em Em Em C C Bm Bm  Em Em C Bm Em Am D Em  Em Em C Bm Em Am D Em  C Em Am Bm C D Em Bm  Em Em C Bm Em Am D Em Em'.split(/\s+/);
  const V = { Em: ['e1', 'e2', 'b2', ['e3', 'g3', 'b3']], C: ['c2', 'c2', 'g2', ['e3', 'g3', 'c4']], Bm: ['b1', 'b2', 'f#2', ['d3', 'f#3', 'b3']], Am: ['a1', 'a2', 'e2', ['e3', 'a3', 'c4']], D: ['d2', 'd2', 'a2', ['d3', 'f#3', 'a3']] };
  const horn = S.part('horn', { db: 0, pan: 0.08, send: 0, name: 'horn', tone: [['peak', 1700, 5, 0.7]] }), loud = S.part('horn_loud', { db: 0, pan: 0.08, send: 0, name: 'horn', tone: [['peak', 1700, 5, 0.7]] }), cello = S.part('cello', { db: -5, pan: -0.3, send: -6 }), fiddle = S.part('fiddle', { db: -7.5, pan: -0.3, send: -6 }), organ = S.part('organ', { db: -13, pan: 0, send: -5 }), bass = S.part('bass', { db: -8, pan: 0, send: -14 }), short = S.part('cello_short', { db: -9, pan: -0.35, send: -9 });
  const big = S.part('drum', { db: -6, pan: 0, send: -6, name: 'big drum' }), boot = S.part('drum_short', { db: -8, pan: 0.1, send: -9 }), anvil = S.part('anvil', { db: -8.5, pan: 0.38, send: -4, tone: [['lp', 7500]] }), snare = S.part('snare_soft', { db: -14, pan: -0.15, send: -8 }), hand = S.part('hand_soft', { db: -13, pan: 0.3, send: -9 });
  horn.tune(0, 6, CALL, { slur: true, swell: 3, v: 0 }); horn.tune(8, 6, SONG, { slur: true, swell: 2, v: 0, arc: R }); loud.tune(16, 6, SONG, { slur: true, swell: 2, v: 1, arc: R }); horn.tune(24, 6, LONG, { slur: true, swell: 3, v: 0 }); loud.tune(32, 6, SONG.concat(['e3:6']), { slur: true, swell: 2, v: 1.5, arc: R });
  // the others answer: the cellos under him, then with him an octave down, then the fiddle runs over his long notes
  cello.tune(0, 6, ['e2:6', 'e2:6', 'e2:6', 'e2:6', 'c3:6', 'c3:6', 'b2:6', 'b2:6'], { v: -3 }); cello.tune(8, 6, ['g3:6', 'e3:6', 'e3:6', 'f#3:3 d3:3', 'g3:6', 'e3:6', 'f#3:6', 'e3:3 b2:3'], { slur: true, v: -2 }); cello.tune(16, 6, SONG, { slur: true, oct: -1, arc: R, v: 1 }); cello.tune(24, 6, ['g3:6', 'e3:6', 'e3:6', 'd3:6', 'g3:6', 'f#3:6', 'g3:6', 'f#3:6'], { slur: true, v: -1 }); cello.tune(32, 6, SONG.concat(['e3:6']), { slur: true, oct: -1, arc: R, v: 1 });
  fiddle.tune(24, 6, RUN, { slur: true, arc: [0, 0, 0.5, 1, 1.5, 1, 1.5, 0] }); fiddle.tune(32, 6, ['b4:6', 'b4:3 g4:3', 'g4:6', 'f#4:6', 'g4:3 b4:3', 'c5:3 a4:3', 'a4:3 f#4:3', 'g4:6', 'e4:6'], { slur: true, v: -3 });
  CH.forEach((c, b) => { const [lo, n1, n5, up] = V[c], at = b * 6, last = b === 40; bass.note(lo, at, 5.9, { v: b < 8 ? -2 : 0 }); up.forEach((n, i) => organ.note(n, at, 6.03, { v: (b < 8 ? 2 : 0) - 1.5 * i }));
    if (b < 8) { if (b % 2 === 0) big.hit(at, { take: 1, v: -5 }); if (b >= 4) anvil.hit(at + 3, { take: 0, v: -9 + (b - 4) * 1.4 }); if (b >= 6) boot.hit(at, { v: -4 }); if (b === 7) [3, 4, 5].forEach((t, i) => snare.hit(at + t, { v: -5 + 2 * i })); return; }
    if (last) { big.hit(at, { take: 0, v: 1 }); anvil.hit(at, { take: 2, v: 1 }); return; }
    big.hit(at, { take: 0 }); boot.hit(at + 3, { v: -1 }); anvil.hit(at + 3, { take: b % 4 === 3 ? 2 : 1, v: b % 2 ? 0 : -1.5 }); if (b % 4 === 3) { boot.hit(at + 5, { v: -2 }); anvil.hit(at + 5, { take: 1, v: -5 }); }
    [0, 2, 3, 5].forEach((t, i) => short.note([n1, n1, n5, n1][i], at + t, 0.9, { v: [0, -4, -1.5, -4][i] }));
    if (b >= 16) { [0, 1, 2, 3, 4, 5].forEach((t) => hand.hit(at + t, { v: [0, -7, -4, -1, -7, -3][t] })); [2, 3, 5].forEach((t, i) => snare.hit(at + t, { v: [-5, 0, -4][i] })); if (b % 4 === 3) [4, 4.5, 5, 5.5].forEach((t, i) => snare.hit(at + t, { v: -4 + i })); } });
  S.render({ beats: 246, per: 6, tail: 2600, fade: 1500, lufs: -18, file: OUT + 'b', room: { db: -7.5, returns: [[520, -9, 2600], [1050, -14, 1700]], tail: { startMs: 40, fallMs: 2500, db: -12, fromHz: 3600, toHz: 600, riseMs: 40 } } });
}

// ================= C: Tracks. Bars of 4 beats in 3+3+2, 2.07 s. 1-8 the hook at half speed, 9-16 the tune, 17-24 the cello's idea, 25-33 home =================
if (on('c')) {
  const S = B.song({ beat: 60000 / 116, seed: 1885 }), R = [0, 1, 0, -1, 0, 1.5, 0.5, -1];
  const TUNE = ['a3:1.5 e4:1.5 f4:1', 'e4:3 d4:1', 'c4:1.5 bb3:1.5 g3:1', 'a3:4', 'a3:1.5 e4:1.5 f4:1', 'g4:3 f4:1', 'f4:1.5 d4:1.5 bb3:1', 'a3:4'];
  const LOW = ['e4:2 f4:2', 'e4:4', 'd4:2 c4:2', 'd4:4', 'c4:2 a3:2', 'bb3:2 d4:2', 'bb3:2 g3:2', 'a3:4'];
  const CH = 'Am Am Am Am Bb Gm Am Am  Am Am Gm Am Am Gm Bb Am  Am Am Bb Gm F Gm Gm Am  Am Am Gm Am Am Gm Bb Am Am'.split(/\s+/);
  const V = { Am: ['a1', 'a2', 'e2', 'e3'], Bb: ['bb1', 'bb2', 'f2', 'f3'], Gm: ['g1', 'g2', 'd2', 'd3'], F: ['f1', 'f2', 'c2', 'c3'] };
  const clar = S.part('clarinet', { db: 0, pan: -0.08, send: -3 }), cello = S.part('cello', { db: -1, pan: 0.28, send: -5 }), shiver = S.part('shiver', { db: -14, pan: -0.35, send: -4 }), shiver2 = S.part('shiver', { db: -16, pan: 0.4, send: -4, name: 'shiver 2' }), fiddle = S.part('fiddle', { db: -6, pan: -0.3, send: -5 }), piano = S.part('piano', { db: -6, pan: 0.12, send: -9 }), bass = S.part('bass', { db: -10, pan: 0, send: -14 }), short = S.part('cello_short', { db: -10, pan: 0.32, send: -9 });
  const big = S.part('drum_big', { db: -7, pan: 0, send: -7, name: 'big drum' }), tenor = S.part('tenor', { db: -10, pan: -0.25, send: -8 }), hand = S.part('hand_soft', { db: -11, pan: 0.3, send: -9 }), brush = S.part('snare_brush', { db: -15, pan: 0.1, send: -9 });
  clar.tune(0, 4, TUNE.slice(0, 4), { stretch: 2, slur: true, swell: 3, v: -0.5 }); clar.tune(8, 4, TUNE, { slur: true, swell: 2, arc: R }); clar.tune(16, 4, ['r:4', 'r:2 a4:0.5 g4:0.5 e4:1', 'r:4', 'r:2 g4:0.5 f4:0.5 d4:1', 'r:4', 'r:2 bb4:0.5 a4:0.5 g4:1', 'r:4', 'r:2 c4:1 e4:1'], { slur: true, v: -2 }); clar.tune(24, 4, TUNE.concat(['a3:4']), { slur: true, swell: 2, v: 1, arc: R });
  cello.tune(16, 4, LOW, { slur: true, swell: 2, v: 1 }); cello.tune(8, 4, ['a2:4', 'a2:4', 'g2:4', 'a2:4', 'a2:4', 'g2:4', 'bb2:4', 'a2:4'], { slur: true, v: -8 }); fiddle.tune(24, 4, TUNE.concat(['a3:4']), { slur: true, oct: 1, swell: 2, arc: R });
  CH.forEach((c, b) => { const [lo, o1, n5, hi] = V[c], at = b * 4, last = b === 32;
    bass.note(lo, at, 3.9, { v: b < 8 ? -1 : 0 }); if (b % 2 === 0 || CH[b] !== CH[b - 1]) { const n = CH[b + 1] === c && b % 2 === 0 ? 8 : 4; shiver.note({ Am: 'e5', Bb: 'f5', Gm: 'd5', F: 'f5' }[c], at, n, { v: b < 8 ? 3 : -1 }); shiver2.note({ Am: 'a4', Bb: 'bb4', Gm: 'g4', F: 'a4' }[c], at, n, { v: b < 8 ? 3 : -1 }); }
    if (b < 8) { piano.note(lo, at, 4, { v: 0 }); piano.note(o1, at, 4, { v: -3 }); if (b % 2) piano.note(hi, at + 3, 1, { v: -5 }); if (b % 2 === 0) big.hit(at, { v: -5 }); if (b >= 4) { hand.hit(at, { v: -4 }); hand.hit(at + 1.5, { v: -6 }); hand.hit(at + 3, { v: -5 }); } if (b === 7) [2, 2.5, 3, 3.5].forEach((t, i) => tenor.hit(at + t, { v: -6 + 2 * i })); return; }
    if (last) { piano.note(lo, at, 4, { v: 1 }); piano.note(o1, at, 4, { v: -1 }); big.hit(at, { v: 1 }); return; }
    [[0, lo, 0], [0, o1, -3], [1.5, lo, -2], [1.5, o1, -4], [3, n5, -2], [3, hi, -5]].forEach(([t, n, v]) => piano.note(n, at + t, t === 3 ? 0.95 : 1.4, { v }));
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((t, i) => { const acc = [0, -7, -5, -1, -7, -5, -1.5, -5][i]; short.note(i < 6 ? o1 : n5, at + t, 0.45, { v: acc }); hand.hit(at + t, { v: acc }); });
    big.hit(at, { v: 0 }); big.hit(at + 1.5, { v: -4 }); tenor.hit(at + 3, { v: 0 }); if (b % 2) tenor.hit(at + 3.5, { v: -3 }); [1, 2, 2.5].forEach((t) => brush.hit(at + t, {})); if (b % 4 === 3) [2, 2.5, 3.25, 3.75].forEach((t, i) => tenor.hit(at + t, { v: -5 + i })); });
  S.render({ beats: 132, per: 4, tail: 2800, fade: 1500, lufs: -18, file: OUT + 'c', room: { db: -10.5, returns: [[160, -13, 2800], [370, -18, 1800]], tail: { startMs: 30, fallMs: 2100, db: -12, fromHz: 3800, toHz: 600, riseMs: 30 } } });
}
