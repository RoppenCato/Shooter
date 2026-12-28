#!/usr/bin/env node
// The band's notes, made small (Hank, SD, 2026-12-27).   node music\samples\_vsco.js
//
// Single notes of real players from "VSCO 2 Community Edition" (Versilian Studios; recorded by Sam Gossner and Simon Dalzell, CC0 1.0,
// https://github.com/sgossner/VSCO-2-CE). Each is cut at its own start, brought to one level, stored mono (OGG) in music\samples\band\,
// and band.json holds its true pitch, measured (their octave numbers differ between instruments). The whole files stay in
// work\vsco\raw\ on this PC; the list is in sfx\ref\DOWNLOADS-2026-12-27.md. music\_band.js plays them.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process'), K = require('../../tools/sfxkit.js'), FF = require('../../tools/paths.json').ffmpeg;
const OUT = 'music/samples/band/', RAW = 'work/vsco/raw/', list = JSON.parse(fs.readFileSync('music/samples/_vsco-notes.json', 'utf8')), band = {};
// the pitch of x from `at` ms: normalised autocorrelation, 25 to 1400 Hz, the shortest lag that is nearly as good as the best
function f0(x,at,ms,lo=25,hi=1400){
  const y=K.lp(K.hp(K.cut(x,at,ms),25),2500),n=y.length,W=Math.min(n>>1,12000);let best=0,L=[];
  for(let lag=Math.floor(48000/hi);lag<48000/lo&&lag+W<n;lag++){let a=0,b=0,c=0;for(let i=0;i<W;i+=2){a+=y[i]*y[i+lag];b+=y[i]*y[i];c+=y[i+lag]*y[i+lag];}const r=a/Math.sqrt(b*c+1e-12);L[lag]=r;if(r>best)best=r;}
  for(let lag=Math.floor(48000/hi)+1;lag<L.length-1;lag++)if(L[lag]>best*0.93&&L[lag]>=L[lag-1]&&L[lag]>=L[lag+1]){const d=(L[lag-1]-L[lag+1])/(2*(L[lag-1]-2*L[lag]+L[lag+1])||1);return[48000/(lag+d),best];}return[0,best];}
// a wooden bar rings too short for that: its strongest tone within a whole step of what its name says, from a spectrum
function bar(x,want){const N=32768,re=new Float64Array(N),im=new Float64Array(N),o=K.n(15);for(let i=0;i<9600&&i+o<x.length;i++)re[i]=x[i+o]*(0.5-0.5*Math.cos(2*Math.PI*i/9600));K.fft(re,im);
  let k=0,b=0;for(let j=Math.floor(want*0.89*N/48000);j<want*1.12*N/48000;j++){const m=Math.hypot(re[j],im[j]);if(m>b){b=m;k=j;}}const a=Math.hypot(re[k-1],im[k-1]),c=Math.hypot(re[k+1],im[k+1]);return(k+(a-c)/(2*(a-2*b+c)))*48000/N;}
// what is not on this PC is fetched (the notes chosen: _vsco-notes.json; a new one is added there, by its path in the library)
for (const p of list) { const to = RAW + p.path.split('/').pop(); if (fs.existsSync(to) && fs.statSync(to).size === p.size) continue; fs.mkdirSync(RAW, { recursive: true });
  spawnSync('curl', ['-s', '-L', '--retry', '3', '-o', to, 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/' + p.path.split('/').map(encodeURIComponent).join('/')]); if (!fs.existsSync(to) || fs.statSync(to).size !== p.size) throw new Error('not fetched: ' + p.path); }
const WHAT = [[/^Rode_Man3/, 'organ_full', 7], [/^Rode_Pedal/, 'organ_pedal', 7], [/^VlnEns_Pizz/, 'pizz', 1.1], [/^pizzT/, 'pizz_low', 1.6], [/^trem_/, 'shiver_low', 6], [/^PSBassoon.*_rr/, 'bassoon_short', 0.6], [/^PSBassoon/, 'bassoon', 5], [/^Timpani/, 'timp', 2.4],
  [/^Xylo/, 'xylo', 0.9], [/DCClar_stac/, 'clarinet_short', 0.6], [/tenortbn_vib/, 'trombone', 4], [/^slitdrum/, 'knock', 0.4], [/^LogDrum/, 'barrel', 0.6], [/^wood_click/, 'click', 0.4], [/SHTrumpet_susvib/, 'trumpet', 5], [/SHTrumpet_stac/, 'trumpet_short', 0.7], [/LLVln_spic/, 'fiddle_short', 0.7], [/BKCtbss_Pizz/, 'bass_pluck', 1.4], [/tenortbn_stac/, 'trombone_short', 0.8], [/^vibraslap/, 'rattle', 2.4], [/^slapstick/, 'slap', 0.5], [/^tambourine_[Dd]own/, 'tamb', 0.4], [/^tambourine_up/, 'tamb_up', 0.25], [/^claves/, 'clave', 0.3], [/^susp/, 'cymbal_swell', 6],
  [/ArcoVib/, 'fiddle', 7], [/MOHorn.*_v2/, 'horn', 7], [/MOHorn.*_v3/, 'horn_loud', 7], [/^susvib/, 'cello', 7], [/^spic/, 'cello_short', 0.9], [/Trem/, 'shiver', 6], [/BKCtbss/, 'bass', 7], [/DCClar/, 'clarinet', 7], [/^UR1/, 'piano', 4.5], [/^NT5/, 'organ', 7],
  [/^bdrum_roll/, 'drum_roll', 2.2], [/^bdrum_muted/, 'drum_short', 1], [/^bdrum/, 'drum', 2.2], [/^BDrumNew/, 'drum_big', 2.2], [/^snare3_f/, 'snare', 0.5], [/^snare3_(mp|p_)/, 'snare_soft', 0.4], [/^snare3_pp/, 'snare_brush', 0.4], [/Hand_hit_f/, 'hand', 0.7], [/Hand_hit_mp/, 'hand_soft', 0.6], [/Hand_hit_pp/, 'hand_brush', 0.5], [/^tenor/, 'tenor', 1.2], [/^Anvil/, 'anvil', 1.4]];
fs.mkdirSync(OUT, { recursive: true }); let all = 0;
for (const p of list) { const f = p.path.split('/').pop(), w = WHAT.find((o) => o[0].test(f)); if (!w) throw new Error('what is ' + f); const [, name, sec] = w, tonal = !/Percussion/.test(p.path) || name === 'xylo' || name === 'timp', short = /_short$|_pluck$|^xylo$|^pizz|^timp$/.test(name), long = tonal && !short && name !== 'piano';
  let x = K.load(RAW + f); const on = K.onset(x, long ? 24 : 28); x = K.cut(x, Math.max(0, on - 3), sec * 1000);
  // a held note: one loudness from 0.3 to 1.8 s; a struck one: one peak
  x = long ? K.gain(x, -21 - K.toDb(K.rms(K.cut(x, 300, 1500)))) : K.norm(x, -3); if (K.peakOf(x).peak > 0.85) x = K.norm(x, -1.5); x = K.fade(x, 1.5, Math.min(400, sec * 200));
  const e = (band[name] = band[name] || []), n = e.length + 1, o = { file: `${name}_${n}.ogg`, from: f };
  if (tonal) { let h = name === 'bass_pluck' ? f0(x, 250, 400, 35, 110)[0] : name === 'timp' ? { 1: 89.7, 2: 122.3, 3: 142.8, 4: 169.6, 5: 191.9 }[f[7]] :      // a kettle drum's pitch is the lowest of three tones at 1, 1.5 and 2 times: read from its spectrum by hand
      f0(x, long ? 700 : name === 'cello_short' || name === 'piano' ? 40 : 30, long ? 560 : name === 'cello_short' || name === 'piano' ? 420 : 260)[0]; if (f === 'spic_E1_v2_RR1.wav') h = 82.4;
    // an organ's pipes sound in octaves together: the key says which note it is (key 1 is C, 65.4 Hz), the measure how far off the pipe is
    const key = /^Rode_(?:Man3Open|Pedal)_(\d\d)/.exec(f); if (key) { const w8 = 65.406 * Math.pow(2, (Number(key[1]) - 1) / 12); let c = 1200 * Math.log2(h / w8); c -= 1200 * Math.round(c / 1200); if (Math.abs(c) > 60) console.log('  ' + f + ': misread by ' + c.toFixed(0) + ' cents, the key is taken'); h = Math.abs(c) > 60 ? w8 : w8 * Math.pow(2, c / 1200); }
    // the short ones: the library's own name gives the octave (it counts one lower than we do), the measure only how far off the player was; more than 0.6 of a half-step apart is a misread, and the name is taken
    const m = short && name !== 'cello_short' && /_([A-G])(#?)(\d)_(?:v|ff)/.exec(f); if (m) { const want = 440 * Math.pow(2, (12 * (Number(m[3]) + 2) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) - 69) / 12); if (name === 'xylo') h = bar(x, want); let c = 1200 * Math.log2((h || 1) / want); c -= 1200 * Math.round(c / 1200); if (!h || Math.abs(c) > 60) console.log('  by its name: ' + f); h = !h || Math.abs(c) > 60 ? want : want * Math.pow(2, c / 1200); }
    o.hz = Number(h.toFixed(2)); }
  K.save('work/vsco/one.wav', x); const r = spawnSync(FF, ['-v', 'error', '-y', '-i', 'work/vsco/one.wav', '-ac', '1', '-ar', '48000', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', '4', OUT + o.file]); if (r.status) throw new Error(String(r.stderr));
  all += fs.statSync(OUT + o.file).size; e.push(o); }
fs.writeFileSync(OUT + 'band.json', JSON.stringify(band, null, 1) + '\n');
for (const [k, e] of Object.entries(band)) console.log(k.padEnd(12), e.length, e[0].hz ? e.map((o) => o.hz).join(' ') : ''); console.log((all / 1e6).toFixed(1) + ' MB');
