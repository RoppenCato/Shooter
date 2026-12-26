#!/usr/bin/env node
// A listening file: a walk through level 4 with every sound at the gain the game would play it (Hank, SD, 2026-12-26).
//   node sfx\wave-4-hotel\_walk.js      writes work\hotel-walk_L.wav and _R.wav, 93 s
//    0 to 12 s   the path up the mountain's face: the mountain wind; his steps on the ground
//   12 to 26 s   the cleft and the slot: the open wind drops to 0.4, the slot's moan comes in over three seconds
//   26 to 30 s   the ledge at the slot's mouth: the moan goes, the wind opens (the hotel is seen here)
//   30 to 42 s   the bridge: the wind at 1.4, a gust from the left (31.0), from the right (36.5), from the left
//                (40.5); his steps on boards; at 37.0 his shot, and an outlaw 14 m ahead goes over the side (37.25)
//   42 to 54 s   the forecourt: the fountain from 14 m to 2 m (48 to 50 s) and on to the door
//   54 to 68 s   the hotel's door, the lobby: the wind stays outside, the hush; the clock from 9 m to 1.5 m and away
//   68 to 72 s   the cellar: a hidden door of stone (69.0)
//   72 to 86 s   a tunnel: the close air and the drips; at 84.0 the hidden door of wood at its far end
//   86 to 91 s   out at the rim: the wind again, a gust (89.0)
//   91.0 s       he goes over the edge himself; it ends as the screen would
// A bed is played as the game is asked to play it: two copies, one to the left, one to the right started half the
// loop in and 6 in 100 slower.
'use strict';
const fs = require('fs'), K = require('../../tools/sfxkit.js');
const SET = 'out/wave-4-hotel/', G = JSON.parse(fs.readFileSync(SET + 'game/wave-4-hotel.json', 'utf8')).sounds;
const W = JSON.parse(fs.readFileSync('out/wave-1-world/game/wave-1-world.json', 'utf8')).sounds;
const k = (d, reach) => 1 / (1 + (d / reach) * (d / reach));
const one = (name, v) => K.load(SET + name + '_' + (v || 1) + '.wav');
const S = 93, N = S * 48000, L = new Float32Array(N), R = new Float32Array(N);
const add = (x, atS, g, l, r) => { const o = Math.round(atS * 48000); for (let i = 0; i < x.length && o + i < N; i++) { L[o + i] += x[i] * g * (l === undefined ? 1 : l); R[o + i] += x[i] * g * (r === undefined ? 1 : r); } };
// a line through points [s, value]
const line = (pts) => (t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
// a bed: two copies of a loop with one side
function bed(name, amount) {
  const x = one(name), y = K.rate(x, 0.94), g = G[name].gain, half = Math.floor(y.length / 2);
  for (let i = 0; i < N; i++) { const a = amount(i / 48000) * g; if (a <= 0) continue; L[i] += x[i % x.length] * a; R[i] += y[(i + half) % y.length] * a; }
}
const open = line([[54.3, 1], [56, 0], [86.5, 0], [88.5, 1]]);                      // under the sky
const slot = line([[12, 0], [15, 1], [26, 1], [28.5, 0]]);
const bridge = line([[29.5, 0], [31, 1], [41, 1], [42.5, 0]]);
const under = line([[71, 0], [73, 1], [85.5, 1], [87, 0]]);                          // in a tunnel
const end = line([[91.0, 1], [92.3, 0]]);                                            // the screen goes
bed('wind_mountain', (t) => (0.06 + 0.94 * open(t)) * (1 - 0.6 * slot(t)) * (1 + 0.4 * bridge(t)) * (1 - under(t)) * end(t));
bed('wind_slot', (t) => slot(t));
bed('hotel_hush', (t) => (1 - open(t)) * (1 - under(t)));
bed('tunnel_air', (t) => under(t));
// the fountain and the clock: placed, by how far off they are
const fd = line([[42, 14], [48, 2], [50, 2], [54, 10], [56, 16]]), cd = line([[55, 9], [61, 1.5], [64, 1.5], [68, 6], [71, 14]]);
const fount = one('fountain'), clock = one('clock_tick');
for (let i = 0; i < N; i++) { const t = i / 48000;
  if (t > 41 && t < 57) { const g = G.fountain.gain * k(fd(t), 5) * line([[41, 0], [42, 1], [54.3, 1], [56, 0.15]])(t) * fount[i % fount.length]; L[i] += g; R[i] += g; }
  if (t > 54.3 && t < 72) { const g = G.clock_tick.gain * k(cd(t), 7) * line([[54.3, 0.2], [56, 1], [70, 1], [72, 0]])(t) * clock[i % clock.length]; L[i] += g; R[i] += g; } }
// his steps: the ground, the bridge's boards, the house's floors, the tunnel
const steps = (name, from, to, every, g) => { let n = 0; for (let t = from; t < to; t += every * (0.96 + 0.08 * ((n * 7) % 5) / 5)) { n++; add(K.load('out/wave-1-world/' + name + '_' + (1 + (n * 3) % 4) + '.wav'), t, W[name].gain * (g || 1)); } };
steps('step_dirt', 1, 29.5, 0.52); steps('step_planks', 30, 36, 0.52); steps('step_dirt', 42.5, 48, 0.52); steps('step_dirt', 50.3, 54, 0.52);
steps('step_planks', 55, 61, 0.56, 0.8); steps('step_planks', 64.5, 68.5, 0.56, 0.8); steps('step_dirt', 73, 83.5, 0.6, 0.9); steps('step_dirt', 87, 90.6, 0.52);
[[31.0, 1, 1, 0.35], [36.5, 0.8, 0.35, 1], [40.5, 0.7, 1, 0.35], [89.0, 0.9, 0.4, 1]].forEach(([s, g, l, r], n) => add(one('wind_gust', 1 + n % 3), s, G.wind_gust.gain * g, l, r));
add(K.load('out/wave-1-guns/revolver_shot_1.wav'), 37.0, 1);
add(one('fell_canyon', 1), 37.25, G.fell_canyon.gain * Math.max(0.3, k(14, 30)), 0.8, 1);
add(K.load('out/wave-1-world/door_open_1.wav'), 54.2, W.door_open.gain);
add(one('secret_stone', 1), 69.0, G.secret_stone.gain);
add(one('secret_wood', 2), 84.0, G.secret_wood.gain);
add(one('fell_canyon_own'), 91.0, G.fell_canyon_own.gain);
const seg = (a, b) => K.toDb(K.rms(L.subarray(a * 48000, b * 48000))).toFixed(1);
console.log('the walk: peak ' + K.toDb(Math.max(K.peakOf(L).peak, K.peakOf(R).peak)).toFixed(1) + ' dBFS (the shot). Left side, rms dBFS: the path ' + seg(3, 11) + ', the slot ' + seg(16, 25) + ', the bridge ' + seg(31, 36) + ', at the fountain ' + seg(48, 50) + ', the lobby by the clock ' + seg(61, 64) + ', the tunnel ' + seg(74, 83));
K.save('work/hotel-walk_L.wav', L); K.save('work/hotel-walk_R.wav', R);
