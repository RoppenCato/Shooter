#!/usr/bin/env node
// song-map: what a finished recording does over time, for a song Robin brings (beside transcribe.js, which hears only pitches).
//   node tools/song-map.js SONG.mp3 [--step 10]
// Every ten seconds: loudness; where the energy lies (five bands, % of the weighted power); how much of it is struck (drums,
// plucks: a line across the spectrum) against held (voices, strings: a line along time); strikes a second; left and right
// against each other (0 one point, 1 wide); and the beat, with how sure it is (under 0.15: free time, no beat to speak of).
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process'), PATHS = require('./paths.json');
const args = process.argv.slice(2), file = args[0], STEP = args.includes('--step') ? +args[args.indexOf('--step') + 1] : 10;
const SR = 24000, N = 1024, HOP = 240;                                     // 10 ms frames
const raw = spawnSync(PATHS.ffmpeg, ['-v', 'error', '-i', file, '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }).stdout;
const pcm = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2), n = pcm.length >> 1, F = Math.floor((n - N) / HOP), B = N / 2;
const cos = new Float32Array(B), sin = new Float32Array(B), win = new Float32Array(N), rev = new Uint16Array(N);
for (let i = 0; i < B; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = -Math.sin(2 * Math.PI * i / N); }
for (let i = 0; i < N; i++) { win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); let r = 0; for (let b = 1, k = i; b < N; b <<= 1, k >>= 1) r = (r << 1) | (k & 1); rev[i] = r; }
function fft(re, im) {
  for (let i = 0; i < N; i++) if (rev[i] > i) { let t = re[i]; re[i] = re[rev[i]]; re[rev[i]] = t; t = im[i]; im[i] = im[rev[i]]; im[rev[i]] = t; }
  for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let k = 0; k < h; k++) { const c = cos[k * st], d = sin[k * st], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
const mag = new Float32Array(F * B), re = new Float32Array(N), im = new Float32Array(N);       // left in the real part, right in the imaginary: one FFT for the sum
for (let f = 0; f < F; f++) { for (let i = 0; i < N; i++) { const p = (f * HOP + i) * 2; re[i] = (pcm[p] + pcm[p + 1]) * 0.5 * win[i]; im[i] = 0; } fft(re, im); for (let k = 0; k < B; k++) mag[f * B + k] = Math.hypot(re[k], im[k]); }
const med = (a) => { a.sort((x, y) => x - y); return a[a.length >> 1]; };
const hz = (k) => k * SR / N, edges = [0, 120, 500, 2000, 6000, 12001], flux = new Float32Array(F), held = new Float64Array(F), struck = new Float64Array(F), band = Array.from({ length: 5 }, () => new Float64Array(F));
for (let f = 0; f < F; f++) {
  let fl = 0;
  for (let k = 1; k < B; k++) { const m = mag[f * B + k], p = m * m; band[edges.findIndex((e, i) => hz(k) < edges[i + 1])][f] += p; if (f > 1) fl += Math.max(0, Math.log1p(20 * m) - Math.log1p(20 * mag[(f - 2) * B + k])); }
  flux[f] = fl;
  if (f % 3 === 0) for (let k = 4; k < B - 8; k += 3) {                                         // median along time against median across the spectrum
    const t = [], s = []; for (let j = -8; j <= 8; j += 2) t.push(mag[Math.min(F - 1, Math.max(0, f + j)) * B + k]); for (let j = -8; j <= 8; j += 2) s.push(mag[f * B + Math.min(B - 1, Math.max(0, k + j))]);
    const h = med(t) ** 2, q = med(s) ** 2, w = mag[f * B + k] ** 2 * Math.min(1, hz(k) / 400); held[f] += w * h / (h + q + 1e-12); struck[f] += w * q / (h + q + 1e-12); }
}
const loc = new Float32Array(F); for (let f = 0; f < F; f++) { let m = 0, c = 0; for (let j = Math.max(0, f - 30); j < Math.min(F, f + 30); j++) { m += flux[j]; c++; } loc[f] = Math.max(0, flux[f] - m / c); }
function beat(a, b) { let best = [0, 0]; const s0 = loc.subarray(a, b); let e = 0; for (const x of s0) e += x * x; for (let bpm = 60; bpm <= 180; bpm += 0.5) { const lag = 6000 / bpm; let s = 0; for (const [m, w] of [[1, 1], [2, 0.7], [4, 0.5]]) { const l = Math.round(lag * m); let c = 0; for (let i = 0; i + l < s0.length; i++) c += s0[i] * (0.5 * s0[i + l] + 0.25 * (s0[i + l - 1] || 0) + 0.25 * (s0[i + l + 1] || 0)); s += w * c * s0.length / Math.max(1, s0.length - l); } s /= 2.2 * e + 1e-9; if (s > best[0]) best = [s, bpm]; } return best; }
const thr = loc.slice().sort()[Math.floor(F * 0.9)];
const db = (x) => 10 * Math.log10(Math.max(x, 1e-12)), sum = (a, i, j) => { let s = 0; for (let k = i; k < j; k++) s += a[k]; return s; };
console.log(`${file}: ${(n / SR).toFixed(0)} s\n  from   level   <120 -500 -2k  -6k  up   struck  strikes/s  width   beat (sure)`);
for (let a = 0; a < F - 100; a += STEP * 100) {
  const b = Math.min(F, a + STEP * 100), bs = band.map((x) => sum(x, a, b)), t = bs.reduce((x, y) => x + y, 0) || 1, h = sum(held, a, b), q = sum(struck, a, b); let on = 0, ms = 0, sd = 0, pw = 0;
  for (let f = a + 1; f < b - 1; f++) if (loc[f] > thr * 0.6 && loc[f] >= loc[f - 1] && loc[f] > loc[f + 1]) on++;
  for (let i = a * HOP; i < b * HOP; i++) { const l = pcm[2 * i], r = pcm[2 * i + 1]; ms += (l + r) ** 2; sd += (l - r) ** 2; pw += (l * l + r * r) / 2; }
  const [c, bpm] = beat(Math.max(0, a - 500), Math.min(F, b + 500)), s = a / 100;
  console.log(`  ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}  ${db(pw / ((b - a) * HOP)).toFixed(1).padStart(6)}   ${bs.map((x) => String(Math.round(100 * x / t)).padStart(4)).join(' ')}   ${String(Math.round(100 * q / (h + q + 1e-9))).padStart(4)}%  ${(on / ((b - a) / 100)).toFixed(1).padStart(7)}   ${(sd / (ms + sd + 1e-9)).toFixed(2).padStart(6)}   ${bpm.toFixed(1).padStart(6)} (${c.toFixed(2)})`);
}
