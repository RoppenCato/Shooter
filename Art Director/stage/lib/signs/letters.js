// The sign painter's alphabets, drawn by us: every letter is laid with a pen (thick stems, thin bars) and given the feet
// of its time. No font file is used; nothing is taken from one.
//   text('SALOON', FACES.fork, { gap }) -> { polys, w }    polys: lists of [x, y] in heights of a capital (0 the top, 1 the foot)
//   lay(polys, (x, y) => [x, y]) -> Path2D                 any bend: an arch, a swell, a slope
// Faces: fork (split feet and a spur at the waist: the letter of saloons), slab (square feet: stores, handbills), wedge
// (pointed feet: banks, offices), block (no feet, cut corners: freight, jails).
// Virgil, AD, 2026-12-24.
const { abs, min, max, sin, cos, PI, hypot, sign, pow } = Math;
export const FACES = {
  fork: { S: 0.25, T: 0.115, feet: 'fork', e: 0.085, h: 0.20, spur: 0.05, w: 1, round: 2.35 },
  slab: { S: 0.27, T: 0.13, feet: 'slab', e: 0.075, h: 0.125, spur: 0, w: 1.02, round: 2.5 },
  slabThin: { S: 0.17, T: 0.085, feet: 'slab', e: 0.07, h: 0.085, spur: 0, w: 0.80, round: 2.5 },
  wedge: { S: 0.235, T: 0.075, feet: 'wedge', e: 0.10, h: 0.17, spur: 0, w: 1.04, round: 2.15 },
  block: { S: 0.215, T: 0.18, feet: 'none', e: 0, h: 0, spur: 0, w: 0.86, round: 0 },
  blockThin: { S: 0.15, T: 0.13, feet: 'none', e: 0, h: 0, spur: 0, w: 0.68, round: 0 },
};
const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return a; };
const way = (p, plus) => (area(p) > 0 === plus ? p : p.slice().reverse());
/** A round, or a round with cut corners when the face has none (round 0). k: 0 right, 0.25 foot, 0.5 left, 0.75 top. */
function round(k, F) {
  const a = k * 2 * PI, c = cos(a), s = sin(a);
  if (F.round) return [sign(c) * pow(abs(c), 2 / F.round), sign(s) * pow(abs(s), 2 / F.round)];
  const m = max(abs(c), abs(s)), x = c / m, y = s / m, over = abs(x) + abs(y) - 1.5; // a square with its corners cut
  if (over <= 0) return [x, y]; const q = 1.5 / (abs(x) + abs(y)); return [x * q, y * q];
}
/** The pen drawn along points [x, y, weight?]: its width between T and S, by the weight or by how upright it goes. */
function pen(P, F, k = 1) {
  const L = [], R = [], n = P.length;
  for (let i = 0; i < n; i++) { const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, w = P[i][2] ?? pow(abs(ty), 1.4), h = (F.T + (F.S - F.T) * w) * 0.5 * k; L.push([P[i][0] - ty * h, P[i][1] + tx * h]); R.push([P[i][0] + ty * h, P[i][1] - tx * h]); }
  return way(L.concat(R.reverse()), true);
}
/** A soft line through points [x, y, weight]. */
function through(P, n = 9) {
  const out = []; for (let i = 0; i < P.length - 1; i++) { const p = [P[max(0, i - 1)], P[i], P[i + 1], P[min(P.length - 1, i + 2)]]; for (let k = 0; k < n; k++) { const t = k / n, q = []; for (let c = 0; c < 3; c++) { const [a, b, d, e] = p.map((v) => v[c] ?? 1); q.push(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t)); } q[2] = min(1, max(0, q[2])); out.push(q); } }
  out.push(P[P.length - 1].slice()); return out;
}
export function glyph(ch, F) {
  const { S, T } = F, out = [], add = (p) => out.push(way(p, true)), hole = (p) => out.push(way(p, false)), box = (x0, y0, x1, y1) => add([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  // feet: where a stem ends (at the top or the foot of the line), x its middle, sw its width; `in` leaves out the left or right half
  const foot = (x, down = 1, sw = S, no = 0, y = down > 0 ? 1 : 0) => {
    const s = down, l = no < 0 ? 0 : F.e, r = no > 0 ? 0 : F.e, a = x - sw / 2, b = x + sw / 2, Y = (v) => y - s * v;
    if (F.feet === 'slab') { box(a - l, min(y, Y(F.h)), b + r, max(y, Y(F.h))); for (const [q, g] of [[a, -l], [b, r]]) if (g) add([[q, Y(F.h)], [q + g * 0.75, Y(F.h)], [q + g * 0.28, Y(F.h * 1.22)], [q, Y(F.h * 1.7)]]); }
    if (F.feet === 'wedge') { const c = (q, g) => [[q, Y(F.h)], [q + g * 0.30, Y(F.h * 0.42)], [q + g, Y(0.022)], [q + g, y]]; add([...c(a, -l), ...c(b, r).reverse()]); }
    if (F.feet === 'fork') { const m = 0.075, c = (q, g) => (g ? [[q, Y(F.h)], [q + g * 0.25, Y(F.h * 0.62)], [q + g * 0.75, Y(F.h * 0.34)], [q + g * 1.05, Y(F.h * 0.02)], [q + g * 0.70, y]] : [[q, Y(F.h)], [q, y]]), i = (k) => [[x + k * sw * 0.42, Y(-0.012)], [x + k * sw * 0.20, Y(0.022)]]; add([...c(a, -l), ...i(-1), [x, Y(m)], ...i(1).reverse(), ...c(b, r).reverse()]); }
  };
  const stem = (x, no = 0, y0 = 0, y1 = 1, sw = S, tops = 1, feet = 1) => {
    const f = F.feet === 'fork', a = f && tops ? 0.07 : 0, b = f && feet ? 0.07 : 0; box(x - sw / 2, y0 + a, x + sw / 2, y1 - b); if (tops) foot(x, -1, sw, no, y0); if (feet) foot(x, 1, sw, no, y1);
    if (F.spur && y1 - y0 > 0.8 && tops && feet) for (const k of [-1, 1]) if (k !== no) { const e = F.spur; add([[x + k * sw / 2 - k * 0.01, 0.42], [x + k * (sw / 2 + e * 0.35), 0.465], [x + k * (sw / 2 + e), 0.5], [x + k * (sw / 2 + e * 0.35), 0.535], [x + k * sw / 2 - k * 0.01, 0.58]]); }
  };
  const bar = (y, x0, x1, t = T) => box(x0, y - t / 2, x1, y + t / 2);
  // the end of a bar: a tooth that hangs, stands or both
  const tooth = (x, y, dir, long, k = 1) => { const t = T, w = F.feet === 'slab' ? 0.115 : 0.05, q = F.feet === 'none' ? 0 : long; if (!q) return; const at = (d) => { const e = y + d * (t / 2 + q); if (F.feet === 'slab') box(k > 0 ? x - w : x, min(y - d * t / 2, e), k > 0 ? x : x + w, max(y - d * t / 2, e)); else add([[x - k * (0.09 + q * 0.75), y + d * t / 2 - d * 0.004], [x - k * (0.05 + q * 0.28), y + d * (t / 2 + q * 0.32)], [x - k * w * 0.6, e], [x + k * 0.012, e], [x, y - d * t / 2]]); }; if (dir <= 0) at(-1); if (dir >= 0) at(1); };
  const slope = (x0, y0, x1, y1, w) => { const d = w / 2 * hypot(x1 - x0, y1 - y0) / abs(y1 - y0); add([[x0 - d, y0], [x0 + d, y0], [x1 + d, y1], [x1 - d, y1]]); };
  const ring = (x0, y0, x1, y1, s = S, t = T) => { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2, o = [], i = []; for (let k = 0; k < 64; k++) { const p = round(k / 64, F); o.push([cx + p[0] * rx, cy + p[1] * ry]); i.push([cx + p[0] * (rx - s), cy + p[1] * (ry - t)]); } add(o); hole(i); if (F.spur && y1 - y0 > 0.8) for (const k of [-1, 1]) add([[cx + k * (rx - 0.014), cy - 0.075], [cx + k * (rx + F.spur), cy], [cx + k * (rx - 0.014), cy + 0.075]]); };
  const bowl = (x0, y0, x1, y1, s = S, t = T) => { const xc = x0 + (x1 - x0) * 0.42, cy = (y0 + y1) / 2, half = (rx, ry, l) => { const p = [[l, cy - ry]]; for (let k = 0; k <= 32; k++) { const q = round(0.75 + k / 64, F); p.push([xc + q[0] * rx, cy + q[1] * ry]); } p.push([l, cy + ry]); return p; }; add(half(x1 - xc, (y1 - y0) / 2, x0)); hole(half(x1 - xc - s, (y1 - y0) / 2 - t, x0)); };
  const arc = (cx, cy, rx, ry, k0, k1, w) => { const n = 40, p = []; for (let i = 0; i <= n; i++) { const q = round(k0 + ((k1 - k0) * i) / n, F); p.push([cx + q[0] * rx, cy + q[1] * ry, ...(w ? [w(i / n)] : [])]); } add(pen(p, F)); };
  const W = (w) => w * F.w * (0.62 + 0.38 * (S / 0.25)), h = S / 2, t2 = T / 2, mid = 0.485;
  switch (ch) {
    case 'A': { const w = W(0.80), a = w / 2, k = S * 0.72; slope(a - S * 0.10, 0, k / 2 + 0.01, 1, k); slope(a + S * 0.10, 0, w - h * 0.98, 1, S * 0.98); bar(0.665, k * 0.8, w - h * 1.6); if (F.feet !== 'none') { foot(k / 2 + 0.01, 1, k * 0.9); foot(w - h * 0.98, 1, S * 0.95); } if (F.feet === 'fork') foot(a, -1, S * 0.9); break; }
    case 'B': { const w = W(0.70); bowl(h, 0, w * 0.95, mid + t2, S * 0.95); bowl(h, mid - t2, w, 1); stem(h, 1, 0, 1); break; }
    case 'C': case 'G': { const w = W(ch === 'C' ? 0.69 : 0.75), rx = w / 2 - h, ry = 0.5 - t2; arc(h + rx, 0.5, rx, ry, -0.115, -0.885 + (ch === 'G' ? 0.02 : 0)); if (F.spur) add([[0.014, 0.425], [-F.spur, 0.5], [0.014, 0.575]]); if (F.feet !== 'none') { const x = w - 0.03; add([[x - 0.055, 0.02], [x, 0.0], [x + 0.012, 0.335], [x - 0.05, 0.335], [x - 0.15, 0.17]]); if (ch === 'C') add([[x - 0.055, 0.98], [x - 0.02, 0.98], [x - 0.0, 0.70], [x - 0.05, 0.70], [x - 0.15, 0.84]]); } if (ch === 'G') { box(w - S * 0.98, 0.56, w - 0.0, 0.93); if (F.feet !== 'none') { box(w - S - F.e * 0.8, 0.52, w + F.e * 0.55, 0.52 + max(T, 0.10)); } else box(w * 0.52, 0.52, w, 0.52 + T); } break; }
    case 'D': { const w = W(0.74); bowl(h, 0, w, 1); stem(h, 1); if (F.spur) add([[w - 0.014, 0.425], [w + F.spur, 0.5], [w - 0.014, 0.575]]); break; }
    case 'E': case 'F': { const w = W(ch === 'E' ? 0.66 : 0.63); stem(h, 1); bar(t2, h, w * 0.965); tooth(w * 0.965, t2, 1, 0.19); bar(mid, h, w * 0.74); tooth(w * 0.74, mid, 0, 0.10); if (ch === 'E') { bar(1 - t2, h, w); tooth(w, 1 - t2, -1, 0.21); } break; }
    case 'H': { const w = W(0.80); bar(mid, h, w - h); stem(h); stem(w - h); break; }
    case 'I': stem(h); break;
    case 'J': { const w = W(0.60); box(w - S, F.feet === 'fork' ? 0.07 : 0, w, 0.62); foot(w - h, -1); arc(w / 2, 0.62, w / 2 - h, 0.38 - t2, 0, 0.42); if (F.feet !== 'none') { const o = []; for (let i = 0; i < 20; i++) o.push([0.105 + 0.105 * cos(i / 20 * 2 * PI), 0.735 + 0.105 * sin(i / 20 * 2 * PI)]); add(o); } break; }
    case 'K': { const w = W(0.80); slope(w - S * 0.52, 0, S * 0.95, 0.60, S * 0.52); slope(S * 1.12, 0.40, w - h, 1, S * 0.98); stem(h); if (F.feet !== 'none') { foot(w - S * 0.52, -1, S * 0.6); foot(w - h * 0.95, 1, S * 0.95); } break; }
    case 'L': { const w = W(0.63); stem(h); bar(1 - t2, h, w); tooth(w, 1 - t2, -1, 0.27); break; }
    case 'M': { const w = W(1.02), m = S * 0.92; slope(m * 0.62, 0, w / 2, 0.88, S * 0.80); slope(w - m * 0.62, 0, w / 2, 0.88, S * 0.62); stem(m / 2, 0, 0, 1, m); stem(w - m / 2, 0, 0, 1, m); break; }
    case 'N': { const w = W(0.84), m = S * 0.80; slope(m * 0.65, 0, w - m * 0.65, 1, S * 0.95); stem(m / 2, 0, 0, 1, m, 1, 1); stem(w - m / 2, 0, 0, 1, m, 1, 0); break; }
    case 'O': ring(0, 0, W(0.76), 1); break;
    case 'Q': { const w = W(0.76); ring(0, 0, w, 1); slope(w * 0.46, 0.70, w * 0.86, 1.13, S * 0.72); break; }
    case 'P': { const w = W(0.69); bowl(h, 0, w, 0.60); stem(h); break; }
    case 'R': { const w = W(0.77); bowl(h, 0, w * 0.93, 0.56); slope(w * 0.50, 0.50, w - h * 0.98, 1, S * 0.96); stem(h); if (F.feet !== 'none') foot(w - h * 0.92, 1, S * 0.92, -1); break; }
    case 'S': { const w = W(0.67), X = (v) => h * 0.9 + v * (w - S * 0.9), Y = (v) => t2 + v * (1 - T), P = F.round ? [[0.93, 0.30, 0.75], [0.83, 0.095, 0.45], [0.50, 0, 0.1], [0.15, 0.09, 0.5], [0.03, 0.255, 0.85], [0.17, 0.405, 0.95], [0.5, 0.5, 1], [0.83, 0.595, 0.95], [0.97, 0.745, 0.85], [0.85, 0.91, 0.5], [0.5, 1, 0.1], [0.15, 0.905, 0.45], [0.05, 0.69, 0.75]] : [[1, 0.27, 1], [1, 0.13, 0.9], [0.84, 0, 0], [0.16, 0, 0], [0, 0.13, 0.9], [0, 0.35, 0.9], [0.16, 0.48, 0.25], [0.84, 0.52, 0.25], [1, 0.65, 0.9], [1, 0.87, 0.9], [0.84, 1, 0], [0.16, 1, 0], [0, 0.87, 0.9], [0, 0.73, 1]], Q = P.map((p) => [X(p[0]), Y(p[1]), p[2]]);
      if (F.round) add(pen(through(Q), F)); else { const a = S, t = T, c = 0.13, i = 0.05, m0 = 0.5 - t / 2, m1 = 0.5 + t / 2; add([[c, 0], [w - c, 0], [w, c], [w, 0.31], [w - a, 0.31], [w - a, t + i], [w - a - i, t], [a + i, t], [a, t + i], [a, m0 - i], [a + i, m0], [w - c, m0], [w, m0 + c], [w, 1 - c], [w - c, 1], [c, 1], [0, 1 - c], [0, 0.69], [a, 0.69], [a, 1 - t - i], [a + i, 1 - t], [w - a - i, 1 - t], [w - a, 1 - t - i], [w - a, m1 + i], [w - a - i, m1], [c, m1], [0, m1 - c], [0, c]]); }
      if (F.feet !== 'none') { const x = w - 0.02; add([[x - 0.05, 0.02], [x - 0.005, 0], [x + 0.005, 0.35], [x - 0.05, 0.35], [x - 0.15, 0.17]]); add([[0.07, 0.98], [0.025, 1], [0.0, 0.64], [0.055, 0.64], [0.17, 0.83]]); } break; }
    case 'T': { const w = W(0.74); bar(t2, 0, w); tooth(w, t2, 1, 0.21); tooth(0, t2, 1, 0.21, -1); stem(w / 2, 0, 0, 1, S, 0, 1); if (F.spur) for (const k of [-1, 1]) add([[w / 2 + k * (h - 0.01), 0.46], [w / 2 + k * (h + F.spur), 0.54], [w / 2 + k * (h - 0.01), 0.62]]); break; }
    case 'U': { const w = W(0.78), m = S * 0.82; box(0, F.feet === 'fork' ? 0.07 : 0, S, 0.62); box(w - m, F.feet === 'fork' ? 0.07 : 0, w, 0.62); foot(h, -1); foot(w - m / 2, -1, m); const p = []; for (let i = 0; i <= 40; i++) { const q = round(0.5 - i / 80, F); p.push([w / 2 + (h - m / 2) / 2 + q[0] * ((w - S / 2 - m / 2) / 2), 0.62 + q[1] * (0.38 - t2), pow(abs(q[0]), 2) * (q[0] > 0 ? 0.72 : 1)]); } add(pen(p, F)); break; }
    case 'V': { const w = W(0.80); slope(h, 0, w / 2 - S * 0.08, 1, S * 0.98); slope(w - S * 0.36, 0, w / 2 + S * 0.08, 1, S * 0.68); foot(h, -1, S * 0.95); foot(w - S * 0.36, -1, S * 0.65); break; }
    case 'W': { const w = W(1.16), a = w * 0.30, b = w * 0.70, c = w / 2; slope(h, 0, a, 1, S * 0.92); slope(c, 0, a, 1, S * 0.62); slope(c, 0, b, 1, S * 0.92); slope(w - S * 0.34, 0, b, 1, S * 0.62); foot(h, -1, S * 0.9); foot(w - S * 0.34, -1, S * 0.6); if (F.feet !== 'none') foot(c, -1, S * 0.8); break; }
    case 'X': { const w = W(0.80); slope(h, 0, w - h, 1, S); slope(w - S * 0.36, 0, S * 0.36, 1, S * 0.62); for (const [x, d, s] of [[h, -1, S * 0.95], [w - h, 1, S * 0.95], [w - S * 0.36, -1, S * 0.6], [S * 0.36, 1, S * 0.6]]) foot(x, d, s); break; }
    case 'Y': { const w = W(0.80), y = 0.56; slope(h, 0, w / 2, y, S * 0.96); slope(w - S * 0.36, 0, w / 2 + S * 0.1, y, S * 0.64); stem(w / 2, 0, y - 0.05, 1, S, 0, 1); foot(h, -1, S * 0.92); foot(w - S * 0.36, -1, S * 0.62); break; }
    case 'Z': { const w = W(0.68); slope(w - h * 1.1, T * 0.6, h * 1.1, 1 - T * 0.6, S * 0.98); bar(t2, 0.02, w * 0.98); bar(1 - t2, 0, w); tooth(0.02, t2, 1, 0.19, -1); tooth(w, 1 - t2, -1, 0.21); break; }
    case '&': { const w = W(0.90), X = (v) => v * w, q = [[1.0, 0.50, 0.3], [0.86, 0.74, 0.55], [0.62, 0.92, 0.35], [0.36, 0.955 - t2 + 0.045, 0.25], [0.13, 0.82, 0.9], [0.15, 0.62, 0.9], [0.40, 0.46, 0.35], [0.60, 0.28, 0.6], [0.52, 0.09, 0.3], [0.36, t2, 0.1], [0.20, 0.16, 0.7], [0.23, 0.33, 0.9], [0.50, 0.62, 1], [0.80, 0.93, 1]]; add(pen(through(q.map((p) => [X(p[0]), p[1], p[2]])), F, 0.92)); if (F.feet !== 'none') { box(X(0.80), 0.40, X(1.10), 0.40 + max(0.07, F.h * 0.55)); box(X(0.72), 1 - max(0.07, F.h * 0.55), X(1.04), 1); } break; }
    case '0': ring(0, 0, W(0.66), 1); break;
    case '1': { box(W(0.10), 0, W(0.10) + S, 1); add([[W(0.10), 0.0], [W(0.10) + 0.02, 0.0], [W(0.10) + 0.02, 0.27], [W(-0.06), 0.27], [W(-0.06), 0.17]]); if (F.feet !== 'none') foot(W(0.10) + h, 1); break; }
    case '2': { const w = W(0.64); add(pen(through([[0.10, 0.29, 0.9], [0.18, 0.13, 0.7], [0.48, t2, 0.1], [0.80, 0.14, 0.7], [0.86, 0.30, 1], [0.70, 0.50, 0.9], [0.36, 0.72, 0.6], [0.14, 0.93, 0.5]].map((p) => [h * 0.5 + p[0] * (w - S * 0.6), p[1], p[2]])), F)); bar(1 - max(t2, 0.07), 0.01, w, max(T, 0.14)); tooth(w, 1 - t2, -1, 0.16); break; }
    case '3': { const w = W(0.64), X = (v) => h * 0.5 + v * (w - S * 0.8); add(pen(through([[0.08, 0.22, 0.8], [0.22, 0.09, 0.45], [0.48, t2, 0.1], [0.80, 0.12, 0.8], [0.84, 0.29, 1], [0.70, 0.43, 0.6], [0.42, 0.475, 0.15]].map((p) => [X(p[0]), p[1], p[2]])), F)); add(pen(through([[0.42, 0.475, 0.15], [0.78, 0.53, 0.6], [0.95, 0.72, 1], [0.84, 0.90, 0.7], [0.48, 1 - t2, 0.1], [0.18, 0.91, 0.45], [0.05, 0.76, 0.8]].map((p) => [X(p[0]), p[1], p[2]])), F)); break; }
    case '4': { const w = W(0.70), x = w * 0.70; slope(x - S * 0.1, 0, S * 0.30, 0.68, S * 0.55); bar(0.70, 0, w, max(T, 0.13)); box(x - h, 0, x + h, 1); if (F.feet !== 'none') foot(x, 1); break; }
    case '5': { const w = W(0.64), X = (v) => h * 0.5 + v * (w - S * 0.8); box(X(0.06), 0, X(0.06) + S * 0.5, 0.50); bar(max(t2, 0.07), X(0.06), w * 0.95, max(T, 0.14)); add(pen(through([[0.12, 0.47, 0.3], [0.45, 0.38, 0.15], [0.84, 0.48, 0.8], [0.95, 0.68, 1], [0.84, 0.90, 0.7], [0.48, 1 - t2, 0.1], [0.18, 0.91, 0.45], [0.05, 0.76, 0.8]].map((p) => [X(p[0]), p[1], p[2]])), F)); break; }
    case '6': case '9': { const w = W(0.66), P = ch === '6' ? (x, y) => [x, y] : (x, y) => [w - x, 1 - y], r = []; const O = []; for (let k = 0; k < 48; k++) { const p = round(k / 48, F); O.push(P(w / 2 + p[0] * w / 2, 0.69 + p[1] * 0.31)); r.push(P(w / 2 + p[0] * (w / 2 - S), 0.69 + p[1] * (0.31 - T))); } add(O); hole(r); add(pen(through([[0.88, 0.22, 0.8], [0.76, 0.08, 0.4], [0.5, t2, 0.1], [0.20, 0.17, 0.7]].map((p) => [...P(p[0] * w, p[1]), p[2]])), F)); add(pen([[w * 0.36, t2, 0.2], [w * 0.22, 0.14, 0.7], [h * 1.02, 0.34, 1], [h, 0.55, 1], [h, 0.7, 1]].map((p) => [...P(p[0], p[1]), p[2]]), F)); break; }
    case '7': { const w = W(0.64); bar(max(t2, 0.07), 0, w, max(T, 0.14)); tooth(0, t2, 1, 0.16, -1); slope(w - S * 0.5, T * 0.8, w * 0.36, 1, S * 0.95); break; }
    case '8': { const w = W(0.68); ring(w * 0.05, 0, w * 0.95, 0.475 + t2, S * 0.92); ring(0, 0.475 - t2, w, 1); break; }
    case '.': box(0, 1 - 0.19, 0.19, 1); break;
    case ',': add([[0, 0.81], [0.19, 0.81], [0.19, 1.0], [0.06, 1.17], [0.0, 1.15], [0.09, 1.0], [0, 1.0]]); break;
    case "'": add([[0, 0], [0.18, 0], [0.18, 0.17], [0.06, 0.33], [0.0, 0.31], [0.08, 0.17], [0, 0.17]]); break;
    case '-': box(0, 0.44, 0.27, 0.44 + max(T, 0.12)); break;
    case '\u00b7': add([[0.10, 0.36], [0.22, 0.49], [0.10, 0.62], [-0.02, 0.49]]); break;
    case '!': add([[0, 0], [0.22, 0], [0.16, 0.70], [0.06, 0.70]]); box(0.02, 0.81, 0.20, 1); break;
    case '$': { const s = glyph('S', F); const w = W(0.67); out.push(...s); box(w / 2 - 0.035, -0.10, w / 2 + 0.035, 1.10); break; }
    case '\u00a2': { const s = glyph('C', { ...F, feet: 'none' }); const w = W(0.69); out.push(...s.map((p) => p.map(([x, y]) => [x * 0.72, 0.22 + y * 0.62]))); box(w * 0.36 - 0.03, 0.08, w * 0.36 + 0.03, 0.98); break; }
  }
  return out;
}
/** How far a letter reaches to each side, at bands of its height: what the letters are set apart by. */
function sides(polys) { const n = 12, L = new Array(n).fill(9), R = new Array(n).fill(-9); for (const p of polys) for (let i = 0, j = p.length - 1; i < p.length; j = i++) for (let k = 0; k <= 8; k++) { const x = p[j][0] + (p[i][0] - p[j][0]) * k / 8, y = p[j][1] + (p[i][1] - p[j][1]) * k / 8, b = min(n - 1, max(0, Math.floor(y * n))); L[b] = min(L[b], x); R[b] = max(R[b], x); } return { L, R }; }
const store = new Map();
export function text(str, F, { gap = 0.115, space = 0.34 } = {}) {
  const out = []; let x = 0, last = null, open = 0;
  for (const ch of str) {
    if (ch === ' ') { open += space; continue; }
    const key = ch + '|' + F.S + F.T + F.feet + F.w; let g = store.get(key); if (!g) { const polys = glyph(ch, F); g = { ch, polys, ...sides(polys) }; g.l = min(...g.L); g.r = max(...g.R); store.set(key, g); }
    if (last) { const small = !/[A-Z0-9]/.test(ch) || !/[A-Z0-9]/.test(last.ch); let lo = -0.4, hi = 2; for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; let sum = 0, near = 9; for (let b = 0; b < 12; b++) { const q = g.L[b] > 8 || last.R[b] < -8 ? gap * 2.2 : d + g.L[b] - last.R[b]; near = min(near, q); sum += min(q, gap * 2.2); } if (sum / 12 < gap || near < gap * 0.42 || (small && d + g.l - last.r < gap * 0.5)) lo = d; else hi = d; } x += hi + open; } else x = -g.l;
    open = 0; for (const p of g.polys) out.push(p.map(([a, b]) => [a + x, b])); last = g;
  }
  return { polys: out, w: last ? x + last.r : 0 };
}
/** The letters as one path, each point put through `bend`. */
export function lay(polys, bend = (x, y) => [x, y], fine = 0.06) {
  const P = new Path2D(); for (const p of polys) { let first = true; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / fine)); for (let k = 0; k < n; k++) { const q = bend(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); if (first) { P.moveTo(q[0], q[1]); first = false; } else P.lineTo(q[0], q[1]); } } P.closePath(); } return P;
}
