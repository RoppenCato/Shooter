// The engraver: old printed circus figures, cut out. A shape is swelled into a soft relief, the light falls on it from the
// upper left, and the dark is cut as fine lines that follow the form, thick where it is dark, crossed where it is darkest;
// then the colour is laid on by hand under it, a little beside the line, on yellowed paper. All of it drawn here in code.
// Robin's board of 2026-12-27 showed the manner (old prints cut out and stood in layers); nothing of it is copied.
//   const sheet = engrave(cards, { s: pixels a metre });  sheet.canvas, sheet.rect(i) = [x0, y0] of card i's corner in pixels
// A card: { cut: [loops of its outline, may overlap], holes: [loops], pieces: [piece ..], paper: false, border: metres of pale edge }
// A piece: { l: loop, holes, c: colour, a: the lines' slant, pitch: metres between lines, bend: how much they bow over the form, wrap: how much they go round it like hoops (long round things),
//   dark: 0 to 1 dark of itself, round: how high it swells, line: the outline's width, folds: [[points [x, y, width], strength]], ink: [loops], flat, tone: (x, y) => dark }
// Virgil, AD, 2026-12-27.
import { TAU, sin, cos, PI, hypot, min, max, abs } from './scissors.js';
export const INK = '#17172b';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), clamp = (v, a = 0, b = 1) => min(b, max(a, v)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y) => { let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const trace = (g, loops) => { g.beginPath(); for (const l of loops) { l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); } };
const boxOf = (loops) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const l of loops) for (const [x, y] of l) { a = min(a, x); b = min(b, y); c = max(c, x); d = max(d, y); } return [a, b, c, d]; };

/** The soft swelling of a shape: 0 at its edge, rising inwards like a cushion. m: its mask, W by H. Coarse first, then fine. */
function swell(m, W, H) {
  const levels = [[m, W, H]]; while (min(levels.at(-1)[1], levels.at(-1)[2]) > 12 && levels.length < 7) { const [a, w, h] = levels.at(-1), w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), b = new Float32Array(w2 * h2); for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { let s = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = x * 2 + i, Y = y * 2 + j; s += X < w && Y < h ? a[Y * w + X] : 0; } b[y * w2 + x] = s / 4; } levels.push([b, w2, h2]); }
  let u = null, pw = 0, ph = 0;
  for (let k = levels.length - 1; k >= 0; k--) {
    const [a, w, h] = levels[k], v = new Float32Array(w * h), step = 4 ** k; if (u) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = min(pw - 1, max(0, (x - 0.5) / 2)), Y = min(ph - 1, max(0, (y - 0.5) / 2)), i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, i1 = min(pw - 1, i + 1), j1 = min(ph - 1, j + 1); v[y * w + x] = (u[j * pw + i] * (1 - fx) + u[j * pw + i1] * fx) * (1 - fy) + (u[j1 * pw + i] * (1 - fx) + u[j1 * pw + i1] * fx) * fy; }
    for (let n = 0; n < (k > 2 ? 60 : k > 0 ? 26 : 10); n++) for (const odd of [0, 1]) for (let y = 1; y < h - 1; y++) for (let x = 1 + ((y + odd) & 1); x < w - 1; x += 2) { const i = y * w + x; v[i] = a[i] > 0.5 ? (v[i - 1] + v[i + 1] + v[i - w] + v[i + w] + step) / 4 : 0; }
    u = v; pw = w; ph = h;
  }
  return u.map((q) => Math.sqrt(2 * max(0, q))); // in pixels of this mask
}

/** One card drawn into its own canvas. */
function draw(card, s, pad) {
  const [x0, y0, x1, y1] = boxOf(card.cut), W = Math.ceil((x1 - x0) * s) + pad * 2, H = Math.ceil((y1 - y0) * s) + pad * 2, c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }), seed = card.seed ?? 1;
  const set = (q) => q.setTransform(s, 0, 0, -s, pad - x0 * s, H - pad + y0 * s), border = card.border ?? 0.02, paperC = rgb(card.paper ?? '#dccba4');
  const maskOf = (loops, w = 0) => { const k = canvas(W, H), q = k.getContext('2d', { willReadFrequently: true }); set(q); q.fillStyle = q.strokeStyle = '#fff'; for (const l of loops) { trace(q, [l]); q.fill(); if (w) { q.lineWidth = w; q.stroke(); } } return [k, q]; };
  // the paper the figure is printed on, a hand's breadth wider than its cut so no edge shows through
  g.fillStyle = card.paper ?? '#dccba4'; g.fillRect(0, 0, W, H);
  const [um, uq] = maskOf(card.cut); if (card.holes?.length) { uq.globalCompositeOperation = 'destination-out'; trace(uq, card.holes); uq.fill(); }
  for (const p of card.pieces) {
    const loops = [p.l, ...(p.holes ?? [])], B = boxOf([p.l]), bx = max(0, Math.floor(pad + (B[0] - x0) * s) - 3), by = max(0, Math.floor(H - pad - (B[3] - y0) * s) - 3), bw = min(W, Math.ceil(pad + (B[2] - x0) * s) + 3) - bx, bh = min(H, Math.ceil(H - pad - (B[1] - y0) * s) + 3) - by; if (bw < 2 || bh < 2) continue;
    const kc = canvas(bw, bh), kq = kc.getContext('2d', { willReadFrequently: true }), at = (q) => q.setTransform(s, 0, 0, -s, pad - x0 * s - bx, H - pad + y0 * s - by); at(kq); kq.fillStyle = '#fff'; trace(kq, loops); kq.fill('evenodd');
    const mask = kq.getImageData(0, 0, bw, bh).data, col = rgb(p.c), pitch = p.pitch ?? card.pitch ?? 0.045, a = p.a ?? 0.7, bend = p.bend ?? 1, L = card.sun ?? [-0.5, 0.62, 0.6], ink = rgb(p.inkC ?? INK);
    // the relief, worked out on a quarter of the points
    const q = max(1, min(4, Math.floor(min(bw, bh) / 24))), w = Math.ceil(bw / q), h = Math.ceil(bh / q), m = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = mask[(min(bh - 1, y * q + (q >> 1)) * bw + min(bw - 1, x * q + (q >> 1))) * 4 + 3] / 255;
    const R = p.flat ? new Float32Array(w * h) : swell(m, w, h), k = (q / s) * (p.round ?? 1); let top = 1e-6; for (let i = 0; i < R.length; i++) { R[i] *= k; top = max(top, R[i]); } // metres
    const rk = p.round ?? 1, bow = (0.6 * min(bend, 1.2)) / (top * rk), wrap = (p.wrap ?? 0) / rk;
    // folds: soft dark strokes, drawn by hand
    let fold = null; if (p.folds?.length) { const fc = canvas(bw, bh), fq = fc.getContext('2d', { willReadFrequently: true }); at(fq); fq.lineCap = 'round'; for (const [line, str = 0.6, soft = 1] of p.folds) { fq.filter = `blur(${max(0.6, line[0][2] * s * 0.32 * soft)}px)`; fq.strokeStyle = `rgba(255,255,255,${str})`; for (let i = 0; i < line.length - 1; i++) { fq.lineWidth = (line[i][2] + line[i + 1][2]) / 2; fq.beginPath(); fq.moveTo(line[i][0], line[i][1]); fq.lineTo(line[i + 1][0], line[i + 1][1]); fq.stroke(); } } fold = fq.getImageData(0, 0, bw, bh).data; }
    const im = g.getImageData(bx, by, bw, bh), D = im.data, get = (x, y) => R[min(h - 1, max(0, y)) * w + min(w - 1, max(0, x))], ca = cos(a), sa = sin(a), cb = cos(a + 1.15), sb = sin(a + 1.15), own = p.dark ?? 0.08, big = pitch * s;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const i = (y * bw + x) * 4, M = mask[i + 3] / 255; if (M <= 0) continue;
      const X = x / q - 0.5, Y = y / q - 0.5, i0 = Math.floor(X), j0 = Math.floor(Y), fx = X - i0, fy = Y - j0, r00 = get(i0, j0), r10 = get(i0 + 1, j0), r01 = get(i0, j0 + 1), r11 = get(i0 + 1, j0 + 1), h0 = (r00 * (1 - fx) + r10 * fx) * (1 - fy) + (r01 * (1 - fx) + r11 * fx) * fy;
      const gx = (((r10 - r00) * (1 - fy) + (r11 - r01) * fy) * s) / q, gy = -(((r01 - r00) * (1 - fx) + (r11 - r10) * fx) * s) / q, nl = 1 / hypot(gx, gy, 1), dif = clamp((-gx * L[0] - gy * L[1] + L[2]) * nl), wx = (x + bx - pad) / s + x0, wy = (H - pad - y - by) / s + y0;
      let t = p.flat ? own : own + (1 - own) * sm(0.86, 0.06, dif) * 0.92; if (fold) t = clamp(t + fold[i + 3] / 255); if (p.tone) t = clamp(t + p.tone(wx, wy)); const wob = noise(wx * 9 + seed * 7, wy * 9) - 0.5; t = clamp(t + wob * 0.1);
      // the cut lines
      const line = (cx, cy, wide) => { if (wide <= 0.02) return 0; const f = (wx * cx + wy * cy + bow * h0 * h0 + wrap * h0) / pitch + wob * 0.22, d = abs(f - Math.floor(f) - 0.5), e = 2 * bow * h0 + wrap, per = big / max(0.35, hypot(cx + e * gx, cy + e * gy)); return clamp((wide / 2 - d) * per + 0.5); };
      const one = line(ca, sa, clamp((t - 0.13) * 1.05, 0, 0.8)), two = line(cb, sb, clamp((t - 0.5) * 1.25, 0, 0.7)), dark = max(one, two);
      // the colour under them: paper left bare in the light, deep in the shade
      const lit = sm(0.8, 1.0, dif) * (p.flat ? 0 : 0.34) * (1 - own), sh = 1 - 0.42 * sm(0.3, 0.95, t), blot = 0.93 + 0.14 * noise(wx * 3.1 + seed, wy * 3.1 + 5) + 0.05 * (hash(x + bx, y + by) - 0.5);
      for (let n = 0; n < 3; n++) { const base = (col[n] + (paperC[n] - col[n]) * lit) * sh * blot, v = base + (ink[n] - base) * dark * 0.94; D[i + n] = D[i + n] + (v - D[i + n]) * M; }
    }
    g.putImageData(im, bx, by);
    set(g); g.save(); trace(g, loops); g.clip('evenodd'); g.strokeStyle = g.fillStyle = p.inkC ?? INK; g.lineJoin = 'round'; const t = p.line ?? card.line ?? pitch * 0.42; if (t > 0) { g.lineWidth = t * 2; trace(g, loops); g.stroke(); /* thicker on the side away from the light */ g.beginPath(); const off = t * 0.9; for (const l of loops) { l.forEach((e, i) => (i ? g.lineTo(e[0] - off, e[1] + off) : g.moveTo(e[0] - off, e[1] + off))); g.closePath(); } g.rect(x0 - 9, y0 - 9, 60, 60); g.fill('evenodd'); }
    g.restore(); set(g); g.fillStyle = p.inkC ?? INK; for (const l of p.ink ?? []) { trace(g, Array.isArray(l[0][0]) ? l : [l]); g.fill('evenodd'); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  // the pale edge where the scissors went, and a last line of ink within it
  if (border > 0) {
    const U = uq.getImageData(0, 0, W, H).data, big = 1e9, d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) d[i] = U[i * 4 + 3] > 127 ? big : 0;
    for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; d[i] = min(d[i], d[i - 1] + 1, d[i - W] + 1, d[i - W - 1] + 1.414, d[i - W + 1] + 1.414); } for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; d[i] = min(d[i], d[i + 1] + 1, d[i + W] + 1, d[i + W + 1] + 1.414, d[i + W - 1] + 1.414); }
    const im = g.getImageData(0, 0, W, H), D = im.data, b = border * s, t = b + (card.rim ?? 0.012) * s, ink = rgb(INK); for (let i = 0; i < d.length; i++) { if (d[i] > t + 1) continue; const e = clamp(b - d[i] + 0.5), k = clamp(t - d[i] + 0.5) * (1 - e); for (let n = 0; n < 3; n++) { let v = D[i * 4 + n]; v += (ink[n] - v) * k; v += (paperC[n] * 1.04 - v) * e; D[i * 4 + n] = v; } } g.putImageData(im, 0, 0);
  }
  // age: stains and rubbed places over the whole
  const f0 = (card.pitch ?? 0.045) / 0.036, f1 = 26 / f0, im = g.getImageData(0, 0, W, H), D = im.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const wx = x / s, wy = y / s, i = (y * W + x) * 4, st = sm(0.62, 0.9, noise(wx * 1.3 + seed * 3, wy * 1.3)) * 0.16, u1 = wx * 0.8 + wy * 0.6, u2 = wy * 0.8 - wx * 0.6, rub = sm(0.6, 0.78, 0.55 * noise(u1 * f1 + seed, u2 * f1) + 0.45 * noise(u2 * f1 * 2.7, u1 * f1 * 2.7 + seed)) * sm(0.5, 0.85, noise(wx * 4 / f0 + 9, wy * 4 / f0 + seed)) * 0.34; for (let n = 0; n < 3; n++) { let v = D[i + n]; v += (paperC[n] - v) * rub; D[i + n] = v * (1 - st * [0.6, 0.9, 1.2][n]); } } g.putImageData(im, 0, 0);
  return { c, W, H, at: [x0, y0] };
}

/** All the cards of a figure on one sheet. uv(i, x, y): where a point of card i lies on it, 0 to 1. */
export function engrave(cards, { s = 180, pad = 6, wide = 2048 } = {}) {
  const D = cards.map((q) => (q.same !== undefined ? null : draw(q, s * (q.fine ?? 1), pad))), order = D.map((d, i) => i).filter((i) => D[i]).sort((a, b) => D[b].H - D[a].H), P = []; let x = 0, y = 0, row = 0, W = 64; const full = max(wide, ...D.filter(Boolean).map((d) => d.W));
  for (const i of order) { const d = D[i]; if (x + d.W > full) { x = 0; y += row; row = 0; } P[i] = [x, y]; x += d.W; row = max(row, d.H); W = max(W, x); } const H = y + row, c = canvas(W, H), g = c.getContext('2d'); for (const i of order) g.drawImage(D[i].c, P[i][0], P[i][1]);
  return { canvas: c, W, H, rect: (i) => { const j = cards[i].same ?? i; return [P[j][0], P[j][1], D[j].W, D[j].H, j]; }, uv(i, X, Y) { const j = cards[i].same ?? i, d = D[j], k = s * (cards[j].fine ?? 1), sx = cards[i].mirror ? 2 * (cards[i].axis ?? 0) - X : X; return [(P[j][0] + pad + (sx - d.at[0]) * k) / W, 1 - (P[j][1] + d.H - pad - (Y - d.at[1]) * k) / H]; } };
}
