// A frozen fall: ropes of ice grown together, ribbed where it ran, blue in the hollows, snow on every lip, icicles under them. One mesh each. Where the axe and
// the spike bite, a white star stays and splinters fly.                                                              Virgil, AD, 2026-12-27.
//   const falls = makeFalls(material, [{ x, z, nx, nz, w, y0, y1 }, ...]);      n: the way he looks at it. The material: white, vertex colours, flat faces
//   group.add(falls.group); falls.update(dt, camera, BITES); falls.dispose();   BITES { n, right }: how often it bit, and with which hand last
import * as T from 'three';
import { TAU, sin, cos, abs, min, max, floor, lerp, sm, some } from './bits.js';

const C = (h) => new T.Color(h), DEEP = C('#4d8fb8'), BLUE = C('#8dbfd8'), PALE = C('#bcdde9'), CLEAR = C('#e3f3f6'), SNOW = C('#f3f7fb');
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/** The ropes of a fall: where each hangs, how thick, and its ribs from the foot up: [where the lip is, how far the next one lies above]. */
function ropes(l, seed) {
  const wide = l.w + 1.3, high = l.y1 - l.y0, out = []; let u = -wide / 2; for (let i = 0; u < wide / 2; i++) { const r = lerp(0.17, 0.4, some(i, seed) ** 1.3), mid = 1 - abs(u / (wide / 2)), ribs = []; let v = -0.1; for (let k = 0; v < high + 0.1; k++) { const h = lerp(0.35, 2.7, some(k, i + seed) ** 1.6); ribs.push([v, h]); v += h; }
    out.push({ u: u + r * 0.8, r, lean: (some(i, seed + 3) - 0.5) * 0.05, sway: some(i, seed + 7) * 9, out: lerp(0, 0.12, some(i, seed + 9)) + 0.05 * mid, low: some(i, seed + 13) < 0.2 ? high * 0.4 * some(i, seed + 14) : -1, top: high + 0.12 - (1 - mid) * lerp(0, 1.6, some(i, seed + 11)), ribs }); u += r * 1.34; }
  return out;
}
const middle = (o, v) => o.u + o.lean * v + 0.06 * sin(v * 0.9 + o.sway), foot = (v) => 0.16 * sm(1.3, 0, v);
/** How far the ice stands out from its plane at u (metres to the side, 0 the middle) and v (metres up). */
const relief = (list) => (U, v) => { let d = 0.03; for (const o of list) { const q = (U - middle(o, v)) / o.r; if (abs(q) < 1 && v > o.low && v < o.top) d = max(d, 0.05 + o.out + o.r * 0.62 * (1 - q * q) ** 0.5 + foot(v)); } return d; };

function fall(l, seed) {
  const list = ropes(l, seed), high = l.y1 - l.y0, wide = l.w + 1.3, side = [-l.nz, l.nx], flip = side[0] * l.nz - side[1] * l.nx > 0, pos = [], col = [], c = new T.Color();
  const put = (U, v, d) => [l.x + side[0] * U - l.nx * (0.12 + d), l.y0 + v, l.z + side[1] * U - l.nz * (0.12 + d)];
  const tri = (a, b, d, k) => { c.copy(k); pos.push(...a, ...(flip ? d : b), ...(flip ? b : d)); for (let i = 0; i < 3; i++) col.push(c.r, c.g, c.b); }, quad = (a, b, d, e, k) => { tri(a, b, d, k); tri(a, d, e, k); };
  // the sheet behind, deep blue
  for (let i = 0; i < 12; i++) { const w = wide - 0.6, a = -w / 2 + (w * i) / 12, b = a + w / 12, top = (u) => high - 0.5 * abs(u / wide) - 0.2; quad(put(a, -0.1, 0.02), put(b, -0.1, 0.02), put(b, top(b), 0.02), put(a, top(a), 0.02), DEEP); }
  const Q = [-1, -0.72, -0.2, 0.34, 0.8, 1], deep = Q.map((q) => (1 - q * q) ** 0.5); // across a rope: flank, front, front, flank
  list.forEach((o, i) => {
    const row = (v, k, w) => Q.map((q, n) => put(middle(o, v) + q * o.r * k + (some(n, v * 7 + i) - 0.5) * 0.02, v + (q * q * 0.1 + 0.16 * (some(n, floor(v * 3) + i * 3) - 0.5)) * w, 0.03 + (o.out + o.r * 0.62 * deep[n]) * k + foot(v) * deep[n]));
    const skin = (A, B, tone) => { for (let n = 0; n < 5; n++) quad(A[n], A[n + 1], B[n + 1], B[n], tone[n]); };
    o.ribs.forEach(([v, h], k) => { if (v < o.low - 0.01 || v > o.top - 0.1) return; const t = min(v + h, o.top), big = lerp(0.98, 1.1, some(k, i + 31)), last = t >= o.top - 0.01, lit = some(k, i + 37);
      const a = row(v, 0.86, 1), b = row(v + 0.045, big, 1), cut = (n) => v + (t - v) * lerp(0.2, 0.75, some(n, k * 5 + i)), m = Q.map((q, n) => row(cut(n), lerp(big, 0.88, 0.6), 0.6)[n]), e = row(t, last ? 0.4 : 0.86, 0);
      skin(a, b, [DEEP, DEEP, BLUE, BLUE, DEEP]); // under the lip
      skin(b, m, [BLUE, PALE, CLEAR, lit > 0.4 ? CLEAR : PALE, BLUE]); skin(m, e, [DEEP, lit < 0.35 ? BLUE : PALE, lit > 0.6 ? CLEAR : PALE, PALE, DEEP]);
      if (last) for (let n = 1; n < 4; n++) tri(e[n], e[n + 1], put(middle(o, t), t + 0.05, 0), SNOW);
      else if (lit < 0.3) quad(...[1, 2, 3].map((n) => put(middle(o, t) + Q[n] * o.r * 0.95, t + 0.005 + 0.05 * (n === 2), 0.05 + (o.out + o.r * 0.62 * deep[n]) * 1.03)), put(middle(o, t), t + 0.12, 0.05 + (o.out + o.r * 0.62) * 0.9), SNOW);
      // icicles under the lip
      const many = floor(3.4 * some(k, i + 41)); for (let q = 0; q < many; q++) { const x = lerp(-0.6, 0.65, some(q, k + i * 7)), U = middle(o, v) + x * o.r * big, len = lerp(0.1, 1.25, some(q + 5, k + i * 5) ** 2.4), w = 0.014 + 0.045 * len, d = 0.03 + (o.out + o.r * 0.62 * (1 - x * x) ** 0.5) * big + foot(v); if (v - len < 0) continue; const tip = put(U, v - len, d), T1 = [put(U - w, v + 0.05, d - w), put(U, v + 0.05, d + w * 0.7), put(U + w, v + 0.05, d - w)]; tri(tip, T1[1], T1[0], PALE); tri(tip, T1[2], T1[1], CLEAR); }
    });
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return { g, f: relief(list), side };
}

const MARKS = 14, BITS = 44;
export function makeFalls(material, list) {
  const group = new T.Group(), all = list.map((l, i) => { const o = { l, ...fall(l, 11 + i * 17) }, m = new T.Mesh(o.g, material); m.receiveShadow = true; m.name = 'ice'; group.add(m); return o; });
  // the star a point leaves: white, uneven, with a dark hole in the middle
  const sp = [], sc = [], n = 9, R = (i) => (i % 2 ? 0.026 : lerp(0.05, 0.1, some(i, 3))), at = (i) => [R(i % (2 * n)) * cos((i / (2 * n)) * TAU), R(i % (2 * n)) * sin((i / (2 * n)) * TAU), 0], tone = (h, k = 3) => { const c = C(h); for (let i = 0; i < k; i++) sc.push(c.r, c.g, c.b); };
  for (let i = 0; i < 2 * n; i++) { sp.push(0, 0, 0.012, ...at(i), ...at(i + 1)); tone('#ffffff'); } for (let i = 0; i < 5; i++) { const q = (k) => [0.013 * cos((k / 5) * TAU), 0.019 * sin((k / 5) * TAU), 0.016]; sp.push(0, 0, 0.016, ...q(i), ...q(i + 1)); tone('#3f86b4'); }
  const star = new T.BufferGeometry(); star.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); star.setAttribute('color', new T.Float32BufferAttribute(sc, 3)); star.computeVertexNormals();
  const bit = new T.TetrahedronGeometry(1).toNonIndexed(); bit.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(bit.attributes.position.count * 3).fill(1), 3)); bit.scale(0.55, 1, 0.35);
  const marks = new T.InstancedMesh(star, material, MARKS), bits = new T.InstancedMesh(bit, material, BITS), M = new T.Matrix4(), Q = new T.Quaternion(), S = V(), Z = V(0, 0, 1), P = V(), D = V(), E = new T.Euler(), none = new T.Matrix4().makeScale(0, 0, 0);
  for (const m of [marks, bits]) { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, none); m.frustumCulled = false; m.visible = false; group.add(m); }
  const fly = Array.from({ length: BITS }, () => ({ t: 9, p: V(), v: V(), s: 0, a: 0 })); let seen = null, mark = 0, next = 0, live = 0;
  /** The point is in: the star where the eye sees it, on the ice, and splinters off it. */
  function strike(camera, right) {
    let best = null; camera.getWorldPosition(P); D.set(right ? 0.21 : -0.2, right ? 0.86 : 0.26, 0.5).unproject(camera).sub(P).normalize();
    for (const o of all) { const { l } = o, k = D.x * l.nx + D.z * l.nz; if (k < 0.1) continue; let far = ((l.x - P.x) * l.nx + (l.z - P.z) * l.nz) / k, U = 0, v = 0; for (let i = 0; i < 3; i++) { U = (P.x + D.x * far - l.x) * o.side[0] + (P.z + D.z * far - l.z) * o.side[1]; v = P.y + D.y * far - l.y0; far = ((l.x - P.x) * l.nx + (l.z - P.z) * l.nz - 0.12 - o.f(U, v)) / k; } if (far > 0 && far < 2.2 && abs(U) < l.w / 2 + 0.6 && v > 0 && v < l.y1 - l.y0 + 0.2) { best = { l, at: V(P.x + D.x * far, P.y + D.y * far, P.z + D.z * far) }; break; } }
    if (!best) return; const nrm = V(-best.l.nx, 0, -best.l.nz), k = right ? 0.72 : 0.5; Q.setFromUnitVectors(Z, nrm).multiply(new T.Quaternion().setFromAxisAngle(Z, some(mark, 2) * TAU));
    marks.setMatrixAt(mark++ % MARKS, M.compose(best.at.clone().addScaledVector(nrm, 0.015), Q, S.set(k, k, k))); marks.instanceMatrix.needsUpdate = true; marks.visible = true;
    for (let i = 0; i < (right ? 11 : 7); i++) { const b = fly[next++ % BITS]; b.t = 0; b.p.copy(best.at); b.s = lerp(0.003, 0.012, some(next, 4) ** 2); b.a = some(next, 5) * 30 - 15; const a = some(next, 6) * TAU, w = lerp(0.3, 1.3, some(next, 7)); b.v.set(-best.l.nz * cos(a) * w, sin(a) * w + 0.9, best.l.nx * cos(a) * w).addScaledVector(nrm, lerp(0.3, 1.2, some(next, 8))); } live = 1.1;
  }
  return { group, update(dt, camera, bites) {
    if (bites && seen !== null && bites.n !== seen && camera) strike(camera, bites.right); seen = bites ? bites.n : null;
    if (live <= 0) { bits.visible = false; return; } live -= dt; bits.visible = true;
    fly.forEach((b, i) => { b.t += dt; if (b.t > 1) { bits.setMatrixAt(i, none); return; } b.v.y -= 7 * dt; b.p.addScaledVector(b.v, dt); const s = b.s * min(1, (1 - b.t) * 3); bits.setMatrixAt(i, M.compose(b.p, Q.setFromEuler(E.set(b.a * b.t, i, b.a * 0.6 * b.t)), S.set(s, s * 1.5, s))); }); bits.instanceMatrix.needsUpdate = true;
  }, dispose() { for (const o of all) o.g.dispose(); star.dispose(); bit.dispose(); marks.dispose(); bits.dispose(); } };
}
