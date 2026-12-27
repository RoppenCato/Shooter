// Makes font files of our own from the sign painter's alphabets (stage/lib/signs/letters.js), so a page can use them like any
// font.   node tools/letters-font.mjs   -> out\letters\<face>.ttf and letters.css           Virgil, AD, 2026-12-27.
// Every letter is drawn by us; no font file is read. Small letters are the capitals. 1000 units an em, a capital is 700 high.
import { writeFileSync, mkdirSync } from 'node:fs';
import { FACES, glyph, text } from '../stage/lib/signs/letters.js';

const EM = 1000, CAP = 700, NAMES = { fork: 'Shooter Fork', slab: 'Shooter Slab', slabThin: 'Shooter Slab Thin', wedge: 'Shooter Wedge', block: 'Shooter Block', blockThin: 'Shooter Block Thin' };
const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return a; };
const way = (p, plus) => (area(p) > 0 === plus ? p : p.slice().reverse());
const CHARS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&.,\'-!$\u00b7:;%/()?"+\u2013\u2019\u00d7'];
/** What the alphabets do not have yet: the marks a page of numbers needs. */
function mark(ch, F) {
  const box = (x0, y0, x1, y1) => way([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true), move = (g, k, x, y) => g.map((p) => p.map(([a, b]) => [a * k + x, b * k + y])), T = Math.max(F.T, 0.12);
  const arc = (cx, r, x0) => { const o = [], i = [], n = 12; for (let k = 0; k <= n; k++) { const y = -0.08 + (1.2 * k) / n, u = (y - 0.52) / 0.6, b = Math.sqrt(Math.max(0, 1 - u * u)); o.push([x0 + cx * r * b, y]); i.push([x0 + cx * (r * b - F.S * 0.62 * (0.35 + 0.65 * b)), y]); } return way(o.concat(i.reverse()), true); };
  switch (ch) {
    case ':': return [box(0, 0.30, 0.19, 0.49), box(0, 0.81, 0.19, 1)];
    case ';': return [box(0, 0.30, 0.19, 0.49), ...glyph(',', F)];
    case '/': return [way([[0.34, -0.04], [0.46, -0.04], [0.12, 1.04], [0, 1.04]], true)];
    case '%': { const o = glyph('0', F); return [...move(o, 0.46, 0, 0), ...move(o, 0.46, 0.52, 0.54), way([[0.62, 0], [0.73, 0], [0.21, 1], [0.10, 1]], true)]; }
    case '(': return [arc(-1, 0.30, 0.30)];
    case ')': return [arc(1, 0.30, 0)];
    case '?': { const two = glyph('2', F).map((p) => p); const s = F.S; const P = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * (1.0 + (1.32 * k) / 16); P.push([0.30 + 0.30 * Math.cos(a), 0.29 + 0.29 * Math.sin(a)]); } P.push([0.42, 0.55]); const I = []; for (let k = 16; k >= 0; k--) { const a = Math.PI * (1.0 + (1.32 * k) / 16); I.push([0.30 + (0.30 - s * 0.82) * Math.cos(a), 0.29 + (0.29 - F.T) * Math.sin(a)]); } void two; return [way([...P, [0.40, 0.72], [0.40 - s * 0.8, 0.72], [0.40 - s * 0.8, 0.52], ...I], true), box(0.20, 0.81, 0.40, 1)]; }
    case '"': return [box(0, 0, 0.12, 0.30), box(0.20, 0, 0.32, 0.30)];
    case '+': return [box(0, 0.52 - T / 2, 0.52, 0.52 + T / 2), box(0.26 - T / 2, 0.26, 0.26 + T / 2, 0.78)];
    case '\u2013': return [box(0, 0.44, 0.52, 0.44 + T)];
    case '\u2019': return glyph("'", F);
    case '\u00d7': { const t = T * 0.7; return [way([[0, 0.34 + t], [t, 0.34], [0.46, 0.80], [0.46 - t, 0.80 + t]], true), way([[0.46 - t, 0.34], [0.46, 0.34 + t], [t, 0.80 + t], [0, 0.80]], true)]; }
    default: return glyph(ch, F);
  }
}
const u16 = (v) => [(v >> 8) & 255, v & 255], u32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255], pad = (a) => { while (a.length % 4) a.push(0); return a; };
function font(face) {
  const F = FACES[face], fam = NAMES[face], G = [{ cps: [], polys: [], adv: 500, lsb: 0 }, { cps: [32, 160], polys: [], adv: Math.round(0.36 * CAP), lsb: 0 }], letters = /[A-Z0-9&$]/;
  // each letter's own room: half of what the painter leaves between it and an upright stem; what a pair wants beyond that is kerned
  const width = (s) => text(s, F, { gap: 0.115 }).w, own = (c) => { const x = mark(c, F).flat().map((p) => p[0]); return [Math.min(...x), Math.max(...x)]; }, HH = width('HH') - 2 * width('H');
  for (const c of CHARS) { const polys = mark(c, F), [a, b] = own(c), w = b - a, round = letters.test(c) ? 0 : 0.01, lsb = HH / 2 + round, cps = [c.codePointAt(0)]; if (/[A-Z]/.test(c)) cps.push(c.toLowerCase().codePointAt(0)); G.push({ c, cps, polys: polys.map((p) => p.map(([x, y]) => [Math.round((x - a + lsb) * CAP), Math.round((1 - y) * CAP)])), adv: Math.round((w + HH + 2 * round) * CAP), w, lsb: Math.round(lsb * CAP) }); }
  const pairs = []; for (let i = 2; i < G.length; i++) for (let j = 2; j < G.length; j++) { if (!letters.test(G[i].c) || !letters.test(G[j].c)) continue; const k = Math.round((width(G[i].c + G[j].c) - G[i].w - G[j].w - HH) * CAP); if (Math.abs(k) > 9) pairs.push([i, j, Math.max(-160, k)]); }
  const glyf = [], loca = [0], box = [9e3, 9e3, -9e3, -9e3]; let maxP = 0, maxC = 0;
  for (const g of G) { const cs = g.polys.map((p) => p.filter((q, i) => { const b = p[(i + 1) % p.length]; return q[0] !== b[0] || q[1] !== b[1]; })).filter((p) => p.length > 2); g.box = [0, 0, 0, 0];
    if (cs.length) { const all = cs.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]); g.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; for (let k = 0; k < 4; k++) box[k] = (k < 2 ? Math.min : Math.max)(box[k], g.box[k]); maxP = Math.max(maxP, all.length); maxC = Math.max(maxC, cs.length);
      const d = [...u16(cs.length), ...g.box.flatMap(u16)]; let n = -1; for (const p of cs) d.push(...u16((n += p.length))); d.push(0, 0); all.forEach(() => d.push(1)); let l = 0; for (const p of all) { d.push(...u16(p[0] - l)); l = p[0]; } l = 0; for (const p of all) { d.push(...u16(p[1] - l)); l = p[1]; } if (d.length > 65000) throw new Error('too big'); for (const v of pad(d)) glyf.push(v); }
    loca.push(glyf.length); }
  const map = G.flatMap((g, i) => g.cps.map((c) => [c, i])).sort((a, b) => a[0] - b[0]), seg = []; for (const [c, i] of map) { const s = seg[seg.length - 1]; if (s && s.end === c - 1 && s.d === ((i - c) & 0xffff)) s.end = c; else seg.push({ start: c, end: c, d: (i - c) & 0xffff }); } seg.push({ start: 0xffff, end: 0xffff, d: 1 });
  const sc = seg.length, pw = 2 ** Math.floor(Math.log2(sc)), sub = [...u16(4), ...u16(16 + sc * 8), ...u16(0), ...u16(sc * 2), ...u16(pw * 2), ...u16(Math.log2(pw)), ...u16(sc * 2 - pw * 2), ...seg.flatMap((s) => u16(s.end)), 0, 0, ...seg.flatMap((s) => u16(s.start)), ...seg.flatMap((s) => u16(s.d)), ...seg.flatMap(() => [0, 0])];
  const UP = 860, DOWN = 200, adv = Math.max(...G.map((g) => g.adv)), names = { 0: 'Drawn for the game Shooter by its own studio, 2026', 1: fam, 2: 'Regular', 3: fam + ' 2026', 4: fam, 5: 'Version 1.0', 6: fam.replace(/ /g, '') }, ns = [], nr = []; for (const [id, s] of Object.entries(names)) { const b = [...s].flatMap((c) => u16(c.charCodeAt(0))); nr.push(...u16(3), ...u16(1), ...u16(0x409), ...u16(+id), ...u16(b.length), ...u16(ns.length)); ns.push(...b); }
  const np = pairs.length, kp = 2 ** Math.floor(Math.log2(Math.max(1, np)));
  const T = {
    'OS/2': [...u16(4), ...u16(Math.round(G.reduce((a, g) => a + g.adv, 0) / G.length)), ...u16(400), ...u16(5), ...u16(0), ...u16(650), ...u16(600), ...u16(0), ...u16(75), ...u16(650), ...u16(600), ...u16(0), ...u16(350), ...u16(50), ...u16(300), ...u16(0), ...new Array(10).fill(0), ...u32(1), ...u32(0), ...u32(0), ...u32(0), 0x20, 0x20, 0x20, 0x20, ...u16(0x40), ...u16(32), ...u16(0x2019), ...u16(UP), ...u16(-DOWN), ...u16(0), ...u16(UP), ...u16(DOWN), ...u32(1), ...u32(0), ...u16(CAP), ...u16(CAP), ...u16(0), ...u16(32), ...u16(2)],
    cmap: [...u16(0), ...u16(1), ...u16(3), ...u16(1), ...u32(12), ...sub], glyf, head: [...u32(0x10000), ...u32(0x10000), ...u32(0), ...u32(0x5f0f3cf5), ...u16(3), ...u16(EM), ...new Array(16).fill(0), ...box.flatMap(u16), ...u16(0), ...u16(8), ...u16(2), ...u16(1), ...u16(0)],
    hhea: [...u32(0x10000), ...u16(UP), ...u16(-DOWN), ...u16(0), ...u16(adv), ...u16(0), ...u16(0), ...u16(adv), ...u16(1), ...u16(0), ...u16(0), ...new Array(8).fill(0), ...u16(0), ...u16(G.length)], hmtx: G.flatMap((g) => [...u16(g.adv), ...u16(g.box[0])]),
    ...(np ? { kern: [...u16(0), ...u16(1), ...u16(0), ...u16(14 + np * 6), ...u16(1), ...u16(np), ...u16(kp * 6), ...u16(Math.log2(kp)), ...u16(np * 6 - kp * 6), ...pairs.flatMap((p) => p.flatMap(u16))] } : {}),
    loca: loca.flatMap(u32), maxp: [...u32(0x10000), ...u16(G.length), ...u16(maxP), ...u16(maxC), ...u16(0), ...u16(0), ...u16(2), ...new Array(16).fill(0)], name: [...u16(0), ...u16(nr.length / 12), ...u16(6 + nr.length), ...nr, ...ns], post: [...u32(0x30000), ...u32(0), ...u16(-100), ...u16(50), ...new Array(20).fill(0)],
  };
  const keys = Object.keys(T).sort(), n = keys.length, p2 = 2 ** Math.floor(Math.log2(n)), out = [...u32(0x10000), ...u16(n), ...u16(p2 * 16), ...u16(Math.log2(p2)), ...u16(n * 16 - p2 * 16)], body = []; let at = 12 + n * 16; const sum = (a) => { let s = 0; for (let i = 0; i < a.length; i += 4) s = (s + ((a[i] << 24) | ((a[i + 1] ?? 0) << 16) | ((a[i + 2] ?? 0) << 8) | (a[i + 3] ?? 0))) >>> 0; return s; }; let head = 0;
  for (const k of keys) { const len = T[k].length, d = pad(T[k].slice()); if (k === 'head') head = at; out.push(...[...k].map((c) => c.charCodeAt(0)), ...u32(sum(d)), ...u32(at), ...u32(len)); for (const v of d) body.push(v); at += d.length; }
  const all = Uint8Array.from(out.concat(body)), fix = u32((0xb1b0afba - sum(all)) >>> 0); all.set(fix, head + 8); return { all, pairs: np, glyphs: G.length };
}
mkdirSync('out/letters', { recursive: true }); let css = '/* Our own letters, from the sign painter\'s alphabets. Made by tools/letters-font.mjs of the art studio. Virgil, AD, 2026-12-27. */\n';
for (const face of Object.keys(NAMES)) { const f = font(face), file = face.toLowerCase() + '.ttf'; writeFileSync('out/letters/' + file, f.all); css += `@font-face { font-family: '${NAMES[face]}'; src: url('./${file}') format('truetype'); font-display: block; }\n`; console.log(NAMES[face], f.all.length, 'bytes', f.glyphs, 'signs', f.pairs, 'pairs'); }
writeFileSync('out/letters/letters.css', css);
