// How big each piece of furniture is: wide (x), high (y), deep (z), in metres; its front looks towards +z, its back is to
// the wall. `boxes`: what stops a body and a ball, when that is not the whole piece: [x0, y0, z0, x1, y1, z1] from the
// middle of its foot. `soft`: seen, never felt. `thing`: it can be broken (the game's things).
// `fixed`: it can be broken too, but it never moves: the game's rules know it as a thing, and it is drawn here with its house (2026-12-26). Virgil, AD, 2026-12-24.
const bed = (w, d, head, foot) => ({ w, h: head, d, mat: 'cloth', boxes: [[-w / 2, 0, -d / 2 + 0.06, w / 2, 0.58, d / 2 - 0.05], [-w / 2, 0, -d / 2, w / 2, head, -d / 2 + 0.07], [-w / 2, 0, d / 2 - 0.06, w / 2, foot, d / 2]] });
export const SIZES = {
  // to sleep in
  bed: bed(1.15, 2.05, 1.2, 0.8), bigbed: bed(1.65, 2.1, 1.55, 0.75), ironbed: bed(1.0, 2.0, 1.1, 0.8), bunk: { w: 0.8, h: 0.5, d: 1.95, mat: 'cloth' }, crib: { w: 0.7, h: 0.8, d: 1.1, mat: 'wood' },
  wardrobe: { w: 1.2, h: 2.05, d: 0.6, mat: 'wood', thing: true }, dresser: { w: 1.05, h: 0.95, d: 0.5, mat: 'wood', thing: true }, washstand: { w: 0.8, h: 0.8, d: 0.45, mat: 'wood', thing: true },
  sidetable: { w: 0.46, h: 0.66, d: 0.42, mat: 'wood', thing: true }, trunk: { w: 0.95, h: 0.56, d: 0.52, mat: 'wood', thing: true }, screen: { w: 1.6, h: 1.7, d: 0.34, mat: 'cloth', thing: true },
  // to sit and to eat
  sofa: { fixed: true, w: 1.95, h: 0.98, d: 0.86, mat: 'cloth', boxes: [[-0.97, 0, -0.43, 0.97, 0.5, 0.43], [-0.97, 0.5, -0.43, 0.97, 0.98, -0.2], [-0.97, 0.5, -0.2, -0.79, 0.7, 0.43], [0.79, 0.5, -0.2, 0.97, 0.7, 0.43]] },
  armchair: { fixed: true, w: 0.86, h: 1.06, d: 0.84, mat: 'cloth', boxes: [[-0.43, 0, -0.42, 0.43, 0.48, 0.42], [-0.43, 0.48, -0.42, 0.43, 1.06, -0.2]] },
  rocker: { w: 0.62, h: 1.1, d: 0.8, mat: 'wood', soft: true }, bench: { w: 1.5, h: 0.46, d: 0.36, mat: 'wood', thing: true }, stool: { w: 0.36, h: 0.5, d: 0.36, mat: 'wood', thing: true, soft: true },
  table: { w: 1.5, h: 0.77, d: 0.86, mat: 'wood', thing: true }, roundtable: { w: 1.05, h: 0.77, d: 1.05, mat: 'wood', thing: true }, worktable: { fixed: true, w: 2.3, h: 0.88, d: 1.0, mat: 'wood' },
  billiard: { fixed: true, w: 2.75, h: 0.9, d: 1.5, mat: 'wood' }, piano: { fixed: true, w: 1.5, h: 1.32, d: 0.7, mat: 'wood' },
  // the kitchen and the warm places
  range: { w: 1.35, h: 0.86, d: 0.78, mat: 'iron' }, bigrange: { w: 2.3, h: 0.9, d: 0.9, mat: 'iron' }, potbelly: { w: 0.62, h: 1.25, d: 0.62, mat: 'iron' }, hearth: { w: 1.9, h: 2.9, d: 0.55, mat: 'stone', tall: true },
  kiva: { w: 1.5, h: 2.6, d: 0.8, mat: 'adobe', tall: true }, sink: { fixed: true, w: 1.2, h: 0.88, d: 0.58, mat: 'wood' }, hutch: { fixed: true, w: 1.4, h: 2.1, d: 0.46, mat: 'wood' }, firewood: { fixed: true, w: 0.95, h: 0.55, d: 0.5, mat: 'wood' }, sacks: { fixed: true, w: 1.0, h: 0.62, d: 0.62, mat: 'cloth' }, tub: { w: 1.55, h: 0.62, d: 0.74, mat: 'iron' },
  // work, books, money, guns
  desk: { fixed: true, w: 1.5, h: 1.16, d: 0.8, mat: 'wood', boxes: [[-0.75, 0, -0.4, 0.75, 0.8, 0.4], [-0.75, 0.8, -0.4, 0.75, 1.16, -0.08]] }, flatdesk: { fixed: true, w: 1.7, h: 0.8, d: 0.85, mat: 'wood' }, bookcase: { fixed: true, w: 1.15, h: 2.1, d: 0.36, mat: 'wood' },
  safe: { w: 0.8, h: 1.2, d: 0.7, mat: 'iron' }, gunrack: { fixed: true, w: 1.5, h: 1.95, d: 0.3, mat: 'wood' }, counter: { w: 1, h: 1.1, d: 0.7, mat: 'wood', long: true }, clock: { fixed: true, w: 0.52, h: 2.2, d: 0.34, mat: 'wood' }, sewing: { fixed: true, w: 0.95, h: 1.0, d: 0.5, mat: 'wood' },
  palm: { fixed: true, w: 0.5, h: 1.9, d: 0.5, mat: 'clay', boxes: [[-0.24, 0, -0.24, 0.24, 0.5, 0.24]] }, stack: { fixed: true, w: 1.5, h: 1.15, d: 0.7, mat: 'wood' }, dumbwaiter: { w: 0.9, h: 2.4, d: 0.6, mat: 'wood' },
  // seen only
  rug: { w: 1, h: 0.012, d: 1, soft: true, long: true }, picture: { w: 0.7, h: 0.55, d: 0.05, soft: true, wall: 1.55 }, papers: { w: 0.8, h: 0.8, d: 0.02, soft: true, wall: 1.45 }, keyrack: { w: 1.3, h: 0.8, d: 0.12, soft: true, wall: 1.5 }, shelf: { w: 1.4, h: 0.62, d: 0.28, soft: true, wall: 1.62 },
  pans: { w: 1.6, h: 0.55, d: 0.14, soft: true, wall: 1.75 }, pegs: { w: 1.0, h: 0.75, d: 0.18, soft: true, wall: 1.45 }, bucket: { w: 0.32, h: 0.34, d: 0.32, mat: 'wood', thing: true, soft: true }, spittoon: { w: 0.3, h: 0.24, d: 0.3, mat: 'iron', thing: true, soft: true }, coatstand: { w: 0.5, h: 1.8, d: 0.5, soft: true }, chandelier: { w: 1.5, h: 1.3, d: 1.5, soft: true }, register: { w: 0.5, h: 0.12, d: 0.36, soft: true }, deer: { w: 0.7, h: 0.8, d: 0.5, soft: true, wall: 2.0 },
  // what people carry: to pick up and to throw
  bag: { w: 0.52, h: 0.32, d: 0.26, mat: 'cloth', thing: true, soft: true }, case: { w: 0.64, h: 0.42, d: 0.2, mat: 'wood', thing: true, soft: true }, hatbox: { w: 0.4, h: 0.27, d: 0.4, mat: 'wood', thing: true, soft: true }, basket: { w: 0.38, h: 0.24, d: 0.38, mat: 'wood', thing: true, soft: true },
  bedroll: { w: 0.64, h: 0.2, d: 0.2, mat: 'cloth', thing: true, soft: true }, hat: { w: 0.36, h: 0.13, d: 0.36, mat: 'cloth', thing: true, soft: true }, sack: { w: 0.42, h: 0.56, d: 0.42, mat: 'cloth', thing: true, soft: true }, pot: { w: 0.28, h: 0.24, d: 0.28, mat: 'iron', thing: true, soft: true },
  // small and brittle
  lamp: { w: 0.16, h: 0.42, d: 0.16, mat: 'glass', thing: true, soft: true }, jug: { w: 0.2, h: 0.3, d: 0.2, mat: 'clay', thing: true, soft: true }, plate: { w: 0.24, h: 0.04, d: 0.24, mat: 'clay', thing: true, soft: true }, mirror: { w: 0.6, h: 0.8, d: 0.05, mat: 'glass', thing: true, soft: true, wall: 1.5 },
};
