// Not used any more: the cable cart, the ore cart and the bear trap of Silver Stair as plain boxes, Wade, GD's stand-ins.
// They were in src/view/snow.js and src/view/rails.js (their other colours, WORN, IRON and DARK, are still there). Since 2026-12-27
// Virgil, AD's: assets/models/alpine/carts.js, with the same return values.

const TUB = [2.6, 1.9, 1.5]; // the tub's plates, rusty, so that its inside is not a black hole
const RIB = [1.2, 1.05, 1.0];

function buildCart(l, mats, high) {
  const group = new THREE.Group();
  const batch = new Batch(() => 1);
  const [x0, z0, x1, z1] = l.floor;
  const O = { sky: 1 };
  const IN = { sky: 0.5 }; // no snow lies in it
  const gates = new Batch(() => 1);
  for (const b of l.boxes) {
    if (b.how === 'air' || b.mat === 'edge') continue;
    const into = b.gate ? gates : batch;
    // Sides of three planks, each its own shade.
    const n = b.y1 > 0.9 ? 4 : 1;
    for (let i = 0; i < n; i++) {
      const [a, c] = [b.y0 + ((b.y1 - b.y0) * i) / n, b.y0 + ((b.y1 - b.y0) * (i + 1)) / n];
      const k = 0.82 + 0.26 * hash2(i * 7 + Math.round(b.x0 * 10), Math.round(b.z0 * 10));
      into.box(b.mat === 'wood' ? 'darkWood' : 'planks', b.x0, a, b.z0, b.x1, c, b.z1, { ...IN, tint: [k * 0.95, k * 0.8, k * 0.68], scale: 1.4 });
    }
    if (n > 1) into.box('iron', b.x0 - 0.02, b.y1 - 0.02, b.z0 - 0.02, b.x1 + 0.02, b.y1 + 0.05, b.z1 + 0.02, { ...O, tint: IRON });
  }
  for (const x of [x0, x1]) for (const z of [z0, z1]) batch.box('iron', x - 0.045, -0.2, z - 0.045, x + 0.045, 1.08, z + 0.045, { ...O, tint: IRON });
  for (const z of [z0 + 0.3, 0, z1 - 0.3]) batch.box('darkWood', x0 - 0.06, -0.34, z - 0.12, x1 + 0.06, -0.16, z + 0.12, { ...O, tint: DARK });
  // The hanger: a post at each corner, from them four arms up to the claw on the rope.
  for (const z of [z0 + 0.12, z1 - 0.12]) {
    for (const s of [-1, 1]) {
      beam(batch, 'iron', [s * (x1 + 0.03), -0.1, z], [s * (x1 + 0.03), 2.15, z], 0.05, 0.05, IRON, 1);
      beam(batch, 'iron', [s * (x1 + 0.03), 2.15, z], [s * 0.5, high - 0.12, z * 0.3], 0.05, 0.05, IRON, 1);
    }
  }
  for (const s of [-1, 1]) beam(batch, 'iron', [s * (x1 + 0.03), 2.1, z0 + 0.12], [s * (x1 + 0.03), 2.1, z1 - 0.12], 0.04, 0.05, IRON, 1);
  beam(batch, 'iron', [-0.55, high - 0.12, 0], [0.55, high - 0.12, 0], 0.08, 0.1, IRON, 1);
  batch.box('iron', -0.09, high - 0.13, -0.34, 0.09, high + 0.1, 0.34, { ...O, tint: IRON });
  // The brake on its post, and a lantern.
  batch.box('iron', -0.98, 0, z0 + 0.32, -0.92, 0.96, z0 + 0.38, { ...O, tint: IRON });
  beam(batch, 'iron', [-0.95, 0.94, z0 + 0.35], [-0.95, 1.34, z0 + 0.18], 0.05, 0.05, [0.7, 0.24, 0.16], 1);
  const lx = x1 - 0.1;
  beam(batch, 'iron', [x1, 1.7, z0 + 0.12], [lx - 0.25, 1.72, z0 + 0.12], 0.04, 0.04, IRON, 1);
  batch.box('glow', lx - 0.32, 1.36, z0 + 0.05, lx - 0.18, 1.58, z0 + 0.19, { ...O, tint: [2.2, 1.5, 0.75] });
  batch.box('iron', lx - 0.34, 1.58, z0 + 0.03, lx - 0.16, 1.64, z0 + 0.21, { ...O, tint: IRON });
  batch.box('iron', lx - 0.34, 1.31, z0 + 0.03, lx - 0.16, 1.36, z0 + 0.21, { ...O, tint: IRON });
  for (const m of batch.build(mats)) group.add(m);
  const gate = new THREE.Group();
  for (const m of gates.build(mats)) gate.add(m);
  group.add(gate);
  // The gate falls outwards about its foot when the cart has come.
  const gb = l.boxes.find((b) => b.gate);
  const hinge = new THREE.Group();
  const gz = gb ? (gb.z0 + gb.z1) / 2 : 0;
  hinge.position.z = gz;
  gate.position.z = -gz;
  group.remove(gate);
  hinge.add(gate);
  group.add(hinge);
  return { group, hinge, out: Math.sign(gz) };
}

function buildTrap() {
  const g = new THREE.Group();
  const mat = stepLit(new THREE.MeshLambertMaterial({ color: '#4b4744' }));
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 10), mat);
  plate.position.y = 0.03;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.03, 0.06), mat);
  bar.position.y = 0.02;
  g.add(plate, bar);
  const jaws = [-1, 1].map((s) => {
    const j = new THREE.Group();
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 5, 16, Math.PI), mat);
    j.add(arch);
    for (let i = 1; i < 9; i++) {
      const a = (i / 9) * Math.PI;
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.075, 4), mat);
      tooth.position.set(Math.cos(a) * 0.275, Math.sin(a) * 0.275, 0);
      tooth.rotation.z = a + Math.PI / 2;
      j.add(tooth);
    }
    j.position.y = 0.035;
    j.userData.s = s;
    g.add(j);
    return j;
  });
  g.traverse((o) => { o.castShadow = o.isMesh; });
  g.userData.jaws = jaws;
  return g;
}

/** The ore cart, facing north, its floor's middle at 0. `under`: how high its floor is over the irons. */
export function buildOreCart(under, mats) {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const O = { sky: 0.62 };
  const body = new Batch(() => 0.62);
  const top = 0.62;
  const [w, l] = [0.62, 0.95];
  // The tub: iron plates that lean out a little, with ribs and a rim.
  const plate = (a, b, h, t) => beam(body, 'iron', a, b, t, h, TUB, 0.95);
  for (const s of [-1, 1]) {
    plate([s * w, top / 2, -l], [s * w, top / 2, l], top, 0.05);
    for (const z of [-l + 0.06, -0.32, 0.32, l - 0.06]) body.box('iron', s * w - 0.045 + s * 0.03, 0, z - 0.035, s * w + 0.045 + s * 0.03, top, z + 0.035, { ...O, tint: RIB });
    body.box('iron', s * w - 0.05, top - 0.02, -l - 0.03, s * w + 0.05, top + 0.05, l + 0.03, { ...O, tint: WORN });
  }
  plate([-w, top / 2, l], [w, top / 2, l], top, 0.05);
  body.box('iron', -w, top - 0.02, l - 0.05, w, top + 0.05, l + 0.05, { ...O, tint: WORN });
  body.box('planks', -w, -0.08, -l, w, 0, l, { ...O, tint: [0.66, 0.54, 0.46] });
  body.box('darkWood', -0.42, -0.24, -l - 0.12, -0.26, -0.08, l + 0.12, { ...O, tint: DARK });
  body.box('darkWood', 0.26, -0.24, -l - 0.12, 0.42, -0.08, l + 0.12, { ...O, tint: DARK });
  // A plank to sit on, a sack of nothing in particular behind it, and the lamp on its bow.
  body.box('planks', -w + 0.03, 0.22, 0.5, w - 0.03, 0.28, 0.82, { ...O, tint: [0.8, 0.66, 0.54] });
  beam(body, 'iron', [0.36, top, -l + 0.04], [0.36, top + 0.2, -l - 0.1], 0.03, 0.03, IRON, 0.62);
  body.box('glow', 0.29, top - 0.06, -l - 0.19, 0.43, top + 0.13, -l - 0.05, { ...O, tint: [2.4, 1.6, 0.8] });
  body.box('iron', 0.27, top + 0.13, -l - 0.21, 0.45, top + 0.18, -l - 0.03, { ...O, tint: IRON });
  body.box('iron', 0.27, top - 0.11, -l - 0.21, 0.45, top - 0.06, -l - 0.03, { ...O, tint: IRON });
  for (const m of body.build(mats)) group.add(m);
  // The front that falls down where it stops.
  const gate = new Batch(() => 0.62);
  gate.box('iron', -w, 0, -0.025, w, top, 0.025, { sky: 0.95, tint: TUB });
  gate.box('iron', -w, top - 0.02, -0.05, w, top + 0.05, 0.05, { ...O, tint: WORN });
  for (const x of [-0.3, 0.3]) gate.box('iron', x - 0.035, 0, -0.06, x + 0.035, top, 0.05, { ...O, tint: RIB });
  const hinge = new THREE.Group();
  for (const m of gate.build(mats)) hinge.add(m);
  hinge.position.z = -l;
  group.add(hinge);
  // Four wheels, two axles.
  const r = under - 0.24;
  const wheels = [];
  for (const z of [-0.6, 0.6]) {
    const b = new Batch(() => 0.62);
    for (const s of [-1, 1]) {
      b.add('iron', new THREE.CylinderGeometry(r, r, 0.07, 14).rotateZ(Math.PI / 2), new THREE.Matrix4().setPosition(s * 0.375, 0, 0), { ...O, tint: IRON });
      b.add('iron', new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.025, 14).rotateZ(Math.PI / 2), new THREE.Matrix4().setPosition(s * 0.325, 0, 0), { ...O, tint: WORN });
      b.box('iron', s * 0.42 - 0.02, -r * 0.8, -0.03, s * 0.42 + 0.02, r * 0.8, 0.03, { ...O, tint: WORN });
    }
    b.box('iron', -0.46, -0.03, -0.03, 0.46, 0.03, 0.03, { ...O, tint: IRON });
    const g = new THREE.Group();
    for (const m of b.build(mats)) g.add(m);
    g.position.set(0, r - under, z);
    group.add(g);
    wheels.push(g);
  }
  return { group, hinge, out: -1, wheels, r };
}
