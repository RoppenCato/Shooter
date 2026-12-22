// The studio's paint: surfaces painted in code that tile on every side, in one of three hands.
//   'soft'  fine and real: grain, small stains, quiet colour
//   'bold'  big flat shapes, few clean marks
//   'brush' thick bristly strokes, each its own colour
// Every picture is made from a seed, so the same call gives the same picture. The painters only use the plain 2D
// canvas, so they run in the stage (the browser) and can be moved to Node later for the game's WebP files.
// Virgil, AD, 2026-12-22.

import { rng } from './boot.js';

export const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const rgbCss = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
export const mixRgb = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hslToRgb([h, s, l]) {
  const f = (n) => { const k = (n + h * 12) % 12; const a = s * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return [f(0), f(8), f(4)];
}
/** A colour moved a little: dh in turns of hue, ds and dl as parts of one. */
export function shift(c, dh, ds, dl) {
  const [h, s, l] = rgbToHsl(c);
  return hslToRgb([(h + dh + 1) % 1, Math.max(0, Math.min(1, s + ds)), Math.max(0.02, Math.min(0.98, l + dl))]);
}

export function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

/** Draws fn at every copy of the tile it can touch, so a mark that crosses an edge comes back in on the other side. */
function wrap(g, S, x, y, reach, fn) {
  for (let dx = -S; dx <= S; dx += S) {
    if (x + dx + reach < 0 || x + dx - reach > S) continue;
    for (let dy = -S; dy <= S; dy += S) {
      if (y + dy + reach < 0 || y + dy - reach > S) continue;
      g.save(); g.translate(dx, dy); fn(); g.restore();
    }
  }
}

/** One stroke of the brush from (x, y) along an angle. In the 'brush' hand it is made of bristles. */
function stroke(g, S, R, x, y, ang, len, wid, c, alpha, hand) {
  const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
  wrap(g, S, x + dx / 2, y + dy / 2, len / 2 + wid, () => {
    g.lineCap = 'round';
    if (hand === 'brush' && wid > 3) {
      const n = Math.max(2, Math.round(wid / 2.5));
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      for (let i = 0; i < n; i++) {
        const o = (i / (n - 1) - 0.5) * wid;
        const cc = shift(c, 0, 0, R.range(-0.035, 0.035));
        g.strokeStyle = rgbCss(cc, alpha * R.range(0.55, 1));
        g.lineWidth = (wid / n) * 1.5;
        const t0 = R.range(0, 0.12), t1 = R.range(0.86, 1);
        g.beginPath();
        g.moveTo(x + nx * o + dx * t0, y + ny * o + dy * t0);
        g.lineTo(x + nx * o + dx * t1, y + ny * o + dy * t1);
        g.stroke();
      }
    } else {
      g.strokeStyle = rgbCss(c, alpha);
      g.lineWidth = wid;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke();
    }
  });
}

function blot(g, S, x, y, r, c, alpha) {
  wrap(g, S, x, y, r, () => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgbCss(c, alpha)); gr.addColorStop(1, rgbCss(c, 0));
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  });
}

/** Many strokes over the whole tile. o: n, len [a,b], wid [a,b], ang, spread, cols (rgb list), alpha [a,b], vary. */
function field(g, S, R, hand, o) {
  for (let i = 0; i < o.n; i++) {
    const c0 = R.pick(o.cols);
    const v = o.vary ?? 0.03;
    const c = shift(c0, R.range(-v, v) * 0.5, R.range(-v, v), R.range(-v, v));
    stroke(g, S, R, R() * S, R() * S, (o.ang ?? 0) + R.range(-1, 1) * (o.spread ?? Math.PI), R.range(o.len[0], o.len[1]), R.range(o.wid[0], o.wid[1]), c, R.range(o.alpha[0], o.alpha[1]), hand);
  }
}

// How much of everything each hand uses.
const HAND = {
  soft: { many: 1, size: 1, vary: 0.03, alpha: 1 },
  bold: { many: 0.12, size: 2.6, vary: 0.012, alpha: 0.8 },
  brush: { many: 0.5, size: 2.1, vary: 0.07, alpha: 1 },
};

// --- the surfaces -------------------------------------------------------------------------------------------------

function ground(g, S, R, hand, cols, o = {}) {
  const H = HAND[hand], k = S / 1024;
  g.fillStyle = rgbCss(cols[0]); g.fillRect(0, 0, S, S);
  // big quiet patches first, so no two square metres are the same colour
  for (let i = 0; i < 26; i++) blot(g, S, R() * S, R() * S, R.range(90, 260) * k, shift(R.pick(cols), 0, 0, R.range(-0.04, 0.04)), hand === 'bold' ? 0.5 : 0.3);
  field(g, S, R, hand, { n: 1500 * H.many, len: [10 * k * H.size, 34 * k * H.size], wid: [4 * k * H.size, 12 * k * H.size], cols, alpha: [0.2 * H.alpha, 0.5 * H.alpha], vary: H.vary, ang: o.ang ?? 0, spread: o.spread ?? Math.PI });
  if (hand !== 'bold') {
    // small stones: a dark side, a light top
    const dark = shift(cols[cols.length - 1], 0, -0.05, -0.16), light = shift(cols[2 % cols.length], 0, -0.05, 0.12);
    for (let i = 0; i < (o.stones ?? 150) * H.many; i++) {
      const x = R() * S, y = R() * S, r = R.range(1.5, 5) * k * H.size;
      wrap(g, S, x, y, r * 2, () => {
        g.fillStyle = rgbCss(dark, 0.3); g.beginPath(); g.ellipse(x + r * 0.3, y + r * 0.35, r, r * 0.7, 0, 0, 7); g.fill();
        g.fillStyle = rgbCss(light, 0.38); g.beginPath(); g.ellipse(x, y, r * 0.8, r * 0.55, 0, 0, 7); g.fill();
      });
    }
  }
  if (o.blades) {
    // dry grass seen from above: short curved blades in clumps
    const n = o.blades * H.many * (hand === 'bold' ? 2.5 : 1);
    for (let i = 0; i < n; i++) {
      const cx = R() * S, cy = R() * S, m = Math.round(R.range(4, 9));
      const lean = R.range(0, Math.PI * 2);
      for (let j = 0; j < m; j++) {
        const c = shift(R.pick(o.bladeCols), R.range(-0.01, 0.01), R.range(-0.05, 0.05), R.range(-0.07, 0.09));
        stroke(g, S, R, cx + R.range(-9, 9) * k, cy + R.range(-9, 9) * k, lean + R.range(-0.7, 0.7), R.range(12, 30) * k * (hand === 'soft' ? 1 : 1.5), R.range(1.2, 2.6) * k * H.size, c, R.range(0.55, 0.95), hand);
      }
    }
  }
}

/** Boards. across: how many boards across the tile. upright: the boards run up and down (a wall) or across (a floor). */
function boards(g, S, R, hand, cols, o = {}) {
  const H = HAND[hand], k = S / 1024, n = o.across ?? 8;
  const gap = hexToRgb(o.gap ?? '#2a1c14'), bleach = hexToRgb(o.bleach ?? '#9f9f96');
  const edges = [0];
  for (let i = 1; i < n; i++) edges.push(Math.round((i + R.range(-0.16, 0.16)) * (S / n)));
  edges.push(S);
  const T = canvas(S); const t = T.getContext('2d'); // painted upright, turned at the end for floors
  for (let i = 0; i < n; i++) {
    const x0 = edges[i], x1 = edges[i + 1], w = x1 - x0;
    const base = shift(R.pick(cols), R.range(-0.008, 0.008), R.range(-0.04, 0.04), R.range(-0.05, 0.05));
    t.save();
    t.beginPath(); t.rect(x0, 0, w, S); t.clip();
    t.fillStyle = rgbCss(base); t.fillRect(x0, 0, w, S);
    // the grain: long strokes along the board
    const grains = Math.round((hand === 'soft' ? 46 : hand === 'brush' ? 13 : 3) * (w / (S / n)));
    for (let j = 0; j < grains; j++) {
      const c = shift(base, 0, R.range(-0.04, 0.02), R.range(-0.09, 0.08));
      const gx = x0 + R() * w, wob = R.range(-0.012, 0.012);
      stroke(t, S, R, gx, R() * S, Math.PI / 2 + wob, R.range(S * 0.25, S * 0.9), (hand === 'soft' ? R.range(1, 3.5) : hand === 'brush' ? R.range(8, 20) : R.range(10, 26)) * k, c, hand === 'soft' ? R.range(0.25, 0.6) : R.range(0.35, 0.75), hand);
    }
    // sun-bleached streaks: old wood goes silver
    for (let j = 0; j < (hand === 'bold' ? 1 : 3); j++) {
      if (R() < (o.weather ?? 0.6)) stroke(t, S, R, x0 + R() * w, R() * S, Math.PI / 2, R.range(S * 0.3, S * 0.8), R.range(w * 0.15, w * 0.5), bleach, R.range(0.1, 0.26), hand);
    }
    // a knot now and then
    if (hand !== 'bold' && R() < 0.35) {
      const kx = x0 + w * R.range(0.25, 0.75), ky = R() * S, kr = R.range(5, 11) * k;
      wrap(t, S, kx, ky, kr * 3, () => {
        t.strokeStyle = rgbCss(shift(base, 0, 0, -0.14), 0.5); t.lineWidth = 1.5 * k;
        for (let q = 3; q >= 1; q--) { t.beginPath(); t.ellipse(kx, ky, kr * q * 0.6, kr * q, 0, 0, 7); t.stroke(); }
        t.fillStyle = rgbCss(shift(base, 0, 0, -0.2), 0.85); t.beginPath(); t.ellipse(kx, ky, kr * 0.5, kr * 0.8, 0, 0, 7); t.fill();
      });
    }
    t.restore();
  }
  // the gaps between boards: a dark line, a lit edge beside it
  for (let i = 0; i < n; i++) {
    const x = edges[i];
    const wob = hand === 'brush' ? 2.2 * k : hand === 'soft' ? 0.8 * k : 0;
    for (const [off, c, a, lw] of [[0, gap, 0.9, (hand === 'bold' ? 5 : 3.2) * k], [(hand === 'bold' ? 5 : 3.4) * k, mixRgb(hexToRgb('#ffe9c4'), cols[0], 0.45), 0.32, 1.6 * k]]) {
      t.strokeStyle = rgbCss(c, a); t.lineWidth = lw;
      for (const dx of [0, S]) {
        t.beginPath();
        for (let y = 0; y <= S; y += 32) { const xx = x + dx + off + Math.sin(y * 0.02 + i * 3) * wob; if (y === 0) t.moveTo(xx, y); else t.lineTo(xx, y); }
        t.stroke();
      }
    }
  }
  // nails: two rows, where the rails behind the boards would be
  if (hand !== 'bold' && o.nails !== false) {
    for (const ry of [0.24, 0.76]) {
      for (let i = 0; i < n; i++) {
        const x = (edges[i] + edges[i + 1]) / 2 + R.range(-6, 6) * k, y = ry * S + R.range(-5, 5) * k;
        t.fillStyle = rgbCss(hexToRgb('#3a2418'), 0.2); t.fillRect(x - 1 * k, y, 2.2 * k, R.range(14, 40) * k); // the rust that ran
        t.fillStyle = rgbCss(hexToRgb('#1d1410'), 0.85); t.beginPath(); t.arc(x, y, 2.6 * k, 0, 7); t.fill();
      }
    }
  }
  if (o.upright === false) { g.save(); g.translate(S, 0); g.rotate(Math.PI / 2); g.drawImage(T, 0, 0); g.restore(); } else g.drawImage(T, 0, 0);
}

function adobe(g, S, R, hand, cols) {
  const H = HAND[hand], k = S / 1024;
  g.fillStyle = rgbCss(cols[0]); g.fillRect(0, 0, S, S);
  for (let i = 0; i < 30; i++) blot(g, S, R() * S, R() * S, R.range(100, 300) * k, shift(R.pick(cols), 0, 0, R.range(-0.05, 0.05)), 0.32);
  // the trowel: wide, low strokes mostly across
  field(g, S, R, hand, { n: 520 * H.many, len: [40 * k * H.size, 130 * k * H.size], wid: [10 * k * H.size, 30 * k * H.size], cols, alpha: [0.12 * H.alpha, 0.3 * H.alpha], vary: H.vary, ang: 0, spread: 0.5 });
  if (hand !== 'bold') {
    // straw in the mud
    field(g, S, R, 'soft', { n: 700 * H.many, len: [5 * k, 13 * k], wid: [0.8 * k, 1.6 * k], cols: [shift(cols[2], 0.01, 0.1, 0.12)], alpha: [0.3, 0.6], vary: 0.02 });
    // hairline cracks
    for (let i = 0; i < 7; i++) {
      let x = R() * S, y = R() * S, a = R.range(1.1, 2.0);
      g.strokeStyle = rgbCss(shift(cols[3], 0, 0, -0.16), 0.5); g.lineWidth = 1.3 * k;
      for (let s = 0; s < 9; s++) {
        const nx = x + Math.cos(a) * 16 * k, ny = y + Math.sin(a) * 16 * k;
        wrap(g, S, x, y, 30 * k, () => { g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); });
        x = nx; y = ny; a += R.range(-0.6, 0.6);
      }
    }
  }
}

function stone(g, S, R, hand, cols) {
  const H = HAND[hand], k = S / 1024, rows = 8, rh = S / rows;
  const mortar = shift(cols[3], 0.0, -0.02, -0.08);
  g.fillStyle = rgbCss(mortar); g.fillRect(0, 0, S, S);
  for (let r = 0; r < rows; r++) {
    let x = R.range(-0.3, 0) * 200 * k - (r % 2) * 90 * k;
    const start = x;
    while (x < S + start) {
      const w = Math.min(R.range(150, 330) * k, S + start - x < 110 * k ? S + start - x : 1e9);
      const c = shift(R.pick(cols), R.range(-0.006, 0.006), R.range(-0.015, 0.02), R.range(-0.035, 0.035));
      const m = (hand === 'bold' ? 4 : 2.2) * k, y = r * rh;
      for (const dx of [0, -S, S]) {
        g.save();
        g.beginPath(); g.roundRect(x + dx + m, y + m, w - m * 2, rh - m * 2, hand === 'bold' ? 3 * k : 9 * k); g.clip();
        g.fillStyle = rgbCss(c); g.fillRect(x + dx, y, w, rh);
        const RR = rng(Math.floor(x * 7 + r * 131 + 17));
        const dabs = Math.round((hand === 'soft' ? 40 : hand === 'brush' ? 14 : 2) * (w / (200 * k)));
        for (let i = 0; i < dabs; i++) {
          const cc = shift(c, 0, RR.range(-0.03, 0.03), RR.range(-0.07, 0.07));
          stroke(g, 1e9, RR, x + dx + RR() * w, y + RR() * rh, RR.range(-0.5, 0.5), RR.range(14, 46) * k * H.size, RR.range(5, 14) * k * H.size, cc, RR.range(0.3, 0.6), hand);
        }
        // light along the top edge, dark along the bottom: each stone stands out of the wall
        g.fillStyle = rgbCss(shift(c, 0, 0, 0.1), 0.5); g.fillRect(x + dx, y + m, w, 5 * k);
        g.fillStyle = rgbCss(shift(c, 0, 0, -0.14), 0.55); g.fillRect(x + dx, y + rh - m - 6 * k, w, 6 * k);
        g.restore();
      }
      x += w;
    }
  }
}

function shingles(g, S, R, hand, cols) {
  const H = HAND[hand], k = S / 1024, rows = 8, rh = S / rows;
  g.fillStyle = rgbCss(cols[3]); g.fillRect(0, 0, S, S);
  for (let r = rows; r >= 0; r--) { // from the eave up, each row lying on the one below
    let x = -R.range(0, 60) * k; const y = S - (r + 1) * rh;
    const RR = rng(900 + (r % rows));
    while (x < S) {
      const w = RR.range(60, 120) * k;
      const c = shift(RR.pick(cols), 0, RR.range(-0.03, 0.03), RR.range(-0.07, 0.08));
      const drop = RR.range(-4, 6) * k;
      for (const dx of [0, -S, S]) for (const dy of [0, S]) {
        g.fillStyle = rgbCss(c);
        g.fillRect(x + dx + 1.5 * k, y + dy, w - 3 * k, rh + 10 * k + drop);
        if (hand !== 'bold') { g.fillStyle = rgbCss(hexToRgb('#9f9f96'), RR.range(0, 0.2)); g.fillRect(x + dx + 1.5 * k, y + dy, w - 3 * k, rh + 10 * k + drop); }
        g.fillStyle = rgbCss(hexToRgb('#1d1410'), 0.5); g.fillRect(x + dx + 1.5 * k, y + dy + rh + 6 * k + drop, w - 3 * k, 4 * k);
        if (hand !== 'bold') for (let i = 0; i < 5; i++) { g.fillStyle = rgbCss(shift(c, 0, 0, RR.range(-0.1, 0.08)), 0.5); g.fillRect(x + dx + RR() * w, y + dy, RR.range(1.5, 4) * k * H.size, rh + 8 * k); }
      }
      x += w;
    }
  }
}

function rock(g, S, R, hand, cols) {
  const H = HAND[hand], k = S / 1024;
  g.fillStyle = rgbCss(cols[0]); g.fillRect(0, 0, S, S);
  // beds of stone lying across, each its own colour, with a wavering edge
  const beds = 9;
  for (let b = 0; b < beds; b++) {
    const y = (b / beds) * S, h = (S / beds) * R.range(0.8, 1.3), c = shift(R.pick(cols), R.range(-0.01, 0.01), R.range(-0.04, 0.04), R.range(-0.06, 0.06));
    const p = R.range(0, 7), q = Math.round(R.range(1, 3));
    g.fillStyle = rgbCss(c, 0.85);
    for (const dy of [0, -S, S]) {
      g.beginPath(); g.moveTo(0, y + dy);
      for (let x = 0; x <= S; x += 16) g.lineTo(x, y + dy + Math.sin((x / S) * Math.PI * 2 * q + p) * 9 * k);
      for (let x = S; x >= 0; x -= 16) g.lineTo(x, y + dy + h + Math.sin((x / S) * Math.PI * 2 * q + p + 1) * 9 * k);
      g.closePath(); g.fill();
    }
  }
  field(g, S, R, hand, { n: 1100 * H.many, len: [14 * k * H.size, 60 * k * H.size], wid: [4 * k * H.size, 13 * k * H.size], cols, alpha: [0.2, 0.5], vary: H.vary, ang: 0, spread: 0.35 });
  if (hand !== 'bold') field(g, S, R, 'soft', { n: 60, len: [30 * k, 120 * k], wid: [1.5 * k, 3 * k], cols: [shift(cols[3], 0, 0, -0.14)], alpha: [0.35, 0.6], ang: Math.PI / 2, spread: 0.3 });
}

/**
 * A surface of the game as a tiling picture. kind: dirt, road, grass, planks, darkWood, floor, adobe, stone, roof,
 * rock, hay, paint (boards under old paint: give opts.colour). P: the palette of look.json. Returns a canvas.
 */
export function paintSurface(kind, P, hand = 'soft', size = 1024, opts = {}) {
  const c = canvas(size);
  const g = c.getContext('2d');
  const R = rng(opts.seed ?? kind.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7));
  const pal = (name) => P[name].map(hexToRgb);
  if (kind === 'dirt') ground(g, size, R, hand, pal('dirt'), { stones: 170 });
  else if (kind === 'road') ground(g, size, R, hand, pal('road'), { stones: 90, ang: Math.PI / 2, spread: 0.9 });
  else if (kind === 'grass') ground(g, size, R, hand, pal('dirt'), { stones: 40, blades: 1500, bladeCols: pal('grass').concat(pal('hay')) });
  else if (kind === 'planks') boards(g, size, R, hand, pal('planks'), { across: 8 });
  else if (kind === 'darkWood') boards(g, size, R, hand, pal('darkWood'), { across: 8, weather: 0.3, gap: '#120708' });
  else if (kind === 'floor') boards(g, size, R, hand, pal('floor'), { across: 7, upright: false, weather: 0.8 });
  else if (kind === 'adobe') adobe(g, size, R, hand, pal('adobe'));
  else if (kind === 'stone') stone(g, size, R, hand, pal('stone'));
  else if (kind === 'roof') shingles(g, size, R, hand, pal('roof'));
  else if (kind === 'rock') rock(g, size, R, hand, pal('rock'));
  else if (kind === 'hay') ground(g, size, R, hand, pal('hay'), { stones: 0, blades: 2600, bladeCols: pal('hay').concat([hexToRgb('#a6824d')]), ang: 0, spread: 0.3 });
  else if (kind === 'paint') {
    // boards under old paint: the paint has thinned and flaked, the wood shows through
    const col = hexToRgb(opts.colour ?? P.cream);
    boards(g, size, R, hand, [col, shift(col, 0, -0.04, -0.05), shift(col, 0, -0.02, 0.04)], { across: opts.across ?? 8, weather: 0.25, bleach: '#d9d2bd', gap: '#3a2a1e' });
    const wood = pal('planks');
    const n = hand === 'bold' ? 16 : hand === 'brush' ? 90 : 260;
    for (let i = 0; i < n * (opts.worn ?? 1); i++) stroke(g, size, R, R() * size, R() * size, Math.PI / 2 + R.range(-0.05, 0.05), R.range(10, 70) * (size / 1024) * HAND[hand].size, R.range(3, 10) * (size / 1024) * HAND[hand].size, R.pick(wood), R.range(0.35, 0.8), hand);
  } else throw new Error('no surface called ' + kind);
  return c;
}

/** The same picture three times across and down, small: how a tiling surface is judged. */
export function tiled3(c, out = 768) {
  const t = canvas(out);
  const g = t.getContext('2d');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.drawImage(c, (i * out) / 3, (j * out) / 3, out / 3, out / 3);
  return t;
}
