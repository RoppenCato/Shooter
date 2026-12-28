// The paper on the job board and the two painted names, on one picture that is drawn here from my engraved men and my letters: so a man's name, his
// price and whether he is paid come from the game, and one man more needs no new code, up to ten.                              Virgil, AD, 2026-12-27.
import { some } from './bits.js';
export const CELL = [384, 512], COLS = 5, MOST = 10, SIZE = [1920, 1360], INK = '#21161f', RED = '#a8361f'; // the red of the stamp on the menu's sheet
/** Where a bill, the board's name and the gate's name lie on the picture: [u0, v0, u1, v1], v from the foot. */
const place = (x, y, w, h) => [x / SIZE[0], 1 - (y + h) / SIZE[1], (x + w) / SIZE[0], 1 - y / SIZE[1]];
export const cellOf = (i) => place((i % COLS) * CELL[0], floor2(i / COLS) * CELL[1], ...CELL), GATE = place(0, 1024, 1024, 230), HEAD = place(0, 1258, 1024, 102);
function floor2(v) { return Math.floor(v); }
const PAPER = ['#e7d8b2', '#dccb9f', '#eadfc0', '#e0cfa6', '#e8dab8', '#d9c79a', '#e6d6ae', '#dfd0aa'], FACES = ['Shooter Fork', 'Shooter Slab', 'Shooter Slab Thin', 'Shooter Wedge', 'Shooter Block', 'Shooter Block Thin'];

/** Letters `w` wide at the most, their capitals `cap` high, standing on y. */
function say(c, t, face, cap, x, y, w, fill = INK) { c.font = `100px "${face}"`; const m = c.measureText(t), up = c.measureText('H').actualBoundingBoxAscent || 70, k = cap / up, s = Math.min(1, w / (m.width * k)); c.save(); c.translate(x, y); c.scale(k * s, k); c.fillStyle = fill; c.textAlign = 'center'; c.fillText(t, 0, 0); c.restore(); }
function torn(c, x, y, w, h, seed) { const P = [], n = 14, q = 6; for (let i = 0; i < n; i++) P.push([x + 5 + ((w - 10) * i) / n, y + 4 + q * some(seed, i)]); for (let i = 0; i < n + 4; i++) P.push([x + w - 4 - q * some(seed, i + 30), y + 5 + ((h - 10) * i) / (n + 4)]); for (let i = 0; i < n; i++) P.push([x + w - 5 - ((w - 10) * i) / n, y + h - 4 - q * 1.6 * some(seed, i + 60)]); for (let i = 0; i < n + 4; i++) P.push([x + 4 + q * some(seed, i + 90), y + h - 5 - ((h - 10) * i) / (n + 4)]); c.beginPath(); P.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); }

function bill(c, i, man, img) {
  const [W, H] = CELL, x = (i % COLS) * W, y = Math.floor(i / COLS) * H, X = x + W / 2; c.save(); torn(c, x, y, W, H, i + 3); c.fillStyle = PAPER[i % PAPER.length]; c.fill(); c.clip();
  // the paper has hung in the weather: darker flat patches along its edge, the lines it was folded on
  for (let k = 0; k < 9; k++) { const s = some(i, k + 11), e = k % 4, r = 30 + 70 * some(i, k + 31), px = e === 0 ? x + W * s : e === 1 ? x + W : e === 2 ? x + W * s : x, py = e === 0 ? y : e === 1 ? y + H * s : e === 2 ? y + H : y + H * s; c.fillStyle = 'rgba(150,112,58,0.16)'; c.beginPath(); c.ellipse(px, py, r * 1.4, r, s * 3, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(110,80,46,0.22)'; c.fillRect(x, y + H * 0.5, W, 2.5); c.fillRect(X - 1, y, 2.5, H); c.fillStyle = 'rgba(255,248,224,0.4)'; c.fillRect(x, y + H * 0.5 + 2.5, W, 2); c.fillRect(X + 1.5, y, 2, H);
  c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(x + 20, y + 20, W - 40, H - 40); c.lineWidth = 1.6; c.strokeRect(x + 28, y + 28, W - 56, H - 56);
  say(c, 'WANTED', i % 2 ? 'Shooter Fork' : 'Shooter Wedge', 62, X, y + 104, W - 84);
  // the man, in a panel of darker paper
  const bx = x + 62, by = y + 118, bw = W - 124, bh = 214; c.fillStyle = 'rgba(150,108,54,0.30)'; c.fillRect(bx, by, bw, bh); c.save(); c.beginPath(); c.rect(bx, by, bw, bh); c.clip();
  if (img) { const k = (man.tall ? 1.02 : 1.32) * (bh / img.height), w = img.width * k, h = img.height * k; c.drawImage(img, X - w / 2, by + bh - h * (man.tall ? 1 : 0.93), w, h); }
  else { c.fillStyle = INK; c.beginPath(); c.ellipse(X, by + 92, 104, 17, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(X - 52, by + 90); c.quadraticCurveTo(X - 50, by + 26, X - 14, by + 34); c.quadraticCurveTo(X, by + 42, X + 14, by + 34); c.quadraticCurveTo(X + 50, by + 26, X + 52, by + 90); c.fill(); c.beginPath(); c.ellipse(X, by + 124, 42, 46, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(X - 118, by + bh); c.quadraticCurveTo(X - 100, by + 164, X, by + 160); c.quadraticCurveTo(X + 100, by + 164, X + 118, by + bh); c.fill(); }
  c.restore(); c.lineWidth = 3; c.strokeRect(bx, by, bw, bh);
  say(c, (man.name ?? '').toUpperCase(), 'Shooter Slab', 27, X, y + 370, W - 86); say(c, `$${Math.round(man.worth ?? 0)}`, 'Shooter Block', 58, X, y + 440, W - 130); say(c, (man.place ?? '').toUpperCase(), 'Shooter Slab Thin', 17, X, y + 470, W - 90);
  if (man.paid) { c.fillStyle = 'rgba(232,218,184,0.34)'; c.fillRect(x, y, W, H); c.translate(X, y + 236); c.rotate(-0.21); c.globalAlpha = 0.93; c.strokeStyle = RED; c.lineWidth = 11; c.strokeRect(-140, -58, 280, 112); c.lineWidth = 3; c.strokeRect(-127, -45, 254, 86); say(c, 'PAID', 'Shooter Slab', 64, 0, 30, 226, RED); // the stamp was not inked evenly
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.5; c.fillStyle = PAPER[i % PAPER.length]; for (let k = 0; k < 26; k++) c.fillRect(-140 + 280 * some(i, k + 200), -58 + 112 * some(i, k + 240), 3 + 9 * some(i, k + 280), 1.5 + 2 * some(i, k + 320)); }
  c.restore();
}
function name(c, y, h, t, face, cap, tint) { say(c, t, face, cap, 512, y + (h + cap) / 2, 960, tint); c.save(); c.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 70; k++) { c.globalAlpha = 1; c.fillRect(1024 * some(y, k), y + h * some(y, k + 100), 8 + 34 * some(y, k + 200), 1.5 + 2.5 * some(y, k + 300)); } c.restore(); }

/** The picture: { canvas, draw(men) } ; draw gives a promise when a man's picture or the letters still have to come. */
export function makeBills(words) {
  const canvas = document.createElement('canvas'); [canvas.width, canvas.height] = SIZE; const c = canvas.getContext('2d'), got = new Map();
  const img = (url) => { if (!url) return Promise.resolve(null); if (!got.has(url)) got.set(url, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; })); return got.get(url); };
  return { canvas, async draw(men) {
    const pics = await Promise.all([...men.map((q) => img(q.picture)), ...FACES.map((f) => document.fonts.load(`40px "${f}"`).catch(() => 0))]);
    c.clearRect(0, 0, ...SIZE); men.slice(0, MOST).forEach((q, i) => bill(c, i, q, pics[i])); name(c, 1024, 230, words.gate, 'Shooter Wedge', 150, '#f0e0b8'); name(c, 1258, 102, words.board, 'Shooter Block', 66, '#ecd9ab');
  } };
}
