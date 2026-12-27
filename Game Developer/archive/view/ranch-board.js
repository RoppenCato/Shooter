// Wade, GD's stand-ins for the board and the gate of his ranch, out of src/view/props.js on 2026-12-27, the day Virgil, AD's came
// (assets/models/ranch). They were two of the painters in DRAW there; `k` is that file's kit, `range` its luck.
export const OLD = {
  // The board by his gate (Robin, 2026-12-27: "you go to a board outside to pick a level"): two posts, planks, a little
  // roof, and the bills of the wanted men pinned on it. Wade, GD's stand-in until Virgil, AD's.
  jobboard(k, p, rng) {
    for (const x of [-1.08, 1.08]) k.box('darkWood', x, 0, 0, 0.14, 2.5, 0.14);
    for (let i = 0; i < 6; i++) k.box('planks', 0, 0.86 + i * 0.225, 0.02, 2.04 + 0.05 * (i % 2), 0.215, 0.05, { scale: 1.3, k: 0.86 + 0.05 * (i % 3) });
    k.box('roof', 0, 2.42, 0.18, 2.6, 0.05, 0.52, { rx: 0.42 });
    k.box('roof', 0, 2.42, -0.18, 2.6, 0.05, 0.52, { rx: -0.42 });
    const at = [[-0.72, 1.5], [-0.08, 1.58], [0.62, 1.47], [-0.62, 1.0], [0.1, 0.96], [0.74, 0.98]];
    for (const [i, [x, y]] of at.entries()) {
      const rz = range(rng, -0.07, 0.07);
      k.box('cream', x, y, 0.055, 0.42, 0.5, 0.006, { rz, k: 0.95 });
      k.box('darkWood', x, y + 0.13, 0.06, 0.2, 0.22, 0.004, { rz, k: 0.75 }); // the man
      k.box('darkWood', x, y + 0.4, 0.06, 0.3, 0.05, 0.004, { rz, k: 0.6 });
      if (i % 2) k.box('darkWood', x, y + 0.05, 0.06, 0.26, 0.03, 0.004, { rz, k: 0.6 });
    }
  },
  gate(k) {
    for (const x of [-2.55, 2.55]) {
      k.cyl('darkWood', x, 0, 0, 0.17, 0.14, 4.3, { seg: 9 });
      k.box('rock', x, 0, 0, 0.6, 0.3, 0.6, { ry: 0.3 });
    }
    k.cyl('darkWood', 0, 3.9 - 2.95, 0, 0.13, 0.12, 5.9, { rz: Math.PI / 2, seg: 9 });
    k.box('planks', 0, 3.05, 0, 2.1, 0.46, 0.06, { scale: 1.3 });
    for (const x of [-0.8, 0.8]) k.box('iron', x, 3.5, 0, 0.03, 0.34, 0.03);
  },
};
