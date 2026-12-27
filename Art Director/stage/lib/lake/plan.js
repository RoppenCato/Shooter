// Amber Lake: where everything lies, the same for the three looks, so only the look differs. Wade, GD's words of 2026-12-27: the village on the west
// shore, a stone bridge to a small island with a bandstand, a covered bridge to the coopers' island, a long trestle to the brewery's island.
// World metres: x east, z south, the water at y 0. No three.js in here.   Virgil, AD, 2026-12-27.
export const { PI, sin, cos, abs, min, max, floor, hypot, sqrt, atan2 } = Math, TAU = 2 * PI;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const h2 = (a, b) => { let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, z) => { const xi = floor(x), zi = floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), a = h2(xi, zi), b = h2(xi + 1, zi), c = h2(xi, zi + 1), d = h2(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const some = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - floor(s); };

/** The islands: middle, half sizes, how high the middle stands. */
export const ISLES = { fair: [-36, 22, 9.5, 8.5, 1.5], coopers: [0, 8, 15.5, 12.5, 1.7], brewery: [62, -10, 30, 22, 2.6] };
const isle = (x, z, [cx, cz, a, b], k) => { const dx = (x - cx) / a, dz = (z - cz) / b, d = hypot(dx, dz) || 1e-6, w = 1 + 0.16 * (noise(dx * 2.1 / d + k, dz * 2.1 / d + 3) - 0.5) * 2; return (w - d) * min(a, b); };
/** How far inside the land a place lies (metres, about; below 0: in the lake). */
export function inland(x, z) {
  const wob = (noise(x * 0.07 + 3, z * 0.07) - 0.5) * 5 + (noise(x * 0.21, z * 0.21 + 9) - 0.5) * 1.6;
  const west = -60 + 5 * sin(z * 0.055 + 0.6) - x + wob + 26 * sm(-40, -95, z), south = z - (46 + 9 * sin((x + 70) * 0.05) + 14 * sm(5, 70, x)) + wob, bay = max(west, south, min(west, south) + 0) + 5 * sm(-12, 0, min(west, south));
  let s = bay; for (const [i, q] of Object.values(ISLES).entries()) s = max(s, isle(x, z, q, i * 5 + 1));
  if (x > 34 && x < 88 && z < 12.6 && z > -4) s = max(s, 12.6 - z); // the brewery's quay is cut straight
  return s;
}
export const onIsle = (x, z, name, grow = 1) => { const [cx, cz, a, b] = ISLES[name]; return hypot((x - cx) / a, (z - cz) / b) < grow; };
/** The ground's height; the lake's bed too. */
export function ground(x, z) {
  const s = inland(x, z); if (s < 0) return x > 33.5 && x < 89.5 && z > 11.5 && z < 24 ? -2.8 : max(-3.2, s * 0.42);
  let h = 1.05 * sm(-0.2, 2.6, s); if (x < -45 || z > 40) h += min(max(0, s - 2), 60) * 0.1 + 0.5 * noise(x * 0.1, z * 0.1); else for (const n of ['fair', 'coopers', 'brewery']) if (onIsle(x, z, n, 1.4)) h += (ISLES[n][4] - 1.05) * sm(1.5, 8, s);
  if (x > 34 && x < 88 && z < 14 && z > -2 && onIsle(x, z, 'brewery', 1.5)) h = max(h, 1.35);
  if (x > 33.5 && x < 89.5 && z > 11.5 && z < 24) h = min(h, -2.4); // the quay's wall stands here
  return h;
}
/** The paths: middle line, half as wide. */
export const PATHS = [[[[-100, 26], [-88, 22], [-78, 20], [-66, 20], [-58, 20.5]], 2.3], [[[-80, 20], [-76, 32], [-66, 42], [-50, 51], [-34, 55], [-16, 55], [0, 60], [14, 68]], 1.8], [[[-78, 20], [-74, 8], [-71, -8], [-70, -24], [-72, -42]], 1.8], [[[-46, 21], [-36, 22], [-27, 21]], 2.4], [[[-14, 12], [-6, 8.5], [4, 5], [14, 3]], 2.2], [[[34, -3], [44, 4], [60, 6], [78, 5], [86, -4]], 3.2], [[[56, 5], [56, -8]], 3]];
export function pathAt(x, z) { let k = -9; for (const [P, w] of PATHS) for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); k = max(k, w - hypot(x - ax - dx * t, z - az - dz * t)); } return k; }

/** The bridges: from, to, [x, z] on the land's edge, and how high their road lies there. */
export const BRIDGES = { stone: { a: [-59, 20.4], b: [-44.4, 21.4], y: 1.25 }, covered: { a: [-27.4, 20.4], b: [-13.2, 12.6], y: 1.35 }, trestle: { a: [13.8, 2.6], b: [35.5, -3.6], y: 1.75 } };
/** The village: [x, z, which way the front looks (0 south, a quarter turn east), wide, deep, floors, kind, number]. */
export const HOMES = [
  [-70.5, 9.2, 0.12, 8.2, 6.6, 1.5, 'home'], [-63.5, 34.5, PI + 0.35, 11.5, 8, 2, 'inn'], [-66.5, -4.5, PI / 2 - 0.1, 7.6, 6.2, 1.5, 'home'], [-69, -17, PI / 2 + 0.15, 6.8, 6, 2, 'home'], [-66, -30, PI / 2 + 0.1, 8, 6.4, 1.5, 'home'], [-74, -44, PI / 2, 7, 6, 1.5, 'home'],
  [-49.5, 46.5, PI + 0.2, 7.4, 6.4, 1.5, 'bakery'], [-38, 60.5, PI, 7.4, 6.2, 2, 'home'], [-26, 62, PI + 0.05, 7.6, 12.5, 2, 'church'], [-12.5, 62.5, PI - 0.1, 7.2, 6.4, 1.5, 'home'], [0, 68, PI - 0.12, 9.6, 7, 1.5, 'school'], [13, 75, PI - 0.2, 7, 6, 2, 'home'], [-54, 60, PI + 0.4, 7, 6, 2, 'home'], [26, 80, PI - 0.3, 7.5, 6, 1.5, 'home'],
  [-86, 9, 0.05, 7.4, 6.4, 2, 'home'], [-84, 34, PI + 0.1, 8, 6.6, 1.5, 'home'],
  [1.4, 12.6, PI - 0.12, 10.5, 6.6, 1.5, 'cooperage'], [-8.6, 16.6, PI - 0.5, 6.0, 5.2, 1.5, 'home'], [10.6, 12.6, PI + 0.4, 6.0, 5.4, 2, 'home'],
];
/** Where a jetty runs out, from the shore: [x, z, way, long]. */
export const JETTIES = [[-58.2, 4, PI / 2, 9], [-59, -14, PI / 2 + 0.1, 8], [-62, -27, PI / 2, 9], [-55.5, 31, PI / 2 + 0.5, 8], [-20, 51.5, PI, 8], [6, 58, PI, 8], [3, 20, 0, 6], [-44, 48, PI, 6]];
/** The eyes: x, z, yaw (0 north, 90 west), pitch, the floor he stands on. */
export const EYES = { green: [-79.5, 21.2, -86, 1.5, 3.0], shore: [-62.0, 11.6, -93, 3.5, 1.9], quay: [86, 25.4, 36, 12, 1.45], hall: [61.8, -110.6, 9, 8, 1.6], hallstilts: [58.6, -109.6, -14, 11, 1.6] };
