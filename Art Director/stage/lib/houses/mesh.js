// Gathers flat faces into plain arrays: places, the way they look, which painted surface (layer) they wear and where in it,
// a tint, and how far each corner is from the face's own edges (the material draws a firm line there). No three.js in here,
// so the light can be worked out from the command line too. Metres, y up.   Virgil, AD, 2026-12-24.
import { LAYER } from './layers.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(a[0], a[1], a[2]);
const lerp = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** '#rrggbb' as three numbers 0 to 255. */
export const hex = (h) => (Array.isArray(h) ? h : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
export const dim = (h, k) => hex(h).map((v) => Math.max(0, Math.min(255, v * k)));
const FAR = 15;

export class Mesh {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.tint = []; this.layer = []; this.edge = []; this.own = []; this.shine = 0; this.idx = []; this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.stack = []; this.k = 0; this.marks = []; }
  get verts() { return this.pos.length / 3; }
  // ---- where things are put: the 3 x 3 and the place
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    this.stack.push(this.m); const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    // Ry * Rx * Rz, by rows
    const a = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx].map((v) => v * s), m = this.m, r = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(m[i * 3] * a[j] + m[i * 3 + 1] * a[j + 3] + m[i * 3 + 2] * a[j + 6]);
    for (let i = 0; i < 3; i++) r.push(m[i * 3] * x + m[i * 3 + 1] * y + m[i * 3 + 2] * z + m[9 + i]);
    this.m = r; return this;
  }
  pop() { this.m = this.stack.pop(); return this; }
  at(p) { const m = this.m; return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[9], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + m[10], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + m[11]]; }
  dir(n) { const m = this.m, v = [m[0] * n[0] + m[1] * n[1] + m[2] * n[2], m[3] * n[0] + m[4] * n[1] + m[5] * n[2], m[6] * n[0] + m[7] * n[1] + m[8] * n[2]], l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  vert(p, n, u, v, L, t, e) { this.pos.push(...this.at(p)); this.nor.push(...this.dir(n)); this.uv.push(u, v); this.tint.push(...t); this.layer.push(L); this.edge.push(...e); this.own.push(this.shine); return this.verts - 1; }
  /** What `draw` adds is one thing that a ball can break (houses.js takes it out of the picture again). kind: a row of BITS or of BREAKS (furniture.js); o.no: its number among the plan's things, when the game's rules know it. */
  mark(kind, draw, o = {}) { const i0 = this.idx.length, v0 = this.verts; draw(this); if (this.verts > v0) { const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = v0 * 3; i < this.pos.length; i++) { const k = i % 3; box[k] = Math.min(box[k], this.pos[i]); box[k + 3] = Math.max(box[k + 3], this.pos[i]); } this.marks.push({ kind, i0, i1: this.idx.length, box, ...o }); } return this; }
  /** A number that is never the same twice running, so no two boards wear the same stretch of the surface. */
  any(n = 1) { this.k += 1; const s = Math.sin(this.k * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * n; }

  /**
   * One face: a, b, c, d against the clock seen from outside, a to b its foot, a to d its height.
   * L: the surface's name. o: tint (or `tints`, one for each corner), uv [u, v] in metres at a (else somewhere on the surface), turn: the
   * grain runs up instead of along, sub [u0, v0, u1, v1]: a piece of a picture, edge: which sides carry a line ('lrbt', true for all),
   * split: no cell bigger than this (metres), so the light can change across it, normals: one for each corner.
   */
  quad(a, b, c, d, L, o = {}) {
    const n = o.normal ?? (() => { const q = cross(sub(c, a), sub(d, b)), l = len(q); return l < 1e-9 ? null : [q[0] / l, q[1] / l, q[2] / l]; })(); if (!n) return this;
    const S = LAYER[L]; if (!S) throw new Error(`no surface "${L}"`);
    const W = (len(sub(b, a)) + len(sub(c, d))) / 2, H = (len(sub(d, a)) + len(sub(c, b))) / 2, t = o.tints ? o.tints.map(hex) : [hex(o.tint ?? '#ffffff')], M = S.metres;
    const uv = o.sub ? [[o.sub[0], o.sub[1]], [o.sub[2], o.sub[1]], [o.sub[2], o.sub[3]], [o.sub[0], o.sub[3]]]
      : (() => { const [u0, v0] = o.uv ?? [this.any(M), this.any(M)]; const P = o.turn ? [[v0, u0], [v0, u0 + W], [v0 + H, u0 + W], [v0 + H, u0]] : [[u0, v0], [u0 + W, v0], [u0 + W, v0 + H], [u0, v0 + H]]; return P.map(([u, v]) => [u / M, v / (S.high ?? M)]); })();
    const E = o.edge === true ? 'lrbt' : o.edge || '', e = [[E.includes('l') ? 0 : FAR, E.includes('r') ? W : FAR, E.includes('b') ? 0 : FAR, E.includes('t') ? H : FAR], [E.includes('l') ? W : FAR, E.includes('r') ? 0 : FAR, E.includes('b') ? 0 : FAR, E.includes('t') ? H : FAR], [E.includes('l') ? W : FAR, E.includes('r') ? 0 : FAR, E.includes('b') ? H : FAR, E.includes('t') ? 0 : FAR], [E.includes('l') ? 0 : FAR, E.includes('r') ? W : FAR, E.includes('b') ? H : FAR, E.includes('t') ? 0 : FAR]];
    const nu = o.split ? Math.max(1, Math.ceil(W / o.split - 0.2)) : 1, nv = o.split ? Math.max(1, Math.ceil(H / o.split - 0.2)) : 1, at = (list, s, r) => list[0].map((_, i) => lerp(lerp(list[0][i], list[1][i], s), lerp(list[3][i], list[2][i], s), r));
    const base = this.verts, P = [a, b, c, d];
    if (nu === 1 && nv === 1) { const k = (i) => (o.normals ? o.normals[i] : n), c1 = (i) => t[t.length === 1 ? 0 : i]; for (const i of [0, 1, 3, 2]) this.vert(P[i], k(i), uv[i][0], uv[i][1], S.i, c1(i), e[i]); this.idx.push(base, base + 1, base + 3, base, base + 3, base + 2); return this; } // most faces: nothing to work out between the corners
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const s = i / nu, r = j / nv, q = at(uv, s, r); this.vert(at(P, s, r), o.normals ? at(o.normals, s, r) : n, q[0], q[1], S.i, t.length === 1 ? t[0] : at(t, s, r), at(e, s, r)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = base + j * (nu + 1) + i, q = p + nu + 1; this.idx.push(p, p + 1, q + 1, p, q + 1, q); }
    return this;
  }
  tri(a, b, c, L, o = {}) {
    const q = cross(sub(b, a), sub(c, a)), l = len(q); if (l < 1e-10) return this;
    const S = LAYER[L], n = [q[0] / l, q[1] / l, q[2] / l], t = hex(o.tint ?? '#ffffff'), M = S.metres, uv = o.uvs ?? (() => { const x = sub(b, a), w = len(x), ux = x.map((v) => v / w), y = sub(c, a), px = y[0] * ux[0] + y[1] * ux[1] + y[2] * ux[2], u0 = o.uv?.[0] ?? this.any(M), v0 = o.uv?.[1] ?? this.any(M); return [[u0, v0], [u0 + w, v0], [u0 + px, v0 + l / w]].map(([u, v]) => [u / M, v / (S.high ?? M)]); })();
    const k = [a, b, c].map((p, i) => this.vert(p, o.normals ? o.normals[i] : n, uv[i][0], uv[i][1], S.i, t, [FAR, FAR, FAR, FAR])); this.idx.push(...k); return this;
  }
  /**
   * A box. o: tint, edge (default all lines), grain 'x', 'y' or 'z' (default its longest side), faces: which to draw ('nsewud'), top / side: another tint for it,
   * split, world: the surface keeps its place in the world (walls), so it runs on from box to box.
   */
  box(x0, y0, z0, x1, y1, z1, L = 'wood', o = {}) {
    if (x1 < x0) [x0, x1] = [x1, x0]; if (y1 < y0) [y0, y1] = [y1, y0]; if (z1 < z0) [z0, z1] = [z1, z0];
    const s = [x1 - x0, y1 - y0, z1 - z0], g = o.grain ?? 'xyz'[s.indexOf(Math.max(...s))], F = o.faces ?? 'nsewud', edge = o.edge ?? true, q = { tint: o.tint, edge, split: o.split }, u = this.any(4), v = this.any(4);
    const f = (k, a, b, c, d, along, up, uv) => { if (F.includes(k)) this.quad(a, b, c, d, L, { ...q, tint: (k === 'u' ? o.top : k === 'd' ? o.under : k === 's' ? o.front : undefined) ?? o.tint, turn: g === up || (g !== along && s['xyz'.indexOf(up)] > s['xyz'.indexOf(along)]), uv: o.world ? uv : [u + 0.13 * 'nsewud'.indexOf(k), v + 0.37 * 'nsewud'.indexOf(k)] }); };
    f('s', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 'x', 'y', [x0, y0]); f('n', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 'x', 'y', [-x1, y0]);
    f('e', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 'z', 'y', [-z1, y0]); f('w', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 'z', 'y', [z0, y0]);
    f('u', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 'x', 'z', [x0, -z1]); f('d', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 'x', 'z', [x0, z0]);
    return this;
  }
  /** A soft box: the edges of its top (and, with o.all, of its foot) are cut off slantwise by r. */
  cushion(x0, y0, z0, x1, y1, z1, r = 0.05, L = 'cloth', o = {}) {
    const q = { tint: o.tint, split: o.split, uv: o.uv }, yb = o.all ? y0 + r : y0, y = y1 - r, X0 = x0 + r, X1 = x1 - r, Z0 = z0 + r, Z1 = z1 - r, U = (k) => ({ ...q, uv: undefined, ...k });
    const ring = (ya, ea, yb2, eb) => { const A = (e, h) => [[x0 + (e ? r : 0), h, z1 - (e ? r : 0)], [x1 - (e ? r : 0), h, z1 - (e ? r : 0)], [x1 - (e ? r : 0), h, z0 + (e ? r : 0)], [x0 + (e ? r : 0), h, z0 + (e ? r : 0)]], P = A(ea, ya), Q = A(eb, yb2); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(P[i], P[j], Q[j], Q[i], L, U({ tint: i === 0 ? o.front ?? o.tint : o.tint })); } };
    if (o.all) ring(y0, true, yb, false); ring(yb, false, y, false); ring(y, false, y1, true);
    this.quad([X0, y1, Z1], [X1, y1, Z1], [X1, y1, Z0], [X0, y1, Z0], L, { ...q, tint: o.top ?? o.tint, sub: o.sub }); if (o.all) this.quad([X0, y0, Z0], [X1, y0, Z0], [X1, y0, Z1], [X0, y0, Z1], L, q);
    return this;
  }
  /** Something turned on a lathe about an upright line: prof is a list of [r, y] from the foot up; round in the light with o.smooth (default). */
  lathe(x, y, z, prof, n = 8, L = 'wood', o = {}) {
    const smooth = o.smooth ?? true, a0 = o.a0 ?? Math.PI / n, C = Array.from({ length: n + 1 }, (_, i) => [Math.cos(a0 + (i / n) * 2 * Math.PI), Math.sin(a0 + (i / n) * 2 * Math.PI)]), S = LAYER[L], u0 = this.any(4), v0 = this.any(4); let run = 0;
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, h0] = prof[k], [r1, h1] = prof[k + 1], sl = Math.hypot(r1 - r0, h1 - h0); if (sl < 1e-6) continue; const ny = (r0 - r1) / sl, nr = (h1 - h0) / sl, tint = o.tints?.[k] ?? o.tint;
      for (let i = 0; i < n; i++) { const [c0, s0] = C[i], [c1, s1] = C[i + 1], P = (c, s, r, h) => [x + c * r, y + h, z - s * r], w = ((r0 + r1) / 2) * ((2 * Math.PI) / n), N = smooth ? [[c0 * nr, ny, -s0 * nr], [c1 * nr, ny, -s1 * nr], [c1 * nr, ny, -s1 * nr], [c0 * nr, ny, -s0 * nr]] : undefined;
        if (r0 < 1e-5) this.tri(P(c0, s0, 0, h0), P(c1, s1, r1, h1), P(c0, s0, r1, h1), L, { tint, normals: smooth ? [N[0], N[1], N[0]] : undefined });
        else if (r1 < 1e-5) this.tri(P(c0, s0, r0, h0), P(c1, s1, r0, h0), P(c0, s0, 0, h1), L, { tint, normals: smooth ? [N[0], N[1], N[0]] : undefined });
        else this.quad(P(c0, s0, r0, h0), P(c1, s1, r0, h0), P(c1, s1, r1, h1), P(c0, s0, r1, h1), L, { tint, normals: N, turn: o.turn ?? true, uv: o.turn === false ? [u0 + i * w, v0 + run] : [u0 + run, v0 + i * w], ...(o.sub ? { sub: o.sub(i, k, n) } : {}) }); }
      run += sl;
    }
    if (o.cap) { const [r, h] = prof[prof.length - 1]; if (r > 1e-5) this.disc(x, y + h, z, r, n, L, { tint: o.capTint ?? o.tint, a0 }); } if (o.foot) { const [r, h] = prof[0]; if (r > 1e-5) this.disc(x, y + h, z, r, n, L, { tint: o.tint, a0, down: true }); }
    return this;
  }
  disc(x, y, z, r, n, L, o = {}) { const S = LAYER[L], a0 = o.a0 ?? 0, u0 = o.sub ? 0 : this.any(4), c = [x, y, z]; for (let i = 0; i < n; i++) { const P = (j) => { const a = a0 + (j / n) * 2 * Math.PI; return [x + Math.cos(a) * r, y, z - Math.sin(a) * r]; }, T = (p) => (o.sub ? [lerp(o.sub[0], o.sub[2], 0.5 + (p[0] - x) / r / 2), lerp(o.sub[1], o.sub[3], 0.5 - (p[2] - z) / r / 2)] : [(u0 + p[0] - x) / S.metres, (u0 - p[2] + z) / S.metres]), [p, q] = o.down ? [P(i + 1), P(i)] : [P(i), P(i + 1)]; this.tri(c, p, q, L, { tint: o.tint, uvs: [T(c), T(p), T(q)] }); } return this; }
  /** A rod from p to q, r0 thick there and r1 here. */
  rod(p, q, r0, r1 = r0, n = 6, L = 'wood', o = {}) {
    const d = sub(q, p), l = len(d); if (l < 1e-6) return this; const w = d.map((v) => v / l), up = Math.abs(w[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], u0 = cross(up, w), ul = len(u0), u = u0.map((v) => v / ul), v = cross(w, u), S = [this.any(4), this.any(4)];
    const R = (c, r, i) => { const a = ((i + 0.5) / n) * 2 * Math.PI, k = [u[0] * Math.cos(a) + v[0] * Math.sin(a), u[1] * Math.cos(a) + v[1] * Math.sin(a), u[2] * Math.cos(a) + v[2] * Math.sin(a)]; return [[c[0] + k[0] * r, c[1] + k[1] * r, c[2] + k[2] * r], k]; };
    for (let i = 0; i < n; i++) { const [a, na] = R(p, r0, i), [b, nb] = R(p, r0, i + 1), [c] = R(q, r1, i + 1), [e] = R(q, r1, i); this.quad(a, b, c, e, L, { tint: o.tint, turn: true, normals: [na, nb, nb, na], uv: [S[0], S[1] + i * 0.05] }); }
    if (o.caps) { for (let i = 1; i < n - 1; i++) { this.tri(R(q, r1, 0)[0], R(q, r1, i)[0], R(q, r1, i + 1)[0], L, { tint: o.capTint ?? o.tint }); this.tri(R(p, r0, 0)[0], R(p, r0, i + 1)[0], R(p, r0, i)[0], L, { tint: o.capTint ?? o.tint }); } }
    return this;
  }
  /** A picture flat against something: (x, y, z) its middle, facing +z before it is turned. */
  card(x, y, z, w, h, L, uv, o = {}) { return this.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], L, { sub: uv, tint: o.tint, edge: o.edge }); }
  /** Seen from both sides. */
  sheet(a, b, c, d, L, o = {}) { const u = o.uv ?? [this.any(2), this.any(2)]; this.quad(a, b, c, d, L, { ...o, uv: u }); return this.quad(b, a, d, c, L, { ...o, uv: u }); }

  /** The finished arrays, small: what the material reads. light: 3 bytes a corner (sky, lamp, shade in corners) or nothing yet; the fourth is the corner's own light (`shine`: a lamp's glass, a flame). */
  pack(light = null) {
    const n = this.verts, position = new Float32Array(this.pos), normal = new Int8Array(n * 4), uv = new Float32Array(this.uv), paint = new Uint8Array(n * 4), edge = new Uint16Array(n * 4), lit = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { normal[i * 4 + k] = Math.round(this.nor[i * 3 + k] * 127); paint[i * 4 + k] = Math.round(this.tint[i * 3 + k]); } paint[i * 4 + 3] = this.layer[i]; for (let k = 0; k < 4; k++) edge[i * 4 + k] = Math.min(65535, Math.round(this.edge[i * 4 + k] * 4096)); if (light) for (let k = 0; k < 3; k++) lit[i * 4 + k] = light[i * 3 + k]; else { lit[i * 4] = 255; lit[i * 4 + 2] = 255; } lit[i * 4 + 3] = this.own[i]; }
    return { position, normal, uv, paint, edge, light: lit, index: n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), triangles: this.idx.length / 3 };
  }
}
