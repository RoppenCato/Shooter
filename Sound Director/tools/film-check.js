// film-check.js: is every sound in a film where it was meant to be, and how loud did it come out?
//
//   node tools/film-check.js FILM.mp4 --set out/wave-2-guns/game LIST.json [LIST.json ...]
//
// A LIST is what the film's maker laid: { seconds, sounds: [{ t, name, k }] } (Virgil, AD's work\fx\arms-<gun>\sounds.json).
// Several lists are the film's parts in order; each part is as long as its "seconds".
// The set's own json gives each sound's files, gain and loudest moment (peak_ms); a sound is laid with that moment on t.
//
// For each sound it prints: where it was meant to be, how many ms early (-) or late (+) the film has it, how sure
// that is (1 = the film's wave there is this sound's wave), and how loud it came out against how loud it was laid.
// Then the whole film's peak, the samples at full scale, and its loudest and quietest sounds. Hank, SD, 2026-12-24.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const P = JSON.parse(fs.readFileSync(path.join(__dirname, 'paths.json'), 'utf8'));
const FF = P.ffmpeg || 'C:/dev/ffmpeg/bin/ffmpeg.exe', SR = 48000;
const args = process.argv.slice(2), film = args.shift(); let set = null; const lists = [];
while (args.length) { const a = args.shift(); if (a === '--set') set = args.shift(); else lists.push(a); }
if (!film || !set || !lists.length) { console.log('node tools/film-check.js FILM.mp4 --set out/<set>/game LIST.json [LIST.json ...]'); process.exit(1); }
function decode(file) {
  const r = spawnSync(FF, ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error('ffmpeg: ' + file + ' ' + r.stderr);
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2);
}
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -120);
const lib = JSON.parse(fs.readFileSync(path.join(set, fs.readdirSync(set).find((f) => f.endsWith('.json'))), 'utf8')).sounds;
const x = decode(film), cache = {};
const wave = (f) => cache[f] || (cache[f] = decode(path.join(set, f)));
let off = 0, worst = 0, clipped = 0, pk = 0; const rows = [];
for (const v of x) { const a = Math.abs(v); if (a > pk) pk = a; if (a >= 0.999) clipped++; }
console.log(`${film}: ${(x.length / SR).toFixed(2)} s, peak ${db(pk).toFixed(1)} dBFS, ${clipped} samples at full scale\n`);
console.log('part       at s    sound                    early/late ms   sure   laid dBFS   in the film dBFS');
for (const lf of lists) {
  const j = JSON.parse(fs.readFileSync(lf, 'utf8')), part = j.gun || path.basename(path.dirname(lf));
  for (const s of [...j.sounds].sort((a, b) => a.t - b.t)) {
    const d = lib[s.name]; if (!d) { console.log(`${part}: ${s.name} is not in the set`); continue; }
    const k = (s.k | 0) % d.files.length, w = wave(d.files[k]), pms = Array.isArray(d.peak_ms) ? d.peak_ms[k] : d.peak_ms || 0;
    const p = Math.round(pms * SR / 1000), T = Math.round((off + s.t) * SR);
    // the piece of the sound around its loudest moment: 10 ms before to 30 ms after
    const a0 = Math.max(0, p - 480), a1 = Math.min(w.length, p + 1440), seg = w.subarray(a0, a1), S = T - (p - a0);
    let es = 0; for (const v of seg) es += v * v;
    let best = -2, lag = 0;
    for (let L = -2880; L <= 2880; L++) {            // 60 ms either way
      const b = S + L; if (b < 0 || b + seg.length > x.length) continue;
      let c = 0, ef = 0; for (let i = 0; i < seg.length; i++) { const f = x[b + i]; c += seg[i] * f; ef += f * f; }
      const r = c / Math.sqrt(es * ef + 1e-20); if (r > best) { best = r; lag = L; }
    }
    let laid = 0; for (const v of seg) laid = Math.max(laid, Math.abs(v)); laid *= d.gain;
    let got = 0; for (let i = 0; i < seg.length; i++) { const q = S + lag + i; if (q >= 0 && q < x.length) got = Math.max(got, Math.abs(x[q])); }
    const ms = lag * 1000 / SR; if (best > 0.5) worst = Math.max(worst, Math.abs(ms));
    rows.push({ name: s.name, got: db(got), laid: db(laid), sure: best });
    console.log(`${part.padEnd(10)} ${(off + s.t).toFixed(3).padStart(6)}  ${(s.name + ' ' + (k + 1)).padEnd(24)} ${(ms >= 0 ? '+' : '') + ms.toFixed(1).padStart(5)}        ${best.toFixed(2)}   ${db(laid).toFixed(1).padStart(6)}      ${db(got).toFixed(1).padStart(6)}`);
  }
  off += j.seconds;
}
const sure = rows.filter((r) => r.sure > 0.5), diff = sure.map((r) => r.got - r.laid).sort((a, b) => a - b);
console.log(`\n${rows.length} sounds; ${sure.length} found for sure. The furthest of those from its moment: ${worst.toFixed(1)} ms.`);
if (diff.length) console.log(`Came out against laid: from ${diff[0].toFixed(1)} to ${diff[diff.length - 1].toFixed(1)} dB (middle ${diff[diff.length >> 1].toFixed(1)}).`);
