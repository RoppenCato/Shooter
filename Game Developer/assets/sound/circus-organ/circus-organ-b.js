// The circus's barrel organ, version B: "The card parade" (Hank, SD, 2026-12-27).   node music\circus\_organ.js b
//
// What makes it B: a march in two in D minor (100 to the minute, 48 bars, 57.6 s), the tune on the reed stop (a
// small trumpet: nasal and bright, the organ's loudest voice), the bass and the chord by turns in eighths, oom-pah.
// The mood: the card beasts on parade with nobody watching; sly, a little crooked, not sad.
//
// The hook (bars 1 to 4): D. E F A | G E C# | E. F G E | F E D. Its cell is the march's skip, a long note and a
// very short one ("dum, da-dum dum"), which neither of the other two has.
//
// Bars 1 to 16    the hook and its answer (bars 5 to 8 go up to G minor and come home), twice; the second time it
//                 ends with a jump of an octave
// Bars 17 to 32   the second idea, in F major: the reed rests and a flute sings in long notes, then the tune turns
//                 back through G minor to the door of D minor
// Bars 33 to 48   the hook back in new colours: the reed with flutes one and two octaves over it, and a second
//                 line under it
'use strict';
const HOOK = `d5:0.75 e5:0.25 f5:0.5 a5:0.5 | g5:0.5 e5:0.5 c#5:1 | e5:0.75 f5:0.25 g5:0.5 e5:0.5 | f5:0.5 e5:0.5 d5:1 |
              g5:0.75 a5:0.25 bb5:0.5 d6:0.5 | a5:0.5 f5:0.5 d5:1 | e5:0.5 a5:0.5 g5:0.5 e5:0.5 | d5:1.5 r:0.5 |
              d5:0.75 e5:0.25 f5:0.5 a5:0.5 | g5:0.5 e5:0.5 c#5:1 | e5:0.75 f5:0.25 g5:0.5 e5:0.5 | f5:0.5 e5:0.5 d5:1 |
              g5:0.75 a5:0.25 bb5:0.5 d6:0.5 | a5:0.5 f5:0.5 d5:1 | e5:0.5 g5:0.5 f5:0.5 e5:0.5 | d5:1 d6:0.5 r:0.5`;
const CHORDS = 'Dm A7 A7 Dm  Gm Dm A7 Dm   Dm A7 A7 Dm  Gm Dm A7 Dm';
module.exports = {
  id: 'b', name: 'circus-organ-b', title: 'The card parade', key: 'D minor', scale: [2, 4, 5, 7, 9, 10, 0],
  perBar: 2, unitsPerMin: 100, engine: 'march', strong: [0, 1], seed: 23,
  sections: [
    { name: 'the hook (bars 1 to 16)', lead: 'reed', chords: CHORDS, mel: HOOK },
    { name: 'the second idea (bars 17 to 32)', lead: 'flute',
      chords: 'F F C7 C7  F Bb C7 F   Gm Dm A7 A  Dm Bb A7 A7',
      mel: `a5:1 c6:1 | c6:0.5 bb5:0.5 a5:0.5 g5:0.5 | g5:1 bb5:1 | bb5:0.5 a5:0.5 g5:0.5 e5:0.5 |
            f5:1 a5:1 | d6:1 bb5:1 | c6:0.5 bb5:0.5 g5:0.5 e5:0.5 | f5:1.5 r:0.5 |
            bb5:0.75 a5:0.25 g5:0.5 bb5:0.5 | a5:1 f5:1 | g5:0.75 f5:0.25 e5:0.5 g5:0.5 | e5:2 |
            d5:0.5 f5:0.5 a5:0.5 d6:0.5 | d6:1 bb5:1 | a5:0.5 g5:0.5 e5:0.5 c#5:0.5 | a5:1.5 r:0.5` },
    { name: 'the hook back (bars 33 to 48)', lead: 'reedhigh', counterStop: 'open', chords: CHORDS, mel: HOOK,
      counter: `a4:2 | g4:1 e4:1 | g4:2 | f4:1 a4:1 | bb4:2 | a4:2 | g4:1 a4:1 | f4:2 |
                a4:2 | g4:1 e4:1 | g4:2 | f4:1 a4:1 | bb4:2 | a4:2 | g4:1 e4:1 | f4:1.5 r:0.5` },
  ],
};
