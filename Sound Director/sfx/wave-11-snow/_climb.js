#!/usr/bin/env node
// Up the frozen falls, hand over hand, as the game plays it (Hank, SD, 2026-12-27).   node sfx\wave-11-snow\_climb.js   -> work\sfx\wave-11-snow\climb_L.wav, _R.wav
// A hand bites every 0.27 s (Wade, GD's 0.64 m at 2.4 m a second). First with the axe's sound in both hands, then with the spike in his left, then down again.
'use strict';
const K = require('../../tools/sfxkit.js'), fs = require('fs'), W = 'work/sfx/wave-11-snow/', SET = JSON.parse(fs.readFileSync('out/wave-11-snow/game/wave-11-snow.json', 'utf8')).sounds;
const STEP = 0.64 / 2.4, len = K.n(17000), out = [new Float32Array(len), new Float32Array(len)], n = {}, only = { axe: [], spike: [] };
const own = (f) => K.load('out/wave-11-snow/game/' + f), wind = [K.load(W + 'cliff_wind_L.wav'), K.load(W + 'cliff_wind_R.wav')];
for (let i = 0; i < len; i++) { const u = Math.min(1, i / 48000, (len - i) / 48000 / 1.5); for (let c = 0; c < 2; c++) out[c][i] = wind[c][i % wind[c].length] * SET.cliff_wind.gain * u; }
function lay(name, T, g, rate) { const s = SET[name], f = s.files[(n[name] = (n[name] || 0) + 1) % s.files.length], x = rate ? K.rate(own(f), rate) : own(f), a = Math.round(T * 48000); for (let i = 0; i < x.length && a + i < len; i++) { const v = x[i] * s.gain * g; out[0][a + i] += v; out[1][a + i] += v; } return K.gain(x, K.toDb(s.gain * g)); }
const HANDS = 17; let t = 0.6;
console.log(t.toFixed(1) + '  the axe in both hands (how it is now)'); for (let i = 0; i < HANDS; i++, t += STEP) i % 2 ? lay('axe_ice', t, 0.42, 1.32) : lay('axe_ice', t, 0.7);
t += 1; console.log(t.toFixed(1) + '  the axe in his right, the spike in his left'); for (let i = 0; i < HANDS; i++, t += STEP) i % 2 ? only.spike.push(lay('spike_ice', t, 0.7)) : only.axe.push(lay('axe_ice', t, 0.7));
t += 1; console.log(t.toFixed(1) + '  down again, soft, hand by hand'); for (let i = 0; i < HANDS - 2; i++, t += STEP) lay(i % 2 ? 'spike_ice' : 'axe_ice', t, 0.36, 0.9);
const db = (a) => (a.reduce((s, x) => s + K.loud(x), 0) / a.length).toFixed(1); console.log('at the ear, weighted: the axe ' + db(only.axe) + ', the spike ' + db(only.spike) + '; peak ' + K.toDb(Math.max(K.peakOf(out[0]).peak, K.peakOf(out[1]).peak)).toFixed(1) + ' dBFS; ends ' + t.toFixed(1));
K.save(W + 'climb_L.wav', K.gain(out[0], 6)); K.save(W + 'climb_R.wav', K.gain(out[1], 6));      // 6 dB up, only for listening
