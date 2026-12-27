// The three ways to make the circus of paper. make(look, name) gives a figure in the game's form: parts of { cut, z, color, pin,
// in, swing, turn, slide, glow }, cut as loops in metres. 1: coloured card, sheet upon sheet. 2: black paper with light
// behind. 3: white paper, one opening within the next, with lamps inside. Virgil, AD, 2026-12-27.
import { FIGURES } from './figures.js';
import { smooth, tube, move, flip, dot, drop, leaf, star, diamond, crescent, flower, ring, along, sprig, field, keep, inset, within, gap, area, lean, box, sin, cos, PI, TAU } from './scissors.js';

const mid = (l) => { let x = 0, y = 0; for (const q of l) { x += q[0]; y += q[1]; } return [x / l.length, y / l.length]; };
const long = (l) => l.reduce((k, q, i) => { const b = l[(i + 1) % l.length]; return k + Math.hypot(b[0] - q[0], b[1] - q[1]); }, 0);
const shut = (l) => [...l, l[0]], big = (l) => Math.sqrt(Math.abs(area(l)));
/** A sleeping face, for suns, moons and the drum: its cuts. */
const face = (x, y, r) => [leaf(x - r * 0.62, y + r * 0.16, -0.12, r * 0.46, r * 0.13, -0.12), leaf(x + r * 0.16, y + r * 0.13, 0.12, r * 0.46, r * 0.13, -0.12), leaf(x - r * 0.66, y + r * 0.36, 0.35, r * 0.44, r * 0.08, 0.1), leaf(x + r * 0.24, y + r * 0.5, -0.35, r * 0.44, r * 0.08, 0.1), smooth([[x - r * 0.03, y + r * 0.2, 1], [x - r * 0.13, y - r * 0.16], [x + r * 0.02, y - r * 0.2, 1], [x - r * 0.05, y - r * 0.12]], 3), leaf(x - r * 0.3, y - r * 0.42, 0, r * 0.6, r * 0.17, -0.1), dot(x - r * 0.56, y - r * 0.16, r * 0.1), dot(x + r * 0.56, y - r * 0.16, r * 0.1)];
const legs = (l) => { const a = l.reduce((k, q) => (q[1] > k[1] ? q : k)), b = l.reduce((k, q) => (q[1] < k[1] ? q : k)); return [a, b]; };
/** The spine of a long part: the middles between its two sides. */
const spine = (p) => { if (p.line) return smooth(p.line, 5, false); const l = p.l, h = l.length >> 1, o = []; for (let i = 1; i < h; i += 2) { const a = l[i], b = l[l.length - 1 - i]; o.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } return o.filter((q) => within(l, q)); };

/** The holes of a part, by what it is. how: 'bold' few and large, 'lace' many and fine. */
function cuts(p, how, sheet) {
  const lace = how === 'lace', l = sheet, m = p.mid ?? mid(p.l), S = big(p.l), k = lace ? 1 : 1.75, had = p.holes ?? [];
  const K = (list, g = lace ? 0.022 : 0.04) => { const o = []; for (const h of list) o.push(...keep(l, [h], g, [...had, ...o])); return o; };
  if (p.face === 'sun') return face(...m, p.round);
  if (p.face === 'lion') return K([...ring(0, 2.46, 0.1, 5, (x, y, a) => drop(x, y, a, 0.1), 0.3, PI - 0.3), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => dot(s * (0.21 + (i % 2) * 0.05), 2.02 + i * 0.05, 0.013, 5)))], 0.012);
  if (p.face === 'bear') return K([...flower(-0.08, 2.24, 0.2, 7), ...along([[0.18, 2.08], [0.5, 2.06]], 4, (x, y) => dot(x, y, 0.016, 5))], 0.02);
  if (p.k === 'drum') return [...K([...flower(...m, 0.3, 10)]), ...K(ring(...m, 0.4, 20, (x, y) => dot(x, y, 0.025, 6)))];
  if (p.tub) return K([star(0, 0.36, 0.2, 8, 0.5), ...[-1, 1].flatMap((s) => [diamond(s * 0.4, 0.36, 0.16, 0.4), ...[0.16, 0.56].map((y) => dot(s * 0.27, y, 0.03))])]);
  if (p.round && p.k === 'moon') return lace ? K([...ring(...m, p.round * 0.72, 16, (x, y) => dot(x, y, p.round * 0.05, 6))]) : [];
  if (p.spots) { const R = lace ? 0.115 : 0.17, blots = field(Math.min(...l.map((q) => q[0])), Math.min(...l.map((q) => q[1])), Math.max(...l.map((q) => q[0])), Math.max(...l.map((q) => q[1])), R * 2.25, (x, y, i, j) => Array.from({ length: 6 }, (_, n) => { const a = (n / 6) * TAU + i * 0.7 + j, r = R * (0.72 + 0.3 * sin(i * 3.1 + n * 2.4 + j * 1.7)); return [x + cos(a) * r, y + sin(a) * r]; }), R * 1.9); return K(blots, lace ? 0.03 : 0.035); }
  if (p.rim) return ring(0, 0, p.rim[0], p.rim[1], (x, y, a, i) => (i % 2 ? diamond(x, y, 0.13, 0.3, a - PI / 2 + PI / 2) : dot(x, y, 0.1)));
  if (p.arch) { const [R, y0] = p.arch; return K([...ring(0, 0, 1, 23, (x, y, a, i) => { const X = cos(a) * R, Y = y0 + sin(a) * R * 0.72; return i % 2 ? [dot(X, Y, 0.09)] : lace ? [star(X, Y, 0.18, 5, 0.42), ...ring(X, Y, 0.21, 5, (u, v) => dot(u, v, 0.02, 5), PI / 2 + PI / 5, PI / 2 + PI / 5 + TAU)] : [star(X, Y, 0.2, 5, 0.45)]; }, 0.12, PI - 0.12), ...(lace ? [...ring(0, 0, 1, 60, (x, y, a) => dot(cos(a) * (R + 0.27), y0 + sin(a) * (R + 0.27) * 0.72 + 0.03, 0.026, 6), 0.05, PI - 0.05)] : [])]); }
  if (p.tower) { const x = m[0], o = [...flower(x, 5.12, 0.3, 8), drop(x, 5.5, PI / 2, 0.5, 0.16), diamond(x, 4.63, 0.16, 0.16), ...[-1, 1].flatMap((s) => [diamond(x + s * 0.28, 4.63, 0.14, 0.14), diamond(x + s * 0.55, 4.63, 0.12, 0.12)])]; for (let i = 0; i < 4; i++) { const y = 0.95 + i * 0.95; o.push(...(i % 2 ? [star(x, y, 0.27, 8, 0.5)] : flower(x, y, 0.32, 8)), ...[-1, 1].flatMap((s) => [leaf(x + s * 0.06, y + 0.48, PI / 2 + s * 1.0, 0.32, 0.11, s * -0.06), leaf(x + s * 0.06, y + 0.44, PI / 2 + s * 1.95, 0.28, 0.09, s * 0.06)]), dot(x, y + 0.48 - 0.0, 0.0001, 3)); } if (lace) for (const s of [-1, 1]) o.push(...along([[x + s * 0.42, 0.62], [x + s * 0.42, 4.4]], 40, (u, v) => dot(u, v, 0.024, 6))); return K(o.filter((q) => big(q) > 0.004)); }
  if (p.open) { const o = []; for (const s of [-1, 1]) { const q = (h) => (s > 0 ? h : flip(h)); o.push(...[...flower(2.4, 4.05, 0.3, 9), ...sprig([[2.4, 1.36], [2.46, 2.0], [2.34, 2.8], [2.4, 3.6]], 9, lace ? 0.3 : 0.34, 0.4), ...sprig([[1.72, 4.12], [1.3, 4.3], [0.78, 4.22]], 5, 0.26, 0.4), ...[0.5, 1.1, 1.7, 2.3].flatMap((x) => [star(x, 0.46, 0.2, 8, 0.5), ...(lace ? ring(x, 0.46, 0.27, 12, (u, v) => dot(u, v, 0.018, 5)) : [])]), leaf(1.02, 4.62, 1.2, 0.36, 0.13)].map(q)); } if (lace) o.push(...along(p.open.slice(1).map(([x, y]) => [x * 1.045 + (x > 0 ? 0.03 : -0.03), y + 0.1]), 56, (x, y) => dot(x, y, 0.022, 6)), ...along([[-2.8, 0.76], [2.8, 0.76]], 60, (x, y) => dot(x, y, 0.022, 6))); return K(o); }
  if (p.fan) return K(ring(...p.fan, 0.1, 5, (x, y, a) => drop(x, y, a, 0.24, 0.075), 0.35, PI - 0.35), 0.015);
  if (p.folds) { const s = m[0] > 0 ? 1 : -1; return K([0, 1, 2, 3].flatMap((i) => along(smooth([[s * (0.75 + i * 0.34), 3.86], [s * (1.2 + i * 0.27), 3.1], [s * (1.66 + i * 0.16), 2.4], [s * (1.62 + i * 0.17), 1.2]], 5, false), lace ? 16 : 8, (x, y, a) => (lace ? diamond(x, y, 0.07, 0.07) : leaf(x - cos(a) * 0.09, y - sin(a) * 0.09, a, 0.18, 0.06)))), 0.02); }
  if (p.valance) return along([[-7.35, 4.86], [7.35, 4.86]], 14, (x, y) => [star(x, y - 0.1, 0.26, 6, 0.5)]);
  if (p.sky) return K(field(-2.3, 2.3, 2.3, 4.0, 0.34, (x, y, i, j) => star(x + sin(i * 5 + j) * 0.1, y + cos(i * 3 + j * 2) * 0.08, 0.05 + 0.04 * ((i * 7 + j * 3) % 3), 5), 0.26), 0.03);
  if (p.k.startsWith('sea')) return K([0, 1, 2].flatMap((r) => field(-3.1, 1.02 + r * 0.17, 3.1, 1.03 + r * 0.17, 0.42, (x, y) => leaf(x + r * 0.2, y, 0.06, 0.26, 0.07, 0.12))), 0.03);
  if (p.k === 'cloud') return K(field(-2, 2.5, 2.3, 3.2, 0.3, (x, y) => crescent(x, y, 0.09, PI / 2)), 0.03);
  if (p.stripes) { const top = 2.6, x = p.pin[0], bot = mid(l.filter((q) => q[1] < 0.35)); return K(Array.from({ length: lace ? 17 : 9 }, (_, i) => { const t = (i + 0.6) / (lace ? 17.4 : 9.4), y = top - t * (top - 0.3); return lace ? diamond(x + (bot[0] - x) * t, y, 0.2 - t * 0.08, 0.1) : diamond(x + (bot[0] - x) * t, y, 0.2 - t * 0.06, 0.2); }), 0.015); }
  if (p.ribs) return K([-1, 0, 1].map((i) => leaf(m[0] + i * 0.1, m[1] - 0.2, PI / 2 - i * 0.05, 0.4, 0.07)), 0.012);
  if (p.k === 'trunk') return K(along(smooth(p.line, 6, false), lace ? 19 : 10, (x, y, a, i, u) => { const w = (0.34 - u * 0.24) * (lace ? 0.9 : 1); return lace ? [move(leaf(-w / 2, 0, 0, w, 0.05, 0.12), x, y, a + PI / 2)] : [move(leaf(-w / 2, 0, 0, w, 0.085, 0.14), x, y, a + PI / 2)]; }, 0.1, 0.96), 0.018);
  if (p.k === 'ear') return K([...ring(...m, S * 0.13, 7, (x, y, a) => drop(x, y, a, S * 0.32, S * 0.1), -PI * 0.75, PI * 0.75), dot(...m, S * 0.07), ...(lace ? along(shut(inset(l, 0.055)), 34, (x, y) => dot(x, y, 0.014, 5)) : [])], 0.015);
  if (p.k === 'leaf') return K([...sprig(p.line, lace ? 13 : 7, S * (lace ? 0.4 : 0.5), 0.3, 0.8), ...(lace ? along(shut(inset(l, 0.1)), 46, (x, y) => dot(x, y, 0.024, 6)) : [])], 0.025);
  if (p.k === 'cloth' || p.k === 'coat' || p.k === 'hull') { const o = [...(S > 0.5 ? flower(...m, S * 0.27, 8) : [star(...m, S * 0.22, 6, 0.5)]), ...(lace && S > 0.4 ? along(shut(inset(l, 0.05)), Math.round(long(l) / 0.075), (x, y) => dot(x, y, 0.014, 5)) : []), ...field(m[0] - S, m[1] - S, m[0] + S, m[1] + S, lace ? 0.11 : 0.22, (x, y) => (lace ? diamond(x, y, 0.045, 0.07) : diamond(x, y, 0.1, 0.13)))]; return K(o, lace ? 0.02 : 0.035); }
  if (p.big) { const R = Math.min(0.46, gap(l, m) * 0.86), o = [...flower(...m, R, lace ? 12 : 9), ...(lace ? ring(...m, R * 1.16, 26, (x, y) => dot(x, y, 0.018, 5)) : [])]; const b = inset(l, lace ? 0.06 : 0.11); if (b.length > 8) o.push(...along(shut(b), Math.round(long(b) / (lace ? 0.08 : 0.3)), (x, y, a) => (lace ? dot(x, y, 0.017, 5) : leaf(x - cos(a) * 0.1, y - sin(a) * 0.1, a, 0.2, 0.075)))); o.push(...field(m[0] - S * 1.6, m[1] - S * 1.6, m[0] + S * 1.6, m[1] + S * 1.6, lace ? 0.15 : 0.3, (x, y, i, j) => (lace ? leaf(x - 0.045, y, ((i + j) % 2 ? 1 : -1) * 0.7, 0.1, 0.035) : dot(x, y, 0.04, 7)))); return K(o); }
  if (p.k === 'skin' || p.k === 'skin2' || p.k === 'coat2') { const s = spine(p); if (s.length < 3) return []; return K(along(s, Math.max(3, Math.round(long(s) / 2 / (lace ? 0.1 : 0.2))), (x, y, a, i) => { const w = Math.min(0.2, gap(l, [x, y]) * 1.1); return lace ? move(leaf(-w / 2, 0, 0, w, 0.03, 0.15), x, y, a + PI / 2) : i % 2 ? dot(x, y, w * 0.26, 7) : diamond(x, y, w * 0.8, w * 0.8, a); }, 0.1, 0.9), 0.015); }
  return [];
}

const M = (p) => ({ z: p.z, pin: p.pin, in: p.in, swing: p.swing, turn: p.turn, slide: p.slide });
const thin = (loops, e) => loops.filter((l) => l?.length > 2).map((l) => lean(l, e)).filter((l) => l.length > 2);
/** No side longer than d, so a sheet can be drawn in evenly. */
const fine = (l, d) => l.flatMap((q, i) => { const b = l[(i + 1) % l.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - q[0], b[1] - q[1]) / d)); return Array.from({ length: n }, (_, k) => [q[0] + ((b[0] - q[0]) * k) / n, q[1] + ((b[1] - q[1]) * k) / n]); });
const CARD = { night: '#0c3040', teal: '#1b6f7c', sea: '#55aaa6', cream: '#f8e9c6', gold: '#e9ac38', apricot: '#e8935a', plum: '#5b3766', lilac: '#b194c0', leaf: '#86a15c', deep: '#2d1c3a', brown: '#8a5a34' };

// 1. Two sheets a part: a dark one that shows as the edge and through the cuts, and the coloured one on it.
const SUIT = {
  elephant: { skin: ['sea', 'night'], skin2: ['teal', 'night'], trunk: ['sea', 'night'], ear: ['lilac', 'plum'], brow: ['gold', 'plum'], cloth: ['gold', 'plum'], tail: ['teal', 'night'], gold: ['cream', 'plum'] }, giraffe: { skin: ['gold', 'brown'], skin2: ['apricot', 'brown'], mane: ['brown'], cloth: ['teal', 'cream'], ear: ['gold', 'brown'], tail: ['brown'], gold: ['cream'] },
  horse: { skin: ['cream', 'teal'], skin2: ['sea', 'teal'], mane: ['gold', 'brown'], cloth: ['plum', 'gold'], pole: ['gold'], gold: ['apricot'] }, lion: { skin: ['apricot', 'brown'], mane: ['brown'], gold: ['gold', 'brown'], cloth: ['teal', 'cream'], tail: ['apricot', 'brown'] },
  stilts: { cloth: ['cream', 'plum'], cloth2: ['lilac', 'deep'], coat: ['plum', 'gold'], coat2: ['deep', 'gold'], skin: ['cream'], mane: ['brown'], lamp: ['gold', 'cream'] }, bear: { skin: ['brown', 'deep'], skin2: ['deep', 'brown'], cloth: ['cream'], drum: ['cream', 'teal'], gold: ['gold'] },
  acrobat: { skin: ['cream'], mane: ['brown'], cloth: ['teal', 'gold'], ivory: ['lilac'] }, gunman: { coat: ['teal', 'night'], coat2: ['night'], skin: ['cream'], gold: ['gold'] }, theatre: { frame: ['plum', 'gold'], curtain: ['gold', 'brown'], night: ['night', 'gold'], cloud: ['cream', 'lilac'], moon: ['cream', 'plum'], shell: ['cream', 'gold'], sea3: ['lilac', 'plum'], sea2: ['sea', 'night'], sea: ['teal', 'sea'], hull: ['apricot', 'deep'] },
  wheel: { frame: ['cream', 'plum'], cloth: ['teal', 'gold'], moon: ['gold', 'plum'], coat2: ['teal'] }, tent: { cloth: ['teal'], cloth2: ['teal'], gold: ['gold', 'plum'], curtain: ['plum'], lamp: ['gold'], coat2: ['gold'] }, gate: { cloth: ['teal', 'gold'], cloth2: ['lilac'], frame: ['cream', 'plum'], moon: ['gold', 'plum'] }, tree: { leaf: ['leaf', 'night'], mane: ['brown'] },
};
function card(name, f) {
  const parts = [], suit = SUIT[name], glowing = (p, c) => ({ night: 0.0, moon: 0.55, lamp: 0.95 }[p.k] ?? 0);
  for (const p of f.parts) {
    const [top, under] = suit[p.k] ?? { ivory: ['cream'], gold: ['gold'], eye: ['night'], ink: ['night'], coat2: ['deep'], pole: ['gold'] }[p.k] ?? ['cream'], S = big(p.l), e = Math.min(0.02, S * 0.007), own = p.holes ?? [];
    if (!under || p.plain) { parts.push({ ...M(p), z: p.z + (p.k === 'eye' || p.k === 'ivory' ? 0.055 : 0), cut: thin([p.l, ...own], e), color: CARD[top], glow: glowing(p), k: p.k }); continue; }
    const rim = Math.min(0.07, S * 0.045), sheet = p.rim ? p.l : inset(p.l, rim); if (sheet.length < 6) { parts.push({ ...M(p), cut: thin([p.l], e), color: CARD[top], k: p.k }); continue; }
    const wide = own.map((h) => inset(h, -rim * 0.8)), q = { ...p, holes: wide };
    parts.push({ ...M(p), cut: thin([p.l, ...own], e), color: CARD[under], glow: p.k === 'lamp' ? 1 : p.k === 'moon' ? 0.2 : p.k === 'night' ? 0.8 : 0, k: p.k, under: 1 }, { ...M(p), z: p.z + 0.035 + S * 0.004, cut: thin([sheet, ...wide, ...cuts(q, 'bold', sheet)], e), color: CARD[top], glow: glowing(p), k: p.k });
  }
  return parts;
}

// 2. One black sheet a part, cut like lace, and thin coloured paper behind it that the lamps shine through.
const TISSUE = { gold: '#ffc04d', amber: '#ff9a3c', sea: '#4fe0d0', blue: '#3fa9e8', lilac: '#c79bff', rose: '#ffb9a0', white: '#fff0c8', leaf: '#b8e06a' };
const PANE = { elephant: { skin: 'sea', skin2: 'blue', trunk: 'sea', ear: 'lilac', cloth: 'gold', gold: 'amber', brow: 'gold' }, giraffe: { skin: 'gold', skin2: 'amber', cloth: 'sea' }, horse: { skin: 'white', skin2: 'blue', cloth: 'lilac', mane: 'gold' }, lion: { skin: 'amber', mane: 'gold', gold: 'gold', cloth: 'blue' }, stilts: { cloth: 'white', cloth2: 'lilac', coat: 'gold', coat2: 'gold', lamp: 'gold' }, bear: { skin: 'amber', skin2: 'amber', drum: 'white', cloth: 'sea' }, acrobat: { cloth: 'sea' }, gunman: { coat: 'gold' }, theatre: { frame: 'gold', curtain: 'lilac', moon: 'white', cloud: 'lilac', shell: 'gold', sea: 'blue', sea2: 'sea', sea3: 'leaf', hull: 'amber' }, wheel: { frame: 'gold', cloth: 'sea', gold: 'gold', moon: 'white' }, tent: { cloth: 'amber', cloth2: 'amber', gold: 'gold', lamp: 'gold' }, gate: { cloth: 'sea', cloth2: 'gold', frame: 'gold', moon: 'white' }, tree: { leaf: 'leaf' } };
function shade(name, f) {
  const parts = [], ink = '#0b1218';
  for (const p of f.parts) {
    const S = big(p.l), e = Math.min(0.02, S * 0.006), own = p.holes ?? [], pane = TISSUE[PANE[name]?.[p.k]] ?? null, at = { ...M(p), k: p.k };
    if (p.k === 'eye') { parts.push({ ...at, z: p.z + 0.02, cut: thin([p.l], e), color: TISSUE.white, glow: 1 }); continue; }
    if (p.k === 'lamp') { parts.push({ ...at, cut: thin([p.l], e), color: TISSUE.gold, glow: 1, lamp: [...mid(p.l), S] }); if (p.ribs) parts.push({ ...at, z: p.z + 0.02, cut: thin([p.l, ...cuts(p, 'bold', p.l)], e), color: ink }); continue; }
    if (p.k === 'night') { parts.push({ ...at, cut: thin([p.l], e), color: '#ffb457', glow: 1, lamp: [0, 2.0, 2.6] }); continue; }
    if (name === 'theatre' && /^(moon|cloud|sea|ivory|hull|gold)/.test(p.k) && p.z < -0.1) { const deep = Math.min(1, (p.z + 1.5) / 1.3); parts.push({ ...at, cut: thin([p.l], e), color: p.k === 'moon' ? '#fff2cf' : ['#c96f34', '#8d4a35', '#4a2c36', '#1a1720'][Math.min(3, Math.floor(deep * 4))], glow: p.k === 'moon' ? 1 : 0.55 * (1 - deep) + 0.1 }); continue; }
    if (name === 'tent' && (p.k === 'ivory' || p.k === 'cloth')) { parts.push({ ...at, cut: thin([p.l], e), color: p.k === 'ivory' ? '#ffb24e' : '#a3502a', glow: p.k === 'ivory' ? 0.85 : 0.5, lamp: [0, 3.5, 8] }); continue; }
    const holes = p.plain && !(p.k === 'ivory' && name === 'gate') ? [] : cuts(p, 'lace', p.l), loops = thin([p.l, ...own, ...holes], e);
    if (pane && holes.length) parts.push({ ...at, z: p.z - 0.012, cut: thin([inset(p.l, S * 0.02), ...own], e), color: pane, glow: 1, lamp: [...(p.mid ?? mid(p.l)), S * 0.9] });
    if (pane && p.plain && p.round) { parts.push({ ...at, z: p.z - 0.012, cut: thin([p.l], e), color: ink }, { ...at, cut: thin([move(p.l, ...p.pin.map((v) => v * 0.12), 0, 0.88)], e), color: pane, glow: 0.9, lamp: [...p.pin, p.round] }); continue; }
    parts.push({ ...at, cut: loops, color: ink, glow: 0 });
  }
  return parts;
}

// 3. White paper only. A big part is a box of sheets, each with a smaller opening than the one before, and a lamp behind
// the last; small worlds stand between the sheets. The lamp's gold is the only colour, and the moon's blue outside.
const WHITE = '#f4efe6', world = (m, R, i) => { const [x, y] = m; const hill = (y0, h, k, s) => { const o = [[x - R * 1.7, y - R * 1.6]]; for (let j = 0; j <= 16; j++) { const u = j / 16; o.push([x - R * 1.7 + u * R * 3.4, y + y0 * R + sin(u * PI * k + s) * h * R]); } o.push([x + R * 1.7, y - R * 1.6]); return o; }; return [hill(-0.2, 0.16, 3, i), hill(-0.42, 0.14, 2.4, i + 2)]; };
const pines = (x, y, h) => [[x, y + h], [x - h * 0.16, y + h * 0.62], [x - h * 0.09, y + h * 0.62], [x - h * 0.24, y + h * 0.3], [x - h * 0.14, y + h * 0.3], [x - h * 0.3, y], [x - h * 0.04, y], [x - h * 0.04, y - h * 0.3], [x + h * 0.04, y - h * 0.3], [x + h * 0.04, y], [x + h * 0.3, y], [x + h * 0.14, y + h * 0.3], [x + h * 0.24, y + h * 0.3], [x + h * 0.09, y + h * 0.62], [x + h * 0.16, y + h * 0.62]].reverse();
const tents = (x, y, h) => [[x, y + h], [x - h * 0.12, y + h * 0.8], [x - h * 0.55, y + h * 0.42], [x - h * 0.5, y + h * 0.36], [x - h * 0.48, y - h * 0.3], [x + h * 0.48, y - h * 0.3], [x + h * 0.5, y + h * 0.36], [x + h * 0.55, y + h * 0.42], [x + h * 0.12, y + h * 0.8]].reverse();
function clip(l, frame) { // a shape cut to a frame, roughly: its points drawn in to the frame's middle until they are inside
  const m = mid(frame); return l.map((q) => { let [x, y] = q; for (let i = 0; i < 40 && !within(frame, [x, y]); i++) { x += (m[0] - x) * 0.06; y += (m[1] - y) * 0.06; } return [x, y]; }); }
/** Which part of a figure is the window with a world in it. */
const WINDOW = { elephant: 'cloth', giraffe: 'skin', bear: 'drum', gunman: 'coat', tree: 'leaf' };
function white(name, f) {
  const parts = [];
  for (const p of f.parts) {
    const S = big(p.l), e = Math.min(0.02, S * 0.007), own = p.holes ?? [], at = { ...M(p), k: p.k }, W = (l, z, warm = 0, o = {}) => parts.push({ ...at, z, cut: thin(l, e), color: WHITE, glow: warm, ...o });
    if (p.k === 'eye' || p.k === 'ink') { W([p.l], p.z + 0.03, 0, { color: '#2a4654' }); continue; }
    if (p.k === 'lamp' || p.k === 'night') { W([p.l], p.z, 1, { color: '#ffc55c', lamp: [...mid(p.l), S * (p.k === 'night' ? 0.6 : 0.8)] }); if (p.ribs) W([p.l, ...cuts(p, 'bold', p.l)], p.z + 0.03, 0.5); continue; }
    if (name === 'theatre' && /^(moon|cloud|sea|ivory|hull|gold)/.test(p.k) && p.z < -0.1) { const deep = Math.min(1, (p.z + 1.5) / 1.4); W([p.l], p.z, p.k === 'moon' ? 0.9 : 0.62 * (1 - deep)); continue; }
    if (name === 'tent' && (p.k === 'ivory' || p.k === 'cloth' || p.k === 'cloth2')) { W([p.l], p.z, p.k === 'cloth' || p.k === 'cloth2' ? 0.55 : 0.1, { lamp: [0, 3, 9] }); continue; }
    const c = p.mid ?? mid(p.l), room = gap(p.l, c);
    if (WINDOW[name] === p.k && (p.big || p.k === 'drum')) {
      const rims = [0.2, 0.36, 0.5].map((k) => inset(p.l, room * k)).filter((l) => l.length > 8), d = 0.075; // the deepest sheet stands furthest back, all of them behind the front one
      W([p.l, rims[0], ...cutsRim(p, room)], p.z + d); if (rims[1]) W([inset(p.l, 0.012), rims[1]], p.z + d * 0.4, 0.22); if (rims[2]) W([inset(p.l, 0.02), rims[2]], p.z - d * 0.2, 0.4);
      const R = room * 0.8, [h1, h2] = world(c, R, S * 9), fr = rims[0]; W([clip(h1, fr)], p.z - d * 0.5, 0.55); W([clip(h2, fr)], p.z + d * 0.1, 0.3); if (name === 'tree') W([crescent(c[0] + 0.1 * R, c[1] + 0.42 * R, 0.3 * R, 0.5, 0.45)], p.z - d * 0.8, 1, { color: '#fff7dd' }); for (const [u, h, k] of name === 'tree' ? [[-0.55, 0.6, 0], [-0.2, 0.85, 0], [0.3, 0.6, 0], [0.62, 0.8, 0]] : [[-0.6, 0.55, 0], [0.05, 0.62, 1], [0.62, 0.5, 0]]) W([(k ? tents : pines)(c[0] + u * R, c[1] - 0.22 * R, h * R)], p.z - d * 0.35, 0.36);
      for (const s of ring(c[0], c[1], R * 0.62, 6, (x, y, a, i) => star(x, y + R * 0.1, R * (0.05 + (i % 2) * 0.03), 5), 0.5, PI - 0.5)) W([s], p.z - d * 0.85, 0.05, { color: '#fff7dd', glow: 1 });
      W([inset(p.l, 0.03)], p.z - d, 1, { color: '#ffb648', lamp: [c[0], c[1] - R * 0.1, room * 1.5] }); continue;
    }
    if (p.plain) { W([p.l, ...own], p.z, p.round ? 0.25 : 0); continue; }
    const wide = own.map((h) => inset(h, -0.02)), holes = cuts({ ...p, holes: wide }, 'bold', p.l); if (!holes.length) { W([p.l, ...own], p.z); continue; }
    W([p.l, ...own, ...holes], p.z + 0.03); W([inset(p.l, S * 0.03), ...own], p.z - 0.012, 1, { color: '#ffb648', lamp: [...c, S * 0.8] });
  }
  return parts;
}
/** Round the opening of a white box: a row of small leaves in the rim. */
const cutsRim = (p, room) => { const b = inset(p.l, room * 0.1); return b.length > 8 ? keep(p.l, along(shut(b), Math.round(long(b) / 0.2), (x, y, a) => leaf(x - cos(a) * 0.06, y - sin(a) * 0.06, a, 0.12, 0.04)), 0.012, [inset(p.l, room * 0.2)]) : []; };

export function make(look, name, ...o) { const f = FIGURES[name](...o); for (const p of f.parts) if (!p.plain || look === 3) p.l = fine(p.l, Math.max(0.05, big(p.l) * 0.11)); return { ...f, look, parts: [null, card, shade, white][look](name, f).filter((p) => p.cut.length) }; }
/** For the black look: a great paper screen with a lamp behind it, for a figure to stand dark against. w, h in metres. */
export function screen(w, h, colour, seed = 0) {
  const a = (r, y) => { const o = [[-r, 0]]; for (let i = 0; i <= 18; i++) { const q = PI - (i / 18) * PI; o.push([cos(q) * r, y + sin(q) * r * 0.62]); } o.push([r, 0]); return o.reverse(); }, R = w / 2, y = h - R * 0.62, out = a(R, y), inn = a(R - 0.34, y), c = [0, h * 0.42];
  const hill = (y0, k, s, amp) => { const o = [[-R + 0.2, 0.02]]; for (let i = 0; i <= 26; i++) { const x = -R + 0.2 + ((w - 0.4) * i) / 26; o.push([x, y0 + sin(i * k + s) * amp + sin(i * k * 2.3 + s) * amp * 0.4]); } o.push([R - 0.2, 0.02]); return o.reverse(); };
  const lace = keep(out, [...along(shut(a(R - 0.17, y)), Math.round((h * 2 + w) / 0.22), (x, q, g, i) => (i % 2 ? dot(x, q, 0.045, 7) : diamond(x, q, 0.13, 0.13)))], 0.03, [inn]);
  const T = { color: colour, glow: 1, lamp: [...c, Math.max(w, h) * 0.62] }, tone = (k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(colour.slice(i, i + 2), 16) * k * (i === 1 ? 0.8 : i === 3 ? 0.62 : 0.75)).toString(16).padStart(2, '0')).join('');
  const bush = (x, s, k) => ({ z: -0.34 - k * 0.2, cut: [pines(x, 0.3, s)], color: tone(k ? 0.62 : 0.34), glow: 0.9, k: 'far' });
  const near = (l) => l.map((q) => ({ ...q, z: q.z < -0.22 ? -0.2 + (q.z + 0.2) * 0.5 : q.z })); return { name: 'screen', w, h, parts: near([{ z: -0.9, cut: [a(R - 0.06, y)], ...T, k: 'screen' }, { z: -0.72, cut: [dot(-R * 0.42, h * 0.72, h * 0.12, 22)], color: '#fff6da', glow: 1, k: 'moon', slide: { x: 0, y: 0.12, every: 11 } }, { z: -0.6, cut: [hill(h * 0.26, 0.42, seed, 0.16)], color: tone(0.78), glow: 0.9, k: 'far' }, { z: -0.42, cut: [hill(h * 0.15, 0.6, seed + 2, 0.13)], color: tone(0.5), glow: 0.9, k: 'far' }, bush(-R * 0.72, h * 0.34, 1), bush(-R * 0.5, h * 0.24, 1), bush(R * 0.62, h * 0.4, 0), bush(R * 0.8, h * 0.26, 1), { z: -0.2, cut: [out, inn, ...lace], color: '#0b1218', k: 'frame' }, { z: -0.215, cut: [out, inn], color: TISSUE.gold, glow: 1, k: 'frame' }]) };
}
/** A tuft of cut grass for the edge of the path. */
export function grass(look, seed) { const o = [[-0.5, 0, 1]]; for (let i = 0; i < 5; i++) { const x = -0.36 + i * 0.18, h = [0.26, 0.42, 0.52, 0.38, 0.24][i] * (0.85 + 0.3 * Math.abs(sin(seed * 3.7 + i * 1.9))), t = x * 1.7 + 0.06 * sin(seed + i); o.push([x - 0.075, 0.06, 1], [x - 0.07 + (t - x) * 0.4, h * 0.55], [t, h, 1], [x + 0.08 + (t - x) * 0.5, h * 0.5], [x + 0.075, 0.06, 1]); } o.push([0.5, 0, 1]); const l = smooth(o, 3).reverse(), c = [null, ['teal', 'leaf'], null, null][look]; return { name: 'grass', parts: [{ z: 0, cut: [l], color: c ? CARD[c[0]] : look === 2 ? '#0b1218' : WHITE, k: 'grass' }, { z: 0.1, cut: [l.map(([x, y]) => [-x * 0.92 + 0.08, y * 0.66]).reverse()], color: c ? CARD[c[1]] : look === 2 ? '#0b1218' : WHITE, k: 'grass', swing: { deg: 2.5, every: 3, phase: seed }, pin: [0, 0] }] }; }
export { CARD, TISSUE };
