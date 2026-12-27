#!/usr/bin/env node
// sfxkit: the studio's offline kit for building a sound effect from recordings and noise (Hank, SD, 2026-12-22).
// A set's build file (sfx\<set>\build.js) requires this, layers its sounds sample by sample and writes 48 kHz 16-bit
// mono WAVs. Nothing here plays a sound or needs an audio device; ffmpeg (tools\paths.json) decodes the recordings.
// Everything is a Float32Array at 48 kHz. Times are in milliseconds unless a name says seconds, levels in dB.
//
//   node tools\sfxkit.js env FILE...      the loudness of a recording in 10 ms steps, to see where its sounds are
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const SR = 48000;
const ROOT = path.resolve(__dirname, '..');
const PATHS = JSON.parse(fs.readFileSync(path.join(__dirname, 'paths.json'), 'utf8'));
const n = (ms) => Math.max(0, Math.round(ms * SR / 1000));
const lin = (db) => Math.pow(10, db / 20);
const toDb = (v) => 20 * Math.log10(Math.max(v, 1e-10));

// ---- in and out -----------------------------------------------------------------------------------------
const cache = new Map();
/** A recording (WAV, FLAC, OGG, MP3) as mono 48 kHz samples. The path is relative to the studio folder. */
function load(file) {
  const abs = path.isAbsolute(file) ? file : path.join(ROOT, file);
  if (!cache.has(abs)) {
    if (!fs.existsSync(abs)) throw new Error('no such recording: ' + abs);
    const buf = cp.execFileSync(PATHS.ffmpeg, ['-v', 'error', '-i', abs, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
    cache.set(abs, new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  }
  return Float32Array.from(cache.get(abs));
}
function save(file, x) {
  const abs = path.isAbsolute(file) ? file : path.join(ROOT, file);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(abs, b);
  return abs;
}

// ---- sources ----------------------------------------------------------------------------------------------
/** A seeded stream of numbers from 0 to 1, the same every run. */
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
/** Noise: 'white', 'pink' (equal per octave) or 'brown' (low and soft). Peak about 1. */
function noise(ms, kind, seed) {
  const r = rng(seed || 1), x = new Float32Array(n(ms));
  if (kind === 'pink') { let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < x.length; i++) { const w = r() * 2 - 1; b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; x[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.2; b6 = w * 0.115926; }
  } else if (kind === 'brown') { let y = 0; for (let i = 0; i < x.length; i++) { y = 0.995 * y + (r() * 2 - 1) * 0.06; x[i] = y; }
  } else for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1;
  return x;
}
/** A sine that glides from one pitch to another (for the thump under a shot, where the ear hears no pitch). */
function sweep(ms, hzFrom, hzTo) {
  const x = new Float32Array(n(ms)); let ph = 0;
  for (let i = 0; i < x.length; i++) { const k = i / x.length, hz = hzFrom * Math.pow(hzTo / hzFrom, k); ph += 2 * Math.PI * hz / SR; x[i] = Math.sin(ph); }
  return x;
}

// ---- filters ----------------------------------------------------------------------------------------------
function coef(type, hz, q, gainDb) {
  const w0 = 2 * Math.PI * Math.min(hz, SR * 0.49) / SR, c = Math.cos(w0), s = Math.sin(w0), al = s / (2 * (q || 0.7071));
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else { const A = Math.pow(10, (gainDb || 0) / 40);
    if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    else { const sq = 2 * Math.sqrt(A) * al, up = type === 'hishelf' ? -1 : 1;   // loshelf / hishelf
      b0 = A * ((A + 1) - up * (A - 1) * c + sq); b1 = up * 2 * A * ((A - 1) - up * (A + 1) * c); b2 = A * ((A + 1) - up * (A - 1) * c - sq);
      a0 = (A + 1) + up * (A - 1) * c + sq; a1 = -up * 2 * ((A - 1) + up * (A + 1) * c); a2 = (A + 1) + up * (A - 1) * c - sq; } }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
function biquad(x, k) { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = k[0] * x[i] + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
const lp = (x, hz, q) => biquad(x, coef('lp', hz, q));
const hp = (x, hz, q) => biquad(x, coef('hp', hz, q));
const bp = (x, hz, q) => biquad(x, coef('bp', hz, q || 1));
const peak = (x, hz, db, q) => biquad(x, coef('peak', hz, q || 1, db));
const loshelf = (x, hz, db) => biquad(x, coef('loshelf', hz, 0.7071, db));
const hishelf = (x, hz, db) => biquad(x, coef('hishelf', hz, 0.7071, db));
/** A low-pass (or 'hp') whose corner glides from one frequency to another over the sound: bright first, dark last. */
function glide(x, hzFrom, hzTo, type, q, overMs) {
  const y = new Float32Array(x.length), len = overMs ? n(overMs) : x.length; let x1 = 0, x2 = 0, y1 = 0, y2 = 0, k;
  for (let i = 0; i < x.length; i++) {
    if (i % 16 === 0) k = coef(type || 'lp', hzFrom * Math.pow(hzTo / hzFrom, Math.min(1, i / len)), q);
    const v = k[0] * x[i] + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}

// ---- level and shape ----------------------------------------------------------------------------------------
const gain = (x, db) => { const g = lin(db), y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * g; return y; };
function peakOf(x) { let p = 0, at = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > p) { p = a; at = i; } } return { peak: p, at, ms: at * 1000 / SR }; }
function rms(x) { let e = 0; for (let i = 0; i < x.length; i++) e += x[i] * x[i]; return Math.sqrt(e / Math.max(1, x.length)); }
/** Scale so the loudest sample sits at this level (dBFS). */
function norm(x, db) { const p = peakOf(x).peak; return p > 0 ? gain(x, (db === undefined ? -1 : db) - toDb(p)) : x; }
/** A straight rise over attackMs, a hold, then a fall that drops 60 dB in fallMs (a natural, curved decay). */
function shape(x, attackMs, holdMs, fallMs) {
  const y = new Float32Array(x.length), a = n(attackMs), h = a + n(holdMs), tau = (fallMs * SR / 1000) / 6.908;
  for (let i = 0; i < x.length; i++) y[i] = x[i] * (i < a ? i / a : i < h ? 1 : Math.exp(-(i - h) / tau));
  return y;
}
function fade(x, inMs, outMs) { const y = Float32Array.from(x), a = n(inMs), b = n(outMs);
  for (let i = 0; i < a && i < y.length; i++) y[i] *= i / a;
  for (let i = 0; i < b && i < y.length; i++) y[y.length - 1 - i] *= i / b; return y; }
/** Soft clipping: makes a burst dense, as a loud sound is on a recording. drive 1 is gentle, 4 is hard. */
function sat(x, drive) { const y = new Float32Array(x.length), k = 1 / Math.tanh(drive); for (let i = 0; i < x.length; i++) y[i] = Math.tanh(x[i] * drive) * k; return y; }
/** A slow, uneven swell on a tail (the roll of an echo): depth 0 to 1, about hz wobbles a second. */
function wobble(x, depth, hz, seed) { const r = rng(seed || 7), y = new Float32Array(x.length), step = Math.round(SR / hz); let a = 1, b = 1;
  for (let i = 0; i < x.length; i++) { if (i % step === 0) { a = b; b = 1 - depth * r(); } const k = (i % step) / step; y[i] = x[i] * (a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * k))); } return y; }

// ---- time ---------------------------------------------------------------------------------------------------
function cut(x, fromMs, lenMs) { const a = n(fromMs); return Float32Array.from(x.subarray(a, lenMs === undefined ? x.length : Math.min(x.length, a + n(lenMs)))); }
/** Play faster (rate above 1: higher and shorter) or slower (below 1: lower and longer). */
function rate(x, r) { const m = Math.floor((x.length - 3) / r), y = new Float32Array(Math.max(0, m));
  for (let i = 0; i < m; i++) { const p = i * r, j = Math.floor(p), t = p - j, a = x[j - 1] || 0, b = x[j], c = x[j + 1], d = x[j + 2];
    y[i] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); } return y; }
function reverse(x) { return Float32Array.from(x).reverse(); }
/** Where the sound starts: the first sample within dbUnder (default 30) of the peak, in ms. */
function onset(x, dbUnder) { const p = peakOf(x).peak * lin(-(dbUnder || 30)); let i = 0; while (i < x.length && Math.abs(x[i]) < p) i++; return i * 1000 / SR; }
/** The recording from just before its own first sound (preMs, default 1), for lenMs. */
function head(x, lenMs, preMs, dbUnder) { return cut(x, Math.max(0, onset(x, dbUnder) - (preMs === undefined ? 1 : preMs)), lenMs); }
/** Cut away the quiet before and after: to the first and last sample above thrDb, with preMs and postMs kept. */
function trim(x, thrDb, preMs, postMs) { const t = lin(thrDb === undefined ? -60 : thrDb) * Math.max(peakOf(x).peak, 1e-9); let a = 0, b = x.length - 1;
  while (a < x.length && Math.abs(x[a]) < t) a++; while (b > a && Math.abs(x[b]) < t) b--;
  return Float32Array.from(x.subarray(Math.max(0, a - n(preMs === undefined ? 2 : preMs)), Math.min(x.length, b + n(postMs === undefined ? 10 : postMs)))); }
/** The separate sounds in a recording: [{ atMs, lenMs, peakDb }], split where it stays under thrDb for gapMs. */
function events(x, thrDb, gapMs) { const t = lin(thrDb === undefined ? -40 : thrDb) * peakOf(x).peak, gap = n(gapMs || 60), out = []; let s = -1, last = -1, pk = 0;
  for (let i = 0; i <= x.length; i++) { const a = i < x.length ? Math.abs(x[i]) : 0;
    if (a >= t) { if (s < 0) { s = i; pk = 0; } last = i; if (a > pk) pk = a; }
    else if (s >= 0 && (i - last > gap || i === x.length)) { out.push({ atMs: s * 1000 / SR, lenMs: (last - s) * 1000 / SR, peakDb: +toDb(pk).toFixed(1) }); s = -1; } }
  return out; }
/** Sum layers: [[samples, atMs, dB], ...]. A layer's atMs is where its first sample lands. */
function mix(layers, lenMs) {
  let len = lenMs ? n(lenMs) : 0; if (!lenMs) for (const [x, at] of layers) len = Math.max(len, n(at || 0) + x.length);
  const y = new Float32Array(len);
  for (const [x, at, db] of layers) { const o = n(at || 0), g = lin(db || 0); for (let i = 0; i < x.length && o + i < len; i++) y[o + i] += x[i] * g; }
  return y;
}
/** Place a layer so that its own loudest sample lands at atMs (so every layer of a strike hits in the same millisecond). */
function onPeak(x, atMs, db) { return [x, atMs - peakOf(x).ms, db || 0]; }

// ---- the place: an echo made of a few early returns and a tail that darkens as it dies ----------------------------
function fft(re, im, inv) {
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= N; len <<= 1) { const a = (inv ? 2 : -2) * Math.PI / len;
    for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), h = i + k + len / 2;
      const tr = re[h] * c - im[h] * s, ti = re[h] * s + im[h] * c; re[h] = re[i + k] - tr; im[h] = im[i + k] - ti; re[i + k] += tr; im[i + k] += ti; } }
  if (inv) for (let i = 0; i < N; i++) { re[i] /= N; im[i] /= N; }
}
function convolve(x, h) {
  const len = x.length + h.length - 1; let N = 1; while (N < len) N <<= 1;
  const ar = new Float64Array(N), ai = new Float64Array(N), br = new Float64Array(N), bi = new Float64Array(N);
  ar.set(x); br.set(h); fft(ar, ai); fft(br, bi);
  for (let i = 0; i < N; i++) { const r = ar[i] * br[i] - ai[i] * bi[i], m = ar[i] * bi[i] + ai[i] * br[i]; ar[i] = r; ai[i] = m; }
  fft(ar, ai, true); return Float32Array.from(ar.subarray(0, len));
}
/**
 * The echo of a place, to lay under a dry sound (the result has no dry sound in it).
 *   returns: [[ms, dB, lowpassHz], ...]   single echoes off walls (a street's far side, a rock face)
 *   tail: { startMs, fallMs (to -60 dB), db, fromHz, toHz, wobble, riseMs }   the roll after them, darker as it dies
 */
function echo(x, o) {
  const tail = o.tail, total = Math.max(tail ? tail.startMs + tail.fallMs : 0, ...(o.returns || []).map(r => r[0] + 30)) + 20;
  const ir = new Float32Array(n(total)), r = rng(o.seed || 3);
  for (const [ms, db, hz] of o.returns || []) {       // each return a tiny smear, not a click: walls are rough
    let b = new Float32Array(n(6)); for (let i = 0; i < b.length; i++) b[i] = (r() * 2 - 1) * Math.exp(-i / (SR * 0.0012));
    b = lp(b, hz || 4000); let e = 0; for (let i = 0; i < b.length; i++) e += b[i] * b[i];      // unit energy: a noisy sound comes back at `db`
    const at = n(ms), g = lin(db) / Math.sqrt(e); for (let i = 0; i < b.length && at + i < ir.length; i++) ir[at + i] += b[i] * g; }
  if (tail) { let t = noise(tail.fallMs, 'white', (o.seed || 3) + 11);
    t = glide(t, tail.fromHz || 4000, tail.toHz || 500, 'lp', 0.7071);
    t = shape(t, tail.riseMs || 25, 0, tail.fallMs); if (tail.wobble) t = wobble(t, tail.wobble, 9, (o.seed || 3) + 5);
    t = gain(norm(t, 0), tail.db - 22);                // a dense tail sums: 22 dB keeps `db` close to the level heard
    const at = n(tail.startMs); for (let i = 0; i < t.length && at + i < ir.length; i++) ir[at + i] += t[i]; }
  return convolve(x, ir);
}

// ---- measuring (the same hearing-weighted loudness as tools\sfx-level.js --weighted) ------------------------------
function loud(x) { const y = hishelf(hp(x, 100), 1500, 4), w = n(50), st = n(5); let best = 0;
  for (let s = 0; s + w <= Math.max(y.length, w); s += st) { let e = 0; for (let i = s; i < Math.min(s + w, y.length); i++) e += y[i] * y[i]; best = Math.max(best, e / w); }
  return 10 * Math.log10(best + 1e-20); }
/** The loudness of a recording in 10 ms steps as one line of digits (9 is the peak, each step down 4 dB, . is silence). */
function envLine(x, stepMs) { const st = n(stepMs || 10), pk = peakOf(x).peak; let s = '';
  for (let i = 0; i < x.length; i += st) { let p = 0; for (let j = i; j < Math.min(i + st, x.length); j++) p = Math.max(p, Math.abs(x[j])); const d = Math.floor(9 + toDb(p / pk) / 4); s += d < 0 ? '.' : String(d); }
  return s; }

module.exports = { SR, ROOT, n, lin, toDb, load, save, rng, noise, sweep, lp, hp, bp, peak, loshelf, hishelf, glide, gain, peakOf, rms, norm, shape, fade, sat, wobble,
  cut, rate, reverse, onset, head, trim, events, mix, onPeak, fft, convolve, echo, loud, envLine };

if (require.main === module) {
  const [cmd, ...files] = process.argv.slice(2);
  if (cmd !== 'env' || !files.length) { console.log('node tools\\sfxkit.js env FILE...   the loudness in 10 ms steps (9 the peak, each digit 4 dB, . silence) and the separate sounds'); process.exit(0); }
  for (const f of files) { const x = load(path.resolve(f));
    console.log(path.basename(f).padEnd(26) + (x.length / SR * 1000).toFixed(0).padStart(5) + ' ms  ' + envLine(x));
    console.log(' '.repeat(26) + events(x, -30, 40).map(e => `${e.atMs.toFixed(0)}+${e.lenMs.toFixed(0)}ms ${e.peakDb}dB`).join('  ')); }
}
