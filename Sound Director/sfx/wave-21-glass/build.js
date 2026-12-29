#!/usr/bin/env node
// Windows (Hank, SD, 2026-12-29).   node sfx\wave-21-glass\build.js [name ...]   writes work\sfx\wave-21-glass\*.wav
// Robin, 2026-12-29, in Wade, GD's chat: "One shot should make a crack and hole. Second shot should blow it out with just some pieces left", "There should also be a satisfying crash and glass flying".
//   crack_pane 3       the first ball: a hard tick, the sheet struck, and the crack that runs out through it, ever slower
//   smash_pane 4       the second: 0 the burst · 0.05 to 0.4 s the sheet comes down · 0.45 to 0.7 s it breaks on the floor · pieces to about 1.4 s
//   smash_pane_big 2   the same for a shop's or a hotel's window: more glass, lower, 2 s
//   pane_last 3        one last piece breaks on the floor (0) and lies still
// Real windows being smashed and glass breaking, from an old film library ("Red Library: Crashes" and "SSE Library: GLASS", Internet Archive, CC0; sfx\ref\README.md). One recording leads each take; the rest is the
// hard front a six-shooter asks for, the frame's knock, and a floor where the recording has none. The leaders lie at 1 to 9 kHz: that is where a crash is heard through the shot's own tail.
'use strict';
const P = require('../_parts.js'), { K, PRE, hit, thud, finish, ride, run } = P, G = 'glass/ia_', pick = (a, v) => a[(v - 1) % a.length];
const from = (f, lenMs, r, inMs, outMs, db) => K.norm(K.fade(K.cut(K.rate(K.head(P.load(G + f + '.flac'), lenMs * (r || 1) + 30, 1, db || 20), r || 1), 0, lenMs), inMs || 0.3, outMs || lenMs * 0.4), 0);   // from its own first sound
const after = (f, at, lenMs, r, inMs, outMs) => P.part(G + f + '.flac', at, lenMs, r || 1, inMs || 4, outMs || lenMs * 0.5);                                                                                  // a later stretch of it
// the hard front: one clean break, 60 ms of it, its edge first; and the frame it sits in, struck
const front = (f, r, ms) => K.shape(K.hp(from(f, ms || 70, r, 0.2, 20), 900), 0, 14, (ms || 70) * 0.8), frame = (i, r) => K.lp(hit('kenney/impactWood_medium_00' + i + '.ogg', 150, r, 110), 1500);
// a crack running through a sheet: small ticks, thick at first, then ever farther apart and softer, no two alike
function running(seed, ms, first, last) { const r = K.rng(seed), L = []; let t = 0, k = 0; while (t < ms) { const u = t / ms, g = K.shape(from('tick_' + (1 + Math.floor(r() * 3)), 9 + 14 * r(), 0.75 + 0.8 * r(), 0.2, 5), 0, 1.5, 8); L.push([g, t, -2 - 12 * u - 6 * r()]); t += (first + (last - first) * u * u) * (0.55 + 0.9 * r()); k++; } return K.norm(K.hp(K.mix(L, ms + 40), 700), 0); }
const SOUNDS = {
  crack_pane: { count: 3, make(v) {
    const L = [[from('tick_' + v, 120, pick([0.92, 0.86, 1], v), 0.2, 60), PRE, 0], [K.lp(from('tonk_' + v, 170, pick([1.1, 1.25, 0.95], v), 0.5, 110), 3200), PRE, -7], [running(40 + v, pick([380, 330, 430], v), 6, 46), PRE + 16, -3]];
    return finish(K.sat(K.norm(K.mix(L), 0), 1.4), 15000, -46, 40, 180); } },
  smash_pane: { count: 4, make(v) {
    // the leader, and how it is led: [recording, speed, dB over time]
    const [f, r, line] = pick([['window_1', 1, [[0, 1], [70, -1], [160, -6], [380, -8], [480, -4], [800, -1], [1000, 0], [1400, -3]]], ['window_2', 1, [[0, 0], [60, 3], [430, 4], [900, 2], [1300, 0]]],
      ['window_3', 1, [[0, 3], [90, -1], [200, -6], [410, -10], [520, -2], [700, -5], [1000, -6], [1500, -3]]], ['window_4', 1, [[0, 3], [90, -2], [180, -8], [400, -10], [510, 0], [700, -2], [900, 0], [1300, 2]]]], v);
    const main = ride(K.hp(from(f, 1480, r, 0.5, 420, 26), 120), line);
    // the floor: the sheet's pieces breaking again where they land, for the takes whose own recording has none; then the last small ones
    const floor = pick([[[after('hit_2', 215, 420), 470, -7], [after('hit_7', 175, 420), 620, -11]], [[after('hit_3', 190, 240), 560, -10]], [[after('hit_7', 175, 480), 520, -7], [after('hit_2', 215, 300, 0.9), 690, -11]], [[after('hit_2', 215, 420, 1.1), 540, -6], [after('pieces_1', 330, 420), 660, -9]]], v);
    const last = pick([[['tick_6', 1000, -20], ['tick_7', 1210, -25]], [['tick_5', 900, -18], ['tick_4', 1130, -22]], [['tick_7', 1050, -20], ['tick_5', 1240, -26]], [['tick_4', 980, -19], ['tick_6', 1160, -24]]], v).map(([t, at, db]) => [from(t, 200, 1, 0.3, 120), at, db]);
    const x = K.mix([[main, PRE, 0], [front(pick(['hit_1', 'hit_4', 'hit_3', 'hit_5'], v), pick([1, 0.95, 0.9, 0.85], v), 80), PRE, 2], [frame(pick([0, 2, 4, 1], v), pick([0.8, 0.72, 0.85, 0.76], v)), PRE + 1, -6], [thud(v, 200, 0.75, 300), PRE + 2, -9], ...floor, ...last]);
    return finish(K.sat(K.norm(x, 0), 1.7), 15000, -44, 200, 70); } },
  smash_pane_big: { count: 2, make(v) {
    const main = v === 1 ? ride(from('big_1', 2100, 1, 0.5, 700, 26), [[0, 3], [90, 0], [200, -7], [480, -9], [600, 0], [900, -5], [1500, -12], [2100, -19]]) : ride(from('big_2', 2100, 1.12, 0.5, 700, 26), [[0, 2], [90, 0], [200, -7], [440, -9], [590, 0], [900, -6], [1500, -13], [2100, -20]]);
    const over = v === 1 ? ride(from('window_1', 1500, 0.86, 0.5, 500, 26), [[0, 1], [90, 0], [200, -6], [480, -8], [600, 0], [1000, 2]]) : ride(from('window_3', 1900, 0.88, 0.5, 600, 26), [[0, 2], [90, 0], [200, -6], [440, -9], [590, -1], [1200, -5]]);
    const L = [[main, PRE, -3], [over, PRE, 0], [front(pick(['hit_6', 'hit_2'], v), 0.85, 110), PRE, 2], [frame(pick([3, 0], v), 0.62), PRE + 1, -4], [thud(v + 2, 280, 0.6, 240), PRE + 2, -6], [after('hit_2', 215, 480, 0.85), 560, -4], [after('hit_7', 175, 560, 0.85), 700, -5], [after('pieces_1', 330, 500, 0.9), 900, -9], [from('tick_6', 260, 0.9, 0.3, 150), 1420, -19], [from('tick_4', 260, 0.95, 0.3, 150), 1690, -23]];
    return finish(K.sat(K.norm(K.mix(L), 0), 1.8), 14000, -44, 300, 60); } },
  pane_last: { count: 3, make(v) { return finish(K.sat(K.norm(K.mix([[from(pick(['tick_6', 'tick_5', 'hit_3'], v), pick([400, 330, 380], v), pick([1, 0.92, 1.05], v), 0.3, 200), PRE, 0], [K.lp(hit('kenney/impactWood_medium_00' + v + '.ogg', 60, 1.3, 45), 1800), PRE, -14]]), 0), 1.5), 15000, -42, 90, 150); } },
};
run(SOUNDS, 'work/sfx/wave-21-glass');
