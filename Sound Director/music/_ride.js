#!/usr/bin/env node
// A whole song written as rows of strokes (Hank, SD, 2026-12-28), played by music\_band.js and music\_hands.js. Every song in music\ride\ is one.
//     node music\_ride.js bitter-wells ranch ...      writes work\music\ride-<name>.wav, a loop of whole bars; about 20 s each, silent
//     SOLO="whistle" (or "-whistle") RAW=1            one player alone (or all the others), not levelled, for measuring
//
// A song: { bpm, per: 4 (beats a bar), sub: 4 (steps a beat), seed, room, band: { player: {db, pan, send} }, sections: [...] }
// A section: { n: bars, ch: 'Am C G/Am ...', up: half-steps, g: { player: row }, v: { player: dB, all: dB }, hole: [bars], hits: { player: row }, from: step,
//              fill: { player: row } for its last bar, lead: [{ who, t: ['a4:1 ...'], at, oct, v, slur }], pad: { horn: 'a3' } }
// A row has one sign a step ('|' is only for the eye); two bars' worth takes turns.
//   guitars   D struck hard, C plain, d soft, U u the same upwards, M m damped; 1 3 5 8 one string of the chord        . lets it ring, _ stops it
//   bass, low, runs (fiddle_short, clarinet_short, xylo)   1 3 5 8 of the chord, 6 the fifth an octave down
//   pizz, plow, timp, bell, pedal, pipes   the same signs, from `floor` up
//   drums and hands   X hard, Y, x, o, - ever softer
// In a `hole` bar everybody stops at step `from` (the last beat, if not said) and `hits` sound there instead.
'use strict';
const path = require('path'), B = require('./_band.js'), H = require('./_hands.js'), K = B.K;
const LOUD = { X: 0, Y: -1.5, x: -3, o: -6, '-': -9 }, STRUM = { D: [2.5, 0], C: [0, 0], d: [-5, 0], e: [-2.5, 0], U: [-0.5, 1], u: [-3, 1], M: [-2, 0, 1], m: [-5, 0, 1] };
// where everybody stands, and how loud against the lead; a song changes what it needs
const STAND = { whistle: [0, -0.06, -3], pick: [-1, -0.15, -5], gl: [-3.5, -1, -8], gr: [-4, 1, -8], trumpet: [0, 0.12, -3], fiddle: [1, -0.1, -4], clarinet: [0, -0.1, -4], horn: [-1, 0.2, -3], trombone: [-4, 0.45, -4], cello: [-4, 0.35, -5], xylo: [-3, 0.3, -5], piano: [-4, 0.2, -8],
  bass: [-9.5, 0, -16], low: [-12, -0.6, -8], runs: [-10, -0.7, -6], runs2: [-11, 0.7, -6], stomp: [-10, 0, -9], clap: [-11, 0.35, -5], clap2: [-13, -0.7, -7], sn: [-14, 0.3, -9], crack: [-9, 0.1, -7], tamb: [-15, -0.8, -9], big: [-10, 0, -7], boom: [-11, 0, -7], tenor: [-12, -0.4, -7], iron: [-9, 0.42, -4], hand: [-13, -0.4, -9], brush: [-16, 0.4, -9], clave: [-14, -0.55, -8], whip: [-9, 0.2, -2], rattle: [-14, -0.3, -5], swell: [-15, 0, -8], men: [-4, 0.4, -2], men2: [-5, -0.7, -2], knock: [-12, 0.5, -7], barrel: [-10, -0.5, -6], click: [-14, 0.6, -8], horns: [-9, 0.5, -4], cellos: [-10, -0.5, -5], organ: [-14, 0, -6], bones: [-6, 0.6, -4],
  // since the graves and the dam (2026-12-28): a church organ (its tune, its chords, its pedals), a bassoon, strings plucked and shivering low, kettle drums, a church bell
  pipes: [-1, 0.05, -2], manual: [-10, 0, -3], pedal: [-9, 0, -8], bassoon: [0, -0.1, -4], pizz: [-6, -0.45, -5], plow: [-8, 0.4, -7], shiver: [-13, 0.5, -5], deep: [-12, -0.3, -7], timp: [-7, 0.25, -5], bell: [-9, -0.35, 0] };
const PLAYS = { riffl: 'guitar', riffr: 'guitar', gl: 'guitar', gr: 'guitar', pick: 'guitar', whistle: 'whistle', men: 'men', men2: 'men', bass: 'bass_pluck', low: 'cello_short', runs: 'fiddle_short', runs2: 'fiddle_short', sn: 'snare_soft', crack: 'snare', big: 'drum', boom: 'drum_big', iron: 'anvil', hand: 'hand_soft', brush: 'snare_brush', whip: 'slap', swell: 'cymbal_swell', clap2: 'clap', horns: 'horn', cellos: 'cello', bones: 'trombone_short', pipes: 'organ_full', manual: 'organ_full', pedal: 'organ_pedal', plow: 'pizz_low', deep: 'shiver_low' };
const SHORT = { trumpet: 'trumpet_short', fiddle: 'fiddle_short', clarinet: 'clarinet_short', trombone: 'trombone_short', cello: 'cello_short', bassoon: 'bassoon_short' }, LONG = { horn: 'horn_loud' };
const NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'], say = (m) => NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
const root = (c) => { const m = /^([A-G])([#b]?)/.exec(c); return ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12; }, third = (c) => (/m$/.test(c) ? 3 : 4);
const deepest = (c) => 28 + ((root(c) - 4) + 12) % 12, fifth = (c) => { const r = deepest(c); return r + 7 <= 40 ? r + 7 : r - 5; };
function degree(c, d, floor) { const r = floor + ((root(c) - floor) % 12 + 12) % 12; return { 1: r, 3: r + third(c), 5: r + 7, 8: r + 12, 6: r - 5 }[d]; }

function ride(name, song) {
  const per = song.per || 4, sub = song.sub || 4, steps = per * sub, beat = 60000 / song.bpm, S = B.song({ beat, seed: song.seed }), open = {}, OUT = process.env.OUT || 'work/music/ride-';
  const who = (k, inst) => { const id = k + '/' + inst; if (open[id]) return open[id]; const s = STAND[k] || STAND[k.replace(/2$/, '')] || [0, 0, -5], b = { db: s[0], pan: s[1], send: s[2], ...((song.band || {})[k] || {}) }; if (k === 'iron') b.tone = [['lp', 7500]]; return (open[id] = S.part(inst, { ...b, name: k, made: ['guitar', 'whistle', 'men'].includes(inst) })); };
  const cells = (row, bar) => { const r = row.replace(/[| ]/g, ''); if (r.length % steps) throw new Error(`${name}: a row of ${r.length} steps, not ${steps}: ${row}`); const n = r.length / steps, k = bar % n; return r.slice(k * steps, (k + 1) * steps); };
  let bar0 = 0; const marks = [];
  for (const s of song.sections) {
    const chords = s.ch.trim().split(/\s+/), up = s.up || 0, v = (k) => ((s.v || {})[k] || 0) + ((s.v || {}).all || 0), from = s.from === undefined ? steps - steps / (per === 12 ? 4 : per) : s.from; marks.push([bar0, s.say || '']);
    if (chords.length !== s.n) throw new Error(`${name}, bar ${bar0 + 1}: ${chords.length} chords for ${s.n} bars`);
    const chord = (b, st) => { const p = chords[b].split('/'); return p[Math.min(p.length - 1, Math.floor(st / steps * p.length))]; };
    const rows = (g, b, a, z, line = b) => { for (const [k, row] of Object.entries(g || {})) { if (!row) continue; const c = cells(row, line), inst = PLAYS[k] || k, p = who(k, inst);
      for (let i = a; i < z; i++) { const q = c[i]; if (q === '.' || q === '_') continue; let j = i + 1; while (j < z && c[j] === '.') j++; const at = (bar0 + b) * per + i / sub, len = (j - i) / sub, C = chord(b, i);
        if (inst === 'guitar') { if (STRUM[q]) { const [db, u, m] = STRUM[q]; H.strum(p, at, C, len, { v: v(k) + db, up: !!u, mute: !!m, shift: up, hard: q === 'D' || q === 'U' ? 0.6 : 0.5 }); } else H.pick(p, at, say(degree(C, q, 45)), Math.max(len, 0.5), { v: v(k) - (i % sub ? 3 : 0), hard: 0.55, shift: up }); }
        else if (inst === 'men') H.huh(p, at + (k === 'men2' ? 0.02 : 0), { v: v(k) + LOUD[q] });
        else if (/[13568]/.test(q)) { const m = k === 'bass' ? { 1: deepest(C), 5: fifth(C), 8: deepest(C) + 12, 3: deepest(C) + third(C), 6: fifth(C) }[q] : k === 'low' ? { 1: deepest(C) + 12, 5: fifth(C) + 12, 8: deepest(C) + 24, 3: deepest(C) + 12 + third(C), 6: fifth(C) }[q] : degree(C, q, (song.floor || {})[k] || 57);
          p.note(say(m), at, Math.min(len, k === 'bass' ? 1.4 : len) * (k === 'bass' ? 0.82 : 0.88), { shift: up, v: v(k) + (per === 12 ? (i % 3 ? -3.5 : 0) : i % sub === 0 ? 0 : i % (sub / 2) === 0 ? -3 : -4.5) }); }
        else { if (LOUD[q] === undefined) throw new Error(`${name}: ${k} cannot play ${q}`); p.hit(at, { v: v(k) + LOUD[q] }); } } } };
    for (let b = 0; b < s.n; b++) { const hole = (s.hole || []).includes(b), g = b === s.n - 1 && s.fill ? { ...s.g, ...s.fill } : s.g; rows(g, b, 0, hole ? from : steps); if (hole) rows(Array.isArray(s.hits) ? s.hits[s.hole.indexOf(b) % s.hits.length] : s.hits, b, from, steps, 0); }
    // held chords: each player goes to the nearest note of the next chord
    for (const [k, start] of Object.entries(s.pad || {})) { const names = Array.isArray(start) ? start : [start], p = who(k, PLAYS[k] || k); let now = names.map(B.midi); const runs = []; for (let b = 0; b < s.n; b++) for (const [h, c] of chords[b].split('/').entries()) { const l = per / chords[b].split('/').length, at = (bar0 + b) * per + h * l, e = runs[runs.length - 1]; if (e && e[0] === c) e[2] += l; else runs.push([c, at, l]); }
      for (const [c, at, l] of runs) { const pcs = [root(c), root(c) + third(c), root(c) + 7].map((x) => x % 12), taken = []; now = now.map((m) => { let best = null; for (let d = 0; d < 7 && best === null; d++) for (const x of [m - d, m + d]) if (pcs.includes(((x % 12) + 12) % 12) && !taken.includes(x) && Math.abs(x - m) <= 6 && best === null) best = x; taken.push(best); return best === null ? m : best; }); now.forEach((m, i) => { const lens = l * beat > 5200 ? [l / 2, l / 2] : [l]; let u = 0; for (const x of lens) { p.note(say(m), at + u, x * 0.97, { shift: up, v: v(k) - i, swell: 2 }); u += x; } }); } }
    // the tunes: a player who has quick notes and long ones takes the quick from the one and the long from the other
    for (const l of s.lead || []) { const at = bar0 + (l.at || 0), q = { shift: up + (l.up || 0), v: (l.v || 0) + v(l.who), oct: l.oct || 0 }; if (at + l.t.length > bar0 + s.n) throw new Error(`${name}, bar ${at + 1}: the ${l.who} runs over its section`);
      if (l.who === 'whistle') { H.whistle(who('whistle', 'whistle'), S, at, per, l.t, q); continue; }
      const long = LONG[l.who] || PLAYS[l.who] || l.who; if (l.slur) { who(l.who, long).tune(at, per, l.t, { ...q, slur: true, swell: 2 }); continue; }
      l.t.forEach((bar, i) => { let u = 0; for (const tok of bar.trim().split(/\s+/)) { const [n, d] = tok.split(':'), len = Number(d), T = (at + i) * per + u, e = { shift: q.shift, v: q.v + (u === 0 ? 0.5 : len * beat < 200 ? -1.5 : 0) }; u += len; if (n === 'r') continue; const note = B.up(n, q.oct);
        if (long === 'guitar') { H.pick(who(l.who, 'guitar'), T, note, len, { ...e, hard: l.hard || 0.7 }); continue; }
        const quick = SHORT[l.who] && len * beat < 480; who(l.who, quick ? SHORT[l.who] : long).note(note, T, len * (quick ? 0.86 : 0.93), { ...e, swell: len * beat > 900 ? 2 : 0 }); }
        if (Math.abs(u - per) > 1e-6) throw new Error(`${name}, bar ${at + i + 1}: the ${l.who} has ${u} beats: ${bar}`); }); }
    bar0 += s.n; }
  const sec = beat * per / 1000, t = (b) => { const x = Math.round(b * sec); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
  console.log(`${name}: ${bar0} bars, ${per === 12 ? song.bpm / 3 : song.bpm} a minute, ${t(bar0)}\n  ${marks.map(([b, w]) => t(b) + ' ' + w).join(' · ')}`);
  const [db, ms, fall] = song.room || [-8, 200, 1500]; S.render({ beats: bar0 * per, per, tail: 3000, loop: true, lufs: -18, file: OUT + name, room: { db, returns: [[ms, -13, 3400], [ms * 2.1, -18, 2400]], tail: { startMs: 25, fallMs: fall || 1500, db: -11, fromHz: 4500, toHz: 900, riseMs: 20 } } });
}
module.exports = { ride };
if (require.main === module) for (const n of process.argv.slice(2)) ride(n, require('./ride/' + n + '.js'));
