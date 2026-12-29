// Walls of rock on land that climbs: the canyon road of the mountain hotel, the valley of the drowned town. The same hand as the gulches' walls
// (cliffs.js): beds of hard and soft stone at one height through the whole level, cracks that split them into blocks, dark under every ledge, drips.
// Here the foot of a wall climbs with the road, so the beds are cut by it, one after the other, as they are where a road is cut into a mountain.
//   buildWalls(batch, { walls, sky, seed })   from the land's own picture (src/view/mountain.js), in place of its plain walls
//     walls: [{ a: [x, z], b: [x, z], n: [nx, nz], lo: [ya, yb], hi: [ya, yb], edge: [[x, y, z], [x, y, z]], walked, on }]
//       a piece of wall from a to b, its face towards n, its foot and its top at both ends, the edge of the land over it, does one walk before it; on: [at a, at b], whether rock of another hand runs on there
//     sky(x, y, z): how much of the sky a place sees
//     sun: { azimuth } as in look.json; the sides of blocks on a wall that looks away from it catch none of it
//     stone: { hard, soft, shale }, colours for another kind of rock (then without the desert's dark drips); old: false, no old signs on it; back: how far at most the stone lies behind the line (m); afterwards buildWalls.rims has the crown of every wall, point by point
//     calm: [from, to], heights between which nothing stands out: where water rises and he swims along the wall, a ledge would look like a way out
//   fallen(batch, x, y, z, r, sky, squash, turned)   a block that fell from it, r half its width, lying at (x, y, z); caught between two walls, too
// The paint is assets/models/land/bedrock.webp (tools/bedrock.py in the studio), 7 metres a square; the material's name in the batch is `bedrock`.
// Wade, GD's rules have a smooth wall there. Up to 2.4 m over the ground nothing stands out more than 10 cm or lies back more than 18, so nothing looks
// like a step; the ledges are over his head.   Virgil, AD, 2026-12-29.
import { rockHand } from './cliffs.js';
import { block } from './rocks.js';
import { dice } from './leaf.js';
const { min, max, abs, floor, hypot } = Math, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const some = (a, b = 0, c = 0) => { let h = (Math.imul(floor(a) | 0, 374761393) ^ Math.imul(floor(b) | 0, 668265263) ^ Math.imul(floor(c) | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const soft = (x, z, s = 0) => { const i = floor(x), j = floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(some(i, j, s), some(i + 1, j, s), a), mix(some(i, j + 1, s), some(i + 1, j + 1, s), a), b); };

// The colours of the beds, over the paint's own: cream for the hard ones, rose, clay and mauve for the soft.
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c < 0.04 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }), BASE = lin('#c0b0a4'), over = (h) => lin(h).map((v, i) => v / BASE[i]);
let HARD = ['#dfb88f', '#e8caa2', '#d4a07a', '#cf9474'].map(over), SOFT = ['#c4866a', '#b57766', '#c98e70', '#a96f66', '#cf9a78', '#b27a72', '#bd8266'].map(over), SHALE = ['#87595a', '#7b5560'].map(over);
const DESERT = { HARD, SOFT, SHALE }; // the stone of a level that names none
const S = 7; // metres a square of the paint

/** The beds from the lowest up: { y0, y1, out: how far it stands out over his head, rough, tint over the rock's own paint, hard }. */
function bedsOf(lo, hi, seed, high) { // over `high` they grow thicker: seen from so far below, thin ones crowd into stripes
  const L = []; let y = lo - 4, k = 0; while (y < hi + 3) { const r = (c) => some(k, seed, c), hard = k % 2 === 1, shale = !hard && r(1) < 0.22, big = 1 + 0.9 * clamp((y - high) / 9), h = (hard ? 0.42 + 0.5 * r(2) : shale ? 0.3 + 0.25 * r(2) : 1.3 + 2.1 * r(2)) * big, v = 0.92 + 0.16 * r(4);
    L.push({ y0: y, y1: y + h, hard, out: hard ? 0.24 + 0.26 * r(3) : shale ? -0.42 : -0.12 - 0.42 * r(3), rough: hard ? 0.22 + 0.14 * r(5) : shale ? 0.15 : 0.42 + 0.25 * r(5), tint: (hard ? HARD : shale ? SHALE : SOFT)[floor(r(6) * (hard ? 3.99 : shale ? 1.99 : 6.99))].map((q) => q * v) }); y += h; k++; }
  return L;
}
const lift = (x, z) => 1.1 * (soft(x * 0.04 + 3, z * 0.04 + 8, 5) - 0.5); // the beds are not quite level

export function buildWalls(batch, { walls, sky, seed = 1, calm = null, sun = null, name = 'bedrock', stone: own_ = null, old = true, back: back_ = 1.9 }) {
  ({ HARD, SOFT, SHALE } = own_ ? { HARD: own_.hard.map(over), SOFT: own_.soft.map(over), SHALE: own_.shale.map(over) } : DESERT); buildWalls.rims = [];
  if (!walls.length) return 0; let n = 0, du = 0, dv = 0, see = 1, face = null; const square = (x, z) => batch.part(`${name}@${floor(x / 48)}/${floor(z / 48)}`);
  const tri = (a, b, c, ta, tb, tc) => { // each corner: [x, y, z, how much sky]
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...N); if (l < 1e-4) return; n++; if (face && (face[2] || abs(N[1]) < 0.6 * l)) { N[0] = face[0] * 0.97 * l; N[1] = -0.24 * l; N[2] = face[1] * 0.97 * l; } const P = square((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3);
    const ax = abs(N[0]), ay = abs(N[1]), az = abs(N[2]); for (const [q, t] of [[a, ta], [b, tb], [c, tc]]) { P.pos.push(q[0], q[1], q[2]); P.nor.push(N[0] / l, N[1] / l, N[2] / l); if (ay > ax && ay > az) P.uv.push(q[0] / S, q[2] / S); else P.uv.push((ax >= az ? q[2] : q[0]) / S + du, q[1] / S + dv); P.col.push(t[0], t[1], t[2]); P.sky.push(min(1, (q[3] ?? 1) * see)); }
  };
  const { drips, plate, sign, stone, roots } = rockHand(tri), sx = sun ? Math.sin(sun.azimuth * Math.PI / 180) : 0, sz = sun ? -Math.cos(sun.azimuth * Math.PI / 180) : 0, away = (x, z) => sun && x * sx + z * sz < 0.04;
  // the pieces in their order, so that the wall runs on: along u, with n to its right hand
  const at = (p) => `${p[0].toFixed(2)}/${p[1].toFixed(2)}`, D = walls.map((w) => { const u = [w.n[1], -w.n[0]], along = (w.b[0] - w.a[0]) * u[0] + (w.b[1] - w.a[1]) * u[1] > 0; return along ? { ...w, u } : { ...w, u, a: w.b, b: w.a, lo: [w.lo[1], w.lo[0]], hi: [w.hi[1], w.hi[0]], edge: [w.edge[1], w.edge[0]], on: [w.on?.[1], w.on?.[0]] }; });
  const from = new Map(), into = new Map(); for (const w of D) { (from.get(at(w.a)) ?? from.set(at(w.a), []).get(at(w.a))).push(w); (into.get(at(w.b)) ?? into.set(at(w.b), []).get(at(w.b))).push(w); }
  const fits = (w, q) => abs(q.lo[0] - w.lo[1]) < 2.2 || w.walked === q.walked; // where three meet (one goes on a storey higher), the two that stand on one ground belong together (Wade, GD)
  const next = (w) => { const L = (from.get(at(w.b)) ?? []).filter((q) => fits(w, q)); return L.length === 1 && into.get(at(w.b)).filter((q) => fits(q, L[0])).length === 1 ? L[0] : null; };
  const has = new Set(D.map(next).filter(Boolean)), left = new Set(D), chains = []; const run = (w) => { const C = []; while (w && left.has(w)) { left.delete(w); C.push(w); w = next(w); } chains.push({ list: C, ring: w === C[0] && C.length > 3 }); };
  for (const w of D) if (!has.has(w)) run(w); for (const w of D) if (left.has(w)) run(w);
  const lowest = min(...D.flatMap((w) => w.lo)), highest = max(...D.flatMap((w) => w.hi)), ground = max(...D.map((w) => (w.walked ? min(...w.lo) : -99))), beds = bedsOf(lowest, highest, seed, ground + 4), low0 = beds[0].y0, signs = []; buildWalls.beds = beds; buildWalls.signs = signs;

  const slim = (w) => { const x = (w.a[0] + w.b[0]) / 2, z = (w.a[1] + w.b[1]) / 2; return D.some((o) => { if (o.n[0] * w.n[0] + o.n[1] * w.n[1] > -0.5) return false; const X = (o.a[0] + o.b[0]) / 2 - x, Z = (o.a[1] + o.b[1]) / 2 - z, back = -(X * w.n[0] + Z * w.n[1]); return back > 0 && back < 2.6 && abs(X * w.u[0] + Z * w.u[1]) < 1.6; }); }; // rock so thin that a sheet a metre in would come out behind
  for (const { list, ring } of chains) {
    const s0 = []; let L = 0; for (const w of list) { s0.push(L); w.len = hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); L += w.len; } if (L < 0.6) continue;
    let hint = 0; const read = (s) => { while (hint < list.length - 1 && s > s0[hint] + list[hint].len + 1e-6) hint++; while (hint > 0 && s < s0[hint] - 1e-6) hint--; const w = list[hint], t = clamp((s - s0[hint]) / w.len), e = [0, 1, 2].map((k) => mix(w.edge[0][k], w.edge[1][k], t)); return { w, x: mix(w.a[0], w.b[0], t), z: mix(w.a[1], w.b[1], t), lo: mix(w.lo[0], w.lo[1], t), hi: mix(w.hi[0], w.hi[1], t), e, s }; };
    // the straight sides between the turns, each split into blocks; two columns at a split, so that a crack can lie between them
    const turns = [0]; list.forEach((w, i) => { if (i && (w.n[0] !== list[i - 1].n[0] || w.n[1] !== list[i - 1].n[1])) turns.push(s0[i]); }); turns.push(L); const cols = [];
    for (let q = 0; q < turns.length - 1; q++) {
      const A = turns[q], B = turns[q + 1], mid = read((A + B) / 2).w, prev = q ? read(A - 0.01).w : ring ? list[list.length - 1] : null, len = B - A, r = (s, c) => { const p = read(s); return some(floor(p.x * 13 + p.lo), floor(p.z * 13), c); };
      const put = (s, block, more = {}) => cols.push({ ...read(clamp(s, A + 0.002, B - 0.002)), nx: mid.n[0], nz: mid.n[1], ux: mid.u[0], uz: mid.u[1], block, jog: 0, ...more });
      if (prev) { const p = read(A + 0.002), bow = 1 + prev.n[0] * mid.n[0] + prev.n[1] * mid.n[1] /* a wall may turn by any angle, not only square */, into_ = prev.n[0] * mid.u[0] + prev.n[1] * mid.u[1] > 0; cols.push({ ...p, nx: (prev.n[0] + mid.n[0]) / bow, nz: (prev.n[1] + mid.n[1]) / bow, ux: 0, uz: 0, block: some(p.x, p.z, 7), jog: 0, turn: into_ ? 'in' : 'out' }); } else put(A, 0.5, { end: list[0].on?.[0] ? -1 : -0.01 });
      const cuts = []; for (let t = 1.2 + 1.4 * r(A + 0.3, 1); t < len - 1.3;) { cuts.push(t); t += 2.2 + 4.2 * r(A + t, 2) ** 1.3; } const E = [min(0.5, len * 0.3), ...cuts, len - min(0.5, len * 0.3)];
      for (let i = 0; i < E.length - 1; i++) {
        const a = A + E[i], b = A + E[i + 1], v = r(a, 3), g = 0.05 + 0.16 * r(a, 4) ** 2, jog = (k) => (k > 0 && k < E.length - 1 ? 1 + floor(r(A + E[k], 13) * 9999) : 0);
        put(a + g, v, { jog: jog(i) }); if (b - a > 2.8) put(mix(a, b, 0.35 + 0.3 * v), (v * 1.7 + 0.31) % 1); put(b - g, (v + 0.24 * (r(b, 9) - 0.5) + 1) % 1, { jog: jog(i + 1) });
        if (i < E.length - 2) { const y0 = read(b).lo + 9 * r(b, 5) ** 2 - 1; put(b, v, { jog: jog(i + 1), wide: 0.5 + 0.5 * r(b, 6), y0, y1: y0 + 3 + 9 * r(b, 8) }); }
      }
      if (q === turns.length - 2 && !ring) put(B, 0.5, { end: list[list.length - 1].on?.[1] ? 1 : 0.01 });
      // the curtain: a plain sheet a metre inside the mountain, its back to him. The sun's shadows only count from 28 centimetres behind what throws them, so a
      // crack, a plate or the ground at the foot of a wall in the shade had a line of sun on it; now the mountain itself keeps it off.
      const after = q < turns.length - 2 ? read(B + 0.01).w : ring ? list[0] : null, bend = (w, sign) => (!w ? ((sign > 0 ? list[0].on?.[0] : list[list.length - 1].on?.[1]) ? 3 : -0.3) : (w.n[0] * mid.u[0] + w.n[1] * mid.u[1]) * sign > 0 ? 1 : -1.1), a0 = A - bend(prev, 1), b0 = B + bend(after, -1);
      list.forEach((w, i) => { if (s0[i] < A - 0.01 || s0[i] > B - 0.01 || slim(w)) return; const p = max(s0[i] <= A + 0.01 ? a0 : s0[i], a0), e = min(s0[i] + w.len >= B - 0.01 ? b0 : s0[i] + w.len, b0); if (e - p < 0.1) return;
        const spot = (s, y) => [w.a[0] + mid.u[0] * (s - s0[i]) - mid.n[0], y, w.a[1] + mid.u[1] * (s - s0[i]) - mid.n[1], 0.3], hi = min(w.hi[0], w.hi[1]) - 1.2, lo = min(w.lo[0], w.lo[1]) - 0.6; if (hi - lo < 1) return; const t = [0.4, 0.3, 0.3]; tri(spot(p, lo), spot(e, hi), spot(e, lo), t, t, t); tri(spot(p, lo), spot(p, hi), spot(e, hi), t, t, t); });
    }
    // the rows: the foot, then of each bed its under edge, its middle when it is thick, and its lip
    const F = min(...cols.map((c) => c.lo)), H = max(...cols.map((c) => c.hi)), rows = [{ foot: true, y: -99, b: beds[0] }]; beds.forEach((b, l) => { if (b.y1 < F - 0.8 || b.y0 > H + 0.8) return; rows.push({ y: b.y0 + 0.02, b, l, low: true }); const h = b.y1 - b.y0; if (h > 1.2 && b.y0 < ground + 9) rows.push({ y: b.y0 + h * 0.5, b, l, mid: true }); rows.push({ y: b.y1, b, l, high: true }); }); rows.push({ rim: true, y: 999, b: rows[rows.length - 1].b, l: rows[rows.length - 1].l });
    for (const c of cols) c.sky = [0.4, 2.2, 6].map((t) => sky(c.x + c.nx * 0.5, min(c.lo + t, c.hi), c.z + c.nz * 0.5));
    const light = (c, t) => (t < 2.2 ? mix(c.sky[0], c.sky[1], clamp((t - 0.4) / 1.8)) : mix(c.sky[1], max(c.sky[2], 0.55), clamp((t - 2.2) / 7)));
    const ROOT = rows[0], RIM = rows[rows.length - 1], place = (c, r) => { // a bed that lies under the ground here, or over the top, is folded onto the foot or the rim
      const { b } = r, crown = c.hi + 0.9 * (soft(c.x * 0.3, c.z * 0.3, 6) - 0.6) + 0.5 * (c.block - 0.5), raw = r.foot ? c.lo - 0.05 : r.rim ? crown : r.y + lift(c.x, c.z) + 0.10 * (some(c.x * 9, c.z * 9, r.l) - 0.5); if (!r.foot && !r.rim) { if (raw < c.lo + 0.07) return place(c, ROOT); if (raw > crown - 0.07) return place(c, RIM); } const y = clamp(raw, c.lo + (r.foot ? -0.05 : 0.04), max(crown, c.lo + 0.3)), t = y - c.lo, open = c.wide && y > c.y0 && y < c.y1 ? c.wide : 0;
      const own = c.block * 0.6 + 0.4 * some(c.block * 97, r.l ?? 0, 21), far = clamp((t - 3) / 5), bay = 1.5 * (soft(c.x * 0.13 + 40, c.z * 0.13 + 9, 11) - 0.55) * far;
      let o = b.out + bay + b.rough * (own - 0.5) * 1.5 + (r.mid ? 0.10 : 0) - 0.055 * max(0, t - 3) + 0.10 * (some(c.x * 11, c.z * 11, (r.l ?? 0) * 3 + (r.mid ? 1 : 0)) - 0.5); if (r.rim) o -= 0.35;
      const near = clamp(0.16 * (b.out - 0.02) + 0.13 * (own - 0.5) + (r.mid ? 0.02 : 0), -0.15, 0.09), k = step(2.4, 3.3, t); o = min(mix(near, o, k), 0.13 + 0.5 * k); if (open) o -= mix(0.24, 0.62, k) * open; if (t < 0.35) o = max(o, 0.04 - t * 0.5); if (r.foot) o = 0.05;
      if (calm) { const q = step(calm[0] - 0.6, calm[0], y) * (1 - step(calm[1], calm[1] + 0.6, y)); o = mix(o, clamp(o, -0.14, 0.09), q); }
      o = max(o, -back_); if (c.end) o = abs(c.end) > 0.5 ? -0.9 : -2.4; const go = c.end ? c.end * 3.4 : c.jog && !r.foot ? (some(c.jog, (r.l ?? 0) * 2 + (r.mid ? 1 : 0), 17) - 0.5) * mix(0.4, 1.05, k) : 0, e = c.turn === 'out' ? o - 0.22 * (0.4 + some(c.x, r.l ?? 0, 19)) : c.turn === 'in' ? o + 0.10 : o;
      const S1 = light(c, t) * (0.72 + 0.28 * clamp(t / max(4, c.hi - c.lo)) ** 0.8) * (open ? 0.5 : 1) * (r.low && beds[r.l - 1]?.hard && !b.hard ? 0.8 : r.low && b.hard ? 0.6 : 1) * (r.foot ? 0.8 : 1);
      const p = [c.x + c.nx * e + c.ux * go, y, c.z + c.nz * e + c.uz * go, S1]; p.t = t; return p;
    };
    const net = rows.map((r) => cols.map((c) => place(c, r))), hue = (r, c, v, p) => { const T = v < 0.7 ? SHALE[0] : r.b.tint, open = c.wide && p[1] > c.y0 && p[1] < c.y1, q = v * (0.93 + 0.14 * c.block) * (open ? 0.6 : 1) * (p.t < 0.3 ? 0.84 : 1); return [T[0] * q * (v > 0.7 && v < 0.9 ? 1.08 : 1), T[1] * q, T[2] * q * (v > 0.7 && v < 0.9 ? 0.92 : 1)]; };
    const same = (p, q) => abs(p[0] - q[0]) + abs(p[1] - q[1]) + abs(p[2] - q[2]) < 0.02, M = cols.length; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < (ring ? M : M - 1); j++) {
      const j1 = (j + 1) % M, a = net[i][j], e = net[i][j1], f = net[i + 1][j1], g = net[i + 1][j]; if (same(g, a) && same(f, e)) continue;
      const R = rows[i + 1], Q = rows[i]; du = 0.37 * ((R.l ?? 0) % 13); dv = 0.61 * ((R.l ?? 0) % 11); /* every bed its own piece of the paint */ const under = Q.high && R.low, v = under ? (R.b.out > Q.b.out ? 0.69 : 0.8) : 1, r0 = under || Q.foot ? R : Q, A = hue(r0, cols[j], v, a), E = hue(r0, cols[j1], v, e), Fc = hue(R, cols[j1], v, f), G = hue(R, cols[j], v, g), way = some(i + j * 3, j, 3) < 0.5;
      const slit = (c, k) => c.wide && [a, e, f, g][k][1] > c.y0 - 1 && [a, e, f, g][k][1] < c.y1 + 1; const flat = cols[j].turn ? cols[j1] : cols[j]; face = slit(cols[j], 0) || slit(cols[j], 3) || slit(cols[j1], 1) || slit(cols[j1], 2) ? [flat.nx, flat.nz, 1] : away(flat.nx, flat.nz) ? [flat.nx, flat.nz, 0] : null; // a crack's sides take the light of the wall they lie in: the sun's shadows are too coarse to shut them
      if (way) { tri(a, e, f, A, E, Fc); tri(a, f, g, A, Fc, G); } else { tri(a, e, g, A, E, G); tri(e, f, g, E, Fc, G); } face = null;
      if (!own_ && !under && !Q.foot && !R.b.hard && (R.mid || R.high) && a.t > 1.6 && g[1] - a[1] > 0.5) drips(way ? [a, f, g] : [e, f, g], g, f, (R.l ?? 0) * 100 + j + seed * 31, R.b.tint);
    }
    // over the rim back to the land's own edge
    const rim = net[rows.length - 1]; buildWalls.rims.push(rim.map((p, j) => ({ x: p[0], y: p[1], z: p[2], nx: cols[j].nx, nz: cols[j].nz, lo: cols[j].lo, end: !!cols[j].end }))); const cap = [1.08, 1.0, 0.9]; for (let j = 0; j < (ring ? M : M - 1); j++) { const j1 = (j + 1) % M, back = (c) => [c.e[0] - c.nx * 0.5, c.e[1] - 0.08, c.e[2] - c.nz * 0.5, 1]; const a = rim[j], b = rim[j1], e = back(cols[j]), f = back(cols[j1]); tri([...a.slice(0, 3), 1], [...b.slice(0, 3), 1], f, cap, cap, cap); tri([...a.slice(0, 3), 1], f, e, cap, cap, cap); }
    // where one walks before it: plates, small shelves, what has fallen, roots, here and there an old sign
    list.forEach((w, i) => { if (!w.walked || w.hi[0] - w.lo[0] < 3) return; const q = (c) => some(floor(w.a[0] * 13 + w.b[1] * 3), floor(w.a[1] * 13 + w.b[0] * 5), c), t = 0.25 + 0.5 * q(1), X = mix(w.a[0], w.b[0], t), Z = mix(w.a[1], w.b[1], t), y = mix(w.lo[0], w.lo[1], t), Fz = { ax: w.a[0], az: w.a[1], ux: w.u[0], uz: w.u[1], nx: w.n[0], nz: w.n[1], y }; if (q(0) > 0.5) return; const open = sky(X + w.n[0] * 0.5, y + 0.4, Z + w.n[1] * 0.5); see = clamp(open / 0.45, 0.25, 2.2);
      face = away(...w.n) ? [...w.n, 0] : null; /* and not what the wall before it was: plates in the sun stood dark as in the shade */ const flat = abs(w.lo[1] - w.lo[0]) < 0.05, straight = list[i - 1]?.n[0] === w.n[0] && list[i + 1]?.n[0] === w.n[0] && list[i - 1]?.n[1] === w.n[1] && list[i + 1]?.n[1] === w.n[1]; if (!straight) return;
      const kind = q(2), here = beds.find((b) => b.y1 > y + 1.2) ?? beds[0], tone = (here.hard ? SOFT[floor(q(15) * 6.99)] : here.tint).map((v) => v * (q(3) < 0.4 ? 0.74 : 1.10 + 0.16 * q(3)));
      if (old && signs.length < 3 && flat && q(20) < 0.12 && !signs.some(([x, z]) => hypot(x - X, z - Z) < 34)) { sign(Fz, X, Z, y + 0.85, signs.length); signs.push([X, Z, ...w.n]); return; }
      if (kind < 0.42) plate(Fz, X, Z, y + 0.3 + 1.5 * q(4), 0.5 + 0.9 * q(5), 0.35 + 0.75 * q(6), 0.07 + 0.05 * q(7), tone, floor(q(8) * 9999), 0.62); else if (kind < 0.6) plate(Fz, X, Z, y + 0.4 + 1.5 * q(4), 0.9 + 1.4 * q(5), 0.12 + 0.12 * q(6), 0.09 + 0.03 * q(7), tone.map((v) => v * 1.12), floor(q(8) * 9999), 0.62);
      see = open / 0.9; if (q(9) < 0.6) for (let m = 0, K = 1 + floor(q(10) * 4); m < K; m++) { const r = 0.05 + 0.15 * some(q(11) * 999, m, 3) ** 2, off = 0.06 + r * 0.6 + 0.4 * some(q(11) * 999, m, 5) ** 2, u = 1.2 * (some(q(11) * 999, m, 4) - 0.5); stone(X + w.u[0] * u + w.n[0] * off, y + (w.lo[1] - w.lo[0]) / w.len * u, Z + w.u[1] * u + w.n[1] * off, r, floor(q(12) * 9999) + m, SOFT[floor(some(q(11) * 999, m, 6) * 6.99)]); }
      if (q(13) < 0.09) roots(Fz, X, Z, y + 3.3, floor(q(14) * 9999));
    }); see = 1; face = null;
  }
  return n;
}

/** A block that fell: chopped as stone breaks (rocks.js), in the colours of the beds. */
export function fallen(batch, x, y, z, r, sky = 1, squash = 0.72, turned = 0) {
  const d = dice(`fallen/${x.toFixed(2)}/${z.toFixed(2)}`), k = turned ? 1 : 0.76, w = 2 * r * k * d.in(0.85, 1.1), h = 2 * r * squash * d.in(0.75, 0.95), e = 2 * r * k * d.in(0.7, 0.95), a = d() * 6.28, b = (turned || 0.16) * d.in(-1, 1), c = (turned || 0.16) * d.in(-1, 1), P = batch.part(`bedrock@${floor(x / 48)}/${floor(z / 48)}`);
  const go = ([X, Y, Z]) => { Y -= h * 0.5; [X, Y] = [X * Math.cos(b) - Y * Math.sin(b), X * Math.sin(b) + Y * Math.cos(b)]; [Y, Z] = [Y * Math.cos(c) - Z * Math.sin(c), Y * Math.sin(c) + Z * Math.cos(c)]; return [x + X * Math.cos(a) + Z * Math.sin(a), y + Y, z - X * Math.sin(a) + Z * Math.cos(a)]; };
  const side = d.of(SOFT), top = d.of(HARD), du = d(), dv = d(); let n = 0;
  for (const f of block(w, h, e, d, { rough: 1.2, lean: 0.14 })) { const Q = f.p.map(go), v = 0.92 + 0.16 * d(), t = (f.n[1] > 0.75 ? top.map((q) => q * 0.92) : f.k === 'edge' ? top.map((q, i) => (q + side[i]) / 2) : f.n[1] < -0.35 ? side.map((q) => q * 0.6) : side).map((q) => q * v);
    for (let i = 1; i < Q.length - 1; i++) { let T = [Q[0], Q[i], Q[i + 1]]; const u = T[1].map((q, k) => q - T[0][k]), w1 = T[2].map((q, k) => q - T[0][k]); let N = [u[1] * w1[2] - u[2] * w1[1], u[2] * w1[0] - u[0] * w1[2], u[0] * w1[1] - u[1] * w1[0]]; const l = hypot(...N); if (l < 1e-5) continue; const mid = [0, 1, 2].map((k) => (T[0][k] + T[1][k] + T[2][k]) / 3 - [x, y, z][k]); if (N[0] * mid[0] + N[1] * mid[1] + N[2] * mid[2] < 0) { T = [T[0], T[2], T[1]]; N = N.map((q) => -q); }
      const [ax, ay, az] = N.map(abs); n++; for (const q of T) { P.pos.push(...q); P.nor.push(N[0] / l, N[1] / l, N[2] / l); if (ay > ax && ay > az) P.uv.push(q[0] / S + du, q[2] / S + dv); else P.uv.push((ax >= az ? q[2] : q[0]) / S + du, q[1] / S + dv); P.col.push(...t); P.sky.push(sky * clamp(0.6 + (q[1] - y + h / 2) / (h + 0.01) * 0.5)); } }
  }
  return n;
}

/** What the far rock's own paint is multiplied by when it takes bedrock.webp, so that it stands beside these walls. */
export const FAR = over('#b9785c');

/** A mesh of land cut into `n` pieces that lie apart, so that what is behind his back is not drawn. The corners are shared, only the lists differ. */
export function pieces(T, mesh, n) {
  const g = mesh.geometry, P = g.attributes.position, idx = g.index, at = (i) => (idx ? idx.getX(i) : i), all = (idx ? idx.count : P.count) / 3, X = new Float32Array(all), Z = new Float32Array(all); for (let t = 0; t < all; t++) for (let k = 0; k < 3; k++) { X[t] += P.getX(at(t * 3 + k)) / 3; Z[t] += P.getZ(at(t * 3 + k)) / 3; }
  let L = [Uint32Array.from({ length: all }, (_, t) => t)]; while (L.length < n) { L.sort((a, b) => b.length - a.length); const q = L.shift(), wide = (c) => { let a = 1e9, b = -1e9; for (const t of q) { a = min(a, c[t]); b = max(b, c[t]); } return b - a; }, c = wide(X) > wide(Z) ? X : Z; q.sort((a, b) => c[a] - c[b]); L.push(q.slice(0, q.length >> 1), q.slice(q.length >> 1)); }
  return L.map((q) => { const G = new T.BufferGeometry(), I = new Uint32Array(q.length * 3), box = new T.Box3(), v = new T.Vector3(); for (const [k, a] of Object.entries(g.attributes)) G.setAttribute(k, a); q.sort(); q.forEach((t, i) => { for (let k = 0; k < 3; k++) { I[i * 3 + k] = at(t * 3 + k); box.expandByPoint(v.fromBufferAttribute(P, I[i * 3 + k])); } }); G.setIndex(new T.BufferAttribute(I, 1)); G.boundingBox = box; G.boundingSphere = box.getBoundingSphere(new T.Sphere()); const o = new T.Mesh(G, mesh.material); o.name = mesh.name; o.castShadow = mesh.castShadow; o.receiveShadow = mesh.receiveShadow; return o; });
}
