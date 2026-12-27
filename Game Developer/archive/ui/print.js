// The printer's shop: everything on the screen that is printed or torn (Robin, 2026-12-27, "The second one": the bill on
// the wall, from Virgil, AD's three ideas). Lines of wood letters as wide as they are asked to be, the torn bill, the
// slips, the pointing hand, the rounds. All of it is drawn here in code, after Virgil, AD's own page
// (stage/menu-ideas.html of his studio); the letters are his painter (assets/letters/letters.js). No picture is loaded.
//
// Everything gives back a piece of SVG as text. Its measure is the dot of a screen 1080 high; 16 of them are 1em, so the
// size of the letters round it decides how big it comes out.

import { FACES, text } from '../../assets/letters/letters.js';

export const INK = '#21161f';
export const PAPER = '#eadfc2';
export const BLUE = '#17697a';
const OLD = '#d7a04a';
const RUST = '#8a3f2a';
const RIM = '#fbf3dc';

// The faces of a bill: his six, and the tall and the wide one a printer pulls out for a word that must fill its line.
const FACE = {
  slab: FACES.slab,
  slabThin: FACES.slabThin,
  fork: FACES.fork,
  wedge: FACES.wedge,
  block: FACES.block,
  blockThin: FACES.blockThin,
  tall: { ...FACES.slab, S: 0.15, T: 0.062, e: 0.045, h: 0.075, w: 0.5 },
  wide: { ...FACES.slab, S: 0.36, T: 0.13, w: 1.5, h: 0.14 },
};

const { sin, cos, PI, min, max, abs } = Math;
const dice = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const r1 = (v) => Math.round(v * 10) / 10;
const path = (pts) => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;
const poly = (pts, fill, more = '') => `<path d="${path(pts)}" fill="${fill}" ${more}/>`;
const rect = (x, y, w, h, fill, more = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}" ${more}/>`;
const em = (v) => `${Math.round((v / 16) * 1000) / 1000}em`;

// ---------------------------------------------------------------- letters

const GAP = 0.115;
const KNOWN = /[^A-Z0-9 &.,'\-!$:]/g;

/** One word. His letters have no colon: it is two dots between two words. */
function oneWord(w, face) {
  if (!w.includes(':')) return text(w, face, { gap: GAP });
  const [a, b] = w.split(':').map((v) => text(v, face, { gap: GAP }));
  const d = min(0.17, face.S * 0.85);
  const x = a.w + GAP;
  const dot = (y) => [[x, y], [x + d, y], [x + d, y + 0.17], [x, y + 0.17]];
  return { polys: [...a.polys, dot(0.28), dot(0.72), ...b.polys.map((p) => p.map(([u, v]) => [u + x + d + GAP, v]))], w: x + d + GAP + b.w };
}

function layWords(str, face) {
  const space = 0.36 * min(1, face.w + 0.15);
  const out = [];
  let x = 0;
  for (const w of str.split(' ')) {
    if (!w) continue;
    const T = oneWord(w, face);
    for (const p of T.polys) out.push(p.map(([a, b]) => [a + x, b]));
    x += T.w + space;
  }
  return { polys: out, w: max(0.01, x - space) };
}

const cut = new Map(); // lines already cut: the same line is asked for again and again

const NARROW = 0.86; // no letter is cut narrower than this part of its own width: past that a long line gets lower instead

/** A line's path, its width and its height. With `fit` the letters themselves are cut wider or narrower until the line is so wide. */
function cutLine(str, name, cap, fit) {
  const key = `${name}|${cap}|${fit}|${str}`;
  let one = cut.get(key);
  if (one) return one;
  let face = FACE[name];
  let T = layWords(str, face);
  if (fit) {
    let k = face.w;
    cap = min(cap, fit / layWords(str, { ...face, w: k * NARROW }).w);
    for (let i = 0; i < 14 && abs(T.w - fit / cap) >= 0.004; i++) {
      k *= (fit / cap / T.w) ** 1.15;
      face = { ...face, w: min(4, max(0.2, k)) };
      T = layWords(str, face);
    }
  }
  one = { d: T.polys.map((p) => path(p.map(([a, b]) => [a * cap, b * cap]))).join(''), w: T.w * cap, cap };
  if (cut.size > 400) cut.clear();
  cut.set(key, one);
  return one;
}

/** Printed with wood: small bare places in the ink. */
function bare(w, h, n, seed) {
  const R = dice(seed);
  return Array.from({ length: n }, () => {
    const x = R() * w;
    const y = R() * h;
    const r = 0.8 + R() * R() * 5;
    return path(Array.from({ length: 6 }, (_, k) => {
      const a = (k / 6) * PI * 2;
      const g = r * (0.5 + R() * 0.7);
      return [x + cos(a) * g * 1.5, y + sin(a) * g];
    }));
  }).join('');
}

/**
 * A line of letters. `cap`: how high they are; `fit`: how wide the line must be (0: as wide as it comes).
 * Its ink is the colour of the text round it.
 */
export function line(str, { face = 'slab', cap = 40, fit = 0, worn = true } = {}) {
  const say = String(str).toUpperCase().replace(KNOWN, '');
  const { d, w, cap: high } = cutLine(say, face, cap, fit);
  const seed = 7 + say.length * 131 + (say.charCodeAt(0) || 1) * 17;
  const marks = worn && cap > 24 ? `<path class="bare" d="${bare(w, high, Math.round((w * high) / 2600), seed)}"/>` : '';
  return `<svg class="line" viewBox="0 0 ${r1(w)} ${r1(high)}" style="width:${em(w)};height:${em(high)}" aria-hidden="true"><path d="${d}"/>${marks}</svg>`;
}

// ---------------------------------------------------------------- small pieces

/** The printers' pointing hand: a cuff, four fingers, one of them out. `cap`: as high as the letters it points at. */
export function hand(cap) {
  const h = max(20, cap * 0.67);
  return `<svg class="hand" viewBox="-1 3 139 63" style="width:${em((h * 139) / 63)};height:${em(h)}" aria-hidden="true"><path d="M0 14 L34 12 L36 62 L0 64Z"/><path class="bare" d="M7 20h6v38h-6zM18 19h4v39h-4z"/><path class="bare" stroke="currentColor" stroke-width="4" stroke-linejoin="round" d="M37 18 C52 8 66 6 78 10 L128 14 C137 15 137 27 128 28 L92 29 C100 31 101 41 93 43 C98 47 96 55 88 56 C89 62 82 66 74 64 L52 62 L37 57Z"/><path style="fill:none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" d="M92 29 L72 30 M93 43 L74 43 M88 56 L74 55 M72 30 C66 26 60 26 55 30 M78 10 L74 16 M46 24 L48 52 M120 17 L130 19"/></svg>`;
}
/** How much room the hand and the air after it take before a line. */
export const handRoom = (cap) => (max(20, cap * 0.67) * 139) / 63 + cap * 0.2 + 6;

/** A round as printed; a spent one is only its dotted outline. `slim` for a gun that holds many. */
export const shell = (full) =>
  `<svg class="shell" viewBox="-4 -1 30 85" aria-hidden="true">${full
    ? `<path fill="${INK}" d="M0 26 C0 10 6 0 11 0 C16 0 22 10 22 26ZM-1 28H23V74H-1ZM-3 76H25V83H-3Z"/><path fill="${PAPER}" d="M5 25 C5 12 8 6 10 5 L10 25Z"/><path fill="${OLD}" d="M3 32H7V70H3ZM10 32H12V70H10ZM15 32H16V70H15Z"/>`
    : `<path d="M0 26 C0 10 6 0 11 0 C16 0 22 10 22 26V74H0ZM-3 76H25V83H-3Z" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/>`}</svg>`;

/** A thrown blade, for the gun that is a knife. */
export const blade = (full) =>
  `<svg class="shell" viewBox="-4 -1 30 85" aria-hidden="true"><path d="M11 0 C19 14 20 34 18 54 H4 C5 34 6 14 11 0ZM0 55H22V60H0ZM7 61H15V83H7Z" ${full ? `fill="${INK}"` : `fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4" opacity=".6"`}/></svg>`;

/** A gold star; one not found yet is cut out along the dots. */
export const star = (on) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 9 : 20;
    const a = -PI / 2 + (i * PI) / 5;
    return [22 + cos(a) * r, 22 + sin(a) * r];
  });
  return `<svg class="star${on ? ' on' : ''}" viewBox="0 0 44 44" aria-hidden="true"><path d="${path(pts)}"/></svg>`;
};

// ---------------------------------------------------------------- paper

/** A torn edge from a to b. */
function torn(a, b, { seed = 3, n = 90, rough = 26, bow = 0, wave = 0 } = {}) {
  const R = dice(seed);
  const nx = b[1] - a[1];
  const ny = -(b[0] - a[0]);
  const l = Math.hypot(nx, ny);
  const out = [];
  let d = 0;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    d = d * 0.9 + (R() - 0.5) * rough * 0.62;
    const k = d + bow * sin(u * PI) + wave * sin(u * 9 + seed);
    out.push([a[0] + (b[0] - a[0]) * u + (nx / l) * k, a[1] + (b[1] - a[1]) * u + (ny / l) * k]);
  }
  return out;
}
function shift(pts, x, y, w = 0, seed = 5) {
  const R = dice(seed);
  return pts.map(([a, b]) => [a + x + (R() - 0.5) * w, b + y + (R() - 0.5) * w]);
}

let clips = 0;
/** Paper: its flat stains and its folds, and what is printed on it (`inner`). */
function sheet(pts, { seed = 9, stains = 16, big = 90, fill = PAPER, folds = '', inner = '' } = {}) {
  const R = dice(seed);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)];
  const id = `cut${++clips}`;
  let t = '';
  for (let i = 0; i < stains; i++) {
    const x = x0 + R() * (x1 - x0);
    const y = y0 + R() * (y1 - y0);
    const r = big * (0.4 + R());
    t += poly(Array.from({ length: 11 }, (_, k) => {
      const a = (k / 11) * PI * 2;
      const q = r * (0.6 + R() * 0.5);
      return [x + cos(a) * q * 1.5, y + sin(a) * q * 0.8];
    }), R() < 0.5 ? '#fff6dc' : '#b98d54', 'opacity=".10"');
  }
  return `<clipPath id="${id}"><path d="${path(pts)}"/></clipPath>${poly(pts, fill)}<g clip-path="url(#${id})">${t}${folds}${inner}</g>`;
}

const walls = new Map();
/** Where an engraved man stands on the main menu's bill (Virgil, AD's numbers): the five, and the clown with his tall hat. */
export const standing = (src, hat) => ({ src, x: hat ? 572 : 470, y: hat ? 590 : 392, w: 720 * (hat ? 0.6 : 0.86), h: 920 * (hat ? 0.6 : 0.86) });

/**
 * The bill on the wall: paper from the left edge of the screen to a torn edge that runs from `top` to `foot`, and the older
 * bill under it. As high as the screen. The old bill's words are big and half gone.
 */
export function wall(top, foot, { seed = 12, bow = 34, wave = 16, man = null } = {}) {
  const key = `${top}|${foot}|${seed}|${bow}|${man?.src}`;
  if (walls.has(key)) return walls.get(key);
  const edge = torn([top, -20], [foot, 1100], { seed, n: 120, rough: 30, bow, wave });
  const under = shift(edge, 62, 0).map(([x, y], i) => [x + 20 * sin(i * 0.23) + 12 * sin(i * 0.71 + 2) + 5 * sin(i * 2.3), y]);
  const rim = (pts, w, sd) => shift(pts, w, 0, w * 0.42, sd);
  const close = (pts) => [[-40, -20], ...pts, [-40, 1100]];
  const old = (str, face, cap, x, y) => `<path fill="${RUST}" transform="translate(${x} ${y})" d="${cutLine(str, face, cap, 0).d}"/>`;
  const mid = (top + foot) / 2;
  const s = `<svg class="wall" viewBox="0 0 1920 1080" aria-hidden="true">${
    poly(close(rim(under, 24, 4)), '#2a1230', 'opacity=".42" transform="translate(16 12)"')}${
    poly(close(rim(under, 13, 7)), '#f6e6c0')}${
    sheet(close(under), { fill: OLD, seed: 31, stains: 10, inner: `<g transform="rotate(-3 900 500)">${old('CIRCUS', 'wide', 330, mid - 320, 0)}${old('SALOON', 'tall', 420, mid - 530, 480)}</g>` })}${
    poly(close(rim(edge, 20, 6)), '#7a4a2a', 'opacity=".45" transform="translate(9 7)"')}${
    poly(close(rim(edge, 15, 8)), RIM)}${
    sheet(close(edge), { seed: 5, stains: 26, big: 130, folds: rect(-20, 536, 1900, 3, '#b98d54', 'opacity=".5"') + rect(-20, 539, 1900, 5, '#fff8e2', 'opacity=".7"'), inner: man ? `<image transform="rotate(-1.1 480 540)" href="${man.src}" x="${man.x}" y="${man.y}" width="${man.w}" height="${man.h}" />` : '' })}</svg>`;
  walls.set(key, s);
  return s;
}

/** A piece of paper torn out all round (or at one end only), as a picture for css: it lies under words of any length. */
export function slip(w, h, { seed = 41, left = true, right = true, rough = 12, stains = 6 } = {}) {
  const [x0, y0, x1, y1] = [left ? 14 : -30, 10, right ? w - 18 : w + 30, h - 16];
  const n = max(20, Math.round(w / 16));
  const m = max(14, Math.round(h / 10));
  const flat = { n, rough: 2.6 };
  const pts = [
    ...torn([x0, y0], [x1, y0], { ...flat, seed }),
    ...(right ? torn([x1, y0], [x1, y1], { n: m, rough, seed: seed + 1 }) : [[x1, y1]]),
    ...torn([x1, y1], [x0, y1], { ...flat, seed: seed + 2 }),
    ...(left ? torn([x0, y1], [x0, y0], { n: m, rough, seed: seed + 3 }) : []),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${poly(shift(pts, 7, 8), '#2a1230', 'opacity=".45"')}${poly(shift(pts, 0, 0, 7, seed), RIM)}${sheet(pts, { seed, stains, big: 50 })}</svg>`;
}
/** The papers css lays under things: the slips of the screen in play, the cards that are pinned up. */
export function layPapers(root = document.documentElement) {
  const put = (name, svg) => root.style.setProperty(name, asUrl(svg));
  put('--slip', slip(500, 120));
  put('--slip-l', slip(500, 120, { seed: 51, left: false }));
  put('--slip-r', slip(500, 120, { seed: 71, right: false }));
  put('--card', slip(760, 900, { seed: 41, rough: 9, stains: 14 }));
  // The letters are fetched now, so no word of the game is ever seen without them.
  for (const face of ['Slab', 'Slab Thin', 'Block Thin']) document.fonts?.load(`16px 'Shooter ${face}'`);
  put('--card-l', slip(1000, 420, { seed: 61, rough: 14, stains: 10, left: false }));
}
const asUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
