// The doors of a house, all its leaves in one mesh: each corner knows its leaf, and the material turns every leaf about its own hinge.
// The mesh stands as if every door were shut (so its light can be worked out); `at` tells where each hinge is.   Virgil, AD, 2026-12-24.
import { Mesh } from './mesh.js';
import { doorLeaf } from './furniture.js';
const OUTER = { siding: '#5d8287', boards: '#7d8f63', adobe: '#6d959a', stone: '#8a6a48' };
export function buildLeaves(plan) {
  const m = new Mesh(), leaves = [], of = [];
  plan.doors.forEach((d, i) => {
    const X = d.along === 'x', two = d.w >= 1.7, n = two ? 2 : 1, w = d.w / n;
    for (let k = 0; k < n; k++) {
      const far = two ? k === 1 : d.hinge === 1, off = (far ? 1 : -1) * (d.w / 2), hx = d.x + (X ? off : 0), hz = d.z + (X ? 0 : off), base = X ? (far ? Math.PI : 0) : far ? Math.PI / 2 : -Math.PI / 2, sign = (X ? (far ? 1 : -1) : far ? -1 : 1) * (d.swing || 1), v0 = m.verts;
      const wood = d.tint ?? (d.outer && d.leaf !== 'plank' && d.leaf !== 'iron' ? plan.look.door ?? OUTER[plan.look.style] : d.leaf === 'plank' || d.leaf === 'iron' || d.leaf === 'bars' || d.leaf === 'swing' ? undefined : plan.look.grand ? '#8a5f40' : undefined);
      m.push(hx, d.y + 0.02, hz, base); doorLeaf(m, d.leaf ?? 'panel', w - 0.012, d.h - 0.03, { tint: wood }); m.pop(); for (let v = v0; v < m.verts; v++) of.push(leaves.length); leaves.push({ door: i, hx, hz, sign, turn: d.turn ?? 1.7 });
    }
  });
  return { mesh: m, leaves, of: new Uint8Array(of) };
}
