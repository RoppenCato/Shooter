#!/usr/bin/env node
// Writes the timeline that lays the signs' sounds on Virgil, AD's film of them (Hank, SD, 2026-12-24).
//   node sfx/wave-1-signs/_film-signs.js     reads ..\Art Director\out\signs\film-moments.json, writes _tour-film.json
// His list has the seconds of the three shots, and each creak and clang with its second (at), its strength and its
// metres from the ear. Played as the game plays them (Wade, GD's 0442580): the creak's gain times (0.3 + 0.7 x
// strength), faded as a small sound to nothing at 14 m; the clang's times (0.4 + 0.6 x strength), to nothing at
// 45 m, started a moment after it is told as a bullet's hit is (the distance over 250 m/s); never the file played
// last. The shots are the six-shooter's, at the ear.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const film = JSON.parse(fs.readFileSync(path.join(ROOT, '..', 'Art Director', 'out', 'signs', 'film-moments.json'), 'utf8'));
const set = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'wave-1-signs', 'game', 'wave-1-signs.json'), 'utf8')).sounds;
const NEAR = 14;
// the game's smallGain: as a bullet's hit out to 14 m, then straight down to nothing at `end`
const small = (d, end) => d >= end ? 0 : d <= NEAR ? 0.25 + 0.75 / (1 + (d / NEAR) * (d / NEAR)) : 0.625 * (end - d) / (end - NEAR);
const hitDelay = (d) => Math.min(0.4, d / 250);
const out = [], next = {};
const pick = (name) => (next[name] = ((next[name] || 0) % set[name].files.length) + 1);     // the files in turn
for (const s of film.shots) out.push([s, 'out/wave-1-guns/revolver_shot_1.wav', 1, 1.0]);
for (const m of film.moments) {
  if (m.what === 'creak') { const g = small(m.metres, 14) * (0.3 + 0.7 * m.strength); if (g > 0) out.push([m.at, 'sign_creak', pick('sign_creak'), g]); }
  else if (m.what === 'clang') { const g = small(m.metres, 45) * (0.4 + 0.6 * m.strength); if (g > 0) out.push([m.at + hitDelay(m.metres), 'sign_clang', pick('sign_clang'), g]); }
  else throw new Error('a moment I do not know: ' + m.what);
}
out.sort((a, b) => a[0] - b[0]);
fs.writeFileSync(path.join(__dirname, '_tour-film.json'), '[\n' + out.map((e) => '  ' + JSON.stringify(e.map((x) => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x))).join(',\n') + '\n]\n');
for (const e of out) console.log(e[0].toFixed(3).padStart(7), String(e[1]).replace('out/wave-1-guns/', '').padEnd(22), 'file', e[2], ' x', e[3].toFixed(2));
