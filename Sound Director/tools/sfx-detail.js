// a closer look at events: noise-like (a break: many pieces) or tonal (a clank: a few ringing modes)?
// node tools/sfx-detail.js FILE t1 t2 ...   (seconds)
const K = require('./sfxkit.js');
const SR = 48000;
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), u = i + k, v = u + len / 2, tr = re[v] * c - im[v] * s, ti = re[v] * s + im[v] * c; re[v] = re[u] - tr; im[v] = im[u] - ti; re[u] += tr; im[u] += ti; } } }
function spec(x, from, len) { const n = 4096, re = new Float64Array(n), im = new Float64Array(n), L = Math.min(len, n);
  for (let i = 0; i < L; i++) re[i] = (x[from + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (L - 1))); fft(re, im);
  const p = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) p[i] = re[i] * re[i] + im[i] * im[i]; return p; }
function flat(p, lo, hi) { const a = Math.round(lo * 4096 / SR), b = Math.round(hi * 4096 / SR); let g = 0, m = 0, c = 0; for (let i = a; i < b; i++) { g += Math.log(p[i] + 1e-20); m += p[i]; c++; } return Math.exp(g / c) / (m / c + 1e-20); }
function cent(p) { let a = 0, b = 0; for (let i = 4; i < p.length; i++) { a += p[i] * i; b += p[i]; } return a / b * SR / 4096; }
function tops(p, k) { const out = []; const q = Array.from(p); for (let j = 0; j < k; j++) { let bi = 0; for (let i = 8; i < q.length; i++) if (q[i] > q[bi]) bi = i; out.push(Math.round(bi * SR / 4096)); for (let i = Math.max(0, bi - 12); i < Math.min(q.length, bi + 12); i++) q[i] = 0; } return out; }
const x = K.load(process.argv[2]);
console.log('  at s   flat 0-40  40-125  125-400 ms   centre Hz (0-40, 125-400)   clicks in 0.8 s   level dB at 0.1 0.2 0.4 0.6 0.8 s   loudest modes Hz (40-125 ms)');
for (const ts of process.argv.slice(3)) { const t = Math.round(+ts * SR);
  const p0 = spec(x, t, 1920), p1 = spec(x, t + 1920, 4080), p2 = spec(x, t + 6000, 4096), p3 = spec(x, t + 10000, 4096);
  const f2 = (flat(p2, 1000, 10000) + flat(p3, 1000, 10000)) / 2;
  // clicks: 2 ms envelope jumps of 2.5x over the 6 ms before, above 1/30 of the event's top
  const H = 96, e = []; for (let i = 0; i < 400; i++) { let s = 0; for (let j = 0; j < H; j++) { const v = x[t + i * H + j] || 0; s += v * v; } e.push(Math.sqrt(s / H)); }
  const top = Math.max(...e.slice(0, 30)); let clicks = 0, lastc = -9; for (let i = 3; i < 400; i++) { const before = (e[i - 1] + e[i - 2] + e[i - 3]) / 3; if (e[i] > before * 2.5 && e[i] > top / 30 && i - lastc > 3) { clicks++; lastc = i; } }
  const lev = [0.1, 0.2, 0.4, 0.6, 0.8].map(s => { const a = t + Math.round(s * SR); return K.toDb(K.rms(x.subarray(a, a + 1440))).toFixed(0); });
  console.log(`${(+ts).toFixed(3).padStart(7)} ${flat(p0, 1000, 10000).toFixed(2).padStart(9)} ${flat(p1, 1000, 10000).toFixed(2).padStart(7)} ${f2.toFixed(2).padStart(8)}      ${String(Math.round(cent(p0))).padStart(6)} ${String(Math.round(cent(p2))).padStart(6)}  ${String(clicks).padStart(14)}      ${lev.join(' ').padEnd(26)}   ${tops(p1, 5).join(' ')}`); }
