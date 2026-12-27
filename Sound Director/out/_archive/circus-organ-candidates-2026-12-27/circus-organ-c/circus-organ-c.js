// The circus's barrel organ, version C: "Round and round" (Hank, SD, 2026-12-27).   node music\circus\_organ.js c
//
// What makes it C: six eighths to the bar in G major (66 swings to the minute, 32 bars, 58.2 s), the tune on two
// flute ranks a little apart that beat against each other (the organ's "celeste": the voice that sounds most out of
// tune, and most like a fairground), from bar 9 as a duet in thirds; under it the chord broken into running eighths,
// which is the carousel going round. The mood: lilting, bright, and a little lost.
//
// The hook (bars 1 to 4): D G B A | G E E | A C' B A | G B D'. Long-short, long-short: a swing. It rises to an open
// D and the answer (bars 5 to 8) comes down from that D and closes.
//
// Bars 1 to 8     the hook and its answer, one voice
// Bars 9 to 16    again, as a duet: a second voice a third under the first
// Bars 17 to 24   the second idea, in E minor: the tune itself runs in eighths, up the chord and back, on the
//                 full organ, with a slow second line under it; it climbs out through C and D7
// Bars 25 to 32   the hook back in new colours: the duet with the octave over it
'use strict';
const HOOK = `d5:2 g5:1 b5:2 a5:1 | g5:2 e5:1 e5:3 | a5:2 c6:1 b5:2 a5:1 | g5:2 b5:1 d6:3 |
              d6:2 b5:1 g5:2 b5:1 | c6:2 g5:1 e5:3 | f#5:2 a5:1 c6:2 a5:1 | g5:5 r:1`;
const CHORDS = 'G C D7 G  G C D7 G';
module.exports = {
  id: 'c', name: 'circus-organ-c', title: 'Round and round', key: 'G major', scale: [7, 9, 11, 0, 2, 4, 6],
  perBar: 6, unitsPerMin: 198, engine: 'round', strong: [0, 3], seed: 37,
  sections: [
    { name: 'the hook (bars 1 to 8)', lead: 'celeste', chords: CHORDS, mel: HOOK },
    { name: 'the hook as a duet (bars 9 to 16)', lead: 'celeste', third: true, chords: CHORDS, mel: HOOK },
    { name: 'the second idea (bars 17 to 24)', lead: 'full', counterStop: 'open',
      chords: 'Em Em Am D7  G C D7 D7',
      mel: `e5:1 g5:1 b5:1 e6:2 b5:1 | g5:1 b5:1 g5:1 e5:3 | a5:1 c6:1 e6:1 c6:2 a5:1 | d5:1 f#5:1 a5:1 c6:3 |
            b5:2 g5:1 d5:3 | e5:1 g5:1 c6:1 e6:2 c6:1 | d6:2 c6:1 a5:2 f#5:1 | a5:3 d6:3`,
      counter: `g4:3 b4:3 | e4:3 g4:3 | a4:3 c5:3 | f#4:3 a4:3 | g4:3 b4:3 | g4:3 c5:3 | a4:3 f#4:3 | a4:3 c5:3` },
    { name: 'the hook back (bars 25 to 32)', lead: 'celestehigh', third: true, chords: CHORDS, mel: HOOK },
  ],
};
