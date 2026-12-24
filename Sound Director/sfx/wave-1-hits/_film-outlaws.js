#!/usr/bin/env node
// Writes the timeline that lays the game's sounds on Virgil, AD's film of the outlaws (Hank, SD, 2026-12-24).
//   node sfx/wave-1-hits/_film-outlaws.js     reads ..\Art Director\out\outlaws\film-moments.json, writes _tour-outlaws.json
// His list has every step, shot, hit and landing of the film in the film's own seconds, with the gun, the place, the
// distance from the eye (far) and a step's speed. The slowed scene (slowed: 4) stays silent.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const moments = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, '..', 'Art Director', 'out', 'outlaws', 'film-moments.json'), 'utf8')));
const set = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'wave-1-hits', 'game', 'wave-1-hits.json'), 'utf8')).sounds;
const fade = (far) => 1 / (1 + (far / 14) * (far / 14));                 // as the game fades a bullet's hit: half at 14 m
const GUN = { 'six-shooter': ['out/wave-1-guns/revolver_near_', 0.692], rifle: ['out/wave-2-guns/rifle_near_', 0.892], 'sawn-off': ['out/wave-2-guns/sawnoff_near_', 0.934] };
const out = [], next = {};
const pick = (name, n) => (next[name] = ((next[name] || 0) % n) + 1);    // the files in turn, never one twice in a row
// a sound of the set with its loudest moment (peak_ms) laid on t
const lay = (t, name, g) => { const v = pick(name, set[name].files.length); out.push([t - set[name].peak_ms[v - 1] / 1000, name, v, g]); };
for (const m of moments) {
  if (m.slowed) continue;
  const f = fade(m.far), shot = () => out.push([m.t, 'out/wave-1-guns/revolver_shot_' + pick('shot', 3) + '.wav', 1, 1.0]);   // the player's own gun, at the ear
  if (m.what === 'step') lay(m.t, 'outlaw_step', f * Math.max(0.6, Math.min(1, 0.55 + 0.15 * m.speed)));
  else if (m.what === 'shot') { const [file, g] = GUN[m.gun]; out.push([m.t, file + pick(m.gun, 3) + '.wav', 1, g * f]); }
  else if (m.what === 'killed') { shot(); out.push([m.t, 'outlaw_died', pick('outlaw_died', 3), f]); }
  else if (m.what === 'killed, head') { shot(); out.push([m.t, 'outlaw_died', pick('outlaw_died', 3), f]); out.push([m.t, 'outlaw_head_burst', pick('outlaw_head_burst', 3), Math.max(0.5, f)]);
    out.push([m.t + 0.42, 'outlaw_head_rain', pick('outlaw_head_rain', 3), 0.3 + 0.7 * f]); }
  else if (m.what === 'hit, head') { shot(); out.push([m.t, 'outlaw_hurt', pick('outlaw_hurt', 3), f]); out.push([m.t, 'outlaw_head_hurt', pick('outlaw_head_hurt', 3), Math.max(0.5, f)]);
    out.push([m.t + 0.40, 'outlaw_head_rain', pick('outlaw_head_rain', 3), 0.6 * (0.3 + 0.7 * f)]); }
  else if (m.what === 'down') lay(m.t, 'outlaw_fall', f);
  else if (m.what === 'gun') lay(m.t, 'outlaw_gun_land', f);
  else if (m.what === 'hat') lay(m.t, 'outlaw_hat_land', f);
  else throw new Error('a moment I do not know: ' + m.what);
}
out.sort((a, b) => a[0] - b[0]);
fs.writeFileSync(path.join(__dirname, '_tour-outlaws.json'), '[\n' + out.map((e) => '  ' + JSON.stringify(e.map((x) => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x))).join(',\n') + '\n]\n');
const by = {}; for (const e of out) { const k = e[1].replace(/_\d\.wav$/, '').replace(/^out\/wave-\d-guns\//, ''); by[k] = (by[k] || 0) + 1; }
console.log(out.length + ' sounds: ' + Object.keys(by).map((k) => k + ' ' + by[k]).join(', '));
