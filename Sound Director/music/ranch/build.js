#!/usr/bin/env node
// Three tunes for the ranch between the levels, for Robin to pick from (Hank, SD, 2026-12-27; all "mine").
//     node music\ranch\build.js [a b c]        writes work\music\ranch-<x>.wav
//
// One guitar, somebody playing in the evening. A and B are real players' work: two of Lucas Gonze's "Ghost Solos" (tunes of the
// 1800s, CC0), as he recorded them, only the silence at the ends cut and the level matched. C is this game's own,
// written here and played on one real string of the same guitar (sfx\ref\strings\gonze_string_d), every other note that
// string quicker or slower. Sonic Pi cannot start on this PC (no sound device), so C is played by this script.
//
//        whose            time and speed            key       mood
//   A    Death Valley Waltz (Gonze)   3/4, at ease    D         an old waltz, a little sad, open
//   B    Frog in the Well (Gonze)     2/4, light       D         a porch tune, brighter, somebody in a good mood
//   C    Coming Home (Hank, SD)       6/8, 60 a minute  G        slow and warm: the thumb on the low strings, the tune over it
//
// Not a loop (mine): a tune, then 40 s of only the wind, then the tune again. A man rests between songs.
'use strict';
const K = require('../../tools/sfxkit.js'), GS = 'Inspiration/ghost-solos/', ALT = 'work/dl-2026-12-24/ghost-solos/', fs = require('fs'), { spawnSync } = require('child_process'), FF = require('../../tools/paths.json').ffmpeg;
const from = (f) => K.load((fs.existsSync(GS + f) ? GS : ALT) + f);
const tidy = (x, tailMs) => K.fade(K.trim(x, -42, 60, 250), 4, tailMs);

// ---- C: Coming Home ---------------------------------------------------------------------------------------------------
// 6/8 in G, a bar is 2 s, an eighth 1/3 s. Bars 1-8 the tune; 9-16 the tune, its end turned up; 17-24 the second idea, higher;
// 25-32 the tune home, the last bar held. The hook is the first two bars: up d g b, and down again a g d.
const EIGHTH = 2000 / 6;
const TUNE = [
  'd4:2 g4:1 b4:3 | a4:2 g4:1 d4:3 | e4:2 g4:1 c5:2 b4:1 | g4:3 d4:3 | e4:2 g4:1 b4:3 | c5:2 b4:1 g4:3 | a4:2 b4:1 a4:2 f#4:1 | g4:6',
  'd4:2 g4:1 b4:3 | a4:2 g4:1 d4:3 | e4:2 g4:1 c5:2 b4:1 | g4:3 b4:3 | e4:2 g4:1 b4:3 | c5:2 b4:1 g4:2 a4:1 | b4:2 a4:1 f#4:2 a4:1 | g4:5 b4:1',
  'c5:2 d5:1 e5:3 | d5:2 b4:1 g4:3 | a4:2 b4:1 c5:3 | a4:2 g4:1 f#4:3 | e5:2 d5:1 c5:3 | b4:2 g4:1 e4:3 | a4:2 b4:1 c5:2 a4:1 | d4:4 r:2',
  'd4:2 g4:1 b4:3 | a4:2 g4:1 d4:3 | e4:2 g4:1 c5:2 b4:1 | g4:3 d4:3 | e4:2 g4:1 b4:3 | c5:2 b4:1 g4:3 | a4:3 f#4:3 | g4:6'];
const CHORDS = ['G G C G Em C D G', 'G G C G Em C D G', 'C G Am D C Em Am D', 'G G C G Em C D G'].join(' ').split(' ');
// [the thumb's first note, its second, and the fingers' three between, low to high]
const HAND = { G: ['g2', 'd3', ['g3', 'b3', 'd4']], C: ['c3', 'g2', ['g3', 'c4', 'e4']], D: ['d3', 'a2', ['a3', 'd4', 'f#4']], Em: ['e3', 'b2', ['g3', 'b3', 'e4']], Am: ['a2', 'e3', ['a3', 'c4', 'e4']] };
const midi = (t) => { const m = /^([a-g])(#?)(\d)$/.exec(t); return 12 * (Number(m[3]) + 1) + { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1]] + (m[2] ? 1 : 0); };
const hz = (t) => 440 * Math.pow(2, (midi(t) - 69) / 12);
const src = K.hp(K.hp(K.load('sfx/ref/strings/gonze_string_d.flac'), 200), 200), on = K.onset(src, 24);
// one string: hard 0 to 1 (a soft one is duller, as a finger's is), low ones given back their own note and some edge
function pluck(note, lenMs, hard, cents) {
  const f = hz(note), r = f / 293.2 * Math.pow(2, cents / 1200); let x = K.cut(K.rate(K.cut(src, Math.max(0, on - 2 * r), lenMs * r + 30), r), 0, lenMs);
  if (f < 200) x = K.peak(K.peak(x, f, 7, 1.4), 1300, 3, 0.7);
  return K.norm(K.fade(K.lp(x, 1300 + 2700 * hard), 0.5, Math.min(160, lenMs * 0.3)), 0);
}
function comingHome() {
  const r = K.rng(1880), L = [], bars = TUNE.join('|').split('|').map((b) => b.trim());
  if (bars.length !== 32 || CHORDS.length !== 32) throw new Error('32 bars, not ' + bars.length + ' / ' + CHORDS.length);
  // he leans into the middle of every four bars and lets the end of it go; the tune's second time is played softer
  let clock = 0, swell = 0; const LEAN = [-1.5, 0.5, 1.5, -0.5, 0, 1.5, 0.5, -2.5], TIME = [0, -3, 1.5, -1];
  const put = (note, at, lenMs, db, hard) => L.push([pluck(note, lenMs, Math.max(0.1, hard + swell * 0.06), 5 * (r() - 0.5)), 60 + at + 14 * (r() - 0.3), db + swell + 1.6 * (r() - 0.5)]);
  bars.forEach((bar, k) => {
    const slow = k === 31 ? 1.12 : k === 30 ? 1.07 : k % 8 === 7 ? 1.03 : 1, e = EIGHTH * slow, [b1, b2, fin] = HAND[CHORDS[k]], last = k === 31;
    swell = LEAN[k % 8] + TIME[k >> 3];
    let u = 0; for (const tok of bar.split(/\s+/)) { const [p, d] = tok.split(':'); if (p !== 'r') put(p, clock + u * e, last ? 5200 : Math.max(900, d * e * 1.5), u === 0 ? 0 : -1.5, 0.75); u += Number(d); }
    if (u !== 6) throw new Error('bar ' + (k + 1) + ' has ' + u + ' eighths');
    put(b1, clock - 12, last ? 6000 : 1900, -1.5, 0.4);
    if (last) { fin.forEach((n, i) => put(n, clock + 40 + 45 * i, 5200, -8, 0.45)); clock += 6 * e; return; }
    put(b2, clock + 3 * e, 1400, -4, 0.35);
    // the fingers: between the thumb's two, never on the tune's own note; the first bar of each eight a little barer
    const sung = bar.split(/\s+/).map((t) => t.split(':')[0]);
    [[2, 1], [4, 0], [5, 2]].forEach(([at, i]) => { const n = sung.includes(fin[i]) ? fin[(i + 2) % 3] : fin[i]; if (!(k % 8 === 0 && at === 2)) put(n, clock + at * e, 900, -11, 0.3); });
    clock += 6 * e;
  });
  const dry = K.mix(L, clock + 4200), porch = K.lp(dry, 2600);   // boards and a wall behind him
  return K.fade(K.peak(K.mix([[dry, 0, 0], [porch, 13, -15], [porch, 29, -18], [porch, 47, -21]]), 190, -2, 0.9), 2, 1800);
}
const ALL = { a: () => tidy(from('01-death-valley-waltz.ogg'), 400), b: () => tidy(from('07-frog-in-the-well.ogg'), 400), c: () => tidy(comingHome(), 900) };
// the few highest strokes held under `top` by a hand on the knob: 3 ms ahead, back in 120 ms
function held(x, top) { const n = x.length, a = K.n(3), g = new Float32Array(n).fill(1), y = new Float32Array(n); const down = Math.exp(-1 / (0.12 * K.SR));
  let k = 1; for (let i = 0; i < n; i++) { const w = Math.min(1, top / (Math.abs(x[i]) + 1e-9)); k = Math.min(w, 1 - (1 - k) * down); g[i] = k; }
  let m = 1; for (let i = n - 1; i >= 0; i--) { m = Math.min(g[i], m + 1 / a); g[i] = m; } for (let i = 0; i < n; i++) y[i] = x[i] * g[i]; return y; }
const want = process.argv.slice(2);
for (const [k, make] of Object.entries(ALL)) { if (want.length && !want.includes(k)) continue;
  let x = make(); K.save(`work/music/ranch-${k}.wav`, x); const lufs = () => Number([...spawnSync(FF, ['-hide_banner', '-nostats', '-i', `work/music/ranch-${k}.wav`, '-af', 'ebur128', '-f', 'null', '-']).stderr.toString().matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1]);
  x = K.gain(x, -22 - lufs());                 // all three at -22 LUFS, so the louder one does not win by it
  if (K.peakOf(x).peak > K.lin(-2)) x = held(x, K.lin(-2));
  K.save('work/music/ranch-' + k + '.wav', x); console.log('ranch-' + k, (x.length / 48000).toFixed(1) + ' s, ' + lufs() + ' LUFS, peak ' + K.toDb(K.peakOf(x).peak).toFixed(1) + '\n  ' + K.envLine(x, 1000)); }
