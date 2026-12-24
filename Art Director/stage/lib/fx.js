// What a gunfight throws into the air and leaves on the ground, in three takes for Robin to pick from
// (2026-12-22: "I want the blood and shooting effects to be expressive, impactful and artistic").
//
//   1  Cut paper   flat hard shapes in two tones, held on steps, like a poster come alive
//   2  Engraving   drawn in ink lines, as the papers of 1880 drew a gunfight; the lines boil
//   3  Thrown paint  soft and wet: glowing fire, rolling smoke, paint flung off a brush
//
// Every take answers the same calls, which are the game's own events: a shot (flash, smoke, streak), a hit on a man,
// on wood, on dirt, a kill, and the six shells of a reload. Everything is a flat card with a painted picture, facing
// the eye or lying on what was hit: the game can draw all of it from one sheet of pictures.
import * as THREE from 'three';
import { rng } from './boot.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const INK = '#1d1410', CREAM = '#f6ecd2';

export const TAKES = {
  1: { name: 'Cut paper', line: 'Flat hard shapes in two tones, held on steps, like a poster come alive.' },
  2: { name: 'Engraving', line: 'Drawn in ink lines, as the papers of 1880 drew a gunfight.' },
  3: { name: 'Thrown paint', line: 'Soft and wet: glowing fire, rolling smoke, paint flung off a brush.' },
};

// ---------- painting ----------

function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
/** A closed path through points, rounded or sharp. */
function path(g, pts, round = true) {
  g.beginPath();
  if (!round) { pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); return; }
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  g.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
  g.closePath();
}
const ring = (cx, cy, n, rad, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * TAU, r = rad(i, a); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const star = (R, cx, cy, n, r0, r1, a0 = 0) => ring(cx, cy, n * 2, (i) => (i % 2 ? r1 * R.range(0.75, 1.2) : r0 * R.range(0.7, 1.25)), a0);
/** A splash: lobes that reach further towards dir (radians; null for all round). */
const splash = (R, cx, cy, r, lobes, dir = null, reach = 0.8) => ring(cx, cy, lobes * 2, (i, a) => {
  const push = dir === null ? 1 : 1 + reach * Math.max(0, Math.cos(a - dir)) ** 2 - 0.25 * Math.max(0, -Math.cos(a - dir));
  return (i % 2 ? r * R.range(0.24, 0.36) : r * R.range(0.5, 0.82) * push);
}, R() * TAU);
/** A cloud: the outline of several discs along an arch. */
const cloud = (R, cx, cy, r, n) => Array.from({ length: n }, (_, i) => {
  const a = Math.PI + (i / (n - 1)) * Math.PI, k = R.range(0.34, 0.5);
  return [cx + Math.cos(a) * r * 0.55 + R.range(-0.05, 0.05) * r, cy + Math.sin(a) * r * 0.22 + R.range(-0.06, 0.1) * r, r * k];
}).concat([[cx, cy + r * 0.12, r * 0.42], [cx - r * 0.3, cy + r * 0.2, r * 0.3], [cx + r * 0.32, cy + r * 0.18, r * 0.3]]);
const discs = (g, list, grow = 0) => { for (const [x, y, r] of list) { g.beginPath(); g.arc(x, y, Math.max(0.5, r + grow), 0, TAU); g.fill(); } };
/** A drop with a tail, pointing along +x. */
function drop(g, x, y, len, wid) {
  g.beginPath(); g.moveTo(x - len * 0.6, y); g.quadraticCurveTo(x + len * 0.1, y - wid, x + len * 0.4, y - wid * 0.55);
  g.arc(x + len * 0.4, y, wid * 0.55, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(x + len * 0.1, y + wid, x - len * 0.6, y); g.closePath();
}
/** A second, lighter tone inside a shape already drawn: the same shape, smaller, pushed towards the light. */
function tone(g, S, draw, colour, dx = -0.035, dy = -0.045, k = 0.84) {
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = colour;
  g.translate(S / 2 + dx * S, S / 2 + dy * S); g.scale(k, k); g.translate(-S / 2, -S / 2); draw(); g.fill(); g.restore();
}
/** One tapering ink line from a to b. */
function stroke(g, x0, y0, x1, y1, w0, w1, colour) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  g.fillStyle = colour; g.beginPath();
  g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x1 + nx * w1, y1 + ny * w1); g.lineTo(x1 - nx * w1, y1 - ny * w1); g.lineTo(x0 - nx * w0, y0 - ny * w0); g.closePath(); g.fill();
}

// Take 1: cut paper. Two flat tones, a hard edge, nothing soft.
function paintPaper(R) {
  const S = 256, T = {};
  const two = (dark, light, draw, o = {}) => { const [c, g] = cv(S); g.fillStyle = dark; draw(g); g.fill(); if (light) tone(g, S, () => draw(g), light, o.dx, o.dy, o.k); return tex(c); };
  T.flash = [0, 1, 2].map((i) => {
    const [c, g] = cv(S), a = R() * TAU, k = [1, 0.74, 0.5][i];
    g.fillStyle = '#f0a02c'; path(g, star(R, S / 2, S / 2, 8, 124 * k, 46 * k, a), false); g.fill();
    g.fillStyle = '#ffd65e'; path(g, star(R, S / 2, S / 2, 8, 96 * k, 38 * k, a + 0.2), false); g.fill();
    g.fillStyle = '#fff6d8'; path(g, star(R, S / 2, S / 2, 6, 58 * k, 24 * k, a + 0.5), false); g.fill();
    return tex(c);
  });
  T.tongue = [1, 0.66].map((k) => { const [c, g] = cv(256, 96);
    g.fillStyle = '#f0a02c'; path(g, [[6, 48], [50, 10], [96, 30], [150, 20], [250 * k, 48], [150, 76], [96, 66], [50, 86]], false); g.fill();
    g.fillStyle = '#ffd65e'; path(g, [[14, 48], [54, 22], [100, 38], [200 * k, 48], [100, 58], [54, 74]], false); g.fill();
    g.fillStyle = '#fff6d8'; path(g, [[20, 48], [58, 34], [140 * k, 48], [58, 62]], false); g.fill();
    return tex(c); });
  T.ember = (() => { const [c, g] = cv(64); g.fillStyle = '#fff0b8'; path(g, [[32, 2], [62, 32], [32, 62], [2, 32]], false); g.fill(); return tex(c); })();
  T.spark = [0, 1].map(() => { const [c, g] = cv(S); g.fillStyle = '#fff6d8'; path(g, star(R, S / 2, S / 2, 5, 120, 30, R() * TAU), false); g.fill(); return tex(c); });
  // smoke: a scalloped cloud, then the same cloud eaten away in three stages
  T.smoke = [0, 1, 2].map(() => {
    const list = cloud(R, S / 2, S / 2 + 10, 104, 6);
    return [0, -9, -20, -32].map((eat) => {
      const [c, g] = cv(S);
      g.fillStyle = '#aebdbe'; discs(g, list, eat);
      g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#f4ecd8'; g.translate(-10, -14); discs(g, list, eat - 6); g.restore();
      if (eat < -9) { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < (eat < -20 ? 7 : 4); i++) { g.beginPath(); g.arc(R.range(60, 196), R.range(70, 190), R.range(8, 20), 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; }
      return tex(c);
    });
  });
  const RED = '#7a1b17', RED2 = '#c8301f';
  T.splash = [0, 1, 2].map(() => { const pts = splash(R, S / 2 - 16, S / 2, 122, 7, 0, 0.75); return two(RED, RED2, (g) => path(g, pts)); });
  T.burst = [0, 1].map(() => { const pts = splash(R, S / 2, S / 2, 150, 9, null); return two(RED, RED2, (g) => path(g, pts)); });
  T.drop = two(RED, RED2, (g) => drop(g, S / 2, S / 2, 200, 62), { dx: 0.02, dy: -0.04, k: 0.8 });
  T.blot = [0, 1, 2, 3].map(() => {
    const [c, g] = cv(S), pts = splash(R, S / 2, S / 2, 118, 6, null);
    g.fillStyle = RED; path(g, pts); g.fill();
    for (let i = 0; i < 5; i++) { const a = R() * TAU, d = R.range(86, 118); g.beginPath(); g.arc(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, R.range(4, 11), 0, TAU); g.fill(); }
    tone(g, S, () => path(g, pts), '#a3251b', -0.02, -0.03, 0.7);
    return tex(c);
  });
  T.disc = (() => { const [c, g] = cv(S); g.fillStyle = RED2; g.beginPath(); g.arc(S / 2, S / 2, 124, 0, TAU); g.fill(); return tex(c); })();
  // dust: a crown of lobes rising from the ground
  T.dust = [0, 1].map(() => [0, -10, -24].map((eat) => {
    const [c, g] = cv(S), n = 6;
    const lobes = Array.from({ length: n }, (_, i) => { const a = Math.PI * (1.08 + (i / (n - 1)) * 0.84), d = R.range(60, 100); return [S / 2 + Math.cos(a) * d, S * 0.9 + Math.sin(a) * d * 1.5, R.range(30, 44)]; }).concat([[S / 2, S * 0.82, 60]]);
    g.fillStyle = '#b08f5e'; discs(g, lobes, eat);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ecd7a2'; g.translate(-9, -12); discs(g, lobes, eat - 5); g.restore();
    return tex(c);
  }));
  T.sliver = [0, 1].map((i) => { const [c, g] = cv(S); g.fillStyle = i ? '#8a6a44' : '#f0deb0'; path(g, [[20, 120], [150, 104], [238, 118], [160, 140], [40, 138]], false); g.fill(); return tex(c); });
  T.hole = (() => { const [c, g] = cv(S); g.fillStyle = '#f0deb0'; path(g, star(R, S / 2, S / 2, 7, 120, 54), false); g.fill(); g.fillStyle = '#231710'; path(g, star(R, S / 2, S / 2, 6, 58, 34), false); g.fill(); return tex(c); })();
  T.scuff = (() => { const [c, g] = cv(S); g.fillStyle = '#8a6c44'; path(g, splash(R, S / 2, S / 2, 120, 5, null)); g.fill(); return tex(c); })();
  T.streak = (() => { const [c, g] = cv(512, 32); g.fillStyle = '#fff6d8'; path(g, [[0, 16], [70, 4], [512, 14], [512, 18], [70, 28]], false); g.fill(); return tex(c); })();
  T.shell = (() => { const [c, g] = cv(S); g.fillStyle = '#8a6420'; g.fillRect(52, 96, 152, 64); g.fillStyle = '#f0c25a'; g.fillRect(52, 96, 152, 30); g.fillStyle = '#5a3d12'; g.fillRect(190, 90, 16, 76); return tex(c); })();
  return T;
}

// Take 2: engraving. Cream paper and ink lines; every picture is drawn three times so the line boils.
function paintInk(R) {
  const S = 512, T = {}, three = (draw) => [0, 1, 2].map(() => { const [c, g] = cv(S); draw(g); return tex(c); });
  const rays = (g, n, r0, r1, colour, w, cx = S / 2, cy = S / 2, edge = 0) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + R.range(-0.08, 0.08), a0 = r0 * R.range(0.85, 1.2), b0 = r1 * R.range(0.55, 1);
      if (edge) stroke(g, cx + Math.cos(a) * a0, cy + Math.sin(a) * a0, cx + Math.cos(a) * b0, cy + Math.sin(a) * b0, w + edge, edge * 0.6, INK);
      stroke(g, cx + Math.cos(a) * a0, cy + Math.sin(a) * a0, cx + Math.cos(a) * b0, cy + Math.sin(a) * b0, w, 0.4, colour);
    }
  };
  T.flash = three((g) => {
    rays(g, 22, 56, 250, CREAM, 5.5, S / 2, S / 2, 3.5);
    g.fillStyle = INK; path(g, star(R, S / 2, S / 2, 9, 92, 50), false); g.fill();
    g.fillStyle = CREAM; path(g, star(R, S / 2, S / 2, 9, 80, 40), false); g.fill();
  });
  T.tongue = [0, 1, 2].map(() => { const [c, g] = cv(512, 192); const rs = Array.from({ length: 15 }, () => [R.range(-0.19, 0.19), R.range(230, 490)]); for (const [a, l] of rs) stroke(g, 14, 96, 14 + Math.cos(a) * l, 96 + Math.sin(a) * l, 9.5, 3.4, INK); for (const [a, l] of rs) stroke(g, 14, 96, 14 + Math.cos(a) * (l - 8), 96 + Math.sin(a) * (l - 8), 5.5, 0.6, CREAM); return tex(c); });
  T.ember = (() => { const [c, g] = cv(128, 48); g.fillStyle = INK; path(g, [[2, 24], [50, 2], [126, 24], [50, 46]], false); g.fill(); g.fillStyle = CREAM; path(g, [[18, 24], [52, 12], [104, 24], [52, 36]], false); g.fill(); return tex(c); })();
  T.spark = three((g) => { rays(g, 12, 30, 240, INK, 6); g.fillStyle = CREAM; path(g, star(R, S / 2, S / 2, 6, 70, 30), false); g.fill(); });
  // a puff: paper inside an ink outline, hatched on the side away from the light
  const puff = (g, list, thin) => {
    g.fillStyle = INK; discs(g, list, 7);
    g.fillStyle = CREAM; discs(g, list, 0);
    g.save(); g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r - 3, y); g.arc(x, y, Math.max(1, r - 3), 0, TAU); } g.clip();
    g.strokeStyle = INK; g.lineWidth = 3.2;
    for (let k = -S; k < S; k += thin ? 34 : 17) { g.beginPath(); g.moveTo(S * 0.5 + k, S); g.lineTo(S * 1.2 + k, S * 0.38 + R.range(-6, 6)); g.stroke(); }
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const [x, y, r] = R.pick(list); g.beginPath(); g.arc(x - r * 0.1, y - r * 0.1, r * R.range(0.45, 0.7), Math.PI * 1.05, Math.PI * R.range(1.45, 1.7)); g.stroke(); }
  };
  T.smoke = [0, 1].map(() => { const list = cloud(R, S / 2, S / 2 + 20, 200, 6); return [three((g) => puff(g, list, false)), three((g) => puff(g, list.map(([x, y, r]) => [x, y, r * 0.78]), true))]; });
  const RED = '#9a1c16';
  // blood: ink flicked from a pen, a fan of fine lines each ending in a bead
  const flick = (g, n, spread, dir, reach) => {
    for (let i = 0; i < n; i++) {
      const a = dir + R.range(-spread, spread), l = reach * R.range(0.35, 1), x = S * 0.2 + Math.cos(a) * l, y = S / 2 + Math.sin(a) * l;
      stroke(g, S * 0.2, S / 2, x, y, R.range(3, 7), 1, RED);
      g.fillStyle = RED; g.beginPath(); g.arc(x, y, R.range(3, 9), 0, TAU); g.fill();
    }
    for (let i = 0; i < n * 2; i++) { const a = dir + R.range(-spread * 1.3, spread * 1.3), l = reach * R.range(0.3, 1.15); g.beginPath(); g.arc(S * 0.2 + Math.cos(a) * l, S / 2 + Math.sin(a) * l, R.range(1.5, 4.5), 0, TAU); g.fill(); }
  };
  T.splash = [0, 1].map(() => three((g) => flick(g, 16, 0.62, 0, S * 0.74)));
  T.burst = three((g) => { rays(g, 30, 40, 250, RED, 5); for (let i = 0; i < 60; i++) { const a = R() * TAU, l = R.range(60, 250); g.fillStyle = RED; g.beginPath(); g.arc(S / 2 + Math.cos(a) * l, S / 2 + Math.sin(a) * l, R.range(2, 6), 0, TAU); g.fill(); } });
  T.ring = three((g) => rays(g, 40, 150, 254, INK, 5));
  T.drop = three((g) => { g.fillStyle = RED; drop(g, S / 2, S / 2, 300, 60); g.fill(); });
  // what stays on the ground: stipple and short dashes, thick in the middle
  T.blot = [0, 1, 2].map(() => { const [c, g] = cv(S); g.fillStyle = RED; for (let i = 0; i < 130; i++) { const a = R() * TAU, l = R() * R() * 240; g.beginPath(); g.arc(S / 2 + Math.cos(a) * l, S / 2 + Math.sin(a) * l, R.range(4, 24) * (1 - l / 330), 0, TAU); g.fill(); } for (let i = 0; i < 12; i++) { const a = R() * TAU, l = R.range(40, 200); stroke(g, S / 2 + Math.cos(a) * l, S / 2 + Math.sin(a) * l, S / 2 + Math.cos(a) * (l + 40), S / 2 + Math.sin(a) * (l + 40), 4, 1, RED); } return tex(c); });
  T.dust = [0, 1].map(() => three((g) => {
    g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const x = R.range(110, 400), y = R.range(190, 440), r = R.range(26, 60); g.fillStyle = CREAM; g.beginPath(); g.arc(x, y, r, Math.PI, TAU); g.fill(); g.beginPath(); g.arc(x, y, r, Math.PI * 1.02, Math.PI * R.range(1.6, 1.98)); g.stroke(); }
    g.fillStyle = INK; for (let i = 0; i < 70; i++) { const a = Math.PI * R.range(1.1, 1.9), l = R.range(40, 250); g.beginPath(); g.arc(S / 2 + Math.cos(a) * l, S * 0.92 + Math.sin(a) * l, R.range(2, 5), 0, TAU); g.fill(); }
  }));
  T.sliver = three((g) => { g.fillStyle = INK; path(g, [[30, 240], [300, 206], [486, 236], [320, 282], [70, 276]], false); g.fill(); g.fillStyle = CREAM; path(g, [[60, 244], [300, 222], [440, 240], [316, 266], [90, 262]], false); g.fill(); });
  T.hole = (() => { const [c, g] = cv(S); rays(g, 16, 70, 240, INK, 6); g.fillStyle = INK; g.beginPath(); g.arc(S / 2, S / 2, 62, 0, TAU); g.fill(); return tex(c); })();
  T.clod = (() => { const [c, g] = cv(64); g.fillStyle = INK; g.beginPath(); g.arc(32, 32, 26, 0, TAU); g.fill(); return tex(c); })();
  T.scuff = (() => { const [c, g] = cv(S); g.fillStyle = INK; for (let i = 0; i < 80; i++) { const a = R() * TAU, l = R() * 230; g.beginPath(); g.arc(S / 2 + Math.cos(a) * l, S / 2 + Math.sin(a) * l, R.range(2, 7), 0, TAU); g.fill(); } return tex(c); })();
  T.streak = (() => { const [c, g] = cv(512, 48); g.fillStyle = INK; g.fillRect(0, 6, 512, 5); g.fillRect(0, 37, 512, 5); g.fillStyle = CREAM; g.fillRect(0, 19, 512, 10); g.fillStyle = INK; for (let x = 40; x < 512; x += 46) g.fillRect(x, 0, 4, 48); return tex(c); })();
  T.shell = three((g) => { g.fillStyle = INK; g.fillRect(96, 180, 320, 152); g.fillStyle = '#e8c468'; g.fillRect(110, 194, 280, 124); g.fillStyle = INK; for (let x = 130; x < 380; x += 30) g.fillRect(x, 262, 16, 4); g.fillRect(376, 180, 14, 152); });
  return T;
}

// Take 3: thrown paint. Soft edges, wet light, long strokes.
function paintWet(R) {
  const S = 256, T = {};
  const soft = (stops, r = S / 2) => { const [c, g] = cv(S), gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, r); for (const [at, col] of stops) gr.addColorStop(at, col); g.fillStyle = gr; g.fillRect(0, 0, S, S); return [c, g]; };
  T.flash = [0, 1].map(() => {
    const [c, g] = soft([[0, 'rgba(255,250,220,1)'], [0.16, 'rgba(255,214,120,0.9)'], [0.42, 'rgba(240,160,60,0.42)'], [1, 'rgba(220,130,40,0)']]);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 44; i++) { const a = R() * TAU, l = R.range(50, 126); g.strokeStyle = `rgba(255,${Math.round(R.range(170, 240))},${Math.round(R.range(90, 170))},${R.range(0.12, 0.34)})`; g.lineWidth = R.range(2, 9); g.lineCap = 'round'; g.beginPath(); g.moveTo(S / 2 + Math.cos(a) * 14, S / 2 + Math.sin(a) * 14); g.lineTo(S / 2 + Math.cos(a) * l, S / 2 + Math.sin(a) * l); g.stroke(); }
    return tex(c);
  });
  T.tongue = (() => { const [c, g] = cv(256, 96), gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(0.3, 'rgba(255,214,120,0.95)'); gr.addColorStop(0.7, 'rgba(240,150,50,0.55)'); gr.addColorStop(1, 'rgba(230,120,30,0)'); g.fillStyle = gr; g.filter = 'blur(5px)'; path(g, [[10, 48], [60, 14], [250, 48], [60, 82]]); g.fill(); return tex(c); })();
  T.ember = tex(soft([[0, 'rgba(255,244,200,1)'], [0.35, 'rgba(255,190,90,0.85)'], [1, 'rgba(255,140,40,0)']])[0]);
  T.glow = tex(soft([[0, 'rgba(255,226,160,0.9)'], [0.4, 'rgba(255,170,80,0.3)'], [1, 'rgba(255,140,60,0)']])[0]);
  // smoke and dust: a soft cloud built of many faint dabs, lit from the upper left
  const puff = (light, dark) => { const [c, g] = cv(S); for (let i = 0; i < 46; i++) { const a = R() * TAU, l = R() * 74, r = R.range(22, 52), x = S / 2 + Math.cos(a) * l, y = S / 2 + Math.sin(a) * l * 0.85, gr = g.createRadialGradient(x, y, 0, x, y, r), up = (S / 2 - x + (S / 2 - y)) / 150; gr.addColorStop(0, `rgba(${up > 0 ? light : dark},${R.range(0.22, 0.4)})`); gr.addColorStop(1, `rgba(${up > 0 ? light : dark},0)`); g.fillStyle = gr; g.fillRect(0, 0, S, S); } return tex(c); };
  T.smoke = [0, 1, 2].map(() => puff('250,244,226', '150,170,178'));
  T.dust = [0, 1].map(() => puff('242,220,166', '176,140,92'));
  T.mist = [0, 1].map(() => puff('196,44,30', '120,20,18'));
  // a stroke of wet paint, along +x: thick where the brush lands, dry and broken where it leaves
  const brush = (col, dark, light) => { const [c, g] = cv(S, 64); for (let i = 0; i < 26; i++) { const y = R.range(12, 52), x0 = R.range(4, 60), x1 = R.range(120, 250); g.strokeStyle = R() < 0.25 ? light : R() < 0.5 ? dark : col; g.globalAlpha = R.range(0.5, 1); g.lineWidth = R.range(2, 9); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + R.range(-4, 4)); g.stroke(); } return tex(c); };
  T.stroke = [0, 1, 2].map(() => brush('#b3261c', '#6d1512', '#e2553c'));
  T.drop = (() => { const [c, g] = cv(S); const gr = g.createRadialGradient(S * 0.62, S * 0.44, 4, S * 0.6, S / 2, 70); gr.addColorStop(0, '#e2553c'); gr.addColorStop(0.5, '#b3261c'); gr.addColorStop(1, '#6d1512'); g.fillStyle = gr; drop(g, S / 2, S / 2, 210, 60); g.fill(); return tex(c); })();
  T.splat = [0, 1, 2].map(() => {
    const [c, g] = cv(S);
    g.filter = 'blur(2.5px)'; g.fillStyle = '#7d1814'; path(g, splash(R, S / 2 - 18, S / 2, 104, 7, 0, 1.1)); g.fill();
    for (let i = 0; i < 16; i++) { const a = R.range(-0.7, 0.7), l = R.range(70, 124); g.beginPath(); g.ellipse(S / 2 + Math.cos(a) * l, S / 2 + Math.sin(a) * l, R.range(4, 14), R.range(2, 5), a, 0, TAU); g.fill(); }
    g.filter = 'blur(4px)'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#b3261c'; path(g, splash(R, S / 2 - 22, S / 2 - 6, 70, 6, 0, 0.8)); g.fill();
    g.fillStyle = 'rgba(232,96,70,0.7)'; g.beginPath(); g.ellipse(S / 2 - 30, S / 2 - 14, 26, 9, -0.4, 0, TAU); g.fill();
    return tex(c);
  });
  T.pool = (() => { const [c, g] = cv(S); g.filter = 'blur(5px)'; g.fillStyle = '#6d1512'; path(g, splash(R, S / 2, S / 2, 132, 5, null)); g.fill(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#9c2019'; g.beginPath(); g.ellipse(S / 2 - 8, S / 2 - 10, 60, 44, 0.3, 0, TAU); g.fill(); g.fillStyle = 'rgba(226,90,64,0.55)'; g.beginPath(); g.ellipse(S / 2 - 26, S / 2 - 24, 22, 9, -0.5, 0, TAU); g.fill(); return tex(c); })();
  T.sliver = [tex((() => { const [c, g] = cv(S, 64); g.fillStyle = '#ecd9a8'; g.filter = 'blur(1px)'; path(g, [[10, 30], [130, 20], [246, 30], [140, 44], [30, 42]], false); g.fill(); return c; })())];
  T.hole = tex(soft([[0, 'rgba(26,16,10,1)'], [0.3, 'rgba(40,26,16,0.9)'], [0.55, 'rgba(240,222,176,0.5)'], [1, 'rgba(240,222,176,0)']])[0]);
  T.scuff = tex(soft([[0, 'rgba(110,84,52,0.8)'], [1, 'rgba(110,84,52,0)']])[0]);
  T.streak = (() => { const [c, g] = cv(512, 32), gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.2, 'rgba(255,236,180,0.9)'); gr.addColorStop(1, 'rgba(255,220,150,0.25)'); g.fillStyle = gr; g.filter = 'blur(3px)'; g.fillRect(0, 10, 512, 12); return tex(c); })();
  T.shell = (() => { const [c, g] = cv(S), gr = g.createLinearGradient(0, 96, 0, 160); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.35, '#e0b04a'); gr.addColorStop(1, '#6a4a16'); g.fillStyle = gr; g.filter = 'blur(1px)'; g.fillRect(52, 96, 152, 64); return tex(c); })();
  return T;
}

// ---------- the cards ----------

/**
 * st is what still.js's setStage gives (scene, cam, town, lit). take is 1, 2 or 3. muzzle() gives the gun's mouth
 * in the world. Returns the calls a fight makes, update(dt) and count().
 */
export function makeFx(st, take, { muzzle, gap, seed = 7 } = {}) {
  const { scene, cam, town, lit } = st;
  const R = rng(seed + take * 101);
  const T = take === 1 ? paintPaper(R) : take === 2 ? paintInk(R) : paintWet(R);
  const hard = take !== 3, STEP = take === 3 ? 0 : 1 / 12, BOIL = 1 / 12;
  const parts = [], marks = [], ribbons = [];
  const camQ = new THREE.Quaternion(), tq = new THREE.Quaternion(), Z = V(0, 0, 1), plane = new THREE.PlaneGeometry(1, 1);
  const ray = new THREE.Raycaster(), sunWay = lit.sunWay.clone().normalize();
  const inSun = (p) => { ray.set(p.clone().addScaledVector(sunWay, 0.06), sunWay); ray.far = 90; return ray.intersectObject(town, true).length === 0; };
  const LIT = new THREE.Color(1, 0.97, 0.9), SHADE = new THREE.Color(0.5, 0.6, 0.7);
  const flashLight = new THREE.PointLight('#ffd9a0', 0, 9, 1.6);
  scene.add(flashLight);
  let peak = 0, flashT = -1;
  const FLASH = take === 3 ? 3.5 : 9;

  function card(map, o) {
    const frames = Array.isArray(map) ? map : null;
    const mat = new THREE.MeshBasicMaterial({ map: frames ? frames[0] : map, transparent: true, alphaTest: o.soft || !hard ? 0.004 : 0.5, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    if (!o.add && o.tint !== false) mat.color.copy(inSun(o.p) ? LIT : SHADE);
    const mesh = new THREE.Mesh(plane, mat);
    mesh.renderOrder = o.order ?? 10; mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
    const q = { mesh, mat, p: o.p.clone(), pd: o.p.clone(), si: -9, v: (o.v ?? V()).clone(), w: o.w ?? null, g: o.g ?? 0, drag: o.drag ?? 0, age: -(o.delay ?? 0), life: o.life, size: o.size, grow: o.grow ?? (() => 1), aspect: o.aspect ?? 1, roll: o.roll ?? 0, spin: o.spin ?? 0, step: o.step ?? STEP, frames, boil: o.boil ? BOIL : 0, alpha: o.alpha, face: o.face ?? 'cam', land: o.land, follow: o.follow };
    parts.push(q);
    return q;
  }
  /** A mark that stays, flat on what was hit, lit like the ground it lies on. */
  function mark(map, point, normal, size, o = {}) {
    const mat = new THREE.MeshLambertMaterial({ map, transparent: true, alphaTest: hard ? 0.5 : 0.02, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const m = new THREE.Mesh(plane, mat);
    m.receiveShadow = true; m.renderOrder = 4;
    m.position.copy(point).addScaledVector(normal, 0.012 + marks.length * 0.0006);
    m.quaternion.setFromUnitVectors(Z, normal); tq.setFromAxisAngle(Z, o.roll ?? R() * TAU); m.quaternion.multiply(tq);
    const mk = { m, age: -(o.delay ?? 0), size, aspect: o.aspect ?? 1, grow: o.grow ?? null, dur: o.dur ?? 0.12, step: o.step ?? 0 };
    m.visible = mk.age >= 0;
    m.scale.set(size * mk.aspect * (mk.grow ? 0.3 : 1), size * (mk.grow ? 0.3 : 1), 1);
    scene.add(m); marks.push(mk);
    return mk;
  }
  function ribbon(map, a, b, w, life, o = {}) {
    const frames = Array.isArray(map) ? map : null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), 2));
    geo.setIndex([0, 2, 1, 1, 2, 3]);
    const mat = new THREE.MeshBasicMaterial({ map: frames ? frames[0] : map, transparent: true, alphaTest: hard ? 0.5 : 0.004, depthWrite: false, side: THREE.DoubleSide, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 11; scene.add(mesh);
    ribbons.push({ mesh, mat, a: a.clone(), b: b.clone(), w, life, age: 0, o, frames });
  }
  const screenAngle = (p, v) => { const a = p.clone().project(cam), b = p.clone().addScaledVector(v, 0.03).project(cam); return Math.atan2(b.y - a.y, (b.x - a.x) * cam.aspect); };
  const gone = (q, i) => { scene.remove(q.mesh); q.mat.dispose(); parts.splice(i, 1); };
  const pop = (u) => (u < 0.12 ? 0.55 : u < 0.3 ? 1.12 : 1);
  const swell = (a, b) => (u) => a + (b - a) * (1 - (1 - u) ** 2);
  const fade = (at = 0.5) => (u) => (u < at ? 1 : Math.max(0, 1 - (u - at) / (1 - at)));
  const spray = (dir, spread, speed) => { const a = V(R.range(-1, 1), R.range(-1, 1), R.range(-1, 1)).normalize(); return dir.clone().multiplyScalar(1).add(a.multiplyScalar(spread)).normalize().multiplyScalar(speed); };

  function update(dt) {
    cam.updateMatrixWorld(); cam.getWorldQuaternion(camQ);
    const eye = cam.getWorldPosition(V());
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.age += dt;
      if (q.age < 0) { if (q.follow) q.p.copy(q.follow()); continue; }
      if (q.age >= q.life) { gone(q, i); continue; }
      if (q.follow) { if (q.age >= 0) q.p.copy(q.follow()); q.pd.copy(q.p); }
      else { q.v.y -= q.g * dt; if (q.drag) q.v.multiplyScalar(Math.max(0, 1 - q.drag * dt)); q.p.addScaledVector(q.v, dt); if (q.w) q.p.addScaledVector(q.w, dt); }
      if (q.land && q.p.y <= 0.03 && q.v.y < 0) { q.land(q); gone(q, i); continue; }
      const si = q.step ? Math.floor(q.age / q.step) : -1;
      if (si !== q.si || !q.step) { q.si = si; q.pd.copy(q.p); q.rd = q.face === 'vel' ? screenAngle(q.p, q.v) : q.roll + q.spin * q.age; }
      const td = q.step ? si * q.step : q.age, u = td / q.life, k = q.size * q.grow(u);
      q.mesh.visible = k > 0.001;
      q.mesh.position.copy(q.pd); q.mesh.scale.set(k * q.aspect, k, 1);
      if (q.frames) { const n = q.frames.length, f = q.boil ? Math.floor(q.age / q.boil) % n : Math.min(n - 1, Math.floor(u * n)); q.mat.map = q.frames[f]; }
      if (q.alpha) q.mat.opacity = q.alpha(u);
      q.mesh.quaternion.copy(camQ); tq.setFromAxisAngle(Z, q.rd); q.mesh.quaternion.multiply(tq);
    }
    for (const mk of marks) {
      if (mk.age >= mk.dur && mk.m.visible) continue;
      mk.age += dt; if (mk.age < 0) continue;
      mk.m.visible = true;
      if (!mk.grow) continue;
      const a = mk.step ? Math.floor(mk.age / mk.step) * mk.step : mk.age, u = Math.min(1, a / mk.dur), [kx, ky] = mk.grow(u);
      mk.m.scale.set(mk.size * mk.aspect * kx, mk.size * ky, 1);
    }
    for (let i = ribbons.length - 1; i >= 0; i--) {
      const r = ribbons[i]; r.age += dt;
      if (r.age >= r.life) { scene.remove(r.mesh); r.mat.dispose(); r.mesh.geometry.dispose(); ribbons.splice(i, 1); continue; }
      const u = (STEP ? Math.floor(r.age / STEP) * STEP : r.age) / r.life;
      if (r.o.from) { const d = r.b.clone().sub(r.a); r.a.copy(r.o.from()); r.b.copy(r.a).add(d); }
      const a = r.a.clone().lerp(r.b, r.o.chase ? u * 0.7 : 0), b = r.o.len ? r.a.clone().lerp(r.b, r.o.len(u)) : r.b;
      const dir = b.clone().sub(a), mid = a.clone().add(b).multiplyScalar(0.5);
      const side = dir.clone().cross(eye.clone().sub(mid)).normalize(), pos = r.mesh.geometry.attributes.position;
      const w0 = r.o.flat ? r.w : r.w * 0.35, w1 = r.o.flat ? r.w : r.w * (1 + a.distanceTo(b) * 0.5) * (r.o.thin ? 1 - u * 0.6 : 1);
      [[a, w0, -1], [a, w0, 1], [b, w1, -1], [b, w1, 1]].forEach(([q, w, sg], k) => pos.setXYZ(k, q.x + side.x * w * sg, q.y + side.y * w * sg, q.z + side.z * w * sg));
      if (r.frames) r.mat.map = r.frames[r.o.boil ? Math.floor(r.age / BOIL) % r.frames.length : Math.min(r.frames.length - 1, Math.floor(u * r.frames.length))];
      pos.needsUpdate = true;
      if (r.o.alpha) r.mat.opacity = r.o.alpha(u);
    }
    if (flashT >= 0) { flashLight.intensity = hard ? (flashT < 0.08 ? FLASH : 0) : FLASH * Math.exp(-flashT * 16); flashT += dt; if (flashT > 0.5) { flashT = -1; flashLight.intensity = 0; } }
    peak = Math.max(peak, parts.length);
  }

  // ---------- the events ----------

  /** big: how much fire and smoke, 1 for the six-shooter (take 1 only; the shotguns throw more). */
  function shot(to, big = 1) {
    const m = muzzle(), dir = to.clone().sub(m).normalize();
    const right = V().setFromMatrixColumn(cam.matrixWorld, 0);
    flashLight.position.copy(m).addScaledVector(dir, 0.3); flashT = 0;
    const at = () => muzzle().addScaledVector(dir, 0.1);
    // the smoke leaves the line of the shot at once, up and to the gun's side, so the man shot at is seen again
    const drift = () => right.clone().multiplyScalar(R.range(0.25, 0.5)).add(V(0, R.range(0.22, 0.4), 0));
    const puffV = (lo, hi) => dir.clone().multiplyScalar(R.range(lo, hi)).addScaledVector(right, R.range(0.3, 1.1)).add(V(0, R.range(0.3, 1), 0));
    const upc = V().setFromMatrixColumn(cam.matrixWorld, 1), cyl = gap ? gap() : m.clone().addScaledVector(dir, -0.165);
    const reach = (l) => m.clone().addScaledVector(dir, l), grain = () => m.clone().addScaledVector(dir, 0.3);
    if (take === 1) {
      ribbon(T.tongue, m, reach(1.3), 0.03 * big, 2 / 12, { flat: true, from: muzzle, len: (u) => (u < 0.5 ? 1 : 0.55) });
      for (const sg of [-1, 1]) card(T.spark, { p: cyl.clone().addScaledVector(right, sg * 0.05).addScaledVector(upc, 0.02), size: 0.085, life: 1 / 12, roll: R() * TAU, tint: false, order: 21 });
      for (let i = 0; i < 7; i++) card(T.ember, { p: grain(), v: spray(dir, 0.2, R.range(6, 13)), g: 3, drag: 5, size: R.range(0.022, 0.04), life: R.range(3, 6) / 12, grow: (u) => 1 - u * 0.6, tint: false, order: 21 });
      card(T.flash, { p: at(), follow: at, size: 0.28 * big, life: 2 / 12, roll: R() * TAU, grow: (u) => (u < 0.5 ? 1 : 0.6), tint: false, order: 20 });
      ribbon(T.streak, m, to, 0.016, 2 / 12, { thin: true, chase: true });
      for (let i = 0; i < Math.round(4 * big); i++) card(R.pick(T.smoke), { p: m.clone().addScaledVector(dir, 0.3 + i * 0.16), v: puffV(2, 4.6 - (i % 4) * 0.5), w: drift(), drag: 2.8, delay: (1 + (i % 2)) / 12, size: R.range(0.2, 0.36), life: R.range(0.9, 1.4), roll: R.range(-0.4, 0.4), grow: (u) => (u < 0.1 ? 0.6 : 1 + u * 0.7), order: 12 });
    } else if (take === 2) {
      ribbon(T.tongue, m, reach(1.4), 0.085, 2 / 12, { flat: true, from: muzzle, boil: true, len: (u) => (u < 0.5 ? 1 : 0.6) });
      for (const sg of [-1, 1]) card(T.spark, { p: cyl.clone().addScaledVector(right, sg * 0.05).addScaledVector(upc, 0.02), size: 0.12, life: 1 / 12, boil: true, roll: R() * TAU, tint: false, order: 21 });
      for (let i = 0; i < 7; i++) card(T.ember, { p: grain(), v: spray(dir, 0.2, R.range(6, 13)), g: 3, drag: 5, face: 'vel', aspect: 2.6, size: R.range(0.012, 0.02), life: R.range(3, 6) / 12, tint: false, order: 21 });
      card(T.flash, { p: at(), follow: at, size: 0.34, life: 2 / 12, roll: R() * TAU, boil: true, grow: (u) => (u < 0.5 ? 1 : 0.7), tint: false, order: 20 });
      ribbon(T.streak, m, to, 0.02, 2 / 12, {});
      for (let i = 0; i < 4; i++) { const set = R.pick(T.smoke), life = R.range(1, 1.5), o = { p: m.clone().addScaledVector(dir, 0.35 + i * 0.2), v: puffV(1.8, 4.2), w: drift(), drag: 2.6, delay: (1 + (i % 2)) / 12, size: R.range(0.24, 0.4), roll: R.range(-0.3, 0.3), boil: true, tint: false, order: 12 }; const a = card(set[0], { ...o, life: life * 0.62, grow: (u) => (u < 0.12 ? 0.6 : 0.9 + u * 0.5) }); card(set[1], { ...o, v: V(), delay: o.delay + life * 0.62, life: life * 0.38, size: o.size * 1.3, grow: (u) => 1 - u * 0.5, follow: () => a.p }); }
    } else {
      ribbon(T.tongue, m, reach(1.6), 0.06, 0.15, { flat: true, from: muzzle, add: true, alpha: (u) => 1 - u * u });
      for (const sg of [-1, 1]) card(T.glow, { p: cyl.clone().addScaledVector(right, sg * 0.05), v: right.clone().multiplyScalar(sg * 1.5).addScaledVector(upc, 0.5), size: 0.2, life: 0.11, add: true, alpha: (u) => 0.85 * (1 - u), order: 21, step: 0 });
      for (let i = 0; i < 12; i++) card(T.ember, { p: grain(), v: spray(dir, 0.24, R.range(5, 14)), g: 3, drag: 4, face: 'vel', aspect: 3.4, size: R.range(0.018, 0.032), life: R.range(0.3, 0.7), add: true, alpha: (u) => 1 - u * u, order: 21, step: 0 });
      card(T.flash, { p: at(), follow: at, size: 0.32, life: 0.125, roll: R() * TAU, add: true, grow: swell(0.7, 1.2), alpha: fade(0.2), order: 20, step: 0 });
      card(T.glow, { p: at(), follow: at, size: 0.75, life: 0.2, add: true, alpha: (u) => 0.32 * (1 - u), order: 19, step: 0 });
      ribbon(T.streak, m, to, 0.02, 0.2, { add: true, alpha: (u) => 1 - u });
      for (let i = 0; i < 7; i++) card(R.pick(T.smoke), { p: m.clone().addScaledVector(dir, 0.25 + i * 0.13), v: puffV(0.8, 4), w: drift(), drag: 2.2, size: R.range(0.3, 0.55), life: R.range(2, 2.8), roll: R() * TAU, spin: R.range(-0.5, 0.5), grow: swell(0.4, 2.4), alpha: (u) => 0.9 * Math.min(1, u * 14) * (1 - u) ** 1.3, soft: true, order: 12, step: 0 });
    }
  }

  function hitMan(point, dir, kill = false, side = 1) {
    // the blood leaves to one side and up, across the shooter's eye, never straight away from it where the man hides it
    const flat = dir.clone().setY(0).normalize(), across = V(-flat.z, 0, flat.x).multiplyScalar(side);
    const out = flat.clone().multiplyScalar(0.3).addScaledVector(across, 0.9).add(V(0, 0.22, 0)).normalize(), back = point.clone().addScaledVector(out, 0.28), ground = V(0, 1, 0);
    const pool = (tx, size) => mark(tx, V(point.x, 0, point.z).addScaledVector(flat, 1.1), ground, size, { delay: 0.75, dur: 1.5, step: STEP, grow: (u) => { const k = 0.25 + 0.75 * (1 - (1 - u) ** 2); return [k, k]; } });
    const n = kill ? 14 : 8;
    if (take === 1) {
      card(T.spark, { p: point.clone().addScaledVector(out, -0.2), size: 0.5, life: 1 / 12, roll: R() * TAU, tint: false, order: 16 });
      if (kill) card(T.disc, { p: point.clone().addScaledVector(out, 0.6).add(V(0, 0.25, 0)), size: 2.5, life: 2 / 12, order: 6, tint: false });
      card(R.pick(kill ? T.burst : T.splash), { p: back, v: out.clone().multiplyScalar(1.6).add(V(0, 0.4, 0)), g: 5, face: kill ? 'cam' : 'vel', size: kill ? 1.7 : 1.2, life: 5 / 12, grow: (u) => (u < 0.18 ? 1.12 : u < 0.4 ? 1 : u < 0.62 ? 0.86 : u < 0.82 ? 0.62 : 0.36), order: 9 });
      for (let i = 0; i < n; i++) { const s = R.range(0.1, 0.22); card(T.drop, { p: back.clone(), v: spray(out, 0.55, R.range(2.2, 5.5)).add(V(0, R.range(1, 3.2), 0)), g: 9.8, face: 'vel', aspect: 1.6, size: s, life: 2, delay: (i % 2) / 12, land: (q) => mark(R.pick(T.blot), V(q.p.x, 0, q.p.z), ground, s * R.range(2.4, 3.8)), order: 9 }); }
      if (kill) pool(R.pick(T.blot), 1.5); else mark(R.pick(T.blot), V(back.x, 0, back.z).addScaledVector(out, 0.7), ground, 0.55, { delay: 0.5 });
    } else if (take === 2) {
      card(T.spark, { p: point.clone().addScaledVector(out, -0.2), size: 0.8, life: 2 / 12, boil: true, roll: R() * TAU, tint: false, order: 16 });
      if (kill) card(T.ring, { p: point.clone().add(V(0, 0.2, 0)), size: 3.2, life: 3 / 12, boil: true, tint: false, order: 6, grow: (u) => 0.8 + u * 0.4 });
      card(kill ? T.burst : R.pick(T.splash), { p: back.clone().addScaledVector(out, kill ? 0 : 0.35), v: out.clone().multiplyScalar(0.8), face: kill ? 'cam' : 'vel', size: kill ? 2.4 : 1.8, life: 4 / 12, boil: true, grow: (u) => (u < 0.2 ? 0.8 : u < 0.5 ? 1 : 1.12), order: 9 });
      for (let i = 0; i < n + 6; i++) { const s = R.range(0.05, 0.12); card(T.drop, { p: back.clone(), v: spray(out, 0.5, R.range(2.5, 6.5)).add(V(0, R.range(1, 3.4), 0)), g: 9.8, face: 'vel', aspect: 2.4, size: s, life: 2, boil: true, land: (q) => mark(R.pick(T.blot), V(q.p.x, 0, q.p.z), ground, s * R.range(5, 8)), order: 9 }); }
      if (kill) pool(R.pick(T.blot), 2.1); else mark(R.pick(T.blot), V(back.x, 0, back.z).addScaledVector(out, 0.7), ground, 1, { delay: 0.5 });
    } else {
      for (let i = 0; i < (kill ? 4 : 2); i++) card(R.pick(T.mist), { p: back.clone(), v: out.clone().multiplyScalar(R.range(0.6, 2)).add(V(0, R.range(0.1, 0.5), 0)), drag: 3, size: R.range(0.5, 0.8), life: R.range(0.7, 1.1), roll: R() * TAU, grow: swell(0.4, kill ? 2.6 : 1.9), alpha: (u) => 0.95 * Math.min(1, u * 12) * (1 - u) ** 1.1, soft: true, order: 9 });
      for (let i = 0; i < (kill ? 9 : 5); i++) { const s = R.range(0.5, 1); card(R.pick(T.stroke), { p: back.clone(), v: spray(out, 0.5, R.range(4, 8)).add(V(0, R.range(1.2, 3.4), 0)), g: 9.8, drag: 1.2, face: 'vel', aspect: 4, size: s * 0.2, life: 2, grow: swell(0.3, 1.3), land: (q) => mark(R.pick(T.splat), V(q.p.x, 0, q.p.z), ground, s * R.range(0.5, 0.8), { roll: Math.atan2(-q.v.z, q.v.x), grow: (u) => [0.4 + 1.2 * u, 0.5 + 0.5 * u], dur: 0.18, aspect: 1.5 }), soft: true, order: 9 }); }
      for (let i = 0; i < n + 4; i++) { const s = R.range(0.04, 0.11); card(T.drop, { p: back.clone(), v: spray(out, 0.7, R.range(2, 6.5)).add(V(0, R.range(1, 3.6), 0)), g: 9.8, face: 'vel', aspect: 2, size: s, life: 2, land: (q) => mark(R.pick(T.splat), V(q.p.x, 0, q.p.z), ground, s * R.range(2.5, 4.5), { roll: Math.atan2(-q.v.z, q.v.x) }), soft: true, order: 9 }); }
      if (kill) pool(T.pool, 1.5);
    }
  }

  function hitWood(point, normal) {
    const n = normal.clone().normalize();
    mark(T.hole, point, n, take === 2 ? 0.3 : 0.2);
    if (take === 3) card(R.pick(T.dust), { p: point.clone().addScaledVector(n, 0.1), v: n.clone().multiplyScalar(0.9).add(V(0, 0.3, 0)), drag: 2.5, size: 0.3, life: 1.3, grow: swell(0.5, 2.4), alpha: (u) => 0.6 * (1 - u), soft: true, roll: R() * TAU });
    else card(T.spark, { p: point.clone().addScaledVector(n, 0.08), size: take === 1 ? 0.75 : 0.95, life: 2 / 12, boil: take === 2, roll: R() * TAU, grow: (u) => (u < 0.5 ? 1 : 0.55), tint: false, order: 16 });
    for (let i = 0; i < (take === 3 ? 10 : 7); i++) card(Array.isArray(T.sliver) && take === 1 ? R.pick(T.sliver) : T.sliver, { p: point.clone().addScaledVector(n, 0.04), v: spray(n, 0.75, R.range(2, 5.5)).add(V(0, R.range(0.5, 2.5), 0)), g: 9.8, size: R.range(0.045, 0.085), aspect: 4.2, life: R.range(0.6, 1), spin: R.range(-16, 16), roll: R() * TAU, boil: take === 2, soft: take === 3, land: () => {}, order: 9 });
  }

  function hitDirt(point) {
    const ground = V(0, 1, 0);
    mark(T.scuff, point, ground, take === 2 ? 0.55 : 0.42);
    if (take === 3) { for (let i = 0; i < 5; i++) card(R.pick(T.dust), { p: point.clone().add(V(R.range(-0.1, 0.1), 0.08, R.range(-0.1, 0.1))), v: V(R.range(-0.5, 0.5), R.range(0.6, 2), R.range(-0.5, 0.5)), drag: 2.6, size: R.range(0.3, 0.5), life: R.range(1.6, 2.4), roll: R() * TAU, spin: R.range(-0.4, 0.4), grow: swell(0.5, 2.8), alpha: (u) => 0.6 * Math.min(1, u * 12) * (1 - u) ** 1.3, soft: true }); } else if (take === 1) card(R.pick(T.dust), { p: point.clone().add(V(0, 0.34, 0)), size: 0.78, life: 6 / 12, grow: (u) => (u < 0.17 ? 0.5 : u < 0.34 ? 0.85 : u < 0.67 ? 1 : 1.1), order: 9 });
    else card(R.pick(T.dust), { p: point.clone().add(V(0, 0.4, 0)), size: 0.95, life: 6 / 12, boil: true, grow: (u) => (u < 0.17 ? 0.55 : u < 0.5 ? 0.9 : 1.08), tint: false, order: 9 });
    for (let i = 0; i < 7; i++) card(take === 3 ? T.scuff : take === 1 ? T.sliver[1] : T.clod, { p: point.clone().add(V(0, 0.05, 0)), v: V(R.range(-1.6, 1.6), R.range(1.8, 4.2), R.range(-1.6, 1.6)), g: 9.8, size: R.range(0.04, 0.08), aspect: take === 1 ? 1.4 : 1, life: 1.2, spin: R.range(-9, 9), soft: take === 3, tint: take !== 2, land: () => {}, order: 9 });
  }

  /** A body lands: dust from under it, no mark. */
  function thud(point) {
    if (take === 3) { for (let i = 0; i < 6; i++) card(R.pick(T.dust), { p: point.clone().add(V(R.range(-0.5, 0.5), 0.1, R.range(-0.5, 0.5))), v: V(R.range(-1.2, 1.2), R.range(0.2, 0.8), R.range(-1.2, 1.2)), drag: 3, size: R.range(0.4, 0.6), life: R.range(1.4, 2), roll: R() * TAU, grow: swell(0.5, 2.4), alpha: (u) => 0.5 * Math.min(1, u * 12) * (1 - u) ** 1.3, soft: true }); return; }
    for (const s of [-1, 1]) card(R.pick(T.dust), { p: point.clone().add(V(s * 0.45, take === 1 ? 0.26 : 0.3, R.range(-0.2, 0.2))), size: take === 1 ? 0.6 : 0.72, life: 5 / 12, boil: take === 2, grow: (u) => (u < 0.2 ? 0.6 : u < 0.6 ? 1 : 1.1), tint: take !== 2, order: 9 });
  }

  /** One empty shell falls from the gun and stays where it lands. */
  function shell(from, v) {
    card(T.shell, { p: from, v, g: 9.8, size: 0.05, aspect: 1, life: 2, spin: R.range(10, 22) * (R() < 0.5 ? -1 : 1), roll: R() * TAU, boil: take === 2, step: take === 3 ? 0 : 1 / 24, soft: take === 3, land: (q) => mark(Array.isArray(T.shell) ? T.shell[0] : T.shell, V(q.p.x, 0, q.p.z), V(0, 1, 0), 0.05), order: 15 });
  }

  /** What a thrown knife leaves in the air behind it: a pale streak from where it was to where it is. */
  function trail(a, b, w = 0.02, life = 0.16) { ribbon(T.streak, a, b, w, life, { flat: true }); }

  return { trail, shot, hitMan, hitWood, hitDirt, thud, shell, update, count: () => ({ cards: parts.length, marks: marks.length, peak }), name: TAKES[take].name };
}
