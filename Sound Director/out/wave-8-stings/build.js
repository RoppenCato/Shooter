#!/usr/bin/env node
// The gold stars, the end of a level and a hidden place found (Hank, SD, 2026-12-27; all "mine" until Robin has heard it).
// Asked by Wade, GD the same day, on Robin's words: "add three golden stars to be found on each level... once you kill
// the boss and find the golden stars, the level is finished." `secret` came after, the same day. Heard at the ear, in
// every level: the first load, 60 KB for the first three, about 11 more for secret.     node sfx\wave-8-stings\build.js [name ...]   writes work\sfx\wave-8-stings\<name>_<n>.wav
//
// What they are: a real guitar's strings, struck up quickly the way a mandolin player shows off, and a small brass
// bell touched on the last one: gold. No synthesizer, nothing from an arcade: strings and a bell are what a town of
// 1880 has, and a string is the one thing the game's other bells (the gallery's) are not.
//
// They belong together. All are the chord of D (the open strings every guitar and fiddle has, so they sit with most
// tunes). Each star climbs one step of the chord higher than the one before it, and only the last one lands on D:
//     star 1        A  D  F#      asks
//     star 2        D  F# A       asks again, higher
//     star_last     F# A  D       is answered, with the big strings under it
//     cleared       a short tune on the same strings, home to a whole chord on D
//     secret        D  A  E       on the low strings, slower, and neither glad nor sad: what is in here?
// So the ear counts the stars, and the same small tune is never heard twice in a level.
//
// The time is the game's beat of 100: a sixteenth is 0.15 s. star_last's own last note comes at 0.15 s; `cleared`
// started 0.75 s after it falls on the beat.
//
// The recordings (CC0, sfx\ref\README.md): four single strikes cut from Lucas Gonze's "Ghost Solos" (one string, three
// chords; no tune of his is in it), BigSoundBank's counter bell, a boot on boards and a hand clap of the studio's own.
'use strict';
const K = require('../../tools/sfxkit.js');
const OUT = 'work/sfx/wave-8-stings';
const PRE = 2, SIX = 150;                          // ms of quiet first; a sixteenth at 100
const NOTE = { D3: 146.83, A3: 220, D4: 293.66, E4: 329.63, 'F#4': 369.99, A4: 440, B4: 493.88, D5: 587.33, 'F#5': 739.99, A5: 880, D6: 1174.66, 'F#6': 1479.98, A6: 1760, D7: 2349.32 };

// ---- the strings ----------------------------------------------------------------------------------------------------
// One string of the guitar (it sounds D4, 293.2 Hz), played quicker for every other note. Twice, a little apart in time
// and in tune, as a mandolin's strings are in pairs: it shimmers, and no two notes are one recording moved. The hum of
// the room under it goes; the wood of the instrument (which stays where it is whatever the note) is put back after.
const STRING = 293.2;
function string(name, lenMs, fallMs, v) {
  const src = K.hp(K.hp(K.load('sfx/ref/strings/gonze_string_d.flac'), 240), 240);
  const one = (cents, skip) => { const r = NOTE[name] / STRING * Math.pow(2, cents / 1200);
    const from = Math.max(0, K.onset(src, 24) - 2 * r + skip); return K.cut(K.rate(K.cut(src, from, lenMs * r + 30), r), 0, lenMs); };
  const x = K.mix([[one(-3 - (v || 0), 0), 0, 0], [one(4, 0), 9 + (v || 0) * 2, -4]], lenMs);
  return K.norm(K.fade(K.shape(x, 0, 60, fallMs), 0.5, 15), 0);
}
// the same string rounder: its own note lifted (the hum's filter takes some of it) and the top taken down, as a low
// string plucked with the thumb is
const round = (x, name) => K.norm(K.lp(K.peak(x, NOTE[name], 3, 1.6), 4000), 0);
// A string played four times quicker dies four times quicker, and so does the bell: a note that is to ring is lifted
// again as it falls, dbPerSec for the first overMs (a hand on a volume knob; the strike itself is untouched).
const ring = (x, dbPerSec, overMs) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * K.lin(dbPerSec * Math.max(0, Math.min(i / K.SR, overMs / 1000) - 0.04)); return y; };
const wood = (x) => K.peak(K.peak(x, 420, 3, 1.2), 1100, 2, 1.4);
// a chord of the guitar, one strike as recorded, from its first sound; the top taken down so it stays under the tune
const chord = (file, lenMs, fallMs, lpHz) => K.norm(K.fade(K.shape(K.lp(K.hp(K.head(K.load('sfx/ref/strings/' + file + '.flac'), lenMs, 2, 22), 80), lpHz), 0, 120, fallMs), 1, 40), 0);

// ---- the bell -------------------------------------------------------------------------------------------------------
// The counter bell, tuned: its note is 987 Hz, and the odd high tones round it go (as in the circus's gallery).
const BELL = 987;
function ding(name, lenMs, fallMs) {
  const hz = NOTE[name], r = hz / BELL, src = K.head(K.load('sfx/ref/circus/bsb_2531.ogg'), lenMs * r + 60, 2, 30);
  let x = K.cut(K.rate(src, r), 0, lenMs); x = K.shape(K.fade(x, 1, 15), 0, 40, fallMs);
  return K.norm(K.lp(K.lp(K.hp(x, hz * 0.7), Math.min(9000, 3 * hz)), Math.min(10000, 3.6 * hz)), 0);
}
const boot = (v) => K.norm(K.load('music/samples/stomp' + v + '.wav'), 0), clap = (v) => K.norm(K.lp(K.load('music/samples/clap' + v + '.wav'), 5000), 0);
const finish = (x, tailMs) => K.fade(K.norm(K.trim(K.lp(x, 11000), -52, PRE, 10), -1), 0, tailMs || 60);

// Three strings struck up, the last one held with the bell on it.
function climb(notes, bell, o) {
  const L = [[string(notes[0], 420, 420, 0), PRE, -5], [string(notes[1], 420, 460, 1), PRE + 75, -3.5], [ring(string(notes[2], o.len, o.fall, 2), 26, 600), PRE + 150, 0],
    [ring(ding(bell, o.len, o.bellFall), 34, 600), PRE + 156, o.bell]];
  return L.concat(o.more || []);
}

const SOUNDS = {
  // The first and the second star. Played in order (file 1, file 2) they climb; at random they still belong.
  star: { count: 2, make: (v) => {
    const [notes, bell] = [[['A4', 'D5', 'F#5'], 'F#6'], [['D5', 'F#5', 'A5'], 'A6']][v - 1];
    return finish(K.cut(wood(K.mix(climb(notes, bell, { len: 1000, fall: 2400, bellFall: 2400, bell: -8 }))), 0, 1150), 300);
  } },

  // The third: home. The same climb one step higher, the guitar's low D under it, the bell twice (D, and a high D
  // after it, softer).
  star_last: { count: 1, make: () => {
    const x = K.mix(climb(['F#5', 'A5', 'D6'], 'D6', { len: 1020, fall: 2600, bellFall: 2600, bell: -8, more: [
      [ring(string('D5', 1020, 2200, 3), 20, 600), PRE + 150, -6], [chord('gonze_chord_d_open', 1000, 1800, 2600), PRE + 148, -8], [ring(ding('D7', 860, 1800), 30, 500), PRE + 300, -14]] }));
    return finish(K.cut(wood(x), 0, 1170), 300);
  } },

  // The level is won. Two beats of a tune and home (sixteenths; the big beats are boots):
  //     D . D F# | A . B A | D (held)
  // Under it the guitar's real chords: D, A, and D with everything ringing; a clap answers the last boot.
  cleared: { count: 1, make: () => {
    const t = (k) => PRE + k * SIX, L = [];
    const tune = [['D5', 0, 2], ['D5', 2, 1], ['F#5', 3, 1], ['A5', 4, 2], ['B4', 6, 1, true], ['A5', 7, 1]];
    tune.forEach(([p, k, len, up], i) => { const n = up ? 'B5' : p; L.push([string(n, len * SIX + 200, len * SIX * 2.6 + 160, i % 3), t(k), [0, -3, -2, 0, -1, -2][i]]); });
    L.push([ring(string('D6', 2300, 3600, 1), 22, 800), t(8), 1], [string('F#5', 2300, 2600, 2), t(8) - 14, -5], [string('A5', 2300, 2600, 0), t(8) - 28, -6]);
    L.push([chord('gonze_chord_d_open', 640, 700, 2400), t(0), -6], [chord('gonze_chord_a', 640, 700, 2200), t(4), -8]);
    L.push([chord('gonze_chord_d', 2500, 3000, 3200), t(8) - 10, -3], [chord('gonze_chord_d_open', 1450, 1700, 1800), t(8) - 4, -5]);
    L.push([boot(1), t(0), -9], [boot(2), t(4), -9], [boot(1), t(8), -6], [clap(1), t(10), -15]);
    L.push([ring(ding('D6', 2300, 3600), 26, 800), t(8) + 6, -9], [ring(ding('A6', 1900, 2600), 26, 700), t(10), -14], [ring(ding('D7', 1700, 2600), 26, 700), t(12), -14]);
    return finish(K.cut(wood(K.mix(L)), 0, 3700), 700);
  } },

  // A hidden place found: the player has just stepped into it. Kin to a star (three strings going up), but on the
  // guitar's low strings, twice as slow, and not glad: D, A, E, each a fifth over the last, so there is no third and it
  // does not come home. Then the place answers: the last string an octave up, twice, the second time softer and duller,
  // with a touch of the bell in it.
  secret: { count: 1, make: () => {
    const t = [0, SIX, 2 * SIX].map((ms) => PRE + ms), up = string('E5', 620, 1500, 1);
    const again = (lpHz) => K.fade(K.lp(K.lp(up, lpHz), lpHz), 5, 200);
    return finish(K.cut(wood(K.mix([
      [round(string('D3', 1000, 1500, 0), 'D3'), t[0], -3], [round(string('A3', 900, 1400, 1), 'A3'), t[1], -2], [ring(round(string('E4', 1000, 2200, 2), 'E4'), 8, 600), t[2], 0],
      [again(3000), t[2] + 2 * SIX, -10], [ring(ding('E5', 600, 1500), 24, 500), t[2] + 2 * SIX + 4, -17],
      [again(1500), t[2] + 4 * SIX, -19]])), 0, 1330), 300);
  } },
};
NOTE.B5 = 987.77; NOTE.E5 = 659.26;

const want = process.argv.slice(2);
for (const [name, s] of Object.entries(SOUNDS)) {
  if (want.length && !want.includes(name)) continue;
  for (let v = 1; v <= s.count; v++) { const x = s.make(v); K.save(`${OUT}/${name}_${v}.wav`, x);
    console.log((name + '_' + v).padEnd(16) + (x.length / 48000).toFixed(3) + ' s  peak at ' + K.peakOf(x).ms.toFixed(0) + ' ms  loud ' + K.loud(x).toFixed(1) + '  ' + K.envLine(x, x.length / 48000 * 1000 / 50)); }
}
