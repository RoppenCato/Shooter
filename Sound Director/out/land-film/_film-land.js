#!/usr/bin/env node
// Writes the timeline that lays the small things' sounds on one of Virgil, AD's films of the town (Hank, SD,
// 2026-12-24).
//   node sfx/wave-1-land/_film-land.js                      his film-moments.json (town.mp4) -> _tour-film.json
//   node sfx/wave-1-land/_film-land.js jar-bush-mill-moments.json _tour-film-more.json       his second film
// His list has the seconds of the shots, and each moment with its second (at), its strength, its metres from the
// ear and, in the later list, who did it (by: 'shot' for the player's own ball). Laid as the game plays them
// (Wade, GD's sound.small, his ac61b00, 44dc191 and 770596f): a pot, a pumpkin and the jar faded as the other things that
// break (all of it near, a quarter far off), the pot's gain times its strength (kept between 0.6 and 1.2), the jar
// at 1.2; the washing, a bush and the mill as small sounds to nothing at 20, 25 and 35 m, their gain times
// (0.3 + 0.7 x strength); what the player's own ball did no sooner than 0.15 s after his shot; a bush not twice
// within 0.2 s (a second one sooner is dropped, as the game drops it; Virgil, AD never tells two closer than 0.22 s). The hens are silent: not made. The shots
// are the six-shooter's, at the ear.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const film = JSON.parse(fs.readFileSync(path.join(ROOT, '..', 'Art Director', 'out', 'land', process.argv[2] || 'film-moments.json'), 'utf8'));
const set = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'wave-1-land', 'game', 'wave-1-land.json'), 'utf8')).sounds;
const HOLD = 0.15;
const thing = (d) => 0.25 + 0.75 / (1 + (d / 16) * (d / 16));
const small = (d, end) => d >= end ? 0 : d <= 14 ? 0.25 + 0.75 / (1 + (d / 14) * (d / 14)) : 0.625 * (end - d) / (end - 14);
// a thing the player's own ball broke: never sooner than the hold after his shot
// (a list without `by` is the first film's: there every pot and pumpkin was shot)
const held = (m) => { if ('by' in m && m.by !== 'shot') return m.at; const s = film.shots.filter((x) => x <= m.at && m.at - x < 0.1).pop(); return s === undefined ? m.at : Math.max(m.at, s + Math.max(HOLD, m.metres / 250)); };
const out = [], next = {}, silent = {}, last = {};
const AGAIN = { bush: 0.2, hens: 1.5 };      // the game's own limits: not twice within these seconds
const k1 = (m) => 0.3 + 0.7 * Math.min(1, Math.max(0, m.strength));
const pick = (name) => (next[name] = ((next[name] || 0) % set[name].files.length) + 1);     // the files in turn
for (const s of film.shots) out.push([s, 'out/wave-1-guns/revolver_shot_1.wav', 1, 1.0]);
for (const m of film.moments) {
  if (AGAIN[m.what] && last[m.what] !== undefined && m.at - last[m.what] < AGAIN[m.what]) { silent[m.what + ' (too soon after the last)'] = (silent[m.what + ' (too soon after the last)'] || 0) + 1; continue; }
  last[m.what] = m.at;
  if (m.what === 'pot') out.push([held(m), 'smash_pot', pick('smash_pot'), thing(m.metres) * Math.min(1.2, Math.max(0.6, m.strength))]);
  else if (m.what === 'pumpkin') out.push([held(m), 'smash_pumpkin', pick('smash_pumpkin'), thing(m.metres)]);
  else if (m.what === 'flap') out.push([m.at, 'washing_flap', pick('washing_flap'), small(m.metres, 20) * (0.3 + 0.7 * m.strength)]);
  else if (m.what === 'jar') out.push([held(m), 'smash_jar', pick('smash_jar'), thing(m.metres) * 1.2]);
  else if (m.what === 'bush') out.push([held(m), 'bush_shake', pick('bush_shake'), small(m.metres, 25) * k1(m)]);
  else if (m.what === 'mill') out.push([m.at, 'mill_creak', pick('mill_creak'), small(m.metres, 35) * k1(m)]);
  else if (m.what === 'hens' || m.what === 'tin') silent[m.what] = (silent[m.what] || 0) + 1;
  else throw new Error('a moment I do not know: ' + m.what);
}
out.sort((a, b) => a[0] - b[0]);
fs.writeFileSync(path.join(__dirname, process.argv[3] || '_tour-film.json'), '[\n' + out.map((e) => '  ' + JSON.stringify(e.map((x) => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x))).join(',\n') + '\n]\n');
for (const e of out) console.log(e[0].toFixed(3).padStart(7), String(e[1]).replace('out/wave-1-guns/', '').padEnd(22), 'file', e[2], ' x', e[3].toFixed(2));
console.log('silent: ' + Object.keys(silent).map((k) => k + ' ' + silent[k]).join(', '));
