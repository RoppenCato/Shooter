#!/usr/bin/env node
// clip-moments: reads the moments a sound must land on out of Virgil, AD's model file (Hank, SD, 2026-12-23).
//   node tools\clip-moments.js "..\Art Director\out\six-shooter\six-shooter.glb" [part,part,...]
// Read only. For every clip it prints, for each turning part named (default: cylinder, hammer, gate, lever, barrel):
// how far it turns, when it starts and stops, and when it passes each sixth of a turn (a cylinder's clicks) or the
// half and the end of its way (a hammer, a gate). For every part that is shown and hidden (the empty cases) it prints
// when it is first seen and when it starts to fall. Times are seconds from the start of the clip.
'use strict';
const fs = require('fs');
const file = process.argv[2], want = (process.argv[3] || 'cylinder,hammer,gate,lever,barrel').split(',');
if (!file) { console.error('usage: node tools/clip-moments.js MODEL.glb [part,part,...]'); process.exit(1); }
const buf = fs.readFileSync(file), jlen = buf.readUInt32LE(12), json = JSON.parse(buf.slice(20, 20 + jlen).toString('utf8')), bin = buf.slice(20 + jlen + 8);
const N = { SCALAR: 1, VEC3: 3, VEC4: 4 }, names = json.nodes.map(n => n.name || '');
function acc(i) {
  const a = json.accessors[i], v = json.bufferViews[a.bufferView], n = N[a.type], off = (v.byteOffset || 0) + (a.byteOffset || 0), step = v.byteStride || n * 4, out = [];
  for (let k = 0; k < a.count; k++) { const row = []; for (let c = 0; c < n; c++) row.push(bin.readFloatLE(off + k * step + c * 4)); out.push(n === 1 ? row[0] : row); }
  return out;
}
const qmul = (a, b) => [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1], a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0], a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3], a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qinv = q => [-q[0], -q[1], -q[2], q[3]];
// how far a part has turned since its first key, in degrees, summed key by key (so a part that goes past and comes back counts both ways)
function turned(v) { let sum = 0; const out = [0]; for (let i = 1; i < v.length; i++) { const d = qmul(qinv(v[i - 1]), v[i]); sum += 2 * Math.atan2(Math.hypot(d[0], d[1], d[2]), Math.abs(d[3])) * 180 / Math.PI; out.push(sum); } return out; }
const when = (t, a, deg) => { const i = a.findIndex(x => x >= deg - 0.5); if (i <= 0) return null; const f = (deg - a[i - 1]) / (a[i] - a[i - 1] || 1); return t[i - 1] + f * (t[i] - t[i - 1]); };
for (const clip of json.animations) {
  const lines = [], tracks = {};
  for (const ch of clip.channels) { const s = clip.samplers[ch.sampler]; (tracks[names[ch.target.node]] = tracks[names[ch.target.node]] || {})[ch.target.path] = { t: acc(s.input), v: acc(s.output) }; }
  for (const [node, tr] of Object.entries(tracks)) {
    if (want.includes(node) && tr.rotation) {
      const a = turned(tr.rotation.v), t = tr.rotation.t, total = a[a.length - 1]; if (total < 1) continue;
      const marks = total >= 59 ? [60, 120, 180, 240, 300, 360].filter(m => m <= total + 1) : [total / 2, total * 0.98];
      lines.push(`  ${node}: turns ${total.toFixed(0)} deg from ${t[Math.max(0, a.findIndex(x => x > 0.5) - 1)].toFixed(3)} to ${t[a.findIndex(x => x >= total - 0.5)].toFixed(3)};` + marks.map(m => ` ${m.toFixed(0)} deg at ${when(t, a, m).toFixed(3)}`).join(','));
    }
    if (tr.scale && tr.translation) {
      const s = tr.scale, p = tr.translation, i = s.v.findIndex(v => v[0] > 0.5); if (i <= 0) continue;
      let fall = null; for (let n = Math.max(1, p.t.findIndex(x => x >= s.t[i])); n < p.t.length; n++) if ((p.v[n][1] - p.v[n - 1][1]) / (p.t[n] - p.t[n - 1]) < -1) { fall = p.t[n]; break; }
      lines.push(`  ${node}: seen from ${s.t[i].toFixed(3)}${fall === null ? '' : ', falling from ' + fall.toFixed(3)}`);
    }
  }
  const len = Math.max(...clip.channels.map(ch => json.accessors[clip.samplers[ch.sampler].input].max[0]));
  console.log(`${clip.name} (${len.toFixed(2)} s)` + (lines.length ? '\n' + lines.join('\n') : ''));
}
