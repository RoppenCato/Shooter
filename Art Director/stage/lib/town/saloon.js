// The saloon of Bitter Wells: what its room has that no other room has. The walls, the porch and the windows are the houses' own hand (houses\shell.js);
// here are the long bar and the carved back bar with its glass, the wheel of lamps, the wheel of fortune, the stove, the kegs.
// In the saloon's own metres: the front looks to +z (in the town: east), its floor is at F.                                     Virgil, AD, 2026-12-27.
import { dim } from '../houses/mesh.js';
import { glow, wheel, skull, some, pick, lerp, sin, cos, PI, TAU, abs, min, max, IRON } from '../ranch/bits.js';
import { cut } from '../houses/layers.js';

export const F = 0.3, H = 3.6, BAR = [-5.5, -4.5, 3.5, -3.5], SHELF = [-5, -5.78, 2, -5.28], TOP = 1.1;
export const HIGH = [-4.35, 1.35], STOVE = [7.15, -5.2], PIANO = [-6.8, 4];
export const LAMPS = [[-1.0, 2.75, 1.2, 1.5], [-3.2, 2.7, -3.9, 0.8], [1.4, 2.7, -3.9, 0.8], [-6.7, 2.45, 2.6, 0.6], [6.4, 2.45, 2.9, 0.6]];
const WAL = '#6d4630', MID = '#87583a', OAK = '#b98550', BRASS = '#d0a552', CREAM = '#eadcb9', TEAL = '#3f6f73', w = (tint, o = {}) => ({ tint, ...o });

/** A panel with a frame round a raised field, on a face at z looking to +z. */
function panel(m, a, b, y0, y1, z, t) { m.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], 'wood', w(dim(t, 0.82), { edge: true })); const k = 0.075; m.box(a + k, y0 + k, z, b - k, y1 - k, z + 0.022, 'wood', w(dim(t, 1.12), { faces: 'sewud' })); }
/** A half column with a foot and a head. */
function column(m, x, y0, y1, z, r, t) { m.box(x - r * 1.25, y0, z, x + r * 1.25, y0 + 0.13, z + r * 1.2, 'wood', w(t, { faces: 'sewud' })); m.lathe(x, y0 + 0.13, z + r * 0.35, [[r, 0], [r * 0.8, 0.05], [r * 0.72, (y1 - y0) * 0.5], [r * 0.66, y1 - y0 - 0.34], [r * 0.95, y1 - y0 - 0.28]], 9, 'wood', { tint: dim(t, 1.15) }); m.box(x - r * 1.3, y1 - 0.15, z, x + r * 1.3, y1, z + r * 1.35, 'wood', w(dim(t, 1.1), { faces: 'sewud' })); }

function bar(m) {
  const [x0, z0, x1, z1] = BAR, n = 9, g = (x1 - x0) / n; m.push(0, F, 0);
  m.box(x0 + 0.02, 0, z0 + 0.06, x1 - 0.02, 1.02, z1 - 0.1, 'wood', w(MID, { faces: 'ew', split: 0.7 })); m.box(x0, 0, z1 - 0.12, x1, 0.13, z1 - 0.05, 'wood', w(WAL, { faces: 'sewu', split: 0.9 })); m.box(x0, 0.93, z1 - 0.12, x1, 1.03, z1 - 0.04, 'wood', w(WAL, { faces: 'sewd', split: 0.9 }));
  for (let i = 0; i < n; i++) panel(m, x0 + g * i + 0.05, x0 + g * (i + 1) - 0.05, 0.13, 0.93, z1 - 0.1, MID); for (let i = 0; i <= n; i++) { const x = max(x0 + 0.06, min(x1 - 0.06, x0 + g * i)); m.box(x - 0.055, 0.13, z1 - 0.1, x + 0.055, 0.93, z1 - 0.055, 'wood', w(WAL, { grain: 'y', faces: 'sew' })); }
  // the top: oak, worn pale down the middle, a round edge where the elbows lie
  for (let i = 0; i < 9; i++) { const a = x0 - 0.05 + i * ((x1 - x0 + 0.1) / 9), b = a + (x1 - x0 + 0.1) / 9; m.box(a, 1.03, z0, b, TOP, z1 - 0.01, 'wood', w(OAK, { grain: 'x', faces: 'uns' + (i ? '' : 'w') + (i === 8 ? 'e' : ''), edge: 'bt' })); } m.rod([x0 - 0.05, 1.06, z1 - 0.01], [x1 + 0.05, 1.06, z1 - 0.01], 0.045, 0.045, 8, 'wood', { tint: WAL, caps: true });
  // the rail for the boots, and the towels
  for (let i = 0; i < 6; i++) { const x = lerp(x0 + 0.3, x1 - 0.3, i / 5); m.rod([x, 0.16, z1 - 0.06], [x, 0.17, z1 + 0.12], 0.013, 0.013, 5, 'metal', { tint: BRASS }); m.lathe(x, 0.13, z1 - 0.05, [[0.03, 0], [0.03, 0.06]], 6, 'metal', { tint: BRASS }); } m.rod([x0 + 0.1, 0.18, z1 + 0.12], [x1 - 0.1, 0.18, z1 + 0.12], 0.024, 0.024, 7, 'metal', { tint: BRASS, caps: true });
  for (const x of [-4.05, -0.02, 2.4]) { m.box(x - 0.015, 0.94, z1 - 0.04, x + 0.015, 0.97, z1 + 0.06, 'metal', w(BRASS)); m.mark('cloth', () => { for (const s of [-1, 1]) { const a = x - 0.13, b = x + 0.13, y = 0.95, l = s > 0 ? 0.46 : 0.38, z = z1 + (s > 0 ? 0.055 : 0.02); m.sheet([a, y - l, z + s * 0.012], [b, y - l, z + s * 0.012], [x + 0.045, y, z], [x - 0.045, y, z], 'cloth', { tint: '#efe6d0' }); if (s > 0) m.sheet([a + 0.012, y - l + 0.05, z + 0.017], [b - 0.012, y - l + 0.05, z + 0.017], [b - 0.02, y - l + 0.09, z + 0.016], [a + 0.02, y - l + 0.09, z + 0.016], 'cloth', { tint: '#6c909c' }); } }); }
  // behind it: open shelves with jars, boxes and a keg; what the barman reaches for
  m.box(x0 + 0.02, 0, z0 + 0.45, x1 - 0.02, 1.03, z0 + 0.47, 'wood', w(dim(WAL, 0.7), { faces: 'n', split: 0.8 })); for (const y of [0.06, 0.52]) m.box(x0 + 0.02, y, z0 + 0.04, x1 - 0.02, y + 0.03, z0 + 0.46, 'wood', w(MID, { faces: 'nud', split: 0.9 })); for (let i = 0; i <= 6; i++) { const x = lerp(x0 + 0.03, x1 - 0.03, i / 6); m.box(x - 0.025, 0, z0 + 0.03, x + 0.025, 1.03, z0 + 0.46, 'wood', w(WAL, { faces: 'new' })); }
  for (let i = 0; i < 6; i++) for (const y of [0.09, 0.55]) { const x = lerp(x0, x1, (i + 0.5) / 6), k = Math.floor(some(i, y * 9) * 4), z = z0 + 0.26; if (k === 0) { m.push(x, y, z, 0.1); m.box(-0.32, 0, -0.14, 0.32, 0.28, 0.14, 'wood', w('#b08a5c')); m.pop(); } else if (k === 1) for (const q of [-0.36, -0.12, 0.13, 0.37]) m.lathe(x + q, y, z, [[0.085, 0], [0.1, 0.1], [0.09, 0.2], [0.05, 0.25], [0, 0.25]], 8, 'plaster', { tint: pick(['#c9b48c', '#8d7a5c', '#6c909c'], i, q) }); else if (k === 2) { m.push(x - 0.2, y + 0.17, z - 0.17, 0, PI / 2); m.lathe(0, 0, 0, [[0.12, 0], [0.165, 0.16], [0.12, 0.34]], 10, 'wood', { tint: '#94714a', cap: true, foot: true, capTint: '#b98f5e' }); m.pop(); m.box(x + 0.12, y, z - 0.1, x + 0.44, y + 0.09, z + 0.12, 'plaster', w('#e4d9c0')); } else for (const q of [-0.3, -0.18, -0.06, 0.07, 0.19, 0.31]) m.lathe(x + q, y, z - 0.05, [[0.035, 0], [0.04, 0.12]], 7, 'metal', { tint: '#c9dcd6' }); }
  // three white handles for the beer, brass spouts, a tray under them
  m.box(0.72, TOP, -4.16, 1.28, TOP + 0.02, -3.78, 'metal', w('#b9c2c2')); m.box(0.76, TOP, -4.3, 1.24, TOP + 0.24, -4.16, 'wood', w(WAL)); m.box(0.74, TOP + 0.24, -4.33, 1.26, TOP + 0.27, -4.13, 'metal', w(BRASS)); for (const x of [0.85, 1.0, 1.15]) { m.rod([x, TOP + 0.27, -4.23], [x, TOP + 0.36, -4.21], 0.01, 0.01, 5, 'metal', { tint: BRASS }); m.lathe(x, TOP + 0.35, -4.2, [[0.014, 0], [0.027, 0.07], [0.02, 0.16], [0.028, 0.19], [0, 0.21]], 8, 'plaster', { tint: '#f4ecd6' }); m.rod([x, TOP + 0.17, -4.16], [x, TOP + 0.18, -4.06], 0.014, 0.012, 5, 'metal', { tint: BRASS }); m.rod([x, TOP + 0.18, -4.06], [x, TOP + 0.13, -4.05], 0.012, 0.01, 5, 'metal', { tint: BRASS }); }
  // the scales for gold dust, a till with its drawer
  m.push(-5.05, TOP, -4.05, 0.25); m.box(-0.16, 0, -0.08, 0.16, 0.05, 0.08, 'wood', w(WAL)); m.rod([0, 0.05, 0], [0, 0.36, 0], 0.012, 0.008, 6, 'metal', { tint: BRASS }); m.rod([-0.17, 0.35, 0], [0.17, 0.33, 0], 0.007, 0.007, 4, 'metal', { tint: BRASS }); for (const s of [-1, 1]) { const y = 0.34 - s * 0.01; for (const q of [-1, 1]) m.rod([s * 0.17, y, 0], [s * 0.17 + q * 0.05, y - 0.19, 0], 0.003, 0.003, 3, 'metal', { tint: BRASS }); m.lathe(s * 0.17, y - 0.21, 0, [[0.02, 0], [0.06, 0.02], [0, 0.012]], 8, 'metal', { tint: BRASS }); } m.pop();
  m.pop();
}

function backBar(m) {
  const [x0, z0, x1, z1] = SHELF, Z = z1, B = z0 + 0.055, mid = (x0 + x1) / 2, h = 2.0; m.push(0, F, 0);
  // the glass behind the bottles, darker low down, with the lamps' shine across it
  m.quad([x0 + 0.06, 1.08, B], [x1 - 0.06, 1.08, B], [x1 - 0.06, 2.0, B], [x0 + 0.06, 2.0, B], 'metal', { tint: '#7fa3a5', split: 0.7 }); m.quad([x0 + 0.06, 0.1, B], [x1 - 0.06, 0.1, B], [x1 - 0.06, 1.05, B], [x0 + 0.06, 1.05, B], 'wood', { tint: dim(WAL, 0.75), split: 0.7 });
  m.shine = 26; for (let i = 0; i < 7; i++) { const x = lerp(x0 + 0.4, x1 - 0.9, i / 6) + 0.2 * some(i, 3), k = 0.07 + 0.16 * some(i, 4); m.quad([x, 1.09, B + 0.003], [x + k, 1.09, B + 0.003], [x + k + 0.42, 1.99, B + 0.003], [x + 0.42, 1.99, B + 0.003], 'metal', { tint: '#c9dedb' }); } m.shine = 0;
  for (const x of [x0, x1 - 0.06]) m.box(x, 0, z0, x + 0.06, h, Z, 'wood', w(WAL, { split: 0.8 })); for (const y of [0.08, 0.56, 1.04, 1.52]) { m.box(x0 + 0.06, y, z0 + 0.05, x1 - 0.06, y + 0.04, Z, 'wood', w(y === 1.04 ? OAK : MID, { faces: 'sud', split: 0.9 })); } m.box(x0, 0, z0 + 0.1, x1, 0.08, Z - 0.03, 'wood', w(WAL, { faces: 's' }));
  for (const x of [x0 + 0.04, mid - 1.15, mid + 1.15, x1 - 0.04]) column(m, x, 0, h, Z - 0.02, 0.055, MID);
  // over it: a shelf on brackets, the arch with the painting, two smaller glasses beside it
  m.box(x0 - 0.08, h, z0, x1 + 0.08, h + 0.07, Z + 0.08, 'wood', w(WAL)); m.box(x0 - 0.03, h + 0.07, z0, x1 + 0.03, h + 0.11, Z + 0.03, 'wood', w(MID));
  const y0 = h + 0.11, W = 1.12, A = 0.86, back = z0 + 0.02, n = 12, arch = (i, k) => { const a = PI * (i / n); return [mid - cos(a) * W * k, y0 + A - 0.36 + sin(a) * 0.62 * k]; }; m.box(mid - W, y0, back - 0.02, mid + W, y0 + A - 0.36, back + 0.06, 'wood', w(MID, { faces: 'sew' }));
  for (let i = 0; i < n; i++) { const p = arch(i, 1), q = arch(i + 1, 1), c = [mid, y0 + A - 0.36]; m.tri([c[0], c[1], back + 0.06], [q[0], q[1], back + 0.06], [p[0], p[1], back + 0.06], 'wood', { tint: MID }); const P = arch(i, 1.08), Q = arch(i + 1, 1.08); m.quad([q[0], q[1], back + 0.12], [p[0], p[1], back + 0.12], [P[0], P[1], back + 0.12], [Q[0], Q[1], back + 0.12], 'wood', { tint: OAK, edge: 'bt' }); m.quad([P[0], P[1], back - 0.02], [Q[0], Q[1], back - 0.02], [Q[0], Q[1], back + 0.12], [P[0], P[1], back + 0.12], 'wood', { tint: WAL }); m.quad([p[0], p[1], back + 0.12], [q[0], q[1], back + 0.12], [q[0], q[1], back + 0.06], [p[0], p[1], back + 0.06], 'wood', { tint: WAL }); }
  const pic = cut('picMesa'); m.mark('picture', () => { m.box(mid - 0.72, y0 + 0.09, back + 0.06, mid + 0.72, y0 + 0.95, back + 0.1, 'metal', w('#c9a050')); m.card(mid, y0 + 0.52, back + 0.104, 1.32, 0.74, pic.L, pic.sub); });
  for (const s of [-1, 1]) { const x = mid + s * 1.18; m.box(x - 0.09, y0, back - 0.02, x + 0.09, y0 + 0.62, back + 0.14, 'wood', w(WAL)); m.lathe(x, y0 + 0.62, back + 0.06, [[0.06, 0], [0.03, 0.03], [0.09, 0.12], [0.06, 0.2], [0, 0.27]], 9, 'metal', { tint: BRASS }); }
  // two kegs on high shelves at both ends, tapped
  for (const x of [x0 - 0.85, x1 + 0.9]) { m.box(x - 0.42, 1.25, -5.78, x + 0.42, 1.31, -5.2, 'wood', w(WAL)); for (const s of [-1, 1]) { m.rod([x + s * 0.34, 0.92, -5.76], [x + s * 0.34, 1.25, -5.3], 0.024, 0.024, 5, 'wood', { tint: WAL }); m.box(x + s * 0.2 - 0.04, 1.31, -5.72, x + s * 0.2 + 0.04, 1.37, -5.24, 'wood', w(MID)); } m.push(x, 1.62, -5.72, 0, PI / 2); m.lathe(0, 0, 0, [[0.23, 0], [0.285, 0.12], [0.3, 0.27], [0.285, 0.42], [0.23, 0.54]], 14, 'wood', { tint: '#a57d50', cap: true, capTint: '#bb9462' }); for (const q of [0.05, 0.16, 0.36, 0.47]) m.lathe(0, q, 0, [[0.3 - 0.45 * abs(q + 0.015 - 0.27) ** 1.6, 0], [0.303 - 0.45 * abs(q + 0.015 - 0.27) ** 1.6, 0.03]], 14, 'metal', { tint: IRON }); m.pop(); m.rod([x, 1.45, -5.19], [x, 1.45, -5.06], 0.017, 0.015, 6, 'metal', { tint: BRASS }); m.rod([x, 1.45, -5.09], [x, 1.52, -5.09], 0.01, 0.01, 4, 'metal', { tint: BRASS }); m.box(x - 0.04, 1.52, -5.1, x + 0.04, 1.535, -5.08, 'metal', w(BRASS)); }
  m.pop();
}

/** The wheel of lamps: an old wagon wheel on three chains, six lamps round its rim. */
function lamps(m) {
  const [x, y, z] = LAMPS[0]; m.push(x, y - 0.12, z, 0.3); m.push(0, 0, 0, 0, PI / 2); wheel(m, 0.92, { tint: '#8a6547', n: 20, spokes: 10 }); m.pop(); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.3; m.rod([cos(a) * 0.86, 0.02, sin(a) * 0.86], [0, 0.98, 0], 0.01, 0.01, 4, 'metal', { tint: IRON }); } m.rod([0, 0.95, 0], [0, F + H - y + 0.12, 0], 0.014, 0.014, 5, 'metal', { tint: IRON });
  m.mark('lamp', () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, X = cos(a) * 0.87, Z = sin(a) * 0.87; m.lathe(X, 0.03, Z, [[0.05, 0], [0.075, 0.03], [0.075, 0.075], [0.03, 0.1]], 8, 'metal', { tint: BRASS }); glow(m, 170, () => m.lathe(X, 0.125, Z, [[0.03, 0], [0.055, 0.045], [0.045, 0.1], [0.026, 0.13]], 8, 'plaster', { tint: '#fff3dc' })); m.lathe(X, 0.25, Z, [[0.026, 0], [0.022, 0.09]], 7, 'plaster', { tint: '#f6edd6' }); } }); m.pop();
}

/** The wheel of fortune on the north wall (x = +): turned by hand, a leather tongue at its top. */
function fortune(m) {
  m.push(7.76, F + 1.62, -2.1, -PI / 2); const n = 16, R = 0.78, c = [TEAL, CREAM, '#c79a50', CREAM]; m.box(-0.95, -0.95, 0.0, 0.95, 0.95, 0.03, 'wood', w(WAL)); for (const s of [-1, 1]) { m.box(-0.98, s * 0.95 - 0.04, 0, 0.98, s * 0.95 + 0.04, 0.06, 'wood', w(OAK)); m.box(s * 0.95 - 0.04, -0.95, 0, s * 0.95 + 0.04, 0.95, 0.06, 'wood', w(OAK)); }
  m.push(0, 0, 0, 0, 0, 0.17); for (let i = 0; i < n; i++) { const P = (k, r, z) => { const a = (k / n) * TAU; return [cos(a) * r, sin(a) * r, z]; }; m.tri([0, 0, 0.09], P(i, R - 0.1, 0.09), P(i + 1, R - 0.1, 0.09), 'plaster', { tint: c[i % 4] }); m.quad(P(i, R - 0.1, 0.095), P(i, R, 0.095), P(i + 1, R, 0.095), P(i + 1, R - 0.1, 0.095), 'wood', { tint: OAK }); m.quad(P(i, R, 0.05), P(i + 1, R, 0.05), P(i + 1, R, 0.095), P(i, R, 0.095), 'wood', { tint: WAL }); const q = P(i, R - 0.05, 0.095); m.rod(q, [q[0], q[1], 0.15], 0.009, 0.008, 5, 'metal', { tint: BRASS }); // the pips: one to four dots
    const pips = 1 + (i * 3) % 4, a = ((i + 0.5) / n) * TAU; for (let k = 0; k < pips; k++) { const r = 0.6 - k * 0.095; m.box(cos(a) * r - 0.022, sin(a) * r - 0.022, 0.09, cos(a) * r + 0.022, sin(a) * r + 0.022, 0.094, 'plaster', w(i % 2 ? '#3a2a20' : CREAM, { faces: 's', edge: false })); } } m.lathe(0, 0, 0, [[0, 0]], 3, 'metal', {}); m.pop();
  m.push(0, 0, 0.09, 0, PI / 2); m.lathe(0, 0, 0, [[0.1, 0], [0.085, 0.03], [0.03, 0.06], [0, 0.07]], 10, 'metal', { tint: BRASS }); m.pop(); m.box(-0.025, 0.7, 0.1, 0.025, 0.93, 0.16, 'plaster', w('#6b4a38')); m.pop();
}

export function drawSaloon(c) {
  const m = c.f0; bar(m); backBar(m); lamps(m); fortune(m);
  // over the door: a steer's skull; over the piano a shelf for the tip jar is not needed: a clock that stands still
  m.push(0, F + 2.95, 5.77, PI); skull(m, 0, 0, 0.02, 1.25); m.pop();
  // dark beams under the tin
  for (const x of [-5.6, -2.8, 0, 2.8, 5.6]) { m.box(x - 0.11, F + H - 0.2, -5.78, x + 0.11, F + H, 5.78, 'wood', w(WAL, { faces: 'ewd', split: 0.9 })); for (const s of [-1, 1]) m.box(x - 0.075, F + H - 0.5, s > 0 ? 5.6 : -5.78, x + 0.075, F + H - 0.2, s > 0 ? 5.78 : -5.6, 'wood', w(dim(WAL, 1.15))); }
  // the stovepipe, out over the roof
  c.out.lathe(STOVE[0], F + H + 0.2, STOVE[1] - 0.2, [[0.09, 0], [0.09, 0.95], [0.17, 1.0], [0.02, 1.2]], 9, 'metal', { tint: '#565b5e' });
}
