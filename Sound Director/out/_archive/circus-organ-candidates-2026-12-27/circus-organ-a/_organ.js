#!/usr/bin/env node
// The circus's barrel organ: the instrument, and the machine that plays a tune on it (Hank, SD, 2026-12-27).
//
//     node music\circus\_organ.js a b c            render the three tunes to work\music\circus-organ-<x>.wav
//     node music\circus\_organ.js a --check        only read the tune: every bar's length, every chord, the notes
//                                                  on a strong beat that are not in the bar's chord
//
// Why a script and not Sonic Pi (mine): the organ is a sound in the world. It stands at the carousel, has one side,
// and the game places it. A barrel organ is a machine: pins on a barrel open pipes, each pipe one note at one
// loudness, the wind from a bellows on the same crank. That is sums of sines, which a script does exactly. And Sonic
// Pi cannot start on this PC while it has no playback device, so a tune written there could not be heard today.
//
// The instrument:
//   - Pipes. A rank is a list of harmonics: flute (a stopped pipe: hollow, odd harmonics), open (a principal:
//     fuller), bourdon (the bass), reed (a small trumpet: many harmonics, a nasal peak near 1500 Hz). A stop is
//     ranks sounding together at their octaves (a piccolo stop is a flute with the octave and the double octave).
//   - Every pipe speaks with a breath: a short cough of air and a higher tone before the note settles (the chiff),
//     and starts a little sharp. It holds flat and stops quickly. Notes are a little apart, as pins are.
//   - A little out of tune, the way a real one is: every pipe has its own fixed error (up to 11 hundredths of a
//     semitone), so the same note is always wrong the same way, and about one pipe in eleven is worse (up to 26)
//     and slow to speak. Two flute ranks a little apart beat against each other (the "celeste").
//   - The wind. The crank turns about once a second and the pressure rises and falls with it: the whole organ's
//     pitch and loudness wobble a little together. When many pipes speak at once the pressure sags and all of them
//     go slightly flat and soft; when few speak they come up.
//   - Heard from a way off: nothing under 190 Hz, a soft top, and the tents saying it back, late and dull.
//
// A tune (circus-organ-<x>.js) gives the meter, the speed, the engine (how bass and chords are played) and its
// sections: the chords, one for every bar; the melody as "note:length" in the tune's unit with | between bars; the
// stop the melody is played on; a second line if it has one.
'use strict';
const fs = require('fs'), path = require('path');
const K = require('../../tools/sfxkit.js');
const SR = K.SR;

// ---- reading a tune -------------------------------------------------------------------------------------------------
const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function midiOf(tok) {
  const m = /^([a-g])([#b]?)(\d)$/.exec(tok); if (!m) throw new Error('not a note: ' + tok);
  return 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
function parseLine(str, perBar, where) {
  const bars = str.split('|').map((b) => b.trim()).filter(Boolean), notes = [];
  bars.forEach((b, k) => {
    let at = 0;
    for (const tok of b.split(/\s+/)) {
      const [p, d] = tok.split(':'), dur = Number(d);
      if (!(dur > 0)) throw new Error(`${where}, bar ${k + 1}: no length in "${tok}"`);
      if (p !== 'r') notes.push({ bar: k, at, dur, midi: midiOf(p) });
      at += dur;
    }
    if (Math.abs(at - perBar) > 1e-9) throw new Error(`${where}, bar ${k + 1}: ${at} units, the bar has ${perBar}`);
  });
  return { notes, bars: bars.length };
}
function chordOf(sym) {
  const m = /^([A-G])([#b]?)(m?)(7?)$/.exec(sym); if (!m) throw new Error('not a chord: ' + sym);
  const root = (PC[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12;
  const tones = [0, m[3] ? 3 : 4, 7]; if (m[4]) tones.push(10);
  return { sym, root, tones: tones.map((t) => (root + t) % 12) };
}
// the pitch of class pc nearest above or at `from`
const above = (pc, from) => from + ((pc - from) % 12 + 12) % 12;
// the note a third under m in the tune's scale (for the second voice of a duet)
function thirdUnder(m, scale) {
  const ladder = []; for (let n = 24; n < 110; n++) if (scale.includes(n % 12)) ladder.push(n);
  const i = ladder.indexOf(m); return i < 2 ? m - 3 : ladder[i - 2];
}

// ---- the pipes ------------------------------------------------------------------------------------------------------
const unit = (h) => { const p = Math.sqrt(h.reduce((s, a) => s + a * a, 0)); return h.map((a) => a / p); };
const RANKS = {
  flute:   { h: [1, 0.04, 0.26, 0.015, 0.08, 0, 0.025], attack: 32, release: 55, chiff: 0.16, scoop: 14 },
  flute2:  { h: [1, 0.05, 0.22, 0.02, 0.07, 0, 0.02], attack: 36, release: 55, chiff: 0.14, scoop: 12, off: 9 },
  open:    { h: [1, 0.55, 0.3, 0.16, 0.09, 0.05, 0.03, 0.02], attack: 26, release: 50, chiff: 0.1, scoop: 8 },
  bourdon: { h: [1, 0.25, 0.42, 0.08, 0.14, 0.03, 0.05], attack: 45, release: 70, chiff: 0.12, scoop: 10 },
  reed:    { reed: true, attack: 14, release: 40, chiff: 0.04, scoop: -16 },
};
const STOPS = {   // [rank, semitones above the note, level]
  piccolo:  [['flute', 0, 1], ['flute', 12, 0.45], ['flute', 24, 0.22]],
  full:     [['flute', 0, 1], ['open', 12, 0.5], ['flute', 24, 0.25], ['reed', 0, 0.28]],
  reed:     [['reed', 0, 1], ['open', 12, 0.2]],
  reedhigh: [['reed', 0, 1], ['flute', 12, 0.5], ['flute', 24, 0.2]],
  flute:    [['flute', 0, 1], ['flute', 12, 0.3]],
  celeste:  [['flute', 0, 0.8], ['flute2', 0, 0.8]],
  celestehigh: [['flute', 0, 0.8], ['flute2', 0, 0.8], ['flute', 12, 0.4]],
  open:     [['open', 0, 1]],
  chord:    [['flute', 0, 1]],
  bass:     [['bourdon', 0, 1], ['open', 12, 0.35]],
};
function harmonics(R, f0) {
  let h;
  if (R.reed) { h = []; for (let n = 1; n * f0 < 6500 && n <= 16; n++) h.push(Math.pow(n, -0.9) * (1 + 2.2 * Math.exp(-Math.pow((n * f0 - 1500) / 650, 2)))); }
  else h = R.h.filter((a, k) => (k + 1) * f0 < 7000);
  return unit(h);
}
// a number between 0 and 1 that is always the same for the same pipe of the same organ
function fixed(seed, rank, midi, salt) {
  let x = (seed * 7919 + midi * 104729 + salt * 1299709) | 0; for (const c of rank) x = (x * 31 + c.charCodeAt(0)) | 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  return ((x >>> 0) % 100000) / 100000;
}
function pipeFault(seed, rank, midi) {
  const sick = fixed(seed, rank, midi, 2) < 0.09;
  const cents = (fixed(seed, rank, midi, 1) * 2 - 1) * 11 + (sick ? (fixed(seed, rank, midi, 3) < 0.5 ? -1 : 1) * (16 + 10 * fixed(seed, rank, midi, 4)) : 0);
  return { cents, sick };
}
// one pipe speaking: from sample `start` for `len` samples, into the loop `buf`
function speak(buf, start, len, midi, rankName, gain, W) {
  const R = RANKS[rankName], N = buf.length, fault = pipeFault(W.seed, rankName, midi);
  const f0 = 440 * Math.pow(2, (midi - 69) / 12 + (fault.cents + (R.off || 0)) / 1200);
  if (f0 > 6500) return;
  const h = harmonics(R, f0), nh = h.length;
  const att = K.n(R.attack * (fault.sick ? 2.5 : 1)), rel = K.n(R.release), total = len + rel, chiffLen = K.n(70);
  const g = gain * (fault.sick ? 0.7 : 1), w0 = 2 * Math.PI * f0 / SR;
  let ph = 2 * Math.PI * fixed(W.seed, rankName, midi, 5 + (start % 97));
  for (let i = 0; i < total; i++) {
    const n = (start + i) % N, c = n >> 6, t = i / SR;
    ph += w0 * W.pf[c] * (1 + R.scoop * 0.0005776 * Math.exp(-t / 0.018));
    let s = 0; for (let k = 0; k < nh; k++) s += h[k] * Math.sin((k + 1) * ph);
    let e = i < att ? 0.5 - 0.5 * Math.cos(Math.PI * i / att) : 1;
    if (i >= len) e *= 0.5 + 0.5 * Math.cos(Math.PI * (i - len) / rel);
    let v = s * e;
    if (i < chiffLen) v += R.chiff * Math.exp(-t / 0.012) * (0.7 * Math.sin(2.76 * ph) + 0.5 * W.noise[(start + i) & 65535]);
    buf[n] += g * W.af[c] * v;
  }
}

// ---- playing a tune -------------------------------------------------------------------------------------------------
// the bass and the chords, by the tune's engine; at and dur in the tune's units from the bar's start
function engineNotes(engine, chord, sameAsLast, perBar) {
  const root = above(chord.root, 43), fifth = above((chord.root + 7) % 12, 43);       // from G2 up
  const lowFifth = fifth > root ? (fifth - 12 >= 41 ? fifth - 12 : fifth) : fifth;
  const voicing = chord.tones.map((pc) => above(pc, 57)).sort((a, b) => a - b).slice(0, 3);    // from A3 up, close
  const out = [];
  if (engine === 'waltz') {            // bass, chord, chord
    out.push({ part: 'bass', at: 0, dur: 1, sound: 0.82, midi: sameAsLast ? lowFifth : root });
    for (const at of [1, 2]) for (const m of voicing) out.push({ part: 'chord', at, dur: 1, sound: 0.5, midi: m });
  } else if (engine === 'march') {     // bass and chord by turns, in eighths
    out.push({ part: 'bass', at: 0, dur: 0.5, sound: 0.42, midi: root }, { part: 'bass', at: 1, dur: 0.5, sound: 0.42, midi: lowFifth });
    for (const at of [0.5, 1.5]) for (const m of voicing) out.push({ part: 'chord', at, dur: 0.5, sound: 0.3, midi: m });
  } else if (engine === 'round') {     // six eighths: the bass twice, the chord broken and running
    out.push({ part: 'bass', at: 0, dur: 3, sound: 2.5, midi: root }, { part: 'bass', at: 3, dur: 3, sound: 2.4, midi: lowFifth });
    const run = [voicing[0], voicing[1], voicing[2], voicing[1], voicing[2], voicing[1]];
    run.forEach((m, k) => out.push({ part: 'arp', at: k, dur: 1, sound: 0.86, midi: m }));
  } else throw new Error('no such engine: ' + engine);
  return out;
}
const LEVEL = { lead: 0.9, third: 0.6, counter: 0.42, chord: 0.24, bass: 0.55, arp: 0.3 };

function read(tune) {
  const all = []; let bar0 = 0; const warn = [];
  const strong = tune.strong || [0];
  for (const s of tune.sections) {
    const chords = s.chords.trim().split(/\s+/).map(chordOf);
    const mel = parseLine(s.mel, tune.perBar, `${tune.name}, ${s.name}, the melody`);
    if (mel.bars !== chords.length) throw new Error(`${tune.name}, ${s.name}: ${mel.bars} bars of melody, ${chords.length} chords`);
    for (const n of mel.notes) {
      all.push({ part: 'lead', stop: s.lead, at: (bar0 + n.bar) * tune.perBar + n.at, dur: n.dur, midi: n.midi });
      if (s.third) all.push({ part: 'third', stop: s.lead, at: (bar0 + n.bar) * tune.perBar + n.at, dur: n.dur, midi: thirdUnder(n.midi, tune.scale) });
      if (strong.includes(n.at) && !chords[n.bar].tones.includes(n.midi % 12)) warn.push(`${s.name}, bar ${n.bar + 1}: the melody's note at ${n.at} is not in ${chords[n.bar].sym}`);
    }
    if (s.counter) {
      const c = parseLine(s.counter, tune.perBar, `${tune.name}, ${s.name}, the second line`);
      if (c.bars !== chords.length) throw new Error(`${tune.name}, ${s.name}: ${c.bars} bars in the second line, ${chords.length} chords`);
      for (const n of c.notes) all.push({ part: 'counter', stop: s.counterStop || 'open', at: (bar0 + n.bar) * tune.perBar + n.at, dur: n.dur, midi: n.midi });
    }
    chords.forEach((ch, k) => {
      const same = k > 0 && chords[k - 1].sym === ch.sym && k % 2 === 1;
      for (const n of engineNotes(tune.engine, ch, same, tune.perBar)) all.push({ part: n.part, stop: n.part === 'bass' ? 'bass' : 'chord', at: (bar0 + k) * tune.perBar + n.at, dur: n.dur, sound: n.sound, midi: n.midi });
    });
    bar0 += chords.length;
  }
  return { notes: all, bars: bar0, warn };
}

function render(tune) {
  const { notes, bars } = read(tune);
  const units = bars * tune.perBar, T = units / tune.unitsPerMin * 60, N = Math.round(T * SR), perUnit = N / units;
  const crank = Math.max(1, Math.round(0.9 * T));                 // turns of the crank in the loop: about one a second
  const r = K.rng(tune.seed), noise = new Float32Array(65536); for (let i = 0; i < 65536; i++) noise[i] = r() * 2 - 1;
  // every pipe that speaks: its first sample and its length
  const pipes = [];
  for (const n of notes) {
    const sec = n.at * perUnit / SR, late = 0.007 * Math.sin(2 * Math.PI * crank * sec / T);      // the crank is not even
    const start = ((Math.round((sec + late) * SR) % N) + N) % N;
    const whole = n.dur * perUnit / SR;
    const sound = n.sound !== undefined ? n.sound * perUnit / SR : whole - Math.min(0.11, 0.05 + 0.04 * whole);   // pins leave a gap
    for (const [rank, up, level] of STOPS[n.stop]) pipes.push({ start, len: Math.max(K.n(40), Math.round(sound * SR)), midi: n.midi + up, rank, gain: LEVEL[n.part] * level });
  }
  // the wind: how much is asked of it at every moment, round the loop
  const M = Math.ceil(N / 64) + 1, ask = new Float32Array(M);
  for (const p of pipes) for (let c = p.start >> 6, e = (p.start + p.len) >> 6; c <= e; c++) ask[c % (M - 1)] += p.gain;
  let s = 0, mean = 0; const k = 1 - Math.exp(-64 / (0.05 * SR));
  for (let round = 0; round < 2; round++) for (let c = 0; c < M - 1; c++) { s += k * (ask[c] - s); if (round) ask[c] = s; }
  ask[M - 1] = ask[0]; for (let c = 0; c < M; c++) mean += ask[c] / M;
  const pf = new Float32Array(M), af = new Float32Array(M);
  for (let c = 0; c < M; c++) {
    const x = c * 64 / N, rel = ask[c] / mean - 1;
    const cents = 4 * Math.sin(2 * Math.PI * crank * x) + 1.5 * Math.sin(2 * Math.PI * (2 * crank + 1) * x + 1.3) - 3 * rel;
    pf[c] = Math.pow(2, cents / 1200);
    af[c] = Math.pow(10, (0.4 * Math.sin(2 * Math.PI * crank * x + 0.6) - 0.8 * rel) / 20);
  }
  const W = { seed: tune.seed, noise, pf, af };
  const buf = new Float32Array(N);
  for (const p of pipes) speak(buf, p.start, p.len, p.midi, p.rank, p.gain, W);
  // the bellows: a soft breath in and out with every turn of the crank, far under the pipes
  const breath = K.lp(K.hp(K.noise(T * 1000 + 10, 'pink', tune.seed + 5), 150), 900);
  for (let i = 0; i < N; i++) buf[i] += 0.012 * breath[i] * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * crank * i / N), 2) * Math.min(1, i / 4800, (N - 1 - i) / 4800);
  // from a way off: no bottom, a soft top, and the tents saying it back
  const twice = (fx) => { const two = new Float32Array(2 * N); two.set(buf); two.set(buf, N); const y = fx(two); return Float32Array.from(y.subarray(N, 2 * N)); };
  const dry = twice((x) => K.lp(K.lp(K.hp(x, 190), 4200), 6500));
  const two = new Float32Array(2 * N); two.set(dry); two.set(dry, N);
  const wetAll = K.echo(two, { returns: [[95, -15, 2600], [215, -20, 1800]], tail: { startMs: 60, fallMs: 650, db: -23, fromHz: 2400, toHz: 900, wobble: 0.2 }, seed: tune.seed + 9 });
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) out[i] = dry[i] + (wetAll[N + i] || 0);
  return { x: out, N, T, bars, units, perUnit, pipes: pipes.length, notes: notes.length, crank };
}

// ---- run ------------------------------------------------------------------------------------------------------------
if (require.main === module) {
  const args = process.argv.slice(2), check = args.includes('--check'), ids = args.filter((a) => !a.startsWith('--'));
  fs.mkdirSync('work/music', { recursive: true });
  for (const id of ids) {
    const tune = require(path.resolve(__dirname, `circus-organ-${id}.js`));
    const { notes, bars, warn } = read(tune);
    const units = bars * tune.perBar, T = units / tune.unitsPerMin * 60;
    const lead = notes.filter((n) => n.part === 'lead'), lo = Math.min(...lead.map((n) => n.midi)), hi = Math.max(...lead.map((n) => n.midi));
    console.log(`${tune.name} "${tune.title}": ${tune.key}, ${bars} bars of ${tune.perBar}, ${T.toFixed(2)} s; ${lead.length} notes in the melody (from ${lo} to ${hi}), ${notes.length} in all`);
    for (const w of warn) console.log('   look: ' + w);
    if (check) continue;
    const R = render(tune);
    let x = K.gain(R.x, -19 - K.toDb(K.rms(R.x)));
    const pk = K.toDb(K.peakOf(x).peak); if (pk > -1.5) x = K.gain(x, -1.5 - pk);
    K.save(`work/music/${tune.name}.wav`, x);
    // the loudness of every four bars: a section far under its neighbours is a hole
    const per = Math.round(R.perUnit * tune.perBar * 4); let line = '';
    for (let i = 0; i + per <= R.N; i += per) line += ' ' + K.toDb(K.rms(x.subarray(i, i + per))).toFixed(1);
    console.log(`   ${R.pipes} pipes spoken, the crank turns ${R.crank} times; peak ${K.toDb(K.peakOf(x).peak).toFixed(1)} dBFS, rms ${K.toDb(K.rms(x)).toFixed(1)}, loud ${K.loud(x).toFixed(1)}; seam step ${Math.abs(x[0] - x[R.N - 1]).toFixed(4)}`);
    console.log('   every four bars, rms:' + line);
  }
}
module.exports = { read, render, RANKS, STOPS };
