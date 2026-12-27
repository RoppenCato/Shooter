// The five homes: where the walls, doors, windows, stairs and furniture are. Each is entered its own way.
// Virgil, AD, 2026-12-24 (Robin: "a couple of different houses for the city ... at least 3 rooms"; the plans are mine).
import { Plan, D, W, A } from './plan.js';

/** A bedroom: the bed's head to side b (w or e), its middle at z; the rest set round it. o.win: the side the window is on (n or s). */
export function bedroom(p, f, room, b, z, o = {}) {
  const r = p.room(f, room), e = b === 'w' ? 'e' : 'w', toWin = o.win === 'n' ? -1 : 1, S = o.bed ?? 'bed', wide = S === 'bigbed' ? 0.82 : 0.58;
  const bed = p.put(f, room, S, b, z, { v: o.v ?? 0 });
  const side = p.put(f, room, 'sidetable', b, z + toWin * (wide + 0.32)); if (o.lamp !== false) p.on(side, ['lamp', 0, 0]);
  p.at(f, 'rug', (r.x0 + r.x1) / 2 + (b === 'w' ? 0.35 : -0.35), z, 0, { w: o.rug?.[0] ?? 1.7, d: o.rug?.[1] ?? 2.2, v: (o.v ?? 0) + 1 });
  p.put(f, room, 'picture', b, z, { v: o.v ?? 0 });
  if (o.wardrobe !== undefined) p.put(f, room, 'wardrobe', e, o.wardrobe);
  if (o.wash !== undefined) { const w = p.put(f, room, 'washstand', e, o.wash); p.on(w, ['jug', 0.05, 0]); p.put(f, room, 'mirror', e, o.wash); }
  if (o.dresser !== undefined) { const w = p.put(f, room, 'dresser', e, o.dresser); p.on(w, ['lamp', -0.3, 0]); p.put(f, room, 'mirror', e, o.dresser); }
  if (o.trunk !== undefined) p.put(f, room, 'trunk', e, o.trunk);
  if (o.chair) p.thing(f, 'chair', o.chair[0], o.chair[1], { rot: o.chair[2] ?? 200 });
  // What the one who sleeps here brought: on the bed's other side, to pick up and to throw (Robin, 2026-12-26). A hat on the chair or on the trunk.
  const n = [...`${p.id}${room}${typeof f === 'number' ? f : 0}`].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7), by = z - toWin * (wide + 0.4);
  if (o.bag !== false && by > r.z0 + 0.5 && by < r.z1 - 0.5) p.put(f, room, ['bag', 'case', 'hatbox', 'case', 'bag'][n % 5], b, by, { gap: 0.06 });
  if (o.chair && n % 3) p.at(f, 'hat', o.chair[0], o.chair[1], n * 40, { up: 0.47, shelved: true });
  return bed;
}

// ---- 1. The casa: thick adobe, three rooms. One door; small windows; and a hatch in the roof with a ladder on both sides
export function casa() {
  const p = new Plan('casa', { name: 'The adobe house', ext: 0.42, int: 0.24, mat: 'adobe', paint: { style: 'adobe', wall: 'adobe', trim: 'blue', tint: [1, 0.87, 0.7] } }), y = 0.12, h = 2.9;
  const f = p.floor(y, h, {
    sala: [-5, -4, 1, 4, { wall: 'lime', dado: 'clay', floor: 'clay', ceil: 'vigas', lampAt: [-2, 0.6] }],
    bedroom: [1, 0, 5, 4, { wall: 'lime', dado: 'blue', floor: 'clay', ceil: 'vigas' }],
    store: [1, -4, 5, 0, { wall: 'lime', floor: 'clay', ceil: 'vigas', lampAt: [4.2, -1] }],
  });
  const small = { w: 0.95, sill: 0.8, top: 2.1, kind: 'deep', curtain: 'none', shutters: 'blue' };
  p.shell(f, -5, -4, 5, 4, { s: [D(-2, { kind: 'plank', w: 1.25, swing: -1 }), W(3, small)], n: [W(-1.4, small)], w: [W(0.6, small)], e: [W(3.2, small)] });
  p.wz(f, 1, -4, 4, [D(1.3, { kind: 'plank', hinge: 1 }), D(-1.6, { kind: 'plank' })]); p.wx(f, 0, 1, 5);
  p.slab(y, y, [-5.21, -4.21, 5.21, 4.21], [], { mat: 'adobe' });
  p.slab(y + h + 0.3, 0.3, [-5.21, -4.21, 5.21, 4.21], [[2.5, -2.9, 3.5, -1.9]], { mat: 'adobe', skin: 'adobe', roof: true });
  // the wall round the roof: low enough to shoot over standing, high enough to hide behind crouched. A gap for the ladder
  const t = y + h + 0.3, top = t + 0.72, P = (a, b, c, d) => p.solid([a, t, b, c, top, d], 'adobe', 'parapet');
  P(-5.21, 3.91, 5.21, 4.21); P(-5.21, -3.91, -4.91, 3.91); P(4.91, -3.91, 5.21, 3.91); P(-5.21, -4.21, -4.3, -3.91); P(-3.2, -4.21, 5.21, -3.91);
  p.hatch(3, -2.4, 1, 1, t, { id: 'roof' }); p.ladder(3, -2.82, 'n', y, t); p.ladder(-3.75, -4.33, 's', 0, t);
  // the big room: the corner fire, the table, the bench along the wall
  p.put(f, 'sala', 'kiva', 'n', -4.0); p.lamp(-4.0, y + 0.45, -3.2, { kind: 'fire' }); p.put(f, 'sala', 'firewood', 'n', -2.65);
  const tb = p.at(f, 'table', -2.1, 0.7, 0, {}); p.chairs(tb, 'ns'); p.on(tb, ['bottle', -0.3, 0.1], ['glass', 0.15, -0.15], ['plate', 0.45, 0.15], ['plate', -0.05, 0.22]);
  p.put(f, 'sala', 'bench', 'w', 2.6); p.put(f, 'sala', 'hutch', 'e', -3.05 + 0.1, {}); p.at(f, 'rug', -2.1, 0.7, 0, { w: 2.9, d: 2.3, v: 5 }); p.put(f, 'sala', 'picture', 'w', 2.6, { v: 3 }); p.put(f, 'sala', 'pegs', 's', -4.0); p.put(f, 'sala', 'trunk', 's', -0.2);
  p.put(f, 'sala', 'bucket', 'n', -1.5); p.put(f, 'sala', 'basket', 'e', 2.4); p.at(f, 'hat', -4.6, 2.4, 20, { up: 0.47 }); p.put(f, 'store', 'sack', 's', 2.3); p.put(f, 'store', 'sack', 'n', 2.6); // to pick up and throw
  bedroom(p, f, 'bedroom', 'e', 2.9 - 1.35, { win: 's', bed: 'bed', v: 2, trunk: 3.2, rug: [1.4, 2.0] }); p.put(f, 'bedroom', 'washstand', 's', 4.3);
  p.thing(f, 'barrel', 1.65, -3.35); p.thing(f, 'barrel', 1.65, -2.55); p.at(f, 'sacks', 4.2, -3.3, 0); p.thing(f, 'crate', 4.25, -2.25, { holds: 'ammo-revolver' }); p.put(f, 'store', 'shelf', 'e', -1.0); p.put(f, 'store', 'shelf', 's', 3.4);
  p.post(f, -3.2, 2.6, 200, { name: 'sala' }).post(f, 2.4, 2.6, 90, { name: 'bedroom' }).post(f, 2.6, -1.0, 90, { name: 'store' }).post({ y: t }, 0, 3.0, 180, { name: 'roof' });
  return p;
}

// ---- 2. The miner's cabin: three small rooms in a row. The front door or a window, no other way in
export function cabin() {
  const p = new Plan('cabin', { name: "The miner's cabin", mat: 'planks', paint: { style: 'boards', wall: 'boards', trim: 'grey', tint: [1.0, 0.97, 0.92] } }), y = 0.3, h = 2.75;
  const f = p.floor(y, h, {
    front: [-2.8, 2.2, 2.8, 6.4, { wall: 'news', floor: 'boards', ceil: 'boards' }],
    bedroom: [-2.8, -2, 2.8, 2.2, { wall: 'news', floor: 'boards', ceil: 'boards' }],
    kitchen: [-2.8, -6.4, 2.8, -2, { wall: 'boards', floor: 'boards', ceil: 'boards' }],
  });
  const sash = { sill: 0.62, top: 2.12, curtain: 'sack' };
  p.shell(f, -2.8, -6.4, 2.8, 6.4, { s: [D(-1.3, { kind: 'plank', swing: -1 }), W(1.3, sash)], n: [W(0.9, sash)], w: [W(4.4, sash), W(-4.6, sash)], e: [W(4.4, sash), W(0.6, sash)] });
  p.wx(f, 2.2, -2.8, 2.8, [D(1.5, { kind: 'plank' })]); p.wx(f, -2, -2.8, 2.8, [D(-1.5, { kind: 'plank', hinge: 1 })]);
  p.slab(y, y, [-2.91, -6.51, 2.91, 6.51]); p.slab(y + h + 0.16, 0.16, [-2.91, -6.51, 2.91, 6.51], [], { hidden: true });
  p.roof({ kind: 'gable', r: [-3.3, -6.85, 3.3, 6.85], y: y + h + 0.16, rise: 1.65, ridge: 'z', skin: 'shingle' });
  p.slab(y, y, [-2.91, 6.51, 2.91, 8.35], [], { porch: true }); p.slab(y + 2.68, 0.12, [-3.1, 6.4, 3.1, 8.55], [], { mat: 'roof', skin: 'porchroof', porchroof: true });
  for (const x of [-2.75, 0.1, 2.75]) p.solid([x - 0.07, y, 8.16, x + 0.07, y + 2.56, 8.3], 'post', 'post');
  p.put(f, 'front', 'potbelly', 'n', -1.75); p.put(f, 'front', 'rocker', 'e', 3.0, { gap: 0.25 }); const t = p.put(f, 'front', 'table', 'w', 4.5, {}); p.chairs(t, 'n'); p.on(t, ['lamp', 0.5, 0], ['bottle', -0.2, 0.1], ['glass', 0.05, 0.22]); p.put(f, 'front', 'pegs', 'n', 0.1); p.put(f, 'front', 'papers', 'e', 5.6, { v: 1 }); p.at(f, 'rug', 0.6, 4.4, 0, { w: 2, d: 1.5, v: 5 });
  p.on(t, ['hat', -0.38, -0.12]); p.put(f, 'front', 'bedroll', 's', 0.4); p.put(f, 'front', 'case', 'n', -1.0); p.put(f, 'kitchen', 'bucket', 'n', 0.5); p.put(f, 'kitchen', 'sack', 'w', -2.6);
  bedroom(p, f, 'bedroom', 'w', 0.2, { win: 'n', bed: 'ironbed', v: 1, trunk: 1.6, rug: [1.3, 1.8] }); p.put(f, 'bedroom', 'dresser', 'e', -1.0); p.put(f, 'bedroom', 'mirror', 'e', -1.0);
  p.put(f, 'kitchen', 'range', 'e', -5.2); p.put(f, 'kitchen', 'sink', 'n', -0.7); const k = p.at(f, 'table', -0.1, -3.7, 90); p.chairs(k, 'ew'); p.on(k, ['plate', 0.3, 0.15], ['jug', -0.3, -0.1], ['plate', -0.1, 0.2]); p.put(f, 'kitchen', 'shelf', 'e', -3.4); p.thing(f, 'barrel', -2.3, -5.9); p.at(f, 'firewood', 2.2, -3.0, 270); p.thing(f, 'crate', -2.2, -3.75, { holds: 'ammo-rifle' }); p.put(f, 'kitchen', 'pans', 'w', -3.2);
  p.post(f, 0.4, 5.3, 180, { name: 'front' }).post(f, 1.2, 0.4, 0, { name: 'bedroom' }).post(f, 1.4, -4.4, 0, { name: 'kitchen' });
  return p;
}

// ---- 3. The family house: two storeys under a gable, eight rooms. Front door, kitchen door, and the porch roof under the windows
export function family() {
  const p = new Plan('family', { name: 'The family house', mat: 'planks', paint: { style: 'siding', wall: 'siding', trim: 'white', tint: [0.6, 0.66, 0.52] } }), y = 0.3, h = 2.95, y2 = 3.55, h2 = 2.65;
  const g = p.floor(y, h, {
    hall: [-1.35, -4.5, 1.35, 4.5, { wall: 'paperA', dado: 'white', floor: 'oak', ceil: 'plaster', lampAt: [-0.65, 3.4], lampDrop: 0.6 }],
    parlour: [-5.5, 0, -1.35, 4.5, { wall: 'paperB', dado: 'dark', floor: 'oak', ceil: 'plaster' }], dining: [-5.5, -4.5, -1.35, 0, { wall: 'paperA', dado: 'dark', floor: 'oak', ceil: 'plaster' }],
    study: [1.35, 0, 5.5, 4.5, { wall: 'paperC', dado: 'dark', floor: 'oak', ceil: 'plaster' }], kitchen: [1.35, -4.5, 5.5, 0, { wall: 'cream', dado: 'green', floor: 'boards', ceil: 'plaster' }],
  });
  const u = p.floor(y2, h2, {
    landing: [-1.35, -4.5, 1.35, 4.5, { wall: 'paperA', dado: 'white', floor: 'oak', ceil: 'plaster', lampAt: [-0.65, -3.0], lampDrop: 0.6 }],
    bedroom: [-5.5, 0, -1.35, 4.5, { wall: 'paperC', floor: 'oak', ceil: 'plaster' }], girls: [-5.5, -4.5, -1.35, 0, { wall: 'paperB', floor: 'oak', ceil: 'plaster' }],
    guest: [1.35, 0, 5.5, 4.5, { wall: 'paperA', floor: 'oak', ceil: 'plaster' }], nursery: [1.35, -4.5, 5.5, 0, { wall: 'cream', dado: 'blue', floor: 'oak', ceil: 'plaster' }],
  });
  const s = { curtain: 'lace' }, q = { curtain: 'cloth' };
  p.shell(g, -5.5, -4.5, 5.5, 4.5, { s: [W(-4.4, s), W(-2.5, s), D(-0.1, { w: 1.3, kind: 'glazed', swing: -1 }), W(2.5, s), W(4.4, s)], n: [W(-3.4, s), W(-0.6, s), D(4.3, { kind: 'plank', swing: 1 }), W(2.4, { sill: 1.1, top: 2.2, curtain: 'cloth' })], w: [W(3.0, s), W(-2.5, s)], e: [W(3.0, s), W(-3.4, s)] });
  p.wz(g, -1.35, -4.5, 4.5, [D(2.6), D(-2.4, { hinge: 1 })]); p.wz(g, 1.35, -4.5, 4.5, [D(3.75), D(-3.1)]); p.wx(g, 0, -5.5, -1.35, [A(-3.4, { w: 2.0, top: 2.35 })]); p.wx(g, 0, 1.35, 5.5, [D(2.6)]);
  p.shell(u, -5.5, -4.5, 5.5, 4.5, { s: [W(-4.4, q), W(-2.5, q), W(0, q), W(2.5, q), W(4.4, q)], n: [W(-3.4, q), W(0, q), W(3.4, q)], w: [W(3.0, q), W(-2.5, q)], e: [W(3.0, q), W(-2.4, q)] });
  p.wz(u, -1.35, -4.5, 4.5, [D(3.3), D(-3.2, { hinge: 1 })]); p.wz(u, 1.35, -4.5, 4.5, [D(3.4), D(-3.2)]); p.wx(u, 0, -5.5, -1.35); p.wx(u, 0, 1.35, 5.5);
  p.slab(y, y, [-5.61, -4.61, 5.61, 4.61]); p.slab(y2, 0.3, [-5.61, -4.61, 5.61, 4.61], [[0.1, -1.58, 1.28, 2.3]]); p.slab(y2 + h2 + 0.18, 0.18, [-5.61, -4.61, 5.61, 4.61], [], { hidden: true });
  p.stair(0.7, 3.1, 'n', y, y2 - y, 13 * 0.36, 1.16, { n: 13, rail: 'l' }); p.rail(0.06, -1.5, 0.06, 2.34, y2); p.rail(0.06, 2.34, 1.27, 2.34, y2);
  p.roof({ kind: 'gable', r: [-6.0, -5.1, 6.0, 5.1], y: y2 + h2 + 0.18, rise: 2.6, ridge: 'x', skin: 'shingle', chimneys: [[-4.6, 0], [4.7, -1.2]] });
  p.slab(y, y, [-5.61, 4.61, 5.61, 6.95], [], { porch: true }); p.slab(y + 2.82, 0.14, [-5.8, 4.6, 5.8, 7.15], [], { mat: 'roof', skin: 'porchroof', porchroof: true });
  for (const x of [-5.4, -2.7, -1.0, 0.8, 2.7, 5.4]) p.solid([x - 0.08, y, 6.72, x + 0.08, y + 2.68, 6.88], 'post', 'turned'); p.rail(-5.4, 6.8, -1.0, 6.8, y, { kind: 'turned' }); p.rail(0.8, 6.8, 5.4, 6.8, y, { kind: 'turned' }); p.slab(0.16, 0.16, [3.5, -5.5, 5.1, -4.61], [], { porch: true });
  p.at({ y }, 'rocker', -3.9, 5.7, 170); p.at({ y }, 'bench', 3.7, 5.0, 0);
  // below
  p.put(g, 'hall', 'clock', 'w', 0.3); p.put(g, 'hall', 'coatstand', 'w', 4.0); p.at(g, 'rug', -0.6, 1.0, 0, { w: 0.9, d: 4.2, v: 3 }); p.put(g, 'hall', 'picture', 'w', 1.35, { v: 2 });
  p.put(g, 'parlour', 'hearth', 'w', 0.0 + 1.0, {}); p.lamp(-5.0, y + 0.4, 1.0, { kind: 'fire' }); p.at(g, 'sofa', -2.6, 3.65, 180, { v: 1 }); p.at(g, 'armchair', -2.1, 1.0, 270, { v: 1 }); const c = p.at(g, 'roundtable', -3.5, 2.3); p.on(c, ['lamp', 0, 0], ['plate', 0.3, 0.1]); p.at(g, 'rug', -3.4, 2.2, 0, { w: 2.6, d: 2.8, v: 0 }); p.put(g, 'parlour', 'picture', 'e', 1.3, { v: 1 });
  const dt = p.at(g, 'table', -3.4, -2.3, 90); p.chairs(dt, 'ew'); p.on(dt, ['jug', 0, 0], ['plate', 0.4, 0.2], ['plate', -0.4, 0.2], ['plate', 0.4, -0.2], ['glass', -0.35, -0.22]); p.at(g, 'rug', -3.4, -2.3, 0, { w: 2.6, d: 3, v: 2 }); p.put(g, 'dining', 'hutch', 'w', -4.05 + 0.35); p.put(g, 'dining', 'dresser', 'n', -2.0);
  const sd = p.at(g, 'flatdesk', 3.75, 2.75, 180); p.on(sd, ['lamp', 0.6, 0.1], ['register', -0.1, 0], ['bottle', -0.6, 0.1]); p.thing(g, 'chair', 3.75, 3.6, { rot: 175 }); p.put(g, 'study', 'bookcase', 'e', 0.95); p.put(g, 'study', 'bookcase', 'n', 4.4); p.put(g, 'study', 'armchair', 'w', 1.5, { v: 2 }); p.at(g, 'rug', 3.4, 2.2, 0, { w: 2, d: 2.4, v: 1 }); p.put(g, 'study', 'picture', 'w', 1.5, { v: 3 });
  p.put(g, 'kitchen', 'range', 'e', -1.2); p.put(g, 'kitchen', 'sink', 'n', 2.4); const kt = p.at(g, 'table', 3.0, -2.0, 0); p.on(kt, ['jug', 0.4, 0.1], ['plate', -0.3, 0.1], ['lamp', 0, -0.2]); p.chairs(kt, 's'); p.at(g, 'firewood', 5.05, -2.35, 270); p.put(g, 'kitchen', 'pans', 's', 4.5);
  p.put(g, 'kitchen', 'bucket', 'w', -2.2); p.put(g, 'kitchen', 'basket', 'w', -1.4); p.put(g, 'dining', 'basket', 's', -4.6);
  // above
  bedroom(p, u, 'bedroom', 'w', 1.6, { win: 's', bed: 'bigbed', v: 0, rug: [2.2, 2.6] }); p.put(u, 'bedroom', 'dresser', 'n', -2.4); p.put(u, 'bedroom', 'mirror', 'n', -2.4); p.put(u, 'bedroom', 'wardrobe', 'e', 1.4); p.thing(u, 'chair', -3.4, 4.0, { rot: 160 });
  bedroom(p, u, 'girls', 'w', -1.3, { win: 'n', v: 1, rug: [1.6, 2.4] }); p.put(u, 'girls', 'bed', 'w', -3.65, { v: 2 }); p.put(u, 'girls', 'washstand', 'e', -1.2); p.put(u, 'girls', 'mirror', 'e', -1.2); p.put(u, 'girls', 'trunk', 's', -3.0);
  bedroom(p, u, 'guest', 'e', 1.5, { win: 's', v: 2 }); p.put(u, 'guest', 'wardrobe', 'n', 2.3); p.at(u, 'screen', 2.4, 1.9 + 0.2, 90);
  p.put(u, 'nursery', 'crib', 'e', -1.4); p.put(u, 'nursery', 'rocker', 's', 3.4, { gap: 0.3 }); p.put(u, 'nursery', 'bed', 'n', 4.75, { v: 3 }); p.put(u, 'nursery', 'dresser', 'n', 2.4); p.at(u, 'rug', 3.2, -2, 0, { w: 1.8, d: 1.8, v: 4 });
  p.put(u, 'landing', 'sidetable', 'n', -0.95); p.put(u, 'landing', 'picture', 'w', 0.8, { v: 0 }); p.at(u, 'rug', -0.6, 0.6, 0, { w: 0.9, d: 3.4, v: 3 });
  p.post(g, -4.7, 3.7, 90, { name: 'parlour' }).post(g, 3.2, 1.2, 90, { name: 'study' }).post(g, 2.4, -3.2, 90, { name: 'kitchen' }).post(u, -0.6, -2.6, 180, { name: 'landing' }).post(u, -3.0, 3.6, 180, { name: 'bedroom' }).post(u, 3.0, 3.6, 180, { name: 'guest' }).post({ y: y + 2.82 }, 0, 6.0, 180, { name: 'porchroof' });
  return p;
}

// ---- 4. The house over the shop: rooms below, a home above. A balcony with its own stairs and door; a hatch between the two
export function balcony() {
  const p = new Plan('balcony', { name: 'The balcony house', mat: 'planks', paint: { style: 'siding', wall: 'siding', trim: 'white', tint: [0.8, 0.64, 0.42] } }), y = 0.3, h = 3.0, y2 = 3.55, h2 = 2.8;
  const g = p.floor(y, h, { sitting: [-4.5, 0.6, 4.5, 5.5, { wall: 'paperB', dado: 'dark', floor: 'oak', ceil: 'plaster' }], kitchen: [-4.5, -5.5, 0, 0.6, { wall: 'cream', dado: 'green', floor: 'boards', ceil: 'plaster', lampAt: [-2.2, -1.4] }], bedroom: [0, -5.5, 4.5, 0.6, { wall: 'paperC', floor: 'boards', ceil: 'plaster' }] });
  const u = p.floor(y2, h2, { parlour: [-4.5, 1, 4.5, 5.5, { wall: 'paperA', dado: 'dark', floor: 'oak', ceil: 'plaster' }], back: [-4.5, -5.5, 0, 1, { wall: 'paperC', floor: 'oak', ceil: 'plaster', lampAt: [-2.2, -1.2] }], front: [0, -5.5, 4.5, 1, { wall: 'paperB', floor: 'oak', ceil: 'plaster' }] });
  const s = { curtain: 'cloth' }, l = { curtain: 'lace' };
  p.shell(g, -4.5, -5.5, 4.5, 5.5, { s: [W(-3.2, { w: 1.5, ...l }), D(-0.6, { w: 1.3, kind: 'glazed', swing: -1 }), W(2.4, { w: 1.7, ...l })], n: [D(-3.4, { kind: 'plank' }), W(-1.1, { sill: 1.1, ...s }), W(2.3, s)], w: [W(3.0, l), W(-1.6, s)], e: [W(-3.2, s)] });
  p.wx(g, 0.6, -4.5, 4.5, [D(-2.2), D(1.6, { hinge: 1 })]); p.wz(g, 0, -5.5, 0.6, [D(-1.2)]);
  p.shell(u, -4.5, -5.5, 4.5, 5.5, { s: [W(-3.2, s), W(-1.2, s), D(1.2, { kind: 'glazed', swing: -1 }), W(3.2, s)], n: [W(-1.2 - 1.6 + 2.0, s), W(2.3, s)], w: [W(3.2, s), W(-2.2, s)], e: [W(-2.6, s)] });
  p.wx(u, 1, -4.5, 4.5, [D(-1.2, { hinge: 1 }), D(1.4)]); p.wz(u, 0, -5.5, 1, []);
  p.slab(y, y, [-4.61, -5.61, 4.61, 5.61]); p.slab(y2, 0.25, [-4.61, -5.61, 4.61, 5.61], [[-3.9, -4.3, -2.9, -3.3]]); p.slab(y2 + h2 + 0.25, 0.25, [-4.85, -5.85, 4.85, 5.75], [], { mat: 'roof', skin: 'tar', roof: true });
  p.solid([-4.61, y2 + h2 + 0.25, 5.41, 4.61, y2 + h2 + 1.55, 5.61], 'planks', 'falsefront'); p.signs.push({ text: 'ROOMS', x: 0, y: y2 + h2 + 0.95, z: 5.64, w: 4.4, h: 0.85, face: 's' });
  p.hatch(-3.4, -3.8, 1, 1, y2, { id: 'floor' }); p.ladder(-3.4, -4.22, 'n', y, y2);
  // the balcony and its stairs, along the east side
  p.slab(y2, 0.2, [-4.75, 5.61, 5.95, 7.7], [], { porch: true, skin: 'deck' }); p.slab(y2, 0.2, [4.61, 5.39, 5.95, 5.61], [], { porch: true, skin: 'deck' }); p.slab(y, y, [-4.61, 5.61, 4.61, 7.6], [], { porch: true });
  p.stair(5.32, 5.39 - 14 * 0.365, 's', 0, y2, 14 * 0.365, 1.16, { n: 14, rail: 'l', outside: true });
  p.rail(-4.69, 7.62, 5.89, 7.62, y2, { kind: 'turned' }); p.rail(-4.69, 5.7, -4.69, 7.62, y2, { kind: 'turned' }); p.rail(5.89, 5.4, 5.89, 7.62, y2, { kind: 'turned' });
  for (const x of [-4.6, -1.6, 1.6, 4.6, 5.85]) p.solid([x - 0.08, x > 5 ? 0 : y, 7.46, x + 0.08, y2 - 0.2, 7.62], 'post', 'post');
  for (const x of [-4.6, -1.6, 1.6, 4.6]) p.solid([x - 0.06, y2 + 0.96, 7.56, x + 0.06, y2 + 2.5, 7.68], 'post', 'post'); p.slab(y2 + 2.62, 0.12, [-4.85, 5.6, 4.85, 7.85], [], { mat: 'roof', skin: 'porchroof', porchroof: true });
  // below: a sitting room, a kitchen, a bedroom
  p.put(g, 'sitting', 'hearth', 'e', 3.2); p.lamp(3.9, y + 0.4, 3.2, { kind: 'fire' }); p.at(g, 'sofa', 1.7, 4.55, 180, { v: 2 }); p.at(g, 'armchair', 1.9, 1.9, 340 - 340 + 0, { v: 0 }); p.at(g, 'rug', 2.0, 3.2, 0, { w: 2.6, d: 2.4, v: 1 }); const t = p.at(g, 'table', -2.9, 3.0, 0); p.chairs(t, 'ns'); p.on(t, ['lamp', 0, 0], ['bottle', 0.4, 0.15], ['glass', 0.2, 0.25], ['glass', -0.45, -0.2]); p.put(g, 'sitting', 'bookcase', 'w', 1.35); p.put(g, 'sitting', 'picture', 'n', 0, { v: 2 }); p.put(g, 'sitting', 'clock', 'n', 3.9);
  p.put(g, 'kitchen', 'range', 'w', -0.3); p.put(g, 'kitchen', 'sink', 'n', -1.1); p.put(g, 'kitchen', 'hutch', 'e', -3.6); const k = p.at(g, 'table', -1.75, -1.9, 0); p.on(k, ['plate', 0.3, 0.1], ['jug', -0.35, 0]); p.thing(g, 'chair', -1.8, -1.2, { rot: 170 }); p.put(g, 'kitchen', 'pans', 'w', -3.0); p.thing(g, 'barrel', -4.0, -2.9);
  p.put(g, 'kitchen', 'bucket', 's', -1.0); p.put(g, 'sitting', 'hat', 'w', 2.5); p.put(g, 'sitting', 'bag', 's', 0.4); p.put(g, 'kitchen', 'sack', 'w', -2.2);
  bedroom(p, g, 'bedroom', 'e', -1.0, { win: 'n', v: 1, trunk: -4.0 }); p.put(g, 'bedroom', 'wardrobe', 'n', 3.65 - 0.0); p.put(g, 'bedroom', 'washstand', 's', 3.4);
  // above
  p.put(u, 'parlour', 'sofa', 'w', 3.2 - 0.0, { v: 0 }); const rt = p.at(u, 'roundtable', -1.6, 3.4); p.chairs(rt, 'ens'); p.on(rt, ['bottle', 0.1, 0.1], ['glass', -0.2, 0.15], ['glass', 0.2, -0.2], ['lamp', 0, -0.05]); p.at(u, 'rug', -1.9, 3.3, 0, { w: 3.2, d: 2.6, v: 2 }); p.put(u, 'parlour', 'desk', 'e', 4.2 - 0.0); p.thing(u, 'chair', 3.2, 4.2, { rot: 80 }); p.put(u, 'parlour', 'bookcase', 'e', 2.2); p.put(u, 'parlour', 'potbelly', 'n', 0.05); p.put(u, 'parlour', 'picture', 'n', -3.2, { v: 1 });
  bedroom(p, u, 'back', 'w', -0.6, { win: 's', bed: 'bigbed', v: 3 }); p.put(u, 'back', 'dresser', 'e', -1.0); p.put(u, 'back', 'mirror', 'e', -1.0); p.put(u, 'back', 'trunk', 'e', -3.2);
  bedroom(p, u, 'front', 'e', -0.5, { win: 'n', v: 0 }); p.put(u, 'front', 'wardrobe', 'w', -1.8); p.put(u, 'front', 'washstand', 'n', 3.7); p.at(u, 'screen', 1.3, -4.1, 60 - 60 + 90);
  p.post(g, 0.4, 3.8, 180, { name: 'sitting' }).post(g, -2.7, -0.6, 0, { name: 'kitchen' }).post(g, 1.2, -2.6, 0, { name: 'bedroom' }).post(u, 0.4, 2.2, 180, { name: 'parlour' }).post(u, -1.3, -2.6, 270, { name: 'back' }).post({ y: y2 }, -2.4, 6.6, 180, { name: 'balcony' });
  return p;
}

// ---- 5. The ranch house: stone, in an L round a porch, four rooms. Two doors to the porch and one at the back
/** own: his own (the level between the levels), with a wall for his weapons where another has a bookcase and a gun rack. */
export function ranch(own = false) {
  const p = new Plan(own === true ? 'home' : 'ranch', { name: 'The ranch house', ext: 0.32, int: 0.16, mat: 'stone', paint: { style: 'stone', wall: 'stone', trim: 'dark', tint: [1, 0.97, 0.92] } }), y = 0.3, h = 2.9, t = y + h;
  const f = p.floor(y, h, { kitchen: [-7, -5.5, -1.8, 0, { wall: 'lime', dado: 'green', floor: 'boards', ceil: 'beams' }], living: [-1.8, -5.5, 3, 0, { wall: 'lime', dado: 'dark', floor: 'oak', ceil: 'beams' }], bedroom: [3, -5.5, 7, 0, { wall: 'paperC', floor: 'oak', ceil: 'beams' }], bunks: [-7, 0, -1.8, 5.5, { wall: 'boards', floor: 'boards', ceil: 'beams' }] });
  const s = { curtain: 'cloth', shutters: 'dark' }, X = { ext: true };
  p.wx(f, -5.5, -7, 7, [W(-6.0 + 0.6, s), D(-3.4, { kind: 'plank' }), W(0.6, s), W(5, s)], X); p.wz(f, -7, -5.5, 5.5, [W(-2.0, s), W(3.3, s)], X); p.wx(f, 5.5, -7, -1.8, [W(-4.4, { w: 1.3, ...s })], X); p.wz(f, -1.8, 0, 5.5, [D(1.5, { kind: 'plank', swing: 1 }), W(4.0, s)], X); p.wx(f, 0, -1.8, 7, [D(0.9, { kind: 'plank', w: 1.3, swing: -1 }), W(4.9, s)], X); p.wz(f, 7, -5.5, 0, [W(-2.7, s)], X);
  p.wx(f, 0, -7, -1.8, [D(-5.6, { kind: 'plank' })]); p.wz(f, -1.8, -5.5, 0, [D(-1.7, { kind: 'plank', hinge: 1 })]); p.wz(f, 3, -5.5, 0, [D(-4.2, { kind: 'plank' })]);
  p.slab(y, y, [-7.16, -5.66, 7.16, 0.16], [], { mat: 'stone' }); p.slab(y, y, [-7.16, 0.16, -1.64, 5.66], [], { mat: 'stone' }); p.slab(t + 0.16, 0.16, [-7.16, -5.66, 7.16, 0.16], [], { hidden: true }); p.slab(t + 0.16, 0.16, [-7.16, 0.16, -1.64, 5.66], [], { hidden: true });
  p.roof({ kind: 'gable', r: [-7.6, -6.1, 7.6, 0.6], y: t + 0.16, rise: 1.9, ridge: 'x', skin: 'shingle', chimneys: [[2.55, -3.3]] }); p.roof({ kind: 'gable', r: [-7.55, -2.5, -1.25, 6.1], y: t + 0.16, rise: 1.75, ridge: 'z', skin: 'shingle' });
  p.slab(y, y, [-1.64, 0.16, 7.16, 2.7], [], { porch: true }); p.slab(y + 2.72, 0.12, [-1.5, 0.3, 7.35, 2.95], [], { mat: 'roof', skin: 'porchroof', porchroof: true }); for (const x of [1.9, 4.5, 7.05]) p.solid([x - 0.09, y, 2.5, x + 0.09, y + 2.6, 2.68], 'post', 'post');
  p.at({ y }, 'bench', 3.0, 0.4, 0); p.thing({ y }, 'barrel', 6.7, 0.65);
  p.put(f, 'kitchen', 'range', 'w', -4.6); p.put(f, 'kitchen', 'hutch', 'e', -4.3 + 0.0); p.put(f, 'kitchen', 'sink', 'n', -4.65 - 0.9 + 0.25); const k = p.at(f, 'table', -4.3, -2.4, 90); p.chairs(k, 'ew'); p.on(k, ['jug', 0.1, 0], ['plate', 0.45, 0.2], ['plate', -0.45, 0.2], ['plate', -0.4, -0.2], ['lamp', -0.1, 0.0]); p.put(f, 'kitchen', 'firewood', 'w', -3.35); p.put(f, 'kitchen', 'pans', 's', -3.2); p.put(f, 'kitchen', 'sacks', 's', -2.6);
  p.put(f, 'living', 'hearth', 'e', -1.9); p.lamp(2.4, y + 0.4, -1.9, { kind: 'fire' }); p.at(f, 'sofa', 0.35, -2.0 + 0.0, 90, { v: 2 }); p.at(f, 'armchair', 1.6, -4.7 + 0.35, 0, { v: 1 }); p.at(f, 'rug', 1.3, -2.1, 0, { w: 2.2, d: 2.6, v: 5 }); if (own === true) { p.put(f, 'living', 'bookcase', 'n', 2.15); p.solid([-1.72, y, -5.3, -1.27, y + 0.9, -2.34], 'wood', null); p.lamp(-0.75, y + 2.45, -3.82, { hang: 0.35, power: 1.25 }); } else { p.put(f, 'living', 'bookcase', 'w', -4.5); p.put(f, 'living', 'gunrack', 'w', -3.12); } p.at(f, 'deer', 2.1, -1.9, 270, { up: 1.75 }); p.put(f, 'living', 'trunk', 'n', -0.75); p.put(f, 'living', 'pegs', 's', -0.7);
  bedroom(p, f, 'bedroom', 'e', -1.3, { win: 'n', bed: 'bigbed', v: 2 }); p.put(f, 'bedroom', 'wardrobe', 'w', -2.2); p.put(f, 'bedroom', 'dresser', 'n', 6.2 - 2.6 + 0.0 + 0.1); p.put(f, 'bedroom', 'washstand', 'w', -0.7);
  for (const [z, v] of [[1.9, 1], [4.7, 3]]) p.put(f, 'bunks', 'bed', 'w', z, { v }); p.put(f, 'bunks', 'potbelly', 'e', 2.75); const c = p.at(f, 'roundtable', -3.6, 3.9); p.on(c, ['bottle', 0.1, 0], ['glass', -0.2, 0.2]); p.at(f, 'stool', -3.6, 4.85, 0); p.at(f, 'stool', -2.8, 3.5, 0); p.put(f, 'bunks', 'trunk', 's', -2.6); p.put(f, 'bunks', 'pegs', 'n', -3.4);
  p.on(c, ['hat', 0.12, -0.3]); p.put(f, 'bunks', 'bedroll', 'w', 3.3); p.put(f, 'bunks', 'bag', 's', -4.2); p.put(f, 'bunks', 'case', 'e', 4.4); p.put(f, 'kitchen', 'bucket', 'e', -3.0);
  p.post(f, -5.6, -1.0, 270, { name: 'kitchen' }).post(f, 0.2, -4.6, 180, { name: 'living' }).post(f, 4.6, -4.0, 180, { name: 'bedroom' }).post(f, -4.6, 3.0, 180, { name: 'bunks' }).post({ y }, 5.6, 1.6, 180, { name: 'porch' });
  return p;
}
