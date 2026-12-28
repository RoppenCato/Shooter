// The great tent's boards, lettered the way a circus bill is cut: tall at both ends, a wine edge, a block of shade with the
// graver's lines in it, gilt that darkens to the foot, a star and a flourish where there is room.
//   const o = circusSign('THE GREAT QUILL', 11.4, 2.0); scene.add(o)     Virgil, AD, 2026-12-28.
import * as THREE from 'three';
import { FACES, text as letters, lay } from '../../letters/letters.js';
const { PI, min, max, round, sin, cos, abs } = Math;
/** The picture alone, on a clear ground. w, h: the board in metres. */
export function lettered(str, w, h) {
  const c = document.createElement('canvas'); c.width = round(min(2048, max(1024, w * 160))); c.height = round((c.width * h) / w); const g = c.getContext('2d'), W = c.width, H = c.height;
  const { polys, w: long } = letters(str, FACES.fork, { gap: 0.13 }), swell = 0.24, size = min((H * 0.78) / (1 + swell), (W * 0.86) / long), wide = long * size, x0 = (W - wide) / 2, foot = H * 0.5 + (size * (1 + swell)) / 2 - size * 0.1;
  // the feet stand on a line, the heads rise to both ends
  const at = (dx, dy) => lay(polys, (x, y) => { const u = (x / long) * 2 - 1, k = 1 + swell * u * u; return [x0 + dx + x * size, foot + dy - (1 - y) * size * k]; }), body = at(0, 0), ink = '#16142a';
  const lines = (color, gap, width, slope) => { g.strokeStyle = color; g.lineCap = 'butt'; for (let y = -W * abs(slope); y < H + W * abs(slope); y += gap) { const w1 = typeof width === 'function' ? width(y) : width; if (w1 < 0.2) continue; g.lineWidth = w1; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + W * slope); g.stroke(); } };
  g.lineJoin = 'round'; const d = size * 0.02;
  // the block of shade, down and to the right
  g.fillStyle = g.strokeStyle = ink; g.lineWidth = size * 0.17; for (let k = 9; k >= 0; k--) { const p = at(d * k, d * k * 0.9); g.stroke(p); g.fill(p); }
  g.save(); const mask = document.createElement('canvas'); mask.width = W; mask.height = H; const q = mask.getContext('2d'); q.lineJoin = 'round'; q.fillStyle = q.strokeStyle = '#46aaa6'; q.lineWidth = size * 0.1; for (let k = 8; k >= 0; k--) { const p = at(d * k, d * k * 0.9); q.stroke(p); q.fill(p); } q.globalCompositeOperation = 'source-atop'; q.strokeStyle = ink; q.lineWidth = max(1, size * 0.024); for (let y = -W; y < H + W; y += size * 0.062) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y + W); q.stroke(); } g.drawImage(mask, 0, 0); g.restore();
  // the wine edge, a hair of ink, the gilt
  g.strokeStyle = ink; g.lineWidth = size * 0.15; g.stroke(body); g.strokeStyle = '#a8344a'; g.lineWidth = size * 0.105; g.stroke(body); g.strokeStyle = ink; g.lineWidth = size * 0.035; g.stroke(body); const gilt = g.createLinearGradient(0, foot - size * (1 + swell), 0, foot); gilt.addColorStop(0, '#fff0c4'); gilt.addColorStop(0.5, '#ffdb8c'); gilt.addColorStop(1, '#e09a3c'); g.fillStyle = gilt; g.fill(body);
  g.save(); g.clip(body); const top = foot - size, step = max(2.6, size * 0.06); lines(ink, step, (y) => { const t = (y - top) / size; return max(0, (t - 0.5) * 1.1) * step * 0.8; }, 0); g.restore();
  // a star and a flourish at both ends
  const room = x0 - size * 0.25; if (room > size * 0.5) for (const s of [-1, 1]) {
    const cx = s < 0 ? max(size * 0.4, x0 - size * 0.62) : min(W - size * 0.4, W - x0 + size * 0.72), cy = foot - size * 0.55, r = size * 0.27, star = () => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, k = i % 2 ? r * 0.44 : r; g[i ? 'lineTo' : 'moveTo'](cx + cos(a) * k, cy + sin(a) * k); } g.closePath(); };
    star(); g.strokeStyle = ink; g.lineWidth = size * 0.13; g.stroke(); g.strokeStyle = '#a8344a'; g.lineWidth = size * 0.07; g.stroke(); g.fillStyle = '#ffdb8c'; g.fill();
    const end = s < 0 ? cx - r * 1.4 : cx + r * 1.4, L = min(size * 2.2, (s < 0 ? end : W - end) - size * 0.12); if (L < size * 0.5) continue;
    for (const [lw, col] of [[0.13, ink], [0.06, '#ffdb8c']]) { g.strokeStyle = g.fillStyle = col; g.lineCap = 'round'; for (const e of [-1, 1]) { g.lineWidth = size * lw; g.beginPath(); g.moveTo(end, cy); g.bezierCurveTo(end + s * L * 0.4, cy + e * size * 0.3, end + s * L * 0.7, cy + e * size * 0.02, end + s * L, cy + e * size * 0.02); g.stroke(); } g.beginPath(); g.arc(end + s * L, cy, size * (0.03 + lw * 0.5), 0, PI * 2); g.fill(); }
  }
  return c;
}
/** The board's letters as a thing to hang before a board. */
export function circusSign(str, w, h) {
  const map = new THREE.CanvasTexture(lettered(str, w, h)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.05, fog: false }));
}
