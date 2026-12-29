#!/usr/bin/env node
// Windows: their listening file (Hank, SD, 2026-12-29).   node sfx\wave-21-glass\_listen.js   writes work\glass_L.wav, _R.wav
//   0 one window as it was: two shots · 5 a street, four windows, two shots each at 6 to 12 m · 22 a shop's big window · 27 six in a row, as fast as the six-shooter goes · from 36 each alone. As loud as in the game until then.
'use strict';
const T = require('../_stage.js'), { near, env, set, stage, alone } = T, S = set('wave-21-glass'), O = { G: { crack_pane: { gain: 0.324 }, smash_pane: { gain: 0.661 } }, one: (s, v) => T.K.load(`out/_archive/windows-2026-12-23/${s}_${v}.wav`), g: (s) => O.G[s].gain }, G = set('wave-1-guns'), D = set('wave-1-world'), st = stage(80);
const shot = (i, t) => st.put(G, 'revolver_shot', 1 + i % 3, t, 1, 0);
// a ball at a window d metres off: the shot, and the glass d/250 s later
const hits = (W, name, take, i, t, d, pan, reach) => { shot(i, t); st.put(W, name, take, t + d / 250, 0.25 + 0.75 * near(d, reach || 16), pan); };
hits(O, 'crack_pane', 1, 0, 0.6, 8, -0.2); hits(O, 'smash_pane', 2, 1, 1.9, 8, -0.2);
const street = [[5, 7, -0.4], [9, 10, 0.35], [13, 6, 0.1], [17, 12, -0.25]];
street.forEach(([t, d, pan], i) => { hits(S, 'crack_pane', 1 + i % 3, i, t, d, pan); hits(S, 'smash_pane', 1 + i, i + 1, t + 1.3, d, pan); if (i % 2 === 0) st.put(S, 'pane_last', 1 + i / 2, t + 1.3 + 1.75, 0.25 + 0.75 * near(d, 12), pan); });
hits(S, 'crack_pane', 2, 0, 22, 9, 0.2, 16); hits(S, 'smash_pane_big', 1, 1, 23.3, 9, 0.2, 22); st.put(S, 'pane_last', 3, 25.6, 0.25 + 0.75 * near(9, 12), 0.2);
for (let i = 0; i < 6; i++) { const w = i >> 1; hits(S, i % 2 ? 'smash_pane' : 'crack_pane', 1 + (i % 2 ? [2, 0, 3][w] : w), i, 27.5 + 0.62 * i, 7 + 2 * w, -0.5 + 0.5 * w); }
console.log('a shot and the crash ' + st.level(6.3, 7.3) + ', the crash after the shot ' + st.level(6.7, 7.3) + ', the old one ' + st.level(2.3, 2.9) + ', the big one ' + st.level(23.7, 24.7) + ' dBFS');
const end = alone(st, 36, [[O, 'smash_pane', 1, 0.8, 1.6], [S, 'crack_pane', 3, 0.8, 0.9], [S, 'smash_pane', 4, 0.8, 2.0], [S, 'smash_pane_big', 2, 0.7, 2.6], [S, 'pane_last', 3, 0.9, 0.8]]);
st.save('glass', end);
