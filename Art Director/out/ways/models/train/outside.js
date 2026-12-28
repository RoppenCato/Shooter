// The outsides of the Noon Train's cars, "The lady" (Robin's pick, 2026-12-27): one railway's varnished train, drawn on Wade, GD's own plans (the game's
// src\data\cars.js): walls, roofs, rails, ladders and loads stand where the plan has them; the rest is for the eye.        Virgil, AD, 2026-12-27.
import { Mesh, hex, dim, mix, C, stand, turn, rivets, truck, trucksOf, truss, coupler, brake, rails, ladders, word, RAIL } from './iron.js';
const { PI, sin, cos, abs, min, max, round, ceil, sign } = Math;
const F = 1.2, H = 2.5, IN = 2.36, TOP = 4.0, ROOF = 4.15, CL = 1.1, CAP = 4.55, PORCH = 0.8;
/** What each car wears. wall: [surface, colour]; dado: the wall under the windows; board: the long board under the eaves with its word; name: the plate in the middle. */
export const WEAR = {
  coach: { wall: ['bead', C.green], dado: C.green, board: C.cream, word: 'RIO SECO & WESTERN', name: 'SAN LUCAS', ink: '#3d2a1e' },
  diner: { wall: ['bead', C.green], dado: '#e0cd9c', board: C.cream, word: 'RIO SECO & WESTERN', name: 'DINING CAR', ink: '#3d2a1e', plate: C.green },
  sleeper: { wall: ['bead', '#c08f4c'], dado: '#ad7c3e', board: C.green, word: 'RIO SECO & WESTERN', name: 'EVENING STAR', ink: '#f0cd7c', plate: C.green },
  saloon: { wall: ['bead', '#8f6039'], dado: '#7a4f2f', board: C.cream, word: 'RIO SECO & WESTERN', name: 'LONG GONE', ink: '#3d2a1e', plate: '#2f4a3c' },
  express: { wall: ['bead', C.green], dado: C.green, board: C.cream, word: 'EXPRESS & MAIL', name: null, ink: '#3d2a1e' },
  caboose: { wall: ['bead', '#cf9f4c'], dado: '#cf9f4c', board: C.green, word: 'RIO SECO & WESTERN', name: 'CABOOSE 13', ink: '#f0dca6', plate: C.green },
  box: { wall: ['siding', '#c0934f'], freight: true, trim: '#5d4330', sign: ['R. S. & W.', '1142'], ink: '#f2e4bd', shade: '#6d4a26' },
  stock: { wall: ['boards', '#c3a27a'], freight: true, trim: C.green, sign: ['R. S. & W.', '318'], ink: '#4a3424', slats: ['#c7aa80', '#b3946a', '#d2b78d', '#a98a62'] },
  flat: { trim: C.dark },
  // the second car of a kind, told from the first at a glance
  coach2: { wall: ['bead', '#dac48e'], dado: C.green, board: C.green, word: 'RIO SECO & WESTERN', name: 'SANTA INES', ink: '#f0dca6', plate: '#8a5f36', frame: '#3f6a50' },
  sleeper2: { wall: ['bead', '#4d7186'], dado: '#ad7c3e', board: C.cream, word: 'RIO SECO & WESTERN', name: 'MORNING STAR', ink: '#3d2a1e', plate: '#2f4a5c' },
  box2: { wall: ['siding', '#6f8f94'], freight: true, trim: '#3f5358', sign: ['NORTH MESA', '2207'], ink: '#efe2bd', shade: '#3c5459', door: '#8a9c92', gang: true },
  stock2: { wall: ['boards', '#cfc6ae'], freight: true, trim: '#3f6b73', sign: ['R. S. & W.', '421'], ink: '#3f5a60', slats: ['#ddd5bd', '#c9c0a6', '#e6dfca', '#bdb49a'] },
  flat2: { trim: C.deep, side: '#4f7258', bales: true, tarp: '#7f9c94' },
};
const across = (m, x0, y0, z0, x1, y1, z1, L, o) => m.box(min(x0, x1), y0, min(z0, z1), max(x0, x1), y1, max(z0, z1), L, o);
/** Something laid on a side, d thick, outwards from the wall. */
const side = (m, s, za, y0, zb, y1, d, tint, L = 'wood', o = {}) => across(m, s * H, y0, za, s * (H + d), y1, zb, L, { tint, faces: s > 0 ? 'nseud' : 'nswud', ...o });
const lined = (m, s, za, y0, zb, y1, w, tint, d = 0.012) => { side(m, s, za, y0, zb, y0 + w, d, tint, 'metal', { edge: false }); side(m, s, za, y1 - w, zb, y1, d, tint, 'metal', { edge: false }); side(m, s, za, y0 + w, za + w, y1 - w, d, tint, 'metal', { edge: false }); side(m, s, zb - w, y0 + w, zb, y1 - w, d, tint, 'metal', { edge: false }); };

/** The frame, the deck, the trucks, the rods, the couplers: the same under every car. */
function under(m, plan, W) {
  const h = plan.len / 2, wide = plan.car === 'flat' ? H : H, sill = W.sill ?? C.dark;
  for (const e of [-1, 1]) { const a = plan.car === 'flat' ? 0 : h - PORCH; across(m, -wide, F - 0.07, e * a, wide, F, e * h, 'plank', { tint: C.plank, grain: 'x', split: 1.5 }); across(m, -wide, 0.7, e * h, wide, F - 0.07, e * (h - 0.16), 'wood', { tint: W.freight || plan.car === 'flat' ? sill : C.deep }); across(m, -wide - 0.02, F - 0.09, e * h, wide + 0.02, F - 0.03, e * (h + 0.025), 'metal', { tint: W.freight || plan.car === 'flat' ? C.iron : C.gold }); coupler(m, e * h, e); }
  for (const s of [-1, 1]) { across(m, s * (H - 0.2), 0.82, -h + 0.16, s * (H + 0.045), F - 0.02, h - 0.16, 'wood', { tint: sill, grain: 'z', split: 1.6 }); across(m, s * 0.95 - 0.12, 0.6, -h + 0.16, s * 0.95 + 0.12, 0.88, h - 0.16, 'wood', { tint: dim(sill, 0.8), faces: 'ewd' }); if (!W.freight && plan.car !== 'flat') side(m, s, -h + 0.16, F - 0.05, h - 0.16, F - 0.01, 0.07, C.gold, 'metal'); }
  m.box(-H + 0.2, F - 0.12, -h + 0.16, H - 0.2, F - 0.1, h - 0.16, 'wood', { tint: dim(sill, 0.5), faces: 'd' });
  for (const z of trucksOf(plan)) truck(m, z, { wood: W.freight ? '#6b5240' : '#7a5a40' }); if (plan.len >= 12) truss(m, -h, h, plan.len > 15 ? [1.5, 1.95] : [1.7], '#5a5b60');
  m.box(-0.75, 0.42, -0.9, 0.75, 0.82, 0.55, 'wood', { tint: dim(sill, 0.9) }); m.box(-0.79, 0.76, -0.94, 0.79, 0.82, 0.59, 'wood', { tint: sill }); m.lathe(1.45, 0.45, 1.6, [[0.17, 0], [0.17, 0.36]], 10, 'metal', { tint: '#55565c' }); // a box of tools, the brake's drum
  if (plan.car !== 'flat') for (const e of [-1, 1]) for (const s of [-1, 1]) { const z = e * (h - PORCH / 2); for (const [out, y] of [[0.3, 0.8], [0.36, 0.46]]) { across(m, s * (H - 0.16), y, z - 0.31, s * (H + out), y + 0.045, z + 0.31, 'wood', { tint: C.plank }); } for (const q of [-0.32, 0.29]) across(m, s * (H - 0.1), 0.44, z + q, s * (H + 0.3), F - 0.05, z + q + 0.03, 'metal', { tint: C.iron, faces: 'nsew' }); }
}

/** A tin roof: its boards' edge under it, seams across, a moulding under the eaves. */
function roof(m, plan, W, o = {}) {
  const h = plan.len / 2, tin = W.freight ? ['wood', '#a99a86'] : ['metal', C.tin], fr = W.trim ?? C.cream, X = 2.62;
  for (const b of plan.boxes) { const [x0, y0, z0, x1, y1, z1, mat, how] = b; if (mat !== 'roof' || how || y1 > ROOF + 0.01) continue; const raised = plan.boxes.some((q) => q[6] === 'roof' && abs(q[4] - CAP) < 0.02);
    m.box(x0, ROOF - 0.045, z0, x1, ROOF, z1, tin[0], { tint: tin[1], grain: 'x', split: 1.3, faces: 'nsewu', edge: false, world: true }); m.box(x0 + 0.03, y0, z0 + 0.02, x1 - 0.03, ROOF - 0.045, z1 - 0.02, 'wood', { tint: fr, faces: 'nsewd', grain: 'z' }); void raised; }
  const strips = plan.boxes.filter((b) => b[6] === 'roof' && b[4] <= ROOF + 0.01), za = -h + PORCH + 0.02, zb = -za, high = plan.boxes.some((q) => q[6] === 'roof' && abs(q[4] - CAP) < 0.02), a = high ? za + 1.28 : 0, b = -a; void strips;
  const n = round((zb - za) / 0.78); for (let i = 1; i < n; i++) { const z = za + ((zb - za) * i) / n, hole = high && z > a - 0.02 && z < b + 0.02; for (const [p, q] of hole ? [[-X, -CL], [CL, X]] : [[-X, X]]) { if (W.freight) continue; m.box(p, ROOF, z - 0.016, q, ROOF + 0.026, z + 0.016, 'metal', { tint: C.seam, faces: 'nsuew', edge: false }); } }
  for (const s of [-1, 1]) { across(m, s * (H + 0.005), TOP - 0.13, za, s * (H + 0.09), TOP, zb, 'wood', { tint: W.freight ? fr : C.gold, grain: 'z' }); across(m, s * X, ROOF - 0.06, za, s * (X + 0.03), ROOF + 0.012, zb, 'metal', { tint: W.freight ? '#6a5a48' : '#8d9388' }); }
  if (!high) { for (const q of plan.boxes) if (q[6] === 'planks' && !q[7] && q[1] > ROOF - 0.01 && q[4] < ROOF + 0.1) { const w = (q[3] - q[0]) / 3; for (let i = 0; i < 3; i++) m.box(q[0] + i * w + 0.008, q[1], q[2], q[0] + (i + 1) * w - 0.008, q[4], q[5], 'wood', { tint: dim('#c4a679', [1, 0.93, 1.05][i]), grain: 'z', split: 1.8 }); for (let z = q[2] + 0.3; z < q[5]; z += 1.5) m.box(q[0] - 0.08, ROOF, z - 0.05, q[3] + 0.08, q[1] + 0.02, z + 0.05, 'wood', { tint: '#6b5240' }); } }
  if (!high) return;
  // the raised strip with its little panes, a cap of tin over it, a board to walk on
  for (const s of [-1, 1]) { const x = s * (CL - 0.01), f = s > 0 ? 'e' : 'w', put = (y0, z0, y1, z1, t) => across(m, s * 1.04, y0, z0, x, y1, z1, 'wood', { tint: t, faces: f, grain: 'z' }); put(ROOF, a, 4.21, b, C.cream); put(4.41, a, 4.5, b, C.cream); let z = a; for (let q = a + 0.27; q + 0.95 < b + 0.02; q += 1.2) { put(4.21, z, 4.41, q, C.cream); const g = [[x - s * 0.02, 4.21, q], [x - s * 0.02, 4.21, q + 0.95], [x - s * 0.02, 4.41, q + 0.95], [x - s * 0.02, 4.41, q]]; m.quad(...(s > 0 ? [g[1], g[0], g[3], g[2]] : g), 'cloth', { tints: ['#3f6a70', '#3f6a70', '#9cc3c2', '#86b0b2'] }); m.box(min(x, x - s * 0.02), 4.21, q + 0.46, max(x, x - s * 0.02), 4.41, q + 0.5, 'wood', { tint: C.gold, faces: f, edge: false }); z = q + 0.95; } put(4.21, z, 4.41, b, C.cream); across(m, x, ROOF, a, x + s * 0.03, ROOF + 0.03, b, 'metal', { tint: C.seam }); }
  for (const e of [-1, 1]) across(m, -CL, ROOF, e * b, CL, 4.5, e * (b - 0.05), 'wood', { tint: C.cream }); m.box(-CL - 0.05, 4.49, a - 0.05, CL + 0.05, CAP, b + 0.05, 'metal', { tint: C.tin, faces: 'nsewud', split: 1.3, world: true, edge: false }); const k = round((b - a) / 0.78); for (let i = 0; i <= k; i++) { const z = a + ((b - a) * i) / k; m.box(-CL - 0.05, CAP, z - 0.016, CL + 0.05, CAP + 0.022, z + 0.016, 'metal', { tint: C.seam, faces: 'nsuew', edge: false }); }
  for (let i = 0, z = a + 1.1; z < b - 0.6; z += 2.6, i++) for (const s of [i % 2 ? 1 : -1]) turn(m, 'y', [s * 1.86, ROOF, z], [[0.08, 0], [0.08, 0.13], [0.15, 0.15], [0.12, 0.22], [0, 0.25]], 9, 'metal', { tint: stand('#8f9388', 0.6) });
}

/** The ends: the wall, the frame round the door, the corner posts, a lantern, the brake. */
function ends(m, plan, W) {
  const h = plan.len / 2, zw = h - PORCH, t = W.trim ?? W.frame ?? C.cream, L = W.wall[0] === 'siding' ? 'siding' : W.freight ? 'boards' : 'bead';
  for (const e of [-1, 1]) { const f = e < 0 ? 'n' : 's', z = e * zw, put = (x0, y0, x1, y1, d, tint, S = 'wood', o = {}) => across(m, x0, y0, z, x1, y1, z + e * d, S, { tint, faces: e < 0 ? 'newud' : 'sewud', ...o });
    for (const [x0, y0, x1, y1] of [[-H, F, -0.6, TOP], [0.6, F, H, TOP], [-0.6, 3.35, 0.6, TOP]]) m.box(x0, y0, min(z, z - e * 0.14), x1, y1, max(z, z - e * 0.14), L, { tint: W.wall[1], faces: f, world: true, edge: false, split: 1.3, grain: 'y' });
    for (const s of [-1, 1]) { put(s * 0.6 - (s > 0 ? 0 : 0.1), F, s * 0.6 + (s > 0 ? 0.1 : 0), 3.36, 0.045, t, 'wood', { grain: 'y' }); m.box(min(s * 0.6, s * 0.56), F, min(z + e * 0.02, z - e * 0.15), max(s * 0.6, s * 0.56), 3.35, max(z + e * 0.02, z - e * 0.15), 'wood', { tint: dim(t, 0.85), faces: s > 0 ? 'w' : 'e' }); put(s * H - (s > 0 ? 0.13 : 0), F, s * H + (s > 0 ? 0 : 0.13), TOP, 0.035, t, 'wood', { grain: 'y' }); }
    put(-0.74, 3.35, 0.74, 3.49, 0.06, t); put(-0.78, 3.49, 0.78, 3.53, 0.09, W.freight ? dim(t, 1.1) : C.gold); m.box(-0.6, 3.31, min(z + e * 0.02, z - e * 0.15), 0.6, 3.35, max(z + e * 0.02, z - e * 0.15), 'wood', { tint: dim(t, 0.8), faces: 'd' }); m.box(-0.6, F - 0.01, min(z, z - e * 0.14), 0.6, F + 0.006, max(z, z - e * 0.14), 'wood', { tint: C.dark, faces: 'u' });
    if (!W.freight) { put(-H + 0.13, TOP - 0.42, H - 0.13, TOP - 0.02, 0.028, W.board); for (const v of [TOP - 0.44, TOP - 0.05]) put(-H + 0.13, v, H - 0.13, v + 0.03, 0.05, C.gold, 'metal'); for (const s of [-1, 1]) for (const [p, q, r, v] of [[1.0, F + 0.2, 1.74, 2.0], [0.95, 2.16, 1.2, 3.4]]) { const a = s * p, b = s * r, o = { edge: false }; void q; put(min(a, b), F + 0.2 + (p < 1 ? 0.96 : 0), max(a, b), F + 0.225 + (p < 1 ? 0.96 : 0), 0.01, C.gold, 'metal', o); put(min(a, b), v, max(a, b), v + 0.025, 0.01, C.gold, 'metal', o); for (const u of [a, b]) put(u - 0.0125, F + 0.2 + (p < 1 ? 0.96 : 0), u + 0.0125, v, 0.01, C.gold, 'metal', o); } }
    // a lantern on the plan's side of the door, by day a pale glass
    { const x = -1.06, y = 2.9, q = z + e * 0.11; m.box(x - 0.09, y - 0.05, q - 0.09, x + 0.09, y, q + 0.09, 'metal', { tint: C.gold }); m.box(x - 0.07, y, q - 0.07, x + 0.07, y + 0.24, q + 0.07, 'cloth', { tint: '#f3dfa6' }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(x + a * 0.075 - 0.01, y, q + b * 0.075 - 0.01, x + a * 0.075 + 0.01, y + 0.24, q + b * 0.075 + 0.01, 'metal', { tint: C.gold, faces: 'nsew', edge: false }); m.lathe(x, y + 0.24, q, [[0.13, 0], [0.13, 0.03], [0.05, 0.1], [0.05, 0.15], [0, 0.16]], 8, 'metal', { tint: C.gold }); m.rod([x, y + 0.2, z], [x, y + 0.2, q - e * 0.05], 0.016, 0.016, 5, 'metal', { tint: C.iron }); }
    brake(m, -e * 1.6, e * (h - 0.13), F, F + 1.38, '#55565c'); }
  ladders(m, plan, W.freight ? C.iron : C.gold); rails(m, plan, W.freight ? '#6a6b70' : C.gold, W.freight ? C.iron : '#c49a48', { every: 0.7 });
}

/** A car with windows: boards, a painted board with its word under the eaves, frames with round heads, gold lines, its name in the middle. */
function saloonCar(m, plan, W) {
  const CR = W.frame ?? C.cream, h = plan.len / 2, za = -h + PORCH, zb = -za, mid = plan.car === 'express' || plan.car === 'caboose';
  for (const [x0, y0, z0, x1, y1, z1, mat, how] of plan.boxes) { if (mat !== 'planks' || how || y0 < F - 0.01 || y1 > TOP + 0.01 || x1 - x0 > 0.2 || abs(x0) < 2.3) continue; m.box(x0, y0, z0, x1, y1, z1, W.wall[0], { tint: W.wall[1], faces: x0 < 0 ? 'w' : 'e', world: true, edge: false, split: 1.3 }); }
  for (const s of [-1, 1]) {
    side(m, s, za, F - 0.02, zb, F + 0.13, 0.05, CR, 'wood', { grain: 'z' }); for (const [a, b] of [[za, za + 0.13], [zb - 0.13, zb]]) side(m, s, a, F + 0.13, b, TOP - 0.13, 0.035, CR, 'wood', { grain: 'y' });
    side(m, s, za + 0.13, 3.4, zb - 0.13, TOP - 0.1, 0.026, W.board, 'wood', { grain: 'z', split: 1.8 }); for (const v of [3.375, TOP - 0.15]) side(m, s, za + 0.13, v, zb - 0.13, v + 0.032, 0.05, C.gold, 'metal'); word(m, W.word, s * (H + 0.028), 3.63, 0, 0.31, zb - za - 1.6, s, W.ink, { shade: W.ink[1] === 'f' ? '#1f3328' : '#c9a24e' });
    const P = plan.panes.filter((p) => sign(p.x) === s).sort((p, q) => p.z - q.z), low = min(...P.map((p) => p.y)), belt = min(2.05, low - 0.1);
    side(m, s, za + 0.13, belt - 0.035, zb - 0.13, belt + 0.035, 0.05, CR, 'wood', { grain: 'z' });
    if (W.dado !== W.wall[1]) side(m, s, za + 0.13, F + 0.13, zb - 0.13, belt - 0.035, 0.012, W.dado, 'bead', { split: 1.3, edge: false, world: true });
    for (const p of P) { const a = p.z - p.w / 2, b = p.z + p.w / 2, y0 = p.y, y1 = p.y + p.h, t = 0.085, X = (za2, ya, zb2, yb, d, tint = CR) => across(m, s * (IN + 0.01), ya, za2, s * (H + d), yb, zb2, 'wood', { tint, grain: yb - ya > zb2 - za2 ? 'y' : 'z' }); X(a - t, y0 - 0.02, a, y1 + t, 0.05); X(b, y0 - 0.02, b + t, y1 + t, 0.05); X(a - t, y1, b + t, y1 + t, 0.05); X(a - t - 0.04, y0 - 0.07, b + t + 0.04, y0, 0.1); side(m, s, a - t - 0.03, y1 + t, b + t + 0.03, y1 + t + 0.03, 0.08, C.gold, 'metal');
      const N = 6, r = p.w / 2, k = min(0.2, p.h * 0.24), x = s * (H + 0.015); for (let i = 0; i < N; i++) { const Q = (q) => [p.z - cos((q / N) * PI) * r, y1 - k + sin((q / N) * PI) * k], [zc, yc] = Q(i), [zd, yd] = Q(i + 1); m.sheet([x, yc, zc], [x, yd, zd], [x, y1, zd], [x, y1, zc], 'wood', { tint: CR }); } }
    // the field under the windows: gold lines, and the name in the middle
    const y0 = F + 0.24, y1 = belt - 0.12, nw = W.name ? (W.name === 'CABOOSE 13' ? 1.75 : 2.5) : 0, d = W.dado !== W.wall[1] ? 0.02 : 0.01, gold = W.dado === '#e0cd9c' ? C.green : C.gold;
    if (W.name) { const at = 0; side(m, s, at - nw / 2 - 0.14, y0 - 0.02, at + nw / 2 + 0.14, y1 + 0.02, 0.03, W.plate ?? C.deep, 'wood'); lined(m, s, at - nw / 2 - 0.1, y0 + 0.02, at + nw / 2 + 0.1, y1 - 0.02, 0.018, C.gold, 0.036); word(m, W.name, s * (H + 0.032), (y0 + y1) / 2, at, (y1 - y0) * 0.56, nw, s, '#f0cd7c'); for (const q of [-1, 1]) { const a = q < 0 ? za + 0.27 : at + nw / 2 + 0.3, b = q < 0 ? at - nw / 2 - 0.3 : zb - 0.27, n = max(1, round((b - a) / 2.2)); for (let i = 0; i < n; i++) lined(m, s, a + ((b - a) * i) / n + (i ? 0.06 : 0), y0, a + ((b - a) * (i + 1)) / n - (i < n - 1 ? 0.06 : 0), y1, 0.022, gold, d); } }
    if (plan.car === 'express') { // the great sliding door with its bars and rail, its number, the notice
      side(m, s, -1.15, F + 0.05, 1.15, 3.32, 0.07, '#5a7d63', 'bead', { split: 1, grain: 'y' }); for (const [a, b] of [[-1.15, -1.0], [1.0, 1.15], [-0.07, 0.07]]) side(m, s, a, F + 0.05, b, 3.32, 0.1, C.cream, 'wood', { grain: 'y' }); for (const v of [F + 0.05, 2.18, 3.18]) side(m, s, -1.15, v, 1.15, v + 0.14, 0.1, C.cream); side(m, s, -1.35, 3.32, 3.0, 3.38, 0.13, C.iron, 'metal'); for (const z of [-0.8, 0.8]) side(m, s, z - 0.05, 3.16, z + 0.05, 3.44, 0.15, C.iron, 'metal'); side(m, s, 0.8, F + 0.85, 0.88, F + 1.35, 0.16, C.gold, 'metal'); word(m, 'RIO SECO', s * (H + 0.012), 1.72, 3.75, 0.36, 2.2, s, '#f0cd7c', { shade: '#1f3328' }); word(m, '27', s * (H + 0.012), 1.72, -3.8, 0.5, 1, s, '#f0cd7c', { shade: '#1f3328' }); lined(m, s, za + 0.27, F + 0.26, -1.45, belt + 0.42, 0.022, C.gold, 0.01); lined(m, s, 1.45, F + 0.26, zb - 0.27, belt + 0.42, 0.022, C.gold, 0.01); }
  } void mid;
  for (const [x0, y0, z0, x1, y1, z1, mat, how] of plan.boxes) if (mat === 'iron' && !how && y1 > 4.3) pipe(m, (x0 + x1) / 2, (z0 + z1) / 2, y1);
}
/** A stove's pipe over the roof with its hat. */
function pipe(m, x, z, y1) { m.lathe(x, ROOF, z, [[0.17, 0], [0.12, 0.06]], 9, 'metal', { tint: '#6a6b70' }); m.lathe(x, ROOF, z, [[0.085, 0], [0.085, y1 - ROOF - 0.1]], 9, 'metal', { tint: '#4a4b50' }); for (const s of [-1, 1]) m.box(x + s * 0.07 - 0.01, y1 - 0.12, z - 0.01, x + s * 0.07 + 0.01, y1 - 0.02, z + 0.01, 'metal', { tint: '#4a4b50', faces: 'nsew' }); m.lathe(x, y1 - 0.04, z, [[0.17, 0], [0.02, 0.09], [0, 0.09]], 9, 'metal', { tint: '#5a5b60', foot: true }); }

/** The box car and the stock car: a frame outside, sliding doors, slats. */
function freight(m, plan, W) {
  const h = plan.len / 2, za = -h + PORCH, zb = -za, stock = plan.car === 'stock', t = W.trim, R = (i) => { const v = sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
  for (const [x0, y0, z0, x1, y1, z1, mat, how] of plan.boxes) {
    if (mat !== 'planks' || how || y1 > TOP + 0.01 || abs(x0) < 2.3 || abs(x1) < 2.3) continue; const s = sign(x0), out = s < 0 ? 'w' : 'e';
    if (abs(x1) > 2.55 || abs(x0) > 2.55 || (x0 >= 2.5 && !stock)) { for (const [a, b] of [[0, 1]]) m.box(x0, y0, z0 + a, x1, y1, z0 + (z1 - z0) * b, 'boards', { tint: W.door ?? '#b98a48', grain: 'y', split: 0.9 }); for (const [a, b] of [[z0, z0 + 0.16], [z1 - 0.16, z1]]) m.box(x1, y0, a, x1 + 0.03, y1, b, 'wood', { tint: t, grain: 'y' }); for (const v of [y0, (y0 + y1) / 2 - 0.07, y1 - 0.14]) m.box(x1, v, z0 + 0.16, x1 + 0.03, v + 0.14, z1 - 0.16, 'wood', { tint: t }); m.rod([x1 + 0.03, y0 + 0.16, z0 + 0.2], [x1 + 0.03, (y0 + y1) / 2 - 0.09, z1 - 0.2], 0.05, 0.05, 4, 'wood', { tint: t }); m.rod([x1 + 0.03, y1 - 0.16, z0 + 0.2], [x1 + 0.03, (y0 + y1) / 2 + 0.09, z1 - 0.2], 0.05, 0.05, 4, 'wood', { tint: t }); m.box(x1, y0 + 0.9, z0 + 0.03, x1 + 0.07, y0 + 1.3, z0 + 0.1, 'metal', { tint: C.iron }); continue; } // the door, slid back
    if (stock && y1 - y0 < 0.25) { const n = 4; for (let i = 0; i < n; i++) { const a = z0 + ((z1 - z0) * i) / n, k = i + round(y0 * 10) + (s > 0 ? 40 : 0); m.box(x0, y0 + (R(k) - 0.5) * 0.03, a + 0.004, x1, y1 + (R(k + 9) - 0.5) * 0.03, a + (z1 - z0) / n - 0.004, 'wood', { tint: W.slats[Math.floor(R(k + 3) * 4)], grain: 'z' }); } continue; }
    if (stock && z1 - z0 < 0.2) { m.box(x0, y0, z0, x1, y1, z1, 'wood', { tint: t, grain: 'y' }); continue; }
    m.box(x0, y0, z0, x1, y1, z1, W.wall[0], { tint: W.wall[1], faces: stock ? 'nsewud' : out + (y0 > 3 ? 'd' : 'ns'), world: true, edge: false, split: 1.3 });
  }
  for (const s of [-1, 1]) {
    side(m, s, za, F - 0.02, zb, F + 0.14, 0.06, t, 'wood', { grain: 'z' }); side(m, s, za, TOP - 0.28, zb, TOP - 0.13, 0.05, t, 'wood', { grain: 'z' }); for (const [a, b] of [[za, za + 0.15], [zb - 0.15, zb]]) side(m, s, a, F + 0.14, b, TOP - 0.28, 0.05, t, 'wood', { grain: 'y' });
    const open = !stock && s > 0 ? [-1.4, 1.4] : null, slid = open ? [1.4, 4.4] : null, n = 9, dz = (zb - za) / n;
    if (stock) { side(m, s, za + 0.15, 2.0, zb - 0.15, 2.12, 0.05, t, 'wood', { grain: 'z' }); for (let i = 0; i < 8; i++) { const a = -5.2 + i * 1.3 + 0.08, b = a + 1.14, up = i < 4; m.rod([s * (H + 0.03), up ? F + 0.16 : 2.0, a], [s * (H + 0.03), up ? 2.0 : F + 0.16, b], 0.045, 0.045, 4, 'wood', { tint: dim(t, 1.1) }); side(m, s, a - 0.14, F + 0.14, a - 0.02, 2.0, 0.045, t, 'wood', { grain: 'y' }); } side(m, s, -2.72, 2.62, 2.72, 3.12, 0.035, '#e0cfa6', 'wood', { grain: 'z', split: 1.6 }); word(m, W.sign[0], s * (H + 0.037), 2.87, 0, 0.36, 3.2, s, W.ink); }
    else { for (let i = 1; i < n; i++) { const z = za + i * dz; if (open && z > open[0] - 0.1 && z < slid[1]) continue; side(m, s, z - 0.06, F + 0.14, z + 0.06, TOP - 0.28, 0.05, t, 'wood', { grain: 'y' }); }
      if (open) { for (const q of open) side(m, s, q - (q < 0 ? 0.1 : 0), F, q + (q < 0 ? 0 : 0.05), 3.5, 0.06, t, 'wood', { grain: 'y' }); side(m, s, -1.5, 3.5, 4.5, 3.57, 0.14, C.iron, 'metal'); side(m, s, -1.5, 3.57, 4.5, 3.63, 0.1, t); word(m, W.sign[0], H + 0.055, 2.75, -3.55, 0.5, 3.0, s, W.ink, { shade: W.shade }); word(m, W.sign[1], H + 0.055, 2.05, -3.55, 0.34, 1.4, s, W.ink, { shade: W.shade }); }
      else { side(m, s, -1.35, F + 0.06, 1.35, 3.46, 0.07, W.door ?? '#b98a48', 'boards', { grain: 'y', split: 0.9 }); for (const [a, b] of [[-1.35, -1.19], [1.19, 1.35]]) side(m, s, a, F + 0.06, b, 3.46, 0.1, t, 'wood', { grain: 'y' }); for (const v of [F + 0.06, 2.2, 3.3]) side(m, s, -1.19, v, 1.19, v + 0.15, 0.1, t); side(m, s, -1.5, 3.5, 4.4, 3.57, 0.13, C.iron, 'metal'); word(m, W.sign[0], s * (H + 0.055), 2.75, -3.6, 0.5, 3.0, s, W.ink, { shade: W.shade }); word(m, W.sign[1], s * (H + 0.055), 2.75, 3.6, 0.5, 1.6, s, W.ink, { shade: W.shade }); } }
  }
}

/** The flat car and what is lashed on it. */
function flat(m, plan, W) {
  const TIM = ['#d0a868', '#bd9254', '#dcb878', '#c69e60', '#b08748']; let k = 0;
  for (const [x0, y0, z0, x1, y1, z1, mat, how] of plan.boxes) {
    if (how || y0 < F - 0.01) continue;
    if (mat === 'planks') { const along = z1 - z0 > x1 - x0, n = 2, q = (y1 - y0) / n; for (let i = 0; i < n; i++) m.box(x0, y0 + i * q + 0.006, z0, x1, y0 + (i + 1) * q, z1, 'wood', { tint: dim(W.side ?? '#a5794a', i ? 1.08 : 0.94), grain: along ? 'z' : 'x', split: 1.6 }); if (along) word(m, 'RIO SECO & WESTERN', (x0 < 0 ? x0 : x1) + sign(x0) * 0.004, (y0 + y1) / 2, 0, 0.24, 5, sign(x0), '#f0e0b4'); continue; }
    if (mat === 'post') { m.box(x0 - (x0 < 0 ? 0.03 : 0), y0 - 0.55, z0, x1 + (x0 < 0 ? 0 : 0.03), y1, z1, 'wood', { tint: C.dark, grain: 'y' }); continue; }
    if (mat === 'cloth') { load(m, x0, y0, z0, x1, y1, z1, W.tarp); continue; }
    if (W.bales) bales(m, x0, y0, z0, x1, y1, z1); else timber(m, x0, y0, z0, x1, y1, z1, TIM, k++);
  }
  rails(m, plan, '#6a6b70', C.iron, { bare: false }); void W;
}
/** Sawn timber in layers, its ends uneven, two chains over it. */
function timber(m, x0, y0, z0, x1, y1, z1, K, k) { const L = max(2, round((y1 - y0) / 0.15)), n = max(2, round((x1 - x0) / 0.3)); for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) { const a = m.any(0.16) - 0.04, b = m.any(0.16) - 0.04, edge = i === 0 || i === n - 1 || j === L - 1; m.box(x0 + ((x1 - x0) * i) / n + 0.005, y0 + ((y1 - y0) * j) / L, z0 + max(0, a), x0 + ((x1 - x0) * (i + 1)) / n - 0.005, y0 + ((y1 - y0) * (j + 1)) / L - 0.012, z1 - max(0, b), 'wood', { tint: K[Math.floor(m.any(5))], grain: 'z', faces: edge ? 'nsewu' : 'ns', split: 2 }); } for (const t of [0.2, 0.8]) { const z = z0 + (z1 - z0) * t; m.box(x0 - 0.025, y0, z - 0.03, x0 + 0.004, y1 + 0.02, z + 0.03, 'metal', { tint: C.iron }); m.box(x1 - 0.004, y0, z - 0.03, x1 + 0.025, y1 + 0.02, z + 0.03, 'metal', { tint: C.iron }); m.box(x0 - 0.025, y1 - 0.004, z - 0.03, x1 + 0.025, y1 + 0.022, z + 0.03, 'metal', { tint: C.iron }); } void k; }
/** Something under a tarpaulin, roped down: its top flat (one stands on it), its sides hung in folds. */
function load(m, x0, y0, z0, x1, y1, z1, t = '#c4b48c') { const y = y1, P = []; const N = 7, M = 4; const ring = []; for (let i = 0; i <= N; i++) ring.push([x1, z1 - ((z1 - z0) * i) / N, 1, 0]); for (let i = 1; i <= M; i++) ring.push([x1 - ((x1 - x0) * i) / M, z0, 0, -1]); for (let i = 1; i <= N; i++) ring.push([x0, z0 + ((z1 - z0) * i) / N, -1, 0]); for (let i = 1; i < M; i++) ring.push([x0 + ((x1 - x0) * i) / M, z1, 0, 1]); m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], 'cloth', { tint: dim(t, 1.06), split: 1 }); for (let i = 0; i < ring.length; i++) { const A = ring[i], B = ring[(i + 1) % ring.length], o = (q, j) => [q[0] + q[2] * (j % 2 ? 0.05 : 0.005), y0 + 0.02 + (j % 2 ? 0.03 : 0.0), q[1] + q[3] * (j % 2 ? 0.05 : 0.005)]; m.quad(o(A, i), o(B, i + 1), [B[0], y, B[1]], [A[0], y, A[1]], 'cloth', { tint: dim(t, i % 2 ? 0.86 : 1.0) }); } for (const q of [0.18, 0.5, 0.82]) { const z = z0 + (z1 - z0) * q; m.rod([x0 - 0.03, y + 0.01, z], [x1 + 0.03, y + 0.01, z], 0.016, 0.016, 5, 'cloth', { tint: '#8a6f4a' }); for (const [x, s] of [[x0, -1], [x1, 1]]) m.rod([x + s * 0.03, y + 0.01, z], [x + s * 0.07, y0, z], 0.016, 0.016, 5, 'cloth', { tint: '#8a6f4a' }); } void P; }

/** Bales of wool in rows and layers, sewn in pale cloth, three hoops of iron round each. */
function bales(m, x0, y0, z0, x1, y1, z1) {
  const nx = max(1, round((x1 - x0) / 0.95)), nz = max(1, round((z1 - z0) / 1.15)), ny = max(1, round((y1 - y0) / 0.52)), K = ['#bfae86', '#ad9b72', '#ccbb94', '#a28e68'];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nz; i++) for (let k = 0; k < nx; k++) { const a = x0 + ((x1 - x0) * k) / nx + 0.012, b = x0 + ((x1 - x0) * (k + 1)) / nx - 0.012, c = z0 + ((z1 - z0) * i) / nz + 0.012 + m.any(0.02), d = z0 + ((z1 - z0) * (i + 1)) / nz - 0.012 - m.any(0.02), p = y0 + ((y1 - y0) * j) / ny, q = y0 + ((y1 - y0) * (j + 1)) / ny - 0.004, t = K[Math.floor(m.any(4))];
    m.cushion(a, p, c, b, q, d, 0.07, 'cloth', { tint: t, all: true }); for (const u of [0.18, 0.5, 0.82]) { const z = c + (d - c) * u; m.box(a - 0.006, p + 0.03, z - 0.018, b + 0.006, q + (j === ny - 1 ? 0.014 : -0.03), z + 0.018, 'metal', { tint: '#5a5048', faces: 'ewu', edge: false }); } }
}
/** The gang's own: a longhorn's skull over the door one comes to first, and two words on the door that stays shut. */
function mark(m, plan) {
  const z = plan.len / 2 - PORCH, y = 3.72, B = '#efe4c8', D = '#4a3c30'; m.push(0, y, z + 0.1);
  m.lathe(0, 0, 0, [[0, -0.2], [0.05, -0.19], [0.055, -0.1], [0.1, 0.02], [0.12, 0.1], [0.07, 0.16], [0, 0.17]], 7, 'plaster', { tint: B }); for (const s of [-1, 1]) { m.box(s * 0.055 - 0.022, 0.03, 0.075, s * 0.055 + 0.022, 0.075, 0.12, 'plaster', { tint: D }); m.box(s * 0.02 - 0.009, -0.17, 0.03, s * 0.02 + 0.009, -0.12, 0.062, 'plaster', { tint: D }); const P = [[0.09, 0.11, 0.045], [0.34, 0.1, 0.04], [0.56, 0.15, 0.03], [0.7, 0.27, 0.018], [0.75, 0.39, 0.004]]; for (let i = 0; i < 4; i++) m.rod([s * P[i][0], P[i][1], 0], [s * P[i + 1][0], P[i + 1][1], 0.02 * i], P[i][2], P[i + 1][2], 7, 'plaster', { tint: ['#d9c7a0', '#cdb68a', '#a88c62', '#5f4c3a'][i] }); } m.pop();
  word(m, 'KEEP', -(H + 0.085), 2.9, 0, 0.34, 1.8, -1, '#efe6d0'); word(m, 'OUT', -(H + 0.085), 1.78, 0, 0.34, 1.6, -1, '#efe6d0');
}
/** The outside of one car. */
export function outside(plan) {
  const m = new Mesh(), key = plan.car, W = WEAR[plan.second ? `${key}2` : key]; under(m, plan, W); if (key === 'flat') { flat(m, plan, W); return m; }
  if (W.freight) freight(m, plan, W); else saloonCar(m, plan, W); ends(m, plan, W); if (W.gang) mark(m, plan); roof(m, plan, W); if (key === 'caboose') lookout(m, plan); return m;
}
/** The caboose's box on the roof with its panes, a ladder's worth of rails, the tail lamps, a flag. */
function lookout(m, plan) {
  const X = 1.25, Z = 1.3, y0 = ROOF, y1 = 5.0, w = { tint: '#cf9f4c', world: true, edge: false }; for (const s of [-1, 1]) { m.box(min(s * X, s * (X - 0.06)), y0, -Z, max(s * X, s * (X - 0.06)), y0 + 0.24, Z, 'bead', { ...w, faces: s > 0 ? 'e' : 'w' }); m.box(-X, y0, min(s * Z, s * (Z - 0.06)), X, y0 + 0.24, max(s * Z, s * (Z - 0.06)), 'bead', { ...w, faces: s > 0 ? 's' : 'n' }); }
  const pane = (a, b, n, f) => { for (let i = 0; i < n; i++) f(a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n); }, G = { tints: ['#3f6a70', '#3f6a70', '#a6cbc8', '#8bb5b6'] };
  for (const s of [-1, 1]) { pane(-Z + 0.06, Z - 0.06, 3, (a, b) => { const x = s * (X - 0.03), q = [[x, y0 + 0.24, a], [x, y0 + 0.24, b], [x, y1 - 0.1, b], [x, y1 - 0.1, a]]; m.quad(...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), 'cloth', G); across(m, s * (X - 0.05), y0 + 0.24, a - 0.03, s * (X + 0.02), y1 - 0.1, a + 0.03, 'wood', { tint: C.cream }); across(m, s * (X - 0.05), y0 + 0.24, b - 0.03, s * (X + 0.02), y1 - 0.1, b + 0.03, 'wood', { tint: C.cream }); }); pane(-X + 0.06, X - 0.06, 3, (a, b) => { const z = s * (Z - 0.03), q = [[a, y0 + 0.24, z], [b, y0 + 0.24, z], [b, y1 - 0.1, z], [a, y1 - 0.1, z]]; m.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), 'cloth', G); across(m, a - 0.03, y0 + 0.24, s * (Z - 0.05), a + 0.03, y1 - 0.1, s * (Z + 0.02), 'wood', { tint: C.cream }); across(m, b - 0.03, y0 + 0.24, s * (Z - 0.05), b + 0.03, y1 - 0.1, s * (Z + 0.02), 'wood', { tint: C.cream }); }); }
  for (const [v, h] of [[y0 + 0.2, 0.05], [y1 - 0.12, 0.13]]) m.box(-X - 0.03, v, -Z - 0.03, X + 0.03, v + h, Z + 0.03, 'wood', { tint: v > 4.6 ? C.green : C.cream, faces: 'nsewu' }); m.box(-1.4, 5.0, -1.45, 1.4, 5.12, 1.45, 'metal', { tint: C.tin, split: 1.2 }); m.box(-1.43, 5.0, -1.48, 1.43, 5.05, 1.48, 'metal', { tint: C.gold });
  for (const [x0, , z0, x1, y1b, z1, mat, how] of plan.boxes) if (mat === 'iron' && !how && y1b > 4.3) pipe(m, (x0 + x1) / 2, (z0 + z1) / 2, y1b); const z = plan.len / 2 - PORCH;
  for (const s of [-1, 1]) { const x = s * 2.12, y = 2.98; m.box(x - 0.1, y - 0.06, z + 0.04, x + 0.1, y, z + 0.26, 'metal', { tint: C.gold }); m.lathe(x, y, z + 0.15, [[0.1, 0], [0.1, 0.26], [0.13, 0.28], [0.05, 0.36], [0, 0.4]], 9, 'metal', { tint: C.green }); turn(m, 'z', [x, y + 0.14, z + 0.24], [[0.085, 0], [0.085, 0.03], [0.06, 0.05], [0, 0.055]], 12, 'metal', { tints: [C.gold, '#f0b95a', '#ffdc8a'] }); }
}
