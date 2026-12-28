// Signposts in the snow (Robin, 2026-12-28: "It was confusing and hard to know where to go"): a peeled trunk, and for each way a board sawn to a point, painted and
// lettered by hand, with a small picture of what lies there beside its name, snow on its back. They stand and point as Wade, GD's level says (snow.posts): the
// words are the level's own, painted here when the level opens, so he can change them.                                       Virgil, AD, 2026-12-28.
//   const posts = makePosts({ paint: houses.own, skyLit });
//   const p = posts.build([{ at: [x, z], y, boards: [['CHURCH', [x, z]], ..] }], dry);  group.add(p.group);  p.dispose();     dry(x, y, z): true under a roof, where no snow falls
import * as T from 'three';
import { Mesh, shapeOf, dim, some, lerp, PI, TAU, sin, cos, abs, min, max, floor, hypot } from '../ranch/bits.js';
import { FACES, text, lay } from '../../letters/letters.js';

const SNOW = '#e3ecff', BLUE = '#bccfef', BARK = ['#8d6d50', '#7e6148', '#997858'], IRON = '#3a3e45', INK = '#2a201d';
const HIGH = 0.4, STEP = 0.45, TOP = 2.78, TAIL = 0.27, FROM = 0.2, LETTER = 0.225, PX = 236; // metres; PX: dots to a metre
/** The boards' paint: ground, worn wood under it, ink. */
const COATS = { white: ['#efe8d6', '#a98f6f', INK], ochre: ['#cfa65c', '#86684a', INK], blue: ['#a9c4bd', '#8b745a', INK], raw: ['#6c5342', '#59432f', '#eadfc6'] };
/** What each place is: its picture and its paint. The first that fits the word. */
const KINDS = [[/CHURCH/, 'cross', 'white'], [/DEN/, 'trap', 'raw'], [/MINE/, 'picks', 'ochre'], [/ASSAY/, 'scales', 'ochre'], [/BUNK|INN|LODGE/, 'bed', 'white'], [/STORE/, 'sack', 'white'], [/UP |TOP/, 'up', 'blue'], [/LOW|DOWN/, 'down', 'blue'], [/STREET|SQUARE/, 'house', 'blue']];
const kindOf = (word) => KINDS.find(([r]) => r.test(word)) ?? [null, null, 'white'];

/** The small pictures, in a square from -0.5 to 0.5, y down; a: the ink, b: the ground. */
const P = (c, pts, close = true) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); }, fill = (c, pts) => { P(c, pts); c.fill(); }, line = (c, w, pts) => { c.lineWidth = w; P(c, pts, false); c.stroke(); };
const PICTURES = {
  cross(c) { fill(c, [[-0.085, -0.5], [0.085, -0.5], [0.085, -0.235], [0.33, -0.235], [0.33, -0.065], [0.085, -0.065], [0.085, 0.5], [-0.085, 0.5], [-0.085, -0.065], [-0.33, -0.065], [-0.33, -0.235], [-0.085, -0.235]]); },
  picks(c) { for (const s of [1, -1]) { c.save(); c.scale(s, 1); c.rotate(0.72); fill(c, [[-0.05, -0.4], [0.05, -0.4], [0.06, 0.6], [-0.06, 0.6]]); c.beginPath(); c.moveTo(-0.46, -0.18); c.quadraticCurveTo(-0.24, -0.5, 0, -0.52); c.quadraticCurveTo(0.24, -0.5, 0.46, -0.18); c.quadraticCurveTo(0.2, -0.35, 0, -0.35); c.quadraticCurveTo(-0.2, -0.35, -0.46, -0.18); c.fill(); c.restore(); } },
  bed(c) { fill(c, [[-0.55, -0.32], [-0.45, -0.32], [-0.45, 0.38], [-0.55, 0.38]]); fill(c, [[0.47, -0.1], [0.55, -0.1], [0.55, 0.38], [0.47, 0.38]]); fill(c, [[-0.5, 0.1], [0.5, 0.1], [0.5, 0.24], [-0.5, 0.24]]); c.beginPath(); c.ellipse(-0.29, -0.02, 0.12, 0.09, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-0.15, 0.07); c.quadraticCurveTo(-0.1, -0.16, 0.16, -0.14); c.quadraticCurveTo(0.46, -0.12, 0.47, 0.07); c.fill(); },
  sack(c) { c.beginPath(); c.moveTo(-0.1, -0.26); c.bezierCurveTo(-0.52, 0.0, -0.44, 0.46, -0.3, 0.46); c.lineTo(0.3, 0.46); c.bezierCurveTo(0.44, 0.46, 0.52, 0, 0.1, -0.26); c.fill(); fill(c, [[-0.09, -0.32], [0.09, -0.32], [0.22, -0.5], [0.06, -0.44], [0, -0.52], [-0.06, -0.44], [-0.22, -0.5]]); },
  scales(c) { fill(c, [[-0.03, -0.46], [0.03, -0.46], [0.045, 0.36], [0.2, 0.46], [-0.2, 0.46], [-0.045, 0.36]]); line(c, 0.055, [[-0.42, -0.3], [0.42, -0.3]]); for (const s of [-1, 1]) { line(c, 0.025, [[s * 0.4, -0.3], [s * 0.4 - 0.15, 0.08]]); line(c, 0.025, [[s * 0.4, -0.3], [s * 0.4 + 0.15, 0.08]]); c.beginPath(); c.arc(s * 0.4, 0.07, 0.18, 0, PI); c.fill(); } },
  trap(c) { c.lineWidth = 0.075; c.beginPath(); c.ellipse(0, 0.04, 0.46, 0.33, 0, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, p = (k, d) => [cos(a + d) * 0.46 * k, 0.04 + sin(a + d) * 0.33 * k]; fill(c, [p(0.97, -0.14), p(0.97, 0.14), p(0.52, 0)]); } line(c, 0.05, [[-0.62, 0.04], [-0.44, 0.04]]); line(c, 0.05, [[0.44, 0.04], [0.62, 0.04]]); },
  house(c) { fill(c, [[-0.34, -0.08], [0.34, -0.08], [0.34, 0.44], [0.1, 0.44], [0.1, 0.12], [-0.1, 0.12], [-0.1, 0.44], [-0.34, 0.44]]); fill(c, [[-0.48, -0.06], [0, -0.48], [0.48, -0.06], [0.4, 0.02], [0, -0.33], [-0.4, 0.02]]); },
  up(c) { const n = 4; for (let i = 0; i < n; i++) { const x = -0.48 + i * 0.24; fill(c, [[x, 0.46 - (i + 1) * 0.15], [x + 0.25, 0.46 - (i + 1) * 0.15], [x + 0.25, 0.46], [x, 0.46]]); } fill(c, [[-0.2, -0.5], [0.0, -0.24], [-0.13, -0.24], [-0.13, 0.0], [-0.27, 0.0], [-0.27, -0.24], [-0.4, -0.24]]); },
  down(c) { const n = 4; for (let i = 0; i < n; i++) { const x = -0.48 + i * 0.24; fill(c, [[x, 0.46 - (n - i) * 0.15], [x + 0.25, 0.46 - (n - i) * 0.15], [x + 0.25, 0.46], [x, 0.46]]); } fill(c, [[0.2, 0.02], [0.4, -0.24], [0.27, -0.24], [0.27, -0.48], [0.13, -0.48], [0.13, -0.24], [0, -0.24]]); },
};

/** What a board says, and how long that makes it. */
function measure(word, seed) {
  const [, picture, coat] = kindOf(word), long = word.length > 10, F = long ? FACES.blockThin : FACES.slabThin, t = text(word, F, { gap: 0.13, space: 0.36 }), icon = picture ? 0.36 : 0; let k = 1; const room = 1.72; if (t.w * LETTER + icon > room) k = (room - icon) / (t.w * LETTER);
  const w = t.w * LETTER * k, end = FROM + icon + w + 0.1; return { word, picture, coat, t, k, w, icon, end, tip: end + 0.2, seed };
}
/** One board's paint, on a sheet: from -TAIL to beyond its tip. The letters stand between `FROM` and `end`; read from behind, the board points the other way and they stand in the same place. */
function letter(c, b, x0, y0, w, h) {
  const [ground, wood, ink] = COATS[b.coat], R = (i) => some(b.seed * 7.7 + 3, i); c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = ground; c.fillRect(x0, y0, w, h);
  const streak = (n, col, a, lo, hi, th) => { c.fillStyle = col; for (let i = 0; i < n; i++) { c.globalAlpha = a * (0.4 + 0.6 * R(i + n)); c.fillRect(x0 + R(i + n * 2) * w * 1.1 - w * 0.05, y0 + R(i + n * 3) * h, (lo + (hi - lo) * R(i + n * 5)) * w, 1 + th * R(i + n * 7)); } };
  streak(70, dimmed(ground, 0.82), 0.5, 0.1, 0.5, 3); streak(40, dimmed(ground, 1.12), 0.5, 0.05, 0.4, 3);
  c.globalAlpha = 1; c.fillStyle = c.strokeStyle = ink; const m = PX, mid = y0 + h / 2 + 0.006 * m, X = (x) => x0 + (x + b.left) * m;
  if (b.picture) { c.save(); c.translate(X(FROM + 0.14), mid); c.scale(0.27 * m, 0.27 * m); PICTURES[b.picture](c); c.restore(); }
  const s = LETTER * m, at = X(FROM + b.icon), slope = (R(1) - 0.5) * 0.016; c.save(); c.fill(lay(b.t.polys, (x, y) => [at + x * s * b.k, mid + (y - 0.5) * s + x * s * slope + sin(x * 2.3 + b.seed) * 0.006 * s]), 'nonzero'); c.restore();
  // worn: the wood comes through along the grain, most at the edges
  c.fillStyle = wood; for (let i = 0; i < 260; i++) { const e = R(i * 3 + 500), y = i % 3 ? (e < 0.5 ? (e * 2) ** 2.6 * 0.5 : 1 - ((1 - e) * 2) ** 2.6 * 0.5) : e; c.globalAlpha = 0.3 + 0.55 * R(i + 900); c.fillRect(x0 + R(i + 1200) * w, y0 + y * h, 2 + R(i + 1500) ** 3 * 46, 1 + 1.6 * R(i + 1800)); }
  c.globalAlpha = 0.5; c.fillRect(x0, y0, w, 2.5); c.fillRect(x0, y0 + h - 2.5, w, 2.5); c.restore();
}
const dimmed = (h, k) => `rgb(${dim(h, k).map((v) => Math.round(v)).join(',')})`;

export function makePosts({ paint, skyLit }) {
  return { build(list, dry = () => false) {
    if (!list?.length) return null; const group = new T.Group(), m = new Mesh(), own = []; group.name = 'signposts';
    // the boards, laid on one sheet in rows
    const all = []; list.forEach((p, i) => p.boards.forEach(([word, to], j) => { const b = measure(word, i * 5 + j + 1), mirror = FROM + b.end - 0.1; b.left = max(TAIL, b.tip - mirror) + 0.02; b.right = max(b.tip, mirror + TAIL) + 0.02; all.push({ ...b, mirror, p, i, j, a: Math.atan2(-(to[1] - p.at[1]), to[0] - p.at[0]) }); }));
    const wide = 2048, cell = Math.ceil(HIGH * PX) + 6; let x = 2, y = 2; for (const b of [...all].sort((a, c) => c.left + c.right - a.left - a.right)) { const w = Math.ceil((b.left + b.right) * PX); if (x + w + 2 > wide) { x = 2; y += cell; } b.x = x; b.y = y; b.w = w; x += w + 4; } const high = 2 ** Math.ceil(Math.log2(y + cell));
    const canvas = document.createElement('canvas'); canvas.width = wide; canvas.height = high; const c = canvas.getContext('2d'); c.fillStyle = COATS.white[0]; c.fillRect(0, 0, wide, high); for (const b of all) letter(c, b, b.x, b.y, b.w, cell - 6);
    const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const pos = [], nor = [], uv = [], face = (pts, u, n) => { for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1]) { pos.push(...pts[k]); nor.push(...n); uv.push(...u[k]); } };

    for (const [i, p] of list.entries()) {
      // the trunk: peeled, not quite straight, cut slantwise at the top under a cap of snow; a little snow round its foot
      const [px, pz] = p.at, H = 3.06, ring = (h) => [0.05 * sin(h * 1.4 + i * 2) * (h / H), 0.04 * sin(h * 1.1 + i * 3.1) * (h / H)]; m.push(px, p.y, pz); let l = null;
      for (let k = 0; k <= 5; k++) { const h = (H * k) / 5, [a, b] = ring(h), q = [a, h, b]; if (l) m.rod(l, q, lerp(0.125, 0.095, (k - 1) / 5), lerp(0.125, 0.095, k / 5), 8, 'wood', { tint: BARK[(k + i) % 3] }); l = q; }
      if (!dry(px, p.y, pz)) { m.lathe(l[0], H - 0.03, l[2], [[0.1, 0], [0.15, 0.05], [0.145, 0.11], [0.09, 0.18], [0.0, 0.2]], 9, 'plaster', { tint: SNOW }); m.lathe(0, -0.05, 0, [[0.3, 0], [0.22, 0.09], [0.14, 0.15], [0.1, 0.17]], 10, 'plaster', { tint: BLUE }); }
      m.pop(); const bare = dry(px, p.y, pz); /* in the mine: no snow on it */
      for (const b of all) { if (b.i !== i) continue; const h = TOP - b.j * STEP, [ox, oz] = ring(h), R = (k) => some(b.seed + 0.7, k), tilt = (R(0) - 0.5) * 0.05, z0 = 0.09, z1 = 0.135, a = HIGH / 2; m.push(px + ox, p.y + h, pz + oz, b.a, 0, tilt);
        // its outline: a tail with a notch, sides that are not quite straight, a point
        const O = [[-TAIL, -a + 0.012 * R(1)], [0.3, -a], [b.end * 0.7, -a + 0.01 * R(2)], [b.end, -a + 0.008], [b.tip, 0.01 * (R(3) - 0.5)], [b.end, a - 0.008], [b.end * 0.62, a - 0.01 * R(4)], [0.2, a], [-TAIL, a - 0.014 * R(5)], [-TAIL + 0.1, 0.02 * (R(6) - 0.5)]], fan = [O[9], ...O.slice(0, 9)];
        const U = (q) => [(b.x + (q + b.left) * PX) / wide, 0], V = (v) => 1 - (b.y + (0.5 - v / HIGH) * (cell - 6)) / high, F = m.at([0, 0, 0]), D = m.dir([0, 0, 1]);
        face(fan.map(([q, v]) => m.at([q, v, z1])), fan.map(([q, v]) => [U(q)[0], V(v)]), D); const back = [...fan].reverse(); face(back.map(([q, v]) => m.at([q, v, z0])), back.map(([q, v]) => [U(b.mirror - q)[0], V(v)]), D.map((v) => -v));
        for (let k = 0; k < O.length; k++) { const [s, t] = [O[k], O[(k + 1) % O.length]]; m.quad([s[0], s[1], z0], [t[0], t[1], z0], [t[0], t[1], z1], [s[0], s[1], z1], 'wood', { tint: dim('#8b6f55', t[1] > 0 && s[1] > 0 ? 1.1 : 0.8) }); }
        // two bolts through it into the trunk, a strap of iron round the back
        for (const v of [-0.09, 0.09]) { m.push(0, v, z1, 0, PI / 2); m.lathe(0, 0, 0, [[0.024, 0], [0.02, 0.012]], 6, 'metal', { tint: IRON, cap: true }); m.pop(); }
        if (bare) { m.pop(); continue; }
        // the snow on its back: thickest over the trunk, blown off towards the point; icicles under it
        const n = 9, X = (k) => lerp(-TAIL - 0.02, b.end + 0.02, k / n), hi = (k) => (k === 0 || k === n ? 0.012 : (0.045 + 0.05 * R(k + 20)) * (1.25 - 0.7 * (k / n))), edge = (q) => (q < 0.2 ? a : a - 0.006); let last = null;
        for (let k = 0; k <= n; k++) { const q = X(k), v = edge(q), o = 0.022 + 0.012 * R(k + 40), now = [[q, v - 0.018 - 0.03 * R(k + 50), z1 + o * 0.6], [q, v + hi(k) * 0.6, z1 + o], [q, v + hi(k), (z0 + z1) / 2], [q, v + hi(k) * 0.6, z0 - o], [q, v - 0.018 - 0.03 * R(k + 60), z0 - o * 0.6]]; if (last) for (let e = 0; e < 4; e++) m.quad(last[e], now[e], now[e + 1], last[e + 1], 'plaster', { tint: e === 0 || e === 3 ? BLUE : SNOW }); last = now; }
        for (let k = 0; k < 5; k++) { const q = lerp(-TAIL + 0.05, b.end - 0.05, (k + R(k + 70)) / 5), d = 0.05 + 0.13 * R(k + 80) ** 2; m.rod([q, -a + 0.01, (z0 + z1) / 2], [q, -a - d, (z0 + z1) / 2], 0.014 + 0.04 * d, 0.002, 5, 'plaster', { tint: '#cfe4f4' }); }
        m.pop(); }
    }
    const g = shapeOf(T, m), wood = new T.Mesh(g, paint), f = new T.BufferGeometry(); wood.name = 'signposts:wood'; for (const [n, q, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) f.setAttribute(n, new T.Float32BufferAttribute(q, s)); f.computeBoundingSphere();
    const mat = skyLit(new T.MeshLambertMaterial({ map }), { value: 1 }), said = new T.Mesh(f, mat); said.name = 'signposts:boards'; for (const o of [wood, said]) { o.castShadow = o.receiveShadow = true; group.add(o); } own.push(g, f, mat, map);
    return { group, triangles: g.index.count / 3 + pos.length / 9, dispose() { for (const q of own) q.dispose(); group.clear(); } };
  } };
}
