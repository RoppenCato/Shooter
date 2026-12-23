// the shape of an event: level every `step` ms from t, as a row of dB numbers
// node tools/sfx-shape.js FILE step ms t1 t2 ...
const K = require('./sfxkit.js');
const [f, step, ms, ...ts] = process.argv.slice(2); const x = K.load(f), n = Math.round(+step * 48);
for (const t of ts) { let line = ''; for (let i = 0; i * +step < +ms; i++) { const a = Math.round(+t * 48000) + i * n; line += String(Math.round(K.toDb(K.rms(x.subarray(a, a + n))))).padStart(4); } console.log(String(t).padStart(7) + ':' + line); }
