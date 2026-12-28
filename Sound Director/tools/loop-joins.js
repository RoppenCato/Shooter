#!/usr/bin/env node
// The joins of every loop the game has, read in the packed files (Hank, SD, 2026-12-28).   node tools\loop-joins.js [set ...]
// Packing (Vorbis at quality 0 above all) can leave a step at a file's ends that the master does not have. "x" is the bend at the
// join against the largest one in the 200 ms on each side: over 1.5 (!!) it may be heard as a tick in a quiet bed.
const fs=require('fs'),cp=require('child_process'),K=require('../tools/sfxkit.js');const FF=require('../tools/paths.json').ffmpeg;const G='../Game Developer/assets/sound';
const want=process.argv.slice(2);for(const set of fs.readdirSync('out')){if(want.length&&!want.includes(set))continue;const jf=`out/${set}/game/${set}.json`;if(!fs.existsSync(jf))continue;const J=JSON.parse(fs.readFileSync(jf)).sounds;
 for(const n in J){if(!J[n].loop)continue;for(const f of J[n].files){const p=`out/${set}/game/${f}`;const inf=cp.spawnSync(FF,['-hide_banner','-i',p],{encoding:'utf8'}).stderr;const R=+inf.match(/(\d+) Hz/)[1],ch=/stereo/.test(inf)?2:1;
  const b=cp.execFileSync(FF,['-v','error','-i',p,'-f','f32le','-'],{maxBuffer:1<<29});const all=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));const M=all.length/ch;let w=[0,1];
  for(let c=0;c<ch;c++){const at=i=>all[((i+M)%M)*ch+c],d=i=>Math.abs(at(i+1)-2*at(i)+at(i-1));let a=0,s=0;for(let i=-2;i<2;i++)a=Math.max(a,d(i));for(let i=20;i<R/5;i++)s=Math.max(s,d(i),d(-i));if(a/s>w[0]/w[1])w=[a,s];}
  const r=w[0]/w[1];console.log((r>1.5?'!! ':'   ')+`${set}/${n}`.padEnd(34),R,ch,'join',w[0].toFixed(4),'beside',w[1].toFixed(4),'x'+r.toFixed(1),'step at the game gain',(K.toDb(w[0]*J[n].gain)).toFixed(0)+' dB',fs.existsSync(`${G}/${set}/game/${f}`)?'':'(not in game)');}}}
