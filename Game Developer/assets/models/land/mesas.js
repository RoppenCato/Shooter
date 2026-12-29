// The mesas on the horizon: table mountains, buttes and lone spires round the town, far off. They stand where the game set its own down, with their size; the shape and
// the paint are new: buttressed walls in beds of rose and ochre over a skirt of fallen rock, one side in the sun, the other violet, and the air before them painted in
// with their distance. The light is laid once, when they are built, so they cost no more than their triangles.
//   mesh = carveMesas(mesh, SKIES[level.sky]);      `mesh`: the plain one of buildMesas, whose places are read       Virgil, AD, 2026-12-29.
import * as T from 'three';
const { sin, cos, min, max, abs, PI, floor, hypot } = Math, PER = 190; // triangles of one plain mesa
const luck = (a, b, s = 0) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(s + 11, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const lerp = (a, b, t) => a + (b - a) * t, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), smooth = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The hour's colours: the beds in the sun, the same in the shade, the skirt, and the air far off (thin over them, thick at their feet). */
const HOURS = {
  day: { sun: ['#e0a07c', '#c67f69', '#efc79c', '#d28e72'], shade: ['#8b6f7e', '#765f74', '#a38a8c', '#806778'], skirt: ['#d6a67e', '#93808a'], air: '#a9b3bb', foot: '#d3c7ac', thin: 0.2, thick: 0.62 },
  noon: { sun: ['#eab38c', '#d6937a', '#f4d6b0', '#dfa283'], shade: ['#9c8794', '#89758a', '#b4a0a4', '#927c8c'], skirt: ['#e3bb92', '#a7969f'], air: '#b4c6d6', foot: '#cfd8cc', thin: 0.22, thick: 0.62 },
  dusk: { sun: ['#e08d74', '#c87468', '#f0b088', '#d27f6e'], shade: ['#7d6390', '#6c5785', '#917698', '#745d8a'], skirt: ['#cf8f7c', '#7f6a94'], air: '#a98da6', foot: '#dba794', thin: 0.2, thick: 0.62 },
  night: { sun: ['#4f7d8c', '#436d7f', '#64929c', '#487486'], shade: ['#1f4358', '#1a3b50', '#28506a', '#1d3f55'], skirt: ['#3f6b78', '#1c4154'], air: '#1a5562', foot: '#1b5a64', thin: 0.3, thick: 0.75 },
};
const hourOf = (sky) => { const b = sky?.name && /night/i.test(sky.name) ? 'night' : null; if (b) return b; const s = sky?.sun ?? {}, [r, g, bl] = hex(s.color ?? '#ffffff'); return bl > r ? 'night' : (s.height ?? 30) > 38 ? 'noon' : (s.height ?? 30) < 12 ? 'dusk' : 'day'; };

export function carveMesas(plain, sky) {
  const H = Object.fromEntries(Object.entries(HOURS[hourOf(sky)]).map(([k, v]) => [k, Array.isArray(v) ? v.map(hex) : typeof v === 'string' ? hex(v) : v])), P = plain.geometry.attributes.position, pos = [], col = [], e = ((sky?.sun?.height ?? 30) * PI) / 180, a = ((sky?.sun?.azimuth ?? 240) * PI) / 180, sun = [sin(a) * cos(e), sin(e), -cos(a) * cos(e)], c0 = new T.Color();
  /** One flat face, painted: k the bed, y0 and h: the foot and the height of its mountain, far 0 to 1. */
  const face = (p, q, r, bed, y0, h, far) => { const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n); if (l < 1e-6) return; const d = (n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) / l, t = floor(smooth(-0.12, 0.62, d) * 3.99) / 3; // three steps of light, as everywhere
    const paint = bed < 0 ? mix(H.skirt[1], H.skirt[0], t) : mix(H.shade[bed % 4], H.sun[bed % 4], t); for (const w of [p, q, r]) { const s = max(0, min(1, (w[1] - y0) / h)), k = lerp(H.thick, H.thin, s ** 0.6), air = mix(H.foot, H.air, smooth(0.0, 0.5, s)); pos.push(w[0], w[1], w[2]); c0.setRGB(...mix(paint, air, min(0.9, k * (0.7 + 0.6 * far))), T.SRGBColorSpace); col.push(c0.r, c0.g, c0.b); } };
  /** One mountain: rings of its outline from the ground to the top. */
  const mountain = (cx, cz, y0, h, rx, rz, seed, far, n, slim) => {
    const teeth = 3 + floor(luck(seed, 1) * 4), rim = Array.from({ length: n }, (_, j) => { const w = (j / n) * 2 * PI, g = 1 + 0.13 * sin(w * 2 + 6 * luck(seed, 2)) + 0.1 * sin(w * teeth + 6 * luck(seed, 3)), notch = j % 3 === 1 ? 0.86 + 0.1 * luck(seed, j, 4) : 0.99 + 0.06 * luck(seed, j, 5); return [w + 0.18 * (luck(seed, j, 6) - 0.5), g, notch]; }), skirt = slim ? 0.3 : 0.36 + 0.1 * luck(seed, 7), tops = (j) => 1 + 0.035 * (luck(seed, floor(j / 4), 8) - 0.5);
    const rings = [[1.95, 0, 0.2, -1], [1.42, skirt * 0.45, 0.5, -1], [1.08, skirt, 1, -1], [1.0, skirt + 0.02, 1, 0], [0.97, lerp(skirt, 1, 0.34), 1, 1], [0.985, lerp(skirt, 1, 0.38), 1, 2], [0.95, lerp(skirt, 1, 0.52), 1, 3], [0.89, lerp(skirt, 1, 0.56), 1, 0], [0.86, lerp(skirt, 1, 0.86), 1, 1], [0.875, lerp(skirt, 1, 0.9), 1, 2], [0.85, 1, 1, 2]];
    const at = ([k, y, deep], j, top) => { const [w, g, notch] = rim[j % n], r = k * g * lerp(1, notch, deep * (top ? 0.75 : 1)); return [cx + cos(w) * rx * r, y0 + h * y * (y > 0.8 ? tops(j % n) : 1), cz + sin(w) * rz * r]; };
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const A = at(rings[i], j), B = at(rings[i], j + 1), D = at(rings[i + 1], j), E = at(rings[i + 1], j + 1), bed = rings[i + 1][3]; face(A, D, B, bed, y0, h, far); face(B, D, E, bed, y0, h, far); }
    const L = rings[rings.length - 1], C = [cx, y0 + h * 1.0, cz]; for (let j = 0; j < n; j++) face(C, at(L, j + 1), at(L, j), 2, y0, h, far);
  };
  for (let i = 0; i < P.count / 3 / PER; i++) { // where the plain ones stand: from their outline and their highest point
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9; for (let j = i * PER * 3; j < (i + 1) * PER * 3; j++) { const x = P.getX(j), y = P.getY(j), z = P.getZ(j); y0 = min(y0, y); y1 = max(y1, y); x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, z); z1 = max(z1, z); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, d = hypot(cx, cz), far = smooth(280, 950, d), kind = luck(i, 21), rx = (x1 - x0) / 3.6, rz = (z1 - z0) / 3.6, h = (y1 - y0) * lerp(1.0, 1.18, luck(i, 22)), size = min(rx, rz);
    if (kind < 0.3) { mountain(cx, cz, y0, h * 1.12, size * 0.62, size * 0.56, i * 31, far, 18, true); mountain(cx + size * 1.5, cz + size * 0.5, y0, h * 0.86, size * 0.3, size * 0.3, i * 31 + 5, far, 12, true); if (kind < 0.14) mountain(cx - size * 1.25, cz - size * 0.7, y0, h * 1.02, size * 0.15, size * 0.17, i * 31 + 9, far, 9, true); } // a butte with its spires
    else { mountain(cx, cz, y0, h, rx, rz, i * 31, far, 26, false); if (kind > 0.72) mountain(cx + rx * 1.35, cz - rz * 0.4, y0, h * 0.8, size * 0.2, size * 0.18, i * 31 + 3, far, 10, true); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeBoundingSphere(); g.computeBoundingBox();
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false })); mesh.name = plain.name; plain.geometry.dispose(); plain.material.dispose(); return mesh;
}
