#!/usr/bin/env node
// The barn at his ranch, for the ear (Hank, SD, 2026-12-27).   node sfx\wave-11-ranch\_barn.js   -> work\sfx\wave-11-ranch\barn-listen.wav
// The game's own files at the game's gains, all of it three times as loud. How the hay sounds before and now; the jump; then the barn standing quiet.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js'), SR = 48000, cache = {}, UP = 3;
const set = (s) => cache[s] || (cache[s] = JSON.parse(fs.readFileSync(`out/${s}/game/${s}.json`, 'utf8')).sounds), WHERE = {};
for (const s of ['wave-11-ranch', 'wave-1-land', 'wave-1-world', 'wave-1-horses']) for (const k of Object.keys(set(s))) WHERE[k] = WHERE[k] || s;
const y = new Float32Array(40 * SR), log = {}; let end = 0;
const load = (name, v) => K.load(`out/${WHERE[name]}/game/${set(WHERE[name])[name].files[v]}`), gain = (name) => set(WHERE[name])[name].gain;
function add(name, v, T, g, d, reach) { const x = load(name, v), k = gain(name) * (g === undefined ? 1 : g) / (1 + ((d || 0) / (reach || 10)) ** 2), a = Math.round(T * SR); for (let i = 0; i < x.length; i++) y[a + i] += x[i] * k * UP; end = Math.max(end, T + x.length / SR); (log[name] = log[name] || []).push(K.loud(K.gain(x, K.toDb(k)))); }
const say = (t, w) => console.log(`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}  ${w}`), k = Math.min(1, Math.sqrt(2 * 20 * 2) / 10), into = 0.5 + 0.5 * k;
say(0, 'into the hay as it is now (a bush and a soft landing), and two steps'); add('bush_shake', 0, 0.3, into); add('land', 0, 0.3, 0.4 * k); [1, 2].forEach((v, i) => { add('bush_shake', v, 1.3 + i * 0.4, 0.4); add('step_dirt', v, 1.3 + i * 0.4, 0.35); });
say(4, 'the new hay: three landings'); [0, 1, 2].forEach((v, i) => add('land_hay', v, 4 + i * 1.1, into));
say(8, 'along the loft, the jump, into the heap, and out of it over the dirt'); [0, 2, 1, 3].forEach((v, i) => add('step_planks', v, 8 + i * 0.36)); add('jump', 0, 9.5); add('land_hay', 1, 10.15, into); [0, 2, 1, 3, 0, 2].forEach((v, i) => add('step_hay', v, 11.1 + i * 0.4)); [0, 1, 2].forEach((v, i) => add('step_dirt', v, 13.5 + i * 0.4));
say(16, 'he stands still: a beam gives, the horse chews, the owl, the cat in the loft from 0:23'); add('barn_creak', 0, 16, 1, 4, 10); add('horse_chew', 0, 17.6, 1, 5, 6); add('barn_owl', 0, 19.6, 1, 4, 8); add('barn_creak', 2, 21.6, 1, 6, 10); add('barn_owl', 2, 27.5, 1, 3, 8); add('barn_creak', 1, 30, 1, 5, 10);
{ const x = load('barn_cat', 0), a = 23 * SR, n = 9 * SR; for (let i = 0; i < n; i++) y[a + i] += x[i % x.length] * gain('barn_cat') * UP * Math.min(1, i / SR, (n - i) / SR / 1.5); end = Math.max(end, 32); }
const out = K.cut(y, 0, (end + 0.4) * 1000), p = K.peakOf(out).peak; for (const [n, a] of Object.entries(log)) console.log('  ' + n.padEnd(13) + (a.reduce((s, v) => s + v, 0) / a.length).toFixed(1) + ' at the ear, in the game');
console.log('peak ' + K.toDb(p).toFixed(1) + ' dBFS, ' + (out.length / SR).toFixed(1) + ' s'); K.save('work/sfx/wave-11-ranch/barn-listen.wav', out);
