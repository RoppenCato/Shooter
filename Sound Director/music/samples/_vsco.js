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
function f0(x,at,ms){
  const y=K.lp(K.hp(K.cut(x,at,ms),25),2500),n=y.length,W=Math.min(n>>1,12000);let best=0,L=[];
  for(let lag=Math.floor(48000/1400);lag<48000/25&&lag+W<n;lag++){let a=0,b=0,c=0;for(let i=0;i<W;i+=2){a+=y[i]*y[i+lag];b+=y[i]*y[i];c+=y[i+lag]*y[i+lag];}const r=a/Math.sqrt(b*c+1e-12);L[lag]=r;if(r>best)best=r;}
  for(let lag=Math.floor(48000/1400)+1;lag<L.length-1;lag++)if(L[lag]>best*0.93&&L[lag]>=L[lag-1]&&L[lag]>=L[lag+1]){const d=(L[lag-1]-L[lag+1])/(2*(L[lag-1]-2*L[lag]+L[lag+1])||1);return[48000/(lag+d),best];}return[0,best];}
// what is not on this PC is fetched (the notes chosen: _vsco-notes.json; a new one is added there, by its path in the library)
for (const p of list) { const to = RAW + p.path.split('/').pop(); if (fs.existsSync(to) && fs.statSync(to).size === p.size) continue; fs.mkdirSync(RAW, { recursive: true });
  spawnSync('curl', ['-s', '-L', '--retry', '3', '-o', to, 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/' + p.path.split('/').map(encodeURIComponent).join('/')]); if (!fs.existsSync(to) || fs.statSync(to).size !== p.size) throw new Error('not fetched: ' + p.path); }
const WHAT = [[/ArcoVib/, 'fiddle', 7], [/MOHorn.*_v2/, 'horn', 7], [/MOHorn.*_v3/, 'horn_loud', 7], [/^susvib/, 'cello', 7], [/^spic/, 'cello_short', 0.9], [/Trem/, 'shiver', 6], [/BKCtbss/, 'bass', 7], [/DCClar/, 'clarinet', 7], [/^UR1/, 'piano', 4.5], [/^NT5/, 'organ', 7],
  [/^bdrum_roll/, 'drum_roll', 2.2], [/^bdrum_muted/, 'drum_short', 1], [/^bdrum/, 'drum', 2.2], [/^BDrumNew/, 'drum_big', 2.2], [/^snare3_f/, 'snare', 0.5], [/^snare3_(mp|p_)/, 'snare_soft', 0.4], [/^snare3_pp/, 'snare_brush', 0.4], [/Hand_hit_f/, 'hand', 0.7], [/Hand_hit_mp/, 'hand_soft', 0.6], [/Hand_hit_pp/, 'hand_brush', 0.5], [/^tenor/, 'tenor', 1.2], [/^Anvil/, 'anvil', 1.4]];
fs.mkdirSync(OUT, { recursive: true }); let all = 0;
for (const p of list) { const f = p.path.split('/').pop(), w = WHAT.find((o) => o[0].test(f)); if (!w) throw new Error('what is ' + f); const [, name, sec] = w, tonal = !/Percussion/.test(p.path), long = tonal && !['cello_short', 'piano'].includes(name);
  let x = K.load(RAW + f); const on = K.onset(x, long ? 24 : 28); x = K.cut(x, Math.max(0, on - 3), sec * 1000);
  // a held note: one loudness from 0.3 to 1.8 s; a struck one: one peak
  x = long ? K.gain(x, -21 - K.toDb(K.rms(K.cut(x, 300, 1500)))) : K.norm(x, -3); if (K.peakOf(x).peak > 0.85) x = K.norm(x, -1.5); x = K.fade(x, 1.5, Math.min(400, sec * 200));
  const e = (band[name] = band[name] || []), n = e.length + 1, o = { file: `${name}_${n}.ogg`, from: f };
  if (tonal) { let h = f0(x, long ? 700 : 40, long ? 560 : 420)[0]; if (f === 'spic_E1_v2_RR1.wav') h = 82.4; o.hz = Number(h.toFixed(2)); }
  K.save('work/vsco/one.wav', x); const r = spawnSync(FF, ['-v', 'error', '-y', '-i', 'work/vsco/one.wav', '-ac', '1', '-ar', '48000', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', '4', OUT + o.file]); if (r.status) throw new Error(String(r.stderr));
  all += fs.statSync(OUT + o.file).size; e.push(o); }
fs.writeFileSync(OUT + 'band.json', JSON.stringify(band, null, 1) + '\n');
for (const [k, e] of Object.entries(band)) console.log(k.padEnd(12), e.length, e[0].hz ? e.map((o) => o.hz).join(' ') : ''); console.log((all / 1e6).toFixed(1) + ' MB');
