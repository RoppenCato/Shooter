// The main theme, "Long Gone" (Hank, SD, 2026-12-28; mine). For the main menu. D, the Dorian way, 112, up to E.
// The tune is The whistler's, which Robin picked on 2026-12-27 ("I like this one Bitter Wells and the title, A: The whistler"), a little
// shorter in its notes and over fast guitars, as he likes the three quick songs (2026-12-28: "Yeah this is the kind of music I want").
// New: the refrain, broad, for trumpet and horns.
const T = ['d5:1.5 a5:0.5 a5:1 a5:0.5 a5:0.5', 'g5:1.5 f5:0.5 e5:1 d5:1', 'b5:1.5 a5:0.5 g5:1 g5:0.5 g5:0.5', 'a5:1 f5:0.5 d5:1.5 r:1', 'd5:1.5 a5:0.5 a5:1 a5:0.5 a5:0.5', 'c6:1.5 a5:0.5 f5:1 a5:1', 'g5:1.5 e5:0.5 g5:1 e5:1', 'd5:2.5 r:1.5'];
const REFRAIN = ['a4:1 c5:1 f5:2', 'e5:1.5 d5:0.5 c5:2', 'd5:1 b4:1 g4:1 b4:1', 'a4:3 r:1', 'a4:1 c5:1 f5:2', 'g5:1.5 f5:0.5 e5:2', 'd5:1 e5:0.5 d5:0.5 b4:1 d5:1', 'c#5:2 e5:1 r:1'];
const CH = 'Dm C/Dm G Dm Dm F C Dm', RCH = 'F C G Dm F C G A';
const G = { gl: 'C.d.D.duC.duD.eU', gr: 'C.m.D.duC.muD.eU' };
const RIDE = { ...G, bass: '1...5...1.1.5...', tenor: 'X.....x.x.......|X.....x.x...x.x.', stomp: 'X.......Y.......', sn: 'x-oxX-oxx-oxX-ox', crack: '....x...........' };
const FULL = { ...RIDE, crack: '....X.......X...', big: 'X.........x.....', tamb: '..x...x...x...x.', low: '1.111.111.111.11' };
const TWO = { clap: '............X.X.', gl: '............m...', gr: '............m...' };
module.exports = { bpm: 112, seed: 1901, room: [-8, 210, 1700], floor: { bones: 50, runs: 62 }, band: { trumpet: { db: 2 }, tenor: { db: -11 }, trombone: { db: -7 } }, sections: [
  { say: 'the guitars', n: 2, ch: 'Dm Dm', g: { ...G, bass: '1...5...1...5...', tenor: 'X.....x.x.......|X.....x.x...x.x.' }, hole: [1], hits: TWO },
  { say: 'the tune, whistled', n: 8, ch: CH, g: RIDE, hole: [3, 7], hits: TWO, lead: [{ who: 'whistle', t: T }] },
  { say: 'the trumpet has it', n: 8, ch: CH, g: FULL, hole: [3, 7], hits: TWO, pad: { horns: ['a3', 'f3'] }, lead: [{ who: 'trumpet', t: T, oct: -1, v: 2 }, { who: 'whistle', at: 3, t: ['r:3 a5:0.5 a5:0.5'], v: -2 }, { who: 'whistle', at: 7, t: ['r:2.5 d6:0.5 a5:0.5 a5:0.5'], v: -2 }] },
  { say: 'the refrain, broad', n: 8, ch: RCH, g: FULL, pad: { horns: ['a3', 'c4'], cellos: 'f3' }, lead: [{ who: 'trumpet', t: REFRAIN, slur: true, v: 2.5 }], fill: { crack: '....X...o.xxYYXX' } },
  { say: 'one guitar, boots and hands', n: 4, ch: 'Dm C/Dm G Dm', v: { all: -4 }, g: { gl: 'm...m...m...m...', bass: '1.......5.......', stomp: 'X.....x.X.......', clap: '....o.......o...' }, hole: [3], hits: { clap: '............X.X.', tenor: '............X.X.' }, fill: { crack: '........oxYX....', swell: '.X..............' }, lead: [{ who: 'pick', t: T.slice(0, 4), oct: -2, v: 1 }] },
  { say: 'the tune a step up, everybody', n: 8, ch: CH, up: 2, g: { ...FULL, runs: '1111111111111111' }, hole: [3, 7], hits: { ...TWO, bones: '............1.5.' }, lead: [{ who: 'whistle', t: T, v: 1.5 }, { who: 'trumpet', slur: true, v: -6, t: ['f4:3 e4:1', 'e4:2 f4:2', 'g4:3 b4:1', 'a4:2 r:2', 'f4:3 a4:1', 'c5:3 a4:1', 'g4:2 c5:2', 'a4:2 r:2'] }] },
  { say: 'the refrain, everybody', n: 8, ch: RCH, up: 2, g: { ...FULL, runs: '1111333355558888' }, pad: { horns: ['a3', 'c4'], trombone: 'f3' }, lead: [{ who: 'trumpet', t: REFRAIN, slur: true, v: 3 }, { who: 'whistle', at: 3, t: ['r:1 d5:0.5 e5:0.5 f5:0.5 a5:0.5 r:1'], v: -1 }] },
  { say: 'back home, the guitar and a far whistle', n: 8, ch: CH, v: { all: -2 }, g: { gl: 'C.d.e.duC.d.e.du', gr: 'm.m.C.m.m.m.C.m.', bass: '1.......5.......', stomp: 'X.......Y.......', tamb: '....o.......o...' }, pad: { cellos: ['a3', 'd3'] }, lead: [{ who: 'pick', t: T, oct: -1, v: 2 }, { who: 'whistle', t: ['r:4', 'r:4', 'd6:3 r:1', 'a5:2 r:2', 'r:4', 'r:4', 'c6:3 b5:1', 'a5:2 r:2'], v: -5 }] },
  { say: 'up again', n: 4, ch: 'Bb C A A', g: { ...RIDE, big: 'X.........x.....' }, pad: { horns: ['f3', 'd4'] }, hole: [3], from: 8, hits: { clap: '........X...X.X.', crack: '........X.......' }, lead: [{ who: 'trumpet', t: ['d5:1.5 c5:0.5 bb4:2', 'e5:1.5 d5:0.5 c5:2', 'c#5:1 e5:1 a5:2', 'a5:1.5 r:2.5'], slur: true, v: 2 }] } ] };
