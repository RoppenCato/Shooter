// the level of a recording over time, in steps: is there a steady stretch to loop?
const K = require('./sfxkit.js');
const f = process.argv[2], step = +(process.argv[3] || 250), x = K.load(f), n = Math.round(step * 48);
let line = '';
for (let i = 0, k = 0; i + n <= x.length; i += n, k++) { const s = x.subarray(i, i + n);
  const b = [K.lp(s, 250), K.hp(K.lp(s, 1000), 250), K.hp(K.lp(s, 4000), 1000), K.hp(s, 4000)].map(y => K.rms(y) ** 2), t = b.reduce((a, c) => a + c, 0) || 1;
  console.log(`${(i / 48000).toFixed(2).padStart(6)} s  ${K.toDb(K.rms(s)).toFixed(1).padStart(6)} dB  peak ${K.toDb(K.peakOf(s).peak).toFixed(1).padStart(6)}   ${b.map(v => String(Math.round(100 * v / t)).padStart(3)).join(' ')}`); }
