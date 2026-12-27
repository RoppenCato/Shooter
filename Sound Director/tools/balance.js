#!/usr/bin/env node
// balance: sets a Sonic Pi track's desk from measurements.
//   node tools/balance.js [--write] [--lufs -18.5] music/<place>/<name>.rb ...
// Needs every part recorded alone first (tools/render-parts.js) with the desk at 1. Reads how far under the tune each part
// should lie (music/_roles.json), works out each part's gain in each section, adds the parts up as the desk would, and
// prints the mix: LUFS, peak, every bar. --write puts the table into the song as its DESK line and routes the parts through it.
// The parts the ear follows (tag :tune) are set section by section; the rest get one level for the whole song, moved only
// by what _roles.json says, so a part that grows from one section to the next still grows.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), ROLES = JSON.parse(fs.readFileSync(path.join(ROOT, 'music', '_roles.json'), 'utf8'));
const args = process.argv.slice(2), li = args.indexOf('--lufs'), WANT = li >= 0 ? +args[li + 1] : -18.5;
const db = (x) => 10 * Math.log10(Math.max(x, 1e-12));

function wav(file) {                                                          // 16-bit stereo, as render-track.js writes it
  const b = fs.readFileSync(file); let p = 12, d = null;
  while (p < b.length - 8) { const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4); if (id === 'data') { d = [p + 8, n]; break; } p += 8 + n + (n & 1); }
  const N = d[1] >> 2, L = new Float32Array(N), R = new Float32Array(N);
  for (let i = 0; i < N; i++) { L[i] = b.readInt16LE(d[0] + i * 4) / 32768; R[i] = b.readInt16LE(d[0] + i * 4 + 2) / 32768; }
  L.fill(0, 0, 480); R.fill(0, 0, 480);                                       // the marker's click: it is in every part, and not in a loop
  return [L, R];
}
function kw(x) {                                                              // the K weighting of BS.1770, at 48 kHz
  const y = new Float32Array(x.length); let a1 = 0, a2 = 0, b1 = 0, b2 = 0, c1 = 0, c2 = 0;
  for (let i = 0; i < x.length; i++) {
    const s = 1.53512485958697 * x[i] - 2.69169618940638 * a1 + 1.19839281085285 * a2 + 1.69065929318241 * b1 - 0.73248077421585 * b2;
    a2 = a1; a1 = x[i];
    const t = s - 2 * b1 + b2 + 1.99004745483398 * c1 - 0.99007225036621 * c2;
    b2 = b1; b1 = s; c2 = c1; c1 = t; y[i] = t;
  }
  return y;
}
const HOP = 4800;                                                             // power in steps of 0.1 s
function steps(L, R) { const l = kw(L), r = kw(R), n = Math.floor(L.length / HOP), s = new Float64Array(n);
  for (let k = 0; k < n; k++) { let e = 0; for (let i = k * HOP; i < (k + 1) * HOP; i++) e += l[i] * l[i] + r[i] * r[i]; s[k] = e / HOP; } return s; }
function loud(s, a, b) {                                                      // gated as LUFS is, over 0.4 s blocks
  const bl = []; for (let k = a; k + 4 <= b; k++) bl.push((s[k] + s[k + 1] + s[k + 2] + s[k + 3]) / 4);
  const g = bl.filter((x) => db(x) - 0.691 > -70); if (!g.length) return -120;
  const m = g.reduce((p, c) => p + c, 0) / g.length, h = g.filter((x) => db(x) > db(m) - 10);
  return db(h.reduce((p, c) => p + c, 0) / h.length) - 0.691;
}

for (const f of args.filter((x) => x.endsWith('.rb'))) {
  let src = fs.readFileSync(f, 'utf8'); const crlf = src.includes('\r\n'); src = src.replace(/\r\n/g, '\n');
  const meta = (k) => src.match(new RegExp('^# ' + k + ': *(.+)$', 'm'))[1].trim();
  const name = meta('name'), bpm = +meta('bpm'), bars = +meta('bars'), beats = +meta('beats'), barS = beats * 60 / bpm;
  const role = ROLES[name], secs = role.sections, parts = Object.keys(role).filter((k) => k !== 'sections');
  const span = (i) => [Math.round((secs[i] - 1) * barS * 10), Math.round(((secs[i + 1] || bars + 1) - 1) * barS * 10)];
  const tune = (p) => new RegExp(`define :part_${p} do\\n\\s*a = stem_on\\?\\(:tune\\)`).test(src);
  const place = Object.fromEntries([...((src.match(/^PLACES = \{([\s\S]*?)\}/m) || [, ''])[1]).matchAll(/part_(\w+): *(-?[\d.]+)/g)].map((m) => [m[1], +m[2]]));
  const rec = {}, gains = {};
  console.log(`\n== ${name}   (each part alone, LUFS by section, then its gain in dB)`);
  for (const p of parts) {
    const dirp = path.join(ROOT, 'work', `${name}--${p}`), [L, R] = wav(path.join(dirp, 'full.wav'));
    const trim = fs.existsSync(path.join(dirp, 'trim.txt')) ? +fs.readFileSync(path.join(dirp, 'trim.txt'), 'utf8') : 1;   // recorded turned down
    if (trim !== 1) for (let k = 0; k < L.length; k++) { L[k] /= trim; R[k] /= trim; }
    const s = steps(L, R);
    const each = secs.map((_, i) => loud(s, ...span(i))), all = loud(s, 0, s.length);
    gains[p] = role[p].map((t, i) => (t === null ? null : t - (tune(p) ? each[i] : all)));
    rec[p] = { L, R, each };
  }
  // the mix as the desk will make it, at the LUFS wanted
  const N = Math.min(...parts.map((p) => rec[p].L.length)), mL = new Float32Array(N), mR = new Float32Array(N);
  for (const p of parts) for (let i = 0; i < secs.length; i++) {
    if (gains[p][i] === null) continue;
    const g = 10 ** (gains[p][i] / 20), at = p in place ? (place[p] + 1) * Math.PI / 4 : Math.PI / 4, gl = g * Math.SQRT2 * Math.cos(at), gr = g * Math.SQRT2 * Math.sin(at); rec[p].pk = rec[p].pk || 0; const a = Math.round((secs[i] - 1) * barS * 48000), b = Math.min(N, Math.round(((secs[i + 1] || bars + 1) - 1) * barS * 48000));
    for (let k = a; k < b; k++) { mL[k] += rec[p].L[k] * gl; mR[k] += rec[p].R[k] * gr; rec[p].pk = Math.max(rec[p].pk, Math.abs(rec[p].L[k] * g), Math.abs(rec[p].R[k] * g)); }
  }
  const s = steps(mL, mR), up = WANT - loud(s, 0, s.length); let pk = 0;
  for (let k = 0; k < N; k++) pk = Math.max(pk, Math.abs(mL[k]), Math.abs(mR[k]));
  const table = {};
  for (const p of parts) {
    // a section where a part is silent keeps the level of its neighbour, so its last note rings out as it was
    const g = gains[p].map((x, i) => x ?? gains[p].slice(0, i).reverse().find((v) => v !== null) ?? gains[p].find((v) => v !== null)).map((x) => 10 ** ((x + up) / 20));
    table[p] = secs.map((b, i) => [b, +g[i].toFixed(3)]).filter((x, i, a) => i === 0 || x[1] !== a[i - 1][1]);
    console.log(`  ${p.padEnd(9)} ${rec[p].each.map((x) => (x < -70 ? '    . ' : x.toFixed(1).padStart(6))).join(' ')}   ${gains[p].map((x) => (x === null ? '   . ' : (x + up).toFixed(1).padStart(5))).join(' ')}   peak ${(20 * Math.log10(rec[p].pk) + up).toFixed(1)}`);
  }
  console.log(`  the mix: ${WANT} LUFS, peak ${(20 * Math.log10(pk) + up).toFixed(1)} dBFS; by bar:`);
  { let sd = 0, al = 0; for (let k = 0; k < N; k++) { sd += (mL[k] - mR[k]) ** 2; al += (mL[k] - mR[k]) ** 2 + (mL[k] + mR[k]) ** 2; } console.log(`  width ${(sd / al).toFixed(2)} (0 one point; Robin's four songs 0.25 to 0.40)`); }
  let row = ''; for (let b = 0; b < bars; b++) { row += `${String(b + 1).padStart(4)}:${(loud(s, Math.round(b * barS * 10), Math.round((b + 1) * barS * 10)) + up).toFixed(1).padStart(6)}`; if ((b + 1) % 12 === 0 || b === bars - 1) { console.log(row); row = ''; } }
  if (args.includes('--write')) {
    const line = 'DESK = { ' + Object.entries(table).map(([p, v]) => `part_${p}: [${v.map((x) => `[${x[0]}, ${x[1]}]`).join(', ')}]`).join(',\n         ') + ' }';
    if (/^DESK = \{[\s\S]*?\}\n/m.test(src)) src = src.replace(/^DESK = \{[\s\S]*?\}\n/m, () => line + '\n');
    else src = src.replace(/^(MASTER = [\d.]+).*$/m, (_, m) => `${m}\n# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)\n${line}`);
    src = src.replace(/PASSES\.times \{ (part_\w+) \} \}/g, (_, p) => `desk(:${p}) { ${p} } }`);
    fs.writeFileSync(f, crlf ? src.replace(/\n/g, '\r\n') : src);
  }
}
