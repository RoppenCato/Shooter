// a loop's seam in the game's own OGG: decoded length, the jump from the last sample to the first, against a typical step
const K = require('./sfxkit.js'); const x = K.load(process.argv[2]);
let d = 0; for (let i = 1; i < x.length; i++) d += Math.abs(x[i] - x[i - 1]); d /= x.length - 1;
let worst = 0; for (let i = 1; i < x.length; i++) worst = Math.max(worst, Math.abs(x[i] - x[i - 1]));
console.log(`${process.argv[2]}: ${x.length} samples (${(x.length / 48000).toFixed(4)} s), seam jump ${Math.abs(x[0] - x[x.length - 1]).toFixed(4)}, typical step ${d.toFixed(4)}, largest step inside ${worst.toFixed(4)}`);
// level of the 100 ms before the seam against the 100 ms after
const a = x.subarray(x.length - 4800), b = x.subarray(0, 4800); console.log(`  last 100 ms ${K.toDb(K.rms(a)).toFixed(1)} dB, first 100 ms ${K.toDb(K.rms(b)).toFixed(1)} dB`);
