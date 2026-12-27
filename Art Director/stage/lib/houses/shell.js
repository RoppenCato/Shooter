// A house as it is seen: the walls with a finish for every room, doors and windows with their frames, floors, ceilings,
// stairs, rails, porches, roofs. Built from the plan alone (plan.js), into chunks: `out` (what the street sees, always there),
// `core` (stairs and the halls round them), one for each floor (f0 ..), and far0 .. (dark blinds, when the rooms of that floor are not drawn).
// No three.js in here.   Virgil, AD, 2026-12-24.
import { Mesh, hex, dim } from './mesh.js';
import { cut } from './layers.js';
import { drawPiece, lampBody, sconce } from './furniture.js';

/** Paints by name. */
export const C = {
  cream: '#dccdaa', white: '#e4d9c0', dark: '#6b4a34', walnut: '#5a3a28', oak: '#a9794a', pine: '#c49a66', grey: '#a59a88', green: '#6f8468', blue: '#5b7f8e', clay: '#b07a52', iron: '#45444a', brass: '#c79d4c', ink: '#3a2a20', teal: '#3c646a', ochre: '#c79a50', sage: '#93a084', linen: '#e9dfc6', wine: '#7a4a3c', straw: '#d8c081', black: '#2e2826', weathered: '#a8957a',
};
const TRIM = { cream: '#cdbd97', white: '#d2c6ab', dark: C.dark, blue: C.blue, grey: '#8d8272', green: C.green };
const WALLS = { lime: ['plaster', '#ece0c6'], cream: ['plaster', '#e6dab8'], paperA: ['paperA'], paperB: ['paperB'], paperC: ['paperC'], news: ['news'], boards: ['boards', '#d8c6a8'], stone: ['stone', '#d9cdb8'], adobe: ['adobe'], siding: ['siding'] };
const DADO = { dark: ['panel', '#7a553a', '#6b4a34'], white: ['panel', C.cream, C.cream], green: ['bead', '#7f9474', '#7f9474'], blue: ['bead', '#7396a2', '#7396a2'], clay: ['plaster', '#b98a60', null] };
const FLOORS = { oak: ['oak'], boards: ['plank'], clay: ['clay'], tiles: ['tiles'], flags: ['flags'], deck: ['plank', '#cdbfa8'] };
const CEILS = { plaster: ['plaster', '#efe6d0'], boards: ['boards', '#a8906e'], beams: ['boards', '#b79c78'], vigas: ['boards', '#c0a27a'], tin: ['tin', '#efe4c8'] };
const CELL = 0.7; // no wall cell bigger than this: the light is told corner by corner

export function buildHouse(plan) {
  const K = plan.look, chunks = {}, M = (n) => (chunks[n] ??= new Mesh()), out = M('out'), style = K.style, trim = TRIM[K.trim] ?? (K.trim?.[0] === '#' ? K.trim : C.dark), grand = !!K.grand, rooms = plan.rooms, tintW = K.tint ? K.tint.map((v) => v * 255) : [255, 255, 255];
  const [WL, WT] = style === 'siding' ? ['siding', tintW] : [WALLS[K.wall]?.[0] ?? 'boards', (WALLS[K.wall]?.[1] ? hex(WALLS[K.wall][1]) : tintW)];
  const outer = { siding: ['siding', tintW], boards: ['boards', tintW], adobe: ['adobe', tintW], stone: ['stone', tintW] }[style] ?? ['boards', tintW];
  const shaft = /^(stairs|service|well|lobby|gallery)/, pick = (v, table) => (Array.isArray(v) ? v : table[v]), chunkOf = (r) => (r?.paint.skip ? M('none') : r?.part ? M(r.part) : r ? (shaft.test(r.name) ? M('core') : M(`f${r.floor}`)) : out);
  const roomAt = (x, y, z) => { let best = null; for (const r of rooms) if (x > r.rect[0] && x < r.rect[2] && z > r.rect[1] && z < r.rect[3] && y >= r.y - 0.02 && y < r.y + r.h + 0.45 && (!best || r.y > best.y)) best = r; return best; };
  const dadoOf = (r) => (r?.paint.dado ? pick(r.paint.dado, DADO) : null), woodOf = (r) => (!r ? trim : r.paint.wood ? r.paint.wood : r.paint.dado === 'white' ? C.cream : r.paint.dado === 'dark' ? C.dark : r.paint.dado === 'green' ? '#7f9474' : r.paint.dado === 'blue' ? '#7396a2' : r.paint.wall === 'cream' || r.paint.wall === 'paperA' ? C.cream : r.paint.wall?.startsWith('paper') ? C.dark : '#8a6a4a');

  // ---- the walls
  for (const w of K.walls) {
    const X = w.ax === 'x', pt = (u, v, q) => (X ? [u, v, q] : [q, v, u]);
    // a box on this wall: u along it, v up, q across it
    const box = (m, u0, u1, v0, v1, q0, q1, L, o) => (X ? m.box(u0, v0, q0, u1, v1, q1, L, o) : m.box(q0, v0, u0, q1, v1, u1, L, o));
    for (const s of [-1, 1]) {
      const q = w.at + (s * w.t) / 2, face = (m, u0, u1, v0, v1, L, o = {}) => { const fl = X ? s > 0 : s < 0, [a, b] = fl ? [u0, u1] : [u1, u0]; m.quad(pt(a, v0, q), pt(b, v0, q), pt(b, v1, q), pt(a, v1, q), L, { split: CELL, uv: [fl ? u0 : -u1, v0], ...o }); };
      // where the finish can change: at other rooms along the wall, at other floors up it
      const us = new Set([w.u0, w.u1]), vs = new Set([w.y0, w.y1]);
      for (const r of rooms) { for (const u of X ? [r.rect[0], r.rect[2]] : [r.rect[1], r.rect[3]]) if (u > w.u0 + 0.02 && u < w.u1 - 0.02) us.add(u); if (r.y > w.y0 + 0.1 && r.y < w.y1 - 0.1) vs.add(r.y); }
      const U = [...us].sort((a, b) => a - b), V = [...vs].sort((a, b) => a - b), near = (u, v) => { const p = pt(u, v + 0.2, q + s * 0.12); return roomAt(...p); };
      for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < U.length - 1; i++) {
        const [u0, u1, v0, v1] = [U[i], U[i + 1], V[j], V[j + 1]], r = near((u0 + u1) / 2, v0), m = chunkOf(r), H = w.holes.filter((h) => h.u1 > u0 && h.u0 < u1 && h.y1 > v0 && h.y0 < v1);
        const holes = H.map((h) => [Math.max(u0, h.u0), Math.max(v0, h.y0), Math.min(u1, h.u1), Math.min(v1, h.y1)]);
        const free = (a, b) => { let list = [[u0, u1]]; for (const h of H) if (h.y0 < b && h.y1 > a) list = list.flatMap(([p, k]) => (h.u1 <= p || h.u0 >= k ? [[p, k]] : [[p, h.u0], [h.u1, k]].filter(([c, d]) => d - c > 0.01))); return list; };
        const field = (a, b, L, o) => { for (const [x0, y0, x1, y1] of cutRects([u0, a, u1, b], holes)) face(m, x0, x1, y0, y1, L, o); };
        if (!r) { // the street's side
          if (style === 'siding' && w.y0 < 1 && w.f === 0) { for (const [a, b] of free(w.y0, w.y0 + 0.2)) box(out, a, b, w.y0 - 0.02, w.y0 + 0.2, q, q + s * 0.035, 'wood', { tint: trim }); }
          if (w.skin) field(v0, v1, w.skin[0], { tint: w.skin[1] }); else if (w.mat === 'stone' && style !== 'stone') field(v0, v1, 'stone'); else field(v0, v1, outer[0], { tint: outer[1] });
          continue;
        }
        const top = v1, wall = pick(r.paint.wall, WALLS) ?? WALLS.lime, d = dadoOf(r), dh = r.y + (r.paint.high ?? 0.95), wood = woodOf(r), paper = /paper|cream/.test(r.paint.wall ?? ''), hasTop = Math.abs(v1 - (r.y + r.h)) < 0.06, base = Math.abs(v0 - r.y) < 0.02;
        if (d && base) {
          for (const [x0, y0, x1, y1] of cutRects([u0, v0, u1, dh], holes)) face(m, x0, x1, y0, y1, d[0], { tint: d[1], uv: [(X ? s > 0 : s < 0) ? x0 : -x1, y0 - r.y] });
          if (d[2]) for (const [a, b] of free(dh - 0.05, dh + 0.05)) { box(m, a, b, dh - 0.035, dh + 0.035, q, q + s * 0.045, 'wood', { tint: d[2] }); }
          field(dh, top, wall[0], { tint: wall[1] });
        } else field(v0, top, wall[0], { tint: wall[1] });
        if (base && r.paint.wall !== 'stone' && r.paint.wall !== 'lime') for (const [a, b] of free(v0, v0 + 0.15)) box(m, a, b, v0, v0 + 0.15, q, q + s * 0.028, 'wood', { tint: wood, faces: X ? (s > 0 ? 'sew' : 'new') + 'u' : (s > 0 ? 'ens' : 'wns') + 'u' });
        if (paper && hasTop) for (const [a, b] of free(top - 0.14, top)) { box(m, a, b, top - 0.13, top, q, q + s * 0.05, 'wood', { tint: wood }); box(m, a, b, top - 0.06, top, q + s * 0.05, q + s * 0.09, 'wood', { tint: wood }); }
      }
      // round the holes, on this side
      for (const h of w.holes) {
        const r = near((h.u0 + h.u1) / 2, h.y0), m = chunkOf(r), wood = r ? woodOf(r) : trim, door = h.hole === 'door', win = h.hole === 'window', wide = r ? 0.1 : grand ? 0.15 : 0.11, d = r ? 0.03 : 0.045, qa = q, qb = q + s * d;
        if (h.kind === 'breach') { breach(m, out, w, h, s, q, X, box); continue; } if (h.kind === 'hidden') continue;
        const heavy = r ? /lime|stone/.test(r.paint.wall ?? '') : style === 'adobe' || style === 'stone';
        if (heavy) { // a thick beam over the hole, and a sill of stone
          box(m, h.u0 - 0.2, h.u1 + 0.2, h.y1, h.y1 + 0.2, q - s * 0.02, q + s * 0.045, style === 'stone' && !r ? 'wood' : 'wood', { tint: style === 'stone' ? '#6f5138' : '#83603f' });
          if (win) box(m, h.u0 - 0.1, h.u1 + 0.1, h.y0 - 0.09, h.y0, q - s * 0.05, q + s * 0.07, style === 'stone' ? 'stone' : 'wood', { tint: style === 'stone' ? '#d8cbb0' : '#83603f' });
        } else {
          const y0 = door || h.hole === 'arch' ? h.y0 : h.y0 - 0.06;
          for (const [a, b] of [[h.u0 - wide, h.u0], [h.u1, h.u1 + wide]]) box(m, a, b, y0, h.y1, qa, qb, 'wood', { tint: wood });
          box(m, h.u0 - wide - 0.02, h.u1 + wide + 0.02, h.y1, h.y1 + wide * 1.15, qa, q + s * (d + 0.012), 'wood', { tint: wood });
          if (!r || r.paint.dado) box(m, h.u0 - wide - 0.06, h.u1 + wide + 0.06, h.y1 + wide * 1.15, h.y1 + wide * 1.15 + 0.045, qa, q + s * (d + 0.05), 'wood', { tint: wood }); // a cap over it
          if (!r && grand && win && h.y1 - h.y0 > 1.5) for (const u of [h.u0 - wide * 0.5, h.u1 + wide * 0.5]) box(out, u - 0.05, u + 0.05, h.y1 - 0.02, h.y1 + wide * 1.15, qb, qb + s * 0.05, 'wood', { tint: dim(trim, 0.92) });
          if (win) { box(m, h.u0 - wide - 0.04, h.u1 + wide + 0.04, h.y0 - 0.05, h.y0, q - s * 0.03, q + s * (r ? 0.07 : 0.1), 'wood', { tint: wood }); if (r) box(m, h.u0 - wide, h.u1 + wide, h.y0 - 0.14, h.y0 - 0.05, qa, qb, 'wood', { tint: wood }); }
        }
        if (r && win && h.curtain && h.curtain !== 'none') curtains(m, h, s, q, X, r);
        if (!r && win && h.shutters) for (const e of [-1, 1]) { const u = e < 0 ? h.u0 : h.u1, hw = (h.u1 - h.u0) / 2, a = u + e * (heavy ? 0.03 : wide + 0.01), b = a + e * hw, t = TRIM[h.shutters] ?? C.blue; box(out, a, b, h.y0, h.y1, q + s * 0.02, q + s * 0.055, 'boards', { tint: dim(t, 1.5) }); for (const v of [0.18, 0.82]) box(out, a + e * 0.02, b - e * 0.02, h.y0 + (h.y1 - h.y0) * v - 0.04, h.y0 + (h.y1 - h.y0) * v + 0.04, q + s * 0.055, q + s * 0.08, 'wood', { tint: dim(t, 0.85) }); }
        if (win && !r && h.kind !== 'bars' && K.blinds !== false) { const m = M(`far${w.f}`); m.shine = 30; blind(m, h, w.at + s * (w.t / 2 - 0.05) * 0 - s * (w.t / 2 + 0.03), s, X, pt, h.curtain); m.shine = 0; }
      }
    }
    // an end that shows out of doors, at a corner where the other wall stops against this one: the house's own face goes round it
    if (w.ext) for (const e of [-1, 1]) { const u = e < 0 ? w.u0 : w.u1, p0 = w.at - w.t / 2, p1 = w.at + w.t / 2; if (K.walls.some((o) => o !== w && o.ax !== w.ax && Math.abs(o.at + (e * o.t) / 2 - u) < 0.02 && o.u0 < p0 + 0.02 && o.u1 > p1 - 0.02 && o.y0 < w.y0 + 0.1 && o.y1 > w.y1 - 0.1)) continue; if (roomAt(...pt(u + e * 0.12, w.y0 + 0.3, w.at))) continue; const fl = X ? e < 0 : e > 0, [a, b] = fl ? [p0, p1] : [p1, p0], stone = w.mat === 'stone' && style !== 'stone', end = (v0, v1, L, o) => out.quad(pt(u, v0, a), pt(u, v0, b), pt(u, v1, b), pt(u, v1, a), L, { split: CELL, uv: [fl ? p0 : -p1, v0], ...o }); if (w.skin) end(w.y0, w.y1, w.skin[0], { tint: w.skin[1] }); else end(w.y0, w.y1, stone ? 'stone' : outer[0], stone ? {} : { tint: outer[1] }); if (style === 'siding' && w.y0 < 1 && w.f === 0) box(out, Math.min(u, u + e * 0.035), Math.max(u, u + e * 0.035), w.y0 - 0.02, w.y0 + 0.2, p0, p1, 'wood', { tint: trim }); }
    // an end that stands free in a room (beside a wide stair, at an opening): a board over it from floor to ceiling
    for (const e of [-1, 1]) { const u = e < 0 ? w.u0 : w.u1, x = u + e * 0.04, y = (w.y0 + w.y1) / 2; if (K.walls.some((o) => o !== w && o.y0 < y && o.y1 > y && (o.ax === w.ax ? Math.abs(o.at - w.at) < 0.05 && x > o.u0 && x < o.u1 : Math.abs(o.at - x) < o.t / 2 + 0.03 && w.at > o.u0 - 0.05 && w.at < o.u1 + 0.05))) continue; const r = roomAt(...pt(x + e * 0.1, w.y0 + 0.3, w.at + 0.12)) ?? roomAt(...pt(x + e * 0.1, w.y0 + 0.3, w.at - 0.12)); if (!r) continue; box(chunkOf(r), Math.min(u - e * 0.09, u + e * 0.022), Math.max(u - e * 0.09, u + e * 0.022), w.y0, w.y1, w.at - w.t / 2 - 0.022, w.at + w.t / 2 + 0.022, 'wood', { tint: r ? woodOf(r) : trim, grain: 'y', split: CELL }); }
    // inside the holes: the cheeks, and what a window is made of
    for (const h of w.holes) {
      if (h.kind === 'breach') continue; const p = pt((h.u0 + h.u1) / 2, h.y0 + 0.3, w.at + w.t), p2 = pt((h.u0 + h.u1) / 2, h.y0 + 0.3, w.at - w.t), r = roomAt(...p) ?? roomAt(...p2), m = w.ext && K.style !== 'mansion' ? out : chunkOf(r), thick = w.t > 0.3, L = thick ? (style === 'stone' ? 'stone' : 'plaster') : 'wood', tint = thick ? (style === 'stone' ? tintW : '#e8d6b4') : w.ext ? trim : woodOf(r), a = w.at - w.t / 2, b = w.at + w.t / 2, e = w.ext ? 0.012 : 0.004, o = { tint, edge: false };
      if (X) { m.quad([h.u0, h.y0, b], [h.u0, h.y0, a], [h.u0, h.y1, a], [h.u0, h.y1, b], L, o); m.quad([h.u1, h.y0, a], [h.u1, h.y0, b], [h.u1, h.y1, b], [h.u1, h.y1, a], L, o); m.quad([h.u0, h.y1, a], [h.u1, h.y1, a], [h.u1, h.y1, b], [h.u0, h.y1, b], L, o); if (h.y0 > (w.y0 + 0.05)) m.quad([h.u0, h.y0, b], [h.u1, h.y0, b], [h.u1, h.y0, a], [h.u0, h.y0, a], L, o); else m.box(h.u0, h.y0 - 0.005, a - e, h.u1, h.y0 + 0.018, b + e, 'wood', { tint: C.dark, faces: 'uns' }); }
      else { m.quad([a, h.y0, h.u0], [b, h.y0, h.u0], [b, h.y1, h.u0], [a, h.y1, h.u0], L, o); m.quad([b, h.y0, h.u1], [a, h.y0, h.u1], [a, h.y1, h.u1], [b, h.y1, h.u1], L, o); m.quad([a, h.y1, h.u0], [b, h.y1, h.u0], [b, h.y1, h.u1], [a, h.y1, h.u1], L, { ...o }); if (h.y0 > (w.y0 + 0.05)) m.quad([a, h.y0, h.u1], [b, h.y0, h.u1], [b, h.y0, h.u0], [a, h.y0, h.u0], L, o); else m.box(a - e, h.y0 - 0.005, h.u0, b + e, h.y0 + 0.018, h.u1, 'wood', { tint: C.dark, faces: 'uew' }); }
      if (h.hole === 'window') { if (h.kind === 'bars') { const n = Math.max(3, Math.round((h.u1 - h.u0) / 0.14)); for (let i = 1; i < n; i++) { const u = h.u0 + ((h.u1 - h.u0) * i) / n; out.rod(pt(u, h.y0, w.at), pt(u, h.y1, w.at), 0.014, 0.014, 5, 'metal', { tint: C.iron }); } for (const v of [0.12, 0.5, 0.88]) box(out, h.u0, h.u1, h.y0 + (h.y1 - h.y0) * v - 0.02, h.y0 + (h.y1 - h.y0) * v + 0.02, w.at - 0.012, w.at + 0.012, 'metal', { tint: C.iron }); }
        else { // two sashes, the panes between their bars (the glass itself is the game's)
          const t = 0.045, bar = 0.014, mid = (h.y0 + h.y1) / 2, wide = h.u1 - h.u0, cw = w.ext ? trim : woodOf(r), z0 = w.at - 0.028, z1 = w.at + 0.028, B = (p, q, v0, v1) => box(out, p, q, v0, v1, z0, z1, 'wood', { tint: cw });
          B(h.u0, h.u0 + t, h.y0, h.y1); B(h.u1 - t, h.u1, h.y0, h.y1); B(h.u0 + t, h.u1 - t, h.y0, h.y0 + t); B(h.u0 + t, h.u1 - t, h.y1 - t, h.y1); if (h.y1 - h.y0 > 1) B(h.u0 + t, h.u1 - t, mid - 0.022, mid + 0.022); const n = wide > 1.6 ? 3 : wide > 0.9 ? 2 : 1; for (let i = 1; i < n; i++) B(h.u0 + (wide * i) / n - bar, h.u0 + (wide * i) / n + bar, h.y0 + t, h.y1 - t);
        } }
    }
  }
  // the corners of a wooden house: two boards on edge; the seam between two floors: a belt all the way round
  const shellWalls = K.walls.filter((w) => w.ext), xs = shellWalls.filter((w) => w.ax === 'z').map((w) => w.at), zs = shellWalls.filter((w) => w.ax === 'x').map((w) => w.at);
  if (K.corners !== false && (style === 'siding' || style === 'boards')) { const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), top = Math.max(...shellWalls.map((w) => w.y1)), low = Math.min(...shellWalls.map((w) => w.y0)), k = grand ? 0.2 : 0.13; for (const [x, sx] of [[x0, -1], [x1, 1]]) for (const [z, sz] of [[z0, -1], [z1, 1]]) { const cx = x + sx * 0.11, cz = z + sz * 0.11; out.box(cx - sx * k, low, cz - 0.0, cx + sx * 0.03, top, cz + sz * 0.03, 'wood', { tint: trim }); out.box(cx, low, cz - sz * k, cx + sx * 0.03, top, cz, 'wood', { tint: trim }); } }

  // where the plaster of an adobe wall has fallen and the bricks show: here and there, never twice alike
  if (style === 'adobe') shellWalls.forEach((w, k) => { const X = w.ax === 'x', s = w.at > 0 ? 1 : -1, q = w.at + (s * w.t) / 2, len = w.u1 - w.u0, R = (i) => { const v = Math.sin((k * 7 + i) * 57.31 + w.at * 3.7) * 43758.5; return v - Math.floor(v); }; let put = []; for (let i = 0; i < 14 && put.length < 3; i++) { const u = w.u0 + len * (0.07 + R(i) * 0.86), v = w.y0 + 0.3 + R(i + 45) * 2.1, a = 0.24 + R(i + 79) * 0.34, b = a * (0.45 + R(i + 11) * 0.3); if (put.some((o) => Math.abs(o - u) < 1.6) || w.holes.some((h) => u + a + 0.35 > h.u0 && u - a - 0.35 < h.u1 && v + b + 0.25 > h.y0 && v - b - 0.3 < h.y1)) continue; put.push(u); const n = 9, P = (j, g, d) => { const t = (j / n) * 6.2832, r = 0.72 + R(20 + (j % n) + i * 10) * 0.45; const uu = u + Math.cos(t) * a * r * g * (X ? s : -s), vv = v + Math.sin(t) * b * r * g; return X ? [uu, vv, q + s * d] : [q + s * d, vv, uu]; }; const mid = X ? [u, v, q + s * 0.006] : [q + s * 0.006, v, u]; for (let j = 0; j < n; j++) { const A = P(j, 1, 0.006), B = P(j + 1, 1, 0.006), T = (p) => [((X ? p[0] : p[2]) - u) / 1.2 * (X ? s : -s), (p[1] - v) / 1.2]; out.tri(mid, A, B, 'brick', { tint: '#d9b48c', uvs: [T(mid), T(A), T(B)] }); const C1 = P(j, 1.13, 0.012), D1 = P(j + 1, 1.13, 0.012); out.quad(B, A, C1, D1, 'plaster', { tint: Math.sin(((j + 0.5) / n) * 6.2832) > 0 ? '#a97f58' : '#ecd2a8' }); } } });

  // ---- floors and ceilings, room by room
  const slabs = K.slabs, holesAt = (y, up) => slabs.filter((s) => !s.porch && !s.porchroof && !s.landing && Math.abs((up ? s.y0 : s.y1) - y) < 0.06).flatMap((s) => s.holes);
  for (const r of rooms) {
    const m = chunkOf(r), [x0, z0, x1, z1] = r.rect, F = r.paint.floor ? pick(r.paint.floor, FLOORS) : null, along = x1 - x0 > z1 - z0;
    if (F) for (const [a, b, c, d] of cutRects(r.rect, holesAt(r.y, false))) m.quad([a, r.y, d], [c, r.y, d], [c, r.y, b], [a, r.y, b], F[0], { tint: F[1], split: CELL, ...(along ? { uv: [a, -d] } : { uv: [a, -d], turn: true }) });
    if (r.paint.ceil === 'none') continue; // another room over the same floor draws it
    const top = r.y + r.h, H = holesAt(top, true), S = pick(r.paint.ceil ?? 'plaster', CEILS), above = slabs.some((s) => Math.abs(s.y0 - top) < 0.4 && !s.porch && !s.porchroof && !s.landing); if (!above) continue;
    const yc = slabs.filter((s) => !s.porch && !s.porchroof && !s.landing && s.y0 > top - 0.06).reduce((v, s) => Math.min(v, s.y0), 99);
    if (yc - top > 0.45) continue;
    for (const [a, b, c, d] of cutRects(r.rect, H.concat(holesAt(yc, true)))) m.quad([a, yc, b], [c, yc, b], [c, yc, d], [a, yc, d], S[0], { tint: S[1], split: CELL, ...(along ? { uv: [a, b] } : { uv: [a, b], turn: S[0] === 'boards' }) });
    if (r.paint.ceil === 'beams' || r.paint.ceil === 'vigas' || r.paint.beams) { const L = along ? x1 - x0 : z1 - z0, n = Math.max(2, Math.round(L / (r.paint.ceil === 'vigas' ? 0.85 : 1.15))); for (let i = 0; i < n; i++) { const u = (along ? x0 : z0) + ((i + 0.5) * L) / n; if (H.concat(holesAt(yc, true)).some((h) => (along ? u > h[0] - 0.1 && u < h[2] + 0.1 && h[3] > z0 && h[1] < z1 : u > h[1] - 0.1 && u < h[3] + 0.1 && h[2] > x0 && h[0] < x1))) continue; const v = r.paint.ceil === 'vigas'; if (v) { const y = yc - 0.08; m.rod(along ? [u, y, z0] : [x0, y, u], along ? [u, y, z1] : [x1, y, u], 0.095, 0.085, 7, 'wood', { tint: '#8f6b48' }); } else if (along) m.box(u - 0.08, yc - 0.19, z0, u + 0.08, yc, z1, 'wood', { tint: r.paint.beam ?? r.paint.wood ?? '#7c5a3c', faces: 'ewd', split: CELL }); else m.box(x0, yc - 0.19, u - 0.08, x1, yc, u + 0.08, 'wood', { tint: r.paint.beam ?? r.paint.wood ?? '#7c5a3c', faces: 'nsd', split: CELL }); } }
  }
  // the ends of the roof logs of an adobe house, out through the front and the back
  if (style === 'adobe') { const y = Math.max(...rooms.map((r) => r.y + r.h)) - 0.12, x0 = Math.min(...xs), x1 = Math.max(...xs); for (let x = x0 + 0.7; x < x1 - 0.4; x += 1.05) for (const [z, s] of [[Math.min(...zs), -1], [Math.max(...zs), 1]]) { const q = z + s * 0.2; out.rod([x, y, q], [x, y + 0.01, q + s * (0.36 + out.any(0.12))], 0.095, 0.09, 7, 'wood', { tint: '#8f6b48', caps: true, capTint: '#c39c6c' }); } }

  // ---- slabs as they are seen from outside, and the edges of the holes in them
  for (const s of slabs) {
    const [x0, z0, x1, z1] = s.r, { y0, y1 } = s;
    if (s.porch) {
      for (const [a, b, c, d] of cutRects(s.r, s.holes)) { out.quad([a, y1, d], [c, y1, d], [c, y1, b], [a, y1, b], 'plank', { tint: '#cbbca2', split: 1.2, turn: c - a > d - b, uv: [a, -d] }); if (y0 > 0.6) out.quad([a, y0, b], [c, y0, b], [c, y0, d], [a, y0, d], 'boards', { tint: '#a8987e', split: 1.2, uv: [a, b] }); }
      if (y0 > 0.6) { out.box(x0 - 0.02, y0 - 0.08, z1 - 0.04, x1 + 0.02, y1 + 0.02, z1 + 0.03, 'wood', { tint: trim }); for (const [x, e] of [[x0, -1], [x1, 1]]) out.box(x - (e > 0 ? 0.04 : 0.03), y0 - 0.08, z0, x + (e > 0 ? 0.03 : 0.04), y1 + 0.02, z1, 'wood', { tint: trim }); }
      else { out.box(x0, 0, z1 - 0.02, x1, y1 - 0.035, z1, 'boards', { tint: '#b7a282', faces: 's', world: true }); out.box(x0, 0, z0, x0 + 0.02, y1 - 0.035, z1, 'boards', { tint: '#b7a282', faces: 'w', world: true }); out.box(x1 - 0.02, 0, z0, x1, y1 - 0.035, z1, 'boards', { tint: '#b7a282', faces: 'e', world: true }); out.box(x0 - 0.02, y1 - 0.045, z1 - 0.03, x1 + 0.02, y1 + 0.004, z1 + 0.025, 'wood', { tint: '#a8967a' }); }
      if (s.brackets) for (const x of [x0 + 0.25, (x0 + x1) / 2, x1 - 0.25]) { out.quad([x - 0.05, y0 - 0.75, z0], [x + 0.05, y0 - 0.75, z0], [x + 0.05, y0, z1 - 0.15], [x - 0.05, y0, z1 - 0.15], 'wood', { tint: trim, edge: true }); out.box(x - 0.05, y0 - 0.8, z0, x + 0.05, y0, z0 + 0.09, 'wood', { tint: trim }); }
    } else if (s.porchroof) {
      out.box(x0, y1 - 0.03, z0, x1, y1, z1, 'shingle', { tint: '#e9ddca', faces: 'u', world: true, edge: false, split: 1.2 }); out.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 'boards', { tint: '#a8987e', split: 1.2, uv: [x0, z0] });
      out.box(x0 - 0.02, y0 - 0.1, z1 - 0.05, x1 + 0.02, y1 + 0.012, z1 + 0.03, 'wood', { tint: trim }); for (const [x, e] of [[x0, -1], [x1, 1]]) out.box(x - (e > 0 ? 0.05 : 0.03), y0 - 0.1, z0, x + (e > 0 ? 0.03 : 0.05), y1 + 0.012, z1 - 0.05, 'wood', { tint: trim });
      for (let x = x0 + 0.55; x < x1 - 0.2; x += 1.1) out.box(x - 0.04, y0 - 0.1, z0, x + 0.04, y0, z1 - 0.05, 'wood', { tint: '#8d7558', faces: 'ewd' });
    } else if (s.landing) {
      const m = M('core'); m.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 'oak', { split: CELL, uv: [x0, -z1] }); m.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 'plaster', { tint: '#efe6d0', split: CELL }); m.box(x0, y0, z1 - 0.03, x1, y1 + 0.004, z1 + 0.02, 'wood', { tint: C.dark, faces: 'su' });
    } else {
      if (s.roof) { for (const [a, b, c, d] of cutRects(s.r, s.holes)) out.quad([a, y1, d], [c, y1, d], [c, y1, b], [a, y1, b], 'tar', { split: 1.4, uv: [a, -d], tint: style === 'adobe' ? '#f2dcbc' : undefined }); for (const [a, b, c, d] of s.holes) { const k = 0.09, h = 0.1; for (const e of [[a - k, b - k, c + k, b], [a - k, d, c + k, d + k], [a - k, b, a, d], [c, b, c + k, d]]) out.box(e[0], y1 - 0.02, e[1], e[2], y1 + h - 0.06, e[3], 'wood', { tint: C.dark }); } }
      // the sides, all the way round
      const foot = y0 < 0.02, L = foot ? (style === 'adobe' ? 'adobe' : 'stone') : style === 'adobe' ? 'adobe' : style === 'stone' ? 'stone' : 'wood', t = L === 'wood' ? trim : foot && style !== 'stone' ? '#c9baa0' : tintW, e = foot || style === 'adobe' ? 0 : 0.045, lift = L === 'wood' ? 0.02 : 0;
      if (!s.hidden) { const O = { tint: t, world: L !== 'wood', edge: L === 'wood' ? 'bt' : false, split: 2 }; out.box(x0 - e, y0 - lift, z1 - 0.01, x1 + e, y1 + lift, z1 + e, L, { ...O, faces: 'sewud' }); out.box(x0 - e, y0 - lift, z0 - e, x1 + e, y1 + lift, z0 + 0.01, L, { ...O, faces: 'newud' }); out.box(x0 - e, y0 - lift, z0, x0 + 0.01, y1 + lift, z1, L, { ...O, faces: 'wud' }); out.box(x1 - 0.01, y0 - lift, z0, x1 + e, y1 + lift, z1, L, { ...O, faces: 'eud' }); }
      for (const [a, b, c, d] of s.holes) if (!s.roof) { const m = M('core'), W = C.dark, k = 0.02; for (const [p, u] of [[[a, y0 - 0.02, b - k, c, y1, b + 0.012], 's'], [[a, y0 - 0.02, d - 0.012, c, y1, d + k], 'n']]) m.box(...p, 'wood', { tint: W, faces: u + 'd' }); for (const [p, u] of [[[a - k, y0 - 0.02, b, a + 0.012, y1, d], 'e'], [[c - 0.012, y0 - 0.02, b, c + k, y1, d], 'w']]) m.box(...p, 'wood', { tint: W, faces: u + 'd' }); }
    }
  }
  for (const f of K.flights) stairs(f.outside ? out : M('core'), f, f.outside ? trim : C.dark, grand);
  for (const q of K.rails) rail(q.y > 1 && inside(q) ? M('core') : out, q, inside(q) ? C.dark : trim);
  function inside(q) { return !!roomAt((q.x0 + q.x1) / 2, q.y + 0.1, (q.z0 + q.z1) / 2); }
  for (const l of plan.ladders) { const ins = roomAt(l.x, l.y0 + 0.5, l.z), m = ins ? chunkOf(ins) : out, y1 = l.y1 + (ins ? -0.12 : 0.95), Z = l.face === 'n' || l.face === 's', p = (a, y) => (Z ? [l.x + a, y, l.z] : [l.x, y, l.z + a]); for (const a of [-0.24, 0.24]) m.rod(p(a, l.y0), p(a, y1), 0.032, 0.028, 5, 'wood', { tint: C.pine, caps: true }); for (let y = l.y0 + 0.28; y < y1 - 0.1; y += 0.29) m.rod(p(-0.24, y), p(0.24, y), 0.02, 0.02, 5, 'wood', { tint: C.oak }); }
  for (const c of K.extra) if (c.cage) cage(M(c.part ?? 'f0'), c);
  for (const o of K.roofs) gable(out, o, outer, trim, style, plan);
  for (const s of K.solids) solid(out, M, s, { trim, style, outer, grand, roomAt, tintW });
  for (const s of K.signs) signBoard(out, s);
  // the furniture that stands still, and the lamps
  for (const p of K.pieces) { const r = roomAt(p.x, p.y + 0.3, p.z), m = r ? chunkOf(r) : out; m.push(p.x, p.y, p.z, (p.rot * Math.PI) / 180); drawPiece(m, p, r); m.pop(); }
  for (const q of K.draw ?? []) { const r = roomAt(q.x, q.y + 0.3, q.z), m = q.part ? M(q.part) : r ? chunkOf(r) : out; m.push(q.x, q.y, q.z, q.turn ?? 0); q.draw(m); m.pop(); } // what a plan draws its own way
  for (const l of plan.lamps) if (l.kind === 'lamp' && !l.unseen) { const r = roomAt(l.x, l.y - 0.4, l.z), m = r ? chunkOf(r) : out; m.push(l.x, l.y, l.z); if (l.on) sconce(m, l.on); else lampBody(m, l.hang ?? 0); m.pop(); }
  return chunks;
}

/** What is left of a square when others are cut out of it: [x0, y0, x1, y1]. */
export function cutRects(r, holes) { return holes.reduce((list, [a, b, c, d]) => list.flatMap(([x0, y0, x1, y1]) => (a >= x1 - 1e-6 || c <= x0 + 1e-6 || b >= y1 - 1e-6 || d <= y0 + 1e-6 ? [[x0, y0, x1, y1]] : [[x0, y0, Math.min(x1, Math.max(x0, a)), y1], [Math.max(x0, Math.min(x1, c)), y0, x1, y1], [Math.max(x0, a), y0, Math.min(x1, c), Math.max(y0, b)], [Math.max(x0, a), Math.min(y1, d), Math.min(x1, c), y1]].filter(([p, q, s, t]) => s - p > 0.004 && t - q > 0.004))), [r]); }

const CLOTHS = ['#d9c79c', '#7f9474', '#5f8088', '#c9a25e', '#a88a68', '#8d9aa0'];
function curtains(m, h, s, q, X, r) {
  const w = h.u1 - h.u0, k = h.curtain, over = 0.18, y1 = h.y1 + 0.1, y0 = k === 'drape' ? r.y + 0.06 : h.y0 - 0.12, gather = k === 'lace' ? 0.36 : k === 'sack' ? 0.24 : 0.29, n = 5, tint = k === 'lace' ? '#f1e8d2' : k === 'sack' ? '#cdb58a' : k === 'drape' ? { paperB: '#c9a25e', paperA: '#5f8088', paperC: '#7f9474' }[r.paint.wall] ?? '#5f8088' : CLOTHS[Math.floor(Math.abs(Math.sin(h.u0 * 7.3 + r.y * 3.1 + r.rect[0])) * CLOTHS.length)];
  const P = (u, y, d) => (X ? [u, y, q + s * d] : [q + s * d, y, u]);
  m.rod(P(h.u0 - over - 0.08, y1 + 0.03, 0.09), P(h.u1 + over + 0.08, y1 + 0.03, 0.09), 0.016, 0.016, 5, 'metal', { tint: C.brass });
  for (const e of [-1, 1]) { const u0 = e < 0 ? h.u0 - over : h.u1 + over, wide = Math.min(w * gather + over, w / 2 + over), tie = k === 'drape' || k === 'cloth', yT = y0 + (y1 - y0) * 0.36;
    const col = (i, y) => { const f = i / n, t = tie ? (y > yT ? 1 - 0.5 * ((y1 - y) / (y1 - yT)) ** 1.6 : 0.5 + 0.22 * ((yT - y) / (yT - y0))) : 1; return P(u0 - e * wide * f * t, y, i % 2 ? 0.115 : 0.055); };
    const ys = tie ? [y0, yT, yT + (y1 - yT) * 0.45, y1] : [y0, y1];
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < n; i++) { const a = col(i, ys[j]), b = col(i + 1, ys[j]), c = col(i + 1, ys[j + 1]), d = col(i, ys[j + 1]), sh = i % 2 ? 0.86 : 1.04, flip = (e < 0) === (X ? s > 0 : s < 0); const Q = flip ? [a, b, c, d] : [b, a, d, c]; m.quad(...Q, 'cloth', { tint: dim(tint, sh), turn: true }); m.quad(Q[1], Q[0], Q[3], Q[2], 'cloth', { tint: dim(tint, sh * 0.8), turn: true }); }
    if (tie) { const [a, b] = [u0 + e * 0.02, u0 - e * wide * 0.55].sort((p, k2) => p - k2); X ? m.box(a, yT - 0.035, q + s * 0.05, b, yT + 0.035, q + s * 0.13, 'cloth', { tint: dim(tint, 0.65) }) : m.box(q + s * 0.05, yT - 0.035, a, q + s * 0.13, yT + 0.035, b, 'cloth', { tint: dim(tint, 0.65) }); }
  }
}
/** What stands behind the glass while the rooms are not drawn: the dark, and the edges of the curtains. */
function blind(m, h, q, s, X, pt, curtain) { const f = (u0, u1, v0, v1, tint, d) => { const fl = X ? s > 0 : s < 0, [a, b] = fl ? [u0, u1] : [u1, u0], z = q + s * d; m.quad(pt(a, v0, z), pt(b, v0, z), pt(b, v1, z), pt(a, v1, z), 'plaster', { tint }); }; f(h.u0 - 0.02, h.u1 + 0.02, h.y0 - 0.02, h.y1 + 0.02, '#4a3a2c', 0); if (curtain && curtain !== 'none') { const w = (h.u1 - h.u0) * 0.27, t = curtain === 'lace' ? '#cfc4aa' : '#a3936f'; f(h.u0, h.u0 + w, h.y0, h.y1, t, 0.012); f(h.u1 - w, h.u1, h.y0, h.y1, t, 0.012); } }

function stairs(m, f, wood, grand) {
  // drawn as if it climbed to the north, then turned
  const turn = { n: 0, w: Math.PI / 2, s: Math.PI, e: -Math.PI / 2 }[f.dir], n = f.n, tr = f.run / n, up = f.rise / n, hw = f.width / 2, open = f.outside, tread = open ? '#c3b196' : grand ? '#a9794a' : '#b08a5c', riser = open ? null : grand ? C.cream : '#9a8160';
  m.push(f.x, f.y, f.z, turn);
  for (let i = 0; i < n; i++) { const y = (i + 1) * up, z1 = -i * tr, z0 = z1 - tr; m.box(-hw, y - 0.045, z0 - (open ? 0 : 0.002), hw, y, z1 + 0.03, 'wood', { tint: tread, grain: 'x' }); if (riser) m.quad([-hw, y - up, z1], [hw, y - up, z1], [hw, y - 0.045, z1], [-hw, y - 0.045, z1], 'wood', { tint: riser }); }
  // a runner of carpet held by brass rods
  if (grand && !open && f.width > 1.5) for (let i = 0; i < n; i++) { const y = (i + 1) * up + 0.006, z1 = -i * tr, w = 0.55; m.quad([-w, y, z1 + 0.034], [w, y, z1 + 0.034], [w, y, z1 - tr], [-w, y, z1 - tr], 'rugs2', { sub: [0.66, (i % 4) * 0.25, 1, (i % 4) * 0.25 + 0.14] }); m.quad([-w, y - up, z1 + 0.006], [w, y - up, z1 + 0.006], [w, y, z1 + 0.034], [-w, y, z1 + 0.034], 'rugs2', { sub: [0.66, (i % 4) * 0.25 + 0.14, 1, (i % 4) * 0.25 + 0.25] }); m.rod([-w - 0.04, y - up + 0.012, z1 + 0.012], [w + 0.04, y - up + 0.012, z1 + 0.012], 0.009, 0.009, 4, 'metal', { tint: C.brass }); }
  const L = Math.hypot(f.run, f.rise), sl = f.rise / f.run;
  for (const s of [-1, 1]) { const x = s * hw, a = [x, -0.16, 0.05], b = [x, f.rise - 0.16 - 0.02, -f.run], h = 0.36, p = s > 0 ? [a, b, [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]]] : [b, a, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]]]; if (a[1] + f.y < 0) for (const k of [0, 1]) p[k] = [p[k][0], Math.max(-f.y + 0.005, p[k][1]), p[k][2]]; m.quad(...p, 'wood', { tint: wood, edge: 'bt' }); const q = p.map((v) => [v[0] - s * 0.045, v[1], v[2]]); m.quad(q[1], q[0], q[3], q[2], 'wood', { tint: dim(wood, 0.85), edge: 'bt' }); }
  if (!open) m.quad([-hw, f.rise - 0.2, -f.run], [hw, f.rise - 0.2, -f.run], [hw, -0.2 + 0.0, 0], [-hw, -0.2, 0], 'bead', { tint: grand ? '#9c7350' : '#cbb693', split: 0.8, turn: true });
  for (const side of f.rail) { const x = (side === 'l' ? -1 : 1) * (hw - 0.05), H = 0.9, top = (z) => up * 0.5 - z * sl + H; m.quad([x - 0.035, top(0) + 0.03, 0], [x + 0.035, top(0) + 0.03, 0], [x + 0.035, top(-f.run) + 0.03, -f.run], [x - 0.035, top(-f.run) + 0.03, -f.run], 'wood', { tint: dim(wood, 1.12), edge: 'lr', turn: true }); for (const e of [-1, 1]) { const X = x + e * 0.035, P = [[X, top(0) - 0.03, 0], [X, top(-f.run) - 0.03, -f.run], [X, top(-f.run) + 0.03, -f.run], [X, top(0) + 0.03, 0]]; m.quad(...(e > 0 ? P : [P[1], P[0], P[3], P[2]]), 'wood', { tint: wood }); } m.quad([x + 0.035, top(0) - 0.03, 0], [x - 0.035, top(0) - 0.03, 0], [x - 0.035, top(-f.run) - 0.03, -f.run], [x + 0.035, top(-f.run) - 0.03, -f.run], 'wood', { tint: dim(wood, 0.8) });
    for (let i = 0; i < n; i++) for (const k of grand && !open ? [0.25, 0.75] : [0.5]) { const z = -(i + k) * tr, y = (i + 1) * up; m.push(x, y, z); baluster(m, top(z) - y - 0.03, grand && !open ? 'turned' : 'plain', grand && !open ? C.cream : wood); m.pop(); }
    newel(m, x, f.y > 0.05 || f.outside ? 0 : 0, 0.02, 1.12, wood); newel(m, x, f.rise - 0.05, -f.run + 0.02, 1.08, wood); }
  m.pop();
}
function newel(m, x, y, z, h, wood) { m.box(x - 0.06, y, z - 0.06, x + 0.06, y + h, z + 0.06, 'wood', { tint: wood }); m.box(x - 0.075, y + h, z - 0.075, x + 0.075, y + h + 0.03, z + 0.075, 'wood', { tint: wood }); m.lathe(x, y + h + 0.03, z, [[0.03, 0], [0.055, 0.045], [0.045, 0.09], [0, 0.11]], 6, 'wood', { tint: wood }); }
function baluster(m, h, kind, tint) { if (kind === 'plain') m.box(-0.016, 0, -0.016, 0.016, h, 0.016, 'wood', { tint, faces: 'nsew' }); else m.lathe(0, 0, 0, [[0.018, 0], [0.018, h * 0.16], [0.032, h * 0.3], [0.014, h * 0.62], [0.02, h]], 5, 'wood', { tint }); }
function rail(m, q, wood) {
  const L = Math.hypot(q.x1 - q.x0, q.z1 - q.z0), a = Math.atan2(-(q.z1 - q.z0), q.x1 - q.x0); if (L < 0.05) return;
  m.push(q.x0, q.y, q.z0, a); m.box(-0.04, 0.87, -0.045, L + 0.04, 0.96, 0.045, 'wood', { tint: dim(wood, 1.05) }); m.box(0, 0.8, -0.022, L, 0.87, 0.022, 'wood', { tint: wood, faces: 'nsd' }); m.box(0, 0.09, -0.028, L, 0.15, 0.028, 'wood', { tint: wood });
  const n = Math.max(2, Math.round(L / (q.kind === 'turned' ? 0.17 : 0.2))); for (let i = 1; i < n; i++) { m.push((L * i) / n, 0.15, 0); baluster(m, 0.65, q.kind === 'turned' ? 'turned' : 'plain', wood); m.pop(); } const k = Math.max(1, Math.round(L / 1.9)); for (let i = 0; i <= k; i++) m.box((L * i) / k - 0.05, 0, -0.05, (L * i) / k + 0.05, 0.87, 0.05, 'wood', { tint: wood, faces: 'nsew' }); m.pop();
}
/** Bars from floor to beam: rods in a frame, the flat straps where the plan has them. */
function cage(m, c) { for (const [x0, z0, x1, z1] of c.runs) { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), I = { tint: C.iron }; m.push(x0, c.y, z0, a); for (const v of [0.12, 0.95, 1.85, c.h - 0.06]) m.box(0, v - 0.03, -0.014, L, v + 0.03, 0.014, 'metal', I); const n = Math.max(1, Math.round(L / 0.13)); for (let i = 0; i <= n; i++) m.rod([(L * i) / n, 0, 0], [(L * i) / n, c.h, 0], 0.015, 0.015, 5, 'metal', I); for (const x of [0, L]) m.box(x - 0.03, 0, -0.03, x + 0.03, c.h, 0.03, 'metal', I); m.pop(); } }

function gable(m, o, outer, trim, style, plan) {
  const [x0, z0, x1, z1] = o.r, X = o.ridge === 'x', y = o.y - 0.03, top = o.y + o.rise + 0.06, t = 0.09, [a0, a1, b0, b1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1], mid = (b0 + b1) / 2, P = (a, yy, b) => (X ? [a, yy, b] : [b, yy, a]);
  for (const s of [-1, 1]) { const b = s < 0 ? b0 : b1, fl = X ? s > 0 : s < 0, Q = (p, q, r, k) => (fl ? [p, q, r, k] : [q, p, k, r]); m.quad(...Q(P(a0, y, b), P(a1, y, b), P(a1, top, mid), P(a0, top, mid)), 'shingle', { split: 1.4 }); m.quad(...Q(P(a1, y - t, b), P(a0, y - t, b), P(a0, top - t, mid), P(a1, top - t, mid)), 'boards', { tint: '#a8987e', split: 1.6 });
    m.quad(...Q(P(a0, y - t - 0.04, b), P(a1, y - t - 0.04, b), P(a1, y + 0.01, b), P(a0, y + 0.01, b)), 'wood', { tint: trim, edge: 'bt' });
    for (const [a, e] of [[a0, -1], [a1, 1]]) { const A = a + e * 0.02, out = (e > 0) === (X ? s > 0 : s < 0), R = [P(A, y - 0.17, b), P(A, top - 0.17 - 0.03, mid), P(A, top + 0.03, mid), P(A, y + 0.03, b)]; m.quad(...(out ? R : [R[1], R[0], R[3], R[2]]), 'wood', { tint: trim, edge: 'bt' }); } }
  m.quad(...((r) => (X ? r : r.reverse()))([P(a0, top + 0.015, mid + 0.1), P(a1, top + 0.015, mid + 0.1), P(a1, top + 0.03, mid - 0.1), P(a0, top + 0.03, mid - 0.1)]), 'wood', { tint: '#7d6248', edge: true });
  // the ends under the slopes, with a small vent
  const over = X ? 0.5 : 0.45, w0 = b0 + 0.42, w1 = b1 - 0.42, hy = o.y - 0.02, slope = (top - y) / (mid - b0); for (const [a, e] of [[a0 + over, -1], [a1 - over, 1]]) { const yy = (b) => y + (b < mid ? b - b0 : b1 - b) * slope - t, fl = X ? e > 0 : e < 0, n = 6; for (let i = 0; i < n; i++) { const p = w0 + ((w1 - w0) * i) / n, q = w0 + ((w1 - w0) * (i + 1)) / n, R = [P(a, hy, p), P(a, hy, q), P(a, yy(q), q), P(a, yy(p), p)], ok = X ? e < 0 : e > 0, U = ok ? R : [R[1], R[0], R[3], R[2]], uv = ok ? [p, hy] : [-q, hy], L = outer[0], M2 = (u, v) => [u, v]; m.quad(...U, L === 'adobe' ? 'siding' : L === 'stone' ? 'boards' : L, { tint: L === 'stone' ? '#cbb795' : outer[1], uv }); }
    m.push(...P(a + e * 0.03, hy + o.rise * 0.42, mid), X ? (e > 0 ? Math.PI / 2 : -Math.PI / 2) : e > 0 ? 0 : Math.PI); m.box(-0.3, -0.3, -0.03, 0.3, 0.3, 0.03, 'wood', { tint: trim }); for (let i = 0; i < 4; i++) m.box(-0.23, -0.22 + i * 0.12, 0.02, 0.23, -0.15 + i * 0.12, 0.05, 'wood', { tint: '#5d4a3a' }); m.pop(); }
  // a board along the top of each long wall, up to the roof: without it the sky shows between them
  for (const s of [-1, 1]) { const b = s < 0 ? w0 : w1, c = b - s * 0.14, A = P(a0 + over, hy - 0.18, Math.min(b, c)), B = P(a1 - over, y + 0.42 * slope - t + 0.02, Math.max(b, c)), f = X ? (s < 0 ? 'nd' : 'sd') : s < 0 ? 'wd' : 'ed'; m.box(...A, ...B, 'wood', { tint: trim, faces: f }); }
  for (const [x, z] of o.chimneys ?? []) { const base = o.y - 0.1, h = o.rise + 1.0; m.box(x - 0.36, base, z - 0.3, x + 0.36, base + h, z + 0.3, 'brick', { edge: false, world: true, faces: 'nsew' }); m.box(x - 0.44, base + h, z - 0.38, x + 0.44, base + h + 0.12, z + 0.38, 'brick', { world: true, edge: false }); m.box(x - 0.26, base + h + 0.12, z - 0.2, x + 0.26, base + h + 0.16, z + 0.2, 'plaster', { tint: '#4a3f38' }); }
}

function solid(out, M, s, k) {
  const [x0, y0, z0, x1, y1, z1] = s.b, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = y1 - y0, w = x1 - x0, T = k.trim;
  if (s.skin === 'post' || s.skin === 'turned') { const r = w / 2; if (s.skin === 'post') { out.box(x0, y0, z0, x1, y1, z1, 'wood', { tint: k.style === 'siding' ? T : '#7d6248', faces: 'nsew' }); out.box(x0 - 0.03, y0, z0 - 0.03, x1 + 0.03, y0 + 0.16, z1 + 0.03, 'wood', { tint: k.style === 'siding' ? T : '#6b5440' }); for (const e of [-1, 1]) { const a = [cx + e * r * 0.9, y1 - 0.5, cz], b = [cx + e * 0.5, y1 - 0.02, cz]; out.rod(a, b, 0.045, 0.045, 4, 'wood', { tint: k.style === 'siding' ? T : '#7d6248' }); } }
    else { out.box(x0, y0, z0, x1, y0 + 0.75, z1, 'wood', { tint: T }); out.lathe(cx, y0 + 0.75, cz, [[r, 0], [r * 0.62, 0.06], [r * 0.95, 0.16], [r * 0.8, 0.3], [r * 0.62, h - 1.45], [r * 0.9, h - 1.37], [r * 0.66, h - 1.3], [r, h - 1.2]], 8, 'wood', { tint: T }); out.box(x0, y1 - 0.45, z0, x1, y1, z1, 'wood', { tint: T, faces: 'nsewd' });
      for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const a0 = (i / 4) * (Math.PI / 2), a1 = ((i + 1) / 4) * (Math.PI / 2), R = 0.55, p = (a) => [cx + e * (r + R - R * Math.cos(a)), y1 - 0.12 - R + R * Math.sin(a)], [ax, ay] = p(a0), [bx, by] = p(a1); out.rod([ax, ay, cz], [bx, by, cz], 0.035, 0.035, 4, 'wood', { tint: T }); } } return; }
  if (s.skin === 'column') { const m = M('core'), r = w / 2, W = C.dark, cr = C.cream; m.box(x0, y0, z0, x1, y0 + 0.9, z1, 'panel', { tint: '#7a553a', edge: true }); m.box(x0 - 0.03, y0, z0 - 0.03, x1 + 0.03, y0 + 0.14, z1 + 0.03, 'wood', { tint: W }); m.box(x0 - 0.03, y0 + 0.88, z0 - 0.03, x1 + 0.03, y0 + 0.95, z1 + 0.03, 'wood', { tint: W }); m.lathe(cx, y0 + 0.95, cz, [[r, 0], [r, 0.05], [r * 0.82, 0.1], [r * 0.7, h - 1.5], [r * 0.82, h - 1.46], [r * 0.72, h - 1.4], [r * 1.1, h - 1.2]], 10, 'wood', { tint: cr }); m.box(x0 - 0.05, y1 - 0.25, z0 - 0.05, x1 + 0.05, y1, z1 + 0.05, 'wood', { tint: cr }); return; }
  if (s.skin === 'chimney') { out.box(x0, y0, z0, x1, y1 - 0.16, z1, 'brick', { world: true, edge: false }); out.box(x0 - 0.07, y1 - 0.3, z0 - 0.07, x1 + 0.07, y1 - 0.16, z1 + 0.07, 'brick', { world: true, edge: false }); for (const x of [cx - w * 0.24, cx + w * 0.24]) out.lathe(x, y1 - 0.16, cz, [[0.13, 0], [0.11, 0.3], [0.14, 0.36]], 7, 'plaster', { tint: '#b98a60', cap: true, capTint: '#3a2f2a' }); return; }
  if (s.skin === 'tank') { const r = w / 2 - 0.05; for (const a of [-1, 1]) for (const b of [-1, 1]) out.box(cx + a * r * 0.7 - 0.09, y0, cz + b * r * 0.7 - 0.09, cx + a * r * 0.7 + 0.09, y0 + 0.5, cz + b * r * 0.7 + 0.09, 'wood', { tint: '#7d6248' }); out.lathe(cx, y0 + 0.5, cz, [[r, 0], [r * 0.96, h - 0.5]], 12, 'boards', { smooth: false, foot: true, turn: false }); for (const v of [0.2, 0.75, 1.3]) out.lathe(cx, y0 + 0.5 + v, cz, [[r + 0.015, 0], [r + 0.012, 0.07]], 12, 'metal', { tint: C.iron, smooth: false }); out.lathe(cx, y0 + h, cz, [[r * 1.12, 0], [0, 0.75]], 12, 'shingle', { smooth: false, foot: true }); return; }
  if (s.skin === 'falsefront') { out.box(x0, y0, z0, x1, y1, z1, 'siding', { tint: k.outer[1], world: true, edge: false, faces: 'nsew' }); cornice(out, x0, x1, y1, z0, z1, T, 0.75); return; }
  if (s.skin === 'crown') { out.box(x0, y0, z0, x1, y1, z1, 'siding', { tint: k.outer[1], world: true, edge: false, faces: 'nsew' }); cornice(out, x0, x1, y1, z0, z1, T, 1); const n = 10, R = w * 0.3, H = 0.75; for (let i = 0; i < n; i++) { const a = Math.PI * (i / n), b = Math.PI * ((i + 1) / n), p = [cx + R * Math.cos(a), y1 + 0.12 + H * Math.sin(a)], q = [cx + R * Math.cos(b), y1 + 0.12 + H * Math.sin(b)]; out.tri([cx, y1 + 0.12, z1], [p[0], p[1], z1], [q[0], q[1], z1], 'siding', { tint: k.outer[1] }); out.tri([cx, y1 + 0.12, z0], [q[0], q[1], z0], [p[0], p[1], z0], 'siding', { tint: k.outer[1] }); out.quad([p[0], p[1], z1 + 0.12], [p[0], p[1], z0 - 0.02], [q[0], q[1], z0 - 0.02], [q[0], q[1], z1 + 0.12], 'wood', { tint: T }); const g = (r) => [cx + (p[0] - cx) * r, y1 + 0.12 + (p[1] - y1 - 0.12) * r], f = (r) => [cx + (q[0] - cx) * r, y1 + 0.12 + (q[1] - y1 - 0.12) * r]; out.quad([...g(0.86), z1 + 0.12], [...g(1), z1 + 0.12], [...f(1), z1 + 0.12], [...f(0.86), z1 + 0.12], 'wood', { tint: T }); out.quad([...f(0.86), z1], [...f(0.86), z1 + 0.12], [...g(0.86), z1 + 0.12], [...g(0.86), z1], 'wood', { tint: dim(T, 0.8) }); } out.lathe(cx, y1 + 0.4, z1 + 0.02, [[0.0, 0], [0.2, 0.02]], 10, 'wood', { tint: T }); for (const x of [x0 + 0.18, x1 - 0.18]) out.lathe(x, y1 + 0.12, cz, [[0.13, 0], [0.13, 0.08], [0.05, 0.14], [0.14, 0.32], [0.1, 0.44], [0, 0.6]], 8, 'wood', { tint: T }); return; }
  if (s.skin === 'parapet' || s.skin === 'adobe') { const L = k.outer[0], front = z1 > 3 && x1 - x0 > 3 && k.style === 'siding'; out.box(x0, y0, z0, x1, y1, z1, L, { tint: k.outer[1], world: true, edge: false, faces: 'nsew', split: 2 }); const cap = k.style === 'adobe' ? 0 : 0.05; if (front) cornice(out, x0, x1, y1, z0, z1, T, 1); else out.box(x0 - cap, y1 - (cap ? 0.02 : 0), z0 - cap, x1 + cap, y1 + (cap ? 0.05 : 0.001), z1 + cap, k.style === 'siding' ? 'wood' : L, { tint: k.style === 'siding' ? T : k.outer[1], edge: k.style !== 'adobe' }); return; }
  out.box(x0, y0, z0, x1, y1, z1, 'wood', { tint: T });
}
/** The big shelf of trim along the top of a front, on small brackets. */
function cornice(m, x0, x1, y, z0, z1, T, k = 1) { m.box(x0 - 0.05, y - 0.1 * k, z0 - 0.03, x1 + 0.05, y, z1 + 0.12 * k, 'wood', { tint: T }); m.box(x0 - 0.1, y, z0 - 0.05, x1 + 0.1, y + 0.1 * k, z1 + 0.24 * k, 'wood', { tint: T }); m.box(x0 - 0.02, y - 0.42 * k, z1, x1 + 0.02, y - 0.35 * k, z1 + 0.05, 'wood', { tint: T }); const n = Math.max(2, Math.round((x1 - x0) / 0.62)); for (let i = 0; i <= n; i++) { const x = x0 + 0.08 + ((x1 - x0 - 0.16) * i) / n; m.quad([x - 0.05, y - 0.38 * k, z1 + 0.012], [x + 0.05, y - 0.38 * k, z1 + 0.012], [x + 0.05, y - 0.1 * k, z1 + 0.11 * k], [x - 0.05, y - 0.1 * k, z1 + 0.11 * k], 'wood', { tint: dim(T, 0.95), edge: true }); for (const e of [-1, 1]) { const X = x + e * 0.05, P = [[X, y - 0.38 * k, z1], [X, y - 0.1 * k, z1 + 0.11 * k], [X, y - 0.1 * k, z1]]; m.tri(...(e > 0 ? [P[0], P[2], P[1]].reverse() : [P[0], P[1], P[2]].reverse()), 'wood', { tint: dim(T, 0.8) }); } } }

/** A hole broken through a stone wall: ragged stones round it, and what fell out lying at its foot. */
function breach(m, out, w, h, s, q, X, box) {
  const R = (i) => { const v = Math.sin(i * 91.7 + s * 3.1 + h.u0) * 43758.5; return v - Math.floor(v); }, inn = 0.02; let i = 0;
  for (let y = h.y0; y < h.y1 - 0.05; y += 0.24) for (const e of [-1, 1]) { i += 1; const d = 0.03 + R(i) * 0.24 + (y > h.y1 - 0.5 ? 0.16 : 0), u = e < 0 ? h.u0 : h.u1; box(m, u + e * 0.12, u - e * d, y, Math.min(h.y1, y + 0.21 + R(i + 9) * 0.05), w.at, q - s * inn - s * R(i + 4) * 0.06, 'stone', { tint: ['#e2d3b6', '#c9b99c', '#d8c8a8'][i % 3], edge: true }); }
  for (let u = h.u0; u < h.u1 - 0.05; u += 0.3) { i += 1; box(m, u, Math.min(h.u1, u + 0.27), h.y1 - 0.03 - R(i) * 0.26, h.y1 + 0.1, w.at, q - s * inn - s * R(i + 2) * 0.05, 'stone', { tint: '#d8c8a8', edge: true }); }
  for (let k = 0; k < 9; k++) { const u = h.u0 + R(k + 40) * (h.u1 - h.u0) * 1.5 - 0.3, z = q + s * (0.15 + R(k + 60) * (s > 0 === (w.at > 0) ? 1.1 : 0.6)), a = 0.07 + R(k + 80) * 0.11, y = (w.at > 0) === (s > 0) ? 0 : h.y0, p = X ? [u, y, z] : [z, y, u]; m.push(p[0], p[1], p[2], R(k) * 3); m.box(-a, 0, -a * 0.7, a, a * 1.1, a * 0.7, 'stone', { tint: '#d8c8a8', edge: true }); m.pop(); }
}
/** A plain board where a sign hangs; the lettering is laid on it by signs.js. */
function signBoard(m, s) { const turn = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[s.face]; m.push(s.x, s.y, s.z, turn); m.box(-s.w / 2, -s.h / 2, -0.03, s.w / 2, s.h / 2, 0.03, 'wood', { tint: '#3d5a5c' }); for (const e of [-1, 1]) { m.box(-s.w / 2 - 0.05, e * (s.h / 2) - 0.035, -0.03, s.w / 2 + 0.05, e * (s.h / 2) + 0.035, 0.06, 'wood', { tint: C.cream }); m.box(e * (s.w / 2) - 0.035, -s.h / 2, -0.03, e * (s.w / 2) + 0.035, s.h / 2, 0.06, 'wood', { tint: C.cream }); } m.pop(); }
