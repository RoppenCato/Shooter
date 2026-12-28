// The band: real players' single notes put together into a piece, offline (Hank, SD, 2026-12-27). Sonic Pi cannot start on this PC
// when no sound device is awake; this needs none. The notes: music\samples\band\ (VSCO 2 Community Edition, CC0; music\samples\_vsco.js).
//
//   const B = require('../_band.js'), S = B.song({ beat: 600, seed: 7 });      beat in ms
//   const fiddle = S.part('fiddle', { db: 0, pan: -0.1, send: 0 });            db against the lead, as the ear weighs it; send: dB into the room
//   fiddle.tune(bar0, 4, ['d4:2 a4:2', ...], { v: 0, slur: true });            bars of 4 beats from bar0; note:beats, r = rest
//   fiddle.note('d4', atBeat, beats, { v })      drum.hit(atBeat, { v })
//   part.put(sound, atBeat, dB, msLate)      a sound made elsewhere (music\_hands.js), in a part opened with { made: true }
//   { shift: 2 } on a note or a tune: that many half-steps up      S.render({ room, lufs, file })
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process'), K = require('../tools/sfxkit.js'), FF = require('../tools/paths.json').ffmpeg;
const DIR = 'music/samples/band/', BAND = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'samples/band/band.json'), 'utf8'));
// hands and boots, from music\samples\ (the ones The whistler has); `made` parts (music\_hands.js: guitar, whistle, the gang) are put in with part.put
BAND.bell = [{ file: '../../../sfx/ref/graves/bell_0830.flac', hz: 360 }];     // a real church bell, one stroke, tuned to the song (sfx\ref\README.md)
BAND.clap = [1, 2, 3].map((n) => ({ file: `../clap${n}.wav` })); BAND.stomp = [1, 2].map((n) => ({ file: `../stomp${n}.wav` }));
const midi = (t) => { const m = /^([a-g])(#|b)?(\d)$/.exec(t); if (!m) throw new Error('not a note: ' + t); return 12 * (Number(m[3]) + 1) + { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const hz = (t) => 440 * Math.pow(2, (midi(t) - 69) / 12);
const up = (t, oct) => t.replace(/\d$/, (d) => Number(d) + oct);
// how each one starts and lets go: ms in, ms out, ms in when slurred
const HAND = { fiddle: [12, 150, 55], horn: [15, 190, 60], horn_loud: [12, 190, 60], cello: [18, 220, 70], cello_short: [1, 90, 1], clarinet_short: [0.5, 80, 0.5], trombone: [8, 140, 45], xylo: [0.5, 200, 0.5], shiver: [250, 500, 250], bass: [15, 200, 60], clarinet: [12, 130, 45], piano: [0.5, 260, 0.5], organ: [60, 320, 90], trumpet: [8, 140, 40], trumpet_short: [0.5, 90, 0.5], fiddle_short: [0.5, 80, 0.5], bass_pluck: [0.5, 90, 0.5], trombone_short: [0.5, 100, 0.5],
  organ_full: [22, 170, 60], organ_pedal: [30, 220, 80], shiver_low: [250, 500, 250], bassoon: [12, 130, 45], bassoon_short: [0.5, 80, 0.5], pizz: [0.5, 160, 0.5], pizz_low: [0.5, 200, 0.5], timp: [0.5, 500, 0.5], bell: [0.5, 900, 0.5] };
const STRUCK = /_short$|_pluck$|^piano$|^xylo$|^pizz|^timp$|^bell$/;
// the ear's measure of a part while it plays: 400 ms blocks, high-passed and lifted on top, the quiet ones left out
function heard(x) { const y = K.hishelf(K.hp(x, 90), 1500, 4), w = K.n(400), e = []; for (let i = 0; i + w <= y.length; i += w >> 1) { const r = K.rms(y.subarray(i, i + w)); if (r > 1e-6) e.push(r * r); }
  if (!e.length) return -99; const m = e.reduce((a, b) => a + b, 0) / e.length, k = e.filter((a) => a > m * 0.1); return 10 * Math.log10(k.reduce((a, b) => a + b, 0) / k.length); }
// the highest strokes held under `top`, both sides by the same hand: 3 ms ahead, back in 120 ms
function held(L, R, top) { const n = L.length, a = K.n(3), g = new Float32Array(n), down = Math.exp(-1 / (0.12 * K.SR)); let k = 1, m = 1, most = 1;
  for (let i = 0; i < n; i++) { k = Math.min(1, top / (Math.max(Math.abs(L[i]), Math.abs(R[i])) + 1e-9), 1 - (1 - k) * down); g[i] = k; } for (let i = n - 1; i >= 0; i--) { m = Math.min(g[i], m + 1 / a); g[i] = m; most = Math.min(most, m); }
  return [L.map((v, i) => v * g[i]), R.map((v, i) => v * g[i]), K.toDb(most)]; }

function song(o) {
  const r = K.rng(o.seed || 1), parts = [], beat = o.beat;
  function part(inst, p) {
    const set = BAND[inst] || (p.made ? [] : null); if (!set) throw new Error('nobody plays the ' + inst); const L = [], me = { inst, p, L }; let last = -1; parts.push(me);
    me.beat = beat; const src = (e) => K.load(DIR + e.file), jit = p.jit === undefined ? 9 : p.jit;
    me.note = (name, at, beats, q) => { q = q || {}; const f = hz(name) * Math.pow(2, (q.shift || 0) / 12), d = (e) => Math.abs(Math.log2(f / e.hz)), least = Math.min(...set.map(d)); let c = set.filter((e) => d(e) < least + 0.012); if (c.length > 1) c = c.filter((e) => e !== last); const e = c[Math.floor(r() * c.length)]; last = e;
      const [a, z, s] = HAND[inst], k = f / e.hz * Math.pow(2, (q.cents || 0) / 1200), len = beats * beat * (q.gate || 1) + (q.slur ? 30 : 0), from = q.slur ? 190 : 0;
      let x = K.cut(K.rate(K.cut(src(e), from, (len + z) * k + 40), k), 0, len + z); if (x.length < K.n(len) * 0.98 && !STRUCK.test(inst)) console.log('  short: ' + inst + ' ' + name + ' ' + Math.round(len)); x = K.fade(x, q.slur ? s : a, Math.min(z, x.length / 48 * 0.6));
      if (q.swell) { const n = x.length; x = x.map((v, i) => v * K.lin(q.swell * (Math.sin(Math.PI * Math.min(1, i / n)) - 0.6))); }
      L.push([x, 400 + at * beat + jit * (r() - 0.5) - (q.slur ? 30 : 0), (q.v || 0) + 1.2 * (r() - 0.5)]); };
    me.hit = (at, q) => { q = q || {}; let c = set.filter((e) => e !== last); if (!c.length) c = set; const e = q.take !== undefined ? set[q.take] : c[Math.floor(r() * c.length)]; last = e; let x = src(e); if (q.rate || p.rate) x = K.rate(x, (q.rate || p.rate) * (1 + 0.02 * (r() - 0.5))); if (q.len) x = K.fade(K.cut(x, 0, q.len), 0, q.len * 0.6);
      L.push([x, 400 + at * beat + jit * (r() - 0.5) - 3, (q.v || 0) + 1.6 * (r() - 0.5)]); };
    me.put = (x, at, v, late) => { if (x && x.length) L.push([x, 400 + at * beat + (late || 0), v || 0]); };
    // bars of `per` beats; a note is slurred to the one before it unless it says the same note or starts a phrase (every second bar)
    me.tune = (bar0, per, bars, q) => { q = q || {}; let before = null; bars.forEach((b, i) => { let u = 0; for (const tok of b.trim().split(/\s+/)) { const [n, d] = tok.split(':'), len = Number(d) * (q.stretch || 1); if (n !== 'r') { const name = q.oct ? up(n, q.oct) : n; me.note(name, (bar0 + i * (q.stretch || 1)) * per + u, len, { ...q, slur: q.slur && before && before !== name && !(i % 4 === 0 && u === 0), v: (q.v || 0) + (q.arc ? q.arc[i % q.arc.length] : 0) + (u === 0 ? 0.6 : 0), swell: len >= 2 ? q.swell : 0 }); before = name; } else before = null; u += len; }
      if (Math.abs(u - per * (q.stretch || 1)) > 1e-6) throw new Error('bar ' + (i + 1) + ' of ' + inst + ' has ' + u + ' beats: ' + b); }); };
    return me;
  }
  function render(q) {     // for measuring, in the environment: SOLO=fiddle,bass only those; SOLO=-fiddle all but; DRY=1 no room; RAW=1 not levelled
    if (process.env.SOLO) q = { ...q, file: q.file + (process.env.SOLO.startsWith('-') ? '-rest' : '-solo') };
    const ms = 400 + q.beats * beat + (q.tail || 2600), n = K.n(ms), L = new Float32Array(n), R = new Float32Array(n), sendL = new Float32Array(n), sendR = new Float32Array(n), named = {};
    for (const me of parts) (named[me.p.name || me.inst] = named[me.p.name || me.inst] || []).push(me);
    for (const [name, list] of Object.entries(named)) { const p = list[0].p, all = list.flatMap((m) => m.L); if (!all.length || (process.env.SOLO && process.env.SOLO.replace('-', '').split(',').includes(name) === process.env.SOLO.startsWith('-'))) continue; let x = K.mix(all, ms); for (const f of p.tone || []) x = K[f[0]](x, ...f.slice(1));
      const was = heard(x), g = -23 + p.db - was; x = K.gain(x, g); const a = (p.pan + 1) * Math.PI / 4, l = Math.cos(a) * Math.SQRT2 * 0.92, rr = Math.sin(a) * Math.SQRT2 * 0.92, s = K.lin(p.send === undefined ? -6 : p.send);
      for (let i = 0; i < n; i++) { const v = x[i] || 0; L[i] += v * l; R[i] += v * rr; sendL[i] += v * s * (0.6 * l + 0.4); sendR[i] += v * s * (0.6 * rr + 0.4); } const top = K.toDb(K.peakOf(x).peak); console.log('  ' + name.padEnd(12) + String(all.length).padStart(4) + ' notes  ' + p.db + ' dB' + (top > -10 ? ', strokes up to ' + top.toFixed(0) : '')); }
    const wet = (x, seed) => K.lp(K.hp(K.echo(x, { seed, returns: q.room.returns.map(([t, d, f], i) => [t * (seed % 2 ? 1 : 1.07) + i, d, f]), tail: q.room.tail }), 160), 5200), wL = wet(sendL, 21), wR = wet(sendR, 32);
    const under = K.lin(q.room.db - K.toDb(Math.hypot(K.rms(wL), K.rms(wR))) + K.toDb(Math.hypot(K.rms(L), K.rms(R)))) * (process.env.DRY ? 0 : 1);     // the room lies room.db under the band, measured
    let oL = L.map((v, i) => v + wL[i] * under), oR = R.map((v, i) => v + wR[i] * under); oL = K.hp(oL, 32); oR = K.hp(oR, 32);
    // a loop: what sounds before the first beat and after the last goes round to the other end, so the seam is a bar line like any other
    if (q.loop) { const a = K.n(400), len = Math.round(q.beats * beat * K.SR / 1000), round = (x) => { const y = new Float32Array(len); for (let i = 0; i < x.length; i++) y[(((i - a) % len) + len) % len] += x[i]; return y; }; oL = round(oL); oR = round(oR); }
    if (q.fade) { oL = K.fade(oL, 1, q.fade); oR = K.fade(oR, 1, q.fade); }
    const put = () => { K.save(q.file + '_L.wav', oL); K.save(q.file + '_R.wav', oR); const s = spawnSync(FF, ['-v', 'error', '-y', '-i', q.file + '_L.wav', '-i', q.file + '_R.wav', '-filter_complex', '[0:a][1:a]join=inputs=2:channel_layout=stereo', '-c:a', 'pcm_s16le', q.file + '.wav']); if (s.status) throw new Error(String(s.stderr)); };
    const read = () => { const t = spawnSync(FF, ['-hide_banner', '-nostats', '-i', q.file + '.wav', '-af', 'ebur128', '-f', 'null', '-']).stderr.toString(); return Number([...t.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1]); };
    const pk = Math.max(K.peakOf(oL).peak, K.peakOf(oR).peak); if (pk > 0.9 && !process.env.RAW) { oL = K.gain(oL, -1 - K.toDb(pk)); oR = K.gain(oR, -1 - K.toDb(pk)); } let most = 0;
    for (let k = 0; k < 3 && !process.env.RAW; k++) { put(); const now = read(); if (k && Math.abs(q.lufs - now) < 0.15) break; oL = K.gain(oL, q.lufs - now); oR = K.gain(oR, q.lufs - now); const two = (x) => { const y = new Float32Array(x.length * 2); y.set(x); y.set(x, x.length); return y; }, h = q.loop ? held(two(oL), two(oR), K.lin(-1.5)).map((x) => x.length ? x.slice(x.length >> 1) : x) : held(oL, oR, K.lin(-1.5)); oL = h[0]; oR = h[1]; most = Math.min(most, h[2]); } put();
    fs.rmSync(q.file + '_L.wav'); fs.rmSync(q.file + '_R.wav'); const m = oL.map((v, i) => (v + oR[i]) / 2); let bars = ''; const w = K.n(q.per * beat); for (let i = q.loop ? 0 : K.n(400); i + w <= m.length + 480; i += w) bars += ' ' + K.toDb(K.rms(m.subarray(i, i + w))).toFixed(0);
    console.log(`${q.file}.wav  ${(oL.length / 48000).toFixed(1)} s, ${read()} LUFS, peak ${K.toDb(Math.max(K.peakOf(oL).peak, K.peakOf(oR).peak)).toFixed(1)}, held ${most.toFixed(1)} dB at most\n  each bar:${bars}`);
  }
  return { part, render, r, beat };
}
module.exports = { song, hz, midi, up, K };
