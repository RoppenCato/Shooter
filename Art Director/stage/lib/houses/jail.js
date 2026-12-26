// The sheriff's office with the jail behind it: six cells on both sides of a passage, a barred door between. Ways in: the front,
// the iron door at the back, the hatch in the roof (a ladder outside), and the hole a prisoner left in the wall of his cell.
// Virgil, AD, 2026-12-24 (Robin: "a prison with prisoners behind bars. Thats connected to the sheriffs office"; the plan is mine).
import { Plan, D, W, A } from './plan.js';

export function jail() {
  const p = new Plan('jail', { name: 'The sheriff and the jail', ext: 0.4, int: 0.26, mat: 'stone', paint: { style: 'stone', wall: 'stone', trim: 'dark', tint: [1, 0.96, 0.9] } }), y = 0.12, h = 3.1, t = y + h + 0.32;
  const cell = { wall: 'stone', floor: 'flags', ceil: 'beams', lamp: false };
  const f = p.floor(y, h, {
    office: [-6.5, 2.5, 2.2, 8, { wall: 'lime', dado: 'green', floor: 'boards', ceil: 'beams', lampAt: [-2.6, 5.6] }], deputy: [2.2, 2.5, 6.5, 8, { wall: 'lime', dado: 'green', floor: 'boards', ceil: 'beams' }],
    passage: [-1.6, -7.5, 1.6, 2.5, { wall: 'stone', floor: 'flags', ceil: 'beams', lampAt: [0, 0.2] }],
    cell1: [-6.5, -0.83, -1.6, 2.5, cell], cell2: [-6.5, -4.17, -1.6, -0.83, cell], cell3: [-6.5, -7.5, -1.6, -4.17, cell], cell4: [1.6, -0.83, 6.5, 2.5, cell], cell5: [1.6, -4.17, 6.5, -0.83, cell], cell6: [1.6, -7.5, 6.5, -4.17, cell],
  });
  p.lamp(0, y + 2.4, -5.4, { hang: 0.7 });
  const bars = { w: 0.9, sill: 1.75, top: 2.55, kind: 'bars' }, off = { w: 1.1, sill: 0.85, top: 2.2, kind: 'bars' };
  p.shell(f, -6.5, -7.5, 6.5, 8, {
    s: [W(-5.2, off), D(-2.6, { kind: 'plank', w: 1.35, swing: -1 }), W(0.2, off), W(4.3, off)], n: [D(0, { kind: 'iron', w: 1.3, swing: 1 })],
    w: [W(5.2, off), W(0.85, bars), W(-2.5, bars), W(-5.8, bars)], e: [W(5.2, off), W(0.85, bars), W(-2.5, bars), A(-5.5, { w: 1.15, top: 1.55, kind: 'breach' })],
  });
  p.wx(f, 2.5, -6.5, 6.5, [D(0, { kind: 'bars', w: 1.4 })]); p.wz(f, 2.2, 2.5, 8, [D(4.0, { kind: 'plank' })]);
  for (const z of [-0.83, -4.17]) { p.wx(f, z, -6.5, -1.6, [], { mat: 'stone' }); p.wx(f, z, 1.6, 6.5, [], { mat: 'stone' }); }
  // the fronts of the cells: bars from floor to beam, a barred door in each
  const runs = [];
  for (const s of [-1, 1]) for (const [a, b, door, open] of [[-0.7, 2.37, 1.6, false], [-4.04, -0.96, -1.8, false], [-7.3, -4.3, -5.2, s > 0]]) { runs.push([s * 1.6, a, s * 1.6, door - 0.6], [s * 1.6, door + 0.6, s * 1.6, b]); p.barDoor(f, s * 1.6, door, 'z', { w: 1.2, h: 2.15, open, swing: s, hinge: 1 }); }
  p.extra.push({ cage: true, y, h, runs, doors: true });
  p.slab(y, y, [-6.7, -7.7, 6.7, 8.2], [], { mat: 'stone', skin: 'flags' }); p.slab(t, 0.32, [-6.7, -7.7, 6.7, 8.2], [[-0.5, -4.0, 0.5, -3.0]], { mat: 'stone', skin: 'tar', roof: true });
  const top = t + 0.75, P = (a, b, c, d, e = top) => p.solid([a, t, b, c, e, d], 'stone', 'parapet');
  P(-6.7, 7.8, 6.7, 8.2, t + 1.15); P(-6.7, -7.3, -6.3, 7.8); P(6.3, -6.6, 6.7, 7.8); P(-6.7, -7.7, 6.7, -7.3); P(6.3, -7.3, 6.7, -7.29);
  p.signs.push({ text: 'SHERIFF', x: -2.6, y: t + 0.55, z: 8.23, w: 4.6, h: 0.8, face: 's' }, { text: 'JAIL', x: 4.3, y: t + 0.55, z: 8.23, w: 1.9, h: 0.7, face: 's' });
  p.hatch(0, -3.5, 1, 1, t, { id: 'roof', kind: 'grate' }); p.ladder(0, -3.92, 'n', y, t); p.ladder(6.83, -6.95, 'w', 0, t);
  p.slab(y, y, [-6.7, 8.2, 2.4, 10.3], [], { mat: 'stone', skin: 'deck', porch: true }); p.slab(y + 2.85, 0.14, [-6.9, 8.2, 2.6, 10.5], [], { mat: 'roof', skin: 'porchroof', porchroof: true }); for (const x of [-6.5, -3.9, -1.3, 2.2]) p.solid([x - 0.09, y, 10.08, x + 0.09, y + 2.71, 10.26], 'post', 'post');
  p.at({ y }, 'bench', -5.2, 8.45, 0); p.thing({ y }, 'barrel', 1.7, 8.6);
  // the office
  const d = p.at(f, 'flatdesk', -3.4, 4.35, 0); p.on(d, ['lamp', -0.6, -0.15], ['register', 0.1, 0.05], ['bottle', 0.65, -0.2], ['glass', 0.5, -0.05]); p.thing(f, 'chair', -3.4, 3.55, { rot: 0 }); p.thing(f, 'chair', -3.0, 5.4, { rot: 170 }); p.thing(f, 'chair', -4.3, 5.3, { rot: 200 });
  p.put(f, 'office', 'gunrack', 'n', -5.4); p.put(f, 'office', 'keyrack', 'n', -3.4); p.put(f, 'office', 'papers', 'n', -1.55, { v: 0 }); p.put(f, 'office', 'safe', 'w', 3.55 - 0.0 + 0.2); p.put(f, 'office', 'potbelly', 'e', 6.4); p.put(f, 'office', 'papers', 'e', 5.35, { v: 2 }); p.put(f, 'office', 'bench', 'w', 6.7); p.put(f, 'office', 'pegs', 's', -4.05); p.put(f, 'office', 'papers', 's', -1.25, { v: 1 }); p.at(f, 'spittoon', 1.5, 3.17); p.put(f, 'office', 'bookcase', 'n', 1.45); p.at(f, 'rug', -3.4, 4.9, 0, { w: 2.6, d: 2.2, v: 5 });
  p.put(f, 'office', 'hat', 's', -2.8); p.put(f, 'office', 'bag', 'e', 7.2); p.put(f, 'office', 'bedroll', 'w', 5.4);
  // the deputy sleeps here
  p.put(f, 'deputy', 'ironbed', 'e', 3.6, { v: 1 }); p.put(f, 'deputy', 'washstand', 'n', 3.1); p.put(f, 'deputy', 'mirror', 'n', 3.1); p.put(f, 'deputy', 'trunk', 'e', 5.0 - 0.0 - 0.3 + 1.6); const q = p.at(f, 'roundtable', 3.3, 6.5); p.on(q, ['bottle', 0.2, 0], ['glass', -0.2, 0.1], ['lamp', 0, -0.25]); p.thing(f, 'chair', 4.0, 6.9, { rot: 250 }); p.at(f, 'stool', 3.2, 5.6); p.put(f, 'deputy', 'pegs', 'w', 6.6); p.at(f, 'rug', 4.4, 4.6, 0, { w: 1.5, d: 1.4, v: 1 });
  // the cells
  for (const [n, s, z0, z1] of [[1, -1, -0.83, 2.5], [2, -1, -4.17, -0.83], [3, -1, -7.5, -4.17], [4, 1, -0.83, 2.5], [5, 1, -4.17, -0.83], [6, 1, -7.5, -4.17]]) {
    const room = `cell${n}`, north = n !== 6 && n % 2 === 1; p.at(f, 'bunk', s * 5.3, north ? z0 + 0.6 : z1 - 0.6, s > 0 ? 270 : 90, { v: n }); p.at(f, 'bucket', s * 6.0, north ? z1 - 0.4 : z0 + 0.45, 0); if (n % 2) p.at(f, 'stool', s * 2.9, (z0 + z1) / 2 + 0.7, 0);
    if (n !== 6 && n !== 3) p.post(f, s * [0, 2.15, 3.4, 0, 2.2, 4.6][n], [0, 0.35, -2.9, 0, 0.2, -2.7][n], s > 0 ? 90 : 270, { name: `prisoner${n}`, for: 'prisoner' });
  }
  p.at(f, 'stool', 0.98, 1.95); p.at(f, 'bucket', -1.1, -7.0);
  p.post(f, -1.0, 6.6, 180, { name: 'office' }).post(f, 3.2, 5.0, 90, { name: 'deputy' }).post(f, 0.4, -5.8, 180, { name: 'passage' }).post({ y: t }, -4.0, 6.6, 180, { name: 'roof' }).post({ y }, 0.6, 9.4, 180, { name: 'porch' });
  return p;
}
