// The plans of his ranch (the boxes a body feels), written into out\ranch by tools\ranch-export.mjs.   Virgil, AD, 2026-12-27.
import { Plan, D, W } from './houses/plan.js';
import { ranch } from './houses/homes.js';
import { B, HOLES, HEAP, LAMPS, LADDER, RAILS, STALLS, roofAt } from './ranch/barn.js';
const { min, max, abs } = Math;
export function barn() {
  const p = new Plan('barn', { name: 'The barn', ext: 0.2, mat: 'planks', paint: { style: 'boards', shine: 'own', day: 1.5, base: 0.1, lamp: ['#ffd2a0', 1.9] } });
  const f = p.floor(0, B.loft - 0.14, { barn: [-B.X, -B.Z, B.X, B.Z, { lamp: false }] }), g = p.floor(B.loft, 4.6, { loft: [-B.X + 0.6, -B.Z, B.X - 0.6, B.Z, { lamp: false }] }), X = { ext: true };
  const teal = '#557a78', win = (h, s = 1) => W((s * (h[0] + h[2])) / 2, { w: h[2] - h[0], sill: h[1], top: h[3] });
  p.wx(f, 5.4, -6.4, 6.4, [D(0, { w: 2.8, h: 2.8, open: true, kind: 'barn', swing: -1 }), win(HOLES.s[1]), win(HOLES.s[2])], { ...X, h: 3 });
  p.wx(f, -5.4, -6.4, 6.4, [], { ...X, h: 3 }); p.wz(f, 6.4, -5.4, 5.4, [D(-2.5, { w: 1.2, kind: 'barn', swing: 1 }), win(HOLES.e[1], -1)], { ...X, h: B.side }); p.wz(f, -6.4, -5.4, 5.4, [], { ...X, h: B.side });
  p.wx(g, 5.4, -4.9, 4.9, [D(0, { w: 1.5, h: 2.0, open: true, kind: 'barn', swing: -1 })], { ...X, h: 3.4 }); p.wx(g, -5.4, -4.9, 4.9, [W(0, { w: 1.4, sill: HOLES.n[0][1] - B.loft, top: HOLES.n[0][3] - B.loft })], { ...X, h: 3.4 });
  // what the gables have over and beside that, column by column, and the roof
  for (const z of [-5.4, 5.4]) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 4.9 + i * 0.5, b = a + 0.5; p.solid([min(s * a, s * b), 3, z - 0.1, max(s * a, s * b), roofAt(b) - 0.1, z + 0.1], 'planks', null); } for (let i = -5; i < 5; i++) { const a = i * 0.98, b = a + 0.98; p.solid([a, 6.4, z - 0.1, b, max(6.5, min(roofAt(a), roofAt(b)) - 0.1), z + 0.1], 'planks', null); } }
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const y = 3.6 + i * 0.3222, x = (q) => B.tip[0] - ((q - B.tip[1]) * (B.tip[0] - B.brk[0])) / (B.brk[1] - B.tip[1]); p.solid([min(s * x(y + 0.3222), s * (x(y) + 0.1)), y, -5.95, max(s * x(y + 0.3222), s * (x(y) + 0.1)), y + 0.3222, 5.95], 'roof', null); } for (let i = 0; i < 7; i++) { const a = i * 0.7, b = a + 0.7; p.solid([min(s * a, s * b), roofAt(b) - 0.1, -5.95, max(s * a, s * b), roofAt(a), 5.95], 'roof', null); } }
  p.slab(B.loft, 0.14, [-6.3, -5.3, -B.nave, 5.3]).slab(B.loft, 0.14, [B.nave, -5.3, 6.3, 5.3]).slab(B.loft, 0.14, [-B.nave, B.walk, B.nave, 5.3]);
  for (const z of B.bents) for (const s of [-1, 1]) p.solid([s * 2.3 - 0.11, 0, z - 0.11, s * 2.3 + 0.11, 7, z + 0.11], 'wood', null);
  for (const [a, b, c, d] of RAILS) p.rail(a, b, c, d, B.loft, { kind: 'plain' });
  p.ladder(-B.nave + 0.08, LADDER, 'w', 0, B.loft);
  for (const h of HEAP) p.solid(h, 'hay', null); for (const [x0, z, x1] of STALLS) p.solid([x0, 0, z - 0.05, x1, 1.4, z + 0.05], 'planks', null);
  p.solid([-2.36, 0, 2.7, -2.24, 1.28, 5.3], 'planks', null).solid([-2.36, 0, 1.36, -2.24, 1.3, 2.6], 'planks', null); // the first stall is shut, the second stands open
  p.solid([-6.3, 0, -2.4, -5.4, 0.9, -0.3], 'planks', null).solid([-5.4, 0, -0.8, -4.0, 0.36, -0.2], 'cloth', null).solid([5.55, 0, 0.95, 6.3, 0.88, 3.65], 'wood', null).solid([3.0, 0, 4.3, 3.7, 0.9, 4.8], 'stone', null).solid([5.3, 0.6, -0.5, 6.3, 1.2, 0.1], 'wood', null).solid([5.3, 0.6, -1.45, 6.3, 1.2, -0.85], 'wood', null);
  p.solid([-6.0, 3, -5.0, -3.1, 3.7, -2.2], 'hay', null).solid([-5.9, 3, 0.7, -4.0, 3.4, 3.3], 'hay', null).solid([3.4, 3, -5.1, 5.8, 3.5, -2.9], 'hay', null).solid([4.4, 3, 0.1, 5.4, 3.5, 0.7], 'wood', null);
  for (const [x, y, z, k] of LAMPS) p.lamp(x, y, z, { power: k, own: true });
  const q = p.finish(); q.doors = q.doors.map((d, i) => ({ ...d, id: ['big', 'side', 'hay'][i], tint: teal, turn: [1.62, 1.7, 1.75][i], ...[{ beam: 0.33 }, {}, { high: true, beam: 0.45 }][i] })); q.look = { style: 'boards', shine: 'own', day: 1.5, base: 0.1, lamp: ['#ffd2a0', 1.9], pieces: [], walls: [], hard: q.look.hard }; return q;
}
export const MAKERS = { barn, home: () => ranch(true) };
export const plans = () => Object.fromEntries(Object.entries(MAKERS).map(([id, make]) => [id, { ...(make().finish?.() ?? make()), drawn: true }]));
