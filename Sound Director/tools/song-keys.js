#!/usr/bin/env node
// song-keys: the key and mode of a transcribed song as it goes, and a chord a bar, section by section (study.js names one key for the whole).
//   node tools/song-keys.js work/study/<slug> FROM-TO@BPM[/BEATS] ...      times in seconds, e.g. 0-125@112 125-180@112/3
// For each stretch: where bar one lies (the beat over which the chords change), the home note and the
// mode (the scale that holds the most of what sounds, the home note weighed by the bass), the chords, and the top line's range.
'use strict';
const fs = require('fs'), path = require('path'), args = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(path.join(args[0], 'notes.json'), 'utf8')), P = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MODES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], 'harmonic minor': [0, 2, 3, 5, 7, 8, 11], 'spanish (phrygian major)': [0, 1, 4, 5, 7, 8, 10] };
const CH = { '': [0, 4, 7], m: [0, 3, 7], sus: [0, 5, 7], 5: [0, 7] };
for (const a of args.slice(1)) {
  const [, f, t, bpm, beats] = a.match(/^([\d.]+)-([\d.]+)@([\d.]+)(?:\/(\d))?$/), bar = 60 / +bpm * +(beats || 4), ns = d.notes.filter((n) => n.t >= +f && n.t < +t);
  // the beat first (where the most notes start), then which beat is bar one: the one over which the harmony changes the most
  const beat = 60 / +bpm; let bo = [0, 0]; for (let o = 0; o < beat; o += 0.01) { let s = 0; for (const n of ns) { const p = (n.t - +f - o + 1000 * beat) % beat, q = Math.min(p, beat - p); if (q < 0.05) s += n.v; } if (s > bo[0]) bo = [s, o]; }
  const chroma = (x, y) => { const c = new Float64Array(12); for (const n of d.notes) { const o = Math.min(n.t + n.d, y) - Math.max(n.t, x); if (o > 0) c[n.n % 12] += o * n.v * (n.n < 52 ? 2 : 1); } const l = Math.hypot(...c) || 1; return c.map((v) => v / l); };
  let off = [-1, 0]; for (let k = 0; k < +(beats || 4); k++) { const o = bo[1] + k * beat; let s = 0, m = 0; for (let x = +f + o; x < +t - bar / 2; x += bar) { const u = chroma(x - bar / 2, x), w = chroma(x + 0.02, x + bar / 2); s += 1 - u.reduce((q, v, i) => q + v * w[i], 0); m++; } if (s / m > off[0]) off = [s / m, o]; }
  const pc = new Float64Array(12), bs = new Float64Array(12); for (const n of ns) { const w = Math.min(n.d, 2) * n.v; pc[n.n % 12] += w; if (n.n < 52) bs[n.n % 12] += w; }
  const tot = pc.reduce((x, y) => x + y, 0), bt = bs.reduce((x, y) => x + y, 0) || 1, fits = [];
  for (let r = 0; r < 12; r++) for (const [m, iv] of Object.entries(MODES)) { const inn = iv.reduce((s, i) => s + pc[(r + i) % 12], 0) / tot; fits.push([inn + 0.5 * bs[r] / bt + 0.35 * pc[r] / tot + 0.15 * pc[(r + 7) % 12] / tot + 0.25 * pc[(r + iv[2]) % 12] / tot, `${P[r]} ${m}`, inn]); }
  fits.sort((x, y) => y[0] - x[0]);
  const line = []; for (let s = +f + off[1]; s + bar / 2 < +t; s += bar) { const c = new Float64Array(12), b = new Float64Array(12); for (const n of d.notes) { const o = Math.min(n.t + n.d, s + bar) - Math.max(n.t, s); if (o > 0) { c[n.n % 12] += o * n.v; if (n.n < 52) b[n.n % 12] += o * n.v; } } const ct = c.reduce((x, y) => x + y, 0), bb = b.reduce((x, y) => x + y, 0) || 1; if (ct < 0.2) { line.push('-'); continue; } let best = [-9, '']; for (let r = 0; r < 12; r++) for (const [k, iv] of Object.entries(CH)) { const v = iv.reduce((x, i) => x + c[(r + i) % 12], 0) / ct + 0.5 * b[r] / bb - (k === '5' ? 0.08 : k === 'sus' ? 0.06 : 0); if (v > best[0]) best = [v, P[r] + k]; } line.push(best[1]); }
  const top = ns.filter((n) => n.n >= 64).map((n) => n.n).sort((x, y) => x - y), nm = (n) => P[n % 12] + (Math.floor(n / 12) - 1);
  console.log(`\n${a}: bar one ${(+f + off[1]).toFixed(2)} s; ${fits.slice(0, 3).map((x) => `${x[1]} (${(100 * x[2]).toFixed(0)}% in it)`).join(' | ')}; ${(ns.length / (+t - +f)).toFixed(1)} notes/s; top ${top.length ? nm(top[Math.floor(top.length * 0.1)]) + '..' + nm(top[Math.floor(top.length * 0.9)]) : '-'}`);
  for (let i = 0; i < line.length; i += 8) console.log(`  ${String(i + 1).padStart(3)}  ${line.slice(i, i + 8).map((x) => x.padEnd(6)).join('')}`);
}
