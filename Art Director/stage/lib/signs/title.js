// The game's name on a board: the shape and the gilding of the town's SALOON (town.js), new and clean, for the menu. 7.6 by 2.6 metres at 200
// points a metre is 1520 by 520. Robin, 2026-12-27: "Do something more clean. Wooden, western.", "better with those "signs style"".  Virgil, AD.
import { Sign, SHAPES, BEND, INK } from './shop.js';
import * as A from './pictures.js';
const GILT = [INK.giltLit, INK.gilt, INK.giltDark, '#d3a350'], W = 7.52, H = 2.44, UP = -0.055, THICK = 0.075;
const G = (h, w, y, o = {}) => ({ face: 'fork', h, w, y, gap: 0.2, space: 0.36, fill: INK.gilt, cut: GILT, even: 5, line: '#efe2bd', lineWide: 0.03, shade: '#6d4425', deep: 0.085, ...o });
/** The two lines of a name: the upper rises into the crown, the lower stands straight; both keep clear of the gold line. */
const top = (w, o) => G(0.7, w, -0.29, { gap: 0.24, bend: BEND.swell(0.28), ...o }), foot = (w, o) => G(0.64, w, 0.53, { gap: 0.27, ...o });
const two = (f) => { for (const k of [-1, 1]) f(k); }, scrolls = (s, x, y, z) => two((k) => s.art(A.scroll(INK.gilt), k * x, y, z, { flip: k < 0 }));
const star = () => A.star(INK.giltLit, INK.gilt, INK.giltDark, INK.night);
/** id: [how the crown stands, what is painted]. No more than two ornaments on any. */
export const TITLES = {
  'shooter': (s) => { s.word('SHOOTER', G(1.0, 4.9, 0.2, { gap: 0.33, bend: BEND.swell(0.34) })); scrolls(s, 2.72, 0.24, 0.8); },
  // Robin, 2026-12-27: "Lets call it Long Gone". One long line, no ornament: the letters are the picture.
  'long-gone': (s) => { s.word('LONG GONE', G(1.05, 6.66, 0.2, { gap: 0.245, space: 0.4, bend: BEND.swell(0.38) })); },
  'gunpowder-waltz': (s) => { s.word('GUNPOWDER', top(6.3)); s.word('WALTZ', foot(3.3)); scrolls(s, 2.42, 0.55, 0.84); },
  'six-feet-west': (s) => { s.word('SIX FEET', top(5.6, { gap: 0.24, space: 0.46 })); s.word('WEST', foot(3.0, { gap: 0.3 })); two((k) => { s.line(k * 2.5 - 0.7, 0.55, k * 2.5 + 0.7, 0.05, INK.gilt); s.art(A.gem(INK.giltLit), k * 2.5, 0.55, 0.32); }); },
  'six-bad-men': (s) => { s.word('SIX', G(0.66, 2.0, -0.53, { gap: 0.32 })); two((k) => s.art(star(), k * 1.94, -0.33, 0.58)); s.word('BAD MEN', G(0.82, 6.0, 0.43, { gap: 0.24, space: 0.46 })); },
  'paid-in-lead': (s) => { s.word('PAID IN', G(0.62, 3.3, -0.53, { gap: 0.24, space: 0.46 })); s.word('LEAD', G(0.86, 4.0, 0.4, { gap: 0.32 })); two((k) => s.art(A.coin(), k * 2.72, 0.12, 1.0)); },
  'bitter-wells': (s) => { s.word('BITTER', top(5.0, { gap: 0.26 })); s.word('WELLS', foot(3.4)); scrolls(s, 2.42, 0.55, 0.84); },
  'big-sky-bad-men': (s) => { s.word('BIG SKY', top(5.2, { gap: 0.25, space: 0.46 })); s.word('BAD MEN', foot(4.8, { gap: 0.24, space: 0.46 })); two((k) => s.art(star(), k * 2.98, 0.1, 0.66)); },
};
/** One board, finished, as a canvas of 1520 by 520 with clear ground; its thickness shows below. */
export function title(id) {
  const shape = SHAPES.brow(W, H, 0.34, 0.5).map(([x, y]) => [x, y + UP]), s = new Sign(id, 7.6, 2.6, { shape, ppm: 200, wear: -0.14, dry: true, seams: 5, over: true });
  s.ground(INK.night, '#21333e').rule(0.05, 0.06, INK.gilt).rule(0.15, 0.016, INK.gilt); TITLES[id](s); const top = s.finish().canvas, c = document.createElement('canvas'); c.width = top.width; c.height = top.height; const x = c.getContext('2d'), p = s.path(); x.translate(c.width / 2, c.height / 2); x.scale(200, 200);
  for (let i = 15; i >= 1; i--) { x.save(); x.translate(0, (THICK * i) / 15); x.fillStyle = i > 13 ? '#1c1418' : '#4a3226'; x.fill(p); x.restore(); } x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(top, 0, 0); return c;
}
/** Where a chain takes hold, in points of the 1520 by 520: on the two shoulders. */
export const HOLD = [[250, 72], [1270, 72]];
