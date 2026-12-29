// What stands wholly behind a house is not drawn. Nothing is guessed: the four walls of a house and its floors make a closed box, and a
// thing is left out only when every corner of it lies behind that box, seen from the eye. Where he can look right through the house (in
// at a window, out at another, over an open stair, through a door that stands open) what he would see there is drawn. Its shadow stays.
// From inside it is the other way round: of what stands outside the box only that is drawn which he can see through a window, an open door
// or a hole in the roof of the open space he stands in, and only through those that a line from his eye reaches past the inner walls and floors.
//   const S = solidOf(plan)                  the closed boxes of a plan, their openings, and which of them share one open space inside
//   const look = sightOf(S, isOpen, blind)   once a house: isOpen(door) does it stand open; blind(floor) are its rooms not drawn now: its windows painted, its doorways dark
//   look.from(x, y, z)                       the eye, in the house's own measure, each frame
//   look.hides(points)                       points: x, y, z, x, y, z ..: do they all lie behind it, with no way through?
// Virgil, AD, 2026-12-29.
const { abs, min, max, ceil, floor } = Math;
/** Doors nobody sees through when they are shut. */
export const SHUT = new Set(['panel', 'plank', 'iron', 'mission', 'books', 'rack', 'shelves', 'stones', 'swing', 'glazed', 'grand']), CELL = 0.3;

export function solidOf(plan) {
  const walls = plan.look?.walls ?? [], floors = [...new Set((plan.rooms ?? []).map((r) => r.floor))].map((f) => ({ f, y: min(...plan.rooms.filter((r) => r.floor === f).map((r) => r.y)) })).sort((a, b) => a.y - b.y), boxes = [], up = [];
  const root = (i) => { while (up[i] !== i) i = up[i]; return i; }, join = (a, b) => { if (a !== undefined && b !== undefined) up[root(a)] = root(b); }, links = [];
  const doorAt = (w, h) => { const u = (h.u0 + h.u1) / 2, [x, z] = w.ax === 'x' ? [u, w.at] : [w.at, u]; return plan.doors.findIndex((d) => abs(d.x - x) < 0.06 && abs(d.z - z) < 0.06 && abs(d.y - h.y0) < 0.06); };
  const leafShut = (w, h) => SHUT.has(plan.doors[doorAt(w, h)]?.leaf ?? (h.kind === 'door' ? 'panel' : h.kind));
  for (const { f, y } of floors) {
    const W = walls.filter((w) => w.f === f && w.y1 - w.y0 > 2 && w.y0 < y + 0.1); if (W.length < 4) { boxes.push(null); continue; }
    const covers = (ax, at, a, b) => { const L = W.filter((w) => w.ax === ax && abs(w.at - at) < 0.06).sort((p, q) => p.u0 - q.u0); let u = a + 0.12; for (const w of L) if (w.u0 <= u + 0.04) u = max(u, w.u1); return u >= b - 0.12 ? min(...L.map((w) => w.y1)) : 0; };
    const lines = (ax) => [...new Set(W.filter((w) => w.ax === ax).map((w) => w.at))].sort((a, b) => a - b), X = lines('z'), Z = lines('x'); let best = null, area = 9;
    for (let i = 0; i < X.length; i++) for (let j = i + 1; j < X.length; j++) for (let k = 0; k < Z.length; k++) for (let l = k + 1; l < Z.length; l++) { const A = (X[j] - X[i]) * (Z[l] - Z[k]); if (A <= area) continue; const t = min(covers('z', X[i], Z[k], Z[l]), covers('z', X[j], Z[k], Z[l]), covers('x', Z[k], X[i], X[j]), covers('x', Z[l], X[i], X[j])); if (t > 0) { area = A; best = { x0: X[i], x1: X[j], z0: Z[k], z1: Z[l], y0: y, y1: t }; } }
    if (!best) { boxes.push(null); continue; }
    // the open spaces of this floor: from square to square, as far as no wall stands between
    const B = { ...best, f, open: [], cells: null }, nx = ceil((B.x1 - B.x0) / CELL), nz = ceil((B.z1 - B.z0) / CELL), dx = (B.x1 - B.x0) / nx, dz = (B.z1 - B.z0) / nz, of = new Int32Array(nx * nz).fill(-1);
    const free = (w, u) => w.holes.some((h) => u > h.u0 && u < h.u1 && !(h.hole === 'door' && leafShut(w, h)));
    const wx = W.filter((w) => w.ax === 'x'), wz = W.filter((w) => w.ax === 'z'), shut = (L, a, b, u) => L.some((w) => w.at > min(a, b) && w.at <= max(a, b) && u > w.u0 && u < w.u1 && !free(w, u));
    for (let s = 0; s < of.length; s++) { if (of[s] >= 0) continue; const id = up.length; up.push(id); of[s] = id; const go = [s]; while (go.length) { const c = go.pop(), i = c % nx, k = floor(c / nx), x = B.x0 + (i + 0.5) * dx, z = B.z0 + (k + 0.5) * dz; if (i > 0 && of[c - 1] < 0 && !shut(wz, x - dx, x, z)) { of[c - 1] = id; go.push(c - 1); } if (i < nx - 1 && of[c + 1] < 0 && !shut(wz, x, x + dx, z)) { of[c + 1] = id; go.push(c + 1); } if (k > 0 && of[c - nx] < 0 && !shut(wx, z - dz, z, x)) { of[c - nx] = id; go.push(c - nx); } if (k < nz - 1 && of[c + nx] < 0 && !shut(wx, z, z + dz, x)) { of[c + nx] = id; go.push(c + nx); } } }
    const at = (x, z) => (x <= B.x0 || x >= B.x1 || z <= B.z0 || z >= B.z1 ? undefined : of[min(nx - 1, floor((x - B.x0) / dx)) + nx * min(nz - 1, floor((z - B.z0) / dz))]); B.cells = at;
    for (const w of W) for (const h of w.holes) {
      const u = (h.u0 + h.u1) / 2, X = w.ax === 'x', side = X ? (abs(w.at - B.z0) < 0.06 ? 'n' : abs(w.at - B.z1) < 0.06 ? 's' : null) : abs(w.at - B.x0) < 0.06 ? 'w' : abs(w.at - B.x1) < 0.06 ? 'e' : null, ins = (s) => (X ? at(u, w.at + s * 0.35) : at(w.at + s * 0.35, u));
      if (side) { const c = ins(side === 'n' || side === 'w' ? 1 : -1); if (c !== undefined) B.open.push({ side, at: w.at, u0: h.u0, u1: h.u1, y0: h.y0, y1: h.y1, c, f, window: h.hole === 'window', leaf: h.hole === 'door' ? doorAt(w, h) : -1, door: h.hole === 'door' && leafShut(w, h) ? doorAt(w, h) : -1 }); } else if (h.hole === 'door') { const a = ins(-1), b = ins(1); if (a !== undefined && b !== undefined) links.push([doorAt(w, h), a, b]); }
    }
    boxes.push(B);
  }
  // from floor to floor: the holes of the floors, and the stairs
  floors.forEach(({ y }, i) => { const A = boxes[i - 1], B = boxes[i]; if (!A || !B) return; for (const s of plan.look.slabs ?? []) if (abs(s.y1 - y) < 0.3) for (const [a, b, c, d] of s.holes ?? []) { let first; for (let x = a + 0.1; x < c; x += 0.25) for (let z = b + 0.1; z < d; z += 0.25) for (const q of [A.cells(x, z), B.cells(x, z)]) if (q !== undefined) { first ??= q; join(first, q); } } });
  // holes in the uppermost ceiling: a hatch, a bell tower
  boxes.forEach((B, i) => { if (!B || boxes[i + 1]) return; for (const s of plan.look.slabs ?? []) if (s.y1 > B.y1 - 0.5) for (const [a, b, c, d] of s.holes ?? []) { const q = B.cells((a + c) / 2, (b + d) / 2); if (q !== undefined) B.open.push({ side: 't', at: s.y1, u0: a, u1: c, y0: b, y1: d, c: q, f: B.f, window: true, leaf: -1, door: -1 }); } });
  // floors of one outline are one box
  const out = []; for (const B of boxes) if (B) B.rooms = [{ y: B.y0, at: B.cells }]; for (const B of boxes) { const A = out[out.length - 1]; if (!B) continue; if (A && ['x0', 'x1', 'z0', 'z1'].every((k) => abs(A[k] - B[k]) < 0.12) && B.y0 - A.y1 < 0.5) { A.y1 = B.y1; A.open.push(...B.open); A.rooms.push(...B.rooms); } else out.push(B); }
  for (const B of out) { delete B.cells; B.rooms.sort((a, b) => a.y - b.y); if (B.y0 > 0 && B.y0 < 0.5) B.y0 = 0; } // the foot of a house, down to the ground
  // what stands in the way inside: every wall with its holes (0.15 m wider than they are, so that nothing is lost at an edge), every floor with its own
  const W = 0.15, inner = walls.filter((w) => w.y1 - w.y0 > 0.5).map((w) => ({ X: w.ax === 'x', at: w.at, u0: w.u0 + 0.02, u1: w.u1 - 0.02, y0: w.y0 + 0.02, y1: w.y1 - 0.02, holes: w.holes.map((h) => [h.u0 - W, h.u1 + W, h.y0 - W, h.y1 + W, h.hole === 'door' && leafShut(w, h) ? doorAt(w, h) : -1]) }));
  const slabs = (plan.look?.slabs ?? []).filter((q) => q.r).map((q) => ({ y: (q.y0 + q.y1) / 2, r: q.r, holes: (q.holes ?? []).map(([a, b, c, d]) => [a - W, b - W, c + W, d + W]) }));
  return { boxes: out, links, up: up.map((_, i) => root(i)), inner, slabs };
}

export function sightOf(S, isOpen, blind) {
  const now = S.boxes.map((B) => ({ B, on: false, through: [], inside: false, sees: [] })); let E = [0, 0, 0], up = S.up, key = '';
  const root = (i) => { while (up[i] !== i) i = up[i]; return i; };
  /** Does a line from the eye reach this opening? Tried at a point every 0.2 m of it; a wall he stands in, and the opening's own, count for nothing. */
  const reached = (o) => {
    const T = o.side === 't', X = o.side === 'n' || o.side === 's', d = o.side === 'n' || o.side === 'w' ? 0.06 : -0.06, nu = max(2, ceil((o.u1 - o.u0) / 0.2)), nv = max(2, ceil((o.y1 - o.y0) / 0.3));
    for (let i = 0; i <= nu; i++) next: for (let j = 0; j <= nv; j++) {
      const u = o.u0 + ((o.u1 - o.u0) * i) / nu, v = o.y0 + ((o.y1 - o.y0) * j) / nv, px = T || X ? u : o.at + d, py = T ? o.at - 0.4 : v, pz = T ? v : X ? o.at + d : u, dx = px - E[0], dy = py - E[1], dz = pz - E[2];
      for (const w of S.inner) { const e = w.X ? E[2] : E[0], f = w.X ? dz : dx; if (abs(w.at - e) < 0.25 || (!T && w.X === X && abs(w.at - o.at) < 0.1)) continue; const t = (w.at - e) / f; if (!(t > 0 && t < 1)) continue; const a = w.X ? E[0] + dx * t : E[2] + dz * t, b = E[1] + dy * t; if (a < w.u0 || a > w.u1 || b < w.y0 || b > w.y1) continue; if (!w.holes.some((h) => a > h[0] && a < h[1] && b > h[2] && b < h[3] && (h[4] < 0 || isOpen(h[4])))) continue next; }
      for (const q of S.slabs) { const t = (q.y - E[1]) / dy; if (!(t > 0 && t < 1)) continue; const a = E[0] + dx * t, b = E[2] + dz * t; if (a > q.r[0] && a < q.r[2] && b > q.r[1] && b < q.r[3] && !q.holes.some((h) => a > h[0] && a < h[2] && b > h[1] && b < h[3])) continue next; }
      return true;
    }
    return false;
  };
  /** What is seen through an opening from the eye: the wall's plane and four planes along its sides (or the wall's alone when he stands in it). */
  const cone = (o) => {
    const M = 0.12, a = o.u0 - M, b = o.u1 + M, c = o.y0 - M, d = o.y1 + M, X = o.side === 'n' || o.side === 's', C = o.side === 't' ? [[a, o.at, c], [b, o.at, c], [b, o.at, d], [a, o.at, d]] : X ? [[a, c, o.at], [b, c, o.at], [b, d, o.at], [a, d, o.at]] : [[o.at, c, a], [o.at, c, b], [o.at, d, b], [o.at, d, a]];
    const N = o.side === 't' ? [0, 1, 0] : o.side === 'n' ? [0, 0, -1] : o.side === 's' ? [0, 0, 1] : o.side === 'w' ? [-1, 0, 0] : [1, 0, 0], off = N[0] * C[0][0] + N[1] * C[0][1] + N[2] * C[0][2] - 0.05, L = [[...N, off]], far = off - (N[0] * E[0] + N[1] * E[1] + N[2] * E[2]); if (far < 0.35) return L;
    const m = [0, 1, 2].map((k) => (C[0][k] + C[2][k]) / 2 - E[k]);
    for (let i = 0; i < 4; i++) { const p = C[i].map((v, k) => v - E[k]), q = C[(i + 1) % 4].map((v, k) => v - E[k]); let n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map((v) => -v); L.push([...n, n[0] * E[0] + n[1] * E[1] + n[2] * E[2]]); }
    return L;
  };
  const api = {
    boxes: now, /** true: every opening of the space he stands in counts (to compare). */ wide: false,
    from(x, y, z) {
      E = [x, y, z]; let k = ''; for (const l of S.links) k += isOpen(l[0]) ? 1 : 0;
      if (k !== key) { key = k; up = S.up.slice(); S.links.forEach((l, i) => { if (k[i] === '1') up[root(l[1])] = root(l[2]); }); }
      for (const q of now) {
        const B = q.B, face = { n: z < B.z0, s: z > B.z1, w: x < B.x0, e: x > B.x1 }; q.through.length = 0; q.on = y < B.y1 && (face.n || face.s || face.w || face.e); q.inside = !q.on && y < B.y1 && y > B.y0;
        const list = B.open.filter((o) => !blind(o.f) && !(o.door >= 0 && !isOpen(o.door)));
        if (q.inside) { // the open spaces round where he stands
          let R = B.rooms[0]; for (const r of B.rooms) if (r.y < y) R = r; const mine = new Set(); for (const i of [-CELL, 0, CELL]) for (const j of [-CELL, 0, CELL]) { const c = R.at(x + i, z + j); if (c !== undefined) mine.add(root(c)); }
          q.sees = list.filter((o) => mine.has(root(o.c)) && (api.wide || reached(o))).map(cone); continue;
        }
        if (!q.on) continue;
        for (const a of list) if (face[a.side]) for (const b of list) { if (face[b.side] || root(a.c) !== root(b.c)) continue;
          // what of the far opening is seen through the near one, on the near wall
          const X = a.side === 'n' || a.side === 's'; let u0 = 1e9, u1 = -1e9, y0 = 1e9, y1 = -1e9; const bx = b.side === 'n' || b.side === 's';
          for (const u of [b.u0, b.u1]) for (const v of [b.y0, b.y1]) { const px = bx ? u : b.at, pz = bx ? b.at : u, d = X ? pz - z : px - x, t = (a.at - (X ? z : x)) / d, U = X ? x + (px - x) * t : z + (pz - z) * t, V = y + (v - y) * t; if (!(t > 0 && t < 40)) { u0 = -1e9; u1 = 1e9; y0 = -1e9; y1 = 1e9; break; } u0 = min(u0, U); u1 = max(u1, U); y0 = min(y0, V); y1 = max(y1, V); }
          u0 = max(u0, a.u0) - 0.12; u1 = min(u1, a.u1) + 0.12; y0 = max(y0, a.y0) - 0.12; y1 = min(y1, a.y1) + 0.12; if (u1 - u0 > 0.24 && y1 - y0 > 0.24) q.through.push({ X, at: a.at, u0, u1, y0, y1 }); }
      }
    },
    hides(P, n = P.length) {
      next: for (const q of now) {
        const B = q.B; if (q.inside) {
          for (let k = 0; k < 3; k++) { let a = 1e9, b = -1e9; for (let i = k; i < n; i += 3) { a = min(a, P[i]); b = max(b, P[i]); } if (a >= (k === 0 ? B.x1 : k === 1 ? B.y1 : B.z1) || b <= (k === 0 ? B.x0 : k === 1 ? B.y0 : B.z0)) { k = 9; } else if (k === 2) continue next; } // it reaches into the house
          for (const L of q.sees) { let out = false; for (const [a, b, c, d] of L) { out = true; for (let i = 0; i < n; i += 3) if (a * P[i] + b * P[i + 1] + c * P[i + 2] > d) { out = false; break; } if (out) break; } if (!out) continue next; }
          return true;
        }
        if (!q.on) continue;
        for (let i = 0; i < n; i += 3) { let t0 = 0, t1 = 1; for (let k = 0; k < 3; k++) { const o = E[k], v = P[i + k] - o, lo = k === 0 ? B.x0 : k === 1 ? B.y0 : B.z0, hi = k === 0 ? B.x1 : k === 1 ? B.y1 : B.z1; if (abs(v) < 1e-9) { if (o < lo || o > hi) continue next; continue; } const a = (lo - o) / v, b = (hi - o) / v; t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b)); if (t0 > t1) continue next; } if (t0 <= 0 || t1 >= 0.999) continue next; }
        for (const w of q.through) { let u0 = 1e9, u1 = -1e9, y0 = 1e9, y1 = -1e9; const e = w.X ? E[2] : E[0]; for (let i = 0; i < n; i += 3) { const t = (w.at - e) / ((w.X ? P[i + 2] : P[i]) - e), U = w.X ? E[0] + (P[i] - E[0]) * t : E[2] + (P[i + 2] - E[2]) * t, V = E[1] + (P[i + 1] - E[1]) * t; u0 = min(u0, U); u1 = max(u1, U); y0 = min(y0, V); y1 = max(y1, V); } if (u1 > w.u0 && u0 < w.u1 && y1 > w.y0 && y0 < w.y1) continue next; }
        return true;
      }
      return false;
    },
  };
  return api;
}
