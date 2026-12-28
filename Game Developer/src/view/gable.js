// A steep roof with its gables, as the houses of the town on the cliff have (Robin, 2026-12-27: "It should be more like this
// look", of Virgil, AD's town on stilts): boards that stand out over the wall, a thick blanket of snow with an uneven edge,
// cream boards along the gable, a small window up in it. Wade, GD, after that picture.
//
// A plan's trim { gable: [x0, z0, x1, z1] (the walls), y (their top), rise, over, ridge: 'z' | 'x' (the way it runs), snow (how
// thick), end (a tint, or ['coat', k]), trim (a tint), lit (is there light in the gable's window?) }

import * as THREE from 'three';

const SAME = new THREE.Matrix4();
const SNOW = [1.05, 1.13, 1.32]; // over the cream of the palette: white, a little blue
const fract = (v) => v - Math.floor(v);
const luck = (a, b) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);

export function drawGable(batch, p, x, z, up, coat) {
  const [x0, z0, x1, z1] = [x + p.gable[0], z + p.gable[1], x + p.gable[2], z + p.gable[3]];
  const alongX = p.ridge === 'x';
  const over = p.over ?? 0.5;
  const [u0, u1] = alongX ? [x0, x1] : [z0, z1];
  const [v0, v1] = alongX ? [z0, z1] : [x0, x1];
  const half = (v1 - v0) / 2;
  const mid = (v0 + v1) / 2;
  const slope = p.rise / half;
  const y = up + p.y;
  const top = y + p.rise;
  const at = (u, v, h) => (alongX ? [u, h, v] : [v, h, u]);
  /** The roof's own line: how high it lies `v` metres off the ridge. */
  const line = (v) => top - slope * Math.abs(v);
  const lists = {};
  const quad = (which, a, b, c, d, out) => {
    const P = (lists[which] ??= []);
    for (const [q, r, s] of d ? [[a, b, c], [a, c, d]] : [[a, b, c]]) {
      const n = [(r[1] - q[1]) * (s[2] - q[2]) - (r[2] - q[2]) * (s[1] - q[1]), (r[2] - q[2]) * (s[0] - q[0]) - (r[0] - q[0]) * (s[2] - q[2]), (r[0] - q[0]) * (s[1] - q[1]) - (r[1] - q[1]) * (s[0] - q[0])];
      if (Math.hypot(...n) < 1e-7) continue;
      if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) P.push(...q, ...s, ...r);
      else P.push(...q, ...r, ...s);
    }
  };
  const [a0, a1] = [u0 - over, u1 + over];
  const wide = half + over;
  const across = (s) => at(0, s, 0);
  const lengthways = (s) => at(s, 0, 0);
  const seed = Math.round(x * 13 + z * 7);
  const thick = p.snow ?? 0.3;
  const N = Math.max(3, Math.round((a1 - a0) / 1.0));
  const M = 4;
  for (const s of [-1, 1]) {
    // The boards from below, and their edge.
    const eave = line(wide);
    quad('roof', at(a0, mid + s * wide, eave), at(a1, mid + s * wide, eave), at(a1, mid, top), at(a0, mid, top), [0, -1, 0]);
    quad('roof', at(a0, mid + s * wide, eave), at(a1, mid + s * wide, eave), at(a1, mid + s * wide, eave + 0.1), at(a0, mid + s * wide, eave + 0.1), across(s));
    // The snow, thicker where the wind left it, its edge hanging a little over the eave.
    const q = (i, j) => {
      const u = a0 - 0.04 + ((a1 - a0 + 0.08) * i) / N;
      const far = wide * (1 - j / M) + (j ? 0 : 0.04 + 0.2 * luck(i + seed, 3));
      const t = thick * (0.72 + 0.6 * luck(i * 1.7 + seed, j * 2.3 + (j === M ? 0 : s)));
      return at(u, mid + s * far, line(Math.min(wide, far)) + 0.08 + t * (j ? 1 : 0.8));
    };
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < M; j++) quad('snow', q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), [0, 1, 0]);
      const [a, b] = [q(i, 0), q(i + 1, 0)];
      // It hangs over the eave, lower in one place than in the next, and turns under.
      const [la, lb] = [a, b].map((c, m) => { const y0 = eave + 0.02 - 0.17 * luck(i + m + seed, 5); return [alongX ? c[0] : c[0] - s * 0.03, y0, alongX ? c[2] - s * 0.03 : c[2]]; });
      quad('snow', a, b, lb, la, across(s));
      const back = (c) => (alongX ? [c[0], eave + 0.02, mid + s * (wide - 0.05)] : [mid + s * (wide - 0.05), eave + 0.02, c[2]]);
      quad('snow', la, lb, back(lb), back(la), [0, -1, 0]);
    }
    for (const [i, d] of [[0, -1], [N, 1]]) for (let j = 0; j < M; j++) {
      const [a, b] = [q(i, j), q(i, j + 1)];
      const low = (j2) => line(Math.min(wide, wide * (1 - j2 / M))) + 0.02;
      quad('snow', a, b, [b[0], low(j + 1), b[2]], [a[0], low(j), a[2]], lengthways(d));
    }
    // The gable's own boards, along its two slopes.
    for (const [u, d] of [[a0, -1], [a1, 1]]) {
      const [f, k] = [u + d * 0.05, u - d * 0.03];
      const deep = 0.26;
      quad('trim', at(f, mid + s * wide, eave + 0.1), at(f, mid, top + 0.1), at(f, mid, top + 0.1 - deep), at(f, mid + s * wide, eave + 0.1 - deep), lengthways(d));
      quad('trim', at(f, mid + s * wide, eave + 0.1 - deep), at(f, mid, top + 0.1 - deep), at(k, mid, top + 0.1 - deep), at(k, mid + s * wide, eave + 0.1 - deep), [0, -1, 0]);
    }
  }
  // The gables themselves, in the walls' own plane.
  for (const [u, d] of [[u0, -1], [u1, 1]]) quad('end', at(u, mid - half, y), at(u, mid + half, y), at(u, mid, top), null, lengthways(d));
  const own = (raw, other) => (Array.isArray(raw) && raw[0] === 'coat' ? (coat?.wall ? coat.wall.map((v) => v * raw[1]) : [raw[1], raw[1], raw[1]]) : raw ?? other);
  const how = { roof: ['darkWood', [0.62, 0.5, 0.42], 0.5], snow: p.snow === 0 ? ['roof', p.shingle ?? [0.9, 0.88, 0.86], 1] : ['cream', SNOW, 1], // where none has fallen: the shingles
    trim: ['cream', p.trim, 0.95], end: [coat?.clad ? 'siding' : 'planks', own(p.end, null), 0.95] };
  for (const [which, P] of Object.entries(lists)) {
    const [mat, tint, sky] = how[which];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    batch.add(mat, g, SAME, { ...(tint ? { tint } : {}), ...(mat === 'siding' ? { scale: 1.6 } : {}), flat: true, sky });
    g.dispose();
  }
  // The window up in the gable.
  if (p.rise > 1.9 && p.lit !== undefined) {
    const [w, lo, hi] = [0.36, y + p.rise * 0.16, y + p.rise * 0.5];
    for (const [u, d] of [[u0, -1], [u1, 1]]) {
      const put = (mat, va, ya, vb, yb, f, tint) => {
        const [A, B] = [at(u + d * 0.005, mid + va, ya), at(u + d * f, mid + vb, yb)];
        batch.box(mat, Math.min(A[0], B[0]), ya, Math.min(A[2], B[2]), Math.max(A[0], B[0]), yb, Math.max(A[2], B[2]), { ...(tint ? { tint } : {}), sky: 0.95 });
      };
      if (coat?.clad) {
        const r = (alongX ? -d : d) * w; // to the right for who stands before it
        const v = p.lit ? 0.5 : 0;
        batch.picture('window', [at(u + d * 0.02, mid - r, lo), at(u + d * 0.02, mid + r, lo), at(u + d * 0.02, mid + r, hi), at(u + d * 0.02, mid - r, hi)], [0.252, v + 0.004, 0.498, v + 0.496], { tint: p.lit ? [1.12, 1.06, 1] : [0.8, 0.84, 0.92] });
      } else put(p.lit ? 'glow' : 'glass', -w, lo, w, hi, 0.02, p.lit ? [1.7, 1.1, 0.5] : null);
      for (const s of [-1, 1]) put('cream', s * w - 0.05, lo - 0.05, s * w + 0.05, hi + 0.05, 0.07, p.trim);
      put('cream', -w - 0.05, lo - 0.08, w + 0.05, lo, 0.09, p.trim);
      put('cream', -w - 0.05, hi, w + 0.05, hi + 0.08, 0.07, p.trim);
      put('cream', -0.02, lo, 0.02, hi, 0.05, p.trim);
    }
  }
}
