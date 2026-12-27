// The town's small things that stop a man and a ball: a washing line's posts, a hen house, a planter (Robin, 2026-12-24:
// "decorations, plants, pots. Things that would exist during that era"). Virgil, AD's; the form is the horses'.
//
// A level says:   dressing: [{ kind, at: [x, z], deg, y?, seed? }]
//   deg   0 looks south, 90 east (as the art's own pieces: their front is +z)
//   seed  which of its looks it has (its colours, its lean)
//
// All the small things that stop nobody (pots, benches against a wall, flowers) are the picture's own, in
// assets/models/land/dressing.js, and the rules know nothing of them.

/** Boxes [width, height, depth, x, z] in metres in the thing's own frame, its front to +z. */
export const SOLID = {
  'half-barrel': [[0.6, 0.4, 0.6, 0, 0]], washing: [[0.12, 2, 0.12, -2.33, 0], [0.12, 2, 0.12, 2.33, 0]], coop: [[1.3, 1.15, 0.95, 0, 0]], pump: [[0.34, 1.05, 0.5, 0, 0.1]],
  chopping: [[0.46, 0.42, 0.46, 0, 0]], barrow: [[0.8, 0.6, 1.0, 0, 0]], anvil: [[0.42, 0.75, 0.38, 0, 0]], horno: [[1.35, 1.0, 1.35, 0, 0], [0.6, 0.18, 0.3, 0, 0.75]], 'stick-fence': [[2, 0.95, 0.08, 0, 0.01]],
  rocker: [[0.5, 1.0, 0.6, 0, -0.05]], mast: [[0.26, 6.2, 0.26, 0, 0]], wreck: [[2.6, 1.0, 1.1, 0, 0]], deadtree: [[0.4, 3, 0.4, 0, 0]], cross: [[0.2, 0.9, 0.1, 0, 0]], headboard: [[0.46, 0.75, 0.1, 0, 0]], tower: [[0.18, 3, 0.18, -1.1, -1.1], [0.18, 3, 0.18, 1.1, -1.1], [0.18, 3, 0.18, -1.1, 1.1], [0.18, 3, 0.18, 1.1, 1.1]],
};
/** What a ball strikes in them, when it is not wood. */
export const SOLID_MAT = { horno: 'adobe', pump: 'iron', anvil: 'iron' };
