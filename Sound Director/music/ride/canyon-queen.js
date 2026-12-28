// Level 4, The Canyon Queen: "Ten Paces", written out (Hank, SD, 2026-12-28; mine). E, the Spanish way, 3+3+2 at 116, up to F sharp. A great hotel over the canyon and a colonel with a sabre.
// Robin heard the first 1:08 on 2026-12-28: "Yeah this is the kind of music I want". New after it: the hotel comes into sight (trumpet and horns, broad), the sabre (low trombones, a fiddle over them), the hook with everybody.
const T = ['b4:0.25 b4:0.25 b4:0.5 c5:0.5 b4:1 a4:0.5 g#4:1', 'a4:0.5 g#4:0.5 f4:0.5 e4:1.5 r:1', 'b4:0.25 b4:0.25 b4:0.5 c5:0.5 b4:1 a4:0.5 g#4:1', 'c5:0.5 b4:0.5 a4:0.5 b4:1.5 r:1', 'c5:0.25 c5:0.25 c5:0.5 d5:0.5 c5:1 b4:0.5 a4:1', 'b4:0.25 b4:0.25 b4:0.5 c5:0.5 b4:1 a4:0.5 g4:1', 'a4:0.5 g#4:0.5 a4:0.5 c5:1 a4:0.5 f4:1', 'g#4:0.5 f4:0.5 e4:2 r:1'];
const SIGHT = ['e5:2 g5:2', 'd5:3 b4:1', 'c5:2 e5:2', 'b4:3 r:1', 'a4:1 c5:1 f5:2', 'e5:2 c5:2', 'b4:1 c5:1 d5:1 c5:1', 'b4:3 r:1'];
const S1 = 'e3:0.5 e3:0.25 e3:0.25 f3:0.5 e3:1 d3:0.5 e3:1', S2 = 'f3:0.5 f3:0.25 f3:0.25 a3:0.5 g3:1 f3:0.5 f3:1', SABRE = [S1, S2, S1, S2, 'a3:0.5 a3:0.25 a3:0.25 e4:0.5 c4:1 b3:0.5 a3:1', 'g3:0.5 g3:0.25 g3:0.25 d4:0.5 b3:1 a3:0.5 g3:1', S2, 'e3:0.5 e3:0.25 e3:0.25 g#3:0.5 b3:1 g#3:0.5 e3:1'];
const CH = 'E F/E E F/E Am G F E';
const HANDS = { clap: 'X.....x.....x...', clap2: '..x.x...x.x...x.', clave: 'XXY...Yxx.......|................' };
const G = { gl: 'D.dumuC.muduC.du', gr: 'D.muduC.dumuC.mu' }, BASE = { ...G, ...HANDS, bass: '1.....5.....1...', stomp: 'X...............', big: 'X...........x...', crack: '......Y.........' };
const FULL = { ...BASE, sn: 'XoxoXoxoXoxoXoxo', runs: '1111111111111111' };
const R = { rattle: '............X...' }, W = { whip: '............X...' }, b1 = { ...R, bones: '............1.5.' }, b2 = { ...W, bones: '............1.5.' }, b3 = { ...W, bones: '............1.1.' };
const ALONE = { say: 'one guitar alone, over the hands', n: 4, ch: 'E F/E E F/E', v: { all: -4 }, g: { ...HANDS, bass: '1.....5.....1...', stomp: 'X.....x.........' }, hole: [1, 3], hits: [{ stomp: '............X.X.' }, { stomp: '............X.X.', whip: '............X...' }], lead: [{ who: 'pick', t: T.slice(0, 4), oct: -1, v: 1 }] };
module.exports = { bpm: 116, seed: 1893, room: [-8, 165, 1700], floor: { runs: 64, bones: 52 }, band: { trumpet: { db: 1, pan: 0 }, bass: { db: -10 }, clap: { db: -12, pan: 0.7 }, clap2: { db: -13 }, big: { db: -11 }, crack: { db: -10 }, sn: { db: -15, pan: 0.12 }, horns: { pan: 0.5, db: -8 }, runs: { db: -10 }, trombone: { db: 0, pan: 0.3 } }, sections: [
  { say: 'hands and guitars', n: 2, ch: 'E E', g: { ...G, ...HANDS, bass: '1.....5.....1...', stomp: 'X...............', rattle: 'X...............|................' } },
  { say: 'the hook, a trumpet; a whip answers', n: 8, ch: CH, g: BASE, hole: [1, 3, 7], hits: [R, W, W], lead: [{ who: 'trumpet', t: T }] },
  { say: 'again, fiddles running, trombones answer', n: 8, ch: CH, g: FULL, hole: [1, 3, 7], hits: [b1, b2, b3], lead: [{ who: 'trumpet', t: T, v: 0.5 }] },
  { say: 'broad, the horns under it', n: 4, ch: 'Am G F E', g: { ...FULL, runs: '' }, pad: { horns: ['a3', 'e3'] }, lead: [{ who: 'trumpet', slur: true, v: 2, t: ['e5:3 d5:1', 'd5:2 b4:2', 'c5:1.5 b4:0.5 a4:2', 'g#4:1.5 a4:0.5 b4:2'] }] },
  { ...ALONE, fill: { swell: 'X...............' } },
  { say: 'a step up', n: 8, ch: CH, up: 2, g: FULL, pad: { horns: 'b3' }, hole: [1, 3, 7], hits: [b1, b2, b3], lead: [{ who: 'trumpet', t: T, v: 1.5 }] },
  { say: 'the hotel in sight: trumpet and horns, wide open', n: 8, ch: 'C G Am E F C E E', g: { ...FULL, runs: '1.1.1.1.1.1.1.1.', tenor: 'X.....x.x.......|X.....x.x...x.x.', clap: '', clap2: '' }, pad: { horns: ['g3', 'e4'], cellos: 'c3' }, lead: [{ who: 'trumpet', slur: true, v: 3, t: SIGHT }] },
  { say: 'the sabre: low trombones, a fiddle over them', n: 8, ch: 'E F E F Am G F E', g: { ...BASE, low: '1111111111111111', sn: 'XoxoXoxoXoxoXoxo' }, lead: [{ who: 'trombone', t: SABRE, v: -2 }, { who: 'fiddle', slur: true, t: ['e5:3 f5:1', 'c5:2 a4:2', 'e5:3 f5:1', 'f5:2 a5:2', 'c5:1.5 b4:0.5 a4:2', 'b4:1.5 a4:0.5 g4:2', 'a4:1 c5:1 f5:2', 'e5:3 r:1'], v: 0 }] },
  { ...ALONE, fill: { swell: 'X...............' } },
  { say: 'the hook, everybody', n: 8, ch: CH, g: FULL, pad: { horns: 'b3' }, hole: [1, 3, 7], hits: [b1, b2, b3], lead: [{ who: 'trumpet', t: T, v: 1 }] },
  { say: 'round again', n: 2, ch: 'F E', g: { ...BASE, sn: 'XoxoXoxoXoxoXoxo' }, hole: [1], from: 6, hits: { whip: '......X.........', clap: '............X.X.' }, lead: [{ who: 'trumpet', t: ['a4:0.5 g#4:0.5 a4:0.5 c5:1 a4:0.5 f4:1', 'e4:1 r:3'] }] } ] };
