// The papercut figures: flat pieces of card, one before the other, on pins. Robin, 2026-12-27: "I want it to have lots
// of those "papercut figures" style if you know what i mean. With moving parts and layers". The figures, their
// colours and how they move are Wade, GD's ("mine"): stand-ins until Virgil, AD draws his, in this same form.
//
// A figure: { w, h, parts, hide, hit }. Metres; x to the right, y up, the foot at (0, 0); it looks out of the page.
//   parts: [{ d, z, color, pin, in, swing, turn, slide, glow, ink }], from the back to the front.
//     d      an SVG path (src/data/card.js): the first loop is the card's outline, the next ones are cut through it
//     z      how far in front of the backmost card it hangs
//     pin    [x, y]: the point it swings or turns about
//     in     the name (`id`) of the part it hangs on: it goes where that one goes. One step deep, no more.
//     swing  { deg, every, phase }: to and fro. turn { every }: round and round (below 0: with the clock).
//     slide  { x, y, every, phase }: to and fro along a line.
//     solid  every loop of its path is a piece of its own, none is a hole
//     glow   0 to 1 (0.2 when left out): how much lamplight comes through it or up at it from the footlights
//     ink    [[d, color], …]: thin pieces glued flat onto it
//   thin: its cuts have no edge (for what stands in dozens); flat: it has no back; fine: how long the pieces of its
//   curves are, metres; shadow: no shade between its layers.
//   hide: [[x0, y0, x1, y1], …]: where the card stands in a man's way and hides him. It stops no ball.
//   hang: its foot is the hook it hangs from.
//   hit: the same, for a card that can be shot down (src/sim/cards.js).

import { poly, rect, smooth, circle, star, petals, gear, holes, slits, leaf, hem, sea, limb, both } from './card.js';

export const INK = '#101a26';
const NIGHT = '#17304a';
const BLUE = '#2a5674';
const TEAL = '#2f7f7c';
const MIST = '#8fb7b0';
const SLATE = '#5d8a9c';
const STEEL = '#35566b';
const CREAM = '#f4e4c1';
const WHITE = '#fff6e0';
const SAND = '#d8b27c';
const GOLD = '#e3a42f';
const ORANGE = '#d4702a';
const RED = '#bd3527';
const WINE = '#7c2430';
const ROSE = '#dd8d78';
const PLUM = '#4b2a4a';
const LEAF = '#5f8045';
const PINE = '#2d5344';
const BARK = '#5a3a2a';
const SKIN = '#e8b98c';

const P = (z, color, d, more = {}) => ({ z, color, d, ...more });
const TAU = Math.PI * 2;

// ---- A man of card, 1.8 m high, seen from the side with his chest to us. What he wears and how he stands: `o`.
function man(o = {}) {
  const coat = o.coat ?? WINE;
  const legs = o.legs ?? INK;
  const sleeve = o.sleeve ?? coat;
  const hat = o.hat ?? 'high';
  const hatColor = o.hatColor ?? INK;
  const near = o.near ?? [[0.16, 1.4], [0.42, 1.2], [0.56, 0.98]];
  const far = o.far ?? [[-0.16, 1.4], [-0.38, 1.18], [-0.36, 0.9]];
  const farLeg = o.farLeg ?? [[-0.08, 0.92], [-0.2, 0.5], [-0.22, 0.08]];
  const nearLeg = o.nearLeg ?? [[0.08, 0.92], [0.16, 0.5], [0.2, 0.08]];
  const boot = (l, c) => {
    const [x, y] = l[l.length - 1];
    return [smooth([[x - 0.08, y + 0.2, 1], [x + 0.07, y + 0.2, 1], [x + 0.08, y + 0.05], [x + 0.24, y], [x + 0.25, y - 0.08, 1], [x - 0.09, y - 0.08, 1]]), c];
  };
  const hand = (l) => {
    const [x, y] = l[l.length - 1];
    return [circle(x, y, 0.075), SKIN];
  };
  const parts = [
    P(0, legs, limb(farLeg, [0.2, 0.17, 0.12]), { ink: [boot(farLeg, INK)], ...(o.farLegMove ?? {}) }),
    P(0.03, sleeve, limb(far, [0.15, 0.14, 0.1]), { id: 'far', pin: far[0], ink: [hand(far)], ...(o.farMove ?? { swing: { deg: 7, every: 3.4, phase: 1 } }) }),
    ...(o.behind ?? []),
    P(0.07, legs, limb(nearLeg, [0.22, 0.18, 0.12]), { ink: [boot(nearLeg, INK)], ...(o.nearLegMove ?? {}) }),
    P(0.1, coat, o.body ?? smooth([[-0.1, 1.54, 1], [0.1, 1.54, 1], [0.25, 1.45], [0.21, 1.15], [0.24, 0.82, 1], [-0.24, 0.82, 1], [-0.21, 1.15], [-0.25, 1.45]]), { ink: o.dress ?? [[poly([[-0.07, 1.54], [0.07, 1.54], [0.02, 1.12]]), CREAM], [rect(-0.225, 0.93, 0.225, 1.0), GOLD]] }),
    ...(o.over ?? []),
    P(0.15, SKIN, smooth([[-0.06, 1.5, 1], [0.06, 1.5, 1], [0.07, 1.57], [0.13, 1.6], [0.14, 1.67], [0.18, 1.7], [0.13, 1.74], [0.11, 1.82], [-0.02, 1.86], [-0.13, 1.8], [-0.13, 1.66], [-0.07, 1.58]]), {
      id: 'head',
      pin: [0, 1.52],
      swing: o.nod ?? { deg: 5, every: 2.6, phase: 0.4 },
      ink: [[circle(0.075, 1.735, 0.018), INK], ...(o.beard ?? [[smooth([[0.04, 1.66], [0.13, 1.675], [0.22, 1.64, 1], [0.12, 1.635]]), INK]])],
    }),
  ];
  if (hat === 'high') parts.push(P(0.18, hatColor, smooth([[-0.24, 1.8], [-0.12, 1.83, 1], [-0.14, 2.18, 1], [0.12, 2.18, 1], [0.1, 1.83, 1], [0.24, 1.8], [0.1, 1.77], [-0.1, 1.77]]), { in: 'head', ink: [[rect(-0.125, 1.84, 0.105, 1.91), o.band ?? RED]] }));
  if (hat === 'wide') parts.push(P(0.18, hatColor, smooth([[-0.32, 1.86], [-0.13, 1.83, 1], [-0.12, 2.02], [-0.04, 2.06], [0, 2.03], [0.06, 2.06], [0.11, 2.0], [0.12, 1.83, 1], [0.32, 1.84], [0.2, 1.78], [0, 1.77], [-0.2, 1.79]]), { in: 'head', ink: [[rect(-0.115, 1.84, 0.105, 1.88), o.band ?? RED]] }));
  parts.push(P(0.22, sleeve, limb(near, [0.17, 0.15, 0.1]), { id: 'near', pin: near[0], ink: [hand(near)], ...(o.nearMove ?? { swing: { deg: 9, every: 2.6 } }) }));
  return [...parts, ...(o.front ?? [])];
}

// ---- A beast's four legs: the far pair behind, the near pair in front, each a band on a pin at the hip.
const legs = (at, top, wide, far, near, deg = 9, every = 2.2) => at.flatMap((x, i) => [
  P(0, far, limb([[x + wide * 0.4, top], [x + wide * 0.4 + 0.02, top * 0.5], [x + wide * 0.4, wide * 0.45]], [wide * 1.15, wide, wide * 0.95]), { pin: [x + wide * 0.4, top], swing: { deg, every, phase: i * 2.2 } }),
  P(0.2, near, limb([[x, top], [x - 0.02, top * 0.5], [x, wide * 0.45]], [wide * 1.25, wide, wide]), { pin: [x, top], swing: { deg, every, phase: 3.1 + i * 2.2 } }),
]);

// ---- The horse that goes round: seen from the side, at a gallop, on its pole.
const pony = (coat, mane, cloth, trim) => ({
  w: 2.2,
  h: 2.1,
  parts: [
    P(0, GOLD, rect(-0.045, -0.9, 0.045, 3.4), { glow: 0.5 }),
    P(0.05, mane, limb([[-0.72, 1.32], [-1.0, 1.3], [-1.12, 0.95], [-1.0, 0.7]], [0.16, 0.2, 0.18, 0.06]), { pin: [-0.72, 1.32], swing: { deg: 12, every: 1.6 } }),
    P(0.06, coat, limb([[-0.5, 1.0], [-0.82, 0.66], [-0.72, 0.28]], [0.26, 0.15, 0.1]), { pin: [-0.5, 1.0], swing: { deg: 13, every: 1.6 }, ink: [[circle(-0.72, 0.25, 0.07), INK]] }),
    P(0.06, coat, limb([[0.5, 1.0], [0.88, 0.84], [0.9, 0.44]], [0.24, 0.14, 0.09]), { pin: [0.5, 1.0], swing: { deg: 13, every: 1.6, phase: 2 }, ink: [[circle(0.9, 0.42, 0.065), INK]] }),
    P(0.1, coat, smooth([[-0.78, 1.25], [-0.55, 1.47], [0, 1.36], [0.4, 1.46], [0.66, 1.3], [0.68, 1.0], [0.4, 0.86], [-0.2, 0.9], [-0.6, 0.86], [-0.78, 1.0]])),
    P(0.14, mane, smooth([[0.36, 1.4], [0.42, 1.8], [0.62, 2.12, 1], [0.86, 2.06], [0.72, 1.7], [0.62, 1.36]]), { pin: [0.5, 1.3], swing: { deg: 5, every: 1.6, phase: 0.8 } }),
    P(0.18, coat, smooth([[0.38, 1.2], [0.5, 1.62], [0.72, 2.0], [0.78, 2.16, 1], [0.88, 2.02], [1.12, 1.78], [1.2, 1.62], [1.08, 1.54], [0.92, 1.66], [0.8, 1.62], [0.78, 1.3], [0.62, 1.05]]), { pin: [0.5, 1.3], swing: { deg: 5, every: 1.6, phase: 0.8 }, ink: [[circle(0.9, 1.84, 0.03), INK], [limb([[0.74, 1.94], [0.96, 1.6]], 0.035), trim], [limb([[0.96, 1.82], [1.02, 1.62]], 0.035), trim]] }),
    P(0.2, coat, limb([[-0.45, 0.98], [-0.5, 0.6], [-0.9, 0.46]], [0.3, 0.16, 0.1]), { pin: [-0.45, 0.98], swing: { deg: 13, every: 1.6, phase: 3 }, ink: [[circle(-0.9, 0.46, 0.07), INK]] }),
    P(0.2, coat, limb([[0.46, 0.98], [0.66, 0.6], [0.36, 0.4]], [0.26, 0.15, 0.09]), { pin: [0.46, 0.98], swing: { deg: 13, every: 1.6, phase: 4.6 }, ink: [[circle(0.36, 0.4, 0.065), INK]] }),
    P(0.24, cloth, `${hem(-0.36, 0.28, 1.44, 1.02, 4, 0.12)}${star(-0.04, 1.2, 5, 0.11, 0.045)}${circle(-0.25, 1.2, 0.035)}${circle(0.17, 1.2, 0.035)}`, { glow: 0.4 }),
    P(0.28, trim, smooth([[-0.3, 1.42], [-0.34, 1.6], [-0.2, 1.5], [0.06, 1.48], [0.18, 1.62], [0.2, 1.42]]), { glow: 0.4 }),
  ],
});

// ---- A hanging strip of flags, 8 m long, each flag on its own pin.
const FLAGS = [RED, CREAM, TEAL, GOLD, ROSE, BLUE];
const sag = (x, long, deep) => -deep * (1 - (2 * x) / long) * (1 + (2 * x) / long);
const bunting = (long, n, deep) => ({
  w: long,
  h: 0.7,
  parts: [
    P(0, INK, smooth([...Array.from({ length: 9 }, (_, i) => [-long / 2 + (i * long) / 8, sag(-long / 2 + (i * long) / 8, long, deep) + 0.02]), ...Array.from({ length: 9 }, (_, i) => [long / 2 - (i * long) / 8, sag(long / 2 - (i * long) / 8, long, deep) - 0.02])])),
    ...Array.from({ length: n }, (_, i) => {
      const x = -long / 2 + ((i + 0.5) * long) / n;
      const y = sag(x, long, deep);
      const w = (long / n) * 0.42;
      const cut = i % 3 === 0 ? circle(x, y - 0.17, w * 0.3) : i % 3 === 1 ? star(x, y - 0.17, 4, w * 0.42, w * 0.16) : leaf(x, y - 0.07, 0.24, w * 0.34, -90);
      return P(0.02 + (i % 2) * 0.02, FLAGS[i % FLAGS.length], `${i % 2 ? poly([[x - w, y], [x + w, y], [x + w, y - 0.36], [x, y - 0.24], [x - w, y - 0.36]]) : poly([[x - w, y], [x + w, y], [x, y - 0.46]])}${cut}`, { pin: [x, y], swing: { deg: 9, every: 2.1 + (i % 4) * 0.2, phase: i * 0.7 }, glow: 0.45 });
    }),
  ],
});

// ---- A tree of card: a trunk and four crowns of leaves, one before the other, each swaying a little on its own.
const crown = (cx, cy, r, n, k) => `${petals(cx, cy, n, r, r * 0.8, k * 20)}${Array.from({ length: n - 2 }, (_, i) => leaf(cx + Math.cos((i / (n - 2)) * TAU + k) * r * 0.24, cy + Math.sin((i / (n - 2)) * TAU + k) * r * 0.24, r * 0.42, r * 0.15, ((i / (n - 2)) * TAU + k) * 57.3)).join('')}`;
const tree = (a, b, c) => ({
  thin: true,
  w: 4.4,
  h: 6.2,
  parts: [
    P(0, a, crown(-0.7, 4.0, 1.45, 11, 0.3), { pin: [0, 1.4], swing: { deg: 1.6, every: 5.2 }, glow: 0.12 }),
    P(0.12, BARK, smooth([[-0.42, 0, 1], [0.42, 0, 1], [0.2, 0.5], [0.16, 1.6], [0.3, 2.4], [0.9, 3.3, 1], [0.76, 3.4, 1], [0.12, 2.7], [0.02, 3.8, 1], [-0.12, 3.8, 1], [-0.1, 2.6], [-0.86, 3.4, 1], [-0.98, 3.28, 1], [-0.28, 2.2], [-0.16, 1.4], [-0.2, 0.5]])),
    P(0.24, b, crown(0.85, 3.7, 1.3, 10, 0.9), { pin: [0, 1.4], swing: { deg: 1.9, every: 4.6, phase: 1 }, glow: 0.16 }),
    P(0.36, c, crown(0, 4.75, 1.4, 11, 0.1), { pin: [0, 1.4], swing: { deg: 2.2, every: 5.8, phase: 2 }, glow: 0.2 }),
    P(0.46, b, crown(-1.05, 3.0, 0.8, 8, 0.5), { pin: [0, 1.4], swing: { deg: 2.4, every: 4.2, phase: 3 }, glow: 0.2 }),
  ],
  hide: [[-0.22, 0, 0.22, 2.2]],
});

export const PAPER = {
  // ---- The gate: a great lion's face. He goes in through its mouth.
  gate: {
    w: 17,
    h: 12.4,
    parts: [
      P(0, GOLD, `${star(0, 8.3, 28, 4.5, 3.75)}${holes(0, 8.3, 28, 3.82, 0.1)}`, { pin: [0, 8.3], turn: { every: 90 }, glow: 0.75 }),
      P(0.3, WINE, `${petals(0, 8.2, 20, 4.05, 3.25)}${Array.from({ length: 20 }, (_, i) => leaf(Math.cos((i / 20) * TAU + Math.PI / 2) * 3.2, 8.2 + Math.sin((i / 20) * TAU + Math.PI / 2) * 3.2, 0.6, 0.2, (i / 20) * 360 + 90)).join('')}`, { pin: [0, 8.2], swing: { deg: 5, every: 7 }, glow: 0.5 }),
      P(0.6, ORANGE, petals(0, 8.1, 16, 3.65, 2.95, 78), { pin: [0, 8.1], swing: { deg: -5, every: 7 }, glow: 0.6 }),
      P(0.9, RED, petals(0, 7.6, 13, 3.3, 2.6), { pin: [0, 7.6], swing: { deg: 3.5, every: 5 }, glow: 0.6 }),
      // The ears.
      P(1.05, SAND, `${circle(-2.25, 9.15, 0.85)}${circle(2.25, 9.15, 0.85)}`, { solid: true, glow: 0.5, ink: [[circle(-2.3, 9.25, 0.48), WINE], [circle(2.3, 9.25, 0.48), WINE]] }),
      // Its eyes' whites, and the balls that look to and fro behind the holes in its face.
      P(1.1, WHITE, `${rect(-2.3, 6.5, 2.3, 7.9)}`, { glow: 1 }),
      P(1.16, INK, circle(-1.25, 7.2, 0.34), { slide: { x: 0.26, y: 0.05, every: 6 } }),
      P(1.16, INK, circle(1.25, 7.2, 0.34), { slide: { x: 0.26, y: 0.05, every: 6 } }),
      // The face, down to its upper lip.
      P(1.3, SAND, `${both([[0, 9.5], [1.4, 9.3], [2.5, 8.3], [2.75, 7.0], [2.7, 5.4], [2.4, 4.3, 1], [1.9, 4.05, 1], [0, 4.6]])}${smooth([[-1.9, 7.1, 1], [-1.3, 7.62], [-0.7, 7.1, 1], [-1.3, 6.76]])}${smooth([[0.7, 7.1, 1], [1.3, 7.62], [1.9, 7.1, 1], [1.3, 6.76]])}${leaf(0, 8.3, 0.9, 0.34, 90)}${leaf(-0.35, 8.25, 0.8, 0.26, 118)}${leaf(0.35, 8.25, 0.8, 0.26, 62)}`, { glow: 0.62 }),
      P(1.42, WINE, limb([[-2.1, 7.6], [-1.3, 8.05], [-0.55, 7.7]], [0.12, 0.34, 0.2]), { pin: [-0.55, 7.7], swing: { deg: 5, every: 6 }, glow: 0.4 }),
      P(1.42, WINE, limb([[2.1, 7.6], [1.3, 8.05], [0.55, 7.7]], [0.12, 0.34, 0.2]), { pin: [0.55, 7.7], swing: { deg: -5, every: 6 }, glow: 0.4 }),
      // The muzzle, in two cheeks, and the nose.
      P(1.5, CREAM, `${circle(-1.0, 5.2, 1.25, 0.95)}${circle(-1.4, 5.35, 0.07)}${circle(-1.0, 5.1, 0.07)}${circle(-1.55, 4.95, 0.07)}`, { glow: 0.7 }),
      P(1.5, CREAM, `${circle(1.0, 5.2, 1.25, 0.95)}${circle(1.4, 5.35, 0.07)}${circle(1.0, 5.1, 0.07)}${circle(1.55, 4.95, 0.07)}`, { glow: 0.7 }),
      P(1.62, INK, both([[0, 6.25], [0.62, 6.2], [0.5, 5.75], [0, 5.35, 1]]), { glow: 0.2 }),
      ...[-1, 1].flatMap((s) => [0, 1, 2].map((k) => P(1.58, INK, limb([[s * 1.5, 5.3 - k * 0.22], [s * 2.7, 5.6 - k * 0.42], [s * 4.0, 5.7 - k * 0.75]], [0.09, 0.07, 0.02]), { pin: [s * 1.5, 5.3 - k * 0.22], swing: { deg: s * 4, every: 3.2, phase: k * 0.6 } }))),
      // The upper teeth, which come down and go up again.
      P(1.2, WHITE, hem(-2.2, 2.2, 5.1, 4.25, 7, 0.75, false), { slide: { x: 0, y: 0.18, every: 5 }, glow: 0.9 }),
      // Its paws: the gate's two posts, he walks between them.
      ...[-1, 1].flatMap((s) => [
        P(1.0, WINE, poly([[s * 2.5, 0], [s * 5.4, 0], [s * 5.0, 5.2], [s * 2.5, 5.2]]), { glow: 0.25 }),
        P(1.3, SAND, `${smooth([[s * 2.45, 0, 1], [s * 5.0, 0, 1], [s * 5.15, 0.7], [s * 4.5, 1.25], [s * 4.35, 3.0], [s * 4.55, 4.7, 1], [s * 2.5, 4.7, 1], [s * 2.6, 2.6], [s * 2.45, 1.0]])}${star(s * 3.5, 3.4, 8, 0.6, 0.26)}${leaf(s * 3.5, 2.5, 0.8, 0.3, -90)}`, { glow: 0.55 }),
        ...[0, 1, 2].map((k) => P(1.44, CREAM, smooth([[s * (2.75 + k * 0.8), 0, 1], [s * (3.35 + k * 0.8), 0, 1], [s * (3.38 + k * 0.8), 0.42], [s * (3.05 + k * 0.8), 0.72], [s * (2.72 + k * 0.8), 0.42]]), { glow: 0.7 })),
      ]),
      // A star on its brow.
      P(1.5, GOLD, `${star(0, 8.9, 8, 0.62, 0.3)}${circle(0, 8.9, 0.14)}`, { pin: [0, 8.9], turn: { every: -20 }, glow: 1 }),
    ],
    hide: [[-5.2, 0, -2.5, 4.7], [2.5, 0, 5.2, 4.7]],
  },

  // ---- The beasts.
  elephant: {
    thin: true,
    w: 5.2,
    h: 4.4,
    parts: [
      ...legs([-1.15, 0.75], 1.7, 0.5, STEEL, SLATE, 7, 3.2),
      P(0.06, SLATE, limb([[-1.6, 2.3], [-1.95, 1.8], [-1.9, 1.3]], [0.14, 0.1, 0.05]), { pin: [-1.6, 2.3], swing: { deg: 16, every: 2.4 }, ink: [[circle(-1.9, 1.24, 0.1, 0.16), INK]] }),
      P(0.14, SLATE, smooth([[-1.7, 1.7], [-1.62, 2.6], [-1.0, 3.1], [0, 3.2], [0.95, 3.05], [1.35, 2.4], [1.2, 1.6], [0.6, 1.3], [-0.3, 1.22], [-1.3, 1.3]]), { ink: [[limb([[-1.4, 1.75], [-1.3, 2.4]], [0.04, 0.02]), STEEL]] }),
      P(0.28, RED, `${hem(-1.05, 0.65, 3.24, 2.05, 6, 0.24)}${star(-0.2, 2.62, 8, 0.36, 0.17)}${holes(-0.2, 2.62, 8, 0.5, 0.045)}${leaf(-0.82, 2.3, 0.6, 0.16, 90)}${leaf(0.42, 2.3, 0.6, 0.16, 90)}`, { glow: 0.5 }),
      P(0.34, GOLD, hem(-1.1, 0.7, 3.34, 3.12, 9, 0.1), { glow: 0.6 }),
      // The little tent on its back.
      P(0.2, WINE, rect(-0.7, 3.2, 0.3, 4.0), { glow: 0.6 }),
      P(0.3, CREAM, `${hem(-0.86, 0.46, 4.05, 3.86, 6, 0.12)}`, { glow: 0.8 }),
      P(0.26, GOLD, smooth([[-0.86, 4.02, 1], [0.46, 4.02, 1], [0.1, 4.2], [-0.2, 4.7, 1], [-0.5, 4.2]]), { glow: 0.7 }),
      P(0.36, SLATE, smooth([[0.95, 2.9], [1.35, 3.38], [1.95, 3.35], [2.25, 2.8], [2.2, 2.2], [1.7, 1.95], [1.15, 2.1]]), { id: 'head', pin: [1.15, 2.6], swing: { deg: 4, every: 3.2 }, ink: [[circle(1.95, 2.85, 0.06), INK], [circle(1.965, 2.865, 0.02), WHITE]] }),
      P(0.3, SLATE, limb([[2.0, 2.65], [2.36, 2.1], [2.34, 1.4], [2.56, 0.95], [2.95, 1.06]], [0.56, 0.4, 0.28, 0.2, 0.14]), { in: 'head', pin: [2.05, 2.6], swing: { deg: 11, every: 2.7, phase: 0.6 }, ink: [0, 1, 2, 3].map((k) => [limb([[2.24 - k * 0.0, 1.95 - k * 0.2], [2.48 - k * 0.01, 1.98 - k * 0.2]], 0.03), STEEL]) }),
      P(0.42, WHITE, limb([[1.95, 2.25], [2.3, 1.95], [2.7, 2.1]], [0.17, 0.13, 0.04]), { in: 'head', glow: 0.4 }),
      P(0.5, TEAL, `${smooth([[1.0, 3.2], [1.5, 3.3], [1.72, 2.7], [1.5, 2.0], [1.05, 1.85], [0.7, 2.4]])}${leaf(1.2, 2.2, 0.8, 0.2, 84)}`, { in: 'head', pin: [1.35, 3.1], swing: { deg: 13, every: 1.9 }, glow: 0.2 }),
    ],
    hide: [[-1.6, 0, 2.2, 3.1]],
  },
  giraffe: {
    w: 3.4,
    h: 6.4,
    parts: [
      ...legs([-0.75, 0.55], 2.2, 0.26, ORANGE, GOLD, 7, 2.8),
      P(0.05, GOLD, limb([[-1.0, 2.7], [-1.25, 2.2], [-1.2, 1.7]], [0.12, 0.07, 0.04]), { pin: [-1.0, 2.7], swing: { deg: 15, every: 2 }, ink: [[circle(-1.2, 1.62, 0.07, 0.13), INK]] }),
      P(0.12, GOLD, `${smooth([[-1.05, 2.2], [-1.0, 2.75], [-0.4, 3.0], [0.4, 3.2], [0.9, 3.1], [0.95, 2.4], [0.6, 2.0], [-0.4, 1.9]])}${circle(-0.6, 2.45, 0.17)}${poly([[-0.2, 2.6], [0.05, 2.75], [0.15, 2.5], [-0.1, 2.35]])}${poly([[0.3, 2.85], [0.55, 2.9], [0.6, 2.6], [0.35, 2.55]])}${circle(0.35, 2.3, 0.12)}`),
      P(0.06, ORANGE, smooth([[-0.95, 2.25], [-0.9, 2.7], [0, 2.95], [0.8, 3.0], [0.85, 2.4], [0.4, 2.1], [-0.4, 2.0]])),
      P(0.24, GOLD, `${limb([[0.6, 2.75], [0.95, 3.8], [1.15, 4.9], [1.2, 5.5]], [0.85, 0.52, 0.36, 0.3])}${poly([[0.55, 3.1], [0.8, 3.2], [0.75, 2.9]])}${circle(0.88, 3.55, 0.11)}${poly([[0.9, 3.95], [1.1, 4.05], [1.08, 3.8]])}${circle(1.08, 4.45, 0.08)}${circle(1.15, 4.85, 0.06)}`, { id: 'neck', pin: [0.6, 2.7], swing: { deg: 6, every: 4.2 } }),
      P(0.18, ORANGE, limb([[0.6, 2.8], [0.95, 3.8], [1.15, 4.9]], [0.7, 0.38, 0.26]), { in: 'neck' }),
      P(0.32, GOLD, smooth([[0.92, 5.6], [1.0, 5.95], [1.3, 6.0], [1.75, 5.62], [1.86, 5.4], [1.6, 5.28], [1.25, 5.36], [1.02, 5.36]]), { in: 'neck', pin: [1.1, 5.6], swing: { deg: 7, every: 2.1 }, ink: [[circle(1.35, 5.76, 0.045), INK], [limb([[1.6, 5.38], [1.8, 5.42]], 0.02), WINE]] }),
      P(0.28, ORANGE, `${limb([[1.05, 5.85], [1.0, 6.25]], 0.06)}`, { in: 'neck', ink: [[circle(1.0, 6.28, 0.07), INK]] }),
      P(0.3, ORANGE, smooth([[0.95, 5.75, 1], [0.6, 5.95], [0.55, 5.7], [0.9, 5.6, 1]]), { in: 'neck', pin: [0.95, 5.7], swing: { deg: 18, every: 1.4 } }),
      P(0.4, TEAL, `${hem(-0.75, 0.45, 3.1, 2.62, 5, 0.16)}${star(-0.15, 2.85, 6, 0.14, 0.07)}`, { glow: 0.4 }),
    ],
    hide: [[-1.0, 0, 1.0, 3.0]],
  },
  lion: {
    w: 3.2,
    h: 3.3,
    parts: [
      // The tub it stands on.
      P(0, WINE, poly([[-1.1, 0], [1.1, 0], [0.9, 0.95], [-0.9, 0.95]])),
      P(0.1, RED, `${poly([[-1.05, 0.05], [1.05, 0.05], [0.88, 0.9], [-0.88, 0.9]])}${star(0, 0.48, 5, 0.3, 0.13)}${star(-0.62, 0.48, 5, 0.18, 0.08)}${star(0.62, 0.48, 5, 0.18, 0.08)}`, { glow: 0.6 }),
      P(0.16, GOLD, rect(-0.98, 0.84, 0.98, 0.98), { glow: 0.6 }),
      P(0.04, SAND, limb([[-0.7, 1.35], [-1.25, 1.5], [-1.4, 2.0], [-1.15, 2.3]], [0.13, 0.1, 0.08, 0.06]), { pin: [-0.7, 1.35], swing: { deg: 13, every: 2 }, ink: [[circle(-1.12, 2.36, 0.15, 0.2), WINE]] }),
      P(0.1, SAND, limb([[-0.45, 1.6], [-0.6, 1.25], [-0.45, 1.02]], [0.5, 0.3, 0.22])),
      P(0.2, SAND, smooth([[-0.75, 1.3], [-0.75, 1.75], [-0.3, 2.05], [0.25, 2.35], [0.55, 2.2], [0.5, 1.6], [0.25, 1.05], [-0.4, 1.0]])),
      P(0.28, SAND, limb([[0.3, 1.8], [0.42, 1.4], [0.45, 1.06]], [0.32, 0.22, 0.22])),
      // The mane in three rings, the head, and a jaw that opens.
      P(0.32, WINE, petals(0.55, 2.5, 13, 0.92, 0.7), { id: 'mane', pin: [0.55, 2.5], swing: { deg: 7, every: 3.1 }, glow: 0.2 }),
      P(0.4, ORANGE, petals(0.6, 2.5, 11, 0.72, 0.55, 80), { pin: [0.6, 2.5], swing: { deg: -7, every: 3.1 }, glow: 0.3 }),
      P(0.44, INK, circle(0.92, 2.28, 0.24, 0.2)),
      P(0.46, WHITE, hem(0.72, 1.18, 2.36, 2.3, 4, 0.1, false), { glow: 0.5 }),
      P(0.48, CREAM, smooth([[0.62, 2.2, 1], [0.9, 2.26], [1.2, 2.2, 1], [1.05, 1.96], [0.75, 1.98]]), { pin: [0.55, 2.3], swing: { deg: 12, every: 2.4 }, glow: 0.3 }),
      P(0.52, SAND, `${smooth([[0.15, 2.6], [0.3, 2.95], [0.7, 3.02], [1.0, 2.75], [1.28, 2.56], [1.25, 2.38], [0.8, 2.3], [0.35, 2.3]])}`, { glow: 0.3, ink: [[circle(0.82, 2.7, 0.05), INK], [smooth([[1.14, 2.6], [1.32, 2.58], [1.26, 2.45]]), INK], [circle(0.3, 2.86, 0.12), WINE]] }),
      P(0.58, SAND, limb([[0.42, 1.95], [0.95, 1.85], [1.3, 2.05]], [0.28, 0.2, 0.22]), { pin: [0.42, 1.95], swing: { deg: 14, every: 2.4 }, ink: [0, 1, 2].map((k) => [leaf(1.32, 2.0 + k * 0.05, 0.14, 0.05, 20 + k * 20), INK]) }),
    ],
    hide: [[-1.05, 0, 1.05, 2.2]],
  },
  bear: {
    w: 2.4,
    h: 3.6,
    parts: [
      P(0, NIGHT, circle(0, 0.6, 0.6)),
      P(0.06, CREAM, `${circle(0, 0.6, 0.58)}${slits(0, 0.6, 6, 0.16, 0.48, 0.5)}`, { pin: [0, 0.6], turn: { every: 5 }, glow: 0.6, ink: [[star(0, 0.6, 5, 0.14, 0.06), RED]] }),
      P(0.1, BARK, limb([[-0.2, 1.75], [-0.4, 1.45], [-0.22, 1.2]], [0.42, 0.3, 0.26]), { pin: [-0.2, 1.75], swing: { deg: 11, every: 1.2 } }),
      P(0.12, BARK, limb([[-0.35, 2.45], [-0.8, 2.5], [-0.95, 2.95]], [0.32, 0.26, 0.22]), { id: 'left', pin: [-0.35, 2.45], swing: { deg: 14, every: 1.8 } }),
      P(0.18, BARK, smooth([[-0.45, 2.55], [0, 2.75], [0.45, 2.55], [0.62, 2.0], [0.5, 1.5], [0, 1.35], [-0.5, 1.5], [-0.62, 2.0]]), { ink: [[circle(0, 1.95, 0.36, 0.42), SAND]] }),
      P(0.24, BARK, limb([[0.2, 1.72], [0.42, 1.45], [0.25, 1.2]], [0.42, 0.3, 0.26]), { pin: [0.2, 1.72], swing: { deg: 11, every: 1.2, phase: 3.1 } }),
      P(0.28, RED, `${smooth([[-0.42, 2.62, 1], [0, 2.72], [0.42, 2.62, 1], [0.5, 2.35, 1], [0, 2.42], [-0.5, 2.35, 1]])}${holes(0, 2.52, 5, 0.2, 0.03)}`, { glow: 0.4 }),
      P(0.32, BARK, `${smooth([[-0.36, 2.75], [-0.42, 3.12], [-0.3, 3.2], [-0.2, 3.12], [0.2, 3.12], [0.3, 3.2], [0.42, 3.12], [0.36, 2.75], [0, 2.6]])}`, { id: 'head', pin: [0, 2.7], swing: { deg: 9, every: 1.8 }, ink: [[circle(0.02, 2.82, 0.2, 0.15), SAND], [circle(0.02, 2.9, 0.07, 0.05), INK], [circle(-0.15, 3.02, 0.035), INK], [circle(0.18, 3.02, 0.035), INK]] }),
      P(0.36, GOLD, `${poly([[-0.2, 3.14], [0.2, 3.14], [0, 3.62]])}${circle(0, 3.28, 0.05)}`, { in: 'head', glow: 0.7, ink: [[circle(0, 3.62, 0.07), RED]] }),
      P(0.36, BARK, limb([[0.35, 2.45], [0.8, 2.45], [1.0, 2.9]], [0.32, 0.26, 0.22]), { pin: [0.35, 2.45], swing: { deg: 14, every: 1.8, phase: 3 } }),
    ],
    hide: [[-0.6, 0, 0.6, 2.7]],
  },
  peacock: {
    thin: true,
    w: 6.4,
    h: 5.2,
    parts: [
      // Its fan in five layers, each turning a little against the next.
      ...[[2.95, 17, NIGHT, GOLD, 0], [2.55, 15, TEAL, CREAM, 0.12], [2.1, 13, BLUE, ORANGE, 0.24], [1.65, 11, LEAF, CREAM, 0.36], [1.2, 9, TEAL, GOLD, 0.48]].map(([R, n, c, eye, z], k) =>
        P(z, c, Array.from({ length: n }, (_, i) => {
          const a = (12 + (156 * i) / (n - 1)) * (Math.PI / 180);
          return [Math.cos(a), Math.sin(a), (a * 180) / Math.PI];
        }).reduce((d, [cx, cy, deg]) => d + leaf(cx * 0.2, 1.5 + cy * 0.2, R, 0.62 - k * 0.05, deg), smooth([[-0.7, 1.4], [0, 2.3], [0.7, 1.4], [0, 1.0]])), {
          pin: [0, 1.5],
          swing: { deg: k % 2 ? 4 : -4, every: 5 + k * 0.6 },
          glow: 0.35 + k * 0.1,
          solid: true,
          ink: Array.from({ length: n }, (_, i) => {
            const a = (12 + (156 * i) / (n - 1)) * (Math.PI / 180);
            return [circle(Math.cos(a) * (R - 0.42), 1.5 + Math.sin(a) * (R - 0.42), 0.13), eye];
          }),
        })),
      P(0.6, GOLD, limb([[-0.12, 0.8], [-0.14, 0.05]], 0.07)),
      P(0.6, GOLD, limb([[0.14, 0.8], [0.18, 0.05]], 0.07)),
      P(0.66, BLUE, `${smooth([[-0.45, 1.35], [-0.2, 1.8], [-0.02, 2.4], [0.0, 2.75], [0.2, 2.95], [0.42, 2.8], [0.62, 2.7, 1], [0.4, 2.62], [0.36, 2.2], [0.5, 1.6], [0.35, 0.9], [0, 0.65], [-0.35, 0.85]])}${leaf(0.05, 1.0, 0.6, 0.18, 80)}${leaf(-0.15, 1.05, 0.5, 0.14, 100)}`, { id: 'body', pin: [0, 1.0], swing: { deg: 5, every: 2.8 }, glow: 0.4, ink: [[circle(0.24, 2.8, 0.04), WHITE], [circle(0.25, 2.8, 0.02), INK]] }),
      P(0.62, GOLD, [-24, 0, 24].map((a) => leaf(0.16, 2.92, 0.42, 0.07, 100 + a)).join(''), { in: 'body', solid: true, glow: 0.8 }),
    ],
    hide: [[-0.45, 0, 0.45, 2.6]],
  },
  owl: {
    w: 1.8,
    h: 2.3,
    parts: [
      P(0, BARK, limb([[-0.9, 0.12], [0, 0.2], [0.9, 0.1]], [0.1, 0.18, 0.1])),
      P(0.05, SAND, smooth([[-0.6, 1.9, 1], [0, 1.8], [0.6, 1.9, 1], [0.66, 1.2], [0.4, 0.35], [0, 0.15], [-0.4, 0.35], [-0.66, 1.2]])),
      P(0.12, WHITE, rect(-0.52, 1.2, 0.52, 1.72), { glow: 1 }),
      P(0.15, INK, circle(-0.27, 1.45, 0.11), { slide: { x: 0.08, y: 0, every: 4 } }),
      P(0.15, INK, circle(0.27, 1.45, 0.11), { slide: { x: 0.08, y: 0, every: 4 } }),
      P(0.2, WINE, `${smooth([[-0.72, 2.15, 1], [-0.3, 1.88], [0, 1.94], [0.3, 1.88], [0.72, 2.15, 1], [0.66, 1.5], [0.62, 1.1, 1], [0, 1.02], [-0.62, 1.1, 1], [-0.66, 1.5]])}${circle(-0.27, 1.45, 0.2)}${circle(0.27, 1.45, 0.2)}`),
      P(0.26, GOLD, poly([[-0.1, 1.38], [0.1, 1.38], [0, 1.1]]), { glow: 0.5 }),
      P(0.24, WINE, `${smooth([[-0.6, 1.15, 1], [-0.95, 0.8], [-0.7, 0.2, 1], [-0.4, 0.7]])}${leaf(-0.72, 0.42, 0.5, 0.12, 80)}`, { pin: [-0.55, 1.1], swing: { deg: 10, every: 2.2 } }),
      P(0.24, WINE, `${smooth([[0.6, 1.15, 1], [0.95, 0.8], [0.7, 0.2, 1], [0.4, 0.7]])}${leaf(0.72, 0.42, 0.5, 0.12, 100)}`, { pin: [0.55, 1.1], swing: { deg: -10, every: 2.2 } }),
    ],
  },

  // ---- The players.
  ringmaster: {
    w: 2.4,
    h: 2.5,
    parts: man({
      coat: RED,
      legs: CREAM,
      body: smooth([[-0.1, 1.54, 1], [0.1, 1.54, 1], [0.26, 1.45], [0.2, 1.12], [0.24, 0.9, 1], [0.02, 0.98, 1], [-0.3, 0.42, 1], [-0.42, 0.5, 1], [-0.22, 1.1], [-0.26, 1.45]]),
      dress: [[poly([[-0.07, 1.54], [0.07, 1.54], [0.02, 1.12]]), CREAM], [circle(-0.1, 1.2, 0.03), GOLD], [circle(-0.1, 1.08, 0.03), GOLD], [circle(0.13, 1.2, 0.03), GOLD], [circle(0.13, 1.08, 0.03), GOLD]],
      far: [[-0.18, 1.42], [-0.45, 1.6], [-0.62, 1.95]],
      farMove: { swing: { deg: 12, every: 3 } },
      near: [[0.18, 1.42], [0.52, 1.35], [0.82, 1.55]],
      nearMove: { swing: { deg: 10, every: 2.4, phase: 1 } },
      front: [P(0.2, INK, limb([[0.78, 1.5], [1.1, 1.95], [1.35, 1.7]], [0.045, 0.03, 0.015]), { in: 'near' })],
      beard: [[smooth([[-0.0, 1.64], [0.13, 1.68], [0.3, 1.7, 1], [0.16, 1.62], [0.06, 1.62]]), INK]],
    }),
    hide: [[-0.3, 0, 0.3, 1.8]],
  },
  strongman: {
    w: 3,
    h: 2.8,
    parts: man({
      coat: SAND,
      hat: 'none',
      legs: PLUM,
      sleeve: SKIN,
      body: smooth([[-0.12, 1.54, 1], [0.12, 1.54, 1], [0.4, 1.45], [0.34, 1.15], [0.24, 0.82, 1], [-0.24, 0.82, 1], [-0.34, 1.15], [-0.4, 1.45]]),
      dress: [[smooth([[-0.3, 1.2], [-0.16, 1.45, 1], [-0.08, 1.2], [0.08, 1.2], [0.16, 1.45, 1], [0.3, 1.2], [0.24, 0.83, 1], [-0.24, 0.83, 1]]), PLUM], [rect(-0.25, 0.92, 0.25, 1.02), GOLD]],
      far: [[-0.32, 1.4], [-0.66, 1.62], [-0.6, 2.1]],
      farMove: { slide: { x: 0, y: 0.07, every: 2.6 } },
      near: [[0.32, 1.4], [0.66, 1.62], [0.6, 2.1]],
      nearMove: { slide: { x: 0, y: 0.07, every: 2.6 } },
      front: [P(0.27, INK, `${rect(-1.0, 2.12, 1.0, 2.19)}`, { slide: { x: 0, y: 0.09, every: 2.6 } }), ...[-1, 1].map((s) => P(0.31, NIGHT, `${circle(s * 1.05, 2.15, 0.36)}${star(s * 1.05, 2.15, 6, 0.2, 0.09)}`, { slide: { x: 0, y: 0.09, every: 2.6 }, glow: 0.3 }))],
      beard: [[smooth([[-0.02, 1.64], [0.13, 1.69], [0.27, 1.74, 1], [0.18, 1.62], [0.04, 1.6]]), WINE], [smooth([[-0.13, 1.8], [-0.02, 1.87], [0.1, 1.83], [0.02, 1.8]]), WINE]],
      nod: { deg: 4, every: 1.3 },
    }),
    hide: [[-0.4, 0, 0.4, 1.8]],
  },
  juggler: {
    w: 2.2,
    h: 3.2,
    parts: man({
      coat: TEAL,
      legs: GOLD,
      hatColor: WINE,
      hat: 'wide',
      far: [[-0.18, 1.42], [-0.5, 1.3], [-0.62, 1.62]],
      farMove: { swing: { deg: 16, every: 0.9 } },
      near: [[0.18, 1.42], [0.5, 1.3], [0.62, 1.62]],
      nearMove: { swing: { deg: 16, every: 0.9, phase: 3.1 } },
      behind: [P(0.05, CREAM, [0, 1, 2, 3, 4].map((k) => circle(Math.cos((k / 5) * TAU) * 0.82, 2.22 + Math.sin((k / 5) * TAU) * 0.82, 0.13)).join(''), { solid: true, pin: [0, 2.22], turn: { every: 2.8 }, glow: 0.9, ink: [0, 1, 2, 3, 4].map((k) => [circle(Math.cos((k / 5) * TAU) * 0.82, 2.22 + Math.sin((k / 5) * TAU) * 0.82, 0.07), [RED, TEAL, ORANGE, BLUE, WINE][k]]) })],
    }),
    hide: [[-0.3, 0, 0.3, 1.8]],
  },
  fiddler: {
    w: 1.8,
    h: 2.3,
    parts: man({
      coat: NIGHT,
      legs: BARK,
      hat: 'wide',
      hatColor: BARK,
      far: [[-0.16, 1.42], [0.1, 1.3], [0.34, 1.44]],
      farMove: {},
      near: [[0.18, 1.42], [0.34, 1.1], [0.2, 1.42]],
      nearMove: { swing: { deg: 12, every: 0.7 } },
      over: [P(0.16, ORANGE, `${smooth([[0.12, 1.4], [0.2, 1.54], [0.32, 1.5], [0.42, 1.6], [0.52, 1.52], [0.44, 1.4], [0.3, 1.36], [0.2, 1.32]])}${circle(0.32, 1.45, 0.03)}`, { glow: 0.4 }), P(0.2, INK, limb([[0.5, 1.55], [0.82, 1.68]], [0.05, 0.04]))],
      front: [P(0.26, CREAM, limb([[0.0, 1.62], [0.62, 1.32]], 0.025), { slide: { x: 0.16, y: -0.08, every: 0.7 } })],
      nod: { deg: 8, every: 1.4 },
      nearLegMove: { pin: [0.08, 0.92], swing: { deg: 5, every: 0.7 } },
    }),
    hide: [[-0.3, 0, 0.3, 1.8]],
  },
  drummer: {
    w: 2,
    h: 2.4,
    parts: man({
      coat: ORANGE,
      legs: NIGHT,
      hatColor: NIGHT,
      far: [[-0.18, 1.42], [-0.44, 1.2], [-0.3, 1.05]],
      farMove: { swing: { deg: 15, every: 0.7 } },
      near: [[0.18, 1.42], [0.52, 1.25], [0.4, 1.0]],
      nearMove: { swing: { deg: 15, every: 0.7, phase: 3.1 } },
      over: [P(0.17, CREAM, `${circle(0.05, 0.82, 0.42)}${star(0.05, 0.82, 8, 0.2, 0.09)}${holes(0.05, 0.82, 12, 0.32, 0.028)}`, { glow: 0.8 }), P(0.14, RED, `${gear(0.05, 0.82, 0.52, 14, 0.06)}`, { glow: 0.4 })],
    }),
    hide: [[-0.4, 0, 0.4, 1.8]],
  },
  dancer: {
    w: 2,
    h: 2.3,
    parts: [
      P(0, SKIN, limb([[-0.05, 1.0], [-0.1, 0.5], [-0.06, 0.06]], [0.18, 0.13, 0.08]), { ink: [[smooth([[-0.12, 0.12], [0.0, 0.14], [0.12, -0.02, 1], [-0.12, -0.02, 1]]), WINE]] }),
      P(0.04, SKIN, limb([[0.05, 1.0], [0.42, 0.72], [0.86, 0.84]], [0.18, 0.13, 0.07]), { pin: [0.05, 1.0], swing: { deg: 26, every: 1.4 }, ink: [[circle(0.9, 0.86, 0.08), WINE]] }),
      P(0.08, WINE, petals(0, 0.98, 14, 0.78, 0.62, 100), { pin: [0, 1.0], swing: { deg: 12, every: 1.4 }, glow: 0.3 }),
      P(0.14, CREAM, petals(0, 0.98, 12, 0.66, 0.52, 80), { pin: [0, 1.0], swing: { deg: -12, every: 1.4 }, glow: 0.5 }),
      P(0.2, RED, `${petals(0, 0.98, 11, 0.55, 0.42, 90)}${holes(0, 0.98, 11, 0.4, 0.035)}`, { pin: [0, 1.0], swing: { deg: 12, every: 1.4 }, glow: 0.5 }),
      P(0.24, RED, smooth([[-0.13, 1.45], [0, 1.4, 1], [0.13, 1.45], [0.15, 1.3], [0.1, 1.1], [0.14, 0.95, 1], [-0.14, 0.95, 1], [-0.1, 1.1], [-0.15, 1.3]]), { glow: 0.3 }),
      P(0.22, SKIN, limb([[-0.14, 1.42], [-0.46, 1.6], [-0.4, 1.98]], [0.11, 0.09, 0.06]), { pin: [-0.14, 1.42], swing: { deg: 14, every: 1.4 } }),
      P(0.22, SKIN, limb([[0.14, 1.42], [0.46, 1.6], [0.4, 1.98]], [0.11, 0.09, 0.06]), { pin: [0.14, 1.42], swing: { deg: -14, every: 1.4 } }),
      P(0.28, SKIN, smooth([[-0.05, 1.42, 1], [0.05, 1.42, 1], [0.06, 1.52], [0.13, 1.58], [0.17, 1.66], [0.12, 1.7], [0.08, 1.8], [-0.08, 1.8], [-0.12, 1.66], [-0.06, 1.54]]), { id: 'head', pin: [0, 1.45], swing: { deg: 9, every: 2.8 }, ink: [[circle(0.07, 1.69, 0.016), INK], [circle(0.12, 1.6, 0.02), RED], [smooth([[-0.16, 1.62], [-0.12, 1.82], [0.05, 1.86], [0.11, 1.76], [-0.02, 1.76], [-0.06, 1.62]]), INK]] }),
      P(0.32, GOLD, [70, 90, 110].map((a) => leaf(-0.02, 1.82, 0.34, 0.1, a)).join(''), { solid: true, in: 'head', glow: 0.7 }),
    ],
    hide: [[-0.4, 0, 0.4, 1.7]],
  },
  // On a bar between two ropes, 5 m from the hook: its foot is the hook.
  acrobat: {
    w: 6,
    h: 6.6,
    hang: true,
    parts: [
      P(0, SAND, `${rect(-0.5, -5, -0.45, 0)}${rect(0.45, -5, 0.5, 0)}${rect(-0.62, -5.06, 0.62, -4.96)}`, { id: 'swing', solid: true, pin: [0, 0], swing: { deg: 24, every: 4.6 } }),
      P(0.06, WINE, limb([[-0.1, -4.4], [0.3, -4.65], [0.12, -5.1]], [0.2, 0.16, 0.11]), { in: 'swing' }),
      P(0.1, RED, smooth([[-0.16, -4.4], [0.1, -4.36], [0.16, -4.0], [0.12, -3.7], [-0.12, -3.7], [-0.2, -4.0]]), { in: 'swing', ink: [[star(-0.02, -4.02, 5, 0.1, 0.045), CREAM]], glow: 0.3 }),
      P(0.13, SKIN, smooth([[-0.05, -3.72, 1], [0.05, -3.72, 1], [0.13, -3.55], [0.08, -3.36], [-0.08, -3.36], [-0.12, -3.52]]), { in: 'swing', pin: [0, -3.7], swing: { deg: 14, every: 2.3 }, ink: [[circle(0.06, -3.52, 0.018), INK], [smooth([[-0.13, -3.5], [-0.08, -3.34], [0.09, -3.36], [0, -3.44]]), BARK]] }),
      P(0.15, SKIN, limb([[-0.1, -3.78], [-0.45, -3.7], [-0.47, -3.3]], [0.11, 0.09, 0.07]), { in: 'swing' }),
      P(0.15, SKIN, limb([[0.1, -3.78], [0.45, -3.7], [0.47, -3.3]], [0.11, 0.09, 0.07]), { in: 'swing' }),
      P(0.18, WINE, limb([[0.05, -4.42], [0.62, -4.52], [1.1, -4.3]], [0.21, 0.16, 0.08]), { in: 'swing', pin: [0.05, -4.42], swing: { deg: 13, every: 2.3 } }),
    ],
  },
  walker: {
    w: 3,
    h: 2.4,
    parts: [
      ...man({
        coat: CREAM,
        legs: RED,
        hat: 'none',
        sleeve: CREAM,
        far: [[-0.18, 1.42], [-0.55, 1.5], [-0.92, 1.42]],
        near: [[0.18, 1.42], [0.5, 1.56], [0.78, 1.74]],
        nearMove: { swing: { deg: 8, every: 3 } },
        farMove: { swing: { deg: -8, every: 3 } },
        farLeg: [[-0.06, 0.92], [-0.24, 0.5], [-0.42, 0.1]],
        nearLeg: [[0.06, 0.92], [0.22, 0.52], [0.28, 0.08]],
        front: [
          P(0.18, INK, limb([[0.78, 1.7], [0.86, 2.2]], 0.03), { in: 'near' }),
          P(0.2, TEAL, `${hem(0.28, 1.44, 2.3, 2.16, 6, 0.1)}`, { in: 'near', glow: 0.5 }),
          P(0.24, RED, `${smooth([[0.28, 2.2, 1], [0.44, 2.5], [0.86, 2.66], [1.28, 2.5], [1.44, 2.2, 1]])}${leaf(0.86, 2.24, 0.34, 0.1, 90)}${leaf(0.6, 2.24, 0.3, 0.1, 80)}${leaf(1.12, 2.24, 0.3, 0.1, 100)}`, { in: 'near', glow: 0.6 }),
        ],
      }),
    ],
  },

  // ---- Paper gunmen: they snap up when he comes near, and go down when he shoots them. They do no harm.
  'card-gunman': {
    w: 1.4,
    h: 2.05,
    parts: man({ coat: BARK, legs: NIGHT, hat: 'wide', near: [[0.16, 1.4], [0.42, 1.36], [0.68, 1.42]], nearMove: { swing: { deg: 7, every: 1.1 } }, front: [P(0.27, INK, smooth([[0.64, 1.36, 1], [0.7, 1.5, 1], [1.02, 1.5, 1], [1.02, 1.44, 1], [0.76, 1.42]]), { in: 'near' })] }),
    hit: [[-0.27, 0, 0.27, 2.0]],
  },
  'card-rifleman': {
    w: 1.6,
    h: 2.05,
    parts: man({ coat: PINE, legs: BARK, hat: 'wide', hatColor: BARK, band: GOLD, near: [[0.16, 1.4], [0.38, 1.2], [0.5, 1.38]], nearMove: { swing: { deg: 5, every: 1.3 } }, far: [[-0.14, 1.42], [0.2, 1.3], [0.62, 1.42]], farMove: { swing: { deg: 5, every: 1.3 } }, over: [P(0.18, INK, `${poly([[0.0, 1.4], [0.06, 1.5], [0.4, 1.48], [1.15, 1.52], [1.15, 1.47], [0.42, 1.41], [0.1, 1.3]])}`)] }),
    hit: [[-0.27, 0, 0.27, 2.0]],
  },
  // The ringmaster's own likeness, for his last trick.
  'card-quill': {
    w: 2.2,
    h: 2.4,
    parts: man({
      coat: WINE,
      legs: CREAM,
      band: GOLD,
      dress: [[poly([[-0.07, 1.54], [0.07, 1.54], [0.02, 1.12]]), CREAM], [rect(-0.225, 0.93, 0.225, 1.0), GOLD], [circle(-0.12, 1.2, 0.03), GOLD], [circle(0.13, 1.2, 0.03), GOLD]],
      far: [[-0.18, 1.42], [-0.5, 1.5], [-0.66, 1.84]],
      farMove: { swing: { deg: 14, every: 1.7 } },
      near: [[0.16, 1.4], [0.42, 1.36], [0.68, 1.42]],
      nearMove: { swing: { deg: 7, every: 1.1 } },
      front: [P(0.27, INK, smooth([[0.64, 1.36, 1], [0.7, 1.5, 1], [1.02, 1.5, 1], [1.02, 1.44, 1], [0.76, 1.42]]), { in: 'near' })],
      beard: [[smooth([[-0.0, 1.64], [0.13, 1.68], [0.3, 1.72, 1], [0.16, 1.62], [0.06, 1.62]]), INK]],
    }),
    hit: [[-0.27, 0, 0.27, 2.1]],
    hide: [[-0.27, 0, 0.27, 1.9]],
  },
  // A man's shadow on a lit screen. The game puts one wherever a real man stands behind it; the clockwork has some too.
  shade: {
    flat: true,
    w: 1.6,
    h: 2.05,
    shadow: true,
    parts: [
      P(0, INK, limb([[-0.08, 0.95], [-0.2, 0.5], [-0.2, 0.04]], [0.2, 0.17, 0.13])),
      P(0.004, INK, limb([[0.08, 0.95], [0.18, 0.5], [0.22, 0.04]], [0.2, 0.17, 0.13])),
      P(0.008, INK, smooth([[-0.1, 1.54, 1], [0.1, 1.54, 1], [0.25, 1.45], [0.21, 1.15], [0.26, 0.76, 1], [-0.26, 0.76, 1], [-0.21, 1.15], [-0.25, 1.45]])),
      P(0.012, INK, smooth([[-0.06, 1.5, 1], [0.06, 1.5, 1], [0.13, 1.6], [0.18, 1.69], [0.12, 1.82], [-0.02, 1.86], [-0.13, 1.8], [-0.12, 1.62]]), { pin: [0, 1.52], swing: { deg: 5, every: 2.3 } }),
      P(0.016, INK, smooth([[-0.32, 1.86], [-0.13, 1.83, 1], [-0.12, 2.02], [0, 2.04], [0.11, 2.0], [0.12, 1.83, 1], [0.32, 1.84], [0, 1.77]]), { pin: [0, 1.52], swing: { deg: 5, every: 2.3 } }),
      P(0.02, INK, limb([[0.14, 1.4], [0.44, 1.32], [0.74, 1.42]], [0.16, 0.14, 0.09]), { id: 'arm', pin: [0.14, 1.4], swing: { deg: 6, every: 1.7 } }),
      P(0.024, INK, poly([[0.68, 1.36], [0.74, 1.51], [1.06, 1.51], [1.06, 1.45], [0.78, 1.42]]), { in: 'arm' }),
      P(0.028, INK, limb([[-0.14, 1.4], [-0.36, 1.16], [-0.3, 0.9]], [0.15, 0.13, 0.09])),
    ],
    hit: [[-0.27, 0, 0.27, 2.0]],
  },

  // ---- The shooting gallery's targets: they run on a rail, and fall.
  duck: {
    w: 0.7,
    h: 0.6,
    parts: [
      P(0, GOLD, `${smooth([[-0.34, 0.3, 1], [-0.2, 0.26], [0.02, 0.28], [0.1, 0.42], [0.12, 0.54], [0.22, 0.58], [0.3, 0.5], [0.42, 0.46, 1], [0.3, 0.42], [0.28, 0.3], [0.26, 0.12], [0.1, 0.02, 1], [-0.16, 0.02, 1], [-0.3, 0.14]])}`, { glow: 0.8, ink: [[circle(0.22, 0.5, 0.02), INK], [poly([[0.3, 0.5], [0.42, 0.46], [0.3, 0.43]]), ORANGE]] }),
      P(0.04, ORANGE, `${smooth([[-0.24, 0.26, 1], [0, 0.26], [0.12, 0.18], [-0.02, 0.09], [-0.2, 0.14]])}${leaf(-0.16, 0.18, 0.2, 0.05, 0)}`, { pin: [0.08, 0.2], swing: { deg: 16, every: 0.6 }, glow: 0.8 }),
    ],
    hit: [[-0.3, 0, 0.36, 0.6]],
  },
  hare: {
    w: 0.8,
    h: 0.75,
    parts: [
      P(0, SAND, `${smooth([[-0.36, 0.22], [-0.26, 0.4], [0, 0.44], [0.16, 0.4], [0.3, 0.42], [0.38, 0.32], [0.3, 0.24], [0.22, 0.1], [0.3, 0.02, 1], [0.12, 0.02, 1], [0, 0.12], [-0.2, 0.02, 1], [-0.36, 0.04, 1]])}`, { glow: 0.7, ink: [[circle(0.28, 0.35, 0.02), INK], [circle(-0.36, 0.26, 0.05), WHITE]] }),
      P(0.03, CREAM, smooth([[0.12, 0.38, 1], [-0.02, 0.6], [0.02, 0.76], [0.14, 0.62], [0.2, 0.4, 1]]), { pin: [0.16, 0.4], swing: { deg: 13, every: 0.7 }, glow: 0.7 }),
    ],
    hit: [[-0.34, 0, 0.36, 0.7]],
  },
  buffalo: {
    w: 1.3,
    h: 0.95,
    parts: [
      P(0, BARK, smooth([[-0.56, 0.36], [-0.5, 0.62], [-0.2, 0.7], [0.12, 0.9], [0.36, 0.78], [0.42, 0.5], [0.34, 0.02, 1], [0.2, 0.02, 1], [0.14, 0.28], [-0.24, 0.3], [-0.32, 0.02, 1], [-0.46, 0.02, 1]]), { glow: 0.5 }),
      P(0.05, INK, `${smooth([[0.2, 0.62], [0.4, 0.66], [0.62, 0.5], [0.58, 0.26], [0.42, 0.14], [0.28, 0.32]])}`, { pin: [0.3, 0.55], swing: { deg: 12, every: 1.6 }, glow: 0.4, ink: [[circle(0.48, 0.44, 0.025), GOLD], [limb([[0.4, 0.6], [0.52, 0.72]], [0.06, 0.02]), CREAM]] }),
    ],
    hit: [[-0.5, 0, 0.6, 0.85]],
  },
  bullseye: {
    w: 0.9,
    h: 1.2,
    parts: [
      P(0, BARK, rect(-0.04, 0, 0.04, 0.5)),
      P(0.02, CREAM, `${gear(0, 0.76, 0.42, 16, 0.05)}`, { pin: [0, 0.76], turn: { every: 8 }, glow: 1, ink: [[circle(0, 0.76, 0.3), RED], [circle(0, 0.76, 0.19), CREAM], [circle(0, 0.76, 0.09), RED]] }),
    ],
    hit: [[-0.42, 0.3, 0.42, 1.18]],
  },

  // ---- The paper theatre and the sky over it.
  'sea-back': { fine: 0.12, w: 9, h: 1.7, parts: [P(0, NIGHT, `${sea(-5, 5, 0, 1.15, 6, 0.5)}${Array.from({ length: 7 }, (_, i) => leaf(-3.4 + i * 1.1, 0.6, 0.7, 0.12, 0)).join('')}`, { slide: { x: 0.55, y: 0.07, every: 5 }, glow: 0.45 })], hide: [[-4.4, 0, 4.4, 1.25]] },
  'sea-mid': { fine: 0.12, w: 9, h: 1.4, parts: [P(0, BLUE, `${sea(-5, 5, 0, 0.82, 7, 0.46)}${Array.from({ length: 7 }, (_, i) => leaf(-3.7 + i * 1.1, 0.4, 0.6, 0.11, 0)).join('')}`, { slide: { x: -0.55, y: 0.06, every: 4.2, phase: 1 }, glow: 0.6 })], hide: [[-4.4, 0, 4.4, 0.95]] },
  'sea-front': { fine: 0.12, w: 9, h: 1.1, parts: [P(0, TEAL, `${sea(-5, 5, 0, 0.5, 8, 0.42)}${Array.from({ length: 8 }, (_, i) => leaf(-3.8 + i * 1.02, 0.22, 0.5, 0.1, 0)).join('')}`, { slide: { x: 0.5, y: 0.05, every: 3.6, phase: 2 }, glow: 0.8 })], hide: [[-4.4, 0, 4.4, 0.62]] },
  ship: {
    w: 3.4,
    h: 3.8,
    hide: [[-1.4, 0, 1.4, 1.1]],
    hit: [],
    parts: [
      P(0.1, WINE, `${smooth([[-1.6, 1.15, 1], [-1.2, 0.95], [1.1, 0.95], [1.75, 1.25, 1], [1.3, 0.25], [0.9, 0.0, 1], [-1.0, 0.0, 1], [-1.35, 0.3]])}${circle(-0.8, 0.55, 0.1)}${circle(-0.3, 0.52, 0.1)}${circle(0.2, 0.52, 0.1)}${circle(0.7, 0.55, 0.1)}`, { id: 'hull', pin: [0, 0], swing: { deg: 7, every: 4.4 }, glow: 0.4 }),
      P(0.04, GOLD, rect(-1.0, 0.35, 0.9, 0.75), { in: 'hull', glow: 1 }),
      P(0.02, BARK, `${rect(-0.55, 0.9, -0.47, 3.4)}${rect(0.55, 0.9, 0.63, 3.0)}`, { solid: true, in: 'hull' }),
      P(0.14, CREAM, `${smooth([[-1.15, 1.35, 1], [-0.6, 1.45], [0.12, 1.3, 1], [0.0, 2.0], [-0.1, 2.4, 1], [-0.5, 2.5], [-1.0, 2.4, 1], [-0.98, 1.9]])}${star(-0.5, 1.95, 8, 0.24, 0.11)}`, { in: 'hull', pin: [-0.5, 1.9], swing: { deg: 3, every: 2.2 }, glow: 0.7 }),
      P(0.12, SAND, smooth([[-0.95, 2.5, 1], [-0.5, 2.58], [-0.1, 2.48, 1], [-0.2, 3.1, 1], [-0.5, 3.16], [-0.84, 3.1, 1]]), { in: 'hull', glow: 0.7 }),
      P(0.16, CREAM, smooth([[0.18, 1.3, 1], [0.6, 1.4], [1.12, 1.32, 1], [1.0, 2.2, 1], [0.6, 2.28], [0.26, 2.2, 1]]), { in: 'hull', glow: 0.7 }),
      P(0.18, RED, poly([[-0.51, 3.4], [-0.51, 3.75], [0.0, 3.58]]), { in: 'hull', pin: [-0.51, 3.58], swing: { deg: 14, every: 0.8 }, glow: 0.6 }),
    ],
  },
  whale: {
    w: 3.2,
    h: 2.4,
    parts: [
      P(0, MIST, [70, 90, 110].map((a) => leaf(0.75, 1.15, 0.95, 0.2, a)).join(''), { id: 'spout', solid: true, slide: { x: 0, y: 0.35, every: 3 }, glow: 0.8 }),
      P(0.06, SLATE, `${smooth([[-1.0, 0.7], [-1.35, 1.1], [-1.75, 1.35, 1], [-1.4, 1.4], [-1.25, 1.65, 1], [-1.0, 1.15], [-0.5, 0.95], [0.2, 1.2], [0.9, 1.15], [1.45, 0.7], [1.4, 0.2], [0.8, -0.2], [-0.2, -0.2], [-0.8, 0.2]])}${leaf(0.1, 0.1, 1.1, 0.12, 8)}${leaf(0.1, -0.05, 0.9, 0.1, 6)}`, { pin: [0, 0], swing: { deg: 11, every: 6 }, slide: { x: 0, y: 0.3, every: 6 }, glow: 0.4, ink: [[circle(0.95, 0.62, 0.07), CREAM], [circle(0.97, 0.62, 0.035), INK]] }),
    ],
  },
  moon: {
    w: 3,
    h: 3,
    hang: true,
    parts: [
      P(0, GOLD, `${star(0, 0, 24, 1.5, 1.2)}`, { pin: [0, 0], turn: { every: 40 }, glow: 0.7 }),
      P(0.1, CREAM, `${smooth([[0.35, 1.08, 1], [-0.35, 1.05], [-0.95, 0.5], [-0.95, -0.5], [-0.35, -1.05], [0.35, -1.08, 1], [-0.05, -0.65], [-0.02, -0.38], [0.2, -0.3], [0.04, -0.2], [0.12, -0.1], [0.42, 0.06, 1], [0.1, 0.28], [0.02, 0.6]])}${smooth([[-0.42, 0.24, 1], [-0.22, 0.34], [-0.04, 0.24, 1], [-0.22, 0.16]])}`, { glow: 1 }),
      P(0.06, INK, circle(-0.22, 0.24, 0.07), { slide: { x: 0.08, y: 0, every: 5 } }),
      P(0.16, ROSE, circle(-0.4, -0.14, 0.13), { glow: 0.8 }),
    ],
  },
  sun: {
    thin: true,
    w: 3.4,
    h: 3.4,
    hang: true,
    parts: [
      P(0, WINE, star(0, 0, 16, 1.75, 1.1), { pin: [0, 0], turn: { every: 36 }, glow: 0.5 }),
      P(0.08, ORANGE, petals(0, 0, 16, 1.42, 1.0, 101), { pin: [0, 0], turn: { every: -30 }, glow: 0.7 }),
      P(0.16, GOLD, `${gear(0, 0, 1.0, 24, 0.08)}${holes(0, 0, 24, 0.85, 0.03)}`, { glow: 0.95 }),
      P(0.22, CREAM, `${circle(0, 0, 0.74)}${smooth([[-0.42, 0.16, 1], [-0.26, 0.28], [-0.1, 0.16, 1], [-0.26, 0.1]])}${smooth([[0.1, 0.16, 1], [0.26, 0.28], [0.42, 0.16, 1], [0.26, 0.1]])}${smooth([[-0.32, -0.26, 1], [0, -0.38], [0.32, -0.26, 1], [0, -0.5]])}`, { glow: 1, ink: [[limb([[0.02, 0.2], [0.08, -0.1], [-0.03, -0.12]], [0.05, 0.05, 0.03]), ORANGE], [circle(-0.45, -0.12, 0.1), ROSE], [circle(0.45, -0.12, 0.1), ROSE]] }),
    ],
  },
  star: { w: 1, h: 1, hang: true, parts: [P(0, GOLD, `${star(0, 0, 8, 0.5, 0.2)}${circle(0, 0, 0.08)}`, { pin: [0, 0], turn: { every: 14 }, glow: 1 }), P(0.05, WHITE, star(0, 0, 4, 0.4, 0.09), { pin: [0, 0], turn: { every: -9 }, glow: 1 })] },
  cloud: {
    w: 3.4,
    h: 1.4,
    hang: true,
    parts: [
      P(0, BLUE, smooth([[-1.6, -0.3, 1], [-1.75, 0.1], [-1.2, 0.35], [-0.8, 0.75], [-0.1, 0.6], [0.5, 0.85], [1.0, 0.4], [1.6, 0.3], [1.7, -0.3, 1]]), { slide: { x: 0.22, y: 0, every: 9 }, glow: 0.35 }),
      P(0.1, MIST, `${smooth([[-1.2, -0.45, 1], [-1.35, -0.1], [-0.8, 0.1], [-0.45, 0.42], [0.15, 0.25], [0.65, 0.4], [1.0, 0.02], [1.4, -0.08], [1.4, -0.45, 1]])}${leaf(-0.7, -0.22, 1.2, 0.12, 0)}`, { slide: { x: -0.2, y: 0, every: 7 }, glow: 0.55 }),
    ],
  },
  // Hills for the gallery's rows, the teeth of card along a stall's front, and the carousel's skirt.
  'hill-front': { fine: 0.2, w: 9, h: 1.3, parts: [P(0, LEAF, `${sea(-5, 5, 0, 0.6, 4, 0.5)}${Array.from({ length: 9 }, (_, i) => leaf(-4.2 + i * 1.05, 0.36, 0.5, 0.12, 90)).join('')}`, { slide: { x: 0.2, y: 0, every: 6 }, glow: 0.7 })] },
  'hill-back': { fine: 0.2, w: 9, h: 1.3, parts: [P(0, ORANGE, `${sea(-5, 5, 0, 0.6, 3, 0.6)}${Array.from({ length: 8 }, (_, i) => leaf(-4.0 + i * 1.12, 0.32, 0.5, 0.16, 0)).join('')}`, { slide: { x: -0.2, y: 0, every: 7 }, glow: 0.6 })] },
  valance: {
    w: 6,
    h: 0.9,
    hang: true,
    parts: [
      P(0, GOLD, hem(-3.05, 3.05, 0, -0.62, 10, 0.28), { slide: { x: 0.05, y: 0, every: 3.4 }, glow: 0.7 }),
      P(0.07, RED, `${hem(-3.0, 3.0, 0.04, -0.4, 9, 0.24)}${Array.from({ length: 9 }, (_, i) => star(-2.67 + i * 0.667, -0.26, 5, 0.12, 0.05)).join('')}`, { slide: { x: -0.05, y: 0, every: 2.9 }, glow: 0.8 }),
      P(0.13, CREAM, `${rect(-3.08, 0, 3.08, 0.16)}${holes(0, 0.08, 1, 0, 0.03)}`, { glow: 0.8 }),
    ],
  },
  // The ring's kerb, a piece of it.
  kerb: {
    thin: true,
    w: 2.1,
    h: 0.5,
    parts: [
      P(0, GOLD, rect(-0.98, 0, 0.98, 0.42), { glow: 0.6 }),
      P(0.05, RED, `${sea(-0.98, 0.98, 0, 0.44, 4, 0.08)}${star(-0.5, 0.22, 5, 0.13, 0.055)}${star(0, 0.22, 5, 0.13, 0.055)}${star(0.5, 0.22, 5, 0.13, 0.055)}`, { glow: 0.5 }),
    ],
  },
  rim: {
    w: 2.12,
    h: 0.95,
    parts: [
      P(0, GOLD, rect(-1.06, 0, 1.06, 0.8), { glow: 0.7 }),
      P(0.06, WINE, `${sea(-1.06, 1.06, 0, 0.78, 3, 0.16)}${star(0, 0.42, 8, 0.24, 0.1)}${leaf(-0.6, 0.42, 0.5, 0.2, 90)}${leaf(0.6, 0.42, 0.5, 0.2, 90)}`, { glow: 0.5 }),
    ],
  },
  // The proscenium: a frame of card 10 m wide before the paper theatre, and its curtain drawn up to the sides.
  stage: {
    w: 11,
    h: 7.6,
    parts: [
      P(0, WINE, `${smooth([[-4.7, 5.9, 1], [-2.4, 5.9, 1], [-2.9, 4.6], [-3.7, 3.2], [-4.0, 1.4, 1], [-4.7, 1.4, 1]])}${leaf(-4.2, 2.2, 1.6, 0.16, 84)}${leaf(-3.8, 3.4, 1.7, 0.18, 72)}`, { pin: [-4.6, 6], swing: { deg: 1.6, every: 6 }, glow: 0.5 }),
      P(0, WINE, `${smooth([[4.7, 5.9, 1], [2.4, 5.9, 1], [2.9, 4.6], [3.7, 3.2], [4.0, 1.4, 1], [4.7, 1.4, 1]])}${leaf(4.2, 2.2, 1.6, 0.16, 96)}${leaf(3.8, 3.4, 1.7, 0.18, 108)}`, { pin: [4.6, 6], swing: { deg: -1.6, every: 6 }, glow: 0.5 }),
      P(0.16, RED, `${hem(-4.8, 4.8, 6.0, 5.2, 9, 0.5)}${Array.from({ length: 9 }, (_, i) => star(-4.27 + i * 1.067, 5.35, 5, 0.17, 0.07)).join('')}`, { slide: { x: 0, y: 0.05, every: 4 }, glow: 0.7 }),
      P(0.3, SAND, `${poly([[-5.5, 0], [5.5, 0], [5.5, 6.2], [4.6, 6.7], [2.2, 6.6], [1.2, 7.3], [-1.2, 7.3], [-2.2, 6.6], [-4.6, 6.7], [-5.5, 6.2]])}${poly([[-4.55, 0.95], [-4.55, 5.5], [4.55, 5.5], [4.55, 0.95]])}${Array.from({ length: 7 }, (_, i) => [-1, 1].map((s) => leaf(s * 5.03, 1.05 + i * 0.66, 0.5, 0.3, 90)).join('')).join('')}${Array.from({ length: 11 }, (_, i) => leaf(-4.0 + i * 0.75, 5.85, 0.45, 0.24, 0)).join('')}`, { glow: 0.55 }),
      P(0.38, GOLD, `${star(0, 6.75, 16, 0.62, 0.42)}${circle(0, 6.75, 0.2)}`, { pin: [0, 6.75], turn: { every: 24 }, glow: 0.9 }),
      P(0.36, WINE, `${rect(-5.6, 0, 5.6, 0.95)}${Array.from({ length: 13 }, (_, i) => star(-4.8 + i * 0.8, 0.48, 4, 0.26, 0.09)).join('')}`, { glow: 0.7 }),
      P(0.44, GOLD, `${rect(-5.75, 0.9, 5.75, 1.04)}`, { glow: 0.9 }),
    ],
    hide: [[-5.5, 0.95, -4.55, 6.2], [4.55, 0.95, 5.5, 6.2]],
  },

  // ---- What stands and hangs about.
  'tree-red': tree(WINE, RED, ORANGE),
  'tree-gold': tree(BARK, ORANGE, GOLD),
  'tree-night': tree(NIGHT, PINE, TEAL),
  cactus: {
    w: 1.8,
    h: 2.6,
    parts: [
      P(0, PINE, limb([[0.1, 1.1], [0.66, 1.15], [0.68, 1.9]], [0.24, 0.26, 0.22]), { pin: [0.1, 1.1], swing: { deg: 3, every: 3.6 }, ink: [[petals(0.68, 2.04, 6, 0.14, 0.08), ROSE]] }),
      P(0.06, LEAF, `${limb([[0, 0.05], [0, 1.4], [0, 2.4]], [0.42, 0.46, 0.34])}${[0.4, 0.8, 1.2, 1.6, 2.0].map((y) => `${leaf(-0.1, y, 0.22, 0.05, 90)}${leaf(0.1, y + 0.16, 0.22, 0.05, 90)}`).join('')}`, { glow: 0.1, ink: [[petals(0, 2.56, 7, 0.17, 0.1), RED]] }),
      P(0.12, PINE, limb([[-0.1, 0.85], [-0.6, 0.9], [-0.62, 1.5]], [0.24, 0.26, 0.22]), { pin: [-0.1, 0.85], swing: { deg: -3, every: 3.6 } }),
    ],
    hide: [[-0.2, 0, 0.2, 2.2]],
  },
  bunting: bunting(8, 13, 0.7),
  'bunting-long': bunting(14, 22, 1.3),
  // The fence round the grounds, 4 m a panel: two cards, the back one glowing through the front one's cuts.
  fence: {
    flat: true, // nobody comes behind it
    thin: true,
    w: 4,
    h: 2.7,
    parts: [
      P(0, ORANGE, rect(-1.98, 0.1, 1.98, 2.1), { glow: 0.5 }),
      P(0.09, NIGHT, `${poly([[-2, 0], [2, 0], [2, 2.2], [1.5, 2.6], [1, 2.2], [0.5, 2.6], [0, 2.2], [-0.5, 2.6], [-1, 2.2], [-1.5, 2.6], [-2, 2.2]])}${[-1.5, -0.5, 0.5, 1.5].map((x, i) => (i % 2 ? `${petals(x, 1.35, 6, 0.34, 0.12)}${leaf(x, 0.9, 0.62, 0.13, -90)}` : `${star(x, 1.35, 8, 0.36, 0.14)}${leaf(x, 0.9, 0.62, 0.13, -90)}`)).join('')}${[-1, 0, 1].map((x) => `${circle(x, 1.8, 0.09)}${leaf(x, 0.35, 0.9, 0.12, 90)}`).join('')}`, { glow: 0.06 }),
    ],
    hide: [[-2, 0, 2, 2.4]],
  },
  lantern: {
    w: 0.7,
    h: 1,
    hang: true,
    parts: [
      P(0, WHITE, circle(0, -0.5, 0.27, 0.33), { pin: [0, 0], swing: { deg: 5, every: 3 }, glow: 1 }),
      P(0.05, RED, `${smooth([[-0.1, -0.12, 1], [0.1, -0.12, 1], [0.33, -0.36], [0.33, -0.66], [0.1, -0.9, 1], [-0.1, -0.9, 1], [-0.33, -0.66], [-0.33, -0.36]])}${[-0.17, 0, 0.17].map((x) => leaf(x * 0.8, -0.76, 0.5, 0.11, 90 - x * 40)).join('')}`, { pin: [0, 0], swing: { deg: 5, every: 3 }, glow: 0.7 }),
      P(0.07, GOLD, `${rect(-0.12, -0.14, 0.12, -0.08)}${rect(-0.12, -0.94, 0.12, -0.88)}${poly([[-0.05, -0.94], [0.05, -0.94], [0, -1.16]])}${rect(-0.01, -0.1, 0.01, 0)}`, { solid: true, pin: [0, 0], swing: { deg: 5, every: 3 }, glow: 0.8 }),
    ],
  },
  balloon: {
    w: 5,
    h: 7,
    hang: true,
    parts: [
      P(0, BARK, `${poly([[-0.42, -3.3], [0.42, -3.3], [0.34, -4.0], [-0.34, -4.0]])}${rect(-0.4, -3.32, -0.36, -2.0)}${rect(0.36, -3.32, 0.4, -2.0)}`, { solid: true, pin: [0, 2], swing: { deg: 2.5, every: 9 } }),
      P(0.1, WINE, smooth([[0, 2.3], [1.6, 1.6], [2.1, 0.2], [1.3, -1.3], [0.4, -2.2, 1], [-0.4, -2.2, 1], [-1.3, -1.3], [-2.1, 0.2], [-1.6, 1.6]]), { pin: [0, 2], swing: { deg: 2.5, every: 9 }, glow: 0.5 }),
      P(0.2, CREAM, both([[0, 2.3], [0.95, 1.6], [1.25, 0.2], [0.8, -1.3], [0.26, -2.2, 1]]), { pin: [0, 2], swing: { deg: 2.5, every: 9 }, glow: 0.65 }),
      P(0.3, TEAL, `${both([[0, 2.3], [0.42, 1.5], [0.52, 0.2], [0.34, -1.3], [0.12, -2.2, 1]])}${star(0, 0.5, 8, 0.36, 0.15)}`, { pin: [0, 2], swing: { deg: 2.5, every: 9 }, glow: 0.7 }),
      P(0.36, GOLD, `${hem(-1.95, 1.95, -0.35, -0.7, 9, 0.22)}`, { pin: [0, 2], swing: { deg: 2.5, every: 9 }, glow: 0.8 }),
    ],
  },
  bird: {
    w: 2,
    h: 1,
    hang: true,
    parts: [
      P(0, INK, smooth([[-0.05, 0.05, 1], [-0.3, 0.5], [-0.9, 0.7, 1], [-0.5, 0.2], [0.1, -0.05, 1]]), { pin: [0, 0], swing: { deg: 28, every: 0.9 } }),
      P(0.05, NIGHT, smooth([[-0.7, -0.05, 1], [-0.2, 0.1], [0.3, 0.12], [0.5, 0.05], [0.68, 0, 1], [0.45, -0.08], [0, -0.14], [-0.6, -0.2, 1]])),
      P(0.1, INK, smooth([[-0.1, 0.05, 1], [0.0, 0.55], [-0.45, 0.95, 1], [0.35, 0.5], [0.25, 0.02, 1]]), { pin: [0.05, 0], swing: { deg: -28, every: 0.9 } }),
    ],
  },
  // The clockwork behind it all.
  gears: {
    w: 2.6,
    h: 2.6,
    parts: [
      P(0, BARK, `${gear(-0.45, 0.9, 0.85, 18, 0.1)}${slits(-0.45, 0.9, 5, 0.2, 0.62, 0.6)}`, { pin: [-0.45, 0.9], turn: { every: 9 }, glow: 0.3 }),
      P(0.08, GOLD, `${gear(0.62, 1.32, 0.42, 9, 0.1)}${circle(0.62, 1.32, 0.12)}`, { pin: [0.62, 1.32], turn: { every: -4.5 }, glow: 0.5 }),
      P(0.14, ORANGE, `${gear(0.2, 2.0, 0.5, 11, 0.1)}${slits(0.2, 2.0, 4, 0.12, 0.34, 0.55)}`, { pin: [0.2, 2.0], turn: { every: 5.5 }, glow: 0.5 }),
      P(0.2, INK, limb([[-0.45, 0.9], [0.62, 1.32]], 0.06), { pin: [-0.45, 0.9], swing: { deg: 6, every: 2.2 } }),
    ],
  },
  // A hand that points the way, on its post.
  finger: {
    w: 1.7,
    h: 2.5,
    parts: [
      P(0, BARK, rect(-0.06, 0, 0.06, 2.3)),
      P(0.05, CREAM, `${smooth([[-0.75, 1.62, 1], [-0.75, 2.12, 1], [-0.2, 2.16], [0.1, 2.08], [0.86, 2.02], [0.88, 1.88], [0.3, 1.86], [0.34, 1.7], [0.26, 1.56], [-0.2, 1.56]])}`, { pin: [0, 1.85], swing: { deg: 3, every: 2.4 }, glow: 0.8, ink: [[rect(-0.75, 1.62, -0.6, 2.12), RED], [limb([[0.3, 1.86], [0.0, 1.86]], 0.02), SAND], [limb([[0.32, 1.72], [0.0, 1.72]], 0.02), SAND]] }),
    ],
  },

  // ---- What goes round.
  'pony-white': pony(CREAM, GOLD, RED, TEAL),
  'pony-red': pony(ORANGE, WINE, TEAL, CREAM),
  'pony-night': pony(BLUE, MIST, GOLD, RED),
  // The big wheel, 9 m across its arms, its hub 6 m up; eight boats hang level from its rim.
  wheel: (() => {
    const [hub, R, n, every] = [6, 4.6, 8, 44];
    const boats = [RED, TEAL, GOLD, WINE, BLUE, ORANGE, LEAF, ROSE];
    return {
      w: 11,
      h: 11.8,
      parts: [
        P(0, NIGHT, poly([[-2.6, 0], [-2.1, 0], [0.1, hub + 0.3], [-0.2, hub + 0.3]])),
        P(0, NIGHT, poly([[2.6, 0], [2.1, 0], [-0.1, hub + 0.3], [0.2, hub + 0.3]])),
        P(0.2, WINE, `${gear(0, hub, R + 0.12, 48, 0.1)}${circle(0, hub, R - 0.28)}`, { id: 'rim', pin: [0, hub], turn: { every }, glow: 0.45 }),
        P(0.28, GOLD, `${star(0, hub, n, R - 0.1, 0.62, 90)}${holes(0, hub, n, 1.6, 0.09, 0)}`, { pin: [0, hub], turn: { every }, glow: 0.5 }),
        P(0.36, CREAM, `${petals(0, hub, 16, 2.2, 1.75)}${slits(0, hub, 8, 0.85, 1.6, 0.6)}`, { pin: [0, hub], turn: { every }, glow: 0.7 }),
        ...Array.from({ length: n }, (_, i) => {
          const a = (i / n) * TAU + Math.PI / n;
          const [x, y] = [Math.cos(a) * R, hub + Math.sin(a) * R];
          return [
            P(0.46, boats[i], `${smooth([[x - 0.62, y - 0.62, 1], [x + 0.62, y - 0.62, 1], [x + 0.46, y - 1.1], [x, y - 1.2], [x - 0.46, y - 1.1]])}${star(x, y - 0.86, 5, 0.17, 0.07)}`, { in: 'rim', pin: [x, y], turn: { every: -every }, glow: 0.7 }),
            P(0.42, boats[(i + 3) % n], `${hem(x - 0.62, x + 0.62, y + 0.1, y - 0.06, 5, 0.1)}${rect(x - 0.5, y - 0.64, x - 0.45, y)}${rect(x + 0.45, y - 0.64, x + 0.5, y)}`, { solid: true, in: 'rim', pin: [x, y], turn: { every: -every }, glow: 0.6 }),
          ];
        }).flat(),
        P(0.56, GOLD, `${star(0, hub, 12, 0.72, 0.5)}${circle(0, hub, 0.2)}`, { pin: [0, hub], turn: { every: -16 }, glow: 1 }),
      ],
      hide: [[-2.6, 0, -1.7, 1.8], [1.7, 0, 2.6, 1.8]],
    };
  })(),
};
