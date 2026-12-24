// The pictures of the blood and the gunfire, take 3, thrown paint (Robin's pick, 2026-12-24), painted in code on one
// sheet of 2048 by 1024: strokes and splats of wet red paint, the burst of a headshot, drips down a wall, fire, smoke.
//
// The wet paint is kept as a relief: alpha is 0.5 at the edge of the paint and rises to 1 where it lies thick. Cut at
// 0.5 the edge is sharp at any size; cut higher the paint thins, breaks into threads and is gone. The soft things
// (smoke, fire, mist) keep a plain alpha. The colours are laid in four flat steps with one wet glint, as the look has it.
// Virgil, AD, 2026-12-24.
import { rng } from './boot.js';

const TAU = Math.PI * 2;
export const SHEET = [2048, 1024];
/** name: [x, y, w, h], and whether it is a relief (cut) or soft. */
export const CELLS = {
  burst: { at: [[0, 0, 512, 512], [512, 0, 512, 512]], cut: true },
  stroke: { at: [0, 1, 2, 3].map((i) => [1024, i * 128, 512, 128]), cut: true },
  wall: { at: [[1536, 0, 256, 512], [1792, 0, 256, 512]], cut: true },
  splat: { at: [0, 1, 2].map((i) => [i * 256, 512, 256, 256]), cut: true },
  blot: { at: [[768, 512, 256, 256], [1024, 512, 256, 256]], cut: true },
  pool: { at: [[1280, 512, 256, 256]], cut: true },
  ring: { at: [[1536, 512, 256, 256]], cut: true },
  flash: { at: [[1792, 512, 256, 256], [1280, 768, 256, 256]], cut: false },
  smoke: { at: [0, 1, 2].map((i) => [i * 256, 768, 256, 256]), cut: false },
  mist: { at: [[768, 768, 256, 256], [1024, 768, 256, 256]], cut: false },
  tongue: { at: [[1536, 768, 256, 96]], cut: false },
  streak: { at: [[1536, 880, 256, 16]], cut: false },
  star: { at: [[1536, 896, 128, 128]], cut: false },
  ember: { at: [[1664, 896, 64, 64]], cut: false },
  glow: { at: [[1792, 768, 128, 128]], cut: false },
  drop: { at: [[1792, 896, 128, 64], [1792, 960, 128, 64], [1920, 896, 128, 64]], cut: true },
};
const RED = [[74, 12, 16], [142, 22, 20], [190, 38, 28], [222, 66, 44]], GLINT = [255, 214, 192]; // from the dark side to the light, then the wet glint

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const blob = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0.4, r), 0, TAU); g.fill(); };

function blurred(src, w, h, r) { // three box passes: near enough to a soft brush
  let a = src; const n = Math.max(1, Math.round(r / 1.7));
  for (let pass = 0; pass < 3; pass++) for (const [W, H, sx, sy] of [[w, h, 1, w], [h, w, w, 1]]) {
    const o = new Float32Array(w * h), k = 1 / (2 * n + 1);
    for (let j = 0; j < H; j++) { let s = 0; const row = j * sy; for (let i = -n; i <= n; i++) if (i >= 0 && i < W) s += a[row + i * sx]; for (let i = 0; i < W; i++) { o[row + i * sx] = s * k; if (i + n + 1 < W) s += a[row + (i + n + 1) * sx]; if (i - n >= 0) s -= a[row + (i - n) * sx]; } }
    a = o;
  }
  return a;
}

/** Turns a flat shape (white on nothing) into wet paint: a relief in alpha, the light laid in flat steps, one glint. */
function wet(c, o = {}) {
  const w = c.width, h = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data, m = new Float32Array(w * h), deep = o.deep ?? 14, pal = o.pal ?? RED, glint = o.glint === undefined ? GLINT : o.glint;
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255;
  const edge = blurred(m, w, h, 2.2), thick = blurred(m, w, h, deep), wide = blurred(m, w, h, deep * 2.2), H = new Float32Array(w * h);
  for (let i = 0; i < m.length; i++) H[i] = edge[i] * 0.16 + thick[i] * 0.95 + wide[i] * 0.55;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, l = H[y * w + Math.max(0, x - 2)], r = H[y * w + Math.min(w - 1, x + 2)], u = H[Math.max(0, y - 2) * w + x], b = H[Math.min(h - 1, y + 2) * w + x];
    const nx = (l - r) * 3.4, ny = (u - b) * 3.4, nz = 1, q = 1 / Math.hypot(nx, ny, nz); // the light from the upper left
    const k = (nx * -0.55 + ny * -0.62 + nz * 0.56) * q, s = (nx * -0.42 + ny * -0.5 + nz * 0.757) * q;
    const at = k < 0.3 ? 0 : k < 0.52 ? 1 : k < 0.72 ? 2 : 3, col = glint && s > (o.shine ?? 0.988) && nx * -0.42 + ny * -0.5 > 0.16 && m[i] > 0.6 ? glint : pal[at];
    // the relief: half at the edge, one where it is thick
    const rise = Math.min(1, Math.max(0, (thick[i] - 0.18) / 0.8)), a = m[i] < 0.02 ? 0 : m[i] < 0.5 ? m[i] : Math.min(1, 0.5 + 0.02 + 0.48 * (m[i] - 0.5) * 2 * (0.1 + 0.9 * rise));
    d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = Math.round(a * 255);
  }
  spread(d, w, h); g.putImageData(im, 0, 0); return c;
}
/** Nothing has a colour of its own: every empty point takes its neighbour's, so no dark line shows round the paint. */
function spread(d, w, h, passes = 6) {
  for (let p = 0; p < passes; p++) { const s = d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (s[i + 3] || (s[i] | s[i + 1] | s[i + 2])) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y * w + X) * 4; if (s[j] | s[j + 1] | s[j + 2]) { d[i] = s[j]; d[i + 1] = s[j + 1]; d[i + 2] = s[j + 2]; break; } } } }
}

// ---- shapes, in white
/** One thread of paint: thick at the root, thin along its way, and a drop let go beyond its end. */
function thread(g, R, x, y, a, len, w0, w1, o = {}) {
  let px = x, py = y, dir = a, gap = 0, go = 0; const bend = (R.range(-1, 1) * (o.bend ?? 0.3)) / len, f = R.range(3, 8), ph = R() * TAU;
  while (go < len) { const u = go / len, w = Math.max(0.55, w0 * (1 - u) ** (o.pow ?? 1.6) + w1 * (0.75 + 0.25 * Math.sin(u * f + ph))), st = Math.max(0.6, w * 0.4); if (gap > 0) gap -= st; else { blob(g, px, py, w); if (o.dry && u > o.dry && R() < 0.05) gap = R.range(4, 16); } px += Math.cos(dir) * st; py += Math.sin(dir) * st; dir += bend * st; go += st; }
  if (o.bead) bean(g, px + Math.cos(dir) * o.bead * (o.let ?? 1), py + Math.sin(dir) * o.bead * (o.let ?? 1), dir, o.bead, R.range(1.2, 2.8));
  return [px, py, dir];
}
/** A drop on its way: longer than it is wide. */
function bean(g, x, y, a, r, long) { for (let i = 0; i <= 12; i++) { const u = i / 12; blob(g, x + Math.cos(a) * r * long * (u - 0.3), y + Math.sin(a) * r * long * (u - 0.3), r * (0.28 + 0.72 * Math.sin(Math.PI * (0.15 + 0.7 * u)) * (0.4 + 0.6 * u))); } }
/** Many bristles from a middle outwards; `far(angle)` says how far the paint was thrown that way. */
function bristles(g, R, cx, cy, n, r0, far, w) {
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R.range(-0.03, 0.03), l = far(a) * R.range(0.72, 1) ** 1.2; thread(g, R, cx + Math.cos(a) * r0 * R.range(0.2, 1), cy + Math.sin(a) * r0 * R.range(0.2, 1), a + R.range(-0.05, 0.05), Math.max(4, l - r0), R.range(0.6, 1.3) * w, R.range(0.12, 0.3) * w, { pow: R.range(0.55, 1.1), bend: 0.4, dry: 0.62 }); }
}
/** How far paint is thrown each way: a few great tongues, valleys between them. */
function lobes(R, n, lo, hi, lean = null, spread = 1) {
  const L = Array.from({ length: n }, (_, i) => [(i / n) * TAU + R.range(-0.25, 0.25), R.range(0.35, 1), R.range(0.09, 0.2) * spread]);
  return (a) => { let k = 0; for (const [b, h, w] of L) { const d = Math.atan2(Math.sin(a - b), Math.cos(a - b)); k = Math.max(k, h * Math.exp(-((d / w) ** 2))); } const push = lean === null ? 1 : 0.72 + 0.34 * Math.max(0, Math.cos(a - lean)); return (lo + (hi - lo) * k) * push; };
}
const specks = (g, R, n, f) => { for (let i = 0; i < n; i++) { const [x, y, r] = f(i); blob(g, x, y, r); } };

/** The great burst of a headshot: a crown of thrown paint all round, further to the right and up. */
function burst(R, S) {
  const [c, g] = cv(S, S), cx = S * 0.46, cy = S * 0.54, M = S / 512, far = lobes(R, 13, S * 0.13, S * 0.47, -0.5, 0.9); g.fillStyle = '#fff';
  for (let i = 0; i < 10; i++) { const a = R() * TAU; blob(g, cx + Math.cos(a) * S * 0.05, cy + Math.sin(a) * S * 0.05, S * R.range(0.04, 0.075)); }
  bristles(g, R, cx, cy, 210, S * 0.07, far, 6.5 * M);
  for (let i = 0; i < 46; i++) { const a = R() * TAU, l = Math.max(far(a), S * 0.2) * R.range(0.8, 1.12); thread(g, R, cx + Math.cos(a) * S * 0.08, cy + Math.sin(a) * S * 0.08, a, Math.min(l, S * 0.45) - S * 0.08, R.range(2, 5) * M, R.range(0.8, 1.5) * M, { bead: R.range(2, 6) * M, let: 3, bend: 0.5, dry: 0.5 }); }
  for (let i = 0; i < 34; i++) { const a = R() * TAU, l = Math.min(S * 0.45, Math.max(far(a), S * 0.17) * R.range(1.02, 1.3)); bean(g, cx + Math.cos(a) * l, cy + Math.sin(a) * l, a, R.range(2.5, 8.5) * M, R.range(1.4, 3.4)); }
  specks(g, R, 130, () => { const a = R() * TAU, l = Math.min(S * 0.47, Math.max(far(a), S * 0.16) * R.range(0.8, 1.35)); return [cx + Math.cos(a) * l, cy + Math.sin(a) * l, R() ** 2 * 3.6 * M + 0.8]; });
  return wet(c, { deep: 8 * M });
}

/** A stroke flung off a loaded brush, along +x: full at the head, split into bristles at the tail. */
function stroke(R, W, H) {
  const [c, g] = cv(W, H); g.fillStyle = '#fff'; const mid = H / 2, bow = R.range(-0.2, 0.2) * H, wob = R() * 6;
  const line = (u, off) => [W * (0.03 + 0.9 * u), mid + bow * (Math.sin(u * Math.PI) - 0.5) + off * H * (0.045 + 0.24 * (u < 0.74 ? (u / 0.74) ** 1.7 : 1 - 0.35 * ((u - 0.74) / 0.26) ** 2)) * (1 + 0.16 * Math.sin(u * 9 + wob + off * 2))];
  for (let k = 0; k < 54; k++) { const off = R.range(-1, 1), start = R() ** 1.2 * 0.6, end = 0.97 - R() ** 2 * 0.24, w = R.range(1, 4.4); let gap = 0; for (let i = 0; i <= 420; i++) { const u = start + (end - start) * (i / 420); if (gap > 0) { gap--; continue; } if (R() < 0.014 * Math.max(0.15, 1.2 - u * 2)) gap = R.range(4, 26); const [x, y] = line(u, off); blob(g, x, y, Math.max(0.6, w * (0.3 + 0.7 * Math.min(1, u * 1.9)) * (1 - 0.75 * Math.max(0, (u - end + 0.1) / 0.1)))); } }
  for (let i = 0; i < 6; i++) { const [x, y] = line(R.range(0.62, 0.8), R.range(-0.6, 0.6)); blob(g, x, y, R.range(5, 11)); }
  for (let i = 0; i < 12; i++) { const u = R.range(0.72, 1), [x, y] = line(u, R.range(-1.2, 1.2)); bean(g, Math.min(W - 16, x + R.range(8, 34)), Math.min(H - 8, Math.max(8, y)), R.range(-0.12, 0.12), R.range(1.5, 5), R.range(1.6, 4)); }
  specks(g, R, 24, () => { const [x, y] = line(R.range(0.02, 1), R.range(-1.7, 1.7)); return [Math.min(W - 6, x), Math.min(H - 6, Math.max(6, y)), R.range(0.8, 2.8)]; });
  return wet(c, { deep: 6 });
}

/** Where a stroke lands: a splash with its reach along +x. */
function splat(R, S) {
  const [c, g] = cv(S, S), cx = S * 0.33, cy = S * 0.5; g.fillStyle = '#fff';
  for (let i = 0; i < 9; i++) blob(g, cx + R.range(-0.09, 0.12) * S, cy + R.range(-0.1, 0.1) * S, R.range(0.05, 0.11) * S);
  const far = lobes(R, 9, S * 0.1, S * 0.4, null, 1), on = (a) => far(a) * (0.42 + 0.95 * Math.max(0, Math.cos(a)) ** 1.6); bristles(g, R, cx, cy, 110, S * 0.07, on, 4.6);
  for (let i = 0; i < 16; i++) { const a = R.range(-0.7, 0.7), l = S * R.range(0.24, 0.56); thread(g, R, cx + Math.cos(a) * S * 0.07, cy + Math.sin(a) * S * 0.07, a, l, R.range(1.5, 4), 0.9, { bead: R.range(1.5, 4), let: 3, dry: 0.5 }); }
  specks(g, R, 42, () => { const a = R.range(-0.8, 0.8), l = S * R.range(0.2, 0.64); return [cx + Math.cos(a) * l, cy + Math.sin(a) * l, R() ** 2 * 5 + 0.9]; });
  return wet(c, { deep: 9 });
}
function blot(R, S, big = 1) {
  const [c, g] = cv(S, S), m = S / 2; g.fillStyle = '#fff';
  for (let i = 0; i < 12; i++) { const a = R() * TAU, l = R() * S * 0.12 * big; blob(g, m + Math.cos(a) * l, m + Math.sin(a) * l, R.range(0.06, 0.13) * S * big); }
  bristles(g, R, m, m, 130, S * 0.08, lobes(R, 11, S * 0.15, S * 0.42, null, 0.9), 4.6);
  for (let i = 0; i < 14; i++) { const a = R() * TAU; thread(g, R, m, m, a, S * R.range(0.25, 0.4), R.range(2, 4), 0.9, { bead: R.range(1.5, 4), let: 3, dry: 0.5 }); }
  specks(g, R, 40, () => { const a = R() * TAU, l = S * R.range(0.22, 0.47); return [m + Math.cos(a) * l, m + Math.sin(a) * l, R() ** 2 * 5 + 0.9]; });
  return wet(c, { deep: 10 });
}
function pool(R, S) {
  const [c, g] = cv(S, S), m = S / 2; g.fillStyle = '#fff';
  for (let i = 0; i < 26; i++) { const a = R() * TAU, l = Math.sqrt(R()) * S * 0.27; blob(g, m + Math.cos(a) * l * 1.15, m + Math.sin(a) * l * 0.95, R.range(0.09, 0.15) * S); }
  specks(g, R, 12, () => { const a = R() * TAU, l = S * R.range(0.4, 0.47); return [m + Math.cos(a) * l, m + Math.sin(a) * l, R.range(1.5, 5)]; });
  return wet(c, { deep: 20, pal: [[60, 10, 14], [112, 18, 18], [142, 24, 20], [166, 34, 26]], shine: 0.993 });
}
/** On a wall: the splash above, long drips below it. */
function wall(R, W, H) {
  const [c, g] = cv(W, H), cx = W / 2, cy = H * 0.27; g.fillStyle = '#fff';
  for (let i = 0; i < 14; i++) { const a = R() * TAU, l = R() * W * 0.17; blob(g, cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.9, R.range(0.07, 0.14) * W); }
  bristles(g, R, cx, cy, 130, W * 0.09, lobes(R, 12, W * 0.16, W * 0.46, null, 0.9), 4.8);
  for (let i = 0; i < 14; i++) { const a = R() * TAU; thread(g, R, cx, cy, a, W * R.range(0.28, 0.42), R.range(2, 4), 0.9, { bead: R.range(1.5, 4), let: 3, dry: 0.5 }); }
  for (let i = 0; i < 11; i++) { const x = cx + R.range(-0.3, 0.3) * W, l = H * R.range(0.16, 0.62) * (1 - Math.abs(x - cx) / W), w = R.range(2.6, 5.6); let X = x; for (let y = cy; y < Math.min(H - 12, cy + l + W * 0.12); y += 1.5) { X += R.range(-0.12, 0.12); blob(g, X, y, w * (1 - 0.35 * ((y - cy) / (l + 1)))); } blob(g, X, Math.min(H - 11, cy + l + W * 0.12), w * 1.45); }
  specks(g, R, 60, () => { const a = R() * TAU, l = W * R.range(0.24, 0.49); return [cx + Math.cos(a) * l, cy + Math.sin(a) * l, R() ** 2 * 5 + 0.9]; });
  return wet(c, { deep: 9 });
}
/** A ring swept once round with a dry brush. Pale: the game tints it. */
function ring(R, S) {
  const [c, g] = cv(S, S), m = S / 2; g.fillStyle = '#fff'; const a0 = R() * TAU;
  for (let k = 0; k < 15; k++) { const r = S * (0.385 + 0.0062 * k), w = R.range(0.8, 2.6), end = TAU * R.range(0.86, 0.99); let gap = 0; for (let i = 0; i < 520; i++) { const u = i / 520; if (gap > 0) { gap--; continue; } if (R() < 0.012 + u * 0.03) gap = R.range(3, 6 + u * 26); const a = a0 + u * end; blob(g, m + Math.cos(a) * (r + Math.sin(a * 2 + 1) * 2), m + Math.sin(a) * (r + Math.sin(a * 2 + 1) * 2), w * (1 - u * 0.35)); } }
  specks(g, R, 46, () => { const a = R() * TAU, l = S * R.range(0.42, 0.485); return [m + Math.cos(a) * l, m + Math.sin(a) * l, R.range(0.7, 2.2)]; });
  return wet(c, { deep: 5, pal: [[214, 190, 160], [236, 216, 184], [250, 236, 208], [255, 246, 226]], glint: null });
}
function drop(R, W, H, k) {
  const [c, g] = cv(W, H), y = H / 2; g.fillStyle = '#fff';
  if (k === 0) { for (let i = 0; i <= 60; i++) { const u = i / 60; blob(g, W * (0.12 + 0.62 * u), y + Math.sin(u * 5) * 1.5, 1.5 + (H * 0.27) * u ** 2.1); } } else if (k === 1) { for (let i = 0; i <= 60; i++) { const u = i / 60; blob(g, W * (0.08 + 0.72 * u), y + Math.sin(u * 7) * 3, 1.6 + 8 * u ** 3 + 5 * Math.exp(-((u - 0.4) ** 2) * 60)); } blob(g, W * 0.86, y - 5, 4); } else { blob(g, W * 0.42, y, H * 0.27); blob(g, W * 0.54, y + 3, H * 0.2); blob(g, W * 0.72, y - 5, 5); blob(g, W * 0.2, y + 4, 3.4); }
  return wet(c, { deep: 6 });
}

// ---- soft things
function flash(R, S) {
  const [c, g] = cv(S, S), m = S / 2, gr = g.createRadialGradient(m, m, 0, m, m, m); for (const [at, col] of [[0, 'rgba(255,252,232,1)'], [0.14, 'rgba(255,232,160,0.95)'], [0.34, 'rgba(255,178,74,0.5)'], [0.7, 'rgba(240,130,40,0.12)'], [1, 'rgba(220,110,30,0)']]) gr.addColorStop(at, col); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const a = R() * TAU, l = R.range(0.2, 0.47) * S, b = R.range(-0.16, 0.16); g.strokeStyle = `rgba(255,${Math.round(R.range(165, 238))},${Math.round(R.range(80, 165))},${R.range(0.14, 0.42)})`; g.lineWidth = R.range(1.5, 8); g.beginPath(); g.moveTo(m + Math.cos(a) * 10, m + Math.sin(a) * 10); g.quadraticCurveTo(m + Math.cos(a) * l * 0.6, m + Math.sin(a) * l * 0.6, m + Math.cos(a + b) * l, m + Math.sin(a + b) * l); g.stroke(); }
  return c;
}
/** A rolling cloud: heads of many sizes, each lit on its upper left, soft at the rim. */
function puff(R, S, light, dark, o = {}) {
  const [c, g] = cv(S, S), m = S / 2, heads = Array.from({ length: o.n ?? 30 }, () => { const a = R() * TAU, l = Math.sqrt(R()) * S * 0.25; return [m + Math.cos(a) * l, m + Math.sin(a) * l * 0.88, S * R.range(0.09, 0.19)]; }).sort((p, q) => p[1] - q[1]);
  for (const [x, y, r] of heads) {
    let gr = g.createRadialGradient(x, y, r * 0.2, x, y, r); gr.addColorStop(0, `rgba(${dark},0.6)`); gr.addColorStop(0.62, `rgba(${dark},0.34)`); gr.addColorStop(1, `rgba(${dark},0)`); g.fillStyle = gr; blob(g, x, y, r);
    const hx = x - r * 0.26, hy = y - r * 0.32; gr = g.createRadialGradient(hx, hy, 0, hx, hy, r * 0.72); gr.addColorStop(0, `rgba(${light},0.85)`); gr.addColorStop(0.55, `rgba(${light},0.42)`); gr.addColorStop(1, `rgba(${light},0)`); g.fillStyle = gr; blob(g, hx, hy, r * 0.72);
  }
  if (o.specks) { g.fillStyle = `rgba(${dark},0.9)`; specks(g, R, o.specks, () => { const a = R() * TAU, l = Math.sqrt(R()) * S * 0.44; return [m + Math.cos(a) * l, m + Math.sin(a) * l, R() ** 2 * 3.6 + 0.6]; }); }
  const im = g.getImageData(0, 0, S, S), d = im.data; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const r = Math.hypot(x - m, y - m) / m, i = (y * S + x) * 4 + 3; d[i] *= r > 0.96 ? 0 : r > 0.8 ? (0.96 - r) / 0.16 : 1; } spread(d, S, S, 3); g.putImageData(im, 0, 0);
  return c;
}
function tongue(R, W, H) { const [c, g] = cv(W, H), gr = g.createLinearGradient(0, 0, W, 0); for (const [at, col] of [[0, 'rgba(255,252,230,1)'], [0.28, 'rgba(255,220,130,0.96)'], [0.66, 'rgba(248,158,58,0.6)'], [1, 'rgba(230,110,30,0)']]) gr.addColorStop(at, col); g.strokeStyle = gr; g.lineCap = 'round'; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { const y = H / 2 + R.range(-0.24, 0.24) * H, x = W * R.range(0.55, 0.98); g.lineWidth = R.range(3, 13); g.beginPath(); g.moveTo(8, H / 2 + (y - H / 2) * 0.35); g.quadraticCurveTo(W * 0.3, y + (y - H / 2) * 0.5, x, H / 2 + (y - H / 2) * 0.35); g.stroke(); } return c; }
const round = (S, stops) => { const [c, g] = cv(S, S), gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); for (const [at, col] of stops) gr.addColorStop(at, col); g.fillStyle = gr; g.fillRect(0, 0, S, S); return c; };
function star(R, S) { const [c, g] = cv(S, S), m = S / 2; g.drawImage(round(S, [[0, 'rgba(255,252,238,1)'], [0.22, 'rgba(255,238,200,0.75)'], [0.6, 'rgba(255,210,150,0.12)'], [1, 'rgba(255,200,140,0)']]), 0, 0); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + R.range(-0.14, 0.14), l = m * (i % 2 ? R.range(0.5, 0.7) : R.range(0.86, 0.98)); g.fillStyle = 'rgba(255,246,222,0.95)'; g.beginPath(); g.moveTo(m + Math.cos(a) * l, m + Math.sin(a) * l); g.lineTo(m + Math.cos(a + 1.57) * 6, m + Math.sin(a + 1.57) * 6); g.lineTo(m + Math.cos(a - 1.57) * 6, m + Math.sin(a - 1.57) * 6); g.fill(); } return c; }
function streak(W, H) { const [c, g] = cv(W, H), gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.25, 'rgba(255,238,190,0.9)'); gr.addColorStop(1, 'rgba(255,224,160,0.35)'); g.fillStyle = gr; g.filter = 'blur(2px)'; g.fillRect(0, H * 0.3, W, H * 0.4); return c; }

/** The whole sheet as one canvas. */
export function paintSheet(seed = 3) {
  const [c, g] = cv(...SHEET);
  const make = {
    burst: (i, w) => burst(rng(seed + 11 + i * 7), w), stroke: (i, w, h) => stroke(rng(seed + 31 + i * 5), w, h), wall: (i, w, h) => wall(rng(seed + 53 + i * 3), w, h), splat: (i, w) => splat(rng(seed + 71 + i * 3), w), blot: (i, w) => blot(rng(seed + 83 + i * 3), w), pool: (i, w) => pool(rng(seed + 91), w), ring: (i, w) => ring(rng(seed + 97), w), drop: (i, w, h) => drop(rng(seed + 101 + i), w, h, i),
    flash: (i, w) => flash(rng(seed + 113 + i), w), smoke: (i, w) => puff(rng(seed + 127 + i * 3), w, '255,248,230', '150,166,172'), mist: (i, w) => puff(rng(seed + 139 + i * 3), w, '206,48,34', '120,18,18', { n: 24, specks: 150 }), tongue: (i, w, h) => tongue(rng(seed + 151), w, h), streak: (i, w, h) => streak(w, h), star: (i, w) => star(rng(seed + 157), w),
    ember: (i, w) => round(w, [[0, 'rgba(255,248,214,1)'], [0.35, 'rgba(255,196,96,0.9)'], [1, 'rgba(255,140,40,0)']]), glow: (i, w) => round(w, [[0, 'rgba(255,230,170,0.9)'], [0.4, 'rgba(255,176,86,0.3)'], [1, 'rgba(255,140,60,0)']]),
  };
  for (const [name, cell] of Object.entries(CELLS)) cell.at.forEach(([x, y, w, h], i) => g.drawImage(make[name](i, w, h), x, y));
  return c;
}
