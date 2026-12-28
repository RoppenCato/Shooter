// Thirteen things that stand about in every level, as Wade, GD's boxes: painters of BUILD in src/view/props.js (they use its Kit, rgb and h3).
// Virgil, AD's own took their place on 2026-12-29: assets/models/yard/yard.js.
export const YARD_BOXES = {
  trough(k) {
    k.box('darkWood', 0, 0.1, 0, 2.0, 0.07, 0.7);
    k.box('darkWood', 0, 0.1, -0.32, 2.0, 0.45, 0.06);
    k.box('darkWood', 0, 0.1, 0.32, 2.0, 0.45, 0.06);
    k.box('darkWood', -0.97, 0.1, 0, 0.06, 0.45, 0.7);
    k.box('darkWood', 0.97, 0.1, 0, 0.06, 0.45, 0.7);
    k.box('water', 0, 0.42, 0, 1.88, 0.04, 0.58);
    k.box('darkWood', -0.75, 0, 0, 0.1, 0.1, 0.8);
    k.box('darkWood', 0.75, 0, 0, 0.1, 0.1, 0.8);
  },
  hitch(k) {
    k.box('darkWood', -1.15, 0, 0, 0.13, 1.0, 0.13);
    k.box('darkWood', 1.15, 0, 0, 0.13, 1.0, 0.13);
    k.cyl('darkWood', 0, 0.88 - 1.3, 0, 0.05, 0.05, 2.6, { rz: Math.PI / 2, seg: 8 });
  },
  hay(k) {
    k.box('hay', 0, 0, 0, 1.3, 0.8, 0.8, { scale: 1.2 });
    k.box('darkWood', -0.35, 0, 0, 0.03, 0.81, 0.82);
    k.box('darkWood', 0.35, 0, 0, 0.03, 0.81, 0.82);
  },
  wagon(k) {
    k.box('planks', 0, 0.72, 0, 3.2, 0.1, 1.4, { scale: 1.4 });
    k.box('planks', 0, 0.82, -0.68, 3.2, 0.5, 0.06, { scale: 1.4 });
    k.box('planks', 0, 0.82, 0.68, 3.2, 0.5, 0.06, { scale: 1.4 });
    k.box('planks', -1.58, 0.82, 0, 0.06, 0.5, 1.4, { scale: 1.4 });
    k.box('planks', 1.58, 0.82, 0, 0.06, 0.62, 1.4, { scale: 1.4 });
    k.box('darkWood', 1.2, 1.3, 0, 0.5, 0.06, 1.4); // the seat
    for (const [x, r] of [[-1.1, 0.6], [1.15, 0.48]]) {
      for (const z of [-0.84, 0.84]) {
        k.cyl('darkWood', x, r - 0.04, z, r, r, 0.08, { rx: Math.PI / 2, seg: 14 });
        k.cyl('iron', x, r - 0.05, z, r + 0.015, r + 0.015, 0.1, { rx: Math.PI / 2, seg: 14, open: true });
        k.cyl('iron', x, r - 0.07, z, 0.09, 0.09, 0.14, { rx: Math.PI / 2, seg: 8 });
      }
      k.cyl('darkWood', x, r - 0.9, 0, 0.05, 0.05, 1.8, { rx: Math.PI / 2, seg: 6 });
    }
    k.cyl('darkWood', 2.75, 0.5 - 1.2, 0, 0.045, 0.045, 2.4, { rz: Math.PI / 2 - 0.12, seg: 6 }); // the tongue
  },
  well(k) {
    k.cyl('stone', 0, 0, 0, 0.86, 0.84, 0.9, { seg: 12, flat: true, scale: 1.2 });
    k.cyl('iron', 0, 0.9, 0, 0.66, 0.66, 0.012, { seg: 12, k: 0.4 }); // the dark of the shaft
    k.box('darkWood', -0.78, 0.9, 0, 0.12, 1.25, 0.12);
    k.box('darkWood', 0.78, 0.9, 0, 0.12, 1.25, 0.12);
    k.cyl('darkWood', 0, 1.9 - 0.85, 0, 0.05, 0.05, 1.7, { rz: Math.PI / 2, seg: 8 });
    k.box('roof', 0, 2.2, -0.38, 1.9, 0.05, 0.95, { rx: -0.5 });
    k.box('roof', 0, 2.2, 0.38, 1.9, 0.05, 0.95, { rx: 0.5 });
    k.cyl('darkWood', 0.2, 1.25, 0, 0.11, 0.13, 0.26, { seg: 8 }); // the bucket
    k.box('iron', 0.2, 1.5, 0, 0.012, 0.42, 0.012);
  },
  privy(k) {
    k.box('planks', 0, 0, 0, 1.3, 2.25, 1.3, { scale: 1.6 });
    k.box('roof', 0, 2.2, 0, 1.6, 0.07, 1.7, { rx: 0.16 });
    k.box('door', 0, 0.05, 0.66, 0.7, 1.85, 0.04, { k: 0.85 });
  },
  fence(k, p) {
    const [w, h, d] = p.size ?? [3, 1.1, 0.12];
    const alongX = w >= d;
    const len = alongX ? w : d;
    const posts = Math.max(2, Math.round(len / 2.2) + 1);
    for (let i = 0; i < posts; i++) {
      const u = -len / 2 + 0.06 + (i / (posts - 1)) * (len - 0.12);
      if (alongX) k.box('darkWood', u, 0, 0, 0.12, h, 0.12);
      else k.box('darkWood', 0, 0, u, 0.12, h, 0.12);
    }
    for (const y of [h * 0.42, h - 0.13]) { // the upper one so high that a bottle stands on it
      if (alongX) k.box('planks', 0, y, 0, len, 0.11, 0.05, { scale: 1.3 });
      else k.box('planks', 0, y, 0, 0.05, 0.11, len, { scale: 1.3 });
    }
  },
  lamppost(k) {
    // The lamp's glass is the light's own fitting (src/view/world.js): here only the post and the lamp's frame.
    k.box('darkWood', 0, 0, 0, 0.13, 2.64, 0.13);
    k.box('iron', 0, 2.64, 0, 0.2, 0.04, 0.2);
    k.box('iron', 0, 2.92, 0, 0.24, 0.05, 0.24);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('iron', sx * 0.085, 2.68, sz * 0.085, 0.014, 0.24, 0.014);
  },
  watertower(k) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('darkWood', sx * 1.4, 0, sz * 1.4, 0.26, 5.2, 0.26, { scale: 1.6 });
    for (const y of [1.6, 3.4]) {
      k.box('darkWood', 0, y, -1.4, 2.8, 0.14, 0.1);
      k.box('darkWood', 0, y, 1.4, 2.8, 0.14, 0.1);
      k.box('darkWood', -1.4, y, 0, 0.1, 0.14, 2.8);
      k.box('darkWood', 1.4, y, 0, 0.1, 0.14, 2.8);
    }
    for (const s of [-1, 1]) {
      k.box('darkWood', 0, 2.5, s * 1.4, 3.4, 0.1, 0.08, { rz: s * 0.56 });
      k.box('darkWood', s * 1.4, 2.5, 0, 0.08, 0.1, 3.4, { rx: s * 0.56 });
    }
    k.box('planks', 0, 5.08, 0, 3.7, 0.14, 3.7, { scale: 1.6 });
    k.cyl('floor', 0, 5.22, 0, 1.68, 1.72, 2.7, { seg: 16, scale: 1.4 });
    for (const y of [5.5, 6.5, 7.5]) k.cyl('iron', 0, y, 0, 1.74, 1.74, 0.07, { seg: 16, open: true });
    k.cyl('roof', 0, 7.92, 0, 1.95, 0.1, 0.95, { seg: 16, scale: 1.2 });
    k.box('iron', 1.9, 5.3, 0, 0.5, 0.1, 0.1, { rz: -0.5 });
  },
  tent(k) {
    const g = new THREE.BufferGeometry();
    const w = 1.3;
    const h = 1.7;
    const d = 1.5;
    // Two sloping sides and a shut back; the front is open.
    const v = [-w, 0, d, -w, 0, -d, 0, h, -d, -w, 0, d, 0, h, -d, 0, h, d, w, 0, -d, w, 0, d, 0, h, d, w, 0, -d, 0, h, d, 0, h, -d, w, 0, -d, 0, h, -d, -w, 0, -d];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    k.geo('cloth', g, { scale: 1.5 });
    g.dispose();
    k.cyl('darkWood', 0, 0, 1.5, 0.03, 0.03, 1.72, { seg: 5 });
    k.cyl('darkWood', 0, 0, -1.5, 0.03, 0.03, 1.72, { seg: 5 });
  },
  campfire(k, p, rng) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      k.ball('stone', Math.cos(a) * 0.5, 0.07, Math.sin(a) * 0.5, range(rng, 0.11, 0.17), { k: 0.8 });
    }
    for (let i = 0; i < 4; i++) k.cyl('bark', 0, 0.12 - 0.35, 0, 0.055, 0.045, 0.7, { seg: 6, rz: Math.PI / 2 - 0.25, ry: (i / 4) * Math.PI * 2 + 0.3, k: 0.55 });
  },
  lantern(k) {
    k.box('iron', 0, 0, 0, 0.16, 0.04, 0.16);
    k.box('iron', 0, 0.3, 0, 0.14, 0.05, 0.14);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('iron', sx * 0.065, 0.04, sz * 0.065, 0.012, 0.26, 0.012);
  },
  bedroll(k, p) {
    k.box('cloth', 0, 0, 0, 0.75, 0.06, 1.85, { tint: p.seed % 2 ? rgb(PALETTE.red, 0.9) : rgb(PALETTE.blue, 1.1), scale: 1 });
    k.cyl('cloth', 0, 0.13 - 0.36, -0.85, 0.13, 0.13, 0.72, { rz: Math.PI / 2, seg: 8, scale: 1 });
  },
};
