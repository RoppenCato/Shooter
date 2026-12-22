#!/usr/bin/env node
// Wave 1, the world: the feet, the doors, the key and what is picked up (Hank, SD, 2026-12-22; all "mine" until
// Robin has heard them).
//   node sfx\wave-1-world\build.js [name ...]     writes work\sfx\wave-1-world\<name>_<n>.wav (48 kHz 16-bit mono, peak -1 dBFS)
//
// A boot on the dirt of the street, a boot on the boards of a walk or a floor, a jump, a landing. Every one leads
// with a plain recording (Robin picks the plain recording nearly every time): Kenney's footsteps and wood impacts and
// rubberduck's wood hits, all CC0 (sfx\ref\README.md). The only thing added is a little grit on the dirt, because the
// recorded steps have nearly nothing above 1 kHz and a dusty street should scuff.
// The player's own feet are at the ear: mono, dry, short. The game turns a sneaking step down itself (`quiet`).
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-1-world';
const REF = 'sfx/ref/';
const PRE = 2;                                      // ms of quiet before every sound's first sample

// a recording from its own first sound, lenMs long at `rate`, falling away inside its length
function take(file, lenMs, rate, dbUnder) {
  let x = K.head(K.load(REF + file), lenMs * (rate || 1) + 6, 0.5, dbUnder || 26);
  if (rate && rate !== 1) x = K.rate(x, rate);
  return K.norm(K.shape(K.cut(x, 0, lenMs), 0, lenMs * 0.45, lenMs * 1.3), 0);
}
// grit under a boot: a short scuff of noise between 1.2 and 5 kHz, a few grains after it
function grit(seed, ms) {
  const r = K.rng(seed), scuff = K.shape(K.lp(K.hp(K.noise(ms, 'pink', seed), 1200), 5200), 5, ms * 0.2, ms);
  const grains = [[scuff, 0, 0]];
  for (let i = 0; i < 3; i++) grains.push([K.shape(K.bp(K.noise(14, 'white', seed + 10 + i), 2600 + 1800 * r(), 1.2), 1, 1, 12), ms * (0.35 + 0.3 * i) + 8 * r(), -6 - 3 * i]);
  return K.norm(K.mix(grains), 0);
}
// a whole recording, its quiet ends cut off, played at `rate`
function whole(file, rate) {
  let x = K.trim(K.load(REF + file), -45, 2, 30);
  if (rate && rate !== 1) x = K.rate(x, rate);
  return K.norm(x, 0);
}
function finish(x, lpHz) { return K.fade(K.norm(K.trim(K.lp(K.hp(x, 45), lpHz || 9000), -55, PRE, 10), -1), 0, 6); }

const SOUNDS = {
  // A step on the street (`footstep`, any `mat` that is not wood): a dull boot on packed dirt, a little grit.
  step_dirt: { count: 4, make(v) {
    const f = ['footstep00', 'footstep01', 'footstep07', 'footstep05'][v - 1], rate = [1.0, 0.96, 1.03, 0.98][v - 1];
    return finish(K.mix([[take('kenney/' + f + '.ogg', 170, rate), PRE, 0], [grit(300 + v, 80), PRE + 6, -15]]));
  } },
  // A step on boards (`footstep`, mat floor, planks, roof, post): the heel's knock on a hollow board, the board's low
  // thump under it, the sole after. The knock is the loudest moment.
  step_planks: { count: 4, make(v) {
    const knock = ['rubberduck/wood_hit_07', 'rubberduck/wood_hit_07', 'rubberduck/wood_hammer_01', 'rubberduck/wood_hit_07'][v - 1], kr = [0.94, 0.8, 0.9, 0.87][v - 1], lowDb = [-4, -3, -6, -3][v - 1];
    const low = 'kenney/footstep_wood_00' + [0, 2, 3, 4][v - 1] + '.ogg', sole = 'kenney/footstep0' + [6, 0, 7, 1][v - 1] + '.ogg';
    return finish(K.mix([[take(knock + '.ogg', 120, kr), PRE, 0], [take(low, 90, 1.0), PRE, lowDb], [take('kenney/impactWood_medium_00' + (v % 5) + '.ogg', 110, 0.9), PRE + 0.3, -8],
      [take(sole, 130, 1.05), PRE + 14, -15]]), 7000);
  } },
  // A jump (`jump`): the push off the ground and the clothes moving. Small.
  jump: { count: 2, make(v) {
    const cloth = K.norm(K.shape(K.head(K.load(REF + 'kenney/cloth' + (v === 1 ? 2 : 4) + '.ogg'), 200, 2, 20), 20, 60, 180), 0);
    return finish(K.mix([[take('kenney/footstep0' + (v === 1 ? 5 : 6) + '.ogg', 110, 1.1), PRE, 0], [grit(340 + v, 60), PRE + 4, -13], [cloth, PRE + 10, -8]]));
  } },
  // A landing (`land`; the game scales it by the fall's speed): two boots a moment apart, the body's weight, grit.
  land: { count: 3, make(v) {
    const a = 'kenney/footstep0' + [8, 1, 7][v - 1] + '.ogg', b = 'kenney/footstep0' + [1, 7, 0][v - 1] + '.ogg';
    const weight = K.norm(K.shape(K.head(K.load(REF + 'kenney/impactSoft_heavy_00' + [0, 2, 4][v - 1] + '.ogg'), 220, 0.5), 0, 60, 240), 0);
    return finish(K.mix([[take(a, 200, 0.9), PRE, 0], [take(b, 180, 0.94), PRE + 17 + 4 * v, -3], [weight, PRE, [-5, -9, -9][v - 1]], [grit(360 + v, 110), PRE + 8, -11]]));
  } },
  // A door opening (`door`, open): the recorded door leads, a hinge's creak after it, the door's weight under.
  door_open: { count: 2, make(v) {
    const door = whole('rubberduck/door_open_01.ogg', [1.0, 0.9][v - 1]);
    const creak = K.norm(K.shape(K.rate(K.head(K.load(REF + 'kenney/creak' + [3, 1][v - 1] + '.ogg'), 420, 2, 20), [0.8, 0.9][v - 1]), 30, 150, 260), 0);
    const weight = K.lp(take('kenney/impactWood_medium_00' + [1, 3][v - 1] + '.ogg', 120, 0.8), 700);
    return finish(K.mix([[door, PRE, 0], [weight, PRE + 30, -12], [creak, PRE + 120, -10]]), 8000);
  } },
  // A door shutting (`door`, not open): a real wooden door closing, the latch falling a moment after.
  door_close: { count: 2, make(v) {
    const door = whole('rubberduck/wood_close_0' + v + '.ogg', [1.0, 0.95][v - 1]);
    const latch = K.norm(K.shape(K.hp(K.head(K.load(REF + 'rubberduck/metal_spring_01.ogg'), 70, 1, 20), 900), 0, 20, 50), 0);
    return finish(K.mix([[door, PRE, 0], [latch, PRE + [70, 85][v - 1], -13]]), 8000);
  } },
  // A locked door tried (`locked`): the door knocks twice in its frame and the lock rattles. It does not give.
  door_locked: { count: 2, make(v) {
    const knock = (r) => take('rubberduck/wood_close_02.ogg', 90, r);
    const rattle = K.norm(K.shape(K.hp(K.head(K.load(REF + 'rubberduck/metal_spring_02.ogg'), 200, 1, 20), 700), 0, 60, 140), 0);
    return finish(K.mix([[knock([1.3, 1.22][v - 1]), PRE, 0], [knock([1.42, 1.34][v - 1]), PRE + [115, 130][v - 1], -3], [rattle, PRE + 8, -7], [K.gain(rattle, -4), PRE + [122, 138][v - 1], -7]]), 9000);
  } },
  // A key turning (`unlocked`): the real lock, plain: the key going round and the bolt drawn back.
  door_unlocked: { count: 2, make(v) {
    return finish(whole('rubberduck/lock_open_01.ogg', [1.0, 0.92][v - 1]), 10000);
  } },
  // A key picked up (`pickup`, kind key-...): real keys, plain, a third of a second.
  pickup_key: { count: 2, make(v) {
    const raw = K.load(REF + 'rubberduck/keys_0' + [5, 6][v - 1] + '.ogg');
    const x = K.rate(K.cut(raw, Math.max(0, K.peakOf(raw).ms - 110), 330), [0.7, 0.78][v - 1]);     // from a moment before its loudest ring
    return finish(K.shape(x, 8, 260, 170), 9000);
  } },
  // Rounds picked up (`pickup`, kind ammo-...): a handful of brass knocking together, and the box they came in.
  pickup_rounds: { count: 2, make(v) {
    const r = K.rng(700 + v), layers = [[take('kenney/bookPlace1.ogg', 140, 1.15), PRE, -5]];
    for (let i = 0; i < 5; i++) {
      const t = K.norm(K.shape(K.hp(K.rate(K.head(K.load(REF + 'rubberduck/metal_hit_0' + [2, 4, 5][(i + v) % 3] + '.ogg'), 110, 0.5, 20), 1.5 + 0.5 * r()), 1500), 0, 6, 50), 0);
      layers.push([t, PRE + 20 + i * (34 + 14 * r()), i === 0 ? 0 : -2 - 5 * r()]);
    }
    return finish(K.mix(layers), 11000);
  } },
  // A gun picked up (`pickup`, kind weapon-...): wood and steel taken up in the hand, the sling's leather. The gun's
  // own draw follows from the game.
  pickup_gun: { count: 2, make(v) {
    const wood = take('kenney/impactWood_medium_00' + [2, 4][v - 1] + '.ogg', 120, 1.15);
    const steel = K.hp(take('kenney/impactMetal_medium_00' + [1, 3][v - 1] + '.ogg', 110, 1.0), 900);
    const leather = K.norm(K.shape(K.head(K.load(REF + 'kenney/clothBelt2.ogg'), 260, 2, 24), 20, 90, 170), 0);
    return finish(K.mix([[wood, PRE, -3], [steel, PRE + 22, 0], [leather, PRE + 4, -9]]), 9000);
  } },
};

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log(`${name}_${v}`.padEnd(20) + (x.length / 48).toFixed(0).padStart(5) + ' ms  loud ' + K.loud(x).toFixed(1) + ' dB  ' + K.envLine(x, 10).slice(0, 60)); }
}
