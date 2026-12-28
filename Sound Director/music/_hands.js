// What the library has no single notes of, made in code for the band (Hank, SD, 2026-12-27): the strummed guitar, the whistle, the gang.
// Used with music\_band.js:   const H = require('../_hands.js')
//
//   H.strum(part, atBeat, chord, beats, { up, v, hard, mute, shift })     a chord across the strings of a steel guitar
//   H.pick(part, atBeat, note, beats, { v, hard, mute, shift })           one string
//   H.whistle(part, S, bar0, per, ['a4:1 c5:1 ...'], { v, shift, oct })   a whistled line, slid from note to note
//   H.huh(part, atBeat, { v, low })                                       six men at once (sfx\ref\yell, CC0), cut short
'use strict';
const B = require('./_band.js'), K = B.K, r = K.rng(1877), store = new Map();
// ---- one steel string: a burst of noise that runs round a loop as long as the note's period and loses its top first ----
function string(f, ms, o) {
  const N = 48000 / f, c = 0.5 - 0.38 * o.hard, whole = Math.floor(N - c - 0.3), frac = N - c - whole, ap = (1 - frac) / (1 + frac), t60 = o.mute ? 0.11 : 2.6 * Math.pow(110 / f, 0.45), g = Math.pow(10, -3 / (f * t60)), n = K.n(ms), y = new Float32Array(n), len = Math.ceil(N);
  let e = new Float32Array(len); for (let i = 0; i < len; i++) e[i] = r() * 2 - 1; let s = 0; const k = 0.25 + 0.7 * o.hard; e = e.map((v) => (s += k * (v - s))); const pos = Math.max(1, Math.round(len * 0.14)); e = e.map((v, i) => v - 0.9 * e[(i - pos + len) % len]);
  const mean = e.reduce((a, b) => a + b, 0) / len; const line = new Float32Array(whole); let p = 0, x1 = 0, a1 = 0, b1 = 0;
  for (let i = 0; i < n; i++) { const out = line[p]; const lo = (1 - c) * out + c * x1; x1 = out; const q = ap * lo + a1 - ap * b1; a1 = lo; b1 = q; const inn = g * q + (i < len ? e[i] - mean : 0); line[p] = inn; p = (p + 1) % whole; y[i] = inn; }
  return K.gain(y, -20 - K.toDb(K.rms(y.subarray(0, Math.min(n, K.n(90))))));
}
const box = (x) => K.hishelf(K.peak(K.peak(K.peak(K.hp(x, 85), 112, 3, 1.6), 215, 2.5, 1.4), 420, -2, 1.2), 2600, -6);     // the guitar's body
const CHORD = { 'C#m': 'c#3 g#3 c#4 e4 g#4', 'C#': 'c#3 g#3 c#4 f4 g#4', 'G#m': 'g#2 d#3 g#3 b3 d#4', 'G#': 'g#2 d#3 g#3 c4 d#4', 'D#': 'd#3 g3 a#3 d#4 g4', B: 'b2 f#3 b3 d#4 f#4', Ebm: 'eb3 bb3 eb4 gb4', Gb: 'f#2 c#3 f#3 a#3 c#4', Abm: 'g#2 d#3 g#3 b3 d#4', Am: 'a2 e3 a3 c4 e4', A: 'a2 e3 a3 c#4 e4', C: 'c3 e3 g3 c4 e4', G: 'g2 d3 g3 b3 g4', F: 'f2 c3 f3 a3 c4', E: 'e2 b2 e3 g#3 b3 e4', Em: 'e2 b2 e3 g3 b3 e4', Dm: 'd3 a3 d4 f4', D: 'd3 a3 d4 f#4', Gm: 'g2 d3 g3 bb3 d4', Bb: 'bb2 f3 bb3 d4 f4', Bm: 'b2 f#3 b3 d4 f#4', 'F#': 'f#2 c#3 f#3 a#3 c#4', 'F#m': 'f#2 c#3 f#3 a3 c#4', Cm: 'c3 g3 c4 eb4 g4', Fm: 'f2 c3 f3 ab3 c4', Eb: 'eb3 g3 bb3 eb4 g4', Ab: 'ab2 eb3 ab3 c4 eb4', Db: 'db3 f3 ab3 db4 f4', Bbm: 'bb2 f3 bb3 db4 f4' };
function made(key, make) { const c = store.get(key) || []; if (!c.length) store.set(key, c); if (c.length < 3) { const x = make(); c.push(x); return x; } return c[Math.floor(r() * 3)]; }
function strum(part, at, chord, beats, q) {
  q = q || {}; const hard = q.hard === undefined ? 0.6 : q.hard, shift = q.shift || 0, ms = Math.round(beats * part.beat), notes = CHORD[chord].split(' '); if (!notes) throw new Error('no such chord ' + chord);
  const x = made([chord, shift, ms, q.up, hard, q.mute].join(), () => { const ns = q.up ? notes.slice(-3).reverse() : notes, gap = q.up ? 5 : 7;
    const l = ns.map((t, i) => [string(B.hz(t) * Math.pow(2, (shift + 0.06 * (r() - 0.5)) / 12), ms + 60 - i * gap, { hard: hard * (0.9 + 0.2 * r()), mute: q.mute }), i * gap, (q.up ? -2 : 0) - 0.7 * i * (q.up ? 1 : 0.5) + (i === 0 && !q.up ? -1 : 0)]);
    return K.fade(box(K.mix(l, ms + 60)), 0.3, 55); });
  part.put(x, at, (q.v || 0) + 1.4 * (r() - 0.5), 8 * (r() - 0.5));
}
function pick(part, at, note, beats, q) {
  q = q || {}; const hard = q.hard === undefined ? 0.75 : q.hard, ms = Math.round(beats * part.beat), f = B.hz(note) * Math.pow(2, (q.shift || 0) / 12);
  part.put(made(['p', f.toFixed(1), ms, hard, q.mute].join(), () => K.fade(box(string(f, ms + 50, { hard, mute: q.mute })), 0.3, 45)), at, (q.v || 0) + 1.2 * (r() - 0.5), 5 * (r() - 0.5));
}
// ---- a man whistling: one line, the pitch slides between notes, scoops into the first, shakes late on the long ones, a thin breath ----
function whistle(part, S, bar0, per, bars, q) {
  q = q || {}; const beat = S.beat, ev = []; bars.forEach((b, i) => { let u = 0; for (const tok of b.trim().split(/\s+/)) { const [n, d] = tok.split(':'); if (n !== 'r') ev.push([(i * per + u) * beat, Number(d) * beat, B.hz(n) * Math.pow(2, (q.shift || 0) / 12 + (q.oct || 0))]); u += Number(d); } if (Math.abs(u - per) > 1e-6) throw new Error('whistle bar ' + (i + 1) + ' has ' + u + ' beats: ' + b); });
  const n = K.n(bars.length * per * beat + 300), y = new Float32Array(n), br = K.noise(n / 48, 'white', 5); let ph = 0, z1 = 0, z2 = 0, hzNow = ev[0][2] * 0.97, amp = 0, k = -1;
  for (let i = 0; i < n; i++) { const t = i / 48; while (k + 1 < ev.length && ev[k + 1][0] <= t) { k++; if (k === 0 || ev[k][0] - ev[k - 1][0] - ev[k - 1][1] > 5) hzNow = ev[k][2] * 0.965; }
    let want = 0, f = hzNow; if (k >= 0) { const [a, d, h] = ev[k], u = t - a, next = ev[k + 1], joined = next && Math.abs(next[0] - a - d) < 5, gap = joined ? (next[2] === h ? 55 : 22) : 45; f = h;
      if (u < d - gap) want = u < 60 ? 1 : 0.86 + 0.14 * Math.exp(-(u - 60) / 200); else want = joined && next[2] !== h ? 0.45 : 0; if (u > 260 && d > 420) f *= 1 + 0.009 * Math.min(1, (u - 260) / 260) * Math.sin(2 * Math.PI * 5.6 * (u - 260) / 1000); }
    hzNow += (f - hzNow) / (48 * 16); amp += (want - amp) / (48 * (want > amp ? 9 : 14)); ph += 2 * Math.PI * hzNow / 48000;
    const w = 2 * Math.PI * hzNow / 48000, q0 = 0.9965; z2 = z1 * 2 * q0 * Math.cos(w) - z2 * q0 * q0 + br[i] * 0.01; const res = z2; z2 = z1; z1 = res;      // the breath rings at the note
    y[i] = amp * (Math.sin(ph) + 0.035 * Math.sin(2 * ph + 0.4) + 0.012 * Math.sin(3 * ph) + 0.08 * res + 0.006 * br[i]) * 0.4; }
  part.put(y, bar0 * per, q.v || 0);
}
// ---- six men, one word: short shouts lowered a little and cut, no two at the same instant ----
const MEN = [['yell7', 0.72, 0], ['yell13', 0.66, 9], ['2yell1', 0.6, 4], ['1yell2', 0.74, 14], ['3grunt3', 0.68, 0], ['1yell7', 0.64, 19]]; let men = null;
function huh(part, at, q) {
  q = q || {}; men = men || [0, 1].map((take) => { const l = MEN.map(([f, k, late], i) => { let x = K.trim(K.load(`sfx/ref/yell/${f}.flac`), -7, 5, 40); x = K.rate(x, k * (take ? 1.04 - 0.015 * i : 1)); return [K.norm(K.fade(K.cut(x, 0, 250 + 14 * i), 6, 130), -6), late * (take ? 0.6 : 1), i > 3 ? -3 : 0]; }); return K.hishelf(K.peak(K.lp(K.hp(K.mix(l), 150), 7000), 750, 3, 1), 1400, 7); });
  part.put(men[Math.floor(r() * 2)], at, q.v || 0, -10);
}
module.exports = { strum, pick, whistle, huh, string, CHORD };
