#!/usr/bin/env node
// What the outlaws say: the listening file (Hank, SD, 2026-12-30).   node sfx\wave-22-voices\_listen.js   writes work\voices-22_L.wav, _R.wav
//   first the four men in turn, the same four lines each and Robin's own three among them, louder than in the game; then a fight as the game would have it: they talk, hear him, look for him, see him, shoot, are shot
'use strict';
const T = require('../_stage.js'), { near, set, stage } = T, V = set('wave-22-voices'), R = set('wave-1-guns'), H = set('wave-1-hits'), D = set('wave-1-world'), st = stage(110);
const len = (s, v) => V.one(s, v).length / T.SR, said = [], stamp = (t, w) => said.push(`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} ${w}`);
let t = 0.2; const NAMES = { a: 'the old rasp', b: 'the young nervous one', c: 'the deep slow one', d: 'the hard one' };
for (const m of 'abcd') { stamp(t, NAMES[m]); for (const [n, v, k] of [['idle', 2, 3.2], ['seek', 1, 2.4], ['see', 1, 2], ['hit', 1, 2]]) { const s = `voice_${m}_${n}`; st.put(V, s, v, t, k); t += len(s, v) + 0.35; } t += 0.5; }
t += 0.6; stamp(t, 'a fight, as loud as in the game');
const man = { a: [9, -0.5], b: [7, 0.45], c: [13, 0.1], d: [11, -0.15] };                                       // metres off, and how far to the side
const talk = (m, n, v, at) => { const s = `voice_${m}_${n}`, [d, pan] = man[m]; st.put(V, s, v, at, near(d, 14), pan); return at + len(s, v); };
const shot = (m, v, at) => { const [d, pan] = man[m]; st.put(R, R.G.outlaw_shot ? 'outlaw_shot' : 'revolver_shot', v, at, near(d, 25), pan); }, mine = (v, at) => st.put(R, 'revolver_shot', v, at), hurt = (m, s, v, at) => { const [d, pan] = man[m]; st.put(H, s, v, at, near(d, 14), pan); };
let u = t + 0.2; u = talk('a', 'idle', 3, u) + 0.7; u = talk('b', 'idle', 4, u) + 1.1; st.put(D, 'step_planks', 1, u - 0.6); st.put(D, 'step_planks', 3, u - 0.15);
u = talk('b', 'hear', 2, u + 0.3) + 0.5; u = talk('c', 'seek', 1, u) + 0.9; u = talk('d', 'see', 1, u) + 0.05; shot('d', 1, u); shot('b', 2, u + 0.35); shot('d', 3, u + 0.8); u += 1.1;
mine(1, u); hurt('b', 'outlaw_hurt', 1, u + 0.02); u = talk('b', 'hit', 1, u + 0.3) + 0.2; shot('a', 2, u); shot('a', 1, u + 0.5); u = talk('a', 'near', 2, u + 0.7) + 0.15; mine(2, u); mine(3, u + 0.35); hurt('b', 'outlaw_died', 1, u + 0.37); hurt('b', 'outlaw_fall', 1, u + 1.0);
u = talk('d', 'down', 1, u + 1.1) + 0.2; shot('d', 2, u); shot('d', 1, u + 0.45); u = talk('d', 'load', 1, u + 0.7) + 0.2; u = talk('c', 'boom', 1, u + 0.2) + 0.5; mine(1, u); hurt('c', 'outlaw_hurt', 2, u + 0.02); u = talk('c', 'hit', 4, u + 0.35) + 0.3; shot('a', 3, u); u = talk('a', 'won', 2, u + 0.6) + 0.4;
console.log(said.join(' · ')); st.save('voices-22', u);
// a row of the phone page for each man: all he says, in the order of a fight, each line as loud against the others as in the game
const fs = require('fs'), { spawnSync } = require('child_process'), K = T.K; fs.mkdirSync('work/page/wave-22-voices', { recursive: true }); fs.mkdirSync('work/tmp', { recursive: true });
for (const m of 'abcd') { const L = []; let at = 60; for (const n of ['see', 'hear', 'seek', 'hit', 'down', 'load', 'near', 'boom', 'won', 'idle']) { V.G[`voice_${m}_${n}`].files.forEach((f, i) => { const x = V.one(`voice_${m}_${n}`, i + 1); L.push([x, at, n === 'idle' ? 4 : 0]); at += x.length / 48 + 380; }); at += 350; }
  K.save(`work/tmp/v22_${m}.wav`, K.norm(K.mix(L, at), -2)); spawnSync('C:/dev/ffmpeg/bin/ffmpeg.exe', ['-v', 'error', '-y', '-i', `work/tmp/v22_${m}.wav`, '-b:a', '128k', `work/page/wave-22-voices/v22_${m}.mp3`]); console.log(`v22_${m}.mp3`, (at / 1000).toFixed(0) + ' s'); }
