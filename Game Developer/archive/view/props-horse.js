// Wade, GD's stand-in horse, 2026-12-24: a plain wooden shape of boxes. It was the kind `horse` in the BUILD list
// of src/view/props.js, and src/view/world.js drew one for each of level.view.horses:
//
//   (level.view.horses ?? []).forEach((h, n) => buildProp(batch, { kind: 'horse', x: h.x, y: h.y, z: h.z, rot: h.deg, shape: [], seed: 700 + n }));
//
// To use it again, put this back into BUILD and that line back into buildWorld.

export const horse = {
  // A horse nobody has drawn yet (a stand-in until Virgil, AD's): it looks along -z, as the rules' body lies.
  horse(k) {
    const coat = { tint: [0.95, 0.72, 0.5] };
    k.box('darkWood', 0, 0.82, 0, 0.56, 0.66, 1.7, coat);
    for (const [x, z] of [[-0.19, -0.66], [0.19, -0.66], [-0.19, 0.66], [0.19, 0.66]]) k.box('darkWood', x, 0, z, 0.14, 0.84, 0.16, coat);
    k.box('darkWood', 0, 1.2, -0.98, 0.3, 0.62, 0.42, { ...coat, rx: -0.5 });
    k.box('darkWood', 0, 1.62, -1.42, 0.25, 0.3, 0.6, { ...coat, rx: 0.35 });
    k.box('darkWood', 0, 0.78, 0.9, 0.1, 0.62, 0.1, { tint: [0.4, 0.3, 0.22] });
  },
};
