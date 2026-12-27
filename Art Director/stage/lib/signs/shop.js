// The sign shop: a board, its ground, its rules and scrolls, its letters with their gilding and shade, and the weather on it.
// Everything is measured in metres from the middle of the board, y down. A sign is painted in three layers (the wood, the
// ground, the art), so the sun and the sand can take the art off the ground and the ground off the wood.
// Virgil, AD, 2026-12-24.
import { FACES, text, lay } from './letters.js';
const { min, max, abs, sin, cos, PI, hypot, floor, sqrt } = Math;
export const INK = { black: '#1f1d22', night: '#1d2c36', teal: '#214a4e', sage: '#5d6b4c', cream: '#cdbd94', bone: '#b9a980', gilt: '#c18f3c', giltLit: '#e0ba68', giltDark: '#7a5226', brown: '#4b2f22', ox: '#5a3326', blue: '#3a566b', wood: '#6d5138', woodDark: '#4d392a', iron: '#33343c', paper: '#c4b288' };
const SS = 2;
// noise with firm shapes: values on a net, smoothed
const H = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const N = (x, y, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (H(i, j, s) * (1 - a) + H(i + 1, j, s) * a) * (1 - b) + (H(i, j + 1, s) * (1 - a) + H(i + 1, j + 1, s) * a) * b; };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
export { mix };
/** How far each point inside a mask is from its edge, in points (two passes, close enough for a chisel). */
function depth(m, w, h) { const d = new Float32Array(w * h), F = 1e6, q = Math.SQRT2; for (let i = 0; i < d.length; i++) d[i] = m[i] ? F : 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!d[i]) continue; let v = d[i]; if (x) v = min(v, d[i - 1] + 1); if (y) { v = min(v, d[i - w] + 1); if (x) v = min(v, d[i - w - 1] + q); if (x < w - 1) v = min(v, d[i - w + 1] + q); } d[i] = v; } for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!d[i]) continue; let v = d[i]; if (x < w - 1) v = min(v, d[i + 1] + 1); if (y < h - 1) { v = min(v, d[i + w] + 1); if (x) v = min(v, d[i + w - 1] + q); if (x < w - 1) v = min(v, d[i + w + 1] + q); } d[i] = v; } return d; }
/** The same, evened out over r points, so a big letter's chisel turns without ticks. */
function soften(d, w, h, r) { let a = d; for (const [n, m, sn, sm] of [[h, w, w, 1], [w, h, 1, w]]) { const b = new Float32Array(w * h); for (let j = 0; j < n; j++) { let s = 0; for (let i = -r; i < m; i++) { if (i + r < m) s += a[j * sn + (i + r) * sm]; if (i - r - 1 >= 0) s -= a[j * sn + (i - r - 1) * sm]; if (i >= 0) b[j * sn + i * sm] = s / (2 * r + 1); } } a = b; } return a; }

/** Outlines of boards, points in metres from the middle, y down. */
export const SHAPES = {
  plain: (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]],
  ticket: (w, h, r = 0.12) => { const p = []; for (const [sx, sy, a0] of [[-1, -1, 0.25], [1, -1, 0.5], [1, 1, 0.75], [-1, 1, 1]]) for (let i = 0; i <= 5; i++) { const a = (a0 - i / 20) * 2 * PI; p.push([sx * w / 2 + cos(a) * r, sy * h / 2 + sin(a) * r]); } return p; },
  round: (w, h, n = 28) => Array.from({ length: n }, (_, i) => [cos(i / n * 2 * PI) * w / 2, sin(i / n * 2 * PI) * h / 2]),
  arch: (w, h, rise = 0.25) => { const p = []; for (let i = 0; i <= 16; i++) { const k = i / 16 * 2 - 1; p.push([k * w / 2, -h / 2 + rise * k * k]); } p.push([w / 2, h / 2], [-w / 2, h / 2]); return p; },
  // shoulders, a step, and a bow in the middle
  brow: (w, h, rise = 0.4, mid = 0.42) => { const m = w * mid / 2, p = [[-w / 2, -h / 2 + rise + 0.10], [-w / 2 + 0.10, -h / 2 + rise], [-m - 0.16, -h / 2 + rise], [-m - 0.16, -h / 2 + rise * 0.72]]; for (let i = 0; i <= 14; i++) { const k = i / 14 * 2 - 1; p.push([k * m, -h / 2 + rise * 0.62 * k * k * abs(k) ** 0.3]); } p.push([m + 0.16, -h / 2 + rise * 0.72], [m + 0.16, -h / 2 + rise], [w / 2 - 0.10, -h / 2 + rise], [w / 2, -h / 2 + rise + 0.10], [w / 2, h / 2], [-w / 2, h / 2]); return p; },
  arrow: (w, h) => [[-w / 2, -h / 2], [w / 2 - h * 0.75, -h / 2], [w / 2, 0], [w / 2 - h * 0.75, h / 2], [-w / 2, h / 2], [-w / 2 + h * 0.3, 0]],
};
export class Sign {
  /** what: { shape: points, ppm: points a metre, cut: only the paint is there (on a wall), wood, seams: boards high, over: no seam through the letters, seed } */
  constructor(id, w, h, what = {}) {
    Object.assign(this, { id, w, h, ppm: 150, wood: INK.wood, seams: max(1, Math.round(h / 0.24)), seed: [...id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7), wear: 0.5, ...what }); this.outline = what.shape ?? SHAPES.plain(w, h);
    this.W = Math.ceil(w * this.ppm) * SS; this.H = Math.ceil(h * this.ppm) * SS; this.k = this.ppm * SS;
    const layer = () => { const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(this.k, 0, 0, this.k, this.W / 2, this.H / 2); x.lineJoin = 'miter'; x.miterLimit = 3; return x; };
    this.g = layer(); this.a = layer(); this.layer = layer;
  }
  path(P = this.outline) { const p = new Path2D(); P.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath(); return p; }
  ground(c, c2) { this.g.fillStyle = c; this.g.fill(this.path()); this.base = c; if (c2) { const x = this.g; x.save(); x.clip(this.path()); x.fillStyle = c2; for (let i = 0; i < this.h * 26; i++) { const y = (H(i, 1, this.seed) - 0.5) * this.h, l = 0.3 + H(i, 2, this.seed) * 1.6; x.fillRect((H(i, 3, this.seed) - 0.5) * this.w - l / 2, y, l, 0.008 + 0.014 * H(i, 4, this.seed)); } x.restore(); } return this; }
  /** A rule round the board, following its edge at a distance. */
  rule(inset, wide, c, P = this.outline) { const x = this.a; x.save(); x.clip(this.path(P)); x.strokeStyle = c; x.lineWidth = (inset + wide) * 2; const t = this.layer(); t.lineJoin = 'miter'; t.save(); t.clip(this.path(P)); t.strokeStyle = c; t.lineWidth = (inset + wide) * 2; t.stroke(this.path(P)); t.globalCompositeOperation = 'destination-out'; t.lineWidth = inset * 2; if (inset > 0) t.stroke(this.path(P)); t.restore(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t.canvas, 0, 0); x.restore(); return this; }
  line(x0, y, x1, wide, c) { this.a.fillStyle = c; this.a.fillRect(x0, y - wide / 2, x1 - x0, wide); return this; }
  /**
   * A word: its middle at x, y, its letters h high, not wider than w.  face, gap;  bend: (u, v) -> how it is bent, see BEND.
   *   fill, low (the lower half another colour), line + lineWide (an outline), shade + deep (the block shade, down and right,
   *   deep in heights) + shade2 (its under side), cut: true (chiselled, gilt: lit, side, dark; even: 4 for big letters, no ticks in the round ones), inner (a thin line inside)
   */
  word(str, o) {
    const F = { ...FACES[o.face ?? 'slab'], ...(o.with ?? {}) }, t = text(str, F, { gap: o.gap ?? 0.115, space: o.space ?? 0.34 }), h = o.h, natural = t.w * h, sx = o.w && natural > o.w ? o.w / natural : 1, wide = natural * sx, x = this.a, b = o.bend ?? ((u, v) => [u * wide / 2, (v - 0.5) * h]), turn = o.turn ?? 0, ct = cos(turn), st = sin(turn);
    if (sx < 0.72) console.warn(this.id, str, 'pressed to', sx.toFixed(2));
    const P = lay(t.polys, (px, py) => { const q = o.bend ? b(px / t.w * 2 - 1, py, wide, h) : b(px / t.w * 2 - 1, py); return [(o.x ?? 0) + q[0] * ct - q[1] * st, (o.y ?? 0) + q[0] * st + q[1] * ct]; });
    x.save(); x.lineJoin = 'miter'; x.miterLimit = 2.5;
    if (o.shade) { const d = (o.deep ?? 0.13) * h, n = Math.ceil(d * this.k / 1.2), dx = o.dx ?? 1, dy = o.dy ?? 1; for (let i = n; i >= 1; i--) { x.save(); x.translate(d * i / n * dx, d * i / n * dy); x.fillStyle = x.strokeStyle = o.shade; if (o.line) { x.lineWidth = (o.lineWide ?? 0.05) * h * 2; x.stroke(P); } x.fill(P); x.restore(); } }
    if (o.line) { x.strokeStyle = o.line; x.lineWidth = (o.lineWide ?? 0.05) * h * 2; x.stroke(P); }
    x.fillStyle = o.fill; x.fill(P);
    if (o.low || o.cut || o.inner) {
      const m = this.layer(); m.fillStyle = '#fff'; m.fill(P); const I = m.getImageData(0, 0, this.W, this.H), D = I.data, M = new Uint8Array(this.W * this.H); for (let i = 0; i < M.length; i++) M[i] = D[i * 4 + 3] > 127 ? 1 : 0;
      let d = o.cut || o.inner ? depth(M, this.W, this.H) : null; const e = o.even ? soften(d, this.W, this.H, o.even) : d, st = o.even ? o.even + 1 : 2, th = st / 2, L = o.cut ? [hex(o.cut[0]), hex(o.cut[1]), hex(o.cut[2]), hex(o.cut[3] ?? o.cut[1])] : null, lo = o.low ? hex(o.low) : null, inn = o.inner ? hex(o.inner) : null, wd = this.W, my = ((o.y ?? 0) + (o.split ?? 0.04) * h) * this.k + this.H / 2, i0 = (o.innerAt ?? 0.05) * h * this.k, i1 = i0 + (o.innerWide ?? 0.025) * h * this.k, flat = (o.flat ?? 0.085) * h * this.k;
      for (let i = 0; i < M.length; i++) { const a = D[i * 4 + 3]; if (!a) continue; let c = null; const px = i % wd, py = (i / wd) | 0; if (lo && py > my) c = lo; if (L && M[i]) { const gx = ((e[i + st] ?? 0) - (e[i - st] ?? 0)) / th, gy = ((e[i + st * wd] ?? 0) - (e[i - st * wd] ?? 0)) / th; if (d[i] > flat) c = L[3]; else { const l = gx * 0.55 + gy; c = l > 0.9 ? L[0] : l < -0.9 ? L[2] : gx > 0.6 ? L[0] : gx < -0.6 ? L[2] : L[1]; } } if (inn && d[i] > i0 && d[i] <= i1) c = inn; if (c) { D[i * 4] = c[0]; D[i * 4 + 1] = c[1]; D[i * 4 + 2] = c[2]; } else D[i * 4 + 3] = 0; }
      m.putImageData(I, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(m.canvas, 0, 0);
    }
    x.restore(); this.last = { x0: (o.x ?? 0) - wide / 2, x1: (o.x ?? 0) + wide / 2, w: wide }; return this;
  }
  /** A picture: draw(ctx) in its own units, at x, y, s metres to the unit. */
  art(draw, x, y, s = 1, o = {}) { const c = this.a; c.save(); c.translate(x, y); c.rotate(o.turn ?? 0); c.scale(s * (o.flip ? -1 : 1), s); c.lineJoin = 'round'; draw(c, o); c.restore(); return this; }
  /** The weather, and all three layers into one picture at its true size. */
  finish() {
    const w = this.W, h = this.H, G = this.g.getImageData(0, 0, w, h), A = this.a.getImageData(0, 0, w, h), O = new ImageData(w, h), k = this.k, wd = hex(this.wood), wd2 = hex(mix(this.wood, '#2a1e18', 0.32)), s = this.seed, ph = this.h / this.seams, wear = this.wear;
    const o = this.outline, em = this.layer(); em.fillStyle = '#fff'; em.fill(this.path()); const E = em.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) m[i] = E[i * 4 + 3] > 127 ? 1 : 0; const d = this.cut ? null : depth(m, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = i * 4, X = x / k, Y = y / k, row = floor(Y / ph), inrow = Y - row * ph, seam = min(inrow, ph - inrow), edge = d ? d[i] / k : 9, shift = H(row, 9, s) * 50;
      const long = N((X + shift) * 1.7, Y * 26, s + row) * 0.55 + N((X + shift) * 5.5, Y * 60, s + 3) * 0.3 + N(X * 38, Y * 60, s + 5) * 0.15, near = max(0, 1 - edge / 0.06) * 0.16 + max(0, 1 - seam / 0.012) * (this.seams > 1 ? 0.20 : 0);
      const bare = long + near > 0.90 - wear * 0.24 ? 1 : 0, off = bare || long * 0.72 + N(X * 24, Y * 40, s + 11) * 0.28 + near * 0.5 > 0.86 - wear * 0.24 ? 1 : 0;
      const grain = N((X + shift) * 2.2, Y * 90, s + 21) > 0.58, wood = grain ? wd2 : wd; let c, a;
      const ga = this.cut ? 0 : G.data[j + 3] / 255; let r = wood[0], g = wood[1], b = wood[2]; a = this.cut ? 0 : E[j + 3];
      if (ga && !bare) { r = G.data[j]; g = G.data[j + 1]; b = G.data[j + 2]; }
      const aa = off ? 0 : A.data[j + 3] / 255; if (aa) { if (this.cut) { r = A.data[j]; g = A.data[j + 1]; b = A.data[j + 2]; a = max(a, aa * 255); } else { r += (A.data[j] - r) * aa; g += (A.data[j + 1] - g) * aa; b += (A.data[j + 2] - b) * aa; } } else if (this.cut) { r = A.data[j] || hex(this.under ?? INK.woodDark)[0]; g = A.data[j + 1] || hex(this.under ?? INK.woodDark)[1]; b = A.data[j + 2] || hex(this.under ?? INK.woodDark)[2]; }
      if (!this.cut && this.seams > 1 && !(this.over && aa > 0.5)) { if (seam < 0.0045) { r *= 0.52; g *= 0.52; b *= 0.55; } else if (inrow < 0.016) { r = min(255, r * 1.07); g = min(255, g * 1.06); b = min(255, b * 1.03); } } // the gap between two boards, and its lit lip
      const rain = this.dry ? 0 : N(X * 14, Y * 0.8, s + 31) > 0.70 && Y < this.h * (0.25 + 0.6 * N(X * 9, 3, s + 37)) ? 0.07 : 0, tone = 1 - rain - (N((X + shift) * 0.9, Y * 9, s + 41) > 0.6 ? 0.045 : 0); r *= tone; g *= tone; b *= tone;
      O.data[j] = r; O.data[j + 1] = g; O.data[j + 2] = b; O.data[j + 3] = a;
    }
    const big = document.createElement('canvas'); big.width = w; big.height = h; big.getContext('2d').putImageData(O, 0, 0); const out = document.createElement('canvas'); out.width = w / SS; out.height = h / SS; const x = out.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, w / SS, h / SS); this.canvas = out; return this;
  }
}
/** Ways to bend a word: u from -1 to 1 along it, v from 0 (the top of the letters) to 1 (the foot), wide, h -> metres. */
export const BEND = {
  bow: (rise) => (u, v, w, h) => [u * w / 2, (v - 0.5) * h + rise * u * u], // the whole line arched
  swell: (more) => (u, v, w, h) => [u * w / 2, (v - 0.5) * h - (1 - v) * more * (1 - u * u)], // a flat foot, the tops bowed up
  hollow: (more) => (u, v, w, h) => [u * w / 2, (v - 0.5) * h - (1 - v) * more * u * u + v * 0], // tall at both ends
  rise: (up) => (u, v, w, h) => [u * w / 2, (v - 0.5) * h - u * up],
  ring: (r, from = 0, inside = 1) => (u, v, w, h) => { const a = from + (u * w / 2) / r, q = r + (0.5 - v) * h * inside; return [sin(a) * q, -cos(a) * q * inside + (inside > 0 ? r : -r) * 0]; },
};
