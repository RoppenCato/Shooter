// The last step of the hand: every point set exactly on the sculpt, faced the way the sculpt faces, given its bones;
// and its picture painted, each spot of it by where on the hand it lies: nails, creases, warmer knuckles, the lines of
// the palm, a little shade where fingers meet, powder on the thumb. Flat shapes with firm edges, as the look has it.
// Virgil, AD, 2026-12-23.
import * as S from './handsculpt.js';
import { FINGERS, THUMB, BONES } from './handbones.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const SKIN = { base: '#96705c', warm: '#955f4e', palm: '#9e7664', crease: '#66443a', nail: '#ad8a78', nailTip: '#c6ae96', nailEdge: '#5e3d36', shade: '#7a5550', pale: '#a98672', soot: '#4a3b38', vein: '#86675c' };
const COOL = [0.935, 1.03, 1.08]; // the low sun is orange enough: the skin itself is cooled against it
const C = Object.fromEntries(Object.entries(SKIN).map(([k, v]) => [k, hex(v).map((c, i) => Math.min(1, c * COOL[i]))]));
const mix = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
const st = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const edge = (d, soft = 0.35) => st(-d, -soft, soft); // 1 inside a shape (d below 0), a firm edge

// a small smooth noise, for edges that a brush made
const h3 = (x, y, z) => { let n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), l = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => h3(X + i, Y + j, Z + k);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
const seg = (px, py, pts) => { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], vx = bx - ax, vy = by - ay, t = Math.min(1, Math.max(0, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(px - ax - vx * t, py - ay - vy * t)); } return d; };

const PALM_LINES = [
  [[-37, 70], [-20, 74], [0, 73], [14, 78], [17, 88]], // the heart line
  [[36, 66], [20, 62], [0, 54], [-20, 46]], // the head line
  [[36, 68], [22, 62], [10, 46], [7, 30]], // the life line
];

function nail(c, q, hw, zc, hl) {
  if (q[1] < 0) return c;
  const x = q[0] / hw, z = (q[2] - zc) / hl, r = (Math.abs(x) ** 2.8 + Math.abs(z) ** (z < 0 ? 2.1 : 3.2)) ** (1 / 2.8), d = (r - 1) * Math.min(hw, hl);
  c = mix(c, C.nailEdge, edge(d - 0.75, 0.3) * 0.85);
  let n = C.nail;
  n = mix(n, C.pale, edge(Math.hypot(q[0] / 1.2, q[2] - zc + hl * 1.0) - hl * 0.42) * 0.6); // the half moon
  n = mix(n, C.nailEdge, edge(Math.abs(q[2] - zc - hl * 0.66 + q[0] * q[0] * 0.02) - 0.25, 0.2) * 0.7); // the dirt under the edge
  if (q[2] - zc + q[0] * q[0] * 0.02 > hl * 0.66) n = mix(n, C.nailTip, 0.9);
  n = mix(n, mix(C.nail, [1, 1, 1], 0.35), edge(Math.hypot((q[0] + hw * 0.35) / 1.1, (q[2] - zc) / 3.4) - 0.9, 0.3) * 0.7); // one flat glint
  return mix(c, n, edge(d, 0.25));
}

/** The colour of the skin at a place on the hand (mm, in the sculpt's own pose), n the way it faces. */
export function colourAt(p, n) {
  let c = C.base;
  const D = [S.palm(p), S.finger(0, p), S.finger(1, p), S.finger(2, p), S.finger(3, p), S.thumb(p)];
  let who = 0; for (let i = 1; i < 6; i++) if (D[i] < D[who] - 0.05) who = i;
  const wob = (noise(p[0] * 0.35, p[1] * 0.35, p[2] * 0.35) - 0.5);
  c = mix(c, C.palm, st(-n[1] + wob * 0.5, 0.15, 0.3) * (who === 0 ? 1 : 0));
  // broad flat touches of a second tone
  c = mix(c, C.warm, edge(0.56 - noise(p[0] * 0.03 + 7, p[1] * 0.03, p[2] * 0.03), 0.06) * 0.14);
  const crease = (d, w, a) => { c = mix(c, C.crease, edge(d - w, 0.22) * a); };
  if (who === 0) {
    for (const F of FINGERS) { const d = Math.hypot((p[0] - F.at[0]) / 8.4, (p[2] - F.at[2] - 1.5) / 9.5); if (n[1] > 0.1) c = mix(c, C.warm, edge((d - 1 + wob * 0.3) * 8, 1.8) * 0.5); }
    if (n[1] < -0.5) for (const L of PALM_LINES) crease(seg(p[0], p[2], L), 0.42, 0.75);
    c = mix(c, C.pale, edge(p[2] + 17 + wob * 2, 0.5) * 0.8); // white where the cuff keeps the sun off
  } else {
    const B = who === 5 ? S.TB : S.FB[who - 1], F = who === 5 ? THUMB : FINGERS[who - 1];
    const q = B.map((b) => S.local(b, p)), j = q[2][2] > -1 ? 2 : q[1][2] > -1 ? 1 : 0;
    for (const k of [1, 2]) { // creases and warmth over each joint, two lines under it
      const a = q[k], r = F.r[k];
      if (Math.abs(a[2]) < 13) {
        const top = n[0] * B[k].y[0] + n[1] * B[k].y[1] + n[2] * B[k].y[2] > -0.1;
        if (top) {
          c = mix(c, C.warm, edge((Math.hypot(a[0] / (r * 0.95), a[2] / (r * 0.95)) - 1 + wob * 0.3) * r, 1.6) * 0.55);
          for (const [z, w] of k === 1 ? [[-3, 0.62], [-0.3, 0.8], [2.4, 0.6]] : [[-1.3, 0.55], [1.1, 0.6]]) if (Math.abs(a[0]) < r * w) crease(Math.abs(a[2] - z - (z < 0 ? -1 : 1) * 0.018 * a[0] * a[0]), 0.26 * (1 - Math.abs(a[0]) / (r * w)) + 0.12, 0.7);
        } else crease(Math.min(Math.abs(a[2] - 1), Math.abs(a[2] + 1.6)), 0.24, 0.7);
      }
    }
    if (who < 5 && n[0] * B[0].y[0] + n[1] * B[0].y[1] + n[2] * B[0].y[2] < 0) crease(Math.abs(q[0][2] - 17), 0.28, 0.7);
    c = mix(c, C.warm, st(q[2][2], F.len[2] * 0.35, F.len[2] * 0.6) * 0.5); // the tips are warmer
    if (who === 5) {
      c = mix(c, C.soot, st(q[2][2], 6, 20) * 0.10); // powder, rubbed in: one even tone, no spots
      c = nail(c, q[2], 7.0, THUMB.len[2] * 0.54, 8.2);
    } else {
      c = nail(c, q[2], F.r[3] * 0.70, F.len[2] * 0.56, 5.6 + (F.r[3] - 6.8));
    }
  }
  if (who === 0 && n[1] > 0.25) return c; // the back of the hand stays clean
  // shade where flesh meets flesh: the sculpt is asked how open the air is in front of this spot; two flat steps
  let shut = 0, sum = 0;
  for (const [h, w] of [[1.5, 1], [4, 1], [8, 0.8], [13, 0.5]]) { shut += w * Math.min(1, Math.max(0, (h - S.hand([p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h])) / h)); sum += w; }
  shut /= sum;
  c = mix(c, C.shade, edge(0.13 - shut, 0.05) * 0.26);
  return mix(c, C.shade, edge(0.30 - shut, 0.05) * 0.5);
}

export async function finishHand(thin, { log, put, save, size }) {
  const n = thin.pos.length / 3, pos = [], nor = [];
  for (let i = 0; i < n; i++) { const p0 = thin.pos.slice(i * 3, i * 3 + 3), p = p0[2] < -57 ? p0 : S.onSkin(p0); pos.push(p); nor.push(S.normal(p, p[2] > 4 && p[2] < 84 && p[1] > 4 && Math.abs(p[0]) < 34 ? 6 : 0.8)); } // the back of the hand is lit as one broad form, so the tendons stay soft
  // the bones of every point, evened out over its neighbours so that nothing tears
  let W = pos.map((p) => S.weights(p));
  const near = pos.map(() => new Set()); for (const t of thin.tri) for (let k = 0; k < 3; k++) { near[t[k]].add(t[(k + 1) % 3]); near[t[k]].add(t[(k + 2) % 3]); }
  for (let pass = 0; pass < 2; pass++) W = W.map((w, i) => { const s = Float64Array.from(w, (v) => v * 1.6); let c = 1.6; for (const j of near[i]) { const g = 1 / near[i].size; for (let b = 0; b < s.length; b++) s[b] += W[j][b] * g; c += g; } return s.map((v) => v / c); });
  const four = W.map((w) => { const o = [...w].map((v, b) => [v, b]).sort((a, b) => b[0] - a[0]).slice(0, 4), s = o.reduce((a, b) => a + b[0], 0); return { i: o.map((x) => x[1]), w: o.map((x) => x[0] / s) }; });

  // ---- the paint
  const px = new Uint8ClampedArray(size * size * 4), got = new Uint8Array(size * size);
  let spots = 0;
  thin.tri.forEach((t, k) => {
    const uv = thin.uv[k], P = [0, 1, 2].map((c) => [uv[c * 2] * size - 0.5, (1 - uv[c * 2 + 1]) * size - 0.5]);
    const area = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]);
    if (Math.abs(area) < 1e-9) return;
    const x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0])) - 1), x1 = Math.min(size - 1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0])) + 1);
    const y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1])) - 1), y1 = Math.min(size - 1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const b = ((x - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (y - P[0][1])) / area, c = ((P[1][0] - P[0][0]) * (y - P[0][1]) - (x - P[0][0]) * (P[1][1] - P[0][1])) / area, a = 1 - b - c, id = y * size + x;
      const inside = a >= 0 && b >= 0 && c >= 0; if (!inside && (got[id] || Math.min(a, b, c) < -0.25)) continue;
      const at = [0, 1, 2].map((m) => pos[t[0]][m] * a + pos[t[1]][m] * b + pos[t[2]][m] * c), nn = [0, 1, 2].map((m) => nor[t[0]][m] * a + nor[t[1]][m] * b + nor[t[2]][m] * c), l = Math.hypot(...nn);
      const col = colourAt(at, nn.map((v) => v / l)); px.set([col[0] * 255, col[1] * 255, col[2] * 255, 255], id * 4); if (inside) got[id] = 2; else got[id] = got[id] || 1; spots++;
    }
  });
  // the paint runs a little past every edge, and the rest is plain skin
  for (let pass = 0; pass < 6; pass++) { const was = got.slice(); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const id = y * size + x; if (was[id]) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= size || Y >= size || !was[Y * size + X]) continue; px.set(px.subarray((Y * size + X) * 4, (Y * size + X) * 4 + 4), id * 4); got[id] = 1; break; } } }
  for (let id = 0; id < got.length; id++) if (!got[id]) px.set([...C.base.map((v) => v * 255), 255], id * 4);
  const cv = document.createElement('canvas'); cv.width = cv.height = size; cv.getContext('2d').putImageData(new ImageData(px, size, size), 0, 0);
  await save(cv, 'stage/assets/hand.png');

  // ---- the mesh, a point for each corner that differs in its place on the picture
  const map = new Map(), o = { bones: BONES, pos: [], nor: [], uv: [], si: [], sw: [], idx: [] }, r = (v, d) => Math.round(v * d) / d;
  thin.tri.forEach((t, k) => { for (let c = 0; c < 3; c++) {
    const u = thin.uv[k][c * 2], v = thin.uv[k][c * 2 + 1], key = `${t[c]}|${u}|${v}`;
    if (!map.has(key)) { map.set(key, o.pos.length / 3); o.pos.push(...pos[t[c]].map((x) => r(x, 1000))); o.nor.push(...nor[t[c]].map((x) => r(x, 10000))); o.uv.push(r(u, 1e5), r(v, 1e5)); o.si.push(...four[t[c]].i); o.sw.push(...four[t[c]].w.map((x) => r(x, 10000))); }
    o.idx.push(map.get(key));
  } });
  await put('stage/assets/hand.json', JSON.stringify(o));
  log('the hand:', o.idx.length / 3, 'triangles', o.pos.length / 3, 'points; painted spots', spots);
}
