// His ranch, out of doors: the job board with my six engraved men, the gate with its name. Drawn where Wade, GD's stand-ins stood (the props `jobboard` and
// `gate` of src\data\ranch.js); nothing here stops a man or a ball, his boxes do.                                   Virgil, AD, 2026-12-27.
//   const ranch = makeRanch({ skyLit, paint: houses.own });                       once
//   round = ranch.build(level); scene.add(round.group);                           each time the ranch is built (leave the props of `ranch.mine` out of your drawing)
//   round.show(men)      men: [{ name, worth, place, picture, paid, tall }] in the order of the levels, up to eight; again when one is paid
//   round.arm(list)      what hangs on the wall in his house: [{ id, name, have, belt, where }]; again when his belt changes
//   round.update(eye, here, t);  round.dispose();
import * as T from 'three';
import { Mesh, dim, glow, shapeOf, log, stone, lantern, line, coil, skull, tuft, wheel, some, lerp, sin, cos, PI, abs, min, max, IRON, OLD, DARK, PALE } from './bits.js';
import { makeBills, cellOf, GATE, HEAD, MOST } from './bills.js';
import { makeRack } from './rack.js';
import file from './ranch.json';
export const WORDS = { gate: 'LONG GONE', board: 'PAYING WORK' }; // mine, until Robin has judged them

/** Where the bills hang for so many men: [x, y (their middle), turn], and how big they are. */
export function places(n) { const col = n > 8 ? 5 : n > 6 ? 4 : 3, w = [0.54, 0.46, 0.378][col - 3], h = w * (512 / 384), step = [0.655, 0.505, 0.394][col - 3], out = []; for (let i = 0; i < n; i++) { const c = i % col, r = Math.floor(i / col), k = Math.min(col, n - r * col); out.push([(c - (k - 1) / 2) * step + (col === 5 ? 0.016 : 0.03) * (some(i, 3) - 0.5), [1.855, 1.86, 1.93][col - 3] - r * (h + (col === 5 ? 0.06 : 0.015)) + 0.035 * (some(i, 5) - 0.5), (some(i, 7) - 0.5) * 0.13]); } return { at: out, w, h }; }

function board(m, lamps) {
  const W = 1.08; for (const s of [-1, 1]) { m.box(s * W - 0.085, -0.5, -0.085, s * W + 0.085, 2.62, 0.085, 'wood', { tint: OLD, grain: 'y' }); m.rod([s * (W + 0.02), 0.1, -0.75], [s * W, 1.75, -0.06], 0.055, 0.045, 6, 'wood', { tint: DARK, caps: true }); stone(m, s * (W + 0.1), 0, 0.12, 0.16, 3 + s); stone(m, s * (W - 0.14), 0, 0.1, 0.12, 8 + s); stone(m, s * W, 0, -0.18, 0.15, 14 + s); }
  // seven boards of their own widths, one mended, one with its end broken off
  const H = [0.2, 0.24, 0.19, 0.23, 0.21, 0.24, 0.2, 0.18], T1 = ['#a08a72', '#a68f77', '#b19a7c', '#93816d', '#a8917a', '#b5a081', '#998570', '#ab9577']; let y = 0.62; H.forEach((h, i) => { const a = -W - 0.1 - 0.07 * some(i, 2), b = W + 0.1 + 0.07 * some(i, 4) - (i === 2 ? 0.3 : 0); m.push(0, 0, 0, 0, 0, (some(i, 9) - 0.5) * 0.008); m.box(a, y, -0.025, b, y + h - 0.012, 0.03 + 0.008 * (i % 2), 'wood', { tint: T1[i], grain: 'x', split: 0.7 }); for (const s of [-1, 1]) for (const q of [0.3, 0.7]) m.box(s * W - 0.012, y + h * q - 0.012, 0.03, s * W + 0.012, y + h * q + 0.012, 0.046, 'metal', { tint: '#3b3638', faces: 'sewud', edge: false }); m.pop(); y += h; });
  m.push(-0.55, 0.86, 0.045, 0, 0, 0.05); m.box(-0.4, -0.07, 0, 0.4, 0.07, 0.022, 'wood', { tint: PALE, grain: 'x' }); m.pop();
  // the name on its own dark board, over the paper
  m.box(-W - 0.02, 2.24, 0.0, W + 0.02, 2.47, 0.07, 'wood', { tint: '#4c5b56', grain: 'x' }); m.box(-W - 0.04, 2.47, -0.02, W + 0.04, 2.5, 0.1, 'wood', { tint: PALE, grain: 'x' });
  // a little roof of shingles on its brackets; it hangs over farther in front, where he stands
  const R = 1.42, top = 2.98, slope = (z0, y0, z1, y1, s) => { const n = 5; for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1.35) / n, L = (t) => [lerp(z0, z1, t), lerp(y0, y1, t)], [za, ya] = L(1 - a), [zb, yb] = L(max(0, 1 - b)); let x = -R; const r = []; while (x < R - 0.02) { const w = 0.14 + 0.13 * some(x * 3.3 + j, s); r.push([x, Math.min(R, x + w)]); x += w; } r.forEach(([p, q], i) => { const lift = 0.018 + 0.012 * some(i, j + s * 7), t = ['#8d8290', '#a3937f', '#7b7684', '#97877a', '#6f6a76'][Math.floor(some(i + j * 9, s + 2) * 5)], k = 0.02 * some(i + 4, j); const A = [p + 0.004, ya + lift - 0.0, za + s * k], B = [q - 0.004, ya + lift, za + s * k], C = [q - 0.004, yb + 0.004, zb], D = [p + 0.004, yb + 0.004, zb], u = (v) => [v[0], v[1] - 0.022, v[2]]; const Q = (a1, b1, c1, d1, o) => (s > 0 ? m.quad(a1, b1, c1, d1, 'wood', { tint: t, turn: true, ...o }) : m.quad(b1, a1, d1, c1, 'wood', { tint: t, turn: true, ...o })); Q(A, B, C, D, { edge: 'lrb' }); Q(u(A), u(B), B, A, { tint: dim(t, 0.75) }); if (!j) Q(u(D), u(C), u(B), u(A), { tint: dim(t, 0.6) }); }); } };
  slope(0, top, 0.62, 2.62, 1); slope(0, top, -0.42, 2.7, -1); m.quad([R, 2.6, 0.6], [-R, 2.6, 0.6], [-R, top - 0.03, 0], [R, top - 0.03, 0], 'plank', { tint: '#8d7a66' }); m.quad([-R, 2.68, -0.4], [R, 2.68, -0.4], [R, top - 0.03, 0], [-R, top - 0.03, 0], 'plank', { tint: '#8d7a66' });
  m.rod([-R - 0.05, top + 0.015, 0], [R + 0.05, top + 0.015, 0], 0.045, 0.045, 6, 'wood', { tint: OLD, caps: true }); for (const s of [-1, 1]) { m.rod([s * W, 2.3, 0.05], [s * W, 2.66, 0.5], 0.035, 0.035, 5, 'wood', { tint: OLD, caps: true }); m.box(s * W - 0.05, 2.58, -0.4, s * W + 0.05, 2.66, 0.56, 'wood', { tint: OLD, grain: 'z' }); m.box(s * W - 0.04, 2.6, -0.04, s * W + 0.04, top, 0.04, 'wood', { tint: OLD, grain: 'y' }); }
  m.box(-R, 2.55, 0.575, R, 2.632, 0.6, 'wood', { tint: OLD, grain: 'x' }); m.box(-R, 2.62, -0.405, R, 2.7, -0.38, 'wood', { tint: OLD, grain: 'x' });
  for (const s of [-1, 1]) for (const [z1, y1] of [[0.66, 2.6], [-0.46, 2.68]]) { const q = Math.sign(z1), fall = top - y1, l = Math.hypot(z1, fall); m.push(s * (R + 0.014), top + 0.02, 0, 0, q * Math.atan2(fall, abs(z1))); m.box(-0.017, -0.07, min(0, q * l), 0.017, 0.035, max(0, q * l), 'wood', { tint: OLD, grain: 'z' }); m.pop(); }
  // the lantern he reads by, at his left, and what is left of older paper
  m.rod([-0.96, 2.63, 0.44], [-0.96, 2.5, 0.44], 0.008, 0.008, 4, 'metal', { tint: IRON }); lantern(m, -0.96, 2.18, 0.44, 1.05, { power: 165 }); { const p = m.at([-0.7, 2.2, 0.62]); lamps.push([...p, 1.7, 2.6]); }
  for (const [x, yy, w, h, r] of [[0.94, 0.80, 0.15, 0.12, 0.2], [-0.97, 1.44, 0.11, 0.08, -0.3], [0.35, 0.72, 0.13, 0.07, 0.1], [0.99, 1.62, 0.10, 0.13, 0.35]]) { m.push(x, yy, 0.05, 0, 0, r); m.tri([-w / 2, -h / 2, 0], [w / 2, -h * 0.2, 0.012], [-w * 0.3, h / 2, 0], 'news', { tint: '#e2d3ac' }); m.tri([w / 2, -h * 0.2, 0.012], [w * 0.4, h / 2, 0], [-w * 0.3, h / 2, 0], 'news', { tint: '#d8c79c' }); m.pop(); }
  // at its foot: a coil on a peg, a crate to stand on, grass
  m.rod([1.17, 1.72, 0], [1.29, 1.76, 0], 0.014, 0.012, 5, 'wood', { tint: DARK, caps: true }); m.push(1.18, 1.76, 0, PI / 2); coil(m, 0, 0, 0.02, 0.19); m.pop();
  tuft(m, 1.3, 0, 0.3, 1.1, 1); tuft(m, -1.34, 0, 0.1, 1.3, 2); tuft(m, -0.4, 0, -0.2, 1.2, 3); tuft(m, 0.5, 0, -0.15, 0.9, 4);
}

/** The gate: two trunks, a beam, a steer's skull; what hangs from it is `sign`. */
function gate(m, lamps) {
  const X = 2.55, wood = '#8a7058';
  for (const s of [-1, 1]) {
    log(m, [s * X, -0.5, 0], [s * X, 4.62, 0], 0.2, 0.145, wood, { parts: 5, off: 0.025, n: 10, seed: s + 4 }); for (const y of [3.62, 3.7, 3.78, 4.0, 4.08]) m.lathe(s * X, y, 0, [[0.172, 0], [0.18, 0.03], [0.172, 0.06]], 10, 'cloth', { tint: '#b99a68' }); // the beam is lashed on
    log(m, [s * X, 2.75, 0], [s * (X - 0.98), 3.82, 0], 0.075, 0.065, dim(wood, 0.85), { parts: 2, off: 0.012 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU2 + s, r = 0.36 + 0.09 * some(i, s + 3); stone(m, s * X + cos(a) * r, 0, sin(a) * r, 0.15 + 0.08 * some(i, s + 7), i * 3 + s); } for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU2 + 0.4; stone(m, s * X + cos(a) * 0.25, 0.14, sin(a) * 0.25, 0.13, i * 5 + s + 40); }
    tuft(m, s * X + 0.45, 0, 0.35, 1.5, s + 9); tuft(m, s * X - 0.4, 0, -0.42, 1.2, s + 12);
  }
  log(m, [-3.5, 3.9, 0], [3.5, 3.9, 0], 0.155, 0.13, dim(wood, 1.06), { parts: 6, off: 0.02, n: 10, flat: true, seed: 2 }); log(m, [-2.9, 4.4, 0], [2.9, 4.4, 0], 0.085, 0.075, dim(wood, 0.9), { parts: 5, off: 0.02, flat: true, seed: 6 });
  for (const x of [-1.3, 1.3]) log(m, [x, 3.95, 0], [x, 4.42, 0], 0.06, 0.055, dim(wood, 0.85), { parts: 1 });
  skull(m, 0, 4.16, 0.17, 1.12); m.push(0, 4.16, -0.17, PI); skull(m, 0, 0, 0, 1.12); m.pop();
  // a wheel that has done its work leans on one trunk, a lantern hangs on the other
  m.push(-X - 0.28, 0.52, 0.42, 0.25, -0.3); wheel(m, 0.56, { lost: [3] }); m.pop();
  m.rod([X, 2.5, 0], [X - 0.02, 2.56, 0.44], 0.022, 0.018, 5, 'metal', { tint: IRON }); lantern(m, X - 0.02, 2.12, 0.42, 1.2, { power: 150 }); m.rod([X - 0.02, 2.55, 0.42], [X - 0.02, 2.4, 0.42], 0.007, 0.007, 4, 'metal', { tint: IRON }); { const p = m.at([X - 0.1, 2.2, 0.55]); lamps.push([...p, 1.2, 4]); }
}
const TAU2 = 2 * PI;
/** The board that hangs in the gate, about its hinge: (0, 0, 0) is the middle of the beam's underside. */
function sign(m) {
  const w = 1.32, y0 = -0.92, y1 = -0.3; for (const s of [-1, 1]) for (const z of [-0.05, 0.05]) { m.rod([s * 1.19, 0.05, z * 0.4], [s * 1.19, y1 - 0.02, z], 0.012, 0.012, 4, 'metal', { tint: IRON }); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) m.lathe(s * 1.19, -0.04 - i * 0.07, 0, [[0.012, 0], [0.026, 0.02], [0.012, 0.045]], 6, 'metal', { tint: IRON });
  const H = [0.2, 0.225, 0.195], c = ['#5d6f68', '#536660', '#61746b']; let y = y0; H.forEach((h, i) => { m.box(-w - 0.06 * some(i, 1), y, -0.032, w + 0.06 * some(i, 2), y + h - 0.008, 0.032, 'wood', { tint: c[i], grain: 'x', split: 0.8 }); y += h; });
  for (const s of [-1, 1]) m.box(s * 1.19 - 0.045, y0 - 0.02, -0.05, s * 1.19 + 0.045, y1 + 0.03, 0.05, 'metal', { tint: '#3c4145', edge: true });
  m.box(-w - 0.09, y1, -0.05, w + 0.09, y1 + 0.045, 0.05, 'wood', { tint: PALE, grain: 'x' }); m.box(-w - 0.07, y0 - 0.045, -0.045, w + 0.07, y0, 0.045, 'wood', { tint: PALE, grain: 'x' });
}

/** Pictures laid out flat, for three.js: each { at: [x, y, z], turn, rz, w, h, uv, bend } in the world. */
function sheets(list, vis = 1) {
  const pos = [], nor = [], uv = [], idx = []; for (const q of list) { const nx = q.bend ? 4 : 1, ny = q.bend ? 5 : 1, base = pos.length / 3, c = cos(q.turn), s = sin(q.turn), cr = cos(q.rz ?? 0), sr = sin(q.rz ?? 0), Z = (u, v) => (q.bend ? q.bend * ((max(0, 0.42 - v) ** 2) * (u < 0.5 ? q.curl[0] : q.curl[1]) * abs(u - 0.5) * 6 + 0.09 * (1 + sin(u * 9 + q.seed)) * (1 - v)) : 0);
    const P = (u, v) => { const a = (u - 0.5) * q.w, b = (v - 0.5) * q.h, x = a * cr - b * sr, y = a * sr + b * cr, z = Z(u, v); return [q.at[0] + x * c + z * s, q.at[1] + y, q.at[2] - x * s + z * c]; };
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, p = P(u, v), a = P(u + 0.02, v), b = P(u, v + 0.02), e = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], f = [b[0] - p[0], b[1] - p[1], b[2] - p[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1; pos.push(...p); nor.push(n[0] / l, n[1] / l, n[2] / l); uv.push(lerp(q.uv[0], q.uv[2], u), lerp(q.uv[1], q.uv[3], v)); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setAttribute('skyVis', new T.BufferAttribute(new Float32Array(pos.length / 3).fill(vis), 1)); G.setIndex(idx); G.computeBoundingSphere(); return G;
}

/** The knife that holds the next man's bill: its point in the wood at (0, 0, 0). */
function knife(m) { m.push(0, 0, 0, 0.35, -0.42, 0); m.box(-0.004, -0.016, 0.0, 0.004, 0.016, 0.075, 'metal', { tint: '#c4cbd0' }); m.box(-0.009, -0.03, 0.075, 0.009, 0.03, 0.09, 'metal', { tint: '#b08d4a' }); m.box(-0.011, -0.016, 0.09, 0.011, 0.016, 0.2, 'wood', { tint: '#6b4630', grain: 'z' }); m.box(-0.012, -0.018, 0.2, 0.012, 0.018, 0.215, 'metal', { tint: '#b08d4a' }); m.pop(); }

export function makeRanch({ skyLit, paint, indoors = paint, shapes = null }) {
  let bills = null, map = null, mat = null;
  const mine = (p) => p.kind === 'jobboard' || p.kind === 'gate';
  return { mine, build(level) {
    const group = new T.Group(), own = [], lamps = [], P = level.view.props, B = P.find((p) => p.kind === 'jobboard'), G = P.find((p) => p.kind === 'gate'), m = new Mesh(), turn = (p) => ((p.rot ?? p.deg ?? 0) * PI) / 180; group.name = 'ranch';
    bills ??= makeBills(WORDS); map ??= Object.assign(new T.CanvasTexture(bills.canvas), { colorSpace: T.SRGBColorSpace, anisotropy: 8 }); mat ??= skyLit(new T.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.4, emissive: '#ffd9a0', emissiveMap: map, emissiveIntensity: 0.3 }));
    const add = (g, material, name, into = group) => { const o = new T.Mesh(g, material); o.name = `ranch:${name}`; o.castShadow = o.receiveShadow = true; own.push(g); into.add(o); return o; };
    const y = (p) => p.y ?? 0; if (B) { m.push(B.x, y(B), B.z, turn(B)); board(m, lamps); m.pop(); } if (G) { m.push(G.x, y(G), G.z, turn(G)); gate(m, lamps); m.pop(); }
    add(shapeOf(T, m, lamps, B ? [[B.x - 1.4, B.z - 0.7, B.x + 1.4, B.z + 0.7, y(B) + 0.4, y(B) + 2.7, 0.62]] : []), paint, 'out');
    // what hangs in the gate moves a little in the wind
    let sway = null; if (G) { sway = new T.Group(); sway.position.set(G.x, y(G) + 3.78, G.z); sway.rotation.y = turn(G); const s = new Mesh(); sign(s); add(shapeOf(T, s), paint, 'sign', sway); add(sheets([0, PI].map((r) => ({ at: [sin(r) * 0.036, -0.61, cos(r) * 0.036], turn: r, w: 2.3, h: 2.3 * (230 / 1024), uv: GATE }))), mat, 'name', sway).castShadow = false; group.add(sway); }
    let paper = null, pin = null; const put = (x, yy, z) => { const t = turn(B); return [B.x + x * cos(t) + z * sin(t), y(B) + yy, B.z - x * sin(t) + z * cos(t)]; };
    // the wall in the house: the shapes of what lies about to be found, when they are read
    const home = level.view.houses?.find((h) => h.plan === 'home'), slip = (map) => skyLit(new T.MeshLambertMaterial({ map, color: '#5c5a58', transparent: true, alphaTest: 0.4, emissive: '#ffdfae', emissiveMap: map, emissiveIntensity: 0.56 })); let rack = null, gone = false, last = null;
    if (home && shapes) Promise.resolve(shapes).then((his) => { if (gone || !his) return; rack = makeRack({ T, sheets, paint: indoors, mat: slip, shapes: his, light: file.rack }, home); group.add(rack.group); if (last) rack.show(last); });
    const q = { group, lamps, arm(list) { last = list; rack?.show(list); }, async show(all) { const men = all.slice(0, MOST);
      if (!B) return; const L = places(men.length), list = men.map((_, i) => { const [x, yy, r] = L.at[i]; return { at: put(x, yy, 0.056), turn: turn(B), rz: r, w: L.w, h: L.h, uv: cellOf(i), bend: 0.1, curl: [some(i, 21), some(i, 22)], seed: i * 1.7 }; });
      list.push({ at: put(0, 2.355, 0.075), turn: turn(B), w: 2.0, h: 0.2, uv: HEAD });
      if (paper) { group.remove(paper); paper.geometry.dispose(); } if (pin) { group.remove(pin); pin.geometry.dispose(); pin = null; }
      paper = new T.Mesh(sheets(list), mat); paper.name = 'ranch:bills'; paper.receiveShadow = true; group.add(paper);
      // nails, the paper's own shade on the wood, and a knife in the next one
      const n = new Mesh(), next = men.findIndex((o) => !o.paid); n.push(B.x, y(B), B.z, turn(B)); men.forEach((o, i) => { const [x, yy, r] = L.at[i]; n.push(x, yy, 0.044, 0, 0, r); n.quad([-L.w / 2 + 0.012, -L.h / 2 - 0.018, 0], [L.w / 2 + 0.016, -L.h / 2 - 0.018, 0], [L.w / 2 + 0.016, L.h / 2 - 0.02, 0], [-L.w / 2 + 0.012, L.h / 2 - 0.02, 0], 'plaster', { tint: '#4a3a3c' }); if (i === next) { n.push(0, L.h / 2 - 0.035, 0.012); knife(n); n.pop(); } else for (const s of [-1, 1]) n.box(s * (L.w / 2 - 0.035) - 0.009, L.h / 2 - 0.045, 0.006, s * (L.w / 2 - 0.035) + 0.009, L.h / 2 - 0.027, 0.022, 'metal', { tint: '#3b3638', edge: false }); n.pop(); }); n.pop();
      pin = new T.Mesh(shapeOf(T, n, lamps), paint); pin.name = 'ranch:nails'; group.add(pin); await bills.draw(men); map.needsUpdate = true; },
    update(eye, here, t) { rack?.update(eye); if (sway) sway.rotation.x = 0.03 * sin(t * 0.9) + 0.018 * sin(t * 1.73 + 1); },
    dispose() { gone = true; rack?.dispose(); for (const g of own) g.dispose(); paper?.geometry.dispose(); pin?.geometry.dispose(); group.clear(); } }; return q;
  } };
}
