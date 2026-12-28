// Rock that broke: blocks of sandstone cut by planes, as stone breaks, and put together in five ways. For the boulders a man takes
// cover behind (plants.js, `rock`), the fallen pieces at the foot of a wall and the ledges on it (cliffs.js).
// A block is a box chopped by planes; every face it has left gets a colour by the way it looks (the top bleached, the broken edge pale, the
// underside dark) and the bands of its bed run through it, tilted as the block is tilted.   Virgil, AD, 2026-12-28.
import { ink, blend, dim, unit, V, mix, clamp } from './leaf.js';
const { sin, cos, PI, max, min, abs, hypot } = Math, { sub, add, cross } = V, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The paints: the warm rock of the desert, and the cold one of the mountain. bed: the bands; top: bleached; edge: freshly broken; crack. */
export const STONE = {
  warm: { bed: ['#b0673d', '#935234', '#c07a47', '#805036', '#cc8d56'], top: '#d3a06a', edge: '#d99b62', crack: '#4a231a', foot: '#6d3a27', grass: ['#8a7a4c', '#dcc27c'] },
  cold: { bed: ['#6d6878', '#5c5868', '#7e7987', '#524d5e', '#8b8693'], top: '#a7a4b2', edge: '#aaa6b4', crack: '#2b2833', foot: '#47434f', grass: null },
  snow: { bed: ['#6d6878', '#5c5868', '#7e7987', '#524d5e', '#8b8693'], top: '#eef2f8', edge: '#c9cddb', crack: '#2b2833', foot: '#47434f', grass: null, cap: '#f3f6fb' },
};

// ---------------------------------------------------------------- a solid with flat faces: [{ p: the corners in turn, n: which way it looks, k: what it is }]
const box = (x0, y0, z0, x1, y1, z1) => { const v = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0], f = (n, ...c) => ({ n, k: n[1] > 0 ? 'top' : n[1] < 0 ? 'under' : 'side', p: c }); return [f([1, 0, 0], v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)), f([-1, 0, 0], v(0, 0, 1), v(0, 1, 1), v(0, 1, 0), v(0, 0, 0)), f([0, 1, 0], v(0, 1, 1), v(1, 1, 1), v(1, 1, 0), v(0, 1, 0)), f([0, -1, 0], v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)), f([0, 0, 1], v(1, 0, 1), v(1, 1, 1), v(0, 1, 1), v(0, 0, 1)), f([0, 0, -1], v(0, 0, 0), v(0, 1, 0), v(1, 1, 0), v(1, 0, 0))]; };
/** The part of a polygon behind the plane n·p = d. `on` collects the corners on the plane. */
const behind = (P, n, d, on = null) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = dot(n, a) - d, v = dot(n, b) - d; if (u <= 1e-6) out.push(a); if ((u < -1e-6 && v > 1e-6) || (u > 1e-6 && v < -1e-6)) { const q = add(a, sub(b, a), u / (u - v)); out.push(q); on?.push(q); } else if (abs(u) <= 1e-6) on?.push(a); } return out; };
/** The solid with all before the plane taken off; the new face is of kind k. */
export const chop = (S, n, d, k = 'edge') => {
  n = unit(n); const on = [], out = []; for (const f of S) { const p = behind(f.p, n, d, on); if (p.length > 2) out.push({ ...f, p }); } const seen = [], pts = on.filter((q) => !seen.some((o) => hypot(...sub(o, q)) < 1e-4) && seen.push(q)); if (pts.length < 3 || !S.some((f) => f.p.some((q) => dot(n, q) - d > 1e-6))) return S;
  const c = pts.reduce((s, q) => add(s, q, 1 / pts.length), [0, 0, 0]), u = unit(sub(pts[0], c)), v = cross(n, u); pts.sort((a, b) => Math.atan2(dot(sub(a, c), v), dot(sub(a, c), u)) - Math.atan2(dot(sub(b, c), v), dot(sub(b, c), u))); out.push({ n, p: pts, k }); return out;
};
const turned = (S, ry, rx, rz, at = [0, 0, 0], about = [0, 0, 0]) => { const [a, b, c, d, e, f] = [cos(ry), sin(ry), cos(rx), sin(rx), cos(rz), sin(rz)], R = ([x, y, z]) => { [x, y] = [x * e - y * f, x * f + y * e]; [y, z] = [y * c - z * d, y * d + z * c]; return [x * a + z * b, y, -x * b + z * a]; }; return S.map((q) => ({ ...q, n: R(q.n), p: q.p.map((p) => add(add(R(sub(p, about)), about), at)) })); };

/**
 * One block that fills w by h by d about (0, 0..h, 0), chopped: its four upright corners, some of its upper and lower edges, and its sides leant in.
 * rough: how much is chopped off, 0 to 1. flat: how much of the top is left level (a man stands there).
 */
export function block(w, h, d, r, { rough = 1, lean = 0.08, low = true, top = true } = {}) {
  let S = box(-w / 2, 0, -d / 2, w / 2, h, d / 2); const m = min(w, d), hx = w / 2, hz = d / 2;
  for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const l = lean * r.in(0.2, 1.7), t = r.in(-0.10, 0.10) * rough, n = unit([x + z * t, l, z + x * t]); S = chop(S, n, dot(n, [x * hx, h * r.in(0.05, 0.4), z * hz]), 'side'); }
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = r.in(0.55, 1.6), n = unit([x * a, r.in(-0.12, 0.30), z / a]), c = m * r.in(0.10, 0.27) * rough; S = chop(S, n, dot(n, [x * hx, h * 0.5, z * hz]) - c * 0.8, r() < 0.6 ? 'side' : 'edge'); }
  for (let i = 0; i < 3; i++) { const a = r() * 6.28, n = unit([cos(a), r.in(-0.25, 0.45), sin(a)]), e = 1 / max(abs(cos(a)) / hx, abs(sin(a)) / hz), y = h * r.in(0.25, 0.8); S = chop(S, n, dot(n, [cos(a) * e, y, sin(a) * e]) - m * r.in(0.03, 0.09) * rough, 'side'); } // a piece off a side, anywhere
  if (top) for (let i = 0, a0 = r() * 6.28; i < 5; i++) { const a = a0 + i * 1.257 + r.in(-0.3, 0.3), n = unit([cos(a), r.in(0.7, 1.7), sin(a)]), e = 1 / max(abs(cos(a)) / hx, abs(sin(a)) / hz), c = min(m, h * 1.4) * r.in(0.03, 0.115) * rough; S = chop(S, n, dot(n, [cos(a) * e, h, sin(a) * e]) - c, 'edge'); }
  if (low) for (let i = 0, a0 = r() * 6.28; i < 2; i++) { const a = a0 + i * 2.6, n = unit([cos(a), -r.in(0.5, 0.9), sin(a)]), e = 1 / max(abs(cos(a)) / hx, abs(sin(a)) / hz); S = chop(S, n, dot(n, [cos(a) * e, 0, sin(a) * e]) - m * r.in(0.04, 0.12) * rough, 'under'); }
  return S;
}

/**
 * Lays a solid's faces into a Plant. paint: one of STONE; bands: how many beds run through its height; tilt: how they lie ([x, z]); foot: the height under which it
 * goes dark, where it stands on the ground; cracks: how many run down its sides; marks: how many strokes of the brush lie along its beds (the wall's own strokes).
 */
export function lay(p, S, r, paint, { bands = 3, tilt = [0, 0], foot = 0.35, cracks = 0, marks = 0, core = true, tone = 1 } = {}) {
  const up = unit([tilt[0], 1, tilt[1]]), all = S.flatMap((f) => f.p.map((q) => dot(up, q))), y0 = min(...all), y1 = max(...all), cuts = [], first = Math.floor(r() * 5), low = min(...S.flatMap((f) => f.p.map((q) => q[1])));
  for (let i = 1; i < bands; i++) cuts.push(mix(y0, y1, (i + r.in(-0.34, 0.34)) / bands)); cuts.push(y1 + 1);
  const bed = paint.bed.map(ink), shade = (c, q, n) => dim(c, tone * (foot > 0 ? mix(0.72, 1, clamp((q[1] - low) / foot)) : 1) * (0.94 + 0.06 * n[1])), poly = (P, n, c) => { for (let i = 1; i < P.length - 1; i++) { const t = [P[0], P[i], P[i + 1]], ok = dot(cross(sub(t[1], t[0]), sub(t[2], t[0])), n) > 0, [a, b, e] = ok ? t : [t[0], t[2], t[1]]; p.tri(a, b, e, shade(c, a, n), shade(c, b, n), shade(c, e, n), n); } };
  for (const f of S) {
    if (f.n[1] < -0.8 && f.p.every((q) => q[1] < 0.03)) continue; // it lies on that
    const v = 0.93 + 0.14 * r(); let P = f.p;
    if (core) for (let i = 1; i < P.length - 1; i++) { const t = [P[0], P[i], P[i + 1]], ok = dot(cross(sub(t[1], t[0]), sub(t[2], t[0])), f.n) > 0; p.core.push(...t[0], ...(ok ? t[1] : t[2]), ...(ok ? t[2] : t[1])); }
    if (f.n[1] > 0.8) { poly(P, f.n, dim(ink(paint.top), v)); continue; }
    if (f.k === 'edge') { poly(P, f.n, dim(blend(ink(paint.edge), bed[first % 5], f.n[1] > 0.3 ? 0.12 : 0.45), v)); continue; }
    if (f.n[1] < -0.35) { poly(P, f.n, dim(ink(paint.foot), v)); continue; }
    cuts.forEach((c, i) => { const here = behind(P, up, c); if (here.length > 2) poly(here, f.n, dim(bed[(first + i * 2) % 5], v)); P = behind(P, up.map((q) => -q), -c); if (P.length < 3) P = []; });
  }
  // the cracks: a dark sliver from an upper edge down a side, bent once
  const sides = S.filter((f) => abs(f.n[1]) < 0.4 && f.k === 'side').sort((a, b) => wide(b) - wide(a)); for (let i = 0; i < cracks && sides.length; i++) {
    const f = sides[i % sides.length], along = unit(cross([0, 1, 0], f.n)), down = unit(cross(f.n, along)), u = f.p.map((q) => dot(q, along)), s = mix(min(...u), max(...u), r.in(0.25, 0.75)), d0 = dot(f.p[0], f.n), at = (a, y) => add(add(add([0, 0, 0], along, a), f.n, (d0 + 0.006 - f.n[1] * y) / (1 - f.n[1] ** 2 || 1) * 1), [0, 1, 0], 0).map((q, k) => (k === 1 ? y : q));
    const inside = (a) => { let lo = -1e9, hi = 1e9; const P = f.p; let ys = []; for (let j = 0; j < P.length; j++) { const A = P[j], B = P[(j + 1) % P.length], ua = dot(A, along), ub = dot(B, along); if ((ua - a) * (ub - a) < 0) ys.push(mix(A[1], B[1], (a - ua) / (ub - ua))); } ys.sort((x, y) => x - y); return ys.length > 1 ? [ys[0], ys[ys.length - 1]] : [lo, hi]; };
    const [a, b] = inside(s); if (b > 1e8 || b - a < 0.3) continue; const len = (b - a) * r.in(0.45, 0.85), k = r.in(-0.16, 0.16) * len, m = b - len * r.in(0.35, 0.6), e = b - len, w0 = 0.02 + 0.018 * len, q0 = at(s - w0, b), q1 = at(s + w0, b), m0 = at(s + k - w0 * 0.55, m), m1 = at(s + k + w0 * 0.55, m), t = at(s + k * 0.3, e), c = ink(paint.crack), put = (A, B, C) => { const ok = dot(cross(sub(B, A), sub(C, A)), f.n) > 0; if (ok) p.tri(A, B, C, c, c, c, f.n); else p.tri(A, C, B, c, c, c, f.n); };
    if (![q0, q1, m0, m1, t].every((q) => { const l = dot(q, along); const [y0, y1] = inside(l); return l > min(...u) && l < max(...u) && q[1] >= y0 - 0.01 && q[1] <= y1 + 0.02; })) continue; put(q0, q1, m1); put(q0, m1, m0); put(m0, m1, t);
  }
  // the strokes: thin lenses along the bed, darker or paler than what they lie on, each wholly inside its face
  for (let i = 0, n = 0; i < marks * 3 && n < marks && sides.length; i++) {
    const f = sides[Math.floor(r() ** 1.6 * sides.length)], a = f.p[0], q = f.p.reduce((s, v) => add(s, v, 1 / f.p.length), [0, 0, 0]), e = f.p[Math.floor(r() * f.p.length)], c = add(add(q, sub(e, q), r() * 0.75), f.n, 0.005), along = unit(cross(up, f.n)), over = unit(cross(f.n, along)), l = r.in(0.10, 0.42), k = r.in(0.012, 0.034), P = [add(c, along, -l), add(c, over, k), add(c, along, l), add(c, over, -k * 0.7)];
    if (!P.every((v) => f.p.every((A, j) => { const B = f.p[(j + 1) % f.p.length], m = cross(f.n, sub(B, A)), s = dot(m, sub(q, A)) > 0 ? 1 : -1; return s * dot(m, sub(v, A)) > 0.02 * hypot(...m); }))) continue;
    n++; const t = dim(ink(r() < 0.7 ? paint.bed[3] : paint.bed[4]), tone * r.in(0.82, 1.0)), put = (A, B, C) => (dot(cross(sub(B, A), sub(C, A)), f.n) > 0 ? p.tri(A, B, C, t, t, t, f.n) : p.tri(A, C, B, t, t, t, f.n)); put(P[0], P[1], P[2]); put(P[0], P[2], P[3]); }
  return p;
}
const wide = (f) => { let a = [0, 0, 0]; for (let i = 1; i < f.p.length - 1; i++) a = add(a, cross(sub(f.p[i], f.p[0]), sub(f.p[i + 1], f.p[0]))); return hypot(...a); };

/** A small broken piece at (x, z), s big, lying anyhow. */
export function chip(p, x, y, z, s, r, paint, o = {}) { const S = turned(block(s * r.in(0.9, 1.5), s * r.in(0.55, 0.95), s * r.in(0.8, 1.2), r, { rough: 1.5, lean: 0.2, low: false }), r() * 6.28, r.in(-0.35, 0.35), r.in(-0.35, 0.35), [x, y - s * 0.12, z]); return lay(p, S, r, paint, { bands: 1, foot: s * 0.5, core: s > 0.22, tone: r.in(0.86, 1.05), ...o }); }

// ---------------------------------------------------------------- the five ways they lie. All fill w by h by d; the top is level enough at h for a man to stand on
const FORMS = {
  /** One great block, cracked through; the lesser half has sunk a little and leans away. */
  split(p, w, h, d, r, paint, far) {
    const long = w >= d, W = long ? w : d, D = long ? d : w, at = W * r.in(-0.06, 0.16), n = unit([1, r.in(-0.16, 0.16), r.in(-0.35, 0.35)]), T = [r.in(-0.16, 0.16), r.in(-0.16, 0.16)], whole = block(W * 0.97, h, D * 0.97, r, { rough: 0.95 }), turn = (S) => (long ? S : turned(S, PI / 2, 0, 0)), c = dot(n, [at, h * 0.5, 0]);
    const A = chop(whole, n, c - 0.05, 'side'), B = turned(chop(whole, n.map((q) => -q), -c - 0.05, 'side'), r.in(-0.05, 0.05), r.in(-0.03, 0.03), -r.in(0.05, 0.10), [0.03 + W * 0.012, -h * 0.05, 0], [W / 2, 0, 0]);
    lay(p, turn(A), r, paint, { bands: far ? 2 : 4, tilt: T, cracks: far ? 0 : 1, marks: far ? 0 : 14 }); lay(p, turn(B), r, paint, { bands: far ? 2 : 3, tilt: [T[0] + 0.12, T[1]], cracks: far ? 0 : 1, marks: far ? 0 : 14 });
  },
  /** Slabs that lie on each other, each its own way round, the upper hanging over. */
  slabs(p, w, h, d, r, paint, far) {
    const n = h > 1.9 ? 3 : 2; let y = -0.02; for (let i = 0; i < n; i++) { const last = i === n - 1, t = last ? h - y : h * (n === 2 ? r.in(0.44, 0.56) : r.in(0.29, 0.37)), k = last ? r.in(0.90, 0.97) : i ? r.in(0.86, 0.93) : r.in(0.93, 0.99), a = last ? r.in(-0.10, 0.10) : r.in(-0.05, 0.05), room = 1 - min(0.12, abs(a) * 0.9), S = turned(block(w * k * room, t, d * k * room, r, { rough: last ? 0.95 : 0.7, lean: last ? -0.04 : 0.10 }), a, last ? r.in(-0.02, 0.02) : r.in(-0.03, 0.03), r.in(-0.025, 0.025), [w * r.in(-0.025, 0.025), y, d * r.in(-0.025, 0.025)]); lay(p, S, r, paint, { bands: far ? 1 : last ? 2 : 2, tilt: [r.in(-0.06, 0.06), r.in(-0.06, 0.06)], foot: i ? 0.22 : 0.35, cracks: !far && last ? 1 : 0, marks: far ? 0 : 9, tone: i % 2 ? 1.05 : 0.95 }); y += t - 0.05; }
  },
  /** A block that has tipped over: its beds stand aslant, a wedge has slid down before it. */
  tipped(p, w, h, d, r, paint, far) {
    const long = w >= d, W = long ? w : d, D = long ? d : w, s = r() < 0.5 ? -1 : 1, t = s * r.in(0.42, 0.7), turn = (S) => (long ? S : turned(S, PI / 2, 0, 0)), S = chop(block(W * 0.97, h * 1.03, D * 0.97, r, { rough: 1.05 }), [s * 0.36, 1, r.in(-0.1, 0.1)], h * 0.985 + 0.36 * W * 0.13, 'edge');
    lay(p, turn(S), r, paint, { bands: far ? 3 : 6, tilt: [t, r.in(-0.2, 0.2)], cracks: far ? 0 : 1, marks: far ? 0 : 14 }); if (far) return; const b = turned(block(W * 0.26, h * 0.46, D * 0.5, r, { rough: 1.3 }), r.in(-0.3, 0.3), 0, s * 0.3, [s * W * 0.44, -0.08, D * r.in(-0.18, 0.18)]); lay(p, turn(b), r, paint, { bands: 2, tilt: [t, 0] });
  },
  /** Three that rolled together, one of them the tallest. */
  heap(p, w, h, d, r, paint, far) {
    const long = w >= d, W = long ? w : d, D = long ? d : w, s = r() < 0.5 ? -1 : 1, turn = (S) => (long ? S : turned(S, PI / 2, 0, 0)), T = [r.in(-0.3, 0.3), r.in(-0.2, 0.2)];
    for (const [cx, cz, a, b, c, ry, rz] of [[-0.16, 0, 0.66, 1, 0.97, 0.05, 0.02], [0.33, -0.16, 0.36, 0.93, 0.66, -0.12, -0.06], [0.30, 0.24, 0.40, 0.84, 0.50, 0.22, -0.09]]) { const S = turned(block(W * a, h * b, D * c, r, { rough: 1.15 }), ry * r.in(0.5, 1.5), 0, s * rz, [s * cx * W, -0.03, cz * D]); lay(p, turn(S), r, paint, { bands: far ? 2 : 3, tilt: [T[0] + r.in(-0.2, 0.2), T[1]], tone: r.in(0.93, 1.06), cracks: !far && a > 0.5 ? 1 : 0, marks: far ? 0 : 9 }); }
  },
  /** A block the wind has eaten: narrow in its waist, a hat of harder stone. */
  hat(p, w, h, d, r, paint, far) {
    const y = h * r.in(0.60, 0.70), T = [r.in(-0.08, 0.08), r.in(-0.08, 0.08)]; lay(p, block(w * 0.96, h * 0.34, d * 0.96, r, { rough: 0.9, lean: 0.55 }), r, paint, { bands: 1 }); lay(p, turned(block(w * 0.86, y - h * 0.2, d * 0.86, r, { rough: 1.1, lean: 0.12, top: false }), r.in(-0.06, 0.06), 0, 0, [0, h * 0.22, 0]), r, paint, { bands: far ? 2 : 4, tilt: T, foot: 0.2, marks: far ? 0 : 14, tone: 0.93 }); lay(p, turned(block(w * 0.99, h - y, d * 0.99, r, { rough: 1.0, lean: -0.10 }), r.in(-0.05, 0.05), 0, r.in(-0.02, 0.02), [0, y, 0]), r, paint, { bands: 1, foot: 0.16, cracks: far ? 0 : 2, marks: far ? 0 : 6, tone: 1.05 });
  },
};
/** Which form suits a box: a flat one is slabs, a tall one is tipped, split or eaten by the wind, a great one is never a single block. */
const suits = (w, h, d) => { const m = min(w, d); return h / m > 0.72 ? ['tipped', 'hat', 'split'] : h / m < 0.56 ? ['slabs', 'split', 'heap'] : ['split', 'heap', 'tipped', 'slabs']; };

/** The boulder a man takes cover behind: fills a box of w by h by d. n: which form of those that suit it. cold: the mountain's stone. */
export function boulder(p, [w, h, d], r, { far = false, n = 0, cold = false, snow = false } = {}) {
  const paint = STONE[snow ? 'snow' : cold ? 'cold' : 'warm'], list = suits(w, h, d); p.w = 0; FORMS[list[n % list.length]](p, w, h, d, r, paint, far); if (paint.cap) lay(p, block(w * 0.93, 0.16, d * 0.93, r, { rough: 1.6, lean: 0.9 }).map((f) => ({ ...f, k: 'edge', p: f.p.map((q) => [q[0], q[1] + h - 0.05, q[2]]) })), r, { ...paint, edge: paint.cap, bed: [paint.cap, paint.cap, paint.cap, paint.cap, paint.cap], top: paint.cap }, { bands: 1, foot: 0, core: false }); if (far) return p;
  const k = Math.round(5 + (w + d) * 0.6); for (let i = 0; i < k; i++) { const a = i * 2.4 + r(), c = cos(a), s = sin(a), q = 1 / ((abs(c) ** 4 + abs(s) ** 4) ** 0.25), e = r.in(1.02, 1.16), z = r.in(0.08, 0.30) ** 1.15; chip(p, c * q * w / 2 * e, 0, s * q * d / 2 * e, z * 1.3, r, paint, { core: false }); }
  // pieces that lie on it, by its edge, and dry grass at its foot and in its lee
  for (let i = 0, n = 2 + r.in(0, 3) | 0, a0 = r() * 6.28; i < n; i++) { const a = a0 + r.in(-0.5, 0.5), e = r.in(0.55, 0.78) / max(abs(cos(a)) / (w / 2), abs(sin(a)) / (d / 2)); chip(p, cos(a) * e, h * 0.985, sin(a) * e, min(w, d) * r.in(0.07, 0.17), r, paint, { core: false }); }
  if (paint.grass) { p.w = 1; for (let i = 0; i < 4; i++) { const a = r() * 6.28, e = r.in(1.0, 1.08) / max(abs(cos(a)) / (w / 2), abs(sin(a)) / (d / 2)), g = r.in(0.75, 1.25); for (let j = 0; j < 6; j++) { const b = j * 2.4; p.blade([cos(a) * e + cos(b) * 0.05, 0, sin(a) * e + sin(b) * 0.05], unit([cos(b) * 0.5 + cos(a) * 0.3, 1.1, sin(b) * 0.5 + sin(a) * 0.3]), g * r.in(0.26, 0.5), 0.02, ink(paint.grass[0]), ink(paint.grass[1]), r.in(0.2, 0.5)); } } }
  return p;
}
