// Halves of a level that never see each other, for the rock between them: while the eye is in `from` (and lower than `under`), what stands wholly in `gone` is not
// drawn, `but` for the names given. Its shade stays. [x0, z0, x1, z1] in the level's metres. Not guessed: from many hundred places the picture was compared with and without.
// Virgil, AD, 2026-12-29.
export const APART = {
  'bitter-wells': [
    { from: [-70, -230, 70, -128], under: 10, gone: [-300, -62, 300, 300] }, // from the mission: the town
    { from: [-70, -60, 70, 80], under: 60, gone: [-60, -230, 60, -128], but: /^(batch:rock|ground|yard:|assay:)/ }, // from the town: the mission, but its rock and one roof look over the cliffs
  ],
};
