#!/usr/bin/env node
// Three catchy, snappy songs for Robin to pick from (Hank, SD, 2026-12-28; all "mine"). Meant for the Noon Train first, which has no song.
//     node music\snappy\build.js [a b c]        writes work\music\snappy-<x>.wav, about 10 s each, silent
//
// Robin (2026-12-27), about the four songs of Outlaws he likes: "Make three new songs based on those. I want them to be more
// catchy and snappy". What is taken from them is the way they work (docs\studies\outlaws\STUDY.md), no tune and no riff: minor or
// Spanish, fast hands, wide, one drop and one lift to a higher key. What makes these snappy: short notes, a hook of two bars that is
// said again at once, and a hole at the end of it that somebody answers.
//
//                    lead                      time and speed        key                  who answers in the hole
//   A  Quick Hands   a whistle                 4/4, 112, a gallop    A minor, up to B     two claps
//   B  Ten Paces     a trumpet, quick tongue   3+3+2, 116            E Spanish, up to F#  a whip, a rattle, trombones
//   C  Rail Gang     a low guitar, then fiddle  4/4, 100, a train beat D minor, up to E    a hammer and six men: "huh!"
//
// Real players' notes (music\_band.js, VSCO 2, CC0); the guitar and the whistle are made in music\_hands.js; the men are sfx\ref\yell (CC0).
'use strict';
const B = require('../_band.js'), H = require('../_hands.js'), want = process.argv.slice(2), on = (k) => !want.length || want.includes(k), OUT = 'work/music/snappy-';
const ROOM = (db, ms) => ({ db, returns: [[ms, -13, 3400], [ms * 2.1, -18, 2400]], tail: { startMs: 25, fallMs: 1500, db: -11, fromHz: 4500, toHz: 900, riseMs: 20 } });
// the root and the fifth under a chord, for the plucked bass
const LOW = { Am: ['a1', 'e2'], C: ['c2', 'g1'], G: ['g1', 'd2'], F: ['f1', 'c2'], E: ['e1', 'b1'], Em: ['e1', 'b1'], Dm: ['d2', 'a1'], Gm: ['g1', 'd2'], Bb: ['bb1', 'f1'], A: ['a1', 'e2'] };
const at4 = (list, fn) => list.trim().split(/\s+/).forEach((c, b) => { const p = c.split('/'); fn(b, (t) => p[Math.min(p.length - 1, Math.floor(t / 4 * p.length))]); });   // 'F/E' is half a bar each

// ================= A: Quick Hands. 31 bars, 2.14 s each. 1-2 the guitars, 3-10 the hook, 11-18 the trumpet's broad tune, 19-22 only boots and hands, 23-30 the hook a step up, 31 the end =================
if (on('a')) {
  const S = B.song({ beat: 60000 / 112, seed: 1891 });
  const HOOK = ['a4:0.5 a4:0.5 c5:0.5 a4:1 g4:0.5 a4:1', 'e5:1.5 d5:0.5 c5:0.5 d5:0.5 r:1', 'a4:0.5 a4:0.5 c5:0.5 a4:1 g4:0.5 a4:1', 'g4:1.5 e4:0.5 a4:1 r:1',
    'c5:0.5 c5:0.5 d5:0.5 c5:1 b4:0.5 c5:1', 'g5:1.5 e5:0.5 d5:0.5 e5:0.5 r:1', 'f5:0.5 e5:0.5 d5:0.5 c5:1 d5:0.5 b4:1', 'a4:1.5 g#4:0.5 a4:1 r:1'];
  const WIDE = ['c5:3 a4:1', 'b4:3 g4:1', 'a4:1.5 b4:0.5 c5:1 b4:1', 'a4:2 r:2', 'c5:3 d5:1', 'd5:2 b4:2', 'b4:1.5 c5:0.5 b4:1 a4:1', 'g#4:2 r:2'];
  const HK = 'Am C Am G/Am F C Dm/E Am', CH = `Am Am  ${HK}  F G Am Am F G E E  Am C Am G/Am  ${HK}  Am`;
  const wh = S.part('whistle', { db: 0, pan: -0.06, send: -3, made: true }), gl = S.part('guitar', { db: -3.5, pan: -1, send: -8, made: true, name: 'guitar left' }), gr = S.part('guitar', { db: -4, pan: 1, send: -8, made: true, name: 'guitar right' }), tr = S.part('trumpet', { db: -0.5, pan: 0.16, send: -2 }), ts = S.part('trumpet_short', { db: -5, pan: 0.4, send: -3 });
  const bass = S.part('bass_pluck', { db: -9.5, pan: 0, send: -16 }), low = S.part('cello_short', { db: -12, pan: -0.6, send: -8 }), stomp = S.part('stomp', { db: -10, pan: 0, send: -9 }), clap = S.part('clap', { db: -11, pan: 0.35, send: -5 }), sn = S.part('snare_soft', { db: -14, pan: 0.3, send: -9 }), crack = S.part('snare', { db: -9, pan: 0.1, send: -7 }), tamb = S.part('tamb', { db: -15, pan: -0.8, send: -9 }), big = S.part('drum', { db: -10, pan: 0, send: -7, name: 'big drum' }), swell = S.part('cymbal_swell', { db: -15, pan: 0, send: -8 });
  H.whistle(wh, S, 2, 4, HOOK, { v: 0 }); H.whistle(wh, S, 13, 4, ['r:2 a4:0.5 a4:0.5 c5:0.5 a4:0.5'], { v: -1 }); H.whistle(wh, S, 17, 4, ['r:2 e5:0.5 d5:0.5 c5:0.5 b4:0.5'], { v: -1 }); H.whistle(wh, S, 18, 4, HOOK.slice(0, 4), { v: -4 }); H.whistle(wh, S, 22, 4, HOOK, { shift: 2, v: 1.5 });
  tr.tune(10, 4, WIDE, { slur: true, swell: 2, v: 0 });
  ['b4:3 r:1', 'd5:3 r:1', 'b4:3 r:1', 'a4:2 b4:1 r:1', 'd5:3 r:1', 'f#5:3 r:1', 'e5:2 c#5:2', 'b4:3 r:1'].forEach((b, i) => tr.tune(22 + i, 4, [b], { slur: true, oct: -1, v: -4 }));      // under the whistle, low
  at4(CH, (b, chord) => { const at = b * 4, last = b === 30, drop = b >= 18 && b < 22, lift = b >= 22, wide = b >= 10 && b < 18, shift = lift ? 2 : 0;
    if (last) { [gl, gr].forEach((g) => H.strum(g, at, 'Am', 3, { hard: 0.75, v: 2, shift })); bass.note('a1', at, 3, { shift, v: 1 }); big.hit(at, { take: 0, v: 2 }); clap.hit(at, { v: 1 }); ts.note('a4', at, 0.6, { shift, v: 1 }); ts.note('e5', at, 0.6, { shift, v: 0 }); return; }
    const hole = !wide && [1, 3, 5, 7].includes((b - 2) % 8 < 0 ? 9 : lift ? (b - 22) % 8 : drop ? (b - 18) % 8 : b < 2 ? (b === 1 ? 1 : 0) : (b - 2) % 8);
    for (let k = 0; k < 4; k++) { const t = at + k, c = chord(k), acc = k % 2 ? 2.5 : 0;                    // the gallop: long, short, short
      if (hole && k === 3) { [gl, gr].forEach((g) => H.strum(g, t, chord(3), 0.25, { mute: true, v: -4, shift })); continue; }
      [gl, gr].forEach((g, i) => { if (drop) { H.strum(g, t + (i ? 0.5 : 0), c, 0.25, { mute: true, v: -9 }); return; }
        H.strum(g, t, c, 0.5, { v: acc, shift, hard: 0.55 }); H.strum(g, t + 0.5, c, 0.25, { v: acc - 5, shift, hard: 0.45, mute: i === 1 && k % 2 === 0 }); H.strum(g, t + 0.75, c, 0.25, { up: true, v: acc - 3, shift, hard: 0.5 }); }); }
    [[0, 0], [1, 1], [2, 0], [3, 1]].forEach(([k, w]) => { if (!(hole && k === 3)) bass.note(LOW[chord(k)][w], at + k, drop ? 0.4 : 0.8, { shift, v: (w ? -2 : 0) - (drop ? 5 : 0) }); });
    stomp.hit(at, { v: drop ? -4 : 0 }); stomp.hit(at + 2, { v: drop ? -5 : -1 }); if (drop) stomp.hit(at + 1.5, { v: -4 });
    if (hole) { clap.hit(at + 3, { v: drop ? -3 : 0 }); clap.hit(at + 3.5, { v: drop ? -2 : 1.5 }); } else if (b < 10 || drop) clap.hit(at + 3, { v: -6 }); if (b < 10 || drop) clap.hit(at + 1, { v: -6 });
    if (b === 21) { swell.hit(at + 4 - 3.7, { v: 0 }); [2, 2.25, 2.5, 2.75].forEach((t, i) => crack.hit(at + t, { v: -7 + 2 * i })); }
    if (drop || b < 2) return;
    for (let i = 0; i < 16; i++) if (!(hole && i >= 12)) sn.hit(at + i / 4, { v: [-4, -9, -6, -5][i % 4] + (i === 4 || i === 12 ? 5 : 0) });
    if (wide || lift) { crack.hit(at + 1, { v: 0 }); if (!hole) crack.hit(at + 3, { v: 0 }); big.hit(at, { take: 0 }); big.hit(at + 2.5, { take: 1, v: -3 }); [0.5, 1.5, 2.5, 3.5].forEach((t) => tamb.hit(at + t, { v: 0 })); }
    else crack.hit(at + 1, { v: -5 });
    if (lift || wide) for (let k = 0; k < 4; k++) if (!(hole && k === 3)) { low.note(LOW[chord(k)][0].replace(/\d/, (d) => Number(d) + 1), at + k, 0.4, { shift }); low.note(LOW[chord(k)][0].replace(/\d/, (d) => Number(d) + 1), at + k + 0.5, 0.22, { shift, v: -4 }); low.note(LOW[chord(k)][0].replace(/\d/, (d) => Number(d) + 1), at + k + 0.75, 0.22, { shift, v: -3 }); }
    if (lift && hole) { ts.note('a4', at + 3, 0.3, { shift, v: 0 }); ts.note('e5', at + 3.5, 0.3, { shift, v: 1 }); } });
  S.render({ beats: 124, per: 4, tail: 2000, fade: 1100, lufs: -18, file: OUT + 'a', room: ROOM(-8, 200) });
}

// ================= B: Ten Paces. 34 bars of 3+3+2, 2.07 s each. 1-2 hands and guitar, 3-10 the hook, 11-18 the hook answered, 19-22 broad, 23-26 the guitar alone with the hands, 27-33 the hook a step up, 34 the end =================
if (on('b')) {
  const S = B.song({ beat: 60000 / 116, seed: 1893 });
  const HOOK = ['b4:0.25 b4:0.25 b4:0.5 c5:0.5 b4:1 a4:0.5 g#4:1', 'a4:0.5 g#4:0.5 f4:0.5 e4:1.5 r:1', 'b4:0.25 b4:0.25 b4:0.5 c5:0.5 b4:1 a4:0.5 g#4:1', 'c5:0.5 b4:0.5 a4:0.5 b4:1.5 r:1',
    'c5:0.25 c5:0.25 c5:0.5 d5:0.5 c5:1 b4:0.5 a4:1', 'b4:0.25 b4:0.25 b4:0.5 c5:0.5 b4:1 a4:0.5 g4:1', 'a4:0.5 g#4:0.5 a4:0.5 c5:1 a4:0.5 f4:1', 'g#4:0.5 f4:0.5 e4:2 r:1'];
  const HK = 'E F/E E F/E Am G F E', CH = `E E  ${HK}  ${HK}  Am G F E  E F/E E F/E  ${HK.split(' ').slice(0, 7).join(' ')}  E`;
  const ts = S.part('trumpet_short', { db: 1, pan: 0, send: -3, name: 'trumpet' }), tr = S.part('trumpet', { db: 1, pan: 0, send: -3, name: 'trumpet' }), gl = S.part('guitar', { db: -3.5, pan: -1, send: -8, made: true, name: 'guitar left' }), gr = S.part('guitar', { db: -4, pan: 1, send: -8, made: true, name: 'guitar right' }), gp = S.part('guitar', { db: -1, pan: -0.15, send: -5, made: true, name: 'guitar alone' });
  const bass = S.part('bass_pluck', { db: -10, pan: 0, send: -16 }), bone = S.part('trombone_short', { db: -6, pan: 0.6, send: -4 }), fid = S.part('fiddle_short', { db: -10, pan: -0.7, send: -6 }), horn = S.part('horn_loud', { db: -9, pan: 0.5, send: -4 }), clap = S.part('clap', { db: -12, pan: 0.7, send: -7 }), clap2 = S.part('clap', { db: -13, pan: -0.7, send: -7, name: 'hands left' }), clave = S.part('clave', { db: -14, pan: -0.55, send: -8 }), stomp = S.part('stomp', { db: -10, pan: 0, send: -9 }), big = S.part('drum', { db: -11, pan: 0, send: -7, name: 'big drum' }), crack = S.part('snare', { db: -10, pan: 0.1, send: -7 }), sn = S.part('snare_soft', { db: -15, pan: 0.12, send: -9 }), whip = S.part('slap', { db: -9, pan: 0.2, send: -2 }), rattle = S.part('rattle', { db: -14, pan: -0.3, send: -5 }), swell = S.part('cymbal_swell', { db: -15, pan: 0, send: -8 });
  // quick notes from the short trumpet, the ones he leans on from the long one
  const sing = (bar0, bars, q) => bars.forEach((b, i) => { let u = 0; for (const tok of b.split(/\s+/)) { const [n, d] = tok.split(':'), len = Number(d); if (n !== 'r') (len >= 1 ? tr : ts).note(n, (bar0 + i) * 4 + u, len >= 1 ? len * 0.92 : len * 0.8, { ...q, v: (q.v || 0) + (u === 0 ? 0.5 : len < 0.4 ? -1.5 : 0), swell: len >= 1.5 ? 2 : 0 }); u += len; } if (Math.abs(u - 4) > 1e-6) throw new Error('trumpet bar ' + (i + 1) + ': ' + u); });
  sing(2, HOOK, {}); sing(10, HOOK, { v: 0.5 }); tr.tune(18, 4, ['e5:3 d5:1', 'd5:2 b4:2', 'c5:1.5 b4:0.5 a4:2', 'g#4:1.5 a4:0.5 b4:2'], { slur: true, swell: 2, v: 1 }); sing(26, HOOK.slice(0, 7), { shift: 2, v: 1.5 });
  HOOK.slice(0, 4).forEach((b, i) => { let u = 0; for (const tok of b.split(/\s+/)) { const [n, d] = tok.split(':'); if (n !== 'r') { H.pick(gp, (22 + i) * 4 + u, B.up(n, -1), Number(d), { hard: 0.7, v: u === 0 ? -3 : -4 }); } u += Number(d); } });
  at4(CH, (b, chord) => { const at = b * 4, last = b === 33, first = b < 2, drop = b >= 22 && b < 26, broad = b >= 18 && b < 22, lift = b >= 26, second = b >= 10 && b < 18, shift = lift ? 2 : 0, i8 = lift ? b - 26 : second ? b - 10 : b - 2, hole = !broad && !first && (drop ? (b === 23 || b === 25) : [1, 3, 7].includes(i8));
    if (last) { [gl, gr].forEach((g) => H.strum(g, at, 'E', 2.5, { hard: 0.75, v: 2, shift })); bass.note('e1', at, 2.5, { shift, v: 1 }); big.hit(at, { take: 0, v: 2 }); whip.hit(at, { v: 1 }); bone.note('e3', at, 0.8, { shift, v: 1 }); bone.note('b2', at, 0.8, { shift }); ts.note('e5', at, 0.7, { shift, v: 0 }); return; }
    const THREE = [[0, 1.5, 2], [1.5, 1.5, 1], [3, 1, 0]];
    if (!drop) for (let k = 0; k < 8; k++) { const t = k / 2; if (hole && t >= 3) continue; const c = chord(t), acc = k === 0 || k === 3 || k === 6; [gl, gr].forEach((g, i) => { if (acc) H.strum(g, at + t, c, 0.5, { v: k === 0 ? 2 : 1, shift, hard: 0.6 }); else { H.strum(g, at + t, c, 0.25, { v: -5, shift, hard: 0.45, mute: i === (k % 2) }); H.strum(g, at + t + 0.25, c, 0.25, { up: true, v: -4, shift, hard: 0.45 }); } }); }
    THREE.forEach(([t, len, v], j) => { if (!(hole && t >= 3)) bass.note(LOW[chord(t)][j === 1 ? 1 : 0], at + t, len * 0.8, { shift, v: v - 1 - (drop ? 5 : 0) }); });
    // the hands: two people, one on the threes, one between them
    [0, 1.5, 3].forEach((t, j) => { if (!(hole && t >= 3)) clap.hit(at + t, { v: (j ? -2 : 0) - (drop ? 5 : 0) }); }); [0.5, 1, 2, 2.5].forEach((t) => clap2.hit(at + t, { v: drop ? -7 : -3 })); if (!hole) clap2.hit(at + 3.5, { v: -2 });
    if (b % 2 === 0) [0, 0.25, 0.5, 1.5, 1.75, 2].forEach((t) => clave.hit(at + t, { v: -t }));
    stomp.hit(at, { v: 0 }); if (drop) stomp.hit(at + 1.5, { v: -3 });
    if (b === 0) rattle.hit(at, { v: 0 }); if (hole) { if (drop) { stomp.hit(at + 3, {}); stomp.hit(at + 3.5, { v: 1 }); if (b === 25) whip.hit(at + 3, { v: 1 }); } else if (i8 === 3 || i8 === 7) whip.hit(at + 3, { v: i8 === 7 ? 1 : -1 }); else rattle.hit(at + 3, { v: 1 }); }
    if (b === 21) whip.hit(at + 3.5, { v: -2 }); if (b === 25) swell.hit(at + 4 - 4, { v: 0 });
    if (first || drop) return;
    big.hit(at, { take: 0 }); if (!hole) big.hit(at + 3, { take: 1, v: -2 }); crack.hit(at + 1.5, { v: -1 }); if (second || broad || lift) { for (let k = 0; k < 16; k++) if (!(hole && k >= 12)) sn.hit(at + k / 4, { v: [0, -6, -3, -6][k % 4] }); }
    if ((second || lift) && hole) { const [x, y] = i8 === 3 ? ['e3', 'b3'] : ['e3', 'e3']; bone.note(x, at + 3, 0.35, { shift, v: 0 }); bone.note(y, at + 3.5, 0.35, { shift, v: 1 }); bone.note('b2', at + 3, 0.35, { shift, v: -1 }); bone.note('g#2', at + 3.5, 0.35, { shift, v: -1 }); }
    if (second || lift) { const n = { E: 'e4', F: 'f4', Am: 'a4', G: 'g4' }; for (let k = 0; k < 16; k++) if (!(hole && k >= 12)) fid.note(n[chord(k / 4)], at + k / 4, 0.24, { shift, v: [0, -5, -3, -5][k % 4] + ([0, 6, 12].includes(k) ? 2 : 0) }); }
    if (broad) { horn.note({ Am: 'a3', G: 'g3', F: 'f3', E: 'e3' }[chord(0)], at, 3.8, { v: 0 }); horn.note({ Am: 'e3', G: 'd3', F: 'c4', E: 'b3' }[chord(0)], at, 3.8, { v: -2 }); }
    if (lift && !hole) horn.note({ E: 'b3', F: 'c4', Am: 'c4', G: 'b3' }[chord(0)], at, 2.8, { shift, v: -1 }); });
  S.render({ beats: 136, per: 4, tail: 2000, fade: 1100, lufs: -18, file: OUT + 'b', room: ROOM(-8, 165) });
}

// ================= C: Rail Gang. 31 bars, 2.4 s each. 1-4 the riff and the men, 5-12 the fiddle's hook on it, 13-20 the whistle's broad tune, 21-22 only hammer and men, 23-30 the hook a step up, 31 the end =================
if (on('c')) {
  const S = B.song({ beat: 600, seed: 1897 });
  const R1 = 'd3:0.5 d3:0.25 d3:0.25 f3:0.5 d3:0.5 g3:0.5 f3:0.25 d3:0.25 r:1', R2 = 'd3:0.5 d3:0.25 d3:0.25 f3:0.5 g3:0.5 a3:0.5 g3:0.25 f3:0.25 r:1', R3 = 'c3:0.5 c3:0.25 c3:0.25 e3:0.5 c3:0.5 g3:0.5 e3:0.25 c3:0.25 r:1', R4 = 'c3:0.5 c3:0.25 c3:0.25 e3:0.5 c3:0.5 d3:1 r:1';
  const HOOK = ['a4:0.5 d5:1 d5:0.5 c5:0.5 a4:0.5 r:1', 'a4:0.5 d5:1 e5:0.5 f5:0.5 d5:0.5 r:1', 'g5:0.5 f5:1 d5:0.5 c5:0.5 a4:0.5 r:1', 'c5:1 a4:0.5 c5:0.5 d5:1 r:1', 'a4:0.5 d5:1 d5:0.5 c5:0.5 a4:0.5 r:1', 'a4:0.5 d5:1 e5:0.5 f5:0.5 d5:0.5 r:1', 'g5:0.5 a5:0.5 g5:0.5 f5:0.5 e5:0.5 c5:0.5 r:1', 'c5:0.5 e5:0.5 d5:2 r:1'];
  const WIDE = ['d5:1.5 d5:0.5 f5:1 d5:1', 'c5:3 a4:1', 'c5:1.5 c5:0.5 e5:1 c5:1', 'd5:3 r:1', 'd5:1.5 d5:0.5 f5:1 g5:1', 'a5:3 f5:1', 'g5:1 f5:0.5 e5:0.5 d5:1 f5:1', 'e5:2 c#5:1 r:1'];
  const RIFFS = [R1, R2, R1, R4], ON = [R1, R2, R1, R4, R1, R2, R3, R4], CH = 'Dm Dm Dm C/Dm  Dm Dm Dm C/Dm Dm Dm C C/Dm  Bb F C Dm Bb F Gm A  Dm Dm  Dm Dm Dm C/Dm Dm Dm C C/Dm  Dm';
  const riff = S.part('guitar', { db: -4, pan: -0.9, send: -8, made: true, name: 'riff left' }), riff2 = S.part('guitar', { db: -5, pan: 0.9, send: -8, made: true, name: 'riff right' }), low = S.part('cello_short', { db: -11, pan: 0.4, send: -9 }), bass = S.part('bass_pluck', { db: -9.5, pan: 0, send: -16 }), fid = S.part('fiddle', { db: 2.5, pan: -0.1, send: -4, name: 'fiddle' }), fs = S.part('fiddle_short', { db: 2.5, pan: -0.1, send: -4, name: 'fiddle' }), wh = S.part('whistle', { db: 0, pan: 0.08, send: -3, made: true }), gl = S.part('guitar', { db: -4.5, pan: -1, send: -8, made: true, name: 'guitar left' }), gr = S.part('guitar', { db: -5, pan: 1, send: -8, made: true, name: 'guitar right' });
  const men = S.part('men', { db: -4, pan: 0.4, send: -2, made: true }), men2 = S.part('men', { db: -5, pan: -0.7, send: -2, made: true, name: 'men left' }), iron = S.part('anvil', { db: -9, pan: 0.42, send: -4, tone: [['lp', 7500]] }), stomp = S.part('stomp', { db: -10, pan: 0, send: -8 }), sn = S.part('snare_soft', { db: -14, pan: 0.3, send: -10 }), crack = S.part('snare', { db: -9, pan: 0.12, send: -7 }), big = S.part('drum', { db: -11, pan: 0, send: -7, name: 'big drum' }), tr = S.part('trumpet_short', { db: -5, pan: 0.38, send: -4 }), swell = S.part('cymbal_swell', { db: -15, pan: 0, send: -8 });
  const play = (bar, line, shift, v) => { let u = 0; for (const tok of line.split(/\s+/)) { const [n, d] = tok.split(':'), len = Number(d), q = { shift, v: (v || 0) + (u === 0 ? 1.5 : len < 0.3 ? -2 : 0) }; if (n !== 'r') { H.pick(riff, bar * 4 + u, n, len, { ...q, hard: 0.7 }); H.pick(riff2, bar * 4 + u, n, len, { ...q, hard: 0.5 }); low.note(n, bar * 4 + u, len * 0.8, q); if (len >= 0.5) bass.note(B.up(n, n[0] === 'a' || n[0] === 'g' ? -2 : -1), bar * 4 + u, len * 0.85, q); } u += len; } if (u !== 4) throw new Error('riff ' + u); };
  const bow = (bar0, q) => HOOK.forEach((b, i) => { let u = 0; for (const tok of b.split(/\s+/)) { const [n, d] = tok.split(':'), len = Number(d); if (n !== 'r') { if (len >= 1) fid.note(n, (bar0 + i) * 4 + u, len * 0.93, { ...q, swell: len >= 2 ? 2 : 0 }); else fs.note(n, (bar0 + i) * 4 + u, len * 0.9, { ...q, v: (q.v || 0) + (u === 0 ? 0 : -1) }); } u += len; } if (u !== 4) throw new Error('fiddle ' + u); });
  RIFFS.forEach((l, i) => play(i, l, 0, i < 2 ? -1 : 0)); ON.forEach((l, i) => { play(4 + i, l, 0); play(22 + i, l, 2, 1); });
  bow(4, {}); bow(22, { shift: 2, v: 1.5 }); H.whistle(wh, S, 12, 4, WIDE, { v: 0.5 }); H.whistle(wh, S, 22, 4, ['r:4', 'r:4', 'r:4', 'r:4', 'f5:3 r:1', 'a5:3 r:1', 'g5:3 r:1', 'a5:3 r:1'], { shift: 2, v: -5 });
  at4(CH, (b, chord) => { const at = b * 4, last = b === 30, wide = b >= 12 && b < 20, bare = b === 20 || b === 21, lift = b >= 22, shift = lift ? 2 : 0;
    const huh = (t, v) => { H.huh(men, at + t, { v }); H.huh(men2, at + t + 0.02, { v }); };
    if (last) { [gl, gr, riff].forEach((g) => H.strum(g, at, 'Dm', 2.5, { hard: 0.75, v: 2, shift })); bass.note('d2', at, 2.5, { shift, v: 1 }); big.hit(at, { take: 0, v: 2 }); iron.hit(at, { take: 2, v: 0 }); huh(0, 1.5); fs.note('d5', at, 0.8, { shift, v: 1 }); return; }
    if (bare) { [0, 1, 2, 3].forEach((t) => { stomp.hit(at + t, { v: t % 2 ? -3 : 0 }); }); huh(1, -1); huh(3, 0); iron.hit(at + 1, { take: 0, v: -1 }); iron.hit(at + 3, { take: 1, v: 0 }); if (b === 21) { huh(3.5, 1.5); iron.hit(at + 3.5, { take: 2, v: 1 }); swell.hit(at + 4 - 3.3, { v: 0 }); [2, 2.25, 2.5, 2.75].forEach((t, i) => crack.hit(at + t, { v: -6 + 2 * i })); } return; }
    // the train beat: sixteenths on the snare, the second and the fourth beat hit; the hole on the fourth belongs to the men
    stomp.hit(at, { v: 0 }); stomp.hit(at + 2, { v: -1 }); if (b >= 2) for (let k = 0; k < 16; k++) if (wide || k < 12) sn.hit(at + k / 4, { v: [-3, -8, -4, -6][k % 4] + (k === 4 || k === 12 ? 5 : 0) + (b < 4 ? -3 : 0) });
    if (!wide) { huh(3, b < 4 ? 0 : -1); iron.hit(at + 3, { take: 1, v: 0 }); if (b % 4 === 3) { huh(3.5, 1); iron.hit(at + 3.5, { take: 2, v: 1 }); } } else if (b % 2) { huh(3, -2); iron.hit(at + 3, { take: 0, v: -2 }); }
    if (b >= 4) { big.hit(at, { take: 0 }); big.hit(at + 2.5, { take: 1, v: -4 }); crack.hit(at + 1, { v: -2 }); if (wide) crack.hit(at + 3, { v: -1 }); }
    if (!wide && !lift && b >= 2) for (let k = 0; k < 12; k++) H.strum(k % 2 ? gr : gl, at + k / 4, chord(k / 4), 0.25, { mute: true, up: k % 2 === 1, hard: 0.5, v: (k === 4 || k === 5 ? 1 : -4) - (b < 4 ? 3 : 0) });
    if (wide || lift) for (let k = 0; k < 4; k++) { if (lift && k === 3) break; const c = chord(k), acc = k % 2 ? 2 : 0; [gl, gr].forEach((g, i) => { H.strum(g, at + k, c, 0.5, { v: acc - 1, shift, hard: 0.5 }); H.strum(g, at + k + 0.5, c, 0.25, { v: acc - 5, shift, hard: 0.45, mute: i === 0 }); H.strum(g, at + k + 0.75, c, 0.25, { up: true, v: acc - 3, shift, hard: 0.45 }); }); }
    if (wide) [0, 1, 2, 3].forEach((k) => { const [n1, n5] = LOW[chord(k)]; bass.note(k % 2 ? n5 : n1, at + k, 0.8, { v: k % 2 ? -2 : 0 }); [0, 0.5, 0.75].forEach((t, i) => low.note(B.up(n1, 1), at + k + t, i ? 0.22 : 0.4, { v: -2 - 2 * i })); });
    if (lift) { tr.note('a4', at + 3, 0.35, { shift, v: 0 }); if (b % 4 === 1) tr.note('d5', at + 3.5, 0.35, { shift, v: 1 }); } });
  S.render({ beats: 124, per: 4, tail: 2000, fade: 1100, lufs: -18, file: OUT + 'c', room: ROOM(-8, 300) });
}
