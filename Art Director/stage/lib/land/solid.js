// The things of the dressing that stop a man and a ball: boxes [width, height, depth, x, z] in metres in the thing's own frame
// (its front to +z). Everything else is small and against a wall, or breaks, or gives way. The game keeps these numbers in its
// own src/data/dressing.js (work/land/wire.py writes them there). Virgil, AD, 2026-12-24.
export const SOLID = {
  'half-barrel': [[0.6, 0.4, 0.6, 0, 0]], washing: [[0.12, 2, 0.12, -2.33, 0], [0.12, 2, 0.12, 2.33, 0]], coop: [[1.3, 1.15, 0.95, 0, 0]], pump: [[0.34, 1.05, 0.5, 0, 0.1]],
  chopping: [[0.46, 0.42, 0.46, 0, 0]], barrow: [[0.8, 0.6, 1.0, 0, 0]], anvil: [[0.42, 0.75, 0.38, 0, 0]], horno: [[1.35, 1.0, 1.35, 0, 0], [0.6, 0.18, 0.3, 0, 0.75]], 'stick-fence': [[2, 0.95, 0.08, 0, 0.01]],
  rocker: [[0.5, 1.0, 0.6, 0, -0.05]], mast: [[0.26, 6.2, 0.26, 0, 0]], wreck: [[2.6, 1.0, 1.1, 0, 0]], deadtree: [[0.4, 3, 0.4, 0, 0]], cross: [[0.2, 0.9, 0.1, 0, 0]], headboard: [[0.46, 0.75, 0.1, 0, 0]], tower: [[0.18, 3, 0.18, -1.1, -1.1], [0.18, 3, 0.18, 1.1, -1.1], [0.18, 3, 0.18, -1.1, 1.1], [0.18, 3, 0.18, 1.1, 1.1]],
};
/** What a ball strikes in them, when it is not wood. */
export const SOLID_MAT = { horno: 'adobe', pump: 'iron', anvil: 'iron' };
