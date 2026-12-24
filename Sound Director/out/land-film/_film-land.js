#!/usr/bin/env node
// Writes the timeline that lays the small things' sounds on Virgil, AD's film of the town (Hank, SD, 2026-12-24).
//   node sfx/wave-1-land/_film-land.js     reads ..\Art Director\out\land\film-moments.json, writes _tour-film.json
// His list has the seconds of the four shots, and each moment with its second (at), its strength and its metres
// from the ear. The game does not play these yet, so this is how I ask for them: a pot and a pumpkin faded as the
// other things that break (all of it near, a quarter far off), the pot's gain times its strength (kept between 0.6
// and 1.2), and no sooner than 0.15 s after the player's own shot; the washing's gain times (0.3 + 0.7 x strength),
// faded as a small sound. The hens are silent: not made. The shots are the six-shooter's, at the ear.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const film = JSON.parse(fs.readFileSync(path.join(ROOT, '..', 'Art Director', 'out', 'land', 'film-moments.json'), 'utf8'));
const set = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'wave-1-land', 'game', 'wave-1-land.json'), 'utf8')).sounds;
const HOLD = 0.15;
const thing = (d) => 0.25 + 0.75 / (1 + (d / 16) * (d / 16));
const small = (d, end) => d >= end ? 0 : d <= 14 ? 0.25 + 0.75 / (1 + (d / 14) * (d / 14)) : 0.625 * (end - d) / (end - 14);
// a thing the player's own ball broke: never sooner than the hold after his shot
const held = (m) => { const s = film.shots.filter((x) => x <= m.at && m.at - x < 0.1).pop(); return s === undefined ? m.at : Math.max(m.at, s + Math.max(HOLD, m.metres / 250)); };
const out = [], next = {}, silent = {};
const pick = (name) => (next[name] = ((next[name] || 0) % set[name].files.length) + 1);     // the files in turn
for (const s of film.shots) out.push([s, 'out/wave-1-guns/revolver_shot_1.wav', 1, 1.0]);
for (const m of film.moments) {
  if (m.what === 'pot') out.push([held(m), 'smash_pot', pick('smash_pot'), thing(m.metres) * Math.min(1.2, Math.max(0.6, m.strength))]);
  else if (m.what === 'pumpkin') out.push([held(m), 'smash_pumpkin', pick('smash_pumpkin'), thing(m.metres)]);
  else if (m.what === 'flap') out.push([m.at, 'washing_flap', pick('washing_flap'), small(m.metres, 20) * (0.3 + 0.7 * m.strength)]);
  else if (m.what === 'hens' || m.what === 'tin') silent[m.what] = (silent[m.what] || 0) + 1;
  else throw new Error('a moment I do not know: ' + m.what);
}
out.sort((a, b) => a[0] - b[0]);
fs.writeFileSync(path.join(__dirname, '_tour-film.json'), '[\n' + out.map((e) => '  ' + JSON.stringify(e.map((x) => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x))).join(',\n') + '\n]\n');
for (const e of out) console.log(e[0].toFixed(3).padStart(7), String(e[1]).replace('out/wave-1-guns/', '').padEnd(22), 'file', e[2], ' x', e[3].toFixed(2));
console.log('silent: ' + Object.keys(silent).map((k) => k + ' ' + silent[k]).join(', '));
