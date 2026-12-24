// The town's signs as the game has them: painted boards on the fronts, words painted on the walls, handbills, boards that
// hang from iron and swing. All of them are cut from one painted sheet (signs.webp, its places in signs.json) and drawn in
// two draws: what stands still, and what swings.
//   const signs = makeSigns({ file, data, plans, dress })     file: where signs.webp lies; data: signs.json; plans: the houses'
//                                                             plans; dress(material): the game's own fill light, or left out
//   signs.has('SALOON')                          is there a painted board for this name (else the game draws its own)
//   const town = signs.build(level, { sky, more })            more: the list for this level, see bitter-wells.js
//     town.group   town.update(dt, t, eye)   town.dispose()
//     town.struck(from, dir, far) -> true when a ball goes through a hanging sign: it swings
//     town.on = (what, [x, y, z], strength) => {}             'creak' (the wind, near you), 'clang' (struck)
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
const { min, max, sin, cos, abs, PI, hypot } = Math, DEG = PI / 180;
const TURN = { s: 0, e: 90, n: 180, w: 270 };

/** Boxes, boards and flat paint, gathered into one shape. */
class Heap {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.sky = []; this.n = 0; this.m = new THREE.Matrix4(); this.see = 1; }
  put(p, n, uv) { const v = new THREE.Vector3(...p).applyMatrix4(this.m), q = new THREE.Vector3(...n).transformDirection(this.m); this.pos.push(v.x, v.y, v.z); this.nor.push(q.x, q.y, q.z); this.uv.push(...uv); this.sky.push(this.see); this.n++; }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.pos, 3], ['normal', this.nor, 3], ['uv', this.uv, 2], ['skyVis', this.sky, 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), s)); g.computeBoundingSphere(); return g; }
}
export function makeSigns({ file, data, plans = {}, dress = (m) => m, anisotropy = 8 } = {}) {
  const S = data.sheet, P = data.signs, sw = data.swatches, tex = new THREE.Texture(); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = anisotropy; tex.flipY = false;
  const read = (more) => new THREE.ImageLoader().loadAsync(file).catch((e) => { if (!more) throw e; return new Promise((ok) => setTimeout(ok, 1500)).then(() => read(more - 1)); });
  const ready = read(2).then((im) => { tex.image = im; tex.needsUpdate = true; return true; }, (e) => { console.error('signs: the sheet could not be read', e); return false; });
  const paint = dress(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.45 })); paint.name = 'signs';
  const flat = (name) => { const [x, y] = sw[name] ?? sw.wood; return [(x + 0.5) / S[0], (y + 0.5) / S[1]]; };
  const uvOf = (s) => (x, y) => [(s.px[0] + (x / s.size[0] + 0.5) * s.px[2]) / S[0], (s.px[1] + (0.5 - y / s.size[1]) * s.px[3]) / S[1]];
  const cuts = new Map(); const cut = (id) => { let c = cuts.get(id); if (!c) { const pts = P[id].shape.map(([x, y]) => new THREE.Vector2(x, -y)); if (THREE.ShapeUtils.isClockWise(pts)) pts.reverse(); c = { pts, tri: THREE.ShapeUtils.triangulateShape(pts, []) }; cuts.set(id, c); } return c; };

  /** A board: its painted face to +z, `thick` metres of wood behind it; two: painted on its back as well. */
  function board(h, id, { thick = 0.045, two = false, edge = 'wood' } = {}) {
    const s = P[id], { pts, tri } = cut(id), uv = uvOf(s), e = flat(edge); for (const t of tri) for (const i of t) h.put([pts[i].x, pts[i].y, thick / 2], [0, 0, 1], uv(pts[i].x, pts[i].y));
    if (!thick) return; for (const t of tri) for (const i of [t[0], t[2], t[1]]) h.put([pts[i].x, pts[i].y, -thick / 2], [0, 0, -1], two ? uv(-pts[i].x, pts[i].y) : e);
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], l = hypot(b.x - a.x, b.y - a.y) || 1, n = [(b.y - a.y) / l, -(b.x - a.x) / l, 0], z = thick / 2; for (const [p, k] of [[a, z], [a, -z], [b, -z], [a, z], [b, -z], [b, z]]) h.put([p.x, p.y, k], n, e); }
  }
  function box(h, x0, y0, z0, x1, y1, z1, col = 'wood') { const e = flat(col), q = (a, b, c, d, n) => { for (const p of [a, b, c, a, c, d]) h.put(p, n, e); }; q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]); q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]); q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]); }
  /** A bar from a to b, square, w thick. */
  function bar(h, a, b, w, col = 'iron') { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), keep = h.m; const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); h.m = keep.clone().multiply(new THREE.Matrix4().compose(A, q, new THREE.Vector3(1, 1, 1))); box(h, -w / 2, 0, -w / 2, w / 2, l, w / 2, col); h.m = keep; }
  /** The iron a sign hangs from: `out` metres from the wall along +x, a stay under it that ends in a curl. */
  function bracket(h, out) { box(h, 0, -0.30, -0.035, 0.022, 0.14, 0.035, 'iron'); bar(h, [0, 0, 0], [out, 0, 0], 0.032); bar(h, [0.01, -0.26, 0], [out * 0.34, -0.012, 0], 0.024); const p = []; for (let i = 0; i <= 9; i++) { const a = -0.5 * PI + i / 9 * 1.55 * PI; p.push([out + cos(a) * 0.055, 0.058 + sin(a) * 0.055, 0]); } for (let i = 0; i < 9; i++) bar(h, p[i], p[i + 1], 0.022); bar(h, [out * 0.12, 0.13, 0], [out * 0.62, 0.012, 0], 0.018); }

  function build(level, { sky = () => 1, more = {} } = {}) {
    const group = new THREE.Group(), still = new Heap(), moving = new Heap(), hung = []; group.name = 'signs';
    const homes = Object.fromEntries((level.view.houses ?? []).map((q) => [q.id, q])), set = (h, x, y, z, deg, tilt = 0) => { h.m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, deg * DEG, tilt * DEG, 'YXZ')), new THREE.Vector3(1, 1, 1)); };
    // a place in a house's own metres, or in the level's
    const world = (o) => { const q = o.in && homes[o.in]; if (!q) return o.in ? null : { x: o.at[0], y: o.at[1], z: o.at[2], deg: TURN[o.face] ?? o.face ?? 0 }; const a = q.deg * DEG, c = cos(a), s = sin(a); return { x: q.at[0] + o.at[0] * c + o.at[2] * s, y: o.at[1], z: q.at[1] - o.at[0] * s + o.at[2] * c, deg: q.deg + (TURN[o.face] ?? o.face ?? 0) }; };
    const seen = (w, k = 0.4) => { const a = w.deg * DEG; return max(0.12, sky(w.x + sin(a) * k, w.y, w.z + cos(a) * k)); };
    const onWall = (id, w, { off = 0.03, thick = 0.05, tilt = 0 } = {}) => { const a = w.deg * DEG, d = off + (P[id].cut ? 0 : thick / 2), t = P[id].cut ? 0 : thick; set(still, w.x + sin(a) * d, w.y, w.z + cos(a) * d, w.deg, tilt); still.see = seen(w); board(still, id, { thick: t }); };

    // the names the level gives its buildings
    for (const b of level.view.buildings ?? []) { if (!b.sign || !P[b.sign]) continue; const [w, d] = b.size, top = b.floor + b.height, s = P[b.sign], tall = b.falseFront > 0.5, y = tall ? top + b.falseFront / 2 : top - s.size[1] / 2 - 0.16, f = b.front, x = b.at[0] + (f === 'e' ? w / 2 : f === 'w' ? -w / 2 : 0), z = b.at[1] + (f === 's' ? d / 2 : f === 'n' ? -d / 2 : 0); onWall(b.sign, { x, y, z, deg: TURN[f] }, { off: 0.012, thick: 0.07 }); }
    // the boards the houses' plans have
    for (const q of level.view.houses ?? []) for (const s of plans[q.plan]?.look?.signs ?? []) if (P[s.text]) onWall(s.text, world({ in: q.id, at: [s.x, s.y, s.z], face: s.face }), { off: 0.026, thick: 0.02 });
    // the level's own list
    for (const o of more.wall ?? []) { const w = world(o); if (w && P[o.sign]) onWall(o.sign, w, { off: o.off ?? 0.014, thick: o.thick ?? 0.03, tilt: o.tilt ?? 0 }); }
    for (const o of more.bills ?? []) { const w = world(o); if (w && P[o.sign]) onWall(o.sign, w, { off: o.off ?? 0.008, thick: 0.004, tilt: o.tilt ?? 0 }); }
    // a panel of boards for handbills
    for (const o of more.panel ?? []) { const w = world(o); if (!w) continue; const [bw, bh] = o.size, a = w.deg * DEG; set(still, w.x + sin(a) * 0.012, w.y, w.z + cos(a) * 0.012, w.deg); still.see = seen(w); const n = Math.round(bh / 0.2); for (let i = 0; i < n; i++) box(still, -bw / 2, -bh / 2 + i * bh / n + 0.004, 0, bw / 2, -bh / 2 + (i + 1) * bh / n - 0.004, 0.025, i % 3 === 1 ? 'pale' : 'plank'); for (const k of [-1, 1]) box(still, k * (bw / 2 + 0.01) - 0.04, -bh / 2 - 0.05, 0, k * (bw / 2 + 0.01) + 0.04, bh / 2 + 0.05, 0.045, 'wood'); box(still, -bw / 2 - 0.09, bh / 2, 0, bw / 2 + 0.09, bh / 2 + 0.05, 0.10, 'wood'); }
    // on posts of its own: two behind it, or arms on a post that stands there already
    for (const o of more.posts ?? []) { const w = world(o); if (!w || !P[o.sign]) continue; set(still, w.x, w.y, w.z, w.deg, o.tilt ?? 0); still.see = seen(w); board(still, o.sign, { thick: 0.05 }); const [bw, bh] = P[o.sign].size; for (const k of [-1, 1]) box(still, k * bw * 0.36 - 0.05, -w.y - 0.02, -0.125, k * bw * 0.36 + 0.05, bh * 0.30, -0.025, 'plank'); }
    for (const o of more.arms ?? []) { const w = world(o); if (!w || !P[o.sign]) continue; const l = P[o.sign].size[0]; set(still, w.x, w.y, w.z, w.deg, o.tilt ?? 0); still.see = 1; still.m.multiply(new THREE.Matrix4().makeTranslation(o.back ? -(l / 2 + 0.02) : l / 2 + 0.02, 0, 0.0)); board(still, o.sign, { thick: 0.03, two: true, edge: 'pale' }); }
    // the ones that swing: `out` metres from the wall on a bracket, or by two straps from what is above (no `out`)
    for (const o of more.hang ?? []) {
      const w = world(o); if (!w || !P[o.sign]) continue; const [bw, bh] = P[o.sign].size, drop = o.drop ?? 0.10, from = moving.n; still.see = moving.see = max(0.3, seen(w, 1)); let pivot, along;
      if (o.out) { set(still, w.x, w.y, w.z, w.deg - 90); bracket(still, o.out); pivot = new THREE.Vector3(o.out - bw / 2 - 0.05, 0, 0).applyMatrix4(still.m); along = w.deg - 90; } else { pivot = new THREE.Vector3(w.x, w.y, w.z); along = w.deg; }
      moving.m = new THREE.Matrix4(); // about its own pivot, along x
      const keep = moving.m; moving.m = new THREE.Matrix4().makeTranslation(0, -drop - bh / 2, 0); board(moving, o.sign, { thick: 0.036, two: true }); moving.m = keep; const at = o.straps ?? 0.30, y = min(0, -drop - 0.02) - (P[o.sign].dip ?? 0); for (const k of [-1, 1]) bar(moving, [k * bw * at, y - 0.03, 0], [k * bw * at, 0.02, 0], 0.017);
      hung.push({ from, to: moving.n, pivot, along: along * DEG, w: bw, h: bh, drop, a: 0, v: 0, seed: hung.length * 2.4, said: 0, last: 9 });
    }
    const G = still.geometry(), M = moving.geometry(), rest = M.attributes.position.array.slice(), restN = M.attributes.normal.array.slice(), a = new THREE.Mesh(G, paint), b = new THREE.Mesh(M, paint); a.receiveShadow = b.receiveShadow = b.castShadow = true; a.name = 'signs:still'; b.name = 'signs:hung'; b.frustumCulled = false; if (still.n) group.add(a); if (moving.n) group.add(b);
    const T = { group, on: null, hung, triangles: (still.n + moving.n) / 3 };
    const lay = (h) => { const p = M.attributes.position, n = M.attributes.normal, ca = cos(h.along), sa = sin(h.along), c = cos(h.a), s = sin(h.a); for (let i = h.from; i < h.to; i++) { const k = i * 3, x = rest[k], y = rest[k + 1] * c - rest[k + 2] * s, z = rest[k + 1] * s + rest[k + 2] * c, nx = restN[k], ny = restN[k + 1] * c - restN[k + 2] * s, nz = restN[k + 1] * s + restN[k + 2] * c; p.array[k] = h.pivot.x + x * ca + z * sa; p.array[k + 1] = h.pivot.y + y; p.array[k + 2] = h.pivot.z - x * sa + z * ca; n.array[k] = nx * ca + nz * sa; n.array[k + 1] = ny; n.array[k + 2] = -nx * sa + nz * ca; } p.needsUpdate = n.needsUpdate = true; };
    for (const h of hung) lay(h); M.computeBoundingSphere();
    T.update = (dt, t, eye) => {
      dt = min(dt, 0.05); for (const h of hung) {
        const d = eye ? hypot(eye.x - h.pivot.x, eye.y - h.pivot.y, eye.z - h.pivot.z) : 0; if (d > 60 && h.last < 0.02) continue;
        const gust = max(0, sin(t * 0.31 + h.pivot.x * 0.05 + h.pivot.z * 0.04)) ** 2, wind = gust * (0.9 + 0.8 * sin(t * 1.7 + h.seed) + 0.5 * sin(t * 2.9 + h.seed * 2)), len = h.drop + h.h * 0.55, w2 = 9.8 / len; // a pendulum in the wind
        h.v += (-w2 * sin(h.a) - 0.9 * h.v + wind * 1.1) * dt; h.a += h.v * dt; if (h.a > 1.5 || h.a < -1.5) { h.a = max(-1.5, min(1.5, h.a)); h.v *= -0.3; }
        h.last = abs(h.a) + abs(h.v); h.said -= dt; if (d < 9 && h.said < 0 && h.v * (h.was ?? 0) < 0 && abs(h.a) > 0.045) { h.said = 1.6; T.on?.('creak', h.pivot.toArray(), min(1, abs(h.a) * 4)); } h.was = h.v; lay(h);
      }
    };
    const v = new THREE.Vector3(); T.struck = (from, dir, far = 200) => {
      let hit = false; for (const h of hung) { const nx = sin(h.along), nz = cos(h.along), q = dir[0] * nx + dir[2] * nz; if (abs(q) < 1e-4) continue; const s = ((h.pivot.x - from[0]) * nx + (h.pivot.z - from[2]) * nz) / q; if (s < 0 || s > far) continue; v.set(from[0] + dir[0] * s, from[1] + dir[1] * s, from[2] + dir[2] * s); const x = (v.x - h.pivot.x) * cos(h.along) - (v.z - h.pivot.z) * sin(h.along), y = h.pivot.y - h.drop - v.y; if (abs(x) > h.w / 2 || y < 0 || y > h.h) continue; const arm = (h.drop + y) / (h.drop + h.h); h.v += (q > 0 ? -1 : 1) * (2.6 + 4.2 * arm); hit = true; T.on?.('clang', h.pivot.toArray(), arm); } return hit;
    };
    T.dispose = () => { G.dispose(); M.dispose(); group.removeFromParent(); };
    return T;
  }
  return { ready, build, has: (t) => !!P[t], material: paint };
}
