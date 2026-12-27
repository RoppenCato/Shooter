// Small helpers the lake's files share: even noise, a number that is always the same for the same place, smooth steps.   Virgil, AD, 2026-12-27.
export const { PI, sin, cos, abs, min, max, floor, hypot, sqrt, atan2, acos } = Math, TAU = 2 * PI;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const h2 = (a, b) => { let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, z) => { const xi = floor(x), zi = floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), a = h2(xi, zi), b = h2(xi + 1, zi), c = h2(xi, zi + 1), d = h2(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const some = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - floor(s); };
export const pick = (list, a, b = 0) => list[floor(some(a, b) * list.length) % list.length];
