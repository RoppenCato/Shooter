// What the build scripts of the levels share since wave 18 (Hank, SD, 2026-12-28): pieces cut from recordings, loops without a seam, slow changes, rooms.
// Every wave before it carries its own copy of these.
'use strict';
const K = require('../tools/sfxkit.js'), REF = 'sfx/ref/', PRE = 2, SR = 48;
const load = (f) => K.load(REF + f), whole = (f, r) => K.rate(load(f), r || 1);
const even = (x, db) => K.gain(x, db - K.toDb(K.rms(x)));                                    // brought to an average loudness
const clip = (x, len) => K.cut(x, 0, len);
// a stretch of a recording: fromMs in the file, lenMs of the result, played at `rate`
const part = (file, fromMs, lenMs, rate, inMs, outMs) => K.norm(K.fade(clip(K.rate(K.cut(load(file), fromMs, lenMs * rate + 10), rate), lenMs), inMs, outMs), 0);
// a strike from its own first sound, falling away inside its length
function hit(file, lenMs, rate, fallMs) { const r = rate || 1, x = clip(K.rate(K.head(load(file), lenMs * r + 30, 2, 30), r), lenMs); return K.norm(K.shape(K.fade(x, 0.5, 4), 0, lenMs * 0.3, fallMs || lenMs), 0); }
const thud = (i, len, r, lp) => K.lp(hit('kenney/impactSoft_heavy_00' + (((i % 5) + 5) % 5) + '.ogg', len, r, len * 0.85), lp);
const cloth = (i, len, r, a) => K.norm(K.shape(K.lp(K.hp(K.rate(K.head(load('kenney/cloth' + i + '.ogg'), len * r + 20, 2, 26), r), 200), 5200), a || len * 0.2, len * 0.3, len * 0.7), 0);
const finish = (x, lpHz, tailDb, outMs, hpHz) => K.fade(K.norm(K.trim(K.lp(K.hp(x, hpHz || 60), lpHz || 10000), tailDb || -48, PRE, 10), -1), 0, outMs || 10);
// a loudness that moves through [ms, 0 to 1] points; and through [ms, dB] points
const line = (x, pts) => { const y = new Float32Array(x.length); for (let i = 0, k = 0; i < x.length; i++) { const t = i / SR; while (k < pts.length - 2 && t > pts[k + 1][0]) k++; const [a, b] = [pts[k], pts[k + 1]], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); y[i] = x[i] * (a[1] + (b[1] - a[1]) * u); } return y; };
const ride = (x, pts) => { const y = new Float32Array(x.length); for (let i = 0, k = 0; i < x.length; i++) { const t = i / SR; while (k < pts.length - 2 && t > pts[k + 1][0]) k++; const [a, b] = [pts[k], pts[k + 1]], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); y[i] = x[i] * K.lin(a[1] + (b[1] - a[1]) * u); } return y; };
const at = (pts, t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return pts[pts.length - 1][1]; };
// loops: `fold` lays what runs over the end under the beginning (equal power); `wrap` lets single strikes run over the join
function fold(w, lenMs, foldMs) { const N = K.n(lenMs), f = K.n(foldMs), y = new Float32Array(N); if (w.length < N + f) throw new Error('fold: ' + ((N + f - w.length) / 48).toFixed(0) + ' ms short'); for (let i = 0; i < N; i++) y[i] = i < f ? w[i] * Math.sin(Math.PI / 2 * i / f) + w[N + i] * Math.cos(Math.PI / 2 * i / f) : w[i]; return y; }
function wrap(x, lenMs) { const N = K.n(lenMs), y = new Float32Array(N); for (let i = 0; i < x.length; i++) y[i % N] += x[i]; return y; }
// a long stretch made of a short one: laid over itself again and again, equal power, each time from another place
function spread(x, lenMs, foldMs, seed) { const r = K.rng(seed || 5), f = K.n(foldMs), y = new Float32Array(K.n(lenMs)); let o = -f; while (o < y.length) { const from = Math.floor(r() * x.length * 0.35), n = Math.min(x.length - from, Math.floor(x.length * (0.62 + 0.3 * r()))); for (let i = 0; i < n; i++) { const p = o + i; if (p < 0 || p >= y.length) continue; const a = i < f ? Math.sin(Math.PI / 2 * i / f) : 1, b = n - i < f ? Math.sin(Math.PI / 2 * (n - i) / f) : 1; y[p] += x[from + i] * a * b; } o += n - f; } return y; }
// what a room gives back: a soft answer that starts after firstMs and dies in fallMs, ever duller. dB against the dry sound
function room(x, seed, fallMs, fromHz, toHz, firstMs, db, extraMs) { const ir = K.shape(K.glide(K.noise(fallMs, 'white', seed), fromHz, toHz, 'lp', 0.7), Math.min(30, firstMs), 0, fallMs * 0.42), wet = K.convolve(x, ir), g = K.toDb(K.rms(x)) - K.toDb(K.rms(wet)); return K.mix([[x, 0, 0], [wet, firstMs, g + db]], x.length / SR + (extraMs === undefined ? fallMs : extraMs)); }
// water on the move: noise that has a throat, and never stands still
function rush(ms, seed, hz, lpHz, depth, speed) { return K.norm(K.wobble(K.wobble(K.lp(K.peak(K.hp(K.noise(ms, 'pink', seed), 90), hz, 5, 0.6), lpHz), depth, speed, seed + 1), depth * 0.6, speed * 3.7, seed + 2), 0); }
const run = (SOUNDS, OUT) => { require('fs').mkdirSync(OUT, { recursive: true }); const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(SOUNDS)) { if (want.length && !want.includes(name)) continue;
    for (let v = 1; v <= (s.count || 1); v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x); console.log((name + '_' + v).padEnd(17) + (x.length / 48000).toFixed(3).padStart(7) + ' s  peak ' + K.toDb(K.peakOf(x).peak).toFixed(1).padStart(5) + ' at ' + K.peakOf(x).ms.toFixed(0).padStart(5) + '  loud ' + K.loud(x).toFixed(1) + ' rms ' + K.toDb(K.rms(x)).toFixed(1) + '  ' + K.envLine(x, x.length / 48 / 60).slice(0, 62)); } } };
module.exports = { K, PRE, load, whole, even, clip, part, hit, thud, cloth, finish, line, ride, at, fold, wrap, spread, room, rush, run };
