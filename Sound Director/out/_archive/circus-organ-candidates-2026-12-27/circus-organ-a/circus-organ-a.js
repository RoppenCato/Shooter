// The circus's barrel organ, version A: "The paper waltz" (Hank, SD, 2026-12-27).   node music\circus\_organ.js a
//
// What makes it A: a waltz in C major, slow for a waltz (144 to the minute, 48 bars, 60 s), the tune on the piccolo
// stop (a hollow flute with its octave and double octave: the sweetest and highest voice of the organ), the bass on
// one and the chord on two and three. The mood: a music box left running, sweet and a little sad.
//
// The hook (bars 1 to 4, and it comes back in 9 and in 33): E G | C' B | A G F | E. Two long-short bars up, three
// even notes down, one long note. Hummable from the notes: "mi sol, do ti, la sol fa, mi".
//
// Bars 1 to 16    the hook twice: first it ends open on G (bar 8), then it closes on C (bar 16)
// Bars 17 to 32   the second idea: the tune starts to run in eighths, down a ladder of chords (A minor, D minor, G,
//                 C), then climbs to its highest note (bar 27) and comes down to the door of the hook
// Bars 33 to 48   the hook back in new colours: the full organ on the tune, and a second line under it, long notes
'use strict';
module.exports = {
  id: 'a', name: 'circus-organ-a', title: 'The paper waltz', key: 'C major', scale: [0, 2, 4, 5, 7, 9, 11],
  perBar: 3, unitsPerMin: 144, engine: 'waltz', strong: [0], seed: 11,
  sections: [
    { name: 'the hook (bars 1 to 16)', lead: 'piccolo',
      chords: 'C C F C  G7 G7 C G   C C F C  F C G7 C',
      mel: `e5:2 g5:1 | c6:2 b5:1 | a5:1 g5:1 f5:1 | e5:3 |
            d5:2 f5:1 | b5:2 a5:1 | g5:1 e5:1 f5:1 | g5:3 |
            e5:2 g5:1 | c6:2 b5:1 | a5:1 g5:1 f5:1 | e5:3 |
            f5:2 a5:1 | g5:2 e5:1 | d5:1 e5:1 d5:1 | c5:3` },
    { name: 'the second idea (bars 17 to 32)', lead: 'piccolo',
      chords: 'Am Am Dm Dm  G7 G7 C C   F F C Am  Dm G7 G7 G7',
      mel: `a5:1 c6:0.5 b5:0.5 a5:1 | e5:2 a5:1 | f5:1 a5:0.5 g5:0.5 f5:1 | d5:2 f5:1 |
            g5:1 b5:0.5 a5:0.5 g5:1 | d5:2 g5:1 | e5:1 g5:0.5 f5:0.5 e5:1 | c5:2 e5:1 |
            a5:2 c6:1 | d6:2 c6:1 | e6:2 d6:1 | c6:2 a5:1 |
            f5:1 a5:1 d6:1 | b5:2 g5:1 | f5:1 g5:1 b5:1 | d6:2 r:1` },
    { name: 'the hook back (bars 33 to 48)', lead: 'full', counterStop: 'open',
      chords: 'C C F C  G7 G7 C G   C C F C  F C G7 C',
      mel: `e5:2 g5:1 | c6:2 b5:1 | a5:1 g5:1 f5:1 | e5:3 |
            d5:2 f5:1 | b5:2 a5:1 | g5:1 e5:1 f5:1 | g5:3 |
            e5:2 g5:1 | c6:2 b5:1 | a5:1 g5:1 f5:1 | e5:3 |
            f5:2 a5:1 | g5:2 e5:1 | d5:1 e5:1 d5:1 | c5:3`,
      counter: `g4:3 | e4:2 g4:1 | a4:3 | g4:3 | f4:3 | d4:2 f4:1 | e4:3 | d4:3 |
                g4:3 | e4:2 g4:1 | a4:3 | g4:3 | a4:2 c5:1 | g4:3 | f4:3 | e4:3` },
  ],
};
