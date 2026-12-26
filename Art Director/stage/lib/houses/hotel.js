// The hotel: four storeys. Below: a lobby two floors high with a gallery round it, the restaurant, the kitchen behind it, the
// parlour, the office. Above: the gathering room and the bridal suite, then two floors of bedrooms, then the roof. Ways in:
// the front doors, the restaurant's own door, the kitchen's, the back door, the baggage door, the balcony (its own stairs
// from the street), and the hatch in the roof.   Virgil, AD, 2026-12-24 (Robin's order; the plan is mine).
import { Plan, D, W, A } from './plan.js';
import { bedroom } from './homes.js';

export function hotel() {
  const p = new Plan('hotel', { name: 'The hotel', mat: 'planks', paint: { style: 'siding', wall: 'siding', trim: 'cream', tint: [0.62, 0.78, 0.76], grand: true } });
  const Y = [0.3, 4.3, 7.8, 11.3], H = [3.7, 3.2, 3.2, 3.2], TOP = 14.8, X = 12, Z = 7.5, o = 0.11;
  const hall = { wall: 'paperA', dado: 'dark', floor: 'oak', ceil: 'plaster', lampDrop: 0.7 }, guest = (n) => ({ wall: ['paperA', 'paperB', 'paperC'][n % 3], floor: 'oak', ceil: 'plaster' }), back = { wall: 'cream', dado: 'green', floor: 'boards', ceil: 'plaster' };
  const g = p.floor(Y[0], H[0], {
    lobby: [-4.8, -1, 4.8, 7.5, { wall: 'paperB', dado: 'dark', floor: 'tiles', ceil: 'tin', lamp: false }], stairs: [-2.4, -5.9, 2.4, -1, { wall: 'paperB', dado: 'dark', floor: 'tiles', lamp: false }],
    restaurant: [-12, -1, -4.8, 7.5, { wall: 'paperC', dado: 'dark', floor: 'oak', ceil: 'tin', lampAt: [-8.4, 5.2], lampDrop: 1.0 }], kitchen: [-12, -7.5, -4.8, -1, { ...back, floor: 'flags', lampDrop: 1.0 }], pantry: [-4.8, -7.5, -2.4, -1, back],
    passage: [-2.4, -7.5, 2.4, -5.9, back], office: [2.4, -7.5, 6.4, -1, { ...hall, wall: 'paperC' }], baggage: [6.4, -7.5, 9.4, -1, back], porter: [9.4, -7.5, 12, -5.2, back], service: [9.4, -5.2, 12, -1, { ...back, lamp: false }],
    easthall: [4.8, -1, 12, 1, hall], parlour: [4.8, 1, 12, 7.5, { wall: 'paperA', dado: 'dark', floor: 'oak', ceil: 'plaster', lampDrop: 1.0 }],
  });
  p.lamp(-8.4, Y[0] + 2.7, 1.6, { hang: 1.0 });
  const f1 = p.floor(Y[1], H[1], {
    gathering: [-12, -1, -4.8, 7.5, { wall: 'paperB', dado: 'dark', floor: 'oak', ceil: 'tin', lampAt: [-8.4, 4.4], lampDrop: 1.0 }], library: [-12, -7.5, -7.2, -1, { wall: 'paperC', dado: 'dark', floor: 'oak', ceil: 'plaster' }], north2: [-7.2, -7.5, -2.4, -1, guest(0)], stairs2: [-2.4, -7.5, 2.4, -1, { ...hall, lamp: false }],
    north3: [2.4, -7.5, 7.2, -1, guest(2)], bath: [7.2, -7.5, 9.4, -1, back], linen: [9.4, -7.5, 12, -5.2, back], service: [9.4, -5.2, 12, -1, { ...back, lamp: false }], gallery: [-4.8, -1, 12, 1, { ...hall, lampAt: [7.2, 0] }], well: [-4.8, 1, 4.8, 7.5, { wall: 'paperB', dado: 'dark', ceil: 'tin', lamp: false }], suite: [4.8, 1, 12, 7.5, { wall: 'paperB', dado: 'white', floor: 'oak', ceil: 'plaster' }],
  });
  const beds = (k) => ({ corridor: [-12, -1, 12, 1, { ...hall, lampAt: [-6, 0] }], south1: [-12, 1, -7.2, 7.5, guest(k)], south2: [-7.2, 1, -2.4, 7.5, guest(k + 1)], south3: [-2.4, 1, 2.4, 7.5, guest(k + 2)], south4: [2.4, 1, 7.2, 7.5, guest(k)], south5: [7.2, 1, 12, 7.5, guest(k + 1)], north1: [-12, -7.5, -7.2, -1, guest(k + 2)], north2: [-7.2, -7.5, -2.4, -1, guest(k)], stairs: [-2.4, -7.5, 2.4, -1, { ...hall, lamp: false }], north3: [2.4, -7.5, 7.2, -1, guest(k + 1)], bath: [7.2, -7.5, 9.4, -1, back], linen: [9.4, -7.5, 12, -5.2, back], service: [9.4, -5.2, 12, -1, { ...back, lamp: false }] });
  const f2 = p.floor(Y[2], H[2], beds(1)), f3 = p.floor(Y[3], H[3], beds(2)); for (const y of [Y[2], Y[3]]) p.lamp(6, y + 2.5, 0, { hang: 0.7 });

  // ---- the outer walls
  const big = { w: 1.4, sill: 0.6, top: 2.85, curtain: 'drape' }, sash = { w: 1.1, sill: 0.6, top: 2.35, curtain: 'drape' }, slit = { w: 2.0, sill: 2.25, top: 3.05 }, plain = { w: 1.1, sill: 0.9, top: 2.3 };
  p.shell(g, -X, -Z, X, Z, {
    s: [W(-10.8, big), W(-8.4, big), W(-6, big), W(-3.6, big), D(0, { w: 2.6, h: 2.7, kind: 'grand', open: true, swing: -1 }), W(3.6, big), W(6, big), W(8.4, big), W(10.8, big)],
    n: [W(-10.9, plain), D(-8.4, { kind: 'plank', w: 1.3, swing: 1 }), W(-6, plain), W(-3.6, plain), D(0, { kind: 'plank', swing: 1 }), W(4.4, plain), W(7.9, plain), D(10.7, { kind: 'plank', swing: 1 })],
    w: [D(0, { w: 1.3, kind: 'glazed', swing: 1 }), W(-6.4, plain)], e: [W(6.2, big), W(3.2, big), D(0, { w: 1.3, kind: 'glazed', swing: -1 })],
  });
  p.shell(f1, -X, -Z, X, Z, {
    s: [W(-10.8, sash), D(-8.4, { w: 1.3, kind: 'glazed', swing: -1 }), W(-6, sash), W(-3.6, sash), W(-1.2, sash), W(1.2, sash), W(3.6, sash), W(6, sash), D(8.4, { w: 1.3, kind: 'glazed', swing: -1 }), W(10.8, sash)],
    n: [W(-10.8, sash), W(-8.4, sash), W(-6, sash), W(-3.6, sash), W(0, slit), W(3.6, sash), W(6, sash), W(8.3, plain)], w: [W(6.2, sash), W(2.2, sash), W(-6.4, sash)], e: [W(6.2, sash), W(0, sash)],
  });
  for (const f of [f2, f3]) p.shell(f, -X, -Z, X, Z, {
    s: [-10.8, -8.4, -6, -3.6, ...(f === f3 ? [] : [-1.2, 1.2]), 3.6, 6, 8.4, 10.8].map((x) => W(x, sash)).concat(f === f3 ? [W(-1.6, { ...sash, w: 0.9 }), D(0, { w: 1.3, kind: 'glazed', swing: -1 }), W(1.6, { ...sash, w: 0.9 })] : []),
    n: [W(-10.8, sash), W(-8.4, sash), W(-6, sash), W(-3.6, sash), W(0, f === f3 ? { w: 1.6, sill: 0.6, top: 2.35 } : slit), W(3.6, sash), W(6, sash), W(8.3, plain)], w: [W(6.2, sash), W(0, sash), W(-6.4, sash)], e: [W(6.2, sash), W(0, sash)],
  });
  // ---- the rooms' walls
  p.wz(g, -4.8, -7.5, 7.5, [A(4.9, { w: 2.6, top: 2.75 }), D(0.1, { hinge: 1 }), D(-4.6)]); p.wx(g, -1, -12, -2.4, [D(-10.4, { kind: 'swing' }), D(-6.6, { kind: 'swing' }), D(-3.6)]); p.wz(g, -2.4, -7.5, -1, [D(-6.7)]); p.wx(g, -5.9, -2.4, 2.4, [], { h: 5.45 }); p.wz(g, 2.4, -7.5, -1, [D(-6.7, { hinge: 1 })]);
  p.wx(g, -1, 2.4, 9.4, [D(3.9), D(8.0)]); p.wz(g, 6.4, -7.5, -1, []); p.wz(g, 9.4, -7.5, -1, [D(-6.4)]); p.wx(g, -5.2, 9.4, 12, []); p.wz(g, 4.8, -1, 7.5, [A(0, { w: 1.6, top: 2.6 }), A(4.6, { w: 2.2, top: 2.75 })]); p.wx(g, 1, 4.8, 12, [D(10.2)]);
  p.wz(f1, -4.8, -7.5 + 6.5, 7.5, [A(0, { w: 1.7, top: 2.5 })]); p.wx(f1, -1, -12, -2.4, [D(-9.6), D(-3.6)]); p.wz(f1, -7.2, -7.5, -1); p.wz(f1, -2.4, -7.5, -1); p.wz(f1, 2.4, -7.5, -1); p.wx(f1, -1, 2.4, 9.4, [D(4.8), D(8.3)]); p.wz(f1, 7.2, -7.5, -1); p.wz(f1, 9.4, -7.5, -1, [D(-6.4)]); p.wx(f1, -5.2, 9.4, 12); p.wz(f1, 4.8, 1, 7.5); p.wx(f1, 1, 4.8, 12, [D(6.4)]);
  for (const f of [f2, f3]) { p.wx(f, 1, -12, 12, [-9.6, -4.8, 0, 4.8, 9.6].map((x, i) => D(x, { hinge: i % 2 }))); p.wx(f, -1, -12, -2.4, [D(-9.6), D(-4.8, { hinge: 1 })]); p.wx(f, -1, 2.4, 9.4, [D(4.8), D(8.3)]); for (const x of [-7.2, -2.4, 2.4, 7.2]) p.wz(f, x, -7.5, -1); p.wz(f, 9.4, -7.5, -1, [D(-6.4)]); p.wx(f, -5.2, 9.4, 12); for (const x of [-7.2, -2.4, 2.4, 7.2]) p.wz(f, x, 1, 7.5, f === f3 && x === -2.4 ? [A(4.6, { w: 1.8 })] : []); }
  // ---- floors, stairs, rails
  const R = [-X - o, -Z - o, X + o, Z + o], main = [-2.33, -5.83, 2.33, -1], svc = [9.47, -5.13, 11.89, -1];
  p.slab(Y[0], 0.3, R); p.slab(Y[1], 0.3, R, [main, svc, [-4.73, 1.0, 4.73, 7.39]]); for (const y of [Y[2], Y[3]]) p.slab(y, 0.3, R, [[-2.33, -7.39, 2.33, -1], svc]);
  p.slab(TOP, 0.3, R, [[10.1, -7.0, 11.1, -6.0]], { mat: 'roof', skin: 'tar', roof: true });
  const climb = (x0, x1, z, y, up, n, land, width, skin) => { const half = up / 2, run = n * 0.36, a = x0 + width / 2, b = x1 - width / 2; p.stair(a, z, 'n', y, half, run, width, { n, rail: 'r', skin }); p.slab(y + half, 0.24, [x0, land, x1, z - run], [], { landing: true }); p.stair(b, z - run, 's', y + half, half, run, width, { n, rail: 'r', skin }); };
  climb(-2.33, 2.33, -1, Y[0], 4.0, 8, -5.83, 2.2, 'grand'); climb(-2.33, 2.33, -1, Y[1], 3.5, 7, -7.39, 2.2, 'grand'); climb(-2.33, 2.33, -1, Y[2], 3.5, 7, -7.39, 2.2, 'grand');
  climb(9.47, 11.89, -1, Y[0], 4.0, 8, -5.13, 1.16, 'stair'); climb(9.47, 11.89, -1, Y[1], 3.5, 7, -5.13, 1.16, 'stair'); climb(9.47, 11.89, -1, Y[2], 3.5, 7, -5.13, 1.16, 'stair');
  p.rail(-4.73, 1.0, 4.73, 1.0, Y[1], { kind: 'turned' }); p.rail(-2.33, -1, -0.1, -1, Y[3], { kind: 'turned' }); p.rail(-0.06, -1, -0.06, -3.5, Y[3], { kind: 'turned' }); p.rail(9.47, -1, 10.62, -1, Y[3]); p.rail(10.68, -1, 10.68, -3.5, Y[3]);
  for (const x of [-2.58, 2.58]) p.solid([x - 0.19, Y[0], 0.85, x + 0.19, Y[1] - 0.3, 1.23], 'wood', 'column'); for (const x of [-2.58, 2.58]) p.solid([x - 0.21, Y[0], 4.75, x + 0.21, Y[2] - 0.3, 5.17], 'wood', 'column');
  // ---- outside: the porch, the balcony over it with stairs up from the street, the little balcony at the top, the roof
  p.slab(Y[0], 0.3, [-X - o, Z + o, X + o, 10.3], [], { porch: true }); p.slab(0.15, 0.15, [-2.2, 10.3, 2.2, 10.75], [], { porch: true });
  p.slab(Y[1], 0.24, [-13.45, Z + o, X + 0.3, 10.45], [], { porch: true, skin: 'deck' }); p.stair(-12.78, 7.61 - 17 * 0.365, 's', 0, Y[1], 17 * 0.365, 1.2, { n: 17, rail: 'r', outside: true });
  const front = [-12, -8.4, -4.8, -2.0, 2.0, 4.8, 8.4, 12]; for (const x of front) p.solid([x - 0.13, Y[0], 9.98, x + 0.13, Y[1] - 0.24, 10.24], 'post', 'turned'); p.solid([-13.35, 0, 10.0, -13.15, Y[1] - 0.24, 10.2], 'post', 'post');
  p.rail(-13.38, 10.36, X + 0.22, 10.36, Y[1], { kind: 'turned' }); p.rail(-13.38, 7.65, -13.38, 10.36, Y[1], { kind: 'turned' }); p.rail(X + 0.22, 7.7, X + 0.22, 10.36, Y[1], { kind: 'turned' }); for (const [a, b] of [[-12, -8.4], [-8.4, -4.8], [4.8, 8.4], [8.4, 12]]) p.rail(a, 10.12, b, 10.12, Y[0], { kind: 'turned' });
  p.slab(Y[3], 0.22, [-2.3, Z + o, 2.3, 8.95], [], { porch: true, skin: 'deck', brackets: true }); p.rail(-2.24, 8.87, 2.24, 8.87, Y[3], { kind: 'turned' }); p.rail(-2.24, 7.65, -2.24, 8.87, Y[3], { kind: 'turned' }); p.rail(2.24, 7.65, 2.24, 8.87, Y[3], { kind: 'turned' });
  const W0 = (a, b, c, d, e = 0.95) => p.solid([a, TOP, b, c, TOP + e, d], 'planks', 'parapet'), q = X + o, z = Z + o; W0(-q, z - 0.24, q, z, 1.15); W0(-q, -z, q, -z + 0.24); W0(-q, -z + 0.24, -q + 0.24, z - 0.24); W0(q - 0.24, -z + 0.24, q, z - 0.24); p.solid([-5.2, TOP + 1.15, z - 0.24, 5.2, TOP + 2.7, z], 'planks', 'crown');
  p.signs.push({ text: 'HOTEL', x: 0, y: TOP + 1.55, z: z + 0.05, w: 8.6, h: 1.7, face: 's', grand: true }, { text: 'RESTAURANT', x: -8.4, y: 4.02, z: 10.5, w: 3.6, h: 0.42, face: 's' }, { text: 'KITCHEN', x: -8.4, y: 2.95, z: -z - 0.03, w: 1.6, h: 0.3, face: 'n' });
  p.hatch(10.6, -6.5, 1, 1, TOP, { id: 'roof' }); p.ladder(10.6, -6.08, 's', Y[3], TOP);
  for (const [x, zz, w, d, hh] of [[-6.6, -5.9, 1.1, 0.8, 1.9], [6.8, 3.4, 1.0, 0.8, 1.8], [-11.0, 3.4, 0.9, 0.8, 1.8]]) p.solid([x - w / 2, TOP, zz - d / 2, x + w / 2, TOP + hh, zz + d / 2], 'stone', 'chimney'); p.solid([2.4, TOP, -5.8, 4.8, TOP + 2.2, -3.4], 'wood', 'tank');

  // ---- the lobby
  const desk = p.at(g, 'counter', -3.15, 1.35, 90, { w: 2.7, d: 0.7, v: 1 }); p.on(desk, ['register', 0.2, 0], ['lamp', -0.9, 0], ['bottle', 0.95, 0.1]); p.put(g, 'lobby', 'keyrack', 'w', 1.75, {}); p.thing(g, 'chair', -4.2, 2.3, { rot: 100 });
  p.put(g, 'lobby', 'case', 'w', 3.6); p.put(g, 'lobby', 'bag', 'w', 4.4); p.at(g, 'hatbox', -2.45, 2.2, 20); p.at(g, 'case', -2.24, 1.2, 90); p.at(g, 'bag', -2.4, 0.4, 80); p.on(desk, ['hat', 0.55, -0.12]); // guests, just come in
  p.at(g, 'rug', 0, 3.2, 0, { w: 3.6, d: 5.2, v: 0 }); p.at(g, 'sofa', 1.95 + 0.9, 3.2 - 0.3, 270, { v: 0 }); p.at(g, 'sofa', 3.4, 6.95 - 0.1, 180, { v: 0 }); p.at(g, 'palm', 4.3, 1.55); p.at(g, 'palm', -4.25, 6.9); p.at(g, 'palm', 2.0, 6.9); p.at(g, 'stack', -2.1, 6.95, 180); p.put(g, 'lobby', 'clock', 'e', 2.95); p.at(g, 'spittoon', -2.3, 3.0); p.at(g, 'spittoon', 2.0, 4.4); p.put(g, 'lobby', 'papers', 'e', 2.2, { v: 3 }); p.put(g, 'lobby', 'picture', 'e', 6.6, { v: 1, big: 1.5 });
  p.at({ y: Y[2] - 0.3 - 1.9 }, 'chandelier', 0, 3.9); for (const [x, zz] of [[-0.55, 3.9], [0.55, 3.9]]) p.lamp(x, Y[2] - 0.3 - 1.35, zz, { hang: 0, unseen: true, power: 2.6 });
  for (const x of [-2.58, 2.58]) p.lamp(x, Y[0] + 2.15, 5.38, { on: 'n', power: 1.15 }); for (const x of [-2.58, 2.58]) p.lamp(x, Y[0] + 2.15, 0.64, { on: 's', power: 0.9 });
  p.at({ y: Y[0] + 2.0 }, 'picture', 0, -5.76, 0, { v: 0, big: 2.4, up: 1.75 }); p.at({ y: Y[0] + 2.0 }, 'palm', -2.0, -5.5); p.at({ y: Y[0] + 2.0 }, 'palm', 2.0, -5.5);
  // ---- the restaurant and its kitchen
  for (const [x, zz, k] of [[-10.6, 5.6, 0], [-7.0, 5.9, 1], [-8.8, 3.6, 1], [-10.86, 2.7, 1], [-6.4, 2.6, 0]]) { const t = p.at(g, k ? 'roundtable' : 'table', x, zz, 0); p.chairs(t, k ? 'ew' : 'ns'); p.on(t, ['lamp', 0, 0], ['plate', k ? 0.28 : 0.4, 0.15], ['plate', k ? -0.28 : -0.4, -0.12], ['glass', 0.15, -0.28], ['bottle', -0.14, 0.27]); }
  p.at(g, 'rug', -8.6, 4.2, 0, { w: 5.2, d: 4.8, v: 2 }); p.put(g, 'restaurant', 'hutch', 'n', -8.5); p.put(g, 'restaurant', 'palm', 's', -11.6); p.put(g, 'restaurant', 'picture', 'w', 4.9, { v: 0, big: 1.6 }); p.put(g, 'restaurant', 'picture', 'w', 2.6, { v: 2 }); p.put(g, 'restaurant', 'picture', 'e', 2.4, { v: 3, big: 1.3 }); p.put(g, 'restaurant', 'coatstand', 'e', 1.45);
  p.put(g, 'kitchen', 'bigrange', 'n', -6.35 + 0.0); const wt = p.at(g, 'worktable', -8.7, -3.9, 0); p.on(wt, ['plate', 0.8, 0.2], ['plate', 0.55, 0.2], ['jug', -0.7, 0], ['plate', 0.1, -0.2], ['bottle', -0.3, 0.3], ['lamp', -0.95, 0.25]); p.put(g, 'kitchen', 'sink', 'w', -6.2); p.put(g, 'kitchen', 'hutch', 'e', -2.55); p.put(g, 'kitchen', 'dumbwaiter', 's', -8.5); p.put(g, 'kitchen', 'pans', 'e', -6.3); p.put(g, 'kitchen', 'firewood', 'w', -2.2); p.at(g, 'stool', -7.0, -2.7); p.at(g, 'stool', -10.2, -4.3); p.thing(g, 'barrel', -5.4, -5.7 - 0.0); p.put(g, 'kitchen', 'shelf', 'w', -5.6 + 2.6);
  p.put(g, 'kitchen', 'bucket', 'w', -5.2); p.put(g, 'kitchen', 'basket', 's', -7.4); p.on(wt, ['pot', 0.95, -0.25], ['pot', -0.6, -0.3]); p.put(g, 'pantry', 'sack', 'e', -5.9); p.put(g, 'pantry', 'basket', 'e', -2.7);
  p.put(g, 'pantry', 'sacks', 'n', -4.1); p.thing(g, 'barrel', -4.3, -3.2); p.thing(g, 'barrel', -4.3, -2.4); p.thing(g, 'crate', -2.95, -5.1, { holds: 'ammo-shotgun' }); p.thing(g, 'crate', -2.95, -4.1); p.put(g, 'pantry', 'shelf', 'e', -3.9); p.put(g, 'pantry', 'shelf', 'w', -2.6);
  // ---- the office, the baggage room, the parlour
  const od = p.at(g, 'desk', 5.0, -5.95 + 0.0, 180 + 180, {}); p.thing(g, 'chair', 5.0, -5.1, { rot: 170 }); p.put(g, 'office', 'safe', 'n', 3.85); p.put(g, 'office', 'bookcase', 'e', -3.4); p.put(g, 'office', 'papers', 'w', -4.2, { v: 2 }); p.put(g, 'office', 'sidetable', 'w', -2.2); p.at(g, 'rug', 4.4, -4.4, 0, { w: 2.2, d: 2.6, v: 1 }); p.put(g, 'office', 'picture', 'e', -5.4, { v: 1 });
  p.at(g, 'stack', 7.2, -7.0, 0); p.put(g, 'baggage', 'trunk', 'w', -5.2); p.put(g, 'baggage', 'trunk', 'w', -4.0); p.thing(g, 'crate', 8.8, -3.4); p.thing(g, 'crate', 8.8, -2.45, { holds: 'ammo-revolver' }); p.put(g, 'baggage', 'shelf', 'e', -4.4); p.thing(g, 'barrel', 6.95, -1.6);
  p.put(g, 'baggage', 'case', 'n', 8.5); p.put(g, 'baggage', 'bag', 'n', 5.9); p.put(g, 'baggage', 'hatbox', 'e', -5.6); p.put(g, 'baggage', 'bedroll', 'w', -2.4); p.put(g, 'baggage', 'case', 'w', -6.2);
  p.put(g, 'parlour', 'hearth', 'n', 7.6); p.lamp(7.6, Y[0] + 0.4, 1.7, { kind: 'fire' }); p.at(g, 'sofa', 7.6, 4.5, 180, { v: 1 }); p.at(g, 'armchair', 5.9 + 0.1, 2.9, 90, { v: 2 }); p.at(g, 'armchair', 9.3, 2.9, 270, { v: 2 }); p.at(g, 'rug', 7.6, 3.2, 0, { w: 3.0, d: 2.8, v: 0 }); const ct = p.at(g, 'roundtable', 10.2, 5.7); p.chairs(ct, 'wns'); p.on(ct, ['bottle', 0, 0.1], ['glass', 0.3, 0], ['glass', -0.2, 0.2], ['glass', -0.1, -0.3]); p.put(g, 'parlour', 'bookcase', 's', 7.2); p.put(g, 'parlour', 'palm', 's', 5.25 - 0.0); p.put(g, 'parlour', 'sidetable', 'e', 4.3);
  p.put(g, 'easthall', 'bench', 's', 7.6); p.put(g, 'easthall', 'picture', 's', 6.0, { v: 2 }); p.at(g, 'rug', 7.6, 0, 0, { w: 5, d: 0.95, v: 3 });
  // ---- the gathering room, the library, the bridal suite, the rooms at the back
  p.at(f1, 'billiard', -9.7, 5.0, 0); const c1 = p.at(f1, 'roundtable', -6.4, 3.1); p.chairs(c1, 'news'); p.on(c1, ['bottle', 0.1, 0.1], ['glass', 0.3, -0.1], ['glass', -0.3, 0.1], ['glass', -0.1, -0.3]); const c2 = p.at(f1, 'roundtable', -6.5, 6.2); p.chairs(c2, 'nws'); p.on(c2, ['lamp', 0, 0], ['glass', 0.3, 0.1], ['bottle', -0.25, 0.15]);
  p.put(f1, 'gathering', 'piano', 'n', -6.95); p.thing(f1, 'chair', -6.95, 0.35, { rot: 180 }); p.put(f1, 'gathering', 'hearth', 'w', 0.2); p.lamp(-11.4, Y[1] + 0.4, 0.2, { kind: 'fire' }); p.at(f1, 'sofa', -9.3, 0.9, 270, { v: 0 }); p.put(f1, 'gathering', 'deer', 'w', 3.9); p.put(f1, 'gathering', 'deer', 'e', 2.2); p.put(f1, 'gathering', 'picture', 'e', 5.0, { v: 0, big: 1.5 }); p.at(f1, 'rug', -9.7, 5.0, 0, { w: 4, d: 2.8, v: 1 }); p.at(f1, 'rug', -10.2, 0.9, 0, { w: 2.2, d: 2.6, v: 0 }); const bar = p.at(f1, 'counter', -5.35 - 0.1, 7.0 - 5.6 + 0.0, 270, { w: 1.0, d: 0.5, v: 0 }); p.on(bar, ['bottle', -0.3, 0], ['bottle', 0, 0.05], ['glass', 0.3, 0]);
  p.put(f1, 'library', 'bookcase', 'w', -2.2); p.put(f1, 'library', 'bookcase', 'w', -3.5); p.put(f1, 'library', 'bookcase', 'n', -9.6); p.put(f1, 'library', 'bookcase', 'e', -2.2); p.put(f1, 'library', 'bookcase', 'e', -3.5); const ld = p.at(f1, 'flatdesk', -9.6, -4.4, 0); p.on(ld, ['lamp', 0.55, 0], ['register', -0.2, 0]); p.thing(f1, 'chair', -9.6, -5.2, { rot: 10 }); p.at(f1, 'armchair', -10.9, -4.9, 90, { v: 1 }); p.at(f1, 'rug', -9.6, -4, 0, { w: 2.8, d: 3, v: 2 });
  bedroom(p, f1, 'suite', 'e', 4.4, { win: 's', bed: 'bigbed', v: 0, rug: [3.0, 3.2] }); p.at(f1, 'sofa', 5.45 + 0.0, 4.2, 90, { v: 3 }); p.put(f1, 'suite', 'wardrobe', 'n', 9.0); p.put(f1, 'suite', 'wardrobe', 'n', 10.4); p.put(f1, 'suite', 'dresser', 'e', 2.4); p.put(f1, 'suite', 'mirror', 'e', 2.4); p.at(f1, 'screen', 8.2, 2.6, 0); p.at(f1, 'roundtable', 7.0, 5.6); p.put(f1, 'suite', 'palm', 's', 7.2);
  bedroom(p, f1, 'north2', 'w', -4.6, { win: 'n', v: 1, wardrobe: -2.6, wash: -5.2 }); bedroom(p, f1, 'north3', 'e', -4.6, { win: 'n', v: 2, wardrobe: -2.8, wash: -5.2 });
  p.put(f1, 'gallery', 'sidetable', 'n', 6.6); p.at(f1, 'rug', 7.4, 0, 0, { w: 8.4, d: 0.95, v: 3 }); p.put(f1, 'gallery', 'picture', 'n', 3.3, { v: 1 }); p.put(f1, 'gallery', 'picture', 's', 8.6, { v: 3 });
  // ---- the bedrooms
  for (const [f, k] of [[f2, 0], [f3, 1]]) {
    const at = (room, cx, i) => { const w = i % 2 ? 'w' : 'e', big = (i + k) % 3 === 0; bedroom(p, f, room, w, 4.3, { win: 's', v: (i + k) % 4, bed: big ? 'bigbed' : i % 3 === 1 ? 'ironbed' : 'bed', wardrobe: 2.4, wash: 4.5, rug: [2.0, 2.4], chair: [cx + (w === 'w' ? 0.7 : -0.7), 6.6, 190] }); if (i % 2) p.put(f, room, 'trunk', w, 2.2); else { const t = p.at(f, 'sidetable', cx, 6.6, 180); p.on(t, ['bottle', 0, 0], ['glass', 0.13, 0.05]); } };
    [['south1', -9.6], ['south2', -4.8], ['south3', 0], ['south4', 4.8], ['south5', 9.6]].forEach(([r, x], i) => { if (f === f3 && (r === 'south2' || r === 'south3')) return; at(r, x, i); });
    bedroom(p, f, 'north1', 'w', -4.4, { win: 'n', v: 1 + k, wardrobe: -2.4, wash: -4.6, rug: [2, 2.4] }); bedroom(p, f, 'north2', 'e', -4.4, { win: 'n', v: 2 - k, wardrobe: -2.4, wash: -4.6, rug: [2, 2.4] }); bedroom(p, f, 'north3', 'w', -4.4, { win: 'n', v: 3 - k, wardrobe: -2.4, wash: -4.6, rug: [2, 2.4], bed: 'ironbed' });
    p.at(f, 'rug', -5, 0, 0, { w: 9, d: 0.95, v: 3 }); p.at(f, 'rug', 5, 0, 0, { w: 9, d: 0.95, v: 3 }); p.put(f, 'corridor', 'sidetable', 'n', -7.2); p.put(f, 'corridor', 'sidetable', 's', 7.2); p.put(f, 'corridor', 'picture', 's', -7.2, { v: k }); p.put(f, 'corridor', 'picture', 'n', 7.0 - 0.0, { v: k + 1 }); p.put(f, 'corridor', 'picture', 's', 2.4, { v: k + 2 });
  }
  for (const f of [f1, f2, f3]) { p.put(f, 'bath', 'tub', 'w', -5.4); p.at(f, 'bucket', 8.9, -4.3); p.put(f, 'bath', 'washstand', 'e', -3.4); p.put(f, 'bath', 'mirror', 'e', -3.4); p.put(f, 'linen', 'shelf', 'e', -6.4); p.at(f, 'stool', 7.7, -3.6); }
  // the rooms at the top, over the front door: a sitting room and a bed, one arch between, and the little balcony
  p.at(f3, 'sofa', -4.8, 4.6, 90, { v: 1 }); p.put(f3, 'south2', 'desk', 'w', 3.0); p.put(f3, 'south2', 'bookcase', 'w', 6.4); const tt = p.at(f3, 'roundtable', -3.6, 6.1); p.on(tt, ['bottle', 0.1, 0.1], ['glass', -0.2, 0], ['glass', 0.1, -0.25]); p.chairs(tt, 'n'); p.at(f3, 'rug', -4.4, 4.6, 0, { w: 2.6, d: 3, v: 0 }); bedroom(p, f3, 'south3', 'e', 4.3, { win: 'n', bed: 'bigbed', v: 0, wardrobe: 2.6, rug: [2.6, 2.8] });
  p.post(g, 0, 1.6, 180, { name: 'lobby' }).post(g, -4.2, 0.6, 270, { name: 'desk' }).post(g, -8.2, 1.9, 270, { name: 'restaurant' }).post(g, -8.6, -2.3, 0, { name: 'kitchen' }).post(g, 9.4, 6.9, 0, { name: 'parlour' }).post(g, 4.0, -3.2, 180, { name: 'office' }).post(g, 1.3, -3.0 + 1.6, 180, { name: 'stairfoot' });
  p.post(f1, 0, 0.2, 180, { name: 'gallery' }).post(f1, -8.3, 2.6, 270, { name: 'gathering' }).post(f1, -8.6, -2.3, 180, { name: 'library' }).post(f1, 7.0, 2.6, 0, { name: 'suite' }).post({ y: Y[1] }, 3.4, 9.2, 180, { name: 'balcony' }).post({ y: Y[1] }, -10.6, 9.2, 180, { name: 'balconywest' });
  for (const [f, n] of [[f2, 3], [f3, 4]]) p.post(f, -6.4, 0, 270, { name: `corridor${n}` }).post(f, 6.4, 0, 90, { name: `corridor${n}east` }).post(f, 4.6, 3.0, 0, { name: `room${n}` }); p.post(f3, 0, 6.6, 0, { name: 'topfloor' }).post({ y: TOP }, -3.0, 6.2, 180, { name: 'roof' }).post({ y: TOP }, 7.0, -4.8, 0, { name: 'roofback' });
  return p;
}
