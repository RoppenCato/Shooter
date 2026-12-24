#!/usr/bin/env node
// Writes the timeline that lays the horses' sounds on Virgil, AD's film of them (Hank, SD, 2026-12-24).
//   node sfx/wave-1-horses/_film-horses.js     reads ..\Art Director\out\horses\film-moments.json, writes _tour-film.json
// His list has every moment of the film in the film's own seconds (s), the horse and how far he is from the ear (far).
// Played as the game plays them (Wade, GD's 5b247a9): faded as an outlaw's step, a hoof and pawing to nothing at
// 25 m, a stamp and the rope at 35 m, the rope for the nearest two horses only. With the limit I ask for: the feet of
// the nearest three horses only. No wait any more: the fright's moments are told when the head is up and the weight
// is on the rope. The snort and the drinking are silent: they are not made.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const film = JSON.parse(fs.readFileSync(path.join(ROOT, '..', 'Art Director', 'out', 'horses', 'film-moments.json'), 'utf8'));
const set = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'wave-1-horses', 'game', 'wave-1-horses.json'), 'utf8')).sounds;
const NEAR = 14, FEET = 3, ROPES = 2;
// the game's smallGain: as a bullet's hit out to 14 m, then straight down to nothing at `end`
const small = (d, end) => d >= end ? 0 : d <= NEAR ? 0.25 + 0.75 / (1 + (d / NEAR) * (d / NEAR)) : 0.625 * (end - d) / (end - NEAR);
const out = [], next = {}, left = {};
const pick = (name) => (next[name] = ((next[name] || 0) % set[name].files.length) + 1);     // the files in turn
const lay = (t, name, g, onPeak) => { if (g <= 0) return; const v = pick(name); out.push([onPeak ? t - set[name].peak_ms[v - 1] / 1000 : t, name, v, g]); };
const scene = (s) => film.cuts.filter((c) => c <= s).length;
// the nearest horses of each scene: who may be heard walking, and who pulls at his rope
const nearest = {};
for (const m of film.moments) { const k = scene(m.s); (nearest[k] = nearest[k] || {})[m.horse] = Math.min(nearest[k][m.horse] ?? 1e9, m.far); }
const rank = (k, horse) => Object.entries(nearest[k]).sort((a, b) => a[1] - b[1]).findIndex(([h]) => h === horse);
out.push([film.shot, 'out/wave-1-guns/revolver_shot_1.wav', 1, 1.0]);                       // the shot, at the ear
for (const m of film.moments) {
  const k = scene(m.s), r = rank(k, m.horse);
  if (m.what === 'step') { if (r < FEET) lay(m.s, 'horse_step', small(m.far, 25) * (0.5 + 0.5 * m.strength), true); else left.feet = (left.feet || 0) + 1; }
  else if (m.what === 'stamp') m.strength > 0.75 ? lay(m.s, 'horse_stamp', small(m.far, 35), true) : lay(m.s, 'horse_paw', small(m.far, 25), true);
  else if (m.what === 'pull') { if (r < ROPES) lay(m.s, 'horse_pull', small(m.far, 35) * m.strength, false); else left.ropes = (left.ropes || 0) + 1; }
  else if (m.what === 'snort' || m.what === 'drink' || m.what === 'chew') left[m.what] = (left[m.what] || 0) + 1;
  else throw new Error('a moment I do not know: ' + m.what);
}
out.sort((a, b) => a[0] - b[0]);
fs.writeFileSync(path.join(__dirname, '_tour-film.json'), '[\n' + out.map((e) => '  ' + JSON.stringify(e.map((x) => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x))).join(',\n') + '\n]\n');
const by = {}; for (const e of out) { const k = e[1].replace(/^out\/wave-\d-guns\//, '').replace(/_\d\.wav$/, ''); by[k] = (by[k] || 0) + 1; }
console.log(out.length + ' sounds: ' + Object.keys(by).map((k) => k + ' ' + by[k]).join(', ') + ' | left silent: ' + Object.keys(left).map((k) => k + ' ' + left[k]).join(', '));
