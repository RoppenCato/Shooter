#!/usr/bin/env node
// The blood that shoots out (Hank, SD, 2026-12-30). Robin, that day: "The blood should shoot out from the body where it was hit. If it was a headshot it should be more like a "fountain shot" from the head."
//     node sfx\wave-24-blood\build.js [name ...]        writes work\sfx\wave-24-blood\<name>_<n>.wav
// Three small wet sounds that go UNDER the hits of wave 1 and never over them. A liquid under pressure is a throaty, wet push between 0.6 and 4 kHz; hiss above that is steam, so it is taken off.
'use strict';
const { K, PRE, load, part, line, finish, run } = require('../_parts.js');
const W = 'wet/';
// every single drop in the recording of an animal drinking (Red Library, CC0) and in the common library's dripping blood
let DROPS = null;
function drops() { if (DROPS) return DROPS; DROPS = [];
  for (const [f, min] of [[W + 'drips_1.flac', 0.12], ['library/blood_drip_a_1.wav', 0.1], ['library/blood_drip_a_2.wav', 0.1], ['library/blood_drip_a_3.wav', 0.1]]) { const x = load(f), w = K.n(5), thr = K.peakOf(x).peak * min; let last = -1e9;
    for (let i = 0; i + w < x.length; i += w) { let p = 0; for (let k = i; k < i + w; k++) p = Math.max(p, Math.abs(x[k])); if (p > thr) { if (i - last > K.n(50)) DROPS.push(K.cut(x, Math.max(0, i / 48 - 2), 80)); last = i; } } }
  return DROPS; }
const drop = (r) => { const D = drops(), rt = 0.7 + 0.5 * r(); return K.hp(K.norm(K.shape(K.rate(D[Math.floor(r() * D.length)], rt), 0.5, 14, 70), 0), 250); };
// one push: the wet pull played as a push (it starts at once and falls), a sprinkler's water in it for the pressure, duller as it weakens
const push = (v, ms, hz, rate) => K.norm(line(K.glide(K.hp(K.mix([[part(W + 'suck_2.flac', [120, 900, 1750][v % 3], ms, rate, 1, ms * 0.5), 0, 0], [part(W + 'spray_1.flac', 300 + 870 * (v % 5), ms, 0.8 * rate, 1, ms * 0.5), 0, -5], [part(W + 'suck_3.flac', [420, 700, 1150][v % 3], ms, 0.85 * rate, 1, ms * 0.5), 0, -4]]), 260), hz, hz * 0.4, 'lp', 0.8, ms * 0.8), [[0, 0.2], [ms * 0.06, 1], [ms * 0.3, 0.75], [ms * 0.62, 0.25], [ms, 0]]), 0);
const front = (v) => K.hp(K.norm(K.shape(K.head(load('flesh/splat_' + [1, 3, 6][v % 3] + '.flac'), 60, 0.5, 14), 0.5, 10, 45), 0), 500);
const SOUNDS = {
  // Out of a body where the ball went in: one push of 0.2 s and it is over. Started with the hit.
  blood_spurt: { count: 3, make(v) { const r = K.rng(4100 + v); return finish(K.mix([[front(v), PRE, -6], [push(v - 1, 230, 4200, [1.15, 1.25, 1.05][v - 1]), PRE + 4, 0], [drop(r), PRE + 130, -13], [drop(r), PRE + 190 + 20 * r(), -15]]), 6000, -44, 40, 200); } },
  // Out of the head: four beats of a heart, each weaker, over a stream that never quite stops, 1.5 s; and all the while it comes down round him, thickest after the second.
  blood_fountain: { count: 3, make(v) { const r = K.rng(4200 + v), L = [[front(v), PRE, -7]], gap = [350, 335, 365][v - 1];
    [0, -3, -7, -12].forEach((db, i) => L.push([push(v + i, 380 - 20 * i, 4300 - 650 * i, [1.0, 0.94, 0.9, 0.84][i] * [1, 1.06, 0.95][v - 1]), PRE + 4 + gap * i + (i ? 12 * (r() - 0.5) : 0), db]));
    L.push([line(K.lp(K.hp(K.wobble(part(W + 'suck_2.flac', 150 + 300 * v, 1500, 0.82, 40, 300), 0.5, 14, 4210 + v), 350), 2600), [[0, 0.3], [120, 1], [900, 0.6], [1500, 0.05]]), PRE + 60, -13]);
    for (let t = 300; t < 1560;) { const up = Math.min(1, (t - 240) / 260) * (1 - Math.max(0, t - 800) / 1100); L.push([drop(r), PRE + t, -20 + 9 * up + 3 * r()]); t += (26 + 60 * r()) / Math.max(0.35, up); }
    return finish(K.mix(L, 1720), 6000, -46, 120, 180); } },
  // What a body's spurt leaves on the floor, 0.35 s after the hit: five to eight drops.
  blood_patter: { count: 3, make(v) { const r = K.rng(4300 + v), L = []; [0, 45, 80, 130, 175, 250, 340, 460].slice(0, [8, 6, 7][v - 1]).forEach((t, i) => L.push([drop(r), PRE + t + 14 * r(), -[3, 0, 1, 2, 4, 6, 8, 11][i] - 2 * r()])); return finish(K.mix(L), 6500, -44, 40, 200); } },
};
module.exports = { SOUNDS };
if (require.main === module) run(SOUNDS, 'work/sfx/wave-24-blood');
