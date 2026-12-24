#!/usr/bin/env node
// The listening sheet of the gun recordings in this folder (Hank, SD, 2026-12-24), for Robin's ear: each recording
// PLAIN, one after the other, with the game's own built shot before each family to judge against. Nothing is
// layered or filtered. A shot is brought to the loudness of the game's six-shooter (so the louder one does not win
// by being louder), but its peak never over -1 dBFS; a hammer or a brass case is brought 9 dB under that.
//   node sfx/ref/guns/_sheet.js            writes work/gun-sheet.wav and prints the times
'use strict';
const K = require('../../../tools/sfxkit.js');
const REF = 'sfx/ref/guns/', SHOT = -10.7, SMALL = -19.7, GAP = 700, BREAK = 1400;
const db = (g) => 20 * Math.log10(g);
const plain = (file, target) => {                                          // a recording as it is, levelled
  const x = K.fade(K.trim(K.load(REF + file), -50, 60, 120), 2, 60), g = Math.min(target - K.loud(x), -1 - db(K.peakOf(x).peak));
  return { x, g };
};
const game = (file, gain) => ({ x: K.load(file), g: db(gain) });            // the game's own file at the game's gain
const SHEET = [
  ['the game today', [['the game\'s six-shooter today (built, not recorded)', game('out/wave-1-guns/revolver_shot_1.wav', 1.0)]]],
  ['black powder', [
    ['a musket, three shots (US National Park Service)', plain('nri-MusketFireMIMA.mp3', SHOT)],
    ['a cannon (US National Park Service)', plain('nri-cannon.mp3', SHOT)],
    ['a battle of muskets (US National Park Service)', plain('nri-battlesounds.mp3', SHOT)]]],
  ['the game today', [['the game\'s coach gun today (built, not recorded)', game('out/wave-2-guns/shotgun_shot_1.wav', 0.989)]]],
  ['modern guns outdoors', [
    ['a Winchester shotgun (BigSoundBank 0397)', plain('bsb_0397.wav', SHOT)],
    ['a shotgun over open land (2853)', plain('bsb_2853.wav', SHOT)],
    ['the same, another shot (2854)', plain('bsb_2854.wav', SHOT)],
    ['five skeet shots, further off (0532)', plain('bsb_0532.wav', SHOT)],
    ['a .357 revolver (0438)', plain('bsb_0438.mp3', SHOT)]]],
  ['a real hammer', [
    ['a hammer cocked (1992)', plain('bsb_1992.wav', SMALL)], ['cocked again (1993)', plain('bsb_1993.wav', SMALL)],
    ['a hammer let down (1994)', plain('bsb_1994.wav', SMALL)], ['let down again (1995)', plain('bsb_1995.wav', SMALL)]]],
  ['real brass', ['1355', '1356', '1357', '1358', '1359', '1360'].map((id) => ['a brass case falling on concrete (' + id + ')', plain('bsb_' + id + '.wav', SMALL)])],
];
const layers = []; let t = 400;
const mmss = (ms) => { const s = ms / 1000; return Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0'); };
for (const [group, items] of SHEET) {
  for (const [name, { x, g }] of items) {
    layers.push([x, t, g]);
    console.log(mmss(t).padEnd(8) + name.padEnd(56) + (x.length / K.SR).toFixed(1).padStart(5) + ' s  ' + (g >= 0 ? '+' : '') + g.toFixed(1) + ' dB  loud ' + (K.loud(x) + g).toFixed(1) + '  peak ' + (db(K.peakOf(x).peak) + g).toFixed(1));
    t += x.length * 1000 / K.SR + GAP;
  }
  t += BREAK - GAP;
}
const out = K.mix(layers);
K.save('work/gun-sheet.wav', out);
console.log('work/gun-sheet.wav: ' + (out.length / K.SR).toFixed(1) + ' s, peak ' + db(K.peakOf(out).peak).toFixed(1) + ' dBFS, ' + layers.length + ' recordings');
