// The iron of the harpoon gun out in the world: in the air, standing in a wall, at the end of the line. One shape in one
// paint, its colours in its corners. It points along +z with its point at the origin, as buildIron of the stand-in did.
//
//   const g = ironShape(THREE);                    // 138 triangles; for a Lambert paint with vertexColors
//   IRON                                           // its length: the line is tied to the ring at its tail
//
// The same iron as in the hand (stage/lib/arms-harpoon.js), a third longer and thicker, so that it is seen at twenty metres.
// The ring for the line slides: loaded it sits at the mouth, in the air it has run back to the tail.   Virgil, AD, 2026-12-28.

export const IRON = 0.95;
const WHET = '#d2dadb', FORGED = '#6d777c', DARK = '#4b5358', OAK = '#7b5839', TAR = '#4d3f30', BRASS = '#99803f', BRASS_DARK = '#725a30';

export function ironShape(T, sides = 6) {
  const pos = [], col = [], c = new T.Color();
  const tri = (a, b, d, k) => { c.set(k); for (const p of [a, b, d]) { pos.push(...p); col.push(c.r, c.g, c.b); } };
  const ring = (r, z) => Array.from({ length: sides }, (_, i) => { const a = ((i + 0.5) / sides) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, z]; });
  /** A sleeve from z0 back to z1. */
  const sleeve = (r0, z0, r1, z1, k) => { const A = ring(r0, z0), B = ring(r1, z1); for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; tri(A[i], B[i], B[j], k); tri(A[i], B[j], A[j], k); } };
  // the head: two broad barbs, a ridge down its middle, whetted along the edge
  for (const s of [1, -1]) for (const u of [1, -1]) {
    const f = (x, y, z) => [x * s, y * u, z], go = (a, b, d, k) => (s * u > 0 ? tri(a, b, d, k) : tri(a, d, b, k));
    const tip = f(0, 0, 0), barb = f(0.056, 0, -0.142), notch = f(0.017, 0, -0.108), in1 = f(0.036, 0.006, -0.117), top = f(0, 0.013, -0.066), back = f(0, 0.011, -0.125);
    go(tip, in1, barb, WHET); go(tip, top, in1, FORGED); go(top, back, notch, DARK); go(top, notch, in1, FORGED); go(in1, notch, barb, DARK);
  }
  sleeve(0.0095, -0.10, 0.0095, -0.44, FORGED); sleeve(0.0095, -0.44, 0.0185, -0.50, DARK);
  sleeve(0.0172, -0.50, 0.0172, -0.58, TAR); sleeve(0.0155, -0.58, 0.0155, -0.885, OAK); sleeve(0.0195, -0.885, 0.0195, -IRON, BRASS); sleeve(0.0155, -0.8849, 0.0195, -0.885, BRASS_DARK);
  { const E = ring(0.0195, -IRON); for (let i = 1; i < sides - 1; i++) tri(E[0], E[i + 1], E[i], BRASS_DARK); }
  // the ring the line is tied to, run back to the tail
  { const n = 7, R = 0.021, r = 0.0045, P = (i, j) => { const a = (i / n) * Math.PI * 2, q = R + r * Math.cos((j / 3) * Math.PI * 2); return [r * Math.sin((j / 3) * Math.PI * 2), -0.030 + Math.cos(a) * q, -0.915 + Math.sin(a) * q]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1); tri(A, B, C, DARK); tri(A, C, D, DARK); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
