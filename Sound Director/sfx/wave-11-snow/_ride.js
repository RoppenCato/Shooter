#!/usr/bin/env node
// The whole ride in the ore cart, as the game would play it (Hank, SD, 2026-12-27).   node sfx\wave-11-snow\_ride.js   -> work\sfx\wave-11-snow\ride.wav
// The speeds, the heights and the length are Wade, GD's, from his own way and rules (read, never changed): src\sim\lifts.js, silver-stair.js.
'use strict';
const K = require('../../tools/sfxkit.js'), fs = require('fs'), url = require('url'), path = require('path');
const G = path.resolve('../Game Developer/src'), W = 'work/sfx/wave-11-snow/', at = (p) => import(url.pathToFileURL(path.join(G, p)).href);
const json = JSON.parse(fs.readFileSync('out/wave-11-snow/game/wave-11-snow.json', 'utf8')).sounds, gain = (n, d) => (json[n] ? json[n].gain : d);
const load = (n) => [K.load(W + n + '_L.wav'), K.load(W + n + '_R.wav')];
(async () => {
  const { wayOf, facing, placeOn } = await at('sim/lifts.js'), level = (await at('data/levels/silver-stair.js')).default;
  const D = level.lifts.find((l) => l.id === 'ore'), way = wayOf(D.way, 0, true), dt = 1 / 60, S = []; let k = 0, v = 0, t = 0.9;
  while (way.length - k > 0.002 && t < 60) { const left = way.length - k; v += (9 * facing(way, k).fall - 0.03 * v * v) * dt; v = Math.min(Math.max(v, Math.min(D.speed, v + 1.6 * dt)), D.fast, Math.sqrt(2 * 2.6 * left) + 0.15); k += Math.min(left, v * dt); t += dt; const p = placeOn(way, k, {}); S.push({ t, k, v, x: p.x, y: p.y, z: p.z }); }
  const end = S[S.length - 1].t, door = level.land.mouths.find((m) => m.track).rect, hall = level.land.caves.find((c) => c.hall).rect, mouth = S.find((s) => s.x > door[0] && s.x < door[2] && s.z < (door[1] + door[3]) / 2).t, wall = S.find((s) => s.t > mouth && s.x < hall[2] && s.x > hall[0] && s.z > hall[1] && s.z < hall[3]).t, brake = S.find((s) => s.v * s.v >= 5.2 * (way.length - s.k)).t;
  console.log(`in 0, away 0.9, into the rock ${mouth.toFixed(1)}, out in the hall ${wall.toFixed(1)}, the brake ${brake.toFixed(2)}, stands ${end.toFixed(2)} s; ${way.length.toFixed(0)} m, fastest ${Math.max(...S.map((s) => s.v)).toFixed(1)} m a second`);
  const len = K.n((end + 5) * 1000), out = [new Float32Array(len), new Float32Array(len)], B = load('ore_bed'), R = load('ore_rock'), H = load('hall_bed'), C = load('cliff_wind');
  const g = { bed: gain('ore_bed', 0.2), rock: gain('ore_rock', 0.34), hall: gain('hall_bed', 0.12), wind: gain('cliff_wind', 0.13) };
  let p = 0, m = [0, 0, 0, 1], j = 0, sp = 0;                       // where the loops are; the four gains, each running after its own aim
  for (let i = 0; i < len; i++) { const T = i / 48000; while (j < S.length - 1 && S[j].t < T) j++; const on = T >= 0.9 && T < end, vv = on ? S[j].v : 0, rock = T >= mouth && T < wall;
    sp += (Math.max(vv, 0.6) - sp) / (0.05 * 48000); const loud = on ? Math.min(1, vv / 4) ** 0.8 * (vv > 4 ? 1 + 0.06 * (vv - 4) : 1) : 0;
    const want = [rock ? 0 : loud, rock ? loud : 0, T >= mouth ? (T >= wall ? 1 : 0.4) : 0, T < mouth ? 1 : 0.12], tau = [on ? 0.12 : 0.05, on ? 0.12 : 0.05, 0.6, 0.35]; for (let a = 0; a < 4; a++) m[a] += (want[a] - m[a]) / (tau[a] * 48000);
    p += 0.72 + 0.07 * sp; const q = Math.floor(p) % B[0].length, f = p - Math.floor(p), q1 = (q + 1) % B[0].length;
    for (let c = 0; c < 2; c++) out[c][i] = (B[c][q] * (1 - f) + B[c][q1] * f) * m[0] * g.bed + (R[c][q] * (1 - f) + R[c][q1] * f) * m[1] * g.rock + H[c][i % H[c].length] * m[2] * g.hall + C[c][i % C[c].length] * m[3] * g.wind; }
  const lay = (name, n, T, k2) => { const x = K.load(W + name + '_' + n + '.wav'), a = Math.round(T * 48000), gg = gain(name, 0.5) * k2; for (let i = 0; i < x.length && a + i < len; i++) { out[0][a + i] += x[i] * gg; out[1][a + i] += x[i] * gg; } };
  lay('ore_start', 1, 0, 1); lay('ore_stop', 1, end, 1); { const x = K.load(W + 'ore_brake_1.wav'), a = Math.round(brake * 48000), gg = gain('ore_brake', 0.5); for (let i = 0; i < x.length; i++) { const u = Math.max(0, Math.min(1, 1 - (a + i - end * 48000) / 2400)); out[0][a + i] += x[i] * gg * u; out[1][a + i] += x[i] * gg * u; } } let last = 0, n = 0;
  for (const s of S) if (s.k - last > 4 && s.t < end - 0.4) { last = s.k; const q = (0.45 + 0.55 * Math.min(1, s.v / 8)) * (s.t > mouth && s.t < wall ? 1.25 : 1); lay('ore_joint', 1 + n++ % 3, s.t, q); lay('ore_joint', 1 + n++ % 3, s.t + 1.2 / s.v, 0.75 * q); }
  const pk = Math.max(K.peakOf(out[0]).peak, K.peakOf(out[1]).peak); K.save(W + 'ride_L.wav', out[0]); K.save(W + 'ride_R.wav', out[1]); console.log('peak as the game plays it ' + K.toDb(pk).toFixed(1) + ' dB');
  let line = ''; for (let T = 0; T < end + 4; T++) line += ' ' + K.loud(K.cut(out[0], T * 1000, 1000)).toFixed(0); console.log('second by second:' + line);
})();
