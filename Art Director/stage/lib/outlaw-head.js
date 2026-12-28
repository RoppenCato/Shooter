// A man's head, sculpted and painted. The sculpt is one closed shape made of soft blends (a distance to the surface at
// any place), like the studio's hand; the skin is a net of points thrown onto it from the middle of the head, close
// together at the eyes, the nose and the mouth, wide at the back. The picture is painted by where on the face a spot
// lies: brows, lids, eyes, creases, stubble, each a flat shape with a firm edge.
//   headShape(o)          the distance in mm; the origin under the chin, y up, the face towards +z, his left is +x
//   headSkin(o)           the net as a geometry in metres, its uv covering the picture once
//   headPicture(o)        the picture as a canvas
// o: the man (see MEN).   Virgil, AD, 2026-12-24.
import * as THREE from 'three';

const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
function ball(x, y, z, c, r) { x = (x - c[0]) / r[0]; y = (y - c[1]) / r[1]; z = (z - c[2]) / r[2]; const k = Math.hypot(x, y, z), g = Math.hypot(x / r[0], y / r[1], z / r[2]); return g < 1e-9 ? -Math.min(...r) : (k * (k - 1)) / g; }
function cone(x, y, z, a, b, ra, rb) { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], qx = x - a[0], qy = y - a[1], qz = z - a[2], t = Math.min(1, Math.max(0, (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(qx - bx * t, qy - by * t, qz - bz * t) - (ra + (rb - ra) * t); }

export const MEN = {
  // the man of the portrait: broad, weathered, a nose broken once
  portrait: { wide: 0.95, jaw: 1, cheek: 0.55, nose: 1, noseLong: 0, bent: 2.4, brow: 1.15, chin: 1, squint: 0.70, gaunt: 0, muzzle: 1 },
  // the lean one: long, hollow, a hooked nose
  lean: { wide: 0.88, jaw: 0.8, cheek: 1, nose: 1.12, noseLong: 7, bent: -2, brow: 1.25, chin: 0.9, squint: 0.5, gaunt: 1, muzzle: 0.9 },
};

export function headShape(o) {
  const w = o.wide;
  return (X, y, z) => {
    const x0 = X - o.bent * Math.exp(-(((y - 100) / 22) ** 2)) * (z > 60 ? 1 : 0), ax = Math.abs(X) / w, nx = Math.abs(x0);
    let d = ball(ax, y, z, [0, 152, -14], [75, 80, 93]); // the skull
    d = smin(d, ball(ax, y, z, [0, 104, 30], [57, 74, 55]), 16); // the block of the face
    d = smin(d, cone(ax, y, z, [55 * o.jaw, 50, 0], [17, 10, 62], 15, 15), 20); // the jaw to the chin
    d = smin(d, cone(ax, y, z, [55 * o.jaw, 50, 0], [60, 104, -8], 15, 13), 18);
    d = smin(d, ball(ax, y, z, [0, 12, 70], [20 * o.chin, 15, 15]), 11); // the chin
    d = smin(d, ball(ax, y, z, [0, 50, 66], [30, 27, 24 * o.muzzle]), 14); // the mouth's round
    d = smin(d, cone(ax, y, z, [63, 103, 18], [35, 95, 66], 10, 11), 12); // the cheekbone
    d = smax(d, -ball(ax, y, z, [58, 60, 58], [17, 27, 19]), 6 + 14 * (1 - o.cheek * 0.5) + (o.gaunt ? 0 : 6)); // the hollow under it
    d = smax(d, -ball(ax, y, z, [70, 140, 52], [11, 22, 22]), 14); // the temple
    d = smax(d, -ball(ax, y, z, [32, 115.5, 90], [18.5, 11.5, 14]), 9); // the socket
    d = smin(d, cone(ax, y, z, [49, 128, 58], [13, 131, 79], 7.5, 7.6 * o.brow), 8); // the brow
    // the lids over the ball of the eye, drawn down at the outer corner
    { const e = Math.hypot(ax - 31.5, y - 115, z - 61.5) - 14.2, open = o.squint * 4.6, low = y - 113.4 + 0.05 * (ax - 31), slit = Math.abs(low) - open * Math.sqrt(Math.max(0, 1 - ((ax - 31) / 14.5) ** 2));
      d = smin(d, e, 3.2); d = smax(d, -Math.max(slit, Math.hypot(ax - 31.5, y - 115, z - 61.5) - 17, 12.4 - Math.hypot(ax - 31.5, y - 115, z - 61.5) + 0), 0.8);
      d = smin(d, cone(ax, y, z, [17.5, 120.8, 73.5], [33, 122.6, 77.5], 2.2, 3.0), 3); d = smin(d, cone(ax, y, z, [33, 122.6, 77.5], [47, 116.5, 65], 3.0, 2.6), 3); // the fold of the upper lid
      d = smin(d, cone(ax, y, z, [20, 105.5, 74], [42, 104, 69], 2.2, 2.4), 5); } // the bag under it
    // the nose: the bridge, the hump, the ball, the wings, the wall down to the lip
    const L = o.noseLong, N = o.nose;
    let n = cone(nx, y, z, [0, 128, 77], [0, 104, 92 * 1], 6.2, 7 * N);
    n = smin(n, cone(nx, y, z, [0, 104, 92], [0, 82 - L, 104 + 1 * L * 0.4], 7 * N, 8.6 * N), 5);
    n = smin(n, ball(nx, y, z, [0, 80.5 - L, 103.5 + L * 0.2], [10 * N, 8.6, 9.4]), 4);
    n = smin(n, ball(nx, y, z, [11.4 * N, 77.5 - L * 0.5, 91], [6.4, 7.0, 10]), 4.5);
    n = smin(n, cone(nx, y, z, [7, 116, 76], [15 * N, 82, 82], 5, 6.5), 9);
    n = smax(n, -ball(nx, y, z, [6.4, 70.5 - L * 0.6, 95], [3.6, 3.6, 6]), 2);
    d = smin(d, n, 6);
    // the lips; the groove over them
    d = smin(d, cone(ax, y, z, [0, 49.5, 88.5], [21, 46, 79], 4.4, 2.6), 3);
    d = smin(d, cone(ax, y, z, [0, 40.5, 87], [18, 43, 80], 5.2, 2.8), 3);
    d = smax(d, -cone(ax, y, z, [0, 45.2, 95], [23, 44.6, 84], 1.6, 1.4), 1.8);
    d = smax(d, -ball(ax, y, z, [0, 30, 93], [15, 5, 7]), 6);
    // the fold from the wing of the nose past the mouth
    d = smax(d, -cone(ax, y, z, [17, 80, 90], [31, 48, 84], 1.6, 2.2), 6);
    d = smin(d, ball(ax, y, z, [29, 82, 73], [17, 20, 14.5]), 12);
    if (o.gaunt) { d = smax(d, -ball(ax, y, z, [50, 66, 66], [15, 24, 20]), 13); d = smax(d, -ball(ax, y, z, [67, 135, 56], [11, 20, 22]), 12); }
    return d;
  };
}

// The net: how far round (degrees from the front, his left positive) and how far up or down each line of it lies,
// seen from a place in the middle of the head at the height of the eyes.
const MID = [0, 110, 4];
const ROUND = [0, 3.4, 7.4, 11.4, 15, 19, 23.2, 27.6, 32.4, 38.5, 47, 59, 76, 100, 135];
const TALL = [44, 30, 20, 14.4, 10.2, 7.2, 4.8, 2.6, 0.2, -2.6, -6, -10, -14, -17.8, -21.4, -25, -29, -33.4, -37, -40.4, -45, -51, -58, -67, -78];
const cols = [...ROUND.slice(1).map((a) => -a).reverse(), ...ROUND, 180].concat(); // from his right round to the back

function throwOn(f, az, el) {
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, dir = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const at = (t) => [MID[0] + dir[0] * t, MID[1] + dir[1] * t, MID[2] + dir[2] * t];
  let t = 190; for (let i = 0; i < 90; i++) { const d = f(...at(t)); if (d < 0.02) break; t -= Math.max(0.05, d * 0.8); if (t < 5) break; }
  return at(t);
}
export function facing(f, p, e = 0.6) { const n = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)], l = Math.hypot(...n) || 1; return n.map((v) => v / l); }

export function headSkin(o, size = 1) {
  const f = headShape(o), C = [-180, ...cols], W = C.length, H = TALL.length, pos = [], nor = [], uv = [], idx = [];
  TALL.forEach((el, i) => C.forEach((az, j) => {
    const p = throwOn(f, az, el), eye = Math.abs(Math.abs(az) - 23) < 13 && Math.abs(el) < 7, n = facing(f, p, eye ? 1.4 : Math.abs(az) < 14 && el < -6 && el > -27 ? 2 : 4.5);
    pos.push(p[0] * 0.001 * size, p[1] * 0.001 * size, p[2] * 0.001 * size); nor.push(...n); uv.push(j / (W - 1), 1 - i / (H - 1));
  }));
  for (let i = 0; i < H - 1; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

// --------------------------------------------------------------------------------------------------- the picture
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const mix = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), l = (a, b, t) => a + (b - a) * t; return l(l(h2(X, Y), h2(X + 1, Y), u), l(h2(X, Y + 1), h2(X + 1, Y + 1), u), v); };
/** How far a spot is from a stroke whose width runs from w0 over its middle's w1 to w2: below 0 inside it. */
function stroke(x, y, pts, w0, w1, w2) {
  let best = 1e9, total = 0; const len = []; for (let i = 0; i < pts.length - 1; i++) { len.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])); total += len[i]; }
  let s = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], bx = pts[i + 1][0] - ax, by = pts[i + 1][1] - ay, t = Math.min(1, Math.max(0, ((x - ax) * bx + (y - ay) * by) / (len[i] * len[i]))), k = (s + t * len[i]) / total;
    const w = k < 0.5 ? w0 + (w1 - w0) * Math.sin(k * Math.PI) : w2 + (w1 - w2) * Math.sin(k * Math.PI);
    best = Math.min(best, Math.hypot(x - ax - bx * t, y - ay - by * t) - w); s += len[i];
  }
  return best;
}

export const SKIN = {
  portrait: { base: '#8a7262', light: '#998171', warm: '#86635a', dark: '#6b4a45', line: '#472c2c', lip: '#7c5150', stubble: '#6b5f5c', hair: '#2b2020', white: '#b5b1a4', iris: '#3b5560', pupil: '#120c10' },
  lean: { base: '#896a5a', light: '#997a69', warm: '#80564b', dark: '#5f423f', line: '#3e2828', lip: '#724a48', stubble: '#77716c', hair: '#6d6a64', white: '#b2afa4', iris: '#6f7f7a', pupil: '#120c10' },
};

/** The colour at a place on the head (mm). */
export function faceColour(o, S, p, n) {
  const C = {}; for (const k of Object.keys(S)) C[k] = hex(S[k]);
  const [X, y, z] = p, side = X < 0 ? -1 : 1, x = Math.abs(X) / o.wide, front = z > 20 ? 1 : 0, wob = noise(X * 0.16 + 9, y * 0.16) - 0.5, fine = noise(X * 0.7 + 3, y * 0.7) - 0.5;
  let c = C.base;
  const lay = (d, to, a = 1, soft = 0.45) => { const w = Math.min(1, Math.max(0, 0.5 - d / (2 * soft))) * a; if (w > 0) c = mix(c, to, w); };
  if (front) {
    if (o.clown) c = mix(C.base, C.light, y > 96 ? 0.5 : 0);
    lay(stroke(X, y, [[-30, 165], [0, 168], [30, 165]], 9, 16, 9) + wob * 6, C.light, 0.8); // the brow bone catches the sun
    lay(Math.hypot((x - 44) / 1.5, (y - 88 + (x - 44) * 0.25)) - 12 + wob * 7, C.warm, 0.75); // burnt cheeks, a burnt nose
    lay(Math.hypot((X - o.bent * 0.3) / 0.95, (y - 86 + o.noseLong) / 1.25) - 11 + wob * 4, C.warm, 0.7);
    lay(stroke(X - o.bent, y, [[0, 122], [0, 92]], 1.6, 3.2, 2.0), C.light, 0.9);
    if (o.hollow) { lay(Math.hypot((x - 31) / 1.35, (y - 112) / 1.05) - 15 + wob * 3, C.dark, 0.85 * o.hollow, 2.5); lay(stroke(x, y, [[55, 92], [51, 70], [42, 50]], 1, 8, 1) + wob * 3, C.dark, 0.7 * o.hollow, 2); } // one who has not slept in years: the sockets, the hollow of the cheek
    // the shape of the socket: darker over the lid, in to the nose
    lay(stroke(x, y, [[14, 118], [20, 124], [33, 126], [46, 121]], 2, 3.6, 1.2), C.dark, 0.75);
    lay(stroke(x, y, [[17, 109], [26, 103.5], [38, 104], [46, 109]], 0.6, 1.5, 0.3), C.dark, 0.8); // the bag
    if (o.clown) lay(Math.abs(x - 31) / 1 - 12.5 * Math.max(0, 1 - Math.abs(y - 113) / 40) ** 0.8, C.mark, 1, 0.3); // a clown's: a long black diamond over each eye
    // the eye: the white, the ring, the pupil, a glint; then the lash line over it, heavy
    const open = o.squint * 4.6, mid = 113.4 - 0.05 * (x - 31), eye = Math.max(Math.abs(y - mid) - (open + 0.5) * Math.sqrt(Math.max(0, 1 - ((x - 31.2) / 14) ** 2)), Math.abs(x - 31.2) - 13.6);
    lay(eye, C.white, 1, 0.25);
    if (eye < 0.4) { const gx = X - side * 31 * o.wide, r = Math.hypot(gx, y - mid - 0.6); lay(Math.max(r - 5.3, eye), C.iris, 1, 0.25); lay(Math.max(Math.abs(r - 5.3) - 0.45, eye), C.pupil, 0.9, 0.2); lay(Math.max(r - 2.5, eye), C.pupil, 1, 0.25); lay(Math.max(Math.hypot(gx + 1.9, y - mid - 1.6) - 0.85, eye), [1, 0.97, 0.9], 1, 0.2); lay(Math.max(-(y - mid - open * 0.45), eye), C.line, 0.55, 0.3); }
    lay(stroke(x, y, [[16.0, mid - 2.0], [22, mid + open * 0.72], [31, mid + open + 0.3], [40, mid + open * 0.86], [47.5, mid - 0.6]], 0.6, 1.7, 0.9), C.line, 1, 0.25);
    lay(stroke(x, y, [[19, mid - open * 0.7], [31, mid - open - 0.5], [44, mid - open * 0.5]], 0.25, 0.65, 0.25), C.line, 0.85, 0.25);
    lay(stroke(x, y, [[17.5, 118.5], [26, 121.4], [36, 121.4], [46, 116.5]], 0.3, 0.7, 0.3), C.line, 0.7, 0.3); // the fold of the lid
    // the brows: a flat wedge of hair, hung low over the nose
    if (!o.clown) lay(stroke(x, y, [[9.5, 123.5], [21, 129.5], [36, 133.0], [51, 125.5]], 3.8, 4.2 * o.brow, 0.4) + fine * 1.6, C.hair, 1, 0.3);
    // lines: between the brows, across the forehead, at the corner of the eye, from the nose to the mouth, over the cheek
    lay(stroke(x, y, [[5.5, 127], [6.8, 137], [5.2, 146]], 0.2, 0.9, 0.1), C.line, 0.8, 0.3);
    for (const [Y, w, k] of [[152, 34, 0.7], [161, 40, 0.65], [170, 30, 0.5]]) lay(stroke(X, y, [[-w, Y - 3], [-w * 0.4, Y + 1.4], [w * 0.1, Y], [w * 0.5, Y + 1.6], [w, Y - 3]], 0.1, k, 0.1), C.line, 0.6, 0.3);
    for (const [a, b] of [[7, 5], [10, 0.5], [9, -4.5]]) lay(stroke(x, y, [[48.5, 113 + b * 0.25], [48.5 + a, 113 + b]], 0.5, 0.5, 0.05), C.line, 0.7, 0.25);
    lay(stroke(x, y, [[15, 84 - o.noseLong * 0.5], [22, 74], [28, 60], [30, 47]], 0.6, 1.5, 0.2), C.line, 0.75, 0.35);
    lay(stroke(x, y, [[47, 82], [46, 66], [42, 52]], 0.1, 0.9 + o.gaunt * 0.7, 0.1), C.dark, 0.9, 0.35);
    // the nose: its wing's edge, the dark of the nostril
    const L = o.noseLong; lay(stroke(x, y, [[13, 84 - L * 0.5], [17.6, 79 - L * 0.5], [16.6, 72.5 - L * 0.5]], 0.2, 0.9, 0.5), C.line, 0.8, 0.3);
    lay(Math.hypot((x - 7.4) / 1.35, y - 71.6 + L * 0.6) - 2.7, C.line, z > 80 ? 1 : 0, 0.3);
    // the mouth
    lay(Math.max(Math.abs(y - 45.5 + (x / 22) ** 2 * 1.6) - 6.2 * Math.sqrt(Math.max(0, 1 - (x / 24) ** 2)), x - 24), C.lip, 0.9, 0.4);
    lay(stroke(X, y, [[-25, 43.2], [-10, 45.6], [0, 44.8], [10, 45.6], [25, 42.6]], 0.7, 1.0, 0.7), C.line, 1, 0.3);
  }
  if (front && o.clown) { // the paint: round cheeks, a mouth from one cheek to the other with all its teeth, high thin brows
    lay(Math.hypot(x - 55, (y - 79) * 0.95) - 11 + fine, C.red, 1, 0.4);
    lay(stroke(X, y, [[-55, 78], [-37, 53], [0, 41], [37, 53], [55, 78]], 2.6, 14.5, 2.6), C.mark, 1, 0.3);
    lay(stroke(X, y, [[-54, 77], [-36, 53], [0, 41], [36, 53], [54, 77]], 1.8, 12.6, 1.8), C.red, 1, 0.3);
    const teeth = stroke(X, y, [[-45, 65], [-30, 51], [0, 42.5], [30, 51], [45, 65]], 0.4, 6.4, 0.4); lay(teeth, C.teeth, 1, 0.3); lay(Math.max(teeth, Math.min(Math.abs(((X + 400) % 8.4) - 4.2) - 0.55, Math.abs(y - 42.5 - (X / 30) ** 2 * 8.5) - 0.6)), C.mark, 1, 0.25);
    lay(stroke(x, y, [[13, 149], [27, 161], [45, 156], [55, 141]], 1.4, 2.8, 0.4), C.mark, 1, 0.3);
  }
  // stubble: from the ear down along the jaw, over the lip; its edge is ragged
  { const top = x < 26 ? 70 : 70 - (x - 26) * 0.55 + Math.max(0, x - 52) * 2.4, lip = Math.max(Math.abs(y - 45.4) - 7.4, x - 26);
    const d = Math.max(y - top - wob * 5 - fine * 2, 4 - lip * 1 - 3); if (z > -10) { const w = Math.min(1, Math.max(0, 0.5 - d / 1.2)); c = mix(c, C.stubble, w * 0.62); if (w > 0.5 && h2(Math.round(X * 1.1), Math.round(y * 1.1)) > 0.62) c = mix(c, C.hair, 0.22); } }
  // hair: the temples, the back of the head
  { const edge = Math.max(118 - y + (z > 18 ? 0 : 26) * 0 , -(x - 52 + Math.max(0, z) * 0.1)); const hair = z < 6 ? Math.max(70 - y, -1) : Math.max(94 - y - 0, z - 26 + wob * 6 - (y > 140 ? (y - 140) * 0.55 : 0), 0 * edge); lay(hair + fine * 1.5, C.hair, 1, 0.5); lay(Math.max(z - 24 + wob * 3, 78 - y, z < 6 ? 9 : -1, y - 100), C.hair, 1, 0.5); }
  lay(-(y + 4) - 0 * n[1], C.dark, 0.5, 3); // under the chin
  return c;
}

/** The picture of the head, one square. */
export function headPicture(o, S, size = 1024) {
  const f = headShape(o), C = [-180, ...cols], W = C.length, H = TALL.length, cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d'), im = g.createImageData(size, size);
  // the net's points once more, twice as close each way, and between them a straight walk
  const K = 3, gw = (W - 1) * K + 1, gh = (H - 1) * K + 1, P = [];
  const read = (A, k) => { const i = Math.min(A.length - 2, Math.floor(k / K)), t = k / K - i; return A[i] + (A[i + 1] - A[i]) * t; };
  for (let i = 0; i < gh; i++) for (let j = 0; j < gw; j++) P.push(throwOn(f, read(C, j), read(TALL, i)));
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const a = ((px + 0.5) / size) * (gw - 1), b = ((py + 0.5) / size) * (gh - 1), j = Math.min(gw - 2, Math.floor(a)), i = Math.min(gh - 2, Math.floor(b)), u = a - j, v = b - i;
    const A = P[i * gw + j], B = P[i * gw + j + 1], D = P[(i + 1) * gw + j], E = P[(i + 1) * gw + j + 1], p = [0, 1, 2].map((k) => (A[k] * (1 - u) + B[k] * u) * (1 - v) + (D[k] * (1 - u) + E[k] * u) * v);
    const c = faceColour(o, S, p, [0, 0, 1]), q = (py * size + px) * 4; im.data[q] = c[0] * 255; im.data[q + 1] = c[1] * 255; im.data[q + 2] = c[2] * 255; im.data[q + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return cv;
}

/** An ear: a shell with a rim, set on the side of the head. side: 1 his left, -1 his right. */
export function ear(o, side, size = 1) {
  const line = [[2, 30], [10, 33], [18, 29], [21, 19], [18, 7], [11, -6], [6, -15], [0, -17], [-3, -8], [-3, 8], [-2, 20]], n = line.length, pos = [], idx = [];
  const x0 = 66 * o.wide * 0.98, put = (back, up, out) => pos.push(side * (x0 + out + back * 0.28) * 0.001 * size, (100 + up) * 0.001 * size, (4 - back) * 0.001 * size);
  line.forEach(([b, u]) => put(b, u, -2)); line.forEach(([b, u]) => put(b * 1.05, u * 1.03, 9)); line.forEach(([b, u]) => put(8 + (b - 8) * 0.72, 7 + (u - 7) * 0.74, 7)); put(8, 6, 1);
  const q = (a, b, c) => { if (side > 0) idx.push(a, b, c); else idx.push(a, c, b); };
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + ((i + 1) % n); q(a, b, a + n); q(b, b + n, a + n); }
  for (let i = 0; i < n; i++) q(2 * n + i, 2 * n + ((i + 1) % n), 3 * n);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** The head (or a cloth over it, `off` mm out) as rows of places in metres, for hard planes: rounds in degrees from his right to his left; tall(i, az) degrees. */
export function headNet(o, rounds, rows, tall, off = 0) {
  const f = headShape(o), g = off ? (x, y, z) => f(x, y, z) - off : f;
  return Array.from({ length: rows }, (_, i) => rounds.map((az) => { const p = throwOn(g, az, tall(i, az)); return new THREE.Vector3(p[0] * 0.001, p[1] * 0.001, p[2] * 0.001); }));
}
/** Where a look from the front at (x, y) mm meets the face; for the cut shapes of brows and eyes. */
export function onFace(o, x, y, off = 0) { const f = headShape(o); let z = 150; for (let i = 0; i < 80; i++) { const d = f(x, y, z) - off; if (d < 0.02) break; z -= Math.max(0.05, d * 0.8); } return new THREE.Vector3(x * 0.001, y * 0.001, z * 0.001); }
