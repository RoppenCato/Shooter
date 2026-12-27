// No seams and no wear where words lie: a line through a word is read as a word struck out.
// The menu's boards (Robin, 2026-12-27: "Do something more clean. Wooden, western." and "Yeah better with those "signs
// style" i think"): painted with the shop that painted the town's signs, so SALOON and the menu are one hand's work. The
// words on them are live letters laid over by src/ui/menu.js. The board with the game's name is Virgil, AD's (assets/menu/title).
// Sizes in metres, 150 dots of a screen 1080 high to the metre; each is painted half as big again.   Wade, GD, 2026-12-27.
import { Sign, SHAPES, INK, mix } from './shop.js';

const { ticket, plain } = SHAPES;
const M = 1 / 150; // a dot
const FINE = 1.5;
const CLEAN = -0.6;
const WOOD = '#6f452a';
const DARK = '#3f281b';

/** A finished sign with its thickness: a dark lower edge, a lit upper one. */
function mount(s, { thick = 5, lit = 0.28 } = {}) {
  s.finish();
  const t = Math.round(thick * FINE);
  const { width: w, height: h } = s.canvas;
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h + t });
  const x = c.getContext('2d');
  const flat = (fill) => {
    const f = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const y = f.getContext('2d');
    y.drawImage(s.canvas, 0, 0);
    y.globalCompositeOperation = 'source-in';
    y.fillStyle = fill;
    y.fillRect(0, 0, w, h);
    return f;
  };
  const under = flat('#1a100b');
  for (let i = t; i > 0; i--) x.drawImage(under, 0, i);
  x.drawImage(s.canvas, 0, 0);
  // the light comes from above: the upper edge of the board catches it
  const rim = flat('#ffe2b0');
  const y = rim.getContext('2d');
  y.globalCompositeOperation = 'destination-out';
  y.drawImage(s.canvas, 0, 2);
  x.globalAlpha = lit;
  x.drawImage(rim, 0, 0);
  return c;
}
const board = (id, w, h, what) => new Sign(id, w * M, h * M, { ppm: 150 * FINE, wear: 0.16, dry: true, ...what });
/** An iron bolt head, where the chain takes hold. */
const bolt = (s, x, y, r = 0.034) => {
  const c = s.a;
  for (const [dx, dy, k, f] of [[0.006, 0.01, 1.2, 'rgba(16,9,6,.6)'], [0, 0, 1, '#2c2a2e'], [-0.007, -0.009, 0.55, '#5d5a60']]) {
    c.beginPath();
    c.arc(x * M + dx, y * M + dy, r * k, 0, 7);
    c.fillStyle = f;
    c.fill();
  }
};

const W = 520;
const plank = (id, h, lit) => () => {
  const s = board(id, W, h, { seams: 1, wood: WOOD, shape: ticket(W * M, h * M, 0.05) });
  if (lit) s.ground(INK.night, '#21333e').rule(0.04, 0.026, INK.gilt);
  for (const k of [-1, 1]) bolt(s, k * (W / 2 - 26), 0);
  return mount(s);
};

export const BOARDS = [
  ['first', plank('first', 112, false)],
  ['first-lit', plank('first', 112, true)],
  ['plank', plank('plank', 74, false)],
  ['plank-lit', plank('plank', 74, true)],
  ['head', () => {
    const s = board('head', 640, 116, { shape: ticket(640 * M, 116 * M, 0.1), seams: 1, wear: CLEAN });
    s.ground(INK.night, '#21333e').rule(0.04, 0.036, INK.gilt).rule(0.1, 0.01, INK.gilt);
    return mount(s, { thick: 6 });
  }],
  ['panel', () => {
    const w = 1160, h = 860;
    const s = board('panel', w, h, { ppm: 150, seams: 1, wood: DARK, shape: plain(w * M, h * M), wear: CLEAN });
    s.rule(0, 0.13, '#6b4327').rule(0.13, 0.012, '#1f120b').rule(0.2, 0.012, INK.giltDark);
    for (const i of [-1, 1]) for (const k of [-1, 1]) bolt(s, i * (w / 2 - 11), k * (h / 2 - 11), 0.03);
    return mount(s, { thick: 7 });
  }],
  ['card', () => {
    const w = 640, h = 860;
    const s = board('card', w, h, { ppm: 187, seams: 1, shape: ticket(w * M, h * M, 0.16), wear: CLEAN, wood: '#7d5c3c' });
    s.ground(mix(INK.bone, '#d9c89c', 0.75), '#c8b68a').rule(0.05, 0.04, INK.teal).rule(0.115, 0.011, INK.ox);
    return mount(s, { thick: 7 });
  }],
];
