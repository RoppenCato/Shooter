#!/usr/bin/env node
// Nine weapons more (Hank, SD, 2026-12-30; all "mine" until Robin has heard them). Robin, the same day, in Wade, GD's chat: "We need more pistols and guns that handle a little different but
// similiar ... Different melee weapon, knife, broom, haythingie, hook, anchor ... Cool with some unusual weapons."
//     node sfx\wave-23-weapons\build.js [name ...]        writes work\sfx\wave-23-weapons\<name>_<n>.wav
// Laid on the times in ..\Game Developer\src\data\weapons.js of that day: a swing's file starts with the press and the iron passes at its `at`. The guns' recipe is sfx\_guns.js.
'use strict';
const { K, PRE, rec, click, jit, earShot, tick, MED, WOOD, fullCock, knock, slide, clack, soft } = require('../_guns.js');
const { hit, part, thud, line, room, finish: end, run } = require('../_parts.js');
const A = 'arms/', LIB = 'library/';
const lib = (f, r) => K.norm(K.rate(rec(LIB + f + '.wav'), r || 1), 0);                                      // a sound of the common library, played at a rate
const cloth = (i, ms, r) => K.norm(K.shape(K.lp(K.hp(K.rate(K.head(rec('kenney/cloth' + i + '.ogg'), ms * r + 20, 2, 26), r), 180), 5200), ms * 0.2, ms * 0.3, ms * 0.8), 0);
const grit = (seed, ms, a) => K.norm(K.shape(K.wobble(K.lp(K.hp(K.noise(ms, 'pink', seed), 1300), 7000), 0.85, 48, seed + 1), a || 8, ms * 0.25, ms * 0.8), 0);
const dirt = (i, from, len, r, inMs, outMs) => part('earth/ia_dirt_' + i + '.flac', from, len, r, inMs, outMs);
const stab = (v) => lib('sacrifice_stab_a_' + (((v - 1) % 3) + 1));
const low = (v, len, r, lp) => K.lp(hit('flesh/lowpunch_' + (((v - 1) % 3) + 1) + '.flac', len, r, len * 0.8), lp || 900);
const chain = (i, from, len, r, a, b) => K.hp(part(A + 'chain_' + i + '.flac', from, len, r, a, b), 260);
// air pushed aside, loudest at `at` ms: how slow and how dark says how heavy
const air = (seed, at, wide, hz, q) => { const ms = at + wide * 1.6, x = K.bp(K.noise(ms, 'pink', seed), hz, q || 0.9), y = new Float32Array(x.length); for (let i = 0; i < y.length; i++) { const t = i / 48 - at; y[i] = x[i] * Math.exp(-((t / (t < 0 ? wide * 0.55 : wide * 0.4)) ** 2)); } return K.norm(y, 0); };

const GUNS = {
  // the quick one: little powder in a short barrel: a bright, dry snap that is over before the next, for a finger that gives one every 0.18 s
  quick: { seed: 3100, sat: 1.2, bark: [860, 905, 820], real: [[A + 'shot_dry_1.flac'], 90, 1.45, -9, 6500], o: { bodyMs: 52, crackDb: 0, bodyDb: -2, thumpDb: -18, hissDb: -23, hissMs: 110, fromHz: 11500, toHz: 1250, drive: 2.2, thumpMs: 90 },
    roll: { ms: 420, db: -26, ret: [[38, -17, 3800], [82, -21, 2700], [140, -26, 1800]] } },
  // the long one: a full load behind a barrel as long as a forearm: lower than the six-shooter, a harder edge on it, and it goes a long way out and comes back
  marshal: { seed: 3300, sat: 1.4, bark: [440, 462, 425], real: [[A + 'shot_big_1.flac', A + 'shot_big_2.flac', A + 'shot_big_3.flac'], 260, 0.92, -9, 3800], o: { bodyMs: 128, crackDb: 0.5, bodyDb: -2, thumpDb: -10, hissDb: -17, hissMs: 240, fromHz: 11000, toHz: 560, drive: 2.6, thumpMs: 180, tomRate: 0.55, toneFrom: 116, toneTo: 44 },
    roll: { ms: 1750, db: -17.5, ret: [[74, -13, 3600], [138, -15.5, 2700], [252, -18, 1900], [430, -21, 1300], [690, -25, 900]] } },
  // the nine-shooter: between them, a rounder bark than the quick one's
  nine: { seed: 3500, sat: 1.2, bark: [640, 672, 612], real: [[A + 'shot_dry_1.flac'], 130, 1.12, -9, 5200], o: { bodyMs: 80, crackDb: -0.5, bodyDb: -2.5, thumpDb: -14, hissDb: -20, fromHz: 9500, toHz: 760, drive: 2.2, thumpMs: 130 },
    roll: { ms: 900, db: -21, ret: [[52, -15, 3500], [101, -18, 2500], [180, -21.5, 1700], [290, -26, 1100]] } },
  // its barrel of shot: a short, wide cough with much powder in it, under the sawn-off
  under: { seed: 3700, sat: 1.25, bark: [410, 432, 395], o: { bodyMs: 105, crackDb: -2.5, bodyDb: -2, thumpDb: -10.5, hissDb: -12, hissMs: 250, fromHz: 10500, toHz: 640, drive: 3.0, harsh: 4, thumpMs: 160, tomRate: 0.56 },
    roll: { ms: 850, db: -19.5, ret: [[40, -13, 3400], [81, -16, 2600], [150, -20, 1800]] } },
  // the thirty-shot: the repeater's little sister: lighter, drier, quicker over, for a lever that goes every 0.3 s
  thirty: { seed: 3900, sat: 1.25, bark: [930, 975, 890], real: [[A + 'shot_30_1.flac', A + 'shot_30_2.flac', A + 'shot_30_3.flac'], 150, 1.2, -10, 5200], o: { bodyMs: 60, crackDb: 0, bodyDb: -1.5, thumpDb: -18.5, hissDb: -22, hissMs: 130, fromHz: 11500, toHz: 1300, drive: 2.3, thumpMs: 100 },
    roll: { ms: 950, db: -22, ret: [[66, -16, 4000], [120, -18.5, 3000], [214, -22, 2100], [340, -26, 1400]] } },
};
const shots = (g) => ({ count: 3, make: (v) => earShot(GUNS[g], v) });
// real iron of a real revolver (a .38 Colt's hammer and gate) and a real Winchester's lever
const colt = (i, from, len, r, hpHz) => K.norm(K.hp(part(A + 'colt_' + i + '.flac', from, len, r, 0.5, len * 0.35), hpHz || 300), 0);
const lever = (i, from, len, r) => K.hp(part(A + 'lever_' + i + '.flac', from, len, r, 1, 30), 180);
// one round seated: brass down its hole and the stop, `up` how high
const seated = (v, up, slideMs) => K.mix([[click('kenney/impactMetal_light_001.ogg', 10, 1.6 * up, 2400), PRE, -17], [slide(3000 + v, slideMs, 5200 * up, 2000 * up), PRE + 30, -14], [click(MED(1), 50, 1.02 * up, 280), PRE + 30 + slideMs, 0], [click('kenney/impactMetal_light_001.ogg', 24, 1.3 * up, 1300), PRE + 30 + slideMs, -8]]);

const SOUNDS = {
  // ================= the quick revolver: seven light balls, breaks open =================
  quick_shot: shots('quick'),
  quick_draw: { count: 1, make: () => end(K.mix([[soft('kenney/handleSmallLeather.ogg', 90, 4800, 6), PRE, -6], [tick(0, 1.5), PRE + 88, -8], [fullCock(2, 1.35), PRE + 138, 0]]), 9500) },
  quick_dry: { count: 2, make: (v) => end(K.mix([[click('bsb/bsb_1236.ogg', 22, v === 1 ? 1.5 : 1.42, 700), PRE, 0], [click(MED(v), 34, 1.5, 500), PRE + 0.2, -5]]), 8000) },
  // The latch, the barrel tipped down on its hinge, and the star throws all seven cases at once; they ring on each other and on the ground (real cases of a real revolver).
  quick_open: { count: 1, make: () => end(K.mix([[colt(6, 18, 60, 1.25), PRE, -5], [clack(1, 1.35, { ring: 50 }), PRE + 72, 0], [slide(3110, 36, 2400, 5200), PRE + 78, -15], [K.hp(part(A + 'cases_1.flac', 440, 420, 1.35, 3, 160), 900), PRE + 96, -3], [K.hp(part(A + 'cases_2.flac', 20, 330, 1.5, 3, 150), 1200), PRE + 190, -9]]), 10500, -44, 40) },
  // The ring: seven rounds down seven holes with one push (they land within 25 ms: a rattle that ends in one stop), and the ring let go.
  quick_ring: { count: 1, make() { const L = [[soft('kenney/handleSmallLeather2.ogg', 70, 4200, 4), PRE, -15], [slide(3120, 66, 5600, 2100), PRE + 36, -11]]; for (let i = 0; i < 7; i++) L.push([click('kenney/impactMetal_light_00' + [1, 4, 2][i % 3] + '.ogg', 18, 1.35 + 0.05 * i, 1400), PRE + 84 + i * 3.6 + jit(3121 + i, 1.4), -9]);
    return end(K.mix([...L, [click(MED(1), 60, 1.05, 260), PRE + 110, 0], [tick(1, 1.25), PRE + 178, -7]]), 9500); } },
  quick_shut: { count: 1, make: () => end(K.mix([[slide(3130, 24, 2200, 4600), PRE, -16], [clack(2, 1.28, { ring: 70, weight: -13 }), PRE + 24, 0], [colt(7, 20, 50, 1.3), PRE + 24, -7]]), 9500) },

  // ================= the long revolver =================
  marshal_shot: shots('marshal'),
  marshal_draw: { count: 1, make: () => end(K.mix([[soft('kenney/beltHandle1.ogg', 210, 4000, 16), PRE, -7], [soft('kenney/handleSmallLeather2.ogg', 200, 3600, 12), PRE + 90, -9], [tick(0, 1.25), PRE + 205, -11], [tick(1, 1.12), PRE + 250, -8], [colt(6, 16, 80, 0.88), PRE + 316, -4], [fullCock(3, 0.86), PRE + 318, 0]]), 9000) },
  marshal_dry: { count: 2, make: (v) => end(K.mix([[click('bsb/bsb_1236.ogg', 32, v === 1 ? 0.84 : 0.79, 260), PRE, 0], [click(MED(v === 1 ? 0 : 3), 80, 0.8, 180), PRE + 0.2, -3]]), 5600) },
  // The hammer back after a shot, 0.3 s after it: a real Colt's, a little slower.
  marshal_cock: { count: 3, make: (v) => end(K.mix([[tick(v, 1.3), PRE, -10], [tick(v + 1, 1.18), PRE + 44, -7], [colt([6, 6, 9][v - 1], [16, 16, 60][v - 1], 80, [0.92, 0.85, 0.94][v - 1]), PRE + 88, -4], [fullCock(v, 0.88), PRE + 90, 0]]), 9000) },
  marshal_open: { count: 1, make() { const L = [[tick(1, 1.2), PRE + 56, -8], [tick(2, 1.05), PRE + 88, -5], [colt(3, 8, 90, 1), PRE + 150, 0], [click(MED(4), 50, 1.1, 240), PRE + 150, -6]]; [214, 246, 285, 312, 352, 384].forEach((t, i) => L.push([K.hp(part(A + 'cases_' + [3, 4, 5][i % 3] + '.flac', [250, 60, 10][i % 3], 90, 1.05 + 0.03 * i, 1, 60), 1500), PRE + t - 20, -10 - (i % 2) * 2])); return end(K.mix(L), 10000, -46, 30); } },
  // Six in order, each a shade higher; it seats 0.10 s in.
  marshal_round: { count: 6, make: (v) => end(K.mix([[seated(v, 0.9 * Math.pow(1.042, v - 1), 68), 0, 0], [tick(v, 1.2), PRE + 170, -9]]), 9000) },
  marshal_gate: { count: 1, make: () => end(K.mix([[click('bsb/bsb_1235.ogg', 38, 0.82, 280), PRE, 0], [colt(4, 90, 55, 0.9), PRE, -4], [click(MED(0), 90, 0.72, 160), PRE + 0.2, -3]]), 8500) },

  // ================= the nine-shooter =================
  nine_shot: shots('nine'),
  nine_under: shots('under'),
  nine_draw: { count: 1, make: () => end(K.mix([[soft('kenney/beltHandle2.ogg', 180, 4200, 12), PRE, -7], [soft('kenney/handleSmallLeather.ogg', 140, 4000, 8), PRE + 80, -9], [tick(2, 1.3), PRE + 190, -9], [tick(0, 1.18), PRE + 226, -7], [fullCock(1, 1.02), PRE + 280, 0]]), 9000) },
  nine_dry: { count: 2, make: (v) => end(K.mix([[click('bsb/bsb_1236.ogg', 28, v === 1 ? 1.08 : 1.0, 400), PRE, 0], [click(MED(v + 1), 50, 1.05, 280), PRE + 0.2, -4]]), 7000) },
  // Mouse 2 with no shell: a hollower click, down in the wide barrel.
  nine_under_dry: { count: 1, make: () => end(K.mix([[click('bsb/bsb_1235.ogg', 30, 0.9, 260), PRE, 0], [click('rubberduck/misc_15.ogg', 46, 0.85, 160), PRE + 0.4, -2]]), 5200) },
  // His thumb puts the next shell in while he shoots on: the little lid, the shell's hollow slide and seat, the lid again. Laid to end 0.1 s before it is ready.
  nine_shell: { count: 1, make: () => end(K.mix([[tick(0, 1.2), PRE, -7], [part(A + 'load_1.flac', 10, 120, 1, 2, 60), PRE + 40, -9], [slide(3520, 70, 2600, 1200), PRE + 130, -12], [click('rubberduck/misc_15.ogg', 50, 0.95, 150), PRE + 206, 0], [click(MED(2), 40, 1.0, 260), PRE + 208, -8], [clack(3, 1.4, { ring: 40 }), PRE + 330, -4]]), 8500) },
  nine_open: { count: 1, make() { const L = [[tick(1, 1.25), PRE + 40, -8], [colt(2, 10, 70, 1.1), PRE + 96, -1], [click(MED(4), 44, 1.2, 260), PRE + 96, -5]]; for (let i = 0; i < 9; i++) L.push([knock(3530 + i, 'rubberduck/metal_hit_0' + [4, 5, 2][i % 3] + '.ogg', 0.95 + 0.02 * (i % 4)), PRE + 168 + i * 24 + jit(3540 + i, 7), -11 - (i % 3)]); return end(K.mix([...L, [K.hp(part(A + 'cases_2.flac', 60, 260, 1.15, 10, 140), 1300), PRE + 190, -9]]), 10000, -46, 30); } },
  // Nine in order, each a hair higher than the last; it seats 0.09 s in (0.26 s a round).
  nine_round: { count: 9, make: (v) => end(K.mix([[seated(v + 20, 1.0 * Math.pow(1.03, v - 1), 56), 0, 0], [tick(v, 1.35), PRE + 140, -9]]), 9500) },
  nine_gate: { count: 1, make: () => end(K.mix([[click('bsb/bsb_1235.ogg', 32, 1.0, 330), PRE, 0], [colt(9, 86, 60, 1.05), PRE, -5], [click(MED(3), 60, 0.95, 220), PRE + 0.2, -4]]), 9000) },

  // ================= the thirty-shot rifle =================
  thirty_shot: shots('thirty'),
  // The lever, both ways in one: a real Winchester's, quicker: out at 0.06 s, home at 0.17 s. Started 0.07 s after the shot it is home at 0.24, before the next at 0.3.
  thirty_lever: { count: 3, make(v) { const a = lever([6, 5, 6][v - 1], [22, 18, 22][v - 1], 118, [1.55, 1.5, 1.62][v - 1]), b = lever([6, 5, 2][v - 1], [210, 192, 520][v - 1], 120, [1.4, 1.4, 1.3][v - 1]);
    return end(K.mix([[slide(3910 + v, 34, 4600, 2200), PRE, -18], K.onPeak(a, PRE + 60, -2), [knock(3920 + v, 'rubberduck/metal_hit_0' + [5, 4, 2][v - 1] + '.ogg', 1.02), PRE + 82, -15], K.onPeak(b, PRE + 168, 0), [click(WOOD(v), 40, 1.5, 300), PRE + 168, -12]]), 10500); } },
  thirty_draw: { count: 1, make: () => end(K.mix([[soft('kenney/cloth2.ogg', 180, 4500, 12), PRE, -8], [click(WOOD(3), 70, 0.95, 140), PRE + 90, -6], K.onPeak(lever(3, 10, 170, 1.15), PRE + 260, -3), K.onPeak(lever(7, 12, 190, 1.1), PRE + 385, 0)]), 9500) },
  thirty_dry: { count: 2, make: (v) => end(K.mix([[click('bsb/bsb_1236.ogg', 26, v === 1 ? 1.12 : 1.05, 380), PRE, 0], [click(MED(v), 50, 1.0, 260), PRE + 0.2, -4], [click(WOOD(v), 40, 1.3, 260), PRE + 0.4, -11]]), 7500) },
  // The reload begun (0.55 s): the rifle rolled over on his arm, a handful of rounds out of the bag.
  thirty_start: { count: 1, make: () => end(K.mix([[soft('kenney/cloth3.ogg', 300, 5000, 10), PRE, -8], [soft('kenney/handleSmallLeather2.ogg', 190, 3800, 30), PRE + 150, -8], [K.hp(part(A + 'load_6.flac', 0, 190, 1.05, 20, 80), 900), PRE + 250, -7], [click(WOOD(1), 70, 1.1, 180), PRE + 462, 0], [tick(1, 1.2), PRE + 505, -9]]), 9000) },
  // Three rounds up the tube with three pushes of the thumb, 0.48 s: brass on brass, the spring giving, the third the firmest. At random.
  thirty_round: { count: 4, make(v) { const up = [1, 1.04, 0.97, 1.07][v - 1], L = []; [70, 200, 338].forEach((t, i) => { const k = v * 10 + i; L.push([slide(3950 + k, 50, 5000 * up, 2100 * up), PRE + t - 50, -14], [click('bsb/bsb_1236.ogg', 24, (1.25 + 0.05 * i) * up, 500), PRE + t, -4 + i], [click(MED(k), 40, (1.15 + 0.05 * i) * up, 300), PRE + t, -3 + i]); });
    return end(K.mix([...L, [K.hp(part(A + 'load_' + [1, 3, 2, 1][v - 1] + '.flac', [400, 555, 445, 400][v - 1], 240, 1, 5, 90), 700), PRE + 30, -7]]), 10000); } },
  thirty_end: { count: 1, make: () => end(K.mix([[soft('kenney/cloth1.ogg', 180, 5000, 10), PRE, -9], K.onPeak(lever(4, 60, 180, 1.05), PRE + 120, -1), [hit('kenney/impactSoft_heavy_001.ogg', 90, 1, 80), PRE + 222, -8], [click(WOOD(3), 80, 1.05, 200), PRE + 223, 0]]), 9500) },

  // ================= the broom: birch twigs on a stick =================
  broom_draw: { count: 1, make: () => end(K.mix([[cloth(3, 160, 1), PRE, -8], [part(A + 'straw_1.flac', 700, 210, 1, 40, 110), PRE + 50, -3], [click(WOOD(3), 60, 1.5, 300), PRE + 190, -4]]), 9000) },
  // From the press: the twigs hiss through the air, loudest where they pass him at 0.16 s, and rattle a moment after.
  broom_swing: { count: 3, make(v) { const s = lib('swing_e_1', [1.02, 0.95, 1.08][v - 1]), tw = part(A + 'straw_1.flac', [900, 2300, 3700][v - 1], 300, 1.15, 90, 130);
    return end(K.mix([[air(3200 + v, 160, 90, 3400, 0.6), PRE, -3], K.onPeak(s, PRE + 155, -5), [tw, PRE + 60, -4]]), 9500, -40, 40); } },
  // Low, at their legs (0.22 s): it brushes the ground on its way, a real broom's stroke.
  broom_sweep: { count: 2, make: (v) => end(K.mix([[K.shape(part(A + 'broom_2.flac', [10, 1690][v - 1], 440, 1.15, 90, 190), 0, 200, 400), PRE + 20, 0], [air(3210 + v, 220, 110, 2600, 0.6), PRE, -5], [part(A + 'straw_1.flac', [1500, 4200][v - 1], 260, 1.1, 60, 140), PRE + 190, -9]]), 9500, -40, 50) },
  // On a man: a dry whack, the twigs first and the stick behind them. No blood in it.
  broom_hit: { count: 3, make: (v) => end(K.mix([[hit(A + 'straw_1.flac', 130, [1.25, 1.1, 1.4][v - 1], 90), PRE, -5], [K.shape(K.hp(K.noise(60, 'white', 3220 + v), 2200), 0.3, 6, 45), PRE, -7], [hit('flesh/slap_0' + [1, 3, 5][v - 1] + '.flac', 90, 0.9, 70), PRE, -3], [click('rubberduck/wood_hit_0' + [1, 3, 6][v - 1] + '.ogg', 60, [1.25, 1.35, 1.15][v - 1], 350), PRE + 3, 0], [low(v, 90, 1, 600), PRE, -9]]), 9500, -44) },
  // On a wall, a crate, a stone: the same whack without the man.
  broom_wall: { count: 2, make: (v) => end(K.mix([[hit(A + 'straw_1.flac', 150, 1.2 + 0.1 * v, 110), PRE, -3], [click('rubberduck/wood_hit_0' + [2, 5][v - 1] + '.ogg', 70, 1.3, 350), PRE + 2, 0], [click(WOOD(v), 60, 1.4, 260), PRE + 2, -5]]), 9500, -44) },

  // ================= the hayfork =================
  hayfork_draw: { count: 1, make: () => end(K.mix([[cloth(2, 190, 1), PRE, -8], [click(WOOD(1), 80, 1.05, 160), PRE + 130, -3], [K.hp(hit('rubberduck/metal_hit_04.ogg', 260, 1.25, 240), 1500), PRE + 250, -9], [click(WOOD(3), 60, 1.2, 200), PRE + 300, 0]]), 9000, -46, 40) },
  // From the press: a short thrust, the shaft through his hand, the tines singing thin as they stop at 0.16 s.
  hayfork_stab: { count: 2, make: (v) => end(K.mix([[cloth(1 + v, 120, 1.1), PRE, -9], [air(3240 + v, 145, 62, 1900, 0.8), PRE, 0], K.onPeak(lib('swish_seax_' + v, 0.9), PRE + 140, -5), [K.hp(hit('rubberduck/metal_hit_0' + [4, 5][v - 1] + '.ogg', 190, 1.5, 170), 2600), PRE + 160, -17]]), 9000, -40, 40) },
  // He runs at them with it (0.24 s to the point, 0.34 of running): two boots, cloth, the shaft gripped, and the thrust.
  hayfork_charge: { count: 2, make: (v) => end(K.mix([[cloth(3, 260, 0.9), PRE, -7], [hit('kenney/footstep0' + [1, 4][v - 1] + '.ogg', 90, 0.85, 80), PRE + 20, -5], [hit('kenney/footstep0' + [2, 6][v - 1] + '.ogg', 90, 0.8, 80), PRE + 172, -3], [click(WOOD(v), 50, 1.1, 180), PRE + 6, -7], [air(3250 + v, 240, 120, 1300, 0.7), PRE, 0], [K.hp(hit('rubberduck/metal_hit_05.ogg', 200, 1.45, 170), 2600), PRE + 245, -18]]), 8500, -40, 50) },
  // Three tines into a man: through the cloth, in, and the stop of the wood against him.
  hayfork_hit: { count: 3, make: (v) => end(K.mix([[stab(v), PRE, 0], [K.rate(stab(v + 1), 1.12), PRE + 9, -6], [hit(A + 'stab_' + [1, 3, 6][v - 1] + '.flac', 120, 1.1, 90), PRE + 4, -13], [low(v, 130, 0.95, 700), PRE + 14, -4], [click(WOOD(v + 1), 50, 1.0, 180), PRE + 22, -7], [cloth([1, 2, 4][v - 1], 90, 1.4), PRE, -9]]), 8500, -44) },
  hayfork_wood: { count: 2, make(v) { const L = [0, 6, 13].map((t, i) => [hit('kenney/impactWood_medium_00' + [(v + i) % 5] + '.ogg', 70, 1.35 + 0.08 * i, 55), PRE + t, -3 - i]); return end(K.mix([...L, [lib('chop_a_' + v, 1.15), PRE, -5], [K.hp(hit('rubberduck/metal_hit_04.ogg', 260, 1.4 - 0.06 * v, 220), 1800), PRE + 6, -13]]), 9000, -46, 40); } },
  hayfork_stone: { count: 2, make(v) { const L = [0, 7, 16].map((t, i) => [click('rubberduck/metal_hit_0' + [1, 5, 4][(v + i) % 3] + '.ogg', 150, 1.25 + 0.09 * i, 900), PRE + t, -2 - i]); return end(K.mix([...L, [K.lp(hit('stone/stone_' + [1, 3][v - 1] + '.flac', 90, 1.2, 70), 5500), PRE, -4], [grit(3260 + v, 120, 6), PRE + 14, -15]]), 10000, -46, 40); } },

  // ================= the meat hook =================
  hook_draw: { count: 1, make: () => end(K.mix([[soft('kenney/handleSmallLeather.ogg', 130, 4200, 8), PRE, -5], [K.hp(hit('rubberduck/metal_hit_05.ogg', 200, 0.95, 170), 900), PRE + 130, 0], [tick(1, 0.95), PRE + 128, -6]]), 8500, -46, 40) },
  // From the press: quick, the point passes at 0.10 s.
  hook_swing: { count: 3, make: (v) => end(K.mix([[air(3270 + v, 100, 50, [2300, 2600, 2100][v - 1], 0.9), PRE, -1], K.onPeak(lib('swish_seax_' + v, [1.12, 1.2, 1.06][v - 1]), PRE + 98, 0), [cloth(4, 80, 1.2), PRE, -11]]), 9000, -40, 25) },
  // In, and torn out sideways: a wet rip of 0.15 s. The worst of them, and short.
  hook_hit: { count: 3, make: (v) => end(K.mix([[stab(v + 1), PRE, 0], [low(v + 1, 80, 1.15, 800), PRE, -5], [K.hp(K.rate(cloth([4, 1, 2][v - 1], 150, 1), 1.1), 700), PRE + 48, -5], [K.shape(part('flesh/splat_' + [1, 3, 6][v - 1] + '.flac', 0, 130, 1.25, 12, 60), 0, 60, 120), PRE + 52, -5]]), 8500, -42) },
  // Mouse 2 (0.18 s): caught a step away and pulled down before his feet: in, the cloth takes the weight, the breath out of him. His fall is outlaw_fall.
  hook_drag: { count: 2, make: (v) => end(K.mix([[stab(v), PRE, -2], [low(v, 110, 1, 800), PRE, -4], [K.shape(cloth([3, 1][v - 1], 330, 0.7), 0, 200, 330), PRE + 40, -2], [soft('kenney/beltHandle' + v + '.ogg', 220, 3600, 40), PRE + 60, -6], [part('yell/3grunt' + [3, 5][v - 1] + '.flac', 0, 190, 0.95, 8, 90), PRE + 70, -5]]), 7500, -42, 40) },
  hook_wood: { count: 2, make: (v) => end(K.mix([[lib('chop_a_' + (v + 1), 1.3), PRE, 0], [hit('rubberduck/wood_cracking_0' + v + '.ogg', 120, 1.2, 90), PRE + 24, -7], [K.hp(hit('rubberduck/metal_hit_05.ogg', 160, 1.05, 130), 1100), PRE, -9]]), 9000, -46, 30) },

  // ================= the anchor =================
  // It comes up (0.6 s): the chain first, the iron off the ground, and his breath under the weight.
  anchor_draw: { count: 1, make: () => end(K.mix([[chain(1, 300, 520, 0.8, 30, 200), PRE, -5], [hit(A + 'iron_hit_2.flac', 420, 0.42, 380), PRE + 150, -4], [K.lp(hit('rubberduck/metal_slam_01.ogg', 260, 0.6, 220), 1800), PRE + 150, -5], [part('yell/3grunt4.flac', 0, 230, 0.86, 10, 110), PRE + 330, -9], [soft('kenney/beltHandle1.ogg', 200, 2800, 30), PRE + 380, -7]]), 7500, -42, 60) },
  // All the way round (0.38 s): slow air, deep, the chain dragged after it, late.
  anchor_swing: { count: 2, make: (v) => end(K.mix([[air(3300 + v, 380, 250, 420, 0.6), PRE, 0], [air(3310 + v, 372, 170, 1050, 0.7), PRE, -6], K.onPeak(lib('swing_f_1', [0.62, 0.57][v - 1]), PRE + 375, -4), [K.shape(chain([2, 3][v - 1], [600, 1400][v - 1], 560, 0.95, 160, 260), 200, 160, 500), PRE + 190, -9], [part('yell/3grunt' + [1, 3][v - 1] + '.flac', 0, 210, 0.84, 12, 100), PRE + 60, -13]]), 7000, -38, 80) },
  // Over his head and down (0.55 s): the chain goes up, he groans, and the air comes down with it.
  anchor_lift: { count: 1, make: () => end(K.mix([[chain(3, 200, 420, 0.85, 40, 220), PRE, -8], [part('yell/3grunt5.flac', 0, 300, 0.82, 30, 140), PRE + 120, -10], [air(3320, 535, 190, 480, 0.6), PRE, 0], K.onPeak(lib('swing_f_1', 0.66), PRE + 520, -5)]), 6500, -38, 40) },
  // It meets a man: a great dull iron note, everything in him that gives, and the chain falling after it. To laugh at and to wince at: the note is a pan's, an octave too low.
  anchor_hit: { count: 3, make(v) { const bong = K.lp(hit(A + 'iron_hit_' + [1, 4, 5][v - 1] + '.flac', 520, [0.44, 0.41, 0.47][v - 1], 460), 3600);
    return end(K.mix([[bong, PRE, -1], [lib('heavyhit_club_v_' + v, 0.86), PRE, 0], [low(v, 200, 0.75, 500), PRE, -2], [hit('woodcrack/crack' + ['07', '10', '01'][v - 1] + '.flac', 110, 0.9, 90), PRE + 7, -7], [K.lp(hit('flesh/meat_' + [1, 3, 5][v - 1] + '.flac', 120, 0.85, 100), 3500), PRE + 3, -5], [chain([1, 2, 3][v - 1], [500, 900, 1300][v - 1], 330, 1.05, 20, 200), PRE + 120, -13]]), 7500, -42, 60); } },
  // Into the ground (Mouse 2): the ground itself: a deep blow, earth thrown up and coming down, the iron humming in it, the chain last.
  anchor_slam: { count: 2, make(v) { const boom = K.lp(hit('earth/ia_boom_' + v + '.flac', 480, 0.62, 400), 420), tone = K.shape(K.sweep(260, 92, 36), 1.2, 30, 220);
    return end(K.mix([[boom, PRE, 0], [tone, PRE, -5], [thud(v, 200, 0.6, 700), PRE, -2], [K.lp(hit(A + 'iron_hit_' + [2, 6][v - 1] + '.flac', 620, 0.4, 560), 3000), PRE, -6], [K.hp(hit('stone/stone_' + [1, 5][v - 1] + '.flac', 110, 0.8, 90), 500), PRE, -5], [dirt(v, [900, 2600][v - 1], 620, 1, 30, 380), PRE + 60, -6], [chain([2, 1][v - 1], [1200, 200][v - 1], 420, 0.9, 10, 260), PRE + 190, -12]]), 8000, -42, 120, 35); } },
  // On stone or iron: it rings, low, and long for once.
  anchor_stone: { count: 2, make: (v) => end(K.mix([[K.lp(hit(A + 'iron_floor_' + v + '.flac', 700, 0.52, 620), 5200), PRE, 0], [K.lp(hit(A + 'iron_hit_' + [3, 5][v - 1] + '.flac', 760, 0.42, 700), 3200), PRE, -3], [K.lp(hit('stone/stone_' + [3, 5][v - 1] + '.flac', 160, 0.7, 130), 3800), PRE, -2], [thud(v + 2, 140, 0.7, 500), PRE, -5], [chain(3, [300, 1100][v - 1], 380, 1, 10, 240), PRE + 170, -13]]), 8000, -44, 120, 40) },

  // ================= fireworks =================
  rocket_draw: { count: 1, make: () => end(K.mix([[cloth(1, 170, 1), PRE, -5], [soft('kenney/bookFlip2.ogg', 130, 6000, 8), PRE + 90, 0], [click(WOOD(2), 40, 1.9, 500), PRE + 210, -4]]), 9000) },
  // The fuse, 0.34 s until it goes: it catches, spits, and spits faster.
  rocket_lit: { count: 2, make: (v) => end(K.mix([[K.norm(K.rate(K.load('out/wave-10-weapons/dynamite_match_' + v + '.wav'), 1.25), 0), PRE, -2], [line(part(A + 'candle_1.flac', [1900, 5400][v - 1], 330, 1.5, 60, 40), [[0, 0.1], [330, 1]]), PRE + 10, -5]]), 11000, -44, 30) },
  // Off from the hand: a real rocket's start (the powder catches, a hard hiss) and a real one's whistle going away. As long as it can fly (1.15 s): stop it in 0.04 s when it bursts.
  rocket_go: { count: 3, make(v) { const go = part(A + 'rocket_go_' + [1, 2, 1][v - 1] + '.flac', [22, 105, 30][v - 1], [1150, 900, 1050][v - 1], [1, 1, 1.12][v - 1], 2, 700), wh = part(A + 'whiz_' + [1, 6, 9][v - 1] + '.flac', [500, 700, 560][v - 1], 1100, [1.12, 1.05, 1.2][v - 1], 160, 600);
    return end(K.mix([[go, PRE, 0], [K.shape(K.hp(K.noise(60, 'white', 3400 + v), 700), 0.5, 10, 50), PRE, -5], [line(wh, [[0, 0.5], [180, 1], [1100, 0.28]]), PRE + 40, -6], [thud(v, 90, 0.9, 500), PRE, -7]], 1200), 11500, -40, 200); } },
  // It bursts close: a hard clap, and the stars crackle out over a second.
  rocket_burst: { count: 3, make(v) { const real = part(A + 'bursts.flac', [1712, 2650, 6140][v - 1], 950, [1, 1.08, 1][v - 1], 1, 700), stars = crackle(3420 + v, 1000, 46, 90);
    const clap = K.sat(K.norm(K.mix([[K.shape(K.hp(K.noise(30, 'white', 3410 + v), 900), 0.1, 1, 24), PRE, -4], [K.norm(real, 0), PRE, -1], [hit('bsb/bsb_2949.flac', 40, 0.8, 34), PRE, -3], [K.shape(K.sweep(150, 130, 46), 1, 14, 120), PRE, -7], [K.sat(K.norm(K.shape(K.lp(K.noise(160, 'pink', 3415 + v), 5200), 0.4, 26, 150), 0), 2), PRE, 1]]), 0), 2.2);
    return end(K.mix([[K.norm(clap, 0), 0, 0], [stars, PRE + 70, -8]]), 12000, -40, 260, 40); } },
  // Stood in the ground: the stick pushed into earth, twice.
  rocket_stand: { count: 1, make: () => end(K.mix([[dirt(1, 1500, 140, 1.2, 6, 80), PRE, -2], [click(WOOD(2), 40, 1.6, 400), PRE + 4, -4], [dirt(2, 2100, 170, 1.05, 6, 100), PRE + 130, 0], [click(WOOD(0), 40, 1.5, 400), PRE + 134, -5]]), 8500, -42, 40) },
  // Up into the sky: the start, and a long whistle that climbs away and thins out (1.15 s to the burst).
  rocket_rise: { count: 2, make(v) { const go = part(A + 'rocket_go_' + [1, 2][v - 1] + '.flac', [22, 105][v - 1], 1000, 0.94, 2, 800), wh = part(A + 'whiz_' + [4, 8][v - 1] + '.flac', [650, 520][v - 1], 1250, [1, 0.94][v - 1], 120, 420), p = part(A + 'pete_1.flac', [2600, 1200][v - 1], 1250, [1.35, 1.2][v - 1], 260, 420);
    return end(K.mix([[go, PRE, -1], [line(wh, [[0, 0.4], [220, 1], [1250, 0.4]]), PRE + 30, -3], [line(p, [[0, 0.2], [400, 1], [1250, 0.35]]), PRE + 60, -10], [thud(v + 1, 90, 0.9, 500), PRE, -8]], 1320), 11500, -40, 120); } },
  // High over the place: one big soft boom that every wall gives back, and gold rain crackling down for two seconds.
  rocket_sky: { count: 2, make(v) { const real = part(A + 'bursts.flac', [1712, 6140][v - 1], 2600, 0.8, 1, 1500), boom = K.lp(K.norm(K.shape(K.sat(K.norm(K.lp(K.noise(500, 'brown', 3440 + v), 700), 0), 2), 2, 30, 420), 0), 900), dry = K.norm(K.sat(K.norm(K.mix([[K.norm(real, 0), PRE, 0], [boom, PRE, -1], [K.shape(K.sweep(320, 88, 34), 2, 30, 280), PRE, -3], [K.lp(hit('bsb/bsb_2950.flac', 60, 0.6, 50), 4500), PRE, -5]]), 0), 2), 0);
    const far = K.echo(K.hp(dry, 90), { seed: 3450 + v, returns: [[190, -9, 1900], [360, -12, 1400], [610, -16, 1000]], tail: { startMs: 60, fallMs: 2200, db: -14, fromHz: 2600, toHz: 350, wobble: 0.5, riseMs: 60 } });
    return end(K.mix([[dry, 0, 0], [far, 0, 0], [line(crackle(3460 + v, 2300, 95, 300), [[0, 0.3], [350, 1], [2300, 0.2]]), PRE + 180, -10]], 2900), 9500, -40, 500, 35); } },
};
// Stars crackling: many tiny snaps, thick at first and thinner, each cut from the roman candle's spit or a hard grain of noise.
function crackle(seed, ms, count, startMs) { const r = K.rng(seed), y = new Float32Array(K.n(ms)), src = K.hp(rec(A + 'candle_1.flac'), 1500), L = [];
  for (let i = 0; i < count; i++) { const at = Math.min(ms - 40, startMs * r() + (ms - startMs - 60) * Math.pow(r(), 1.7)), len = 5 + 14 * r(), g = K.lin(-14 * r()), own = r() < 0.55, x = own ? K.shape(K.hp(K.noise(len, 'white', seed * 7 + i), 1800 + 2600 * r()), 0.1, 0.6, len * 0.8) : K.norm(K.shape(K.cut(src, 200 + 6500 * r(), len), 0.2, 1, len * 0.8), 0); L.push([x, at, K.toDb(g)]); }
  return K.norm(K.mix(L, ms), 0); }
module.exports = { SOUNDS };
if (require.main === module) run(SOUNDS, 'work/sfx/wave-23-weapons');
