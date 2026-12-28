// The ranch, "Porch Light" (Hank, SD, 2026-12-28; mine). Between the levels: home, nobody shoots at him. 104. It leans on E minor and opens into G.
// The same kind as the levels' songs (Robin, 2026-12-28), but the hands are lighter: a picked guitar has the tune, hands on knees keep the time.
const T = ['e4:0.5 g4:0.5 b4:1 a4:0.5 g4:0.5 a4:1', 'b4:1.5 g4:0.5 e4:1 r:1', 'd4:0.5 g4:0.5 b4:1 a4:0.5 g4:0.5 d5:1', 'b4:2.5 r:1.5', 'e5:0.5 d5:0.5 b4:1 d5:0.5 b4:0.5 a4:1', 'b4:0.5 a4:0.5 g4:1 a4:0.5 g4:0.5 e4:1', 'c5:0.5 b4:0.5 g4:1 a4:1 f#4:1', 'e4:2.5 r:1.5'];
const WIDE = ['d5:3 b4:1', 'c5:2 e5:2', 'd5:3 g4:1', 'a4:3 r:1', 'e5:3 d5:1', 'b4:2 g4:2', 'a4:1.5 b4:0.5 c5:1 a4:1', 'b4:3 r:1'];
const CH = 'Em Em G G G/D Em C/D Em', WCH = 'G C G D C G Am/D Em';
const KNEES = { gl: '1.5.8.5.1.5.8.5.', gr: '..3...5...3...8.', bass: '1.......5.......', hand: 'X..x..x.X..x..x.' };
const PORCH = { gl: 'C.d.D.duC.d.D.du', gr: '1.5.8.5.1.5.8.5.', bass: '1...5...1...5...', hand: 'X..x..x.X..x..x.', stomp: 'X.......Y.......', tamb: '....o.......o...' };
const RIDE = { gl: 'C.duD.eUC.duD.eU', gr: 'C.muD.eUC.muD.eU', bass: '1...5...1...5...', hand: 'X..x..x.X..x..x.', stomp: 'X.......Y.......', tamb: '..x...x...x...x.', sn: 'o.-.x.-.o.-.x.-.', clap: '....x.......x...' };
const KNOCK = { gl: '............m...', hand: '............X.X.', clap: '............x.x.' };
module.exports = { bpm: 104, seed: 1902, room: [-9.5, 150, 1100], band: { gl: { db: -4 }, gr: { db: -4.5 }, pick: { db: 0.5 }, hand: { db: -12, pan: 0.3 }, clap: { db: -14 }, fiddle: { db: -0.5 } }, sections: [
  { say: 'two guitars, hands on knees', n: 2, ch: 'Em Em', g: KNEES },
  { say: 'the tune, picked', n: 8, ch: CH, g: KNEES, hole: [3, 7], hits: KNOCK, lead: [{ who: 'pick', t: T }] },
  { say: 'again, a whistle answers', n: 8, ch: CH, g: PORCH, lead: [{ who: 'pick', t: T, v: 0.5 }, { who: 'whistle', at: 1, t: ['r:3 b4:0.5 d5:0.5', 'e5:2 r:2', 'r:2.5 d5:0.5 e5:0.5 d5:0.5'], v: -2 }, { who: 'whistle', at: 7, t: ['r:2.5 g5:0.5 e5:0.5 d5:0.5'], v: -2 }] },
  { say: 'the whistle, broad, over the land', n: 8, ch: WCH, g: RIDE, pad: { cellos: ['b3', 'd3'] }, lead: [{ who: 'whistle', t: WIDE, v: 2 }] },
  { say: 'hands and boots', n: 4, ch: 'Em Em G G', v: { all: -3 }, g: { bass: '1.......5.......', hand: 'X..x..x.X..x..x.', stomp: 'X.......Y.......', clap: '....x.......x...' }, hole: [3], hits: KNOCK, lead: [{ who: 'pick', t: T.slice(0, 4), v: -1 }] },
  { say: 'a fiddle has the tune, a step up', n: 8, ch: CH, up: 2, g: RIDE, hole: [3, 7], hits: { clap: '............X.X.', stomp: '............X.X.' }, lead: [{ who: 'fiddle', t: T, oct: 1, v: 0.5 }, { who: 'pick', at: 0, t: T, v: -5 }] },
  { say: 'the broad tune, a step up', n: 8, ch: WCH, up: 2, g: { ...RIDE, low: '1.111.111.111.11' }, pad: { cellos: ['b3', 'd3'] }, lead: [{ who: 'whistle', t: WIDE, v: 1.5 }, { who: 'fiddle', slur: true, v: -6, t: ['b4:4', 'g4:4', 'b4:2 a4:2', 'f#4:3 r:1', 'g4:4', 'd4:2 g4:2', 'e4:2 f#4:2', 'g4:3 r:1'] }] },
  { say: 'evening: the guitar alone with it', n: 8, ch: CH, g: KNEES, hole: [7], hits: { hand: '............x.x.' }, pad: { cellos: 'b2' }, v: { cellos: -3 }, lead: [{ who: 'pick', t: T, v: -0.5 }] },
  { say: 'and round again', n: 2, ch: 'C D', g: PORCH, lead: [{ who: 'pick', t: ['c4:0.5 e4:0.5 g4:1 e4:0.5 g4:0.5 c5:1', 'd4:0.5 f#4:0.5 a4:1 d5:1 r:1'] }] } ] };
