// The paint of the things that can be handled (crate, barrel, chair, cart, bottles, glasses, their broken pieces), of
// window glass, of the marks a ball leaves, and of the shards. Flat fields and firm edges: the big sky's paint.
// Everything here is drawn by hand in code; nothing comes from outside.   Virgil, AD, 2026-12-23.
import { rng } from './boot.js';
import { canvas, hexToRgb, rgbCss, shift } from './paint.js';

const css = (hex, a = 1) => rgbCss(hexToRgb(hex), a);
const tone = (hex, dl, a = 1, ds = 0) => rgbCss(shift(hexToRgb(hex), 0, ds, dl), a);

// ---- the wood and iron picture ("things"). All places are in units of 1024; the picture is drawn at any size.
//   ten boards lie across the top, each 64 high and 1024 long (2.4 m of board); under them two stencilled crate sides,
//   a barrel head, a strip of iron with rivets, bright iron, end grain and canvas.
export const BOARD = { h: 64, long: 1024, metres: 2.4 };
export const PINE = [0, 1, 2, 3], GREY = 4, DARK = [5, 6], OAK = [7, 8, 9];
export const AREA = {
  stencilA: [0, 640, 384, 1024], stencilB: [384, 640, 768, 1024], head: [768, 640, 1024, 896],
  iron: [768, 900, 1024, 928], bright: [768, 932, 1024, 948], end: [768, 952, 832, 1016], canvas: [840, 952, 1016, 1016],
};
const WOOD = ['#ab8d63', '#9d8059', '#b69a72', '#907551', '#a39a88', '#58402f', '#493426', '#7c5e45', '#6d4f3a', '#886a50'];
const INK = '#2a1a14';

/** A long clean stroke that thins out at both ends. */
function lick(g, x, y, len, w, colour, bend = 0) {
  g.fillStyle = colour; g.beginPath(); g.moveTo(x, y);
  g.quadraticCurveTo(x + len * 0.5, y - w + bend, x + len, y); g.quadraticCurveTo(x + len * 0.5, y + w + bend, x, y); g.fill();
}
function blob(g, R, x, y, r, n, colour, rough = 0.25, sx = 1, sy = 1) {
  g.fillStyle = colour; g.beginPath();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = r * (1 + R.range(-rough, rough)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k * sx, y + Math.sin(a) * k * sy); }
  g.closePath(); g.fill();
}
function nail(g, x, y) { g.fillStyle = css(INK, 0.9); g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = 'rgba(255,226,180,.45)'; g.fillRect(x - 3, y - 4.5, 6, 1.5); }

/** One board lying along x from (x, y), with its own marks and firm edges. */
function boardStrip(g, R, x, y, len, h, hex, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, len, h); g.clip();
  g.fillStyle = css(hex); g.fillRect(x, y, len, h);
  for (let i = 0, n = Math.max(2, Math.round(len / 170)); i < n; i++) { // the grain: a few broad licks, darker and lighter
    const dark = R() < 0.6;
    lick(g, x + R.range(-0.1, 0.8) * len, y + R.range(0.16, 0.84) * h, R.range(150, 420) * Math.min(1, len / 500), R.range(3, 9) * (h / 64), tone(hex, dark ? R.range(-0.055, -0.03) : R.range(0.03, 0.055)), R.range(-3, 3));
  }
  for (let i = 0; i < (o.knots ?? 0); i++) { // a knot, with the grain running round it
    const kx = x + R.range(0.12, 0.88) * len, ky = y + h * R.range(0.35, 0.65);
    lick(g, kx - 46, ky, 92, 13, tone(hex, -0.06)); g.fillStyle = tone(hex, -0.17); g.beginPath(); g.ellipse(kx, ky, 9, 6.5, 0, 0, 7); g.fill();
    g.fillStyle = tone(hex, -0.25); g.beginPath(); g.ellipse(kx - 1, ky, 4, 3, 0, 0, 7); g.fill();
  }
  if (o.split) { const sx = x + o.split * len; g.strokeStyle = css(INK, 0.8); g.lineWidth = 2.2; g.beginPath(); g.moveTo(sx, y + h * 0.4); g.lineTo(sx + 50, y + h * 0.46); g.lineTo(sx + 96, y + h * 0.42); g.stroke(); }
  g.fillStyle = 'rgba(255,228,180,.30)'; g.fillRect(x, y + 4, len, 2.4); // the edge that catches the light
  g.fillStyle = css(INK, 0.82); g.fillRect(x, y, len, 3.6); g.fillRect(x, y + h - 3.6, len, 3.6); // the gap to the next board
  g.restore();
}

function letters(g, text, x, y, size, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.turn ?? 0); g.font = `900 ${size}px Rockwell, "Rockwell Extra Bold", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = css(o.colour ?? INK, o.a ?? 0.86); g.fillText(text, 0, 0, o.max); g.restore();
}

export function paintThings(size = 2048) {
  const c = canvas(size), g = c.getContext('2d'), k = size / 1024, R = rng(1880);
  g.scale(k, k);
  g.fillStyle = css(WOOD[1]); g.fillRect(0, 0, 1024, 1024);
  WOOD.forEach((hex, i) => boardStrip(g, R, 0, i * 64, 1024, 64, hex, { knots: [2, 1, 2, 1, 1, 0, 0, 1, 1, 2][i], split: [0.62, 0, 0, 0.18, 0.4, 0, 0, 0, 0, 0][i] }));
  for (const i of DARK) for (const x of [0, 384]) for (const s of [14, 370]) for (const y of [20, 44]) nail(g, x + s, i * 64 + y); // the frame's boards: nailed at both ends
  // the two stencilled sides, boards upright
  const side = ([x0, y0, x1, y1], seed, draw) => {
    const r = rng(seed), W = x1 - x0, H = y1 - y0, n = 5;
    g.save(); g.beginPath(); g.rect(x0, y0, W, H); g.clip();
    for (let i = 0; i < n; i++) { g.save(); g.translate(x0 + (i * W) / n, y1); g.rotate(-Math.PI / 2); boardStrip(g, r, 0, 0, H, W / n, WOOD[[0, 2, 1, 0, 3, 2][(i + seed) % 6]], { knots: r() < 0.45 ? 1 : 0 }); g.restore(); }
    draw((x0 + x1) / 2, (y0 + y1) / 2);
    // the ink skips where the boards part and where it has worn off
    for (let i = 1; i < n; i++) { g.fillStyle = css(INK, 0.82); g.fillRect(x0 + (i * W) / n - 1.8, y0, 3.6, H); }
    g.restore();
  };
  side(AREA.stencilA, 3, (x, y) => {
    letters(g, 'SAN LUCAS', x, y - 58, 62, { max: 320 }); letters(g, 'FREIGHT CO.', x, y - 4, 40, { max: 300 });
    g.fillStyle = css(INK, 0.86); g.fillRect(x - 150, y + 32, 300, 5); letters(g, 'BITTER WELLS', x, y + 66, 34, { max: 290 });
  });
  side(AREA.stencilB, 4, (x, y) => {
    g.strokeStyle = css(INK, 0.86); g.lineWidth = 9; g.beginPath(); g.moveTo(x, y - 112); g.lineTo(x + 112, y); g.lineTo(x, y + 112); g.lineTo(x - 112, y); g.closePath(); g.stroke();
    letters(g, 'PEACHES', x, y - 14, 44, { max: 158 }); letters(g, '24 TINS', x, y + 28, 28, { max: 120 });
  });
  // the barrel head: boards across, a ring of shadow under the rim, the bung
  { const [x0, y0, x1, y1] = AREA.head, r = rng(9), n = 5, H = (y1 - y0) / n;
    for (let i = 0; i < n; i++) boardStrip(g, r, x0, y0 + i * H, x1 - x0, H, WOOD[[8, 7, 9, 7, 8][i]], { knots: i === 3 ? 1 : 0 });
    const x = (x0 + x1) / 2, y = (y0 + y1) / 2; g.strokeStyle = css(INK, 0.55); g.lineWidth = 14; g.beginPath(); g.arc(x, y, 121, 0, 7); g.stroke();
    letters(g, 'XX', x, y - 30, 54, { a: 0.8 }); letters(g, '31 GALS', x, y + 34, 30, { a: 0.8 }); }
  // iron: dark blue-brown, one bright worn line, rivets
  { const [x0, y0, x1, y1] = AREA.iron; g.fillStyle = '#34363a'; g.fillRect(x0, y0 - 4, x1 - x0, y1 - y0 + 8); g.fillStyle = '#6d7072'; g.fillRect(x0, y0 + 4, x1 - x0, 3); g.fillStyle = '#1e2024'; g.fillRect(x0, y1 - 4, x1 - x0, 8);
    lick(g, x0 + 30, y0 + 15, 150, 4, '#5a4032'); for (const x of [x0 + 12, x0 + 26]) { g.fillStyle = '#787c80'; g.beginPath(); g.arc(x, y0 + 14, 5, 0, 7); g.fill(); g.fillStyle = '#1b1d20'; g.beginPath(); g.arc(x + 1, y0 + 16.5, 4, 0, Math.PI); g.fill(); } }
  { const [x0, y0, x1, y1] = AREA.bright; g.fillStyle = '#7c7f82'; g.fillRect(x0, y0 - 2, x1 - x0, y1 - y0 + 4); }
  // end grain: rings
  { const [x0, y0, x1, y1] = AREA.end; g.save(); g.beginPath(); g.rect(x0 - 3, y0 - 3, 70, 70); g.clip(); g.fillStyle = '#b08d60'; g.fillRect(x0 - 3, y0 - 3, 70, 70); g.strokeStyle = '#8a673f'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.ellipse(x0 + 10, y1 + 6, i * 11, i * 10, 0, 0, 7); g.stroke(); } g.restore(); }
  // canvas: cream, two broad folds
  { const [x0, y0, x1, y1] = AREA.canvas; g.fillStyle = '#cfc2a0'; g.fillRect(x0 - 6, y0 - 4, x1 - x0 + 12, y1 - y0 + 8); lick(g, x0 + 6, y0 + 20, 130, 6, '#c1b28d'); lick(g, x0 + 40, y0 + 46, 120, 7, '#dbd0b2'); }
  return c;
}

// ---- the glass picture, 256 square: the upper half is what takes the bottle's own colour, the lower half keeps its own
export const GLASSAREA = { body: [4, 4, 252, 56], tumbler: [4, 68, 252, 124], rye: [0, 132, 84, 192], bitters: [86, 132, 170, 192], gin: [172, 132, 256, 192], whiskey: [0, 200, 60, 256], cork: [68, 200, 124, 256], jag: [132, 200, 252, 256] };
export function paintGlass(size = 256) {
  const c = canvas(size), g = c.getContext('2d'); g.scale(size / 256, size / 256);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#cfc2a0'; g.fillRect(0, 128, 256, 128);
  { const [x0, y0, x1, y1] = GLASSAREA.tumbler; g.fillStyle = '#7c7c7c'; g.fillRect(0, y0 - 4, 256, y1 - y0 + 8); g.fillStyle = '#fff'; g.fillRect(0, y0 - 4, 256, 13); } // a drinking glass: clear, so darker than its bright rim
  const label = ([x0, y0, x1, y1], paper, ink, top, low) => {
    g.fillStyle = css(paper); g.fillRect(x0, y0 - 2, x1 - x0, y1 - y0 + 4); g.strokeStyle = css(ink); g.lineWidth = 2.5; g.strokeRect(x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8);
    letters(g, top, (x0 + x1) / 2, y0 + 25, 25, { colour: ink, a: 1, max: 66 }); letters(g, low, (x0 + x1) / 2, y0 + 45, 11, { colour: ink, a: 1, max: 62 });
  };
  label(GLASSAREA.rye, '#e2d5b0', '#33201a', 'RYE', 'BITTER WELLS'); label(GLASSAREA.bitters, '#d9c592', '#233c4a', 'BITTERS', 'FOR THE NERVES'); label(GLASSAREA.gin, '#e6dcc0', '#2c4636', 'GIN', 'HOLLAND STYLE');
  g.fillStyle = '#a06a22'; g.fillRect(0, 196, 64, 60); g.fillStyle = '#e2b45c'; g.fillRect(0, 196, 64, 12); // the whiskey, and the light along the top of it
  g.fillStyle = '#7d5534'; g.fillRect(64, 196, 64, 60); g.fillStyle = '#e4eee6'; g.fillRect(128, 196, 128, 60);
  return c;
}

// ---- window glass: three squares side by side, whole / cracked / teeth, with see-through
export function paintPanes(S = 256) {
  const c = canvas(S * 3, S), g = c.getContext('2d'), k = S / 256, R = rng(77);
  g.scale(k, k);
  const sheen = (a) => { // what a window gives back of the sky: a teal film, two slanting bands
    const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, css('#7fc0c6', 0.30 * a)); f.addColorStop(1, css('#33616b', 0.20 * a)); g.fillStyle = f; g.fillRect(0, 0, 256, 256);
    g.fillStyle = css('#eaf6ee', 0.27 * a); g.beginPath(); g.moveTo(28, 256); g.lineTo(150, 0); g.lineTo(206, 0); g.lineTo(84, 256); g.fill();
    g.fillStyle = css('#eaf6ee', 0.21 * a); g.beginPath(); g.moveTo(112, 256); g.lineTo(234, 0); g.lineTo(248, 0); g.lineTo(126, 256); g.fill();
  };
  const cell = (i, draw) => { g.save(); g.beginPath(); g.rect(i * 256, 0, 256, 256); g.clip(); g.translate(i * 256, 0); draw(); g.restore(); };
  cell(0, () => sheen(1));
  // cracked: the hole sits off the bars, in the upper right light; long cracks run to the frame, short rings join them
  cell(1, () => {
    const X = 178, Y = 88, n = 13, rays = [];
    for (let i = 0; i < n; i++) { const a = ((i + R.range(-0.3, 0.3)) / n) * Math.PI * 2; rays.push({ a, bend: R.range(-0.16, 0.16), len: i % 3 === 0 ? 400 : R.range(60, 150) }); }
    const at = (r, d) => { const a = r.a + r.bend * Math.min(1, d / 150); return [X + Math.cos(a) * d, Y + Math.sin(a) * d]; };
    sheen(1);
    for (let i = 0; i < n; i++) if (R() < 0.42) { const p = rays[i], q = rays[(i + 1) % n], d = R.range(40, 86); g.fillStyle = R() < 0.6 ? css('#f2faf2', 0.32) : css('#123640', 0.30); g.beginPath(); g.moveTo(...at(p, 14)); g.lineTo(...at(p, d)); g.lineTo(...at(q, d * R.range(0.8, 1.1))); g.lineTo(...at(q, 14)); g.fill(); }
    const line = (pts, w) => { for (const [dx, col, a] of [[1.4, '#0f2c34', 0.7], [0, '#fbfff6', 0.95]]) { g.strokeStyle = css(col, a); g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); pts.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x + dx, y + dx)); g.stroke(); } };
    rays.forEach((r) => { const pts = []; for (let d = 10; d < r.len; d += 46) { const [x, y] = at(r, d); pts.push([x + R.range(-3, 3), y + R.range(-3, 3)]); } line(pts, r.len > 200 ? 2.4 : 1.7); });
    for (const d of [30, 62]) for (let i = 0; i < n; i++) if (R() < 0.62) line([at(rays[i], d * R.range(0.9, 1.1)), at(rays[(i + 1) % n], d * R.range(0.9, 1.1))], 1.6);
    g.globalCompositeOperation = 'destination-out'; blob(g, R, X, Y, 13, 9, '#000', 0.3); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = css('#fbfff6', 1); g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 9; i++) { const a = (i / 9) * Math.PI * 2; g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * 15, Y + Math.sin(a) * 15); } g.stroke();
  });
  // teeth: what stays in the frame. Long ones low and in the corners, a bright broken edge on each
  cell(2, () => {
    const teeth = [];
    const run = (len, place, deep) => { let u = 0; while (u < len) { const w = R.range(16, 46), h = deep * (R() < 0.3 ? R.range(0.9, 1.7) : R.range(0.25, 0.8)), lean = R.range(0.15, 0.85); teeth.push([place(u, -4), place(u + w * lean, h), place(u + w, -4)]); u += w * R.range(0.75, 1.05); } };
    run(256, (u, h) => [u, 256 - h], 58); run(256, (u, h) => [u, h], 34); run(256, (u, h) => [h, u], 38); run(256, (u, h) => [256 - h, u], 38);
    teeth.push([[-4, 262], [18, 150], [96, 262]], [[262, -4], [232, 92], [170, -4]]);
    g.save(); g.beginPath(); for (const t of teeth) { t.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); } g.clip(); sheen(2); g.restore();
    for (const [a, b, d] of teeth) for (const [p, q, col, al, w] of [[a, b, '#fbfff6', 0.95, 2.4], [b, d, '#0f2c34', 0.6, 1.8]]) { g.strokeStyle = css(col, al); g.lineWidth = w; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  });
  return c;
}

// ---- the marks of a ball: 4 by 3 squares; wood, wood, adobe, adobe / dirt, dirt, iron, iron / rock, rock (grey: the game gives them the colour of the rock). Up in the picture is along
//      the grain. The light comes from above, so the upper lip of a hole is dark and the lower one bright.
export const MARKS = { cols: 4, rows: 3, wood: [0, 1], wall: [2, 3], ground: [4, 5], iron: [6, 7], rock: [8, 9], metres: { wood: 0.26, wall: 0.26, ground: 0.3, iron: 0.11, rock: 0.3 } };
export function paintMarks(S = 128) {
  const c = canvas(S * 4, S * 3), g = c.getContext('2d'); g.scale(S / 128, S / 128);
  const cell = (i, seed, draw) => { g.save(); g.translate((i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64); g.beginPath(); g.rect(-63, -63, 126, 126); g.clip(); draw(rng(seed)); g.restore(); };
  const spike = (a, r0, r1, w, col) => { g.fillStyle = col; const x = Math.cos(a), y = Math.sin(a); g.beginPath(); g.moveTo(x * r0 - y * w, y * r0 + x * w); g.lineTo(x * r1, y * r1); g.lineTo(x * r0 + y * w, y * r0 - x * w); g.fill(); };
  for (const [i, seed] of [[0, 5], [1, 16]]) cell(i, seed, (R) => {
    for (let j = 0; j < 9; j++) { const up = j % 2 ? 1 : -1, a = (Math.PI / 2) * up + R.range(-0.42, 0.42); spike(a, 4, R.range(26, 54), R.range(3.5, 7), css(R() < 0.5 ? '#e3bf86' : '#cfa368')); }
    for (const s of [-1, 1]) { g.strokeStyle = css(INK, 0.85); g.lineWidth = 2.4; g.beginPath(); g.moveTo(R.range(-3, 3), s * 8); g.lineTo(R.range(-4, 4), s * 32); g.lineTo(R.range(-5, 5), s * R.range(46, 60)); g.stroke(); }
    blob(g, R, 0, 0, 16, 9, css('#efcf98'), 0.3); blob(g, R, 0, -0.5, 10.5, 9, css('#1a0f0c'), 0.16); g.strokeStyle = css('#fff0c8', 0.9); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 11.5, 0.35, 2.4); g.stroke();
  });
  // a wall: a piece has fallen away, wider than it is round, and the hole sits in one corner of it (round and in the
  // middle it looked like an eye)
  for (const [i, seed, side] of [[2, 21, 1], [3, 34, -1]]) cell(i, seed, (R) => {
    g.scale(side, 1);
    const bite = i === 2 ? [[-14, -20], [6, -24], [20, -12], [38, -9], [31, 6], [40, 20], [17, 17], [8, 31], [-9, 21], [-24, 24], [-20, 5], [-29, -7]] : [[-20, -13], [-7, -26], [12, -17], [27, -22], [24, -4], [35, 6], [22, 14], [25, 33], [5, 24], [-10, 34], [-13, 14], [-30, 9]];
    const poly = (col, dx, dy, k = 1) => { g.fillStyle = col; g.beginPath(); bite.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x * k + dx, y * k + dy)); g.closePath(); g.fill(); };
    for (const [x, y, u, v] of [[36, -9, 54, -20], [-24, 22, -40, 44], [12, 28, 20, 56]]) { g.strokeStyle = css('#6d4a34', 0.8); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo((x + u) / 2 + 4, (y + v) / 2 - 3); g.lineTo(u, v); g.stroke(); }
    poly(css('#7d5640'), 0, -2.5); poly(css('#ddc195'), 0, 1.5, 0.95); g.fillStyle = css('#c39a6c'); g.beginPath(); g.moveTo(-14, -4); g.lineTo(10, -14); g.lineTo(24, 2); g.lineTo(6, 14); g.lineTo(-12, 12); g.fill();
    g.save(); g.translate(-6, -5); blob(g, R, 0, 0, 10.5, 7, css('#241610'), 0.22); g.restore();
    for (let j = 0; j < 5; j++) { const q = R.range(0.2, 2.9), d = R.range(38, 54); blob(g, R, Math.cos(q) * d, Math.sin(q) * d, R.range(1.8, 4), 5, css('#ddc195', 0.95)); }
  });
  // dirt: a ball comes in low and ploughs a furrow, the earth thrown out ahead of it (up in the picture)
  for (const [i, seed] of [[4, 43], [5, 58]]) cell(i, seed, (R) => {
    const side = i === 4 ? 1 : -1; g.scale(side, 1);
    for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + R.range(-0.62, 0.62); g.save(); g.translate(0, 4); spike(a, 6, R.range(34, 62), R.range(5, 10), css(j % 2 ? '#8a6a44' : '#a07e52', 0.9)); g.restore(); }
    const poly = (col, pts) => { g.fillStyle = css(col); g.beginPath(); pts.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
    poly('#e6cd9c', [[-3, 44], [-15, 22], [-21, -2], [-15, -20], [-3, -15], [8, -23], [19, -8], [17, 12], [8, 30]]);
    poly('#6b4c30', [[-2, 40], [-9, 18], [-12, -2], [-5, -10], [6, -12], [12, -2], [9, 16]]); poly('#2a1a12', [[-1, 30], [-6, 12], [-7, -1], [-1, -6], [6, -6], [7, 4], [4, 16]]);
    for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + R.range(-0.8, 0.8), d = R.range(34, 58); blob(g, R, Math.cos(a) * d, Math.sin(a) * d, R.range(2, 4.5), 5, css(j % 2 ? '#d9bf8e' : '#7a5c3a')); }
  });
  // iron: a dent with a bright scraped tail
  for (const [i, seed] of [[6, 61], [7, 75]]) cell(i, seed, (R) => {
    const a = R.range(-0.5, 0.5); for (let j = 0; j < 5; j++) spike(a + R.range(-0.35, 0.35), 10, R.range(38, 60), R.range(4, 8), css(j % 2 ? '#b9bdba' : '#8b9092', 0.95));
    blob(g, R, 0, 0, 24, 9, css('#a7abaa'), 0.14); blob(g, R, -2, -2, 18, 9, css('#17191c'), 0.16); g.fillStyle = css('#4c5056'); g.beginPath(); g.moveTo(-12, 8); g.lineTo(2, 0); g.lineTo(14, 4); g.lineTo(4, 14); g.fill();
  });
  // rock: no hole. A shallow bowl has sprung out of it in flakes, each its own way to the light; crushed white in the middle with a smear of lead, and hair cracks
  for (const [i, seed] of [[8, 83], [9, 97]]) cell(i, seed, (R) => {
    const n = 9, P = Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2 + R.range(-0.22, 0.22), d = R.range(23, 41) * (j % 3 === 1 ? 0.78 : 1); return [Math.cos(a) * d * 1.08, Math.sin(a) * d * 0.92]; });
    for (let j = 0; j < 4; j++) { const [x, y] = P[(j * 2 + (seed % 3)) % n], k = R.range(1.35, 1.75); g.strokeStyle = css('#4c4448', 0.75); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x * 0.9, y * 0.9); g.lineTo(x * (1 + k) / 2 + R.range(-4, 4), y * (1 + k) / 2 + R.range(-4, 4)); g.lineTo(Math.max(-60, Math.min(60, x * k)), Math.max(-60, Math.min(60, y * k))); g.stroke(); }
    const m = [R.range(-4, 4), R.range(-3, 5)], half = P.map(([x, y]) => [m[0] + (x - m[0]) * R.range(0.42, 0.6), m[1] + (y - m[1]) * R.range(0.42, 0.6)]);
    const fill = (col, L) => { g.fillStyle = css(col); g.beginPath(); L.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); g.strokeStyle = css(col); g.lineWidth = 0.6; g.stroke(); };
    fill('#59504f', P.map(([x, y]) => [x * 1.04, y * 1.04 - 2])); // the shade under the upper lip
    for (let j = 0; j < n; j++) { const q = (j + 1) % n, up = -(P[j][1] + P[q][1]) / 74, v = R.range(-0.07, 0.07) - up * 0.3; fill(v > 0.16 ? '#e9e4de' : v > 0.02 ? '#d3ccc5' : v > -0.12 ? '#b3aaa4' : '#8d8480', [P[j], P[q], half[q], half[j]]); fill(v > 0.1 ? '#f2eee8' : v > -0.08 ? '#dcd6cf' : '#bdb4ae', [half[j], half[q], m]); }
    blob(g, R, m[0], m[1], 8.5, 8, css('#fbf8f2'), 0.4); blob(g, R, m[0] + 1.5, m[1] - 1.5, 4.2, 7, css('#6c696d'), 0.4);
    for (let j = 0; j < 6; j++) { const q = R.range(0, 6.28), d = R.range(42, 56); blob(g, R, Math.cos(q) * d, Math.sin(q) * d, R.range(1.4, 3.4), 5, css(j % 2 ? '#d8d2cb' : '#8f8783', 0.95)); }
  });
  return c;
}

// ---- what flies: four shapes in white, for the game to tint: two shards of glass, a splinter, a crumb of wall
export function paintShards(S = 64) {
  const c = canvas(S * 4, S), g = c.getContext('2d'); g.scale(S / 64, S / 64);
  const poly = (i, col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](i * 64 + x, y)); g.closePath(); g.fill(); };
  poly(0, '#c9d6d2', [[14, 6], [54, 24], [40, 58], [10, 44]]); poly(0, '#ffffff', [[14, 6], [54, 24], [26, 34]]);
  poly(1, '#c9d6d2', [[30, 4], [42, 34], [28, 61], [20, 32]]); poly(1, '#ffffff', [[30, 4], [42, 34], [31, 40]]);
  poly(2, '#ffffff', [[29, 2], [38, 20], [36, 48], [31, 62], [26, 40], [27, 18]]); poly(2, '#b9b9b9', [[36, 22], [38, 20], [36, 48], [31, 62], [33, 40]]);
  poly(3, '#ffffff', [[16, 18], [38, 8], [54, 26], [48, 48], [24, 54], [9, 38]]); poly(3, '#b0b0b0', [[54, 26], [48, 48], [24, 54], [9, 38], [30, 40]]);
  return c;
}
