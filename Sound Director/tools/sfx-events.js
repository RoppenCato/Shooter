// lists the events in a recording: where each starts, how loud, how long it rings, where its energy is
// node tools/sfx-events.js FILE [thrDbUnderPeak=22] [minGapMs=90]
const K = require('./sfxkit.js');
const f = process.argv[2], thr = +(process.argv[3] || 22), gap = +(process.argv[4] || 90);
const x = K.load(f), SR = 48000, H = 240;                      // 5 ms hops
const env = new Float32Array(Math.floor(x.length / H));
for (let i = 0; i < env.length; i++) { let s = 0; for (let j = 0; j < H; j++) { const v = x[i * H + j]; s += v * v; } env[i] = Math.sqrt(s / H); }
let top = 0; for (const v of env) if (v > top) top = v;
const floor = [...env].sort((a, b) => a - b)[Math.floor(env.length * 0.2)];
const on = top * Math.pow(10, -thr / 20);
console.log(`${f}: ${(x.length / SR).toFixed(2)} s, top ${K.toDb(top).toFixed(1)} dB, quiet fifth ${K.toDb(floor).toFixed(1)} dB, events over ${K.toDb(on).toFixed(1)} dB`);
console.log('  start s   peak dB  ring ms(-20)  ring ms(-35)   <250  250-1k  1-4k  4-8k  >8k   next s');
const ev = []; let last = -1e9;
for (let i = 1; i < env.length; i++) {
  if (env[i] > on && env[i] > env[i - 1] * 2 && (i - last) * 5 > gap) { ev.push(i); last = i; }
  else if (env[i] > on && (i - last) * 5 <= gap) last = last;   // inside an event
}
for (let k = 0; k < ev.length; k++) {
  const i0 = ev[k], end = k + 1 < ev.length ? ev[k + 1] : env.length;
  let pk = 0, pi = i0; for (let i = i0; i < Math.min(end, i0 + 40); i++) if (env[i] > pk) { pk = env[i]; pi = i; }
  const ring = db => { const t = pk * Math.pow(10, -db / 20); let i = pi; while (i < end && env[i] > t) i++; return (i - i0) * 5; };
  const seg = x.subarray(Math.max(0, i0 * H - 480), Math.min(x.length, i0 * H + Math.min((end - i0) * H, SR * 0.6)));
  const b = [K.lp(seg, 250), K.hp(K.lp(seg, 1000), 250), K.hp(K.lp(seg, 4000), 1000), K.hp(K.lp(seg, 8000), 4000), K.hp(seg, 8000)].map(y => K.rms(y) ** 2), s = b.reduce((a, c) => a + c, 0) || 1;
  console.log(`${(i0 * 5 / 1000).toFixed(3).padStart(9)} ${K.toDb(pk).toFixed(1).padStart(9)} ${String(ring(20)).padStart(13)} ${String(ring(35)).padStart(13)}  ${b.map(v => String(Math.round(100 * v / s)).padStart(5)).join(' ')}  ${k + 1 < ev.length ? ((ev[k + 1] - i0) * 5 / 1000).toFixed(2).padStart(6) : ''}`);
}
