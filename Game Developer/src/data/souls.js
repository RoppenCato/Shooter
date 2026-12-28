// The hill of the graveyard: a yard of graves, six crypts in the hill's face, a dungeon on two floors under it and a cathedral on
// top. Robin, 2026-12-28: "A massive cemetary with catacombs. A massive cathedral and some smaller houses. Very dark and creepy",
// "Focus on the cemetary level should be dark and scary. Good crypts and big dungeon." Which rooms, every size and what stands
// in them is Wade, GD's ("mine"); how it looks stands in until Virgil, AD's.
//
// x east, z south, heights in metres. He comes from the south (z 100) in at the gates (z 88), up through the graves to the
// hill's face (z 14), into a crypt, down (9), round by the west to the well in the north-east, down again (2.4), back south by
// the cells, through the great hall to the west, and up the long stair (z 18 to -16) into the cathedral (22.4), whose front is
// at z -6. Behind its altar a last stair goes down to the undertaker's hall (15).
//
//   LAND     the level's "land": the yard, the hill, the grand stair, and every room cut into them (src/data/land.js)
//   GRAVES   the stones, trees and tombs of the yard: a box each for the rules, a shape each for the picture (src/view/souls.js)
//   SOULS    the plans: what stands under the ground, the cathedral, the small houses. The form is src/data/houses.js. The one
//            called 'souls-under' stands at 0, 0: its metres are the level's own.

import { plan, door, arch, pane, rug, lantern, chandelier } from './grand.js';
import { again, CLIFF } from './cliff.js';
import { LAKE } from './lake.js';

export const G = 16; // the yard
export const HILL = 22; // the hill the cathedral stands on
export const NAVE = 22.4; // its floor
export const U = 9; // the upper dungeon
export const L = 2.4; // the lower one
export const POOL = 1.2; // the bed of the drowned gallery: he climbs out of it onto any stone
export const WATER = 2.1; // and its water
export const PELL = 15; // the undertaker's hall
export const EDGE = 48; // the yard's wall, east and west
export const GATE = 88; // and the gates in it, to the south
const FACE = 14; // the face of the hill, with the crypts in it

// Tints over a material's own colour. The night is cold; what is warm is a flame, a bone, or old wood.
const STONE = [0.72, 0.76, 0.84];
const OLD = [0.56, 0.6, 0.68]; // older, wetter
const DARK = [0.4, 0.43, 0.5];
const PALE = [0.92, 0.94, 0.98];
const BONE = [0.92, 0.86, 0.7];
const INK = [0.12, 0.12, 0.13];
const IRON = [0.3, 0.3, 0.33];
const WOOD = [0.6, 0.46, 0.36];
const EBONY = [0.34, 0.27, 0.24];
const SHROUD = [0.86, 0.86, 0.82];
const WAX = [1.06, 1.0, 0.86];
const FLAME = [2.2, 1.5, 0.7];
const GILT = [1.2, 0.9, 0.42];
const GLASS = [[0.5, 0.75, 1.0], [1.5, 0.95, 0.36], [0.9, 0.36, 0.26], [0.42, 0.8, 0.66]];
const WALL = { mat: 'stone', tint: STONE };

// ---- The rooms, as air in the ground. `look`: how the picture finishes one (src/view/souls.js).
const caves = [];
const air = (x0, z0, x1, z1, y, high, look = 'vault') => caves.push({ rect: [x0, z0, x1, z1], y, top: y + high, look });

/** A stair through the stone: the air of it, in pieces that climb with it, and its steps. `dir`: the way it climbs; y0 its foot; `cap`: its roof is never higher (where a floor lies over it). */
function stair(t, dir, x0, z0, x1, z1, y0, y1, head = 2.6, cap = Infinity) {
  const alongZ = dir === 'n' || dir === 's';
  const long = alongZ ? z1 - z0 : x1 - x0;
  const n = Math.max(1, Math.round(long / 1.7));
  for (let i = 0; i < n; i++) {
    const [a, b] = [(long * i) / n, (long * (i + 1)) / n];
    const [lo, hi] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
    const r = dir === 'n' ? [x0, z1 - b, x1, z1 - a] : dir === 's' ? [x0, z0 + a, x1, z0 + b] : dir === 'w' ? [x1 - b, z0, x1 - a, z1] : [x0 + a, z0, x0 + b, z1];
    if (cap > lo + 2) caves.push({ rect: r, y: lo, top: Math.min(hi + head, cap), look: 'stair' });
  }
  t.flight(dir, x0, z0, x1, z1, y0, y1, { mat: 'stone', tint: OLD });
}

// ---- Small things, made of a few pieces each.
/** Candles on a flat place, burning; one light for all of them. `lit` false: burnt down long ago. */
function candles(t, x, z, y, n = 3, lit = true) {
  for (let i = 0; i < n; i++) {
    const cx = x + (i - (n - 1) / 2) * 0.15;
    const cz = z + ((i * 5) % 3) * 0.05 - 0.05;
    const high = 0.1 + ((i * 7) % 4) * 0.05;
    t.p.trim.push({ up: true, x: cx, y0: y, y1: y + high, z: cz, r: 0.032, r1: 0.032, mat: 'cream', tint: WAX, sides: 5 });
    if (lit) t.trim(cx - 0.014, y + high + 0.01, cz - 0.014, cx + 0.014, y + high + 0.075, cz + 0.014, 'glow', FLAME, 1);
  }
  if (lit) t.lamp(x, z, y + 0.4, 'lamp', true);
}
function skull(t, x, y, z, turn = 0) {
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  t.p.trim.push({ up: true, x, y0: y + 0.05, y1: y + 0.2, z, r: 0.095, r1: 0.06, mat: 'cream', tint: BONE, sides: 7 });
  t.trim(x + s * 0.05 - 0.05, y, z + c * 0.05 - 0.05, x + s * 0.05 + 0.05, y + 0.07, z + c * 0.05 + 0.05, 'cream', BONE);
  for (const e of [-1, 1]) t.trim(x + s * 0.085 + c * e * 0.036 - 0.02, y + 0.085, z + c * 0.085 - s * e * 0.036 - 0.02, x + s * 0.085 + c * e * 0.036 + 0.02, y + 0.13, z + c * 0.085 - s * e * 0.036 + 0.02, 'cream', INK);
}
/** One who lies there for good: bones under a rag, the head to `head` (n, s, w, e). */
function dead(t, x, z, y, head, rag = SHROUD) {
  const alongZ = head === 'n' || head === 's';
  const s = head === 'n' || head === 'w' ? -1 : 1;
  const put = (a0, c0, a1, c1, y0, y1, mat, tint) => (alongZ ? t.trim(x + c0, y + y0, z + s * a0, x + c1, y + y1, z + s * a1, mat, tint) : t.trim(x + s * a0, y + y0, z + c0, x + s * a1, y + y1, z + c1, mat, tint));
  put(-0.72, -0.2, 0.42, 0.2, 0, 0.11, 'cloth', rag);
  for (let i = 0; i < 4; i++) put(0.02 + i * 0.1, -0.16, 0.06 + i * 0.1, 0.16, 0.1, 0.17, 'cream', BONE);
  for (const c of [-0.1, 0.1]) put(-0.95, c - 0.028, -0.6, c + 0.028, 0.02, 0.08, 'cream', BONE);
  skull(t, alongZ ? x : x + s * 0.62, y + 0.02, alongZ ? z + s * 0.62 : z, alongZ ? (s > 0 ? Math.PI : 0) : (s > 0 ? -Math.PI / 2 : Math.PI / 2));
}
/** A box a man is buried in, lying: `lid` false leaves it open. The rules feel a plain box. */
function coffin(t, x, z, y, axis = 'z', { lid = true, tint = EBONY, high = 0.46 } = {}) {
  const put = (a0, w, a1, y0, y1, k = 1) => (axis === 'z' ? t.trim(x - w, y + y0, z + a0, x + w, y + y1, z + a1, 'darkWood', tint.map((v) => v * k)) : t.trim(x + a0, y + y0, z - w, x + a1, y + y1, z + w, 'darkWood', tint.map((v) => v * k)));
  if (axis === 'z') t.box(x - 0.36, y, z - 1.0, x + 0.36, y + high, z + 1.0, 'darkWood', 'hid');
  else t.box(x - 1.0, y, z - 0.36, x + 1.0, y + high, z + 0.36, 'darkWood', 'hid');
  put(-1.0, 0.24, -0.62, 0, high - 0.05); // the head, the shoulders, the feet
  put(-0.62, 0.36, 0.1, 0, high - 0.05, 1.06);
  put(0.1, 0.29, 0.62, 0, high - 0.05);
  put(0.62, 0.21, 1.0, 0, high - 0.05, 0.94);
  if (lid) for (const [a0, w, a1] of [[-1.03, 0.27, -0.6], [-0.65, 0.39, 0.12], [0.08, 0.32, 0.64], [0.6, 0.24, 1.03]]) put(a0, w, a1, high - 0.05, high, 1.3);
  else put(-0.58, 0.3, 0.08, high - 0.049, high - 0.03, 0.3);
}
/** A tomb of stone, as high as his chest: cover that does not break. */
function tomb(t, x, z, y, axis = 'z', tint = STONE, high = 0.95) {
  const [w, l] = [0.62, 1.2];
  const box = (g, y0, y1, k = 1) => (axis === 'z' ? t.box(x - w - g, y + y0, z - l - g, x + w + g, y + y1, z + l + g, 'stone', null, tint.map((v) => v * k)) : t.box(x - l - g, y + y0, z - w - g, x + l + g, y + y1, z + w + g, 'stone', null, tint.map((v) => v * k)));
  box(0.1, 0, 0.14, 0.86);
  box(0, 0.14, high - 0.16);
  box(0.08, high - 0.16, high, 1.12);
}
/** The dead in the wall: piers and shelves 0.6 deep along one side of a passage, from a0 to a1. `out`: the way they look. */
function shelves(t, axis, face, out, a0, a1, y, seed, tint = OLD) {
  const D = 0.6;
  const put = (u0, y0, u1, y1, d0, d1, mat, c) => (axis === 'x' ? t.trim(u0, y + y0, face + out * d0, u1, y + y1, face + out * d1, mat, c) : t.trim(face + out * d0, y + y0, u0, face + out * d1, y + y1, u1, mat, c));
  if (axis === 'x') t.box(a0, y, face, a1, y + 2.35, face + out * D, 'stone', 'hid');
  else t.box(face, y, a0, face + out * D, y + 2.35, a1, 'stone', 'hid');
  const n = Math.max(1, Math.round((a1 - a0) / 2.15));
  const w = (a1 - a0) / n;
  put(a0, 0, a1, 0.3, 0, D, 'stone', tint);
  put(a0, 2.2, a1, 2.35, 0, D + 0.04, 'stone', tint.map((v) => v * 1.1));
  for (const h of [0.9, 1.55]) put(a0, h, a1, h + 0.1, 0, D - 0.04, 'stone', tint);
  for (let i = 0; i <= n; i++) {
    const u = Math.min(a1 - 0.13, Math.max(a0 + 0.13, a0 + i * w));
    put(u - 0.13, 0, u + 0.13, 2.35, 0, D + 0.05, 'stone', tint.map((v) => v * 1.08));
  }
  for (let i = 0; i < n; i++) for (const [k, h] of [0.3, 1.0, 1.65].entries()) {
    const luck = (i * 7 + k * 5 + seed * 3) % 9;
    const m = a0 + (i + 0.5) * w;
    const at = (u, d) => (axis === 'x' ? [m + u, face + out * d] : [face + out * d, m + u]);
    if (luck < 4) {
      const [x, z] = at(0, 0.3);
      dead(t, x, z, y + h, axis === 'x' ? (luck % 2 ? 'w' : 'e') : luck % 2 ? 'n' : 's', luck === 3 ? [0.5, 0.46, 0.4] : SHROUD);
    } else if (luck < 7) {
      for (let j = 0; j < luck; j++) {
        const [x, z] = at(-0.6 + j * 0.24, 0.34 + (j % 2) * 0.08);
        skull(t, x, y + h, z, (axis === 'x' ? (out > 0 ? 0 : Math.PI) : out > 0 ? Math.PI / 2 : -Math.PI / 2) + ((j * 3 + i) % 5 - 2) * 0.16);
      }
    } else if (luck === 7) put(m - 0.7, h, m + 0.7, h + 0.34, 0.1, 0.5, 'darkWood', EBONY);
  }
}
/** A heap of skulls against a wall. */
function heap(t, x, z, y, wide, seed) {
  for (let r = 0; r < 4; r++) for (let i = 0; i < wide * 4 - r * 2; i++) {
    const u = (i - (wide * 4 - r * 2 - 1) / 2) * 0.24;
    skull(t, x + u + ((i * 5 + r + seed) % 3) * 0.03, y + r * 0.17, z + ((i * 3 + seed) % 4) * 0.06, ((i * 7 + r * 3 + seed) % 7 - 3) * 0.2);
  }
  t.box(x - wide / 2, y, z - 0.16, x + wide / 2, y + 0.75, z + 0.34, 'cream', 'hid');
}
/** A pillar of the dungeon: square, on a foot, with a head that spreads to the vault. */
function pillar(t, x, z, y0, y1, r = 0.5, tint = STONE) {
  t.box(x - r, y0, z - r, x + r, y1, z + r, 'stone', null, tint);
  t.box(x - r - 0.14, y0, z - r - 0.14, x + r + 0.14, y0 + 0.4, z + r + 0.14, 'stone', null, tint.map((v) => v * 0.9));
  for (let i = 0; i < 3; i++) t.trim(x - r - 0.12 * (i + 1), y1 - 0.75 + i * 0.25, z - r - 0.12 * (i + 1), x + r + 0.12 * (i + 1), y1 - 0.5 + i * 0.25, z + r + 0.12 * (i + 1), 'stone', tint);
}
/** A brazier: an iron basket of coals on three legs, the brightest thing down here. */
function brazier(t, x, z, y) {
  t.box(x - 0.24, y, z - 0.24, x + 0.24, y + 0.95, z + 0.24, 'iron', 'hid');
  t.pole(x, y + 0.6, y + 0.92, z, 0.2, 'iron', IRON, 0.3);
  for (const a of [0.5, 2.6, 4.7]) t.trim(x + Math.cos(a) * 0.2 - 0.02, y, z + Math.sin(a) * 0.2 - 0.02, x + Math.cos(a) * 0.2 + 0.02, y + 0.7, z + Math.sin(a) * 0.2 + 0.02, 'iron', IRON);
  t.pole(x, y + 0.88, y + 0.96, z, 0.25, 'glow', [2.0, 0.8, 0.25], 0.2);
  t.trim(x - 0.07, y + 0.95, z - 0.07, x + 0.07, y + 1.25, z + 0.07, 'glow', [2.4, 1.3, 0.4], 1);
  t.lamp(x, z, y + 1.5, 'lamp');
}
/** Bars from floor to roof along x or z, with a way through left open where `gap` says. */
function bars(t, axis, c, a0, a1, y, high, gap = null) {
  const put = (u0, u1) => u1 - u0 > 0.05 && (axis === 'x' ? t.box(u0, y, c - 0.04, u1, y + high, c + 0.04, 'iron', 'bars') : t.box(c - 0.04, y, u0, c + 0.04, y + high, u1, 'iron', 'bars'));
  if (!gap) return void put(a0, a1);
  put(a0, gap[0]);
  put(gap[1], a1);
  if (axis === 'x') t.box(gap[0], y + 2.2, c - 0.05, gap[1], y + high, c + 0.05, 'iron', 'bars');
  else t.box(c - 0.05, y + 2.2, gap[0], c + 0.05, y + high, gap[1], 'iron', 'bars');
}

// ---- Everything under the ground.
/** The crypts, west to east: where the middle of each door is. */
export const CRYPTS = { soldiers: -38, bride: -25, founders: -12, miser: 12, empty: 25, drowned: 38 };
/** The founders' middle coffin: the stair lies under its lid. [west, north, east, south] */
export const LID = [-12.8, 3.6, -11.2, 8.0];
/** The well: a square shaft from the upper floor to the lower. */
const WELL = [27, -57, 37, -47];
/** The great hall. */
export const HALL = [-18, -42, 18, -16];
/** Where the moon falls into it, through an old well: [x, z, how wide]. */
export const MOONWELL = [0, -34.4, 1.15];
/** The drowned gallery. */
export const DROWNED = [-44, -36, -26, -10];
/** The long stair: its foot and its head, north. */
const LONG = { z0: 18, z1: -16 };
const HEAD = -10; // where the nave's floor opens over it
/** The stair behind the altar: where the choir's floor opens, [west, north, east, south]. */
const CROWN = [-1.3, -77, 1.3, -70.5];

/** The undertaker's eight coffins: their middle, and the way they look. He comes out a step before each. */
export const COFFINS = [
  { x: -12.6, z: -101.6, face: 90 }, { x: -12.6, z: -97.0, face: 90 }, { x: -12.6, z: -88.6, face: 90 },
  { x: 12.6, z: -101.6, face: 270 }, { x: 12.6, z: -97.0, face: 270 }, { x: 12.6, z: -88.6, face: 270 },
  { x: -4.6, z: -105.6, face: 180 }, { x: 4.6, z: -105.6, face: 180 },
];

const under = plan('The crypts and the dungeon', [1, 1, 1], { coat: null }, (t) => {
  const p = t.p;
  const crypt = (x, w, d, high) => {
    air(x - w / 2, FACE - 0.8 - d, x + w / 2, FACE - 0.8, G, high, 'crypt');
    air(x - 0.95, FACE - 0.8, x + 0.95, FACE, G, 2.5, 'door');
    // Its front: two pillars, a gable of three steps, a plate with a name.
    for (const s of [-1, 1]) {
      t.box(x + s * 1.2, G, FACE, x + s * 1.75, G + 2.7, FACE + 0.5, 'stone', null, PALE);
      t.trim(x + s * 1.1, G, FACE, x + s * 1.85, G + 0.3, FACE + 0.6, 'stone', STONE);
      t.trim(x + s * 1.1, G + 2.45, FACE, x + s * 1.85, G + 2.7, FACE + 0.6, 'stone', STONE);
    }
    t.box(x - 2.1, G + 2.7, FACE, x + 2.1, G + 3.15, FACE + 0.7, 'stone', null, PALE);
    t.trim(x - 1.6, G + 3.15, FACE, x + 1.6, G + 3.6, FACE + 0.55, 'stone', STONE);
    t.trim(x - 1.05, G + 3.6, FACE, x + 1.05, G + 4.0, FACE + 0.5, 'stone', STONE);
    t.trim(x - 0.09, G + 4.0, FACE + 0.1, x + 0.09, G + 5.0, FACE + 0.28, 'stone', PALE);
    t.trim(x - 0.34, G + 4.5, FACE + 0.1, x + 0.34, G + 4.66, FACE + 0.28, 'stone', PALE);
  };

  // ---- The soldiers': eight lie along the walls, and not all of them are dead.
  {
    const x = CRYPTS.soldiers;
    crypt(x, 6.4, 8, 3.1);
    for (const s of [-1, 1]) for (const z of [6.7, 10.2]) {
      t.box(x + s * 2.0, G, z - 1.1, x + s * 3.2, G + 0.3, z + 1.1, 'stone', null, OLD);
      if ((s < 0) === (z > 8)) continue; // over the two who get up there is room to do it
      t.box(x + s * 2.35, G + 1.75, z - 1.1, x + s * 3.2, G + 1.88, z + 1.1, 'stone', null, STONE);
      dead(t, x + s * 2.8, z, G + 1.88, 'n', [0.36, 0.42, 0.52]);
    }
    dead(t, x - 2.55, 6.7, G + 0.3, 'n', [0.36, 0.42, 0.52]);
    dead(t, x + 2.55, 10.2, G + 0.3, 'n', [0.36, 0.42, 0.52]);
    t.trim(x - 1.0, G + 0.9, 5.22, x + 1.0, G + 2.3, 5.3, 'cloth', [0.3, 0.36, 0.46]); // a flag, and a drum under it
    for (let i = 0; i < 5; i++) t.trim(x - 1.0, G + 0.98 + i * 0.27, 5.3, x + 1.0, G + 1.1 + i * 0.27, 5.31, 'cloth', [0.66, 0.6, 0.5]);
    t.box(x - 0.34, G, 5.4, x + 0.34, G + 0.5, 6.1, 'darkWood', null, WOOD);
    candles(t, x, 5.75, G + 0.5, 2);
  }
  // ---- The bride's: all the candles in the yard, and something knocks.
  {
    const x = CRYPTS.bride;
    crypt(x, 6.2, 7, 3.3);
    tomb(t, x, 8.6, G, 'z', PALE);
    t.trim(x - 0.5, G + 0.95, 7.6, x + 0.5, G + 0.97, 9.7, 'cloth', SHROUD);
    for (const s of [-1, 1]) for (const [z, n] of [[6.6, 4], [9.0, 3], [11.4, 4]]) {
      t.box(x + s * 2.5, G, z - 0.3, x + s * 3.1, G + 0.8, z + 0.3, 'stone', null, STONE);
      candles(t, x + s * 2.8, z, G + 0.8, n, z !== 9.0);
    }
    // She stands at the end under her veil.
    t.box(x - 0.5, G, 6.25, x + 0.5, G + 0.35, 7.05, 'stone', null, STONE);
    t.box(x - 0.3, G + 0.35, 6.35, x + 0.3, G + 2.1, 6.95, 'stone', 'hid');
    t.pole(x, G + 0.35, G + 1.5, 6.65, 0.36, 'cloth', SHROUD, 0.22);
    t.pole(x, G + 1.5, G + 1.75, 6.65, 0.22, 'cloth', SHROUD, 0.15);
    t.pole(x, G + 1.72, G + 2.06, 6.68, 0.16, 'cloth', [0.96, 0.96, 0.92], 0.08);
  }
  // ---- The founders': three great tombs, and under the middle one the stair.
  {
    const x = CRYPTS.founders;
    crypt(x, 9.4, 10, 3.7);
    tomb(t, x - 3.0, 6.4, G, 'z', STONE);
    tomb(t, x + 3.0, 6.4, G, 'z', STONE);
    for (const [a, b, c, d] of [[LID[0] - 0.28, LID[1] - 0.28, LID[0], LID[3]], [LID[2], LID[1] - 0.28, LID[2] + 0.28, LID[3]], [LID[0] - 0.28, LID[1] - 0.28, LID[2] + 0.28, LID[1]]]) t.box(a, G, b, c, G + 0.8, d, 'stone', null, PALE);
    for (const s of [-1, 1]) for (const z of [4.4, 11.4]) pillar(t, x + s * 3.9, z, G, G + 3.7, 0.3, STONE);
    for (const s of [-1, 1]) lantern(t, x + s * 1.95, FACE + 0.75, G + 2.2);
    candles(t, x - 3.0, 6.0, G + 0.95, 3);
    candles(t, x + 3.0, 7.0, G + 0.95, 2);
    t.trim(x - 1.5, G + 1.6, 3.2, x + 1.5, G + 2.7, 3.3, 'stone', PALE); // the plate with the names
    for (let i = 0; i < 4; i++) t.trim(x - 1.2 + (i % 2) * 0.2, G + 1.78 + i * 0.22, 3.3, x + 1.1 - (i % 3) * 0.2, G + 1.84 + i * 0.22, 3.31, 'stone', DARK);
    // Down: from the lid to the first hall.
    air(LID[0], LID[1], LID[2], LID[3], G - 2.6, 2.7, 'none'); // the way in under the tomb
    stair(t, 's', LID[0], -3.2, LID[2], LID[3], U, G, 2.6, G - 0.3);
  }
  // ---- The miser's: he is buried with it, and the gate does not like guests.
  {
    const x = CRYPTS.miser;
    crypt(x, 6, 7, 3);
    tomb(t, x, 8.4, G, 'x', [0.8, 0.78, 0.7]);
    for (const [dx, z, r, h] of [[-2.1, 7.2, 0.7, 0.36], [2.0, 7.6, 0.8, 0.44], [1.6, 6.9, 0.5, 0.26], [-1.9, 10.6, 0.5, 0.24]]) t.pole(x + dx, G, G + h, z, r, 'iron', GILT, 0.06);
    for (let i = 0; i < 26; i++) t.trim(x - 2.6 + ((i * 37) % 52) / 10, G, 6.6 + ((i * 23) % 50) / 10, x - 2.52 + ((i * 37) % 52) / 10, G + 0.02, 6.68 + ((i * 23) % 50) / 10, 'iron', GILT);
    candles(t, x + 0.6, 8.4, G + 0.95, 1);
  }
  // ---- The empty one: the plate is new.
  {
    const x = CRYPTS.empty;
    crypt(x, 5.4, 6.4, 3);
    coffin(t, x, 9.2, G, 'z', { lid: false, tint: [0.7, 0.5, 0.36] });
    t.box(x + 1.0, G, 8.0, x + 1.5, G + 0.12, 10.1, 'darkWood', null, [0.7, 0.5, 0.36]); // its lid beside it
    t.trim(x - 0.8, G + 1.3, 6.8, x + 0.8, G + 2.1, 6.86, 'iron', GILT);
    candles(t, x - 2.0, 7.4, G, 2);
    t.box(x - 1.9, G, 11.0, x - 1.75, G + 1.5, 11.15, 'darkWood', null, WOOD); // the spade
  }
  // ---- The drowned one: the floor has gone in, and a ladder goes down into the dark.
  {
    const x = CRYPTS.drowned;
    crypt(x, 7, 8.6, 3.1);
    air(x - 1.1, 5.2, x + 1.1, 7.4, U, G - U, 'shaft');
    air(x - 1.1, -2.8, x + 1.1, 5.2, U, 2.7);
    p.ladders.push({ id: 'down', x, z: 7.36, y0: U, y1: G, face: 's' });
    tomb(t, x - 2.4, 9.0, G, 'z', DARK);
    tomb(t, x + 2.4, 9.0, G, 'z', DARK);
    for (const s of [-1, 1]) t.rail(x + s * 1.16, 5.2, x + s * 1.24, 7.4, G, 0.9);
  }

  // ======== The upper dungeon.
  // The first hall, at the foot of the stair.
  air(-17, -12.4, -7, -3.2, U, 3.7, 'hall');
  brazier(t, -8.2, -11.4, U);
  coffin(t, -15.6, -5.6, U, 'z');
  coffin(t, -15.6, -5.6, U + 0.46, 'z', { tint: WOOD });
  coffin(t, -14.2, -11.2, U, 'x', { lid: false });
  heap(t, -9.4, -4.0, U, 2.2, 1);
  // West: the gallery of the monks, the dead three deep in both walls.
  air(-42, -10.8, -17, -6.2, U, 3.1);
  shelves(t, 'x', -10.8, 1, -34.4, -17.6, U, 1);
  shelves(t, 'x', -6.2, -1, -41.4, -17.6, U, 2);
  candles(t, -29.6, -6.55, U + 1.0, 2);
  // The bone cellar at its end: low slabs, and heaps to the roof.
  air(-44, -25, -34, -10.8, U, 3.6, 'hall');
  for (const [x, z] of [[-41.8, -14.6], [-41.8, -18.6], [-36.4, -16.6], [-36.4, -21.4]]) t.box(x - 0.55, U, z - 1.15, x + 0.55, U + 0.3, z + 1.15, 'stone', null, OLD);
  dead(t, -41.8, -18.6, U + 0.3, 'n');
  dead(t, -36.4, -16.6, U + 0.3, 'n');
  heap(t, -42.2, -24.5, U, 2.6, 4);
  pillar(t, -39.1, -18.4, U, U + 3.6, 0.42, OLD);
  candles(t, -38.4, -11.5, U, 3);
  // North: a long gallery, black from end to end.
  air(-41.2, -45, -36.6, -25, U, 3.0);
  shelves(t, 'z', -41.2, 1, -44.4, -25.6, U, 5);
  shelves(t, 'z', -36.6, -1, -44.4, -25.6, U, 6);
  // The chapel of bones, and the lever.
  air(-45, -62, -26, -45, U, 6.4, 'hall');
  for (const x of [-40, -31]) for (const z of [-49.4, -57.0]) {
    pillar(t, x, z, U, U + 6.4, 0.55, STONE);
    for (let r = 0; r < 5; r++) for (const [dx, dz, a] of [[0, 0.62, 0], [0, -0.62, Math.PI], [0.62, 0, Math.PI / 2], [-0.62, 0, -Math.PI / 2]]) skull(t, x + dx, U + 1.0 + r * 0.8, z + dz, a);
  }
  t.box(-37.4, U, -61.4, -33.6, U + 0.4, -58.6, 'stone', null, STONE);
  t.box(-36.9, U + 0.4, -60.8, -34.1, U + 1.4, -59.8, 'stone', null, PALE);
  for (let i = 0; i < 9; i++) skull(t, -36.5 + i * 0.25, U + 1.4, -60.3, (i - 4) * 0.08);
  candles(t, -36.6, -59.9, U + 1.4, 3);
  candles(t, -34.4, -59.9, U + 1.4, 3);
  for (let i = 0; i < 7; i++) for (let k = 0; k < 6; k++) if (Math.hypot(k - 2.5, i - 3) < 3.4) skull(t, -36.13 + k * 0.25, U + 2.2 + i * 0.26, -61.8, 0);
  chandelier(t, -35.5, -53.2, U + 3.7, 0.9, U + 6.4);
  for (let i = 0; i < 10; i++) skull(t, -35.5 + Math.cos(i * 0.628) * 0.92, U + 3.42, -53.2 + Math.sin(i * 0.628) * 0.92, i * 0.628);
  for (const [x, z] of [[-42.6, -53], [-28.6, -56.4]]) tomb(t, x, z, U, 'z', STONE);
  coffin(t, -42.8, -47.6, U, 'x');
  // East: bars across the passage, and behind them the undertaker's store.
  air(-26, -54.0, -8, -50.4, U, 2.9);
  shelves(t, 'x', -54.0, 1, -21.4, -8.6, U, 8);
  air(-8, -59, 8, -46, U, 3.8, 'hall');
  for (const [x, z, a, n] of [[-6.6, -57.6, 'z', 3], [-5.0, -57.6, 'z', 2], [6.4, -48.6, 'z', 3], [2.6, -57.9, 'x', 2]]) for (let i = 0; i < n; i++) coffin(t, x, z, U + i * 0.46, a, { tint: i % 2 ? WOOD : EBONY });
  coffin(t, 2.0, -52.6, U, 'x', { lid: false, tint: WOOD });
  t.thing('worktable', -2.4, -53.0, U);
  t.thing('lamp', -2.9, -53.1, U + 0.88);
  t.thing('stool', -2.2, -51.9, U);
  t.thing('barrel', 7.3, -57.8, U);
  t.thing('crate', 6.2, -57.9, U);
  for (let i = 0; i < 5; i++) t.box(-7.8, U, -49.6 + i * 0.5, -7.55 + (i % 2) * 0.1, U + 2.2, -49.2 + i * 0.5, 'planks', null, WOOD);
  lantern(t, 0, -52.4, U + 2.7, 1.0);
  // A way out over the great hall: he sees it long before he gets there.
  air(-1.6, -46, 1.6, -42, U, 2.8);
  t.slab(HALL[0], HALL[1], HALL[2], HALL[1] + 3, U, [], 'stone', 0.4, STONE);
  t.rail(HALL[0], HALL[1] + 2.9, HALL[2], HALL[1] + 3, U);
  for (const x of [-12, -4, 4, 12]) pillar(t, x, HALL[1] + 2.5, L, U - 0.4, 0.4, STONE);
  // On east to the well.
  air(8, -54.0, 22, -50.4, U, 2.9);
  shelves(t, 'x', -50.4, -1, 8.6, 21.4, U, 9);
  air(22, -61, 41, -43, U, 4.6, 'hall');
  air(WELL[0], WELL[1], WELL[2], WELL[3], L, U - L + 0.02, 'shaft');
  t.rail(WELL[0], WELL[3], WELL[2], WELL[3] + 0.1, U);
  t.rail(WELL[2], WELL[1], WELL[2] + 0.1, WELL[3] + 0.1, U);
  t.rail(WELL[0], WELL[1] - 0.1, WELL[2], WELL[1], U);
  t.rail(WELL[0] - 0.1, WELL[1] - 0.1, WELL[0], WELL[3] - 2.0, U);
  // Its stair, along the west wall and round the corner.
  t.box(WELL[0], U - 0.3, WELL[3] - 2.0, WELL[0] + 2, U, WELL[3], 'stone', null, STONE);
  t.flight('s', WELL[0], WELL[1] + 2, WELL[0] + 2, WELL[3] - 2.0, U - 3.8, U, { mat: 'stone', tint: OLD, base: L });
  t.box(WELL[0], L, WELL[1], WELL[0] + 2, U - 3.8, WELL[1] + 2, 'stone', null, STONE);
  t.flight('w', WELL[0] + 2, WELL[1], WELL[0] + 7, WELL[1] + 2, L, U - 3.8, { mat: 'stone', tint: OLD, base: L });
  for (let i = 0; i < 4; i++) t.rail(WELL[0] + 2, WELL[1] + 2 + i * 1.5, WELL[0] + 2.08, WELL[1] + 3.5 + i * 1.5, U - 3.8 + i * 0.95, 2.0);
  t.rail(WELL[0] + 2, WELL[3] - 2.0, WELL[0] + 2.08, WELL[3], U);
  brazier(t, 39.6, -44.4, U);
  brazier(t, 23.4, -59.6, U);
  t.box(33.2, L, -52.6, 35.2, L + 0.8, -50.6, 'stone', null, OLD); // the well itself, down there
  t.trim(33.45, L + 0.8, -52.35, 34.95, L + 0.81, -50.85, 'cream', INK);
  candles(t, 33.4, -52.4, L + 0.8, 2);
  // South-east: the way from the drowned crypt, along a gallery whose roof has half come down.
  air(28, -17, 42, -2.8, U, 3.4, 'hall');
  for (const [x, z] of [[31.2, -7.0], [38.6, -12.4]]) tomb(t, x, z, U, 'x', OLD);
  coffin(t, 40.6, -4.6, U, 'z');
  dead(t, 30.0, -14.6, U, 'w');
  candles(t, 33.8, -16.4, U, 2);
  air(-7, -10.4, 28, -6.6, U, 2.8);
  shelves(t, 'x', -10.4, 1, 12.4, 27.4, U, 11);
  shelves(t, 'x', -6.6, -1, -6.4, 8.6, U, 12);
  for (const [x, z, w, d, h] of [[10.4, -7.3, 2.2, 1.3, 1.3], [11.6, -9.9, 1.8, 0.9, 0.9], [2.4, -9.8, 1.5, 1.0, 0.7]]) t.box(x - w / 2, U, z - d / 2, x + w / 2, U + h, z + d / 2, 'rock', null, OLD);

  // ======== The lower dungeon: the old prison.
  // South from the well.
  air(30, -47, 34, -38.6, L, 3.0);
  // The cells: five a side.
  air(28, -38.6, 36, -14, L, 4.0, 'hall');
  const CELLS = [-37.8, -33.0, -28.2, -23.4, -18.6];
  CELLS.forEach((z, i) => {
    for (const s of [-1, 1]) {
      const [x0, x1] = s < 0 ? [22.4, 28] : [36, 41.6];
      air(x0, z, x1, z + 4, L, 3.0, 'cell');
      const front = s < 0 ? 28.04 : 35.96;
      const open = (s < 0 ? [0, 2, 3] : [1, 3]).includes(i);
      bars(t, 'z', front, z, z + 4, L, 3.0, open ? [z + 1.4, z + 2.6] : null);
      if (open) {
        // Its door stands open: the same bars, on two straps.
        const w = s < 0 ? 1 : -1;
        for (let u = 0.04; u < 1.12; u += 0.13) t.trim(front + w * u, L + 0.02, z + 2.61, front + w * (u + 0.03), L + 2.15, z + 2.64, 'iron', IRON);
        for (const v of [0.12, 1.05, 2.02]) t.trim(front + w * 0.02, L + v, z + 2.6, front + w * 1.12, L + v + 0.06, z + 2.65, 'iron', IRON);
      }
      const back = s < 0 ? x0 + 0.7 : x1 - 0.7;
      t.box(back - 0.6, L, z + 0.6, back + 0.6, L + 0.3, z + 2.9, 'stone', null, OLD); // what he slept on
      const lies = (s < 0 && i === 2) || (s > 0 && i === 1);
      if (!lies) dead(t, back, z + 1.75, L + 0.3, 'n', [0.44, 0.42, 0.38]);
      for (const y of [1.5, 1.9]) t.trim(back + s * 0.62, L + y, z + 3.2, back + s * 0.68, L + y + 0.08, z + 3.5, 'iron', IRON); // a ring and its chain
    }
  });
  air(38.4, -19.4, 39.8, -18.6, L, 1.95, 'hole'); // somebody has dug through from one cell to the last one, and got no farther
  for (const [x, z, k] of [[38.0, -19.9, 0.36], [40.0, -20.0, 0.28], [39.9, -18.2, 0.32]]) t.box(x - k / 2, L, z - k / 2, x + k / 2, L + k * 0.7, z + k / 2, 'rock', null, OLD);
  brazier(t, 32, -15.0, L);
  candles(t, 29.0, -29.0, L, 1);
  // The turnkey's room.
  air(30, -14, 34, -11.6, L, 2.8);
  air(25, -11.6, 39, -3.6, L, 3.4, 'hall');
  t.thing('flatdesk', 35.6, -6.2, L);
  t.thing('chair', 35.6, -5.2, L);
  t.thing('lamp', 36.1, -6.2, L + 0.8);
  t.thing('bottle', 35.1, -6.3, L + 0.8);
  t.thing('gunrack', 27.4, -11.2, L);
  t.thing('barrel', 26.0, -4.4, L);
  t.thing('trunk', 38.2, -4.4, L);
  lantern(t, 32.4, -7.6, L + 2.5, 0.8);
  for (let i = 0; i < 7; i++) t.pole(28.2 + i * 0.22, L + 1.3 + (i % 2) * 0.05, L + 1.62, -3.68, 0.014, 'iron', IRON); // keys on their hooks
  // West, and up through an arch into the great hall.
  air(12, -10.4, 25, -7.0, L, 2.8);
  shelves(t, 'x', -7.0, -1, 13.0, 24.4, L, 14);
  air(12, -16, 16, -10.4, L, 3.0);
  air(HALL[0], HALL[1], HALL[2], HALL[3], L, 10.8, 'great');
  for (const x of [-9.6, 9.6]) for (const z of [-33.6, -27.6, -21.6]) pillar(t, x, z, L, L + 10.8, 0.9, STONE);
  // What the gang has dug up, sorted on long tables; coffins they have emptied; a fire.
  t.thing('worktable', -3.2, -31.6, L);
  t.thing('worktable', -5.6, -31.6, L);
  t.thing('table', 4.6, -20.4, L);
  t.thing('chair', 4.6, -19.4, L);
  t.thing('chair', 3.4, -20.4, L, { rot: 90 });
  t.thing('bottle', 4.4, -20.4, L + 0.77);
  t.thing('crate', 13.6, -31.0, L);
  t.thing('crate', 14.6, -30.8, L);
  t.thing('barrel', 14.2, -23.0, L);
  t.thing('trunk', -14.0, -36.6, L);
  for (let i = 0; i < 12; i++) t.trim(-6.5 + ((i * 37) % 44) / 10, L + 0.88, -31.9 + ((i * 13) % 7) / 10, -6.42 + ((i * 37) % 44) / 10, L + 0.95 + (i % 3) * 0.05, -31.82 + ((i * 13) % 7) / 10, 'iron', GILT);
  for (const [x, z, a, n] of [[-15.6, -22.0, 'z', 3], [-14.0, -22.0, 'z', 2], [0.8, -36.8, 'x', 2], [15.4, -36.6, 'z', 2]]) for (let i = 0; i < n; i++) coffin(t, x, z, L + i * 0.46, a, { tint: i % 2 ? WOOD : EBONY, lid: i === n - 1 ? a !== 'x' : true });
  // Cages hang on chains from the dark.
  for (const [x, z, y] of [[-4.4, -25.4, 5.4], [5.2, -29.6, 6.2], [0.4, -20.0, 7.0]]) {
    t.pole(x, L + y + 2.0, L + 10.8, z, 0.03, 'iron', IRON);
    t.pole(x, L + y, L + y + 0.08, z, 0.55, 'iron', IRON);
    t.pole(x, L + y + 1.9, L + y + 2.05, z, 0.55, 'iron', IRON, 0.12);
    for (let i = 0; i < 9; i++) t.trim(x + Math.cos(i * 0.698) * 0.52 - 0.015, L + y, z + Math.sin(i * 0.698) * 0.52 - 0.015, x + Math.cos(i * 0.698) * 0.52 + 0.015, L + y + 1.95, z + Math.sin(i * 0.698) * 0.52 + 0.015, 'iron', IRON);
    skull(t, x + 0.1, L + y + 0.5, z, 1);
    t.trim(x - 0.18, L + y + 0.08, z - 0.16, x + 0.16, L + y + 0.5, z + 0.14, 'cloth', [0.44, 0.42, 0.38]);
  }
  brazier(t, -1.0, -24.0, L);
  brazier(t, -12.8, -29.4, L);
  for (const x of [-9.4, 9.4]) brazier(t, x, -39.4, L); // the far end: how long the hall is
  // Down to the water.
  air(-26, -32, -18, -28.6, L, 3.0);
  air(DROWNED[0], DROWNED[1], DROWNED[2], DROWNED[3], POOL, 5.0, 'drowned');
  const stone = (x0, z0, x1, z1) => t.box(x0, POOL, z0, x1, L, z1, 'stone', null, OLD);
  stone(-28.4, -33, -26, -27.6); // the ledge he comes in on
  stone(-41.6, -31.4, -28.4, -29.6); // the stones out into the dark
  stone(-41.6, -29.6, -39.8, -15.4);
  stone(-39.8, -17.2, -32.4, -15.4);
  stone(-36.2, -15.4, -32.4, -10);
  stone(-44, -36, -39.4, -31.4); // the chapel at their end
  for (const [x, z] of [[-34.6, -24], [-34.6, -20.4], [-29.8, -21.6], [-42.6, -24]]) pillar(t, x, z, POOL, POOL + 5.0, 0.5, OLD);
  t.box(-43.6, L, -35.6, -42.6, L + 1.0, -33.2, 'stone', null, PALE);
  candles(t, -43.1, -34.4, L + 1.0, 4);
  for (const [x, z, a] of [[-30.6, -25.2, 'x'], [-37.6, -26.8, 'z']]) coffin(t, x, z, WATER - 0.22, a, { tint: EBONY }); // two that have floated up
  // The last gate, and the foot of the long stair.
  air(-36.2, -10, -32.4, 2, L, 3.0);
  shelves(t, 'z', -36.2, 1, -9.4, 1.4, L, 15);
  air(-41, 2, -24, 19, L, 4.2, 'hall');
  for (const x of [-36, -29]) for (const z of [7.2, 13.6]) pillar(t, x, z, L, L + 4.2, 0.5, STONE);
  tomb(t, -38.8, 11.0, L, 'z', STONE);
  tomb(t, -26.4, 5.0, L, 'x', STONE);
  brazier(t, -25.4, 17.4, L);
  air(-24, 12, -7, 15.5, L, 2.9);
  air(-7, 8, 7, 24, L, 4.6, 'hall');
  for (const x of [-4.6, 4.6]) for (const z of [11.6, 20.4]) pillar(t, x, z, L, L + 4.6, 0.45, STONE);
  candles(t, -2.6, 18.4, L, 3);
  candles(t, 2.6, 18.4, L, 3);
  // A hundred steps.
  stair(t, 'n', -2, LONG.z1, 2, LONG.z0, L, NAVE, 2.8, HILL - 0.3);
  air(-2, LONG.z1, 2, HEAD, HILL - 3, 3.1, 'none'); // it comes up through the floor of the nave
  for (const [z, s] of [[9, -1], [2, 1], [-5, -1]]) {
    const y = L + ((LONG.z0 - z) / (LONG.z0 - LONG.z1)) * (NAVE - L);
    t.lamp(s * 1.6, z, y + 1.9, 'lamp', true);
    t.trim(s * 1.75, y + 1.55, z - 0.12, s * 2.0, y + 1.62, z + 0.12, 'stone', PALE);
    t.pole(s * 1.86, y + 1.62, y + 1.8, z, 0.035, 'cream', WAX);
    t.trim(s * 1.86 - 0.014, y + 1.81, z - 0.014, s * 1.86 + 0.014, y + 1.88, z + 0.014, 'glow', FLAME, 1);
  }

  // ======== Under the altar: the undertaker's hall.
  stair(t, 's', CROWN[0], -84, CROWN[2], CROWN[3], PELL, NAVE + 1, 2.6, HILL - 0.3);
  air(...CROWN, HILL - 3, 3.1, 'none');
  air(-13, -106, 13, -84, PELL, 5.4, 'hall');
  for (const x of [-6.4, 6.4]) for (const z of [-100.6, -90.4]) pillar(t, x, z, PELL, PELL + 5.4, 0.62, STONE);
  // Eight coffins on end. Their lids are the picture's: they open when he comes (src/view/souls.js).
  for (const q of COFFINS) {
    const alongX = q.face === 180;
    if (alongX) t.box(q.x - 0.5, PELL, q.z - 0.32, q.x + 0.5, PELL + 2.25, q.z + 0.32, 'darkWood', 'hid');
    else t.box(q.x - 0.32, PELL, q.z - 0.5, q.x + 0.32, PELL + 2.25, q.z + 0.5, 'darkWood', 'hid');
  }
  // The table he works at, coffins half made, wreaths, and candles, candles.
  t.box(-1.4, PELL, -96.2, 1.4, PELL + 0.95, -94.8, 'stone', null, PALE);
  t.trim(-1.2, PELL + 0.95, -96.0, 1.2, PELL + 0.98, -95.0, 'cloth', SHROUD);
  candles(t, -1.1, -95.5, PELL + 0.98, 3);
  candles(t, 1.1, -95.5, PELL + 0.98, 3);
  for (const [x, z, a, n] of [[-3.8, -87.0, 'x', 2], [4.4, -87.2, 'x', 2], [-9.4, -95.6, 'z', 2], [9.4, -95.4, 'z', 2], [0, -102.4, 'x', 2]]) for (let i = 0; i < n; i++) coffin(t, x, z, PELL + i * 0.46, a, { tint: i % 2 ? WOOD : EBONY });
  chandelier(t, 0, -95.5, PELL + 3.2, 1.1, PELL + 5.4);
  for (const x of [-11.4, 11.4]) for (const z of [-104.4, -92.2]) candles(t, x, z, PELL, 4);
  brazier(t, -11.6, -85.4, PELL);
  brazier(t, 11.6, -85.4, PELL);
  rug(t, -1.1, -94.2, 1.1, -84.6, PELL, [0.3, 0.26, 0.32], [0.6, 0.55, 0.5]);
});

// ---- The cathedral. Its walls and floors are felt; the pointed arches, the vaults and the roofs are the picture's, from CHURCH.
const F = NAVE;
export const CHURCH = {
  floor: F, x: 12, front: -6, cross: -44, choir: -56, end: -80, // the inside: half its width, and where nave, crossing and choir begin
  arms: 20, // half the crossing's width
  quire: 8, // half the choir's
  row: 7, // the pillars stand this far from the middle
  pillars: [-17, -23, -29, -35, -41],
  aisle: F + 9, top: F + 18, ridge: F + 27,
  tower: { x0: 12.9, x1: 18.6, z0: -12.4, z1: -6.8, top: F + 34, spire: F + 55 },
  loft: F + 6.6, loftEnd: -13.6,
  rose: { y: F + 14.2, r: 3.3 },
};
const cathedral = plan('The cathedral', [40, 56, 76], { coat: null }, (t) => {
  const p = t.p;
  const C = CHURCH;
  p.rect = [-21, -81, 21, -5];
  const o = { w: 0.9, mat: 'stone', tint: STONE };
  const T = C.tower;
  // The floor, open where the long stair comes up and where the undertaker's goes down.
  t.slab(-12.9, C.cross, 12.9, C.front, F, [[-2, LONG.z1, 2, HEAD]], 'stone', 0.4, [0.62, 0.62, 0.66]);
  t.slab(-C.arms, C.choir, C.arms, C.cross, F, [], 'stone', 0.4, [0.62, 0.62, 0.66]);
  t.box(-C.quire, HILL, C.choir - 4, C.quire, F, C.choir, 'stone', null, [0.62, 0.62, 0.66]);
  t.flight('n', -C.quire, C.choir - 4, C.quire, C.choir - 2, F, F + 1, { mat: 'stone', base: F, tint: STONE });
  t.slab(-C.quire, C.end, C.quire, C.choir - 4, F + 1, [CROWN], 'stone', 1.4, [0.62, 0.62, 0.66]);
  for (const s of [-1, 1]) t.rail(s * 2.0, LONG.z1, s * 2.08, HEAD + 0.1, F);
  t.rail(-2.08, HEAD, 2.08, HEAD + 0.08, F);
  // The walls. The nave's go up as far as the aisles; over them the clerestory stands on the pillars.
  t.wall('x', C.front - 0.45, -12.9, 12.9, F, C.top, [arch(F, 0, 3.4, 4.6)], { ...o, frame: PALE, frameMat: 'stone' });
  for (const s of [-1, 1]) {
    t.wall('z', s * 12.45, C.cross, C.front - 0.9, F, C.aisle, s < 0 ? [arch(F, -11.6, 1.2, 2.4), arch(C.loft, -7.6, 1.2, 2.3)] : [], { ...o, frame: PALE, frameMat: 'stone' });
    t.box(s * (C.row - 0.45), C.aisle, C.cross, s * (C.row + 0.45), C.top, C.front - 0.9, 'stone', null, STONE);
    t.box(s * C.row, C.aisle, C.cross, s * 12.9, C.aisle + 0.4, C.front - 0.9, 'stone', null, STONE); // the aisle's roof
    // The crossing's arms, and the choir.
    t.wall('z', s * (C.arms + 0.45), C.choir - 0.9, C.cross + 0.9, F, C.top, [], o);
    t.box(s * (C.row + 0.45), C.aisle, C.cross, s * 12.9, C.top, C.cross + 0.9, 'stone', null, STONE); // over the aisle's end
    t.wall('x', C.cross + 0.45, Math.min(s * 12, s * C.arms), Math.max(s * 12, s * C.arms), F, C.top, [], o);
    t.wall('x', C.choir - 0.45, Math.min(s * C.quire, s * C.arms), Math.max(s * C.quire, s * C.arms), F, C.top, [], o);
    t.wall('z', s * (C.quire + 0.45), C.end, C.choir - 0.9, HILL, C.top, [], o);
    for (const z of C.pillars) pillar(t, s * C.row, z, F, C.aisle, 0.72, STONE);
    for (const z of [C.cross, C.choir]) pillar(t, s * (C.row + 0.6), z + (z === C.cross ? 0.3 : -0.3), F, C.top, 1.1, STONE);
  }
  t.wall('x', C.end - 0.45, -C.quire - 0.9, C.quire + 0.9, HILL, C.top, [], o);
  for (const [x0, z0, x1, z1] of [[-C.row, C.cross, C.row, C.front], [-C.arms, C.choir, C.arms, C.cross], [-C.quire, C.end, C.quire, C.choir]]) t.box(x0, C.top, z0, x1, C.top + 0.5, z1, 'stone', 'hid'); // the roofs, felt

  // The west tower: a stair round its walls to the organ loft, and over it nothing but dark up to the bell.
  const [X0, X1] = [-T.x1, -T.x0];
  t.wall('x', T.z1 + 0.45, X0 - 0.9, X1, HILL, T.top, [], o);
  t.wall('x', T.z0 - 0.45, X0 - 0.9, X1, HILL, T.top, [], o);
  t.wall('z', X0 - 0.45, T.z0, T.z1, HILL, T.top, [], o);
  t.box(X1, C.aisle, T.z0, X1 + 0.9, T.top, T.z1, 'stone', null, STONE);
  t.slab(X0, T.z0, X1, T.z1, F, [], 'stone', 0.4, OLD);
  t.box(X0, F + 26, T.z0, X1, F + 26.4, T.z1, 'planks', null, WOOD);
  const S = 1.2;
  const st = { mat: 'stone', tint: OLD };
  t.flight('w', X0 + S, T.z0, X1 - S, T.z0 + S, F, F + 2.2, { ...st, base: F });
  t.box(X0, F, T.z0, X0 + S, F + 2.2, T.z0 + S, 'stone', null, OLD);
  t.flight('s', X0, T.z0 + S, X0 + S, T.z1 - S, F + 2.2, F + 4.4, st);
  t.box(X0, F + 4.1, T.z1 - S, X0 + S, F + 4.4, T.z1, 'stone', null, OLD);
  t.flight('e', X0 + S, T.z1 - S, X1 - S, T.z1, F + 4.4, C.loft, st);
  t.box(X1 - S, C.loft - 0.3, T.z1 - S, X1, C.loft, T.z1, 'stone', null, OLD);
  t.rail(X1 - S, T.z1 - S - 0.08, X1, T.z1 - S, C.loft);
  for (let i = 0; i < 3; i++) t.rail(X0 + S + i * 1.1, T.z1 - S - 0.08, X0 + S + (i + 1) * 1.1, T.z1 - S, F + 4.4 + i * 0.73, 1.75);
  for (let i = 0; i < 3; i++) t.rail(X0 + S, T.z0 + S + i * 1.07, X0 + S + 0.08, T.z0 + S + (i + 1) * 1.07, F + 2.2 + i * 0.73, 1.75);
  lantern(t, -15.7, T.z0 + 0.25, F + 2.9);
  // The bell, high up; its rope hangs in the well of the stair.
  t.pole(-15.75, F + 21.6, F + 23.6, -9.6, 1.15, 'iron', [0.46, 0.4, 0.28], 0.5);
  t.pole(-15.75, F + 23.6, F + 26, -9.6, 0.1, 'darkWood', WOOD);
  t.pole(-15.75, F + 1.4, F + 21.6, -9.6, 0.022, 'cloth', [0.6, 0.52, 0.4]);
  // The east tower is shut: stone all through.
  t.box(T.x0, HILL, T.z0 - 0.9, T.x1 + 0.9, T.top, T.z1 + 0.9, 'stone', null, STONE);
  p.rooms.push({ name: 'west tower', rect: [X0, T.z0, X1, T.z1], y: F });

  // The organ loft, over the great doors.
  t.slab(-12, C.loftEnd, 12, C.front - 0.9, C.loft, [], 'floor', 0.35, EBONY);
  t.rail(-12, C.loftEnd, 12, C.loftEnd + 0.08, C.loft);
  for (const x of [-9.4, -3.2, 3.2, 9.4]) t.box(x - 0.2, F, C.loftEnd + 0.2, x + 0.2, C.loft - 0.35, C.loftEnd + 0.6, 'darkWood', null, EBONY);
  t.box(-6.2, C.loft, -8.3, 6.2, C.loft + 4.2, -6.9, 'darkWood', null, EBONY); // the organ's case
  for (let i = 0; i < 31; i++) {
    const u = (i - 15) / 15;
    const high = 3.2 + 4.4 * Math.abs(Math.cos(u * Math.PI * 1.5)) * (1 - Math.abs(u) * 0.35);
    t.pole(u * 5.9, C.loft + 1.5, C.loft + 1.5 + high, -8.45 - 0.12 * (i % 2), 0.16, 'iron', [1.05, 1.0, 0.86]);
  }
  t.box(-1.1, C.loft, -9.4, 1.1, C.loft + 1.15, -8.7, 'darkWood', null, EBONY); // where he sits to it
  t.trim(-0.9, C.loft + 0.86, -9.62, 0.9, C.loft + 0.92, -9.38, 'cream', BONE);
  t.thing('bench', 0, -10.3, C.loft);
  candles(t, -0.85, -9.1, C.loft + 1.15, 3);
  candles(t, 0.85, -9.1, C.loft + 1.15, 3);

  // The nave: benches, some of them thrown over, an aisle between them, tombs along the walls.
  for (const z of [-19.4, -21.2, -24.6, -26.4, -30.4, -32.2, -36.4, -38.2]) for (const s of [-1, 1]) {
    if ((z === -26.4 && s > 0) || (z === -36.4 && s < 0)) continue;
    t.box(s * 1.5, F, z - 0.22, s * 5.7, F + 0.46, z + 0.22, 'darkWood', null, WOOD);
    t.box(s * 1.5, F + 0.46, z + 0.16, s * 5.7, F + 1.0, z + 0.22, 'darkWood', null, WOOD);
  }
  rug(t, -1.0, -57.6, 1.0, -16.6, F, [0.24, 0.22, 0.3], [0.5, 0.46, 0.42]);
  for (const [x, z] of [[-10.4, -20], [10.4, -26], [-10.4, -32], [10.4, -38]]) tomb(t, x, z, F, 'z', PALE);
  for (const [x, z] of [[-10.6, -26], [10.6, -20], [-10.6, -38], [10.6, -32]]) {
    t.box(x - 0.4, F, z - 0.4, x + 0.4, F + 0.9, z + 0.4, 'stone', null, STONE);
    candles(t, x, z, F + 0.9, 5);
  }
  for (const z of [-20, -32]) chandelier(t, 0, z, F + 6.2, 1.5, C.top);
  // In the side aisles chairs that nobody put back; hats and a jug where people sat. All of it falls or breaks when it is hit.
  for (const [x, z, rot] of [[-8.4, -20.6, 80], [-8.7, -26.0, 100], [-8.2, -26.9, 60], [-8.6, -37.0, 95], [8.4, -23.6, 270], [8.8, -31.8, 250], [8.3, -32.8, 285], [8.6, -37.6, 200], [-7.4, -10.2, 20], [-6.4, -9.8, 340], [7.6, -10.4, 160], [6.6, -11.2, 185]]) t.thing('chair', x, z, F, { rot });
  for (const [x, z] of [[-3.1, -21.2], [4.3, -24.6], [2.2, -32.2], [-4.6, -38.2]]) t.thing('hat', x, z, F + 0.46);
  for (const [x, z] of [[-10.6, -23.4], [10.6, -23.0], [-10.7, -35.2], [10.5, -29.0], [-10.4, -9.2], [10.4, -9.0]]) t.thing('jug', x, z, F);
  t.thing('piano', -14.4, -46.0, F, { rot: 180 }); // the choir's own, in the west arm
  t.thing('bench', 14.6, -46.2, F);
  t.thing('table', 8.2, -8.6, F);
  t.thing('basket', 8.0, -8.6, F + 0.77);
  // The crossing: coffins stand ready before the choir; two great tombs in the arms.
  for (const [x, z] of [[-3.6, -53.4], [3.6, -53.4], [-3.6, -49.0]]) {
    t.box(x - 0.5, F, z - 1.1, x + 0.5, F + 0.5, z + 1.1, 'stone', null, STONE);
    coffin(t, x, z, F + 0.5, 'z', { tint: EBONY });
    for (const s of [-1, 1]) candles(t, x + s * 0.8, z + 1.2, F, 2);
  }
  for (const s of [-1, 1]) {
    t.box(s * 13.6, F, -52.4, s * 17.4, F + 0.5, -47.6, 'stone', null, STONE);
    t.box(s * 14.3, F + 0.5, -51.6, s * 16.7, F + 1.5, -48.4, 'stone', null, PALE);
    dead(t, s * 15.5, -50, F + 1.5, 'n', PALE);
    for (const z of [-52.0, -48.0]) for (const x of [14.0, 17.0]) t.pole(s * x, F + 0.5, F + 4.2, z, 0.14, 'stone', PALE);
    t.box(s * 13.6, F + 4.2, -52.4, s * 17.4, F + 4.6, -47.6, 'stone', null, PALE);
  }
  // The choir: stalls, the altar with a wall of saints behind it, and iron round the stair.
  for (const s of [-1, 1]) {
    t.box(s * 7.1, F + 1, -69, s * 8, F + 2.0, -61.4, 'darkWood', null, EBONY);
    t.box(s * 7.7, F + 2.0, -69, s * 8, F + 4.4, -61.4, 'darkWood', null, EBONY);
    for (let i = 0; i < 7; i++) t.trim(s * 7.1, F + 2.0, -69 + i * 1.26, s * 8, F + 2.4, -68.88 + i * 1.26, 'darkWood', WOOD);
    t.box(s * 5.0, F + 1, -65.4, s * 5.7, F + 2.0, -61.8, 'darkWood', null, EBONY);
    bars(t, 'z', s * 1.42, CROWN[1], CROWN[3] + 0.3, F + 1, 2.6);
    for (const z of [-60.8, -67.6]) {
      t.pole(s * 3.6, F + 1, F + 2.5, z, 0.05, 'iron', IRON);
      candles(t, s * 3.6, z, F + 2.5, 3);
    }
  }
  bars(t, 'x', CROWN[1] - 0.04, -1.46, 1.46, F + 1, 2.6);
  t.box(-1.5, F + 1, CROWN[3] + 0.2, -1.3, F + 3.6, CROWN[3] + 0.4, 'iron', null, IRON);
  t.box(1.3, F + 1, CROWN[3] + 0.2, 1.5, F + 3.6, CROWN[3] + 0.4, 'iron', null, IRON);
  t.box(-1.9, F + 1, -65.6, 1.9, F + 2.05, -64.4, 'stone', null, PALE);
  t.trim(-1.95, F + 2.05, -65.65, 1.95, F + 2.08, -64.35, 'cloth', SHROUD);
  for (const x of [-1.5, 1.5]) candles(t, x, -65.0, F + 2.08, 5);
  t.box(-4.2, F + 1, -68.4, 4.2, F + 6.6, -67.9, 'stone', null, STONE);
  for (let i = 0; i < 6; i++) {
    const x = -3.5 + i * 1.4;
    t.trim(x - 0.5, F + 2.4, -67.9, x + 0.5, F + 5.4, -67.86, 'stone', DARK);
    t.pole(x, F + 2.4, F + 4.2, -67.7, 0.26, 'stone', PALE, 0.16);
    t.pole(x, F + 4.2, F + 4.6, -67.7, 0.15, 'stone', PALE, 0.1);
  }
  p.rooms.push({ name: 'nave', rect: [-12, C.cross, 12, C.front - 0.9], y: F }, { name: 'crossing', rect: [-C.arms, C.choir, C.arms, C.cross], y: F }, { name: 'choir', rect: [-C.quire, C.end, C.quire, C.choir], y: F + 1 });

  // The windows: tall and narrow, dark lead between the colours. A little light comes through them from either side.
  const lancet = (axis, c, out, u, y0, high, wide, n) => {
    const put = (u0, v0, u1, v1, d, mat, tint, sky) => (axis === 'x' ? t.trim(u + u0, y0 + v0, c, u + u1, y0 + v1, c + out * d, mat, tint, sky) : t.trim(c, y0 + v0, u + u0, c + out * d, y0 + v1, u + u1, mat, tint, sky));
    const half = wide / 2;
    const rows = Math.round(high / 0.62);
    const dim = 0.34;
    for (let r = 0; r < rows; r++) for (let k = 0; k < 2; k++) {
      const a = -half + k * half;
      const h = high / rows;
      const g = GLASS[(r * 3 + k * 2 + n * 5 + ((r * n) % 3)) % 4];
      put(a + 0.03, r * h + 0.03, a + half - 0.03, (r + 1) * h - 0.03, 0.03, 'glow', g.map((v) => v * dim * (0.7 + 0.3 * ((r * 7 + k + n) % 3))), 1);
    }
    for (let r = 0; r < 4; r++) put(-half * (1 - (r + 1) * 0.22), high + r * 0.24, half * (1 - (r + 1) * 0.22), high + (r + 1) * 0.24, 0.03, 'glow', GLASS[(r + n) % 4].map((v) => v * dim), 1); // the point
    for (const s of [-1, 1]) put(s * half - 0.1, -0.1, s * half + 0.1, high, 0.14, 'stone', PALE);
    put(-half - 0.2, -0.24, half + 0.2, -0.06, 0.24, 'stone', PALE);
  };
  let n = 0;
  for (const s of [-1, 1]) {
    for (const z of [-20, -26, -32, -38]) for (const [c, d] of [[12.9, 1], [12.0, -1]]) lancet('z', s * c, s * d, z, F + 2.6, 4.2, 1.3, n++);
    for (const z of [-14, -20, -26, -32, -38]) for (const [c, d] of [[C.row + 0.45, 1], [C.row - 0.45, -1]]) lancet('z', s * c, s * d, z, F + 11, 4.2, 1.5, n++);
    for (const z of [-53, -50, -47]) for (const [c, d] of [[C.arms + 0.9, 1], [C.arms, -1]]) lancet('z', s * c, s * d, z, F + 5, 9, 1.4, n++);
    for (const z of [-74, -66, -62]) for (const [c, d] of [[C.quire + 0.9, 1], [C.quire, -1]]) lancet('z', s * c, s * d, z, F + 6, 8, 1.4, n++);
    lancet('x', C.front, 1, s * 9.2, F + 7, 6, 1.5, n++);
  }
  for (const x of [-5, -2.5, 0, 2.5, 5]) lancet('x', C.end, 1, x, F + 5, 9, 1.4, n++);

  t.post('organ', 0, -11.2, 0, C.loft);
  t.post('nave', -0.2, -28.4, 180, F);
  t.post('aisle', 9.6, -22.8, 180, F);
  t.post('crossing', 0.8, -50.6, 180, F);
  t.post('arm', -15.5, -45.6, 90, F);
  t.post('choir', -3.0, -62.4, 180, F + 1);
});

// ---- The small houses of the yard: houses the game has, in older and darker paint.
const dark = (p, coat) => again(p, coat);
export const SOULS = {
  'souls-under': under,
  'souls-cathedral': cathedral,
  'souls-lodge': dark(CLIFF['cliff-store'], '#4d4a48'),
  'souls-cottage': dark(LAKE['lake-cottage'], '#5a5148'),
  'souls-maker': dark(LAKE['lake-cottage-long'], '#4a4642'),
  'souls-mason': dark(LAKE['lake-cottage-small'], '#5c5c58'),
};

// ---- The yard: the walked ground, the rooms under it, and hundreds of graves.
const YARD = [-EDGE, FACE, EDGE, GATE];
/** Where the houses of the yard stand: the level's file reads them too. */
export const YARD_HOUSES = [
  { id: 'lodge', plan: 'souls-lodge', at: [13.5, 76.5], front: 'w', y: G },
  { id: 'cottage', plan: 'souls-cottage', at: [-37, 58], front: 'e', y: G },
  { id: 'maker', plan: 'souls-maker', at: [36.5, 60], front: 'w', y: G },
  { id: 'mason', plan: 'souls-mason', at: [33, 33], front: 'w', y: G },
];
/** Free-standing tombs: [x, z, half as wide, half as deep, which way its door looks]. */
const HOUSES = [[-19, 72, 2, 2.6, 'e'], [-26, 41, 2.6, 2.2, 's'], [19, 42, 2.2, 2.2, 'w'], [-10.5, 33, 2, 2, 'e'], [41, 80, 2.4, 2.4, 'w'], [-42, 80, 2.2, 2.6, 'e'], [22, 24.5, 2.2, 2, 's'], [-44, 28, 2, 2.4, 'e']];
/** Dead trees: [x, z, how high]. */
const TREES = [[-7.4, 62, 9], [8.6, 48, 7.5], [-30, 78, 8], [27, 70, 9.5], [-20.5, 30, 8.5], [43, 47, 7], [-43.5, 44, 8], [12.4, 30.5, 7], [-14, 83, 7], [30, 84, 6.5], [-6.5, 24, 6]];
/** Angels: they look down the avenue, and they do not always look the way they did. */
const ANGELS = [[-5, 70], [5, 58], [-5, 46], [5, 38], [-5.4, 29.4], [27, 47], [-29, 50], [-33, 24], [31, 22]];
/** Graves that stand open: [west, north, east, south]. */
export const OPEN = [[-24.6, 62, -23.6, 64.2], [15.4, 51.6, 16.4, 53.8], [-37.4, 37, -36.4, 39.2]];

/** Bare ground where somebody lies or stands (the level's own men and things). */
const KEEP = [[-9.4, 66.2], [8.2, 42.6], [-24.4, 55], [-19, 47.4], [21.4, 55.4], [24.6, 60], [-26.4, 66.8]];

const chance = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Every stone, tree, angel and tomb: { kind, x, z, y, w, h, d (its box), rot (degrees), lean, n }. */
function plantGraves() {
  const out = [];
  const put = (kind, x, z, w, h, d, more = {}) => out.push({ kind, x, z, y: G, w, h, d, rot: 0, lean: 0, n: out.length, ...more });
  for (const [x, z, w, d, face] of HOUSES) put('house', x, z, w * 2, 3.1, d * 2, { face });
  for (const [x, z, h] of TREES) put('tree', x, z, 0.6, h, 0.6);
  for (const [x, z] of ANGELS) put('angel', x, z, 0.9, 2.7, 0.9);
  const free = (x, z, r) => {
    if (KEEP.some(([a, b]) => Math.hypot(x - a, z - b) < 1.3)) return false;
    if (Math.abs(x) < 3.4 + r) return false; // the avenue
    if (z < 21.5 && Math.abs(x) < 46) return false; // the forecourt before the crypts
    if (Math.abs(z - 52.6) < 1.8 && Math.abs(x) < 33) return false; // the path across
    if (Math.abs(Math.abs(x) - 30.6) < 1.4 && z < 66) return false; // the two paths by the houses
    if (Math.abs(x) > EDGE - 1.6 || z > GATE - 2.4) return false;
    for (const h of YARD_HOUSES) if (Math.abs(x - h.at[0]) < 6.6 + r && Math.abs(z - h.at[1]) < 7.2 + r) return false;
    for (const [hx, hz, w, d] of HOUSES) if (Math.abs(x - hx) < w + 1.3 && Math.abs(z - hz) < d + 1.6) return false;
    for (const [tx, tz] of [...TREES, ...ANGELS]) if (Math.hypot(x - tx, z - tz) < 1.5) return false;
    for (const q of OPEN) if (x > q[0] - 1.2 && x < q[2] + 1.2 && z > q[1] - 1.6 && z < q[3] + 1.4) return false;
    return true;
  };
  let n = 0;
  for (let z = 23; z < GATE - 2; z += 2.9) for (let x = -46; x < 46.5; x += 2.15) {
    n++;
    const [a, b, c, d] = [chance(n), chance(n + 1000), chance(n + 2000), chance(n + 3000)];
    const px = x + (a - 0.5) * 0.7;
    const pz = z + (b - 0.5) * 0.9;
    if (c < 0.2 || !free(px, pz, 0.4)) continue;
    const rot = (d - 0.5) * 16;
    const lean = (a - 0.5) * 0.3;
    if (d < 0.46) put('stone', px, pz, 0.72, 0.85 + b * 0.45, 0.18, { rot, lean });
    else if (d < 0.68) put('cross', px, pz, 0.7, 1.25 + a * 0.4, 0.2, { rot, lean });
    else if (d < 0.8) put('board', px, pz, 0.5, 0.95 + b * 0.3, 0.1, { rot, lean: lean * 1.8 });
    else if (d < 0.9) put('chest', px, pz + 0.3, 0.95, 0.95, 1.9, { rot: 0 });
    else if (d < 0.96) put('obelisk', px, pz, 0.7, 2.3 + a * 1.4, 0.7, { rot: 0 });
    else put('broken', px, pz, 0.7, 0.45, 0.2, { rot, lean: lean * 2 });
  }
  // A new stone at the head of each open grave. Nothing is cut into it yet.
  for (const q of OPEN) put('new', (q[0] + q[2]) / 2, q[1] - 0.45, 0.8, 1.1, 0.16);
  // On the terrace before the cathedral.
  for (const s of [-1, 1]) for (const [x, z] of [[26, 2], [34, 6], [42, 0], [30, -3.4], [40, 9]]) put(x % 4 ? 'chest' : 'obelisk', s * x, z, x % 4 ? 0.95 : 0.7, x % 4 ? 0.95 : 3.2, x % 4 ? 1.9 : 0.7, { y: HILL });
  for (const s of [-1, 1]) put('angel', s * 6.2, 9.4, 0.9, 2.7, 0.9, { y: HILL });
  return out;
}
export const GRAVES = plantGraves();
/** What the rules feel of them. */
export const graveBoxes = GRAVES.map((g) => ({ at: [g.x, g.z], size: [g.w, g.h, g.d], y: g.y, mat: g.kind === 'tree' || g.kind === 'board' ? 'darkWood' : 'stone', how: 'hid' }));

const STAIRS = { rect: [-4, FACE, 4, 25], dir: 'n', y0: G, y1: HILL, mat: 'stone' };
export const LAND = {
  low: 1,
  built: true, // its rooms are walls and vaults of stone, not rough rock: src/view/souls.js draws it, not src/view/mountain.js
  flats: [
    { rect: YARD, y: G },
    { rect: [-16, GATE, 16, 112], y: G },
    { rect: [-EDGE, -112, EDGE, FACE], y: HILL },
  ],
  ramps: [STAIRS],
  caves: [...caves, ...OPEN.map((r) => ({ rect: r, y: G - 1.3, top: G + 0.6, look: 'grave' }))],
  face: FACE, edge: EDGE, gate: GATE, yard: G, hill: HILL, stairs: STAIRS.rect,
};
