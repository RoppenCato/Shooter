#!/usr/bin/env node
// The blood: its listening file (Hank, SD, 2026-12-30).   node sfx\wave-24-blood\_listen.js   writes work\blood-24_L.wav, _R.wav
//   0:00 three balls into bodies as the game has them today, then the same three with the blood · 0:11 a ball to the head today, then with the fountain, twice · 0:25 each sound alone and louder
'use strict';
const T = require('../_stage.js'), { near, set, stage, alone } = T, B = set('wave-24-blood'), R = set('wave-1-guns'), H = set('wave-1-hits'), st = stage(60), d = 5;
const put = (q, s, v, t, reach, k, pan) => st.put(q, s, v, t, near(d, reach) * (k || 1), pan);
const body = (t, v, blood) => { st.put(R, 'revolver_shot', v, t); put(H, 'outlaw_hurt', v, t + 0.02, 14); if (blood) { put(B, 'blood_spurt', v, t + 0.05, 6); put(B, 'blood_patter', v, t + 0.4, 5); } };
const head = (t, v, blood) => { st.put(R, 'revolver_shot', v, t); put(H, 'outlaw_head_burst', v, t + 0.02, 14); if (blood) { put(B, 'blood_fountain', v, t + 0.14, 9); put(H, 'outlaw_head_rain', v, t + 0.44, 14, 0.5); } else put(H, 'outlaw_head_rain', v, t + 0.44, 14); put(H, 'outlaw_fall', v, t + 0.75, 14); };
[1, 2, 3].forEach((v, i) => { body(0.1 + 1.6 * i, v, false); body(5.4 + 1.6 * i, v, true); });
head(11.2, 1, false); head(14.6, 1, true); head(18, 2, true); head(21.4, 3, true);
const end = alone(st, 25.5, [[B, 'blood_spurt', 3, 0.7, 0.9], [B, 'blood_fountain', 3, 0.8, 2.1], [B, 'blood_patter', 3, 0.6, 1.1]]);
st.save('blood-24', end);
