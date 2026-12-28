// The silver mine of Lantern Gulch for the game's houses.js: Wade, GD's own plan (src\data\mine.js), its rooms, timbers, heaps, lamps and posts as he
// set them, drawn whole by the studio.   Virgil, AD, 2026-12-28.
//   makeHouses({ plans: { .., ...minePlans(MINE) }, light: [.., [['mine'], mineLight]], .. })
import { Mesh, hex, dim, mix, some, pick, glow, PI, TAU, sin, cos, abs, min, max, floor, sqrt, round, lerp } from '../mission/kit.js';
import { C, rock, ground, heap, chunk, timber, lagging, lantern, spike, flame, track, tool, cart, letters, crystal, wood, trunk, skin } from './inside.js';
import { luck, smooth } from './rock.js';

/** name: [part, how bright by itself]. */
const ROOMS = { mouth: 'way', station: 'way', stope: 'stope', drift: 'east', 'powder store': 'east', hall: 'hall' };
const EXTRA = [['west', 'stope', [-12, -1.6, -7, 6.4], 2.7], ['cross', 'east', [7, 2.4, 14, 5.6], 2.7], ['sill', 'east', [17.2, -3.65, 18.4, -2.35], 2.2], ['fall', 'way', [-1.7, -10, 1.7, -2], 2.9], ['back', 'hall', [-17.1, -24, -13.9, -22], 2.8]];
const part = (x, z) => (abs(z) > 23.98 ? 'out' : x < -7.3 && z > -8.6 ? 'stope' : x > 7.3 && z > -8.9 ? 'east' : z < -9.7 ? 'hall' : 'way');
/** The heart of the vein: a hollow full of crystals, over the stage. [x, y, z, its three half sizes] */
/** Where the vein flashes as one walks past it, [x, y, z]; there once the mine is built (gulch.js draws them). */
export const SPARKS = [];
export const HEART = [-17.5, 4.6, -7.15, 1.3, 1.0, 1.0];

export function minePlans(M) {
  const plan = M.mine; if (!plan?.dug) return {};
  const D = plan.dug, F = D.fronts, hid = plan.boxes.filter((b) => b[7] === 'hid'), heavy = plan.boxes.filter((b) => b[6] === 'darkWood' && !b[7]), stage = plan.boxes.filter((b) => b[6] === 'post'), cartAt = heavy.find((b) => abs(b[4] - 1.05) < 0.01), bench = heavy.find((b) => abs(b[4] - 1.1) < 0.01), beams = heavy.filter((b) => b !== cartAt && b !== bench);
  const isHeap = (b) => D.heaps.some(([x, z, w, h, d]) => abs(b[0] - (x - w / 2)) < 0.01 && abs(b[2] - (z - d / 2)) < 0.01 && abs(b[4] - h) < 0.01), hard = hid.filter((b) => !isHeap(b)), others = plan.boxes.filter((b) => !['hid', 'see', 'rail', 'air', 'bars'].includes(b[7])), solid = [...hard, [-26, -0.4, -24, 26, 0, 24, 'rock'], ...others, ...hid.filter(isHeap)];
  const rooms = [...plan.rooms.map((r) => ({ name: r.name, part: ROOMS[r.name] ?? 'way', rect: r.rect, y: 0, h: D.open.find((o) => abs(o[0] - r.rect[0]) < 0.01 && abs(o[1] - r.rect[1]) < 0.01)?.[4] ?? 3 })), ...EXTRA.map(([name, p, rect, h]) => ({ name, part: p, rect, y: 0, h }))].map((r) => ({ ...r, floor: 1, paint: { wall: null }, base: 0.13 }));
  const lamps = [...plan.lamps.map((l) => ({ ...l, power: l.x < -16.9 && l.x > -18 && l.z > -3 ? 1.55 : l.y > 3 ? 1.35 : l.y > 2.05 ? 1.1 : 0.95 })), { x: -17.7, y: 3.7, z: -6.1, kind: 'table', power: 0.5 }, { x: 15.0, y: 1.5, z: 6.2, kind: 'table', power: 0.3 }, { x: 2.15, y: 2.72, z: 24.95, kind: 'lamp', power: 1.5 }];
  const doors = plan.doors.map((d, i) => ({ swing: 1, hinge: 0, ...d, id: d.id ?? `door${i + 1}`, leaf: 'plank', tint: '#a08360' }));
  const open = D.open.map((r) => [...r, r[4] > 6 ? 1.5 : r[4] > 5 ? 1.25 : r[4] > 4 ? 0.95 : r[4] < 2.4 ? 0.05 : 0.5]);
  const calm = (x, y, z) => { let k = 1; if (abs(x) < 2.6 && z > 21 && z < 24.6 && y < 4) k = 0.15; if (x > 16.8 && x < 18.8 && z > -4.4 && z < -1.6 && y < 3) k = 0.05; if (y < 0.6) k = min(k, 0.7); return k; };
  const keep = (x, y, z) => (abs(z) < 24.4 ? true : F.some((f) => (f.faces === 's' ? z > 0 : z < 0) && x > f.from - 0.6 && x < f.to + 0.6 && abs(z) < abs(f.z) + 0.7 && y < f.high + 1)) && !(F.some((f) => abs(z - f.z) < 3.4 && y > f.high - 0.9 && abs(z) < 21));

  const me = { ...plan, drawn: true, reach: [-26, -24, 26, 24], rooms, lamps, doors, look: { style: 'mine', shine: 'own', day: 1.6, base: 0.13, door: '#a08360', walls: [], hard: hard.length + 1, soft: 0.25 }, cast: [...hard, ...others.filter((b) => b[6] !== 'post')], solid, span: [56, 15, 52] };
  // What to draw: rock shuts every part off from the next, so it goes by where he stands.
  me.show = (x, y, z, d, here) => {
    if (d < 0.05) return new Set(here && ['hall', 'back'].includes(here) ? ['out', 'hall', 'way'] : ['out', 'way', 'stope', 'east', 'hall']);
    const S = new Set(['out']); if (z > 0 && d < 60) { S.add('way'); if (abs(x) < 5) S.add('hall'); } if (z < 0 && d < 60) { S.add('hall'); if (d < 6) S.add('way'); } return S;
  };
  me.build = () => {
    SPARKS.length = 0;
    const c = { out: new Mesh(), way: new Mesh(), stope: new Mesh(), east: new Mesh(), hall: new Mesh() }, on = (x, z) => c[part(x, z)];
    ground(on, D.open.map((r) => [r[0], r[1], r[2], r[3] > 23 ? 23.3 : r[3]]), [[0, 24, 0, -9], [0, 4.4, -13, 5], [-13, 5, -20, 3], [-13, 0, 0, -0.4], [0, 4, 15.6, 4], [15.6, 7, 15.6, -3], [15.6, -3, 22, -3], [0, -10, -3, -16.4], [-3, -16.4, -14.5, -15.5], [-14.5, -15.5, -15.5, -24], [-3, -16.4, 6, -16.5]]);
    { // the lamp of the back way throws its light out over the sand
      const m = c.hall, O = [-15.5, 0.005, -23.6], R = (i) => { const a = (i / 9) * PI, k = 0.9 + 0.2 * some(i, 41); return [O[0] - cos(a) * 1.75 * k, 0.005, -23.9 - sin(a) * 2.3 * k]; }; for (let i = 0; i < 9; i++) { const b = m.verts; m.tri(O, R(i + 1), R(i), 'plaster', { tint: dim('#a5794f', 0.94 + 0.1 * some(i, 42)) }); for (let j = 0; j < 3; j++) { const q = [O, R(i + 1), R(i)][j]; (m.free ??= new Map()).set(b + j, [q[0], 0.03, q[2]]); } }
    }
    const S = skin({ open, pillars: D.pillars, fronts: F, calm, keep, pocket: HEART }); const veins = rock(S, c, (x, z) => part(x, z)); veins.forEach((v, i) => { const q = v.p[0], back = q[2] < -6; if (v.part !== 'stope' || luck(i, 9, 9) > (back ? 0.6 : 0.26)) return; const e = v.p[1 + (i % (v.p.length - 1))]; SPARKS.push([0, 1, 2].map((k) => (q[k] + e[k]) / 2 + v.n[k] * 0.1)); });
    beams.forEach((b, i) => timber(on((b[0] + b[3]) / 2, (b[2] + b[5]) / 2), b, i)); stage.forEach((b, i) => timber(c.stope, b, i + 90)); D.heaps.forEach((h, i) => heap(on(h[0], h[1]), h, i + 1, h[0] < -12.5 && h[1] > -8 ? 0.42 : 0.06));
    way(c.way, plan, cartAt, bench); stope(c.stope, plan, veins); east(c.east); hall(c.hall); front(c.out);
    // the lamps: from a hook in the roof, or on an arm out of the wall
    for (const h of plan.hangs) { const w = h.hang ? null : [[1, 0], [-1, 0], [0, 1], [0, -1]].reduce((b, [dx, dz]) => { for (let t = 0.1; t < 1.2; t += 0.1) if (S.flat(h.x + dx * t, h.y, h.z + dz * t) > 0) return t < b[2] ? [dx, dz, t] : b; return b; }, [0, 0, 9]); lantern(on(h.x, h.z), h.x, h.y, h.z, h.hang ? h.hang + 0.5 : 0, w && w[2] < 5 ? w : null); }
    rubble(c, S, plan); return c;
  };
  return { mine: me };
}

// ---------------------------------------------------------------- the mouth, the station, the way that is buried
function way(m, plan, K, B) {
  track(m, 'z', 0, 5.3, 24.4, 1); track(m, 'z', 0, 1.6, 3.4, 2); track(m, 'x', 4.6, -7.4, -1.0, 3); track(m, 'x', 4.1, 1.0, 7.4, 4);
  // the iron plate where they turned the carts
  m.box(-1.0, -0.02, 3.35, 1.0, 0.05, 5.35, 'metal', { tint: '#6d6a69', top: '#8b8580', split: 1 }); for (const x of [-0.9, 0.9]) for (const z of [3.45, 4.35, 5.25]) m.lathe(x, 0.05, z, [[0.035, 0], [0.02, 0.015]], 6, 'metal', { tint: C.rust, cap: true }); m.lathe(0, 0.05, 4.35, [[0.62, 0], [0.6, 0.012], [0.52, 0.012], [0.5, 0]], 18, 'metal', { tint: '#b3a89d' });
  const Z = [23.6, 20.6, 17.4, 14.2, 11.0, 8.1]; for (let i = 0; i < Z.length - 1; i++) lagging(m, 'z', Z[i + 1], Z[i], -1.62, 1.62, 2.88, i + 3); lagging(m, 'z', -5.6, -3.2, -1.6, 1.6, 2.88, 21);
  // the frame of the mine's gate
  for (const s of [-1, 1]) m.box(s * 1.72, -0.02, 21.72, s * 1.98, 2.98, 22.08, 'wood', { tint: C.wood[1], grain: 'y', split: 1.5 }); m.box(-1.95, 2.62, 21.7, 1.95, 2.96, 22.1, 'wood', { tint: C.wood[0], grain: 'x', split: 1.5 });
  // boards behind the posts, where the wall would not hold
  for (const [s, a, b, k] of [[-1, 14.3, 17.3, 1], [1, 17.5, 20.5, 2], [1, 11.1, 14.1, 3]]) for (let i = 0; i < 4; i++) { const y = 0.25 + i * 0.6 + 0.1 * some(k, i); if (some(k, i + 5) < 0.14) continue; m.box(s * 1.6, y, a - 0.1 * some(k, i + 2), s * 1.655, y + 0.34 + 0.16 * some(k, i + 3), b + 0.12 * some(k, i + 4), 'wood', { tint: wood(k, i, 0.9), grain: 'z', split: 1.5 }); }
  // candles on the caps and the posts, some burnt out
  for (const [x, y, z, dx, dz, lit] of [[-1.4, 1.62, 20.6, 1, 0.3, 1], [1.4, 1.7, 14.2, -1, 0.2, 1], [-1.4, 1.55, 11.0, 1, 0.2, 0], [6.55, 1.6, 7.3, -1, -0.3, 1], [-6.55, 1.7, -0.4, 1, 0.4, 1], [-1.4, 1.6, -3.2, 1, 0.4, 0]]) spike(m, x, y, z, dx, dz, x + z, lit);
  // the cart that left its track, on its side, and what it carried
  if (K) { const x = (K[0] + K[3]) / 2, z = (K[2] + K[5]) / 2; m.push(K[0] + 0.02, 0.5, z, 0.06, 0, -PI / 2 + 0.05); cart(m); m.pop(); for (let i = 0; i < 15; i++) { const u = some(i, 61), v = some(i, 62) - 0.5, r = 0.18 + 0.24 * some(i, 63) * (1 - u * 0.5); chunk(m, x + 0.14 + u * 0.86, -0.03, z + v * (0.9 + u * 0.7), r * 1.2, r * (0.8 + 0.7 * (1 - u)), r * 1.1, i + 200, some(i, 64) < 0.4 ? C.quartz : pick(['#a07462', '#8a6664', '#7c626c'], i, 9)); } }
  // the bench: planks round it, a thick top, the picks to be sharpened
  if (B) { const [x0, , z0, x1, y1, z1] = B; for (let i = 0; i < 4; i++) { const y = 0.03 + i * 0.245; m.box(x0 + 0.06, y, z0 + 0.06, x1 - 0.06, y + 0.23, z1 - 0.06, 'wood', { tint: wood(77, i, 0.82), grain: 'x', faces: 'nsew', split: 1.2 }); } for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [z0 + 0.05, z1 - 0.05]) m.box(x - 0.06, 0, z - 0.06, x + 0.06, y1 - 0.09, z + 0.06, 'wood', { tint: C.old, grain: 'y' }); for (let i = 0; i < 4; i++) m.box(x0 - 0.04, y1 - 0.09, z0 + i * 0.25, x1 + 0.04, y1, z0 + 0.244 + i * 0.25, 'wood', { tint: wood(78, i, 1.12), grain: 'x' });
    [['pick', x0 + 0.25, z0 + 0.3, 0.18], ['pick', x0 + 0.35, z0 + 0.62, -0.12], ['hammer', x0 + 0.95, z1 - 0.16, 0.5]].forEach(([k, x, z, a], i) => { m.push(x, y1 + 0.03, z, a); tool(m, k, i + 5); m.pop(); }); for (let i = 0; i < 6; i++) m.rod([x1 - 0.62 + 0.03 * (i % 2), y1 + 0.016 + 0.028 * floor(i / 4), z0 + 0.12 + (i % 4) * 0.035], [x1 - 0.08, y1 + 0.016 + 0.028 * floor(i / 4), z0 + 0.1 + (i % 4) * 0.05], 0.013, 0.013, 6, 'metal', { tint: '#74767d', caps: true }); }
  // on the wall by the crates: whose shift it is, hats and coats that nobody came back for
  m.push(-6.93, 0, 2.3, PI / 2); m.box(-1.0, 1.62, 0.02, 1.0, 1.74, 0.07, 'wood', { tint: C.wood[1], grain: 'x' }); [['#5a6b6c', -0.72], ['#8a6f4c', -0.18], ['#6b5a4c', 0.5]].forEach(([t, x], i) => { m.rod([x, 1.7, 0.06], [x, 1.73, 0.17], 0.013, 0.013, 5, 'wood', { tint: C.wood[2] }); if (i === 1) { m.push(x, 1.66, 0.17, 0, 1.15); m.lathe(0, 0, 0, [[0.2, 0], [0.19, 0.012], [0.09, 0.02], [0.085, 0.1], [0.05, 0.13]], 10, 'cloth', { tint: '#6a5038', cap: true }); m.pop(); return; } const P = [[0.05, 1.72], [0.19, 1.6], [0.2, 1.2], [0.25, 0.78]]; for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const [a, y0] = P[k], [b, y1] = P[k + 1], z0 = 0.13 + 0.03 * k, q = [[x + s * b, y1, 0.09], [x, y1, z0 + 0.04], [x, y0, z0], [x + s * a, y0, 0.09]]; if (s > 0) q.reverse(); m.quad(...(s > 0 ? [q[2], q[3], q[0], q[1]] : q), 'cloth', { tint: dim(t, s > 0 ? 0.86 : 1.02) }); } }); m.pop();
}

// ---------------------------------------------------------------- the stope: the vein, the stage before it
function stope(m, plan, veins) {
  track(m, 'x', 4.6, -16, -7.4, 5); lagging(m, 'x', -10.8, -8.2, 3.5, 6.3, 2.68, 31);
  // the stage and its steps, plank by plank
  for (const s of plan.slabs) { const [x0, z0, x1, z1] = s.r, n = round((z1 - z0) / 0.24); for (let i = 0; i < n; i++) { const a = z0 + (i / n) * (z1 - z0), b = z0 + ((i + 1) / n) * (z1 - z0) - 0.008, q = lerp(x0, x1, 0.3 + 0.4 * some(i, 5)); for (const [p, r, k] of [[x0, q - 0.004, 0], [q + 0.004, x1, 1]]) m.box(p, s.y1 - 0.07, a, r, s.y1 - 0.012 * some(i, k + 9), b, 'wood', { tint: wood(i, k, 0.94), grain: 'x', split: 1.6 }); } for (let i = 0; i <= 5; i++) { const x = lerp(x0 + 0.2, x1 - 0.2, i / 5); trunk(m, [x, s.y1 - 0.16, z0 - 0.1], [x, s.y1 - 0.16, z1 + 0.14 + 0.12 * some(i, 3)], 0.085, i + 60, { n: 6 }); } trunk(m, [x0, s.y1 - 0.31, z1 - 0.18], [x1 + 0.1, s.y1 - 0.31, z1 - 0.18], 0.105, 66); }
  for (const f of plan.flights) { const n = f.n, dz = (f.z1 - f.z0) / n; for (let i = 0; i < n; i++) { const y = f.y0 + ((i + 1) * (f.y1 - f.y0)) / n, z = f.z1 - i * dz; m.box(f.x0 + 0.03, y - 0.06, z - dz - 0.03, f.x1 - 0.03, y, z, 'wood', { tint: wood(i, 71, i % 4 === 2 ? 1.16 : 1), grain: 'x' }); } for (const x of [f.x0 + 0.08, f.x1 - 0.08]) m.rod([x, f.y0 - 0.02, f.z1 - 0.1], [x, f.y1 - 0.24, f.z0 + 0.1], 0.1, 0.09, 6, 'wood', { tint: wood(x, 3) }); }
  for (const b of plan.boxes.filter((q) => q[7] === 'rail')) { const [x0, y0, z0, x1, y1, z1] = b, z = (z0 + z1) / 2, n = round((x1 - x0) / 1.7); for (let i = 0; i <= n; i++) { const x = lerp(x0 + 0.06, x1 - 0.06, i / n); m.rod([x, y0 - 0.1, z], [x + 0.03 * (some(i, 4) - 0.5), y1 + 0.03, z], 0.045, 0.038, 6, 'wood', { tint: wood(i, 81), caps: true, capTint: '#d1ab7c' }); } trunk(m, [x0 - 0.12, y1 - 0.04, z + 0.05], [x1 + 0.05, y1 - 0.02, z + 0.05], 0.042, 82, { n: 6 }); trunk(m, [x0, y0 + 0.48, z + 0.05], [x1 + 0.05, y0 + 0.52, z + 0.05], 0.034, 83, { n: 5 }); }
  // the vein stands out of the rock: broken quartz all along it, crystals in its heart, wire silver between them
  const [hx, hy, hz, ha, hb] = HEART, list = veins.filter((v) => v.part === 'stope'); let n = 0;
  for (const v of list) { if (v.deep) continue; const c = [0, 1, 2].map((k) => v.p.reduce((s, p) => s + p[k], 0) / v.p.length), h = 1 - smooth(0.6, 2.1, sqrt(((c[0] - hx) / ha) ** 2 + ((c[1] - hy) / hb) ** 2 + ((c[2] - hz) / 1.6) ** 2)), back = c[2] < -6.2; let k = 0; const e1 = v.p[1].map((q, i) => q - v.p[0][i]), e2 = v.p[2].map((q, i) => q - v.p[0][i]), a = sqrt((e1[1] * e2[2] - e1[2] * e2[1]) ** 2 + (e1[2] * e2[0] - e1[0] * e2[2]) ** 2 + (e1[0] * e2[1] - e1[1] * e2[0]) ** 2) / 2, many = min(3, floor(a * (back ? 1.3 + 1.2 * h : 0.6) + luck(round(c[0] * 50), round(c[1] * 50), round(c[2] * 50), 41)));
    for (; k < many; k++) { n++; const A = luck(n, 1, 7), B0 = luck(n, 2, 7), i = 1 + floor(luck(n, 3, 7) * (v.p.length - 2)), s = sqrt(A), p = [0, 1, 2].map((q) => v.p[0][q] * (1 - s) + v.p[i][q] * s * (1 - B0) + v.p[i + 1][q] * s * B0), lean = 0.95, d = v.n.map((q, j) => q + lean * (luck(n, 4 + j, 7) - 0.5) + (j === 2 && back ? 0.25 : 0) + (j === 1 ? 0.12 : 0)), L = (0.07 + 0.11 * luck(n, 8, 7)) * (1 + 1.5 * h * luck(n, 11, 7)); crystal(m, p, d, L * (0.2 + 0.12 * luck(n, 9, 7)), L, mix(C.quartz, C.silver, luck(n, 10, 7) < 0.35 ? 0.85 : 0.2 * luck(n, 12, 7)), h > 0.5 ? 15 : 0); } }
  // the great crystals: they grow out of the walls of the hollow, all towards the light
  const inn = list.filter((v) => v.deep); let i = 0; for (const v of inn) { const N = v.p.length; let size = 0; for (let j = 1; j < N - 1; j++) { const a = v.p[j].map((q, k) => q - v.p[0][k]), b = v.p[j + 1].map((q, k) => q - v.p[0][k]); size += sqrt((a[1] * b[2] - a[2] * b[1]) ** 2 + (a[2] * b[0] - a[0] * b[2]) ** 2 + (a[0] * b[1] - a[1] * b[0]) ** 2) / 2; }
    const want = size * 25 + luck(i, v.p.length + round(v.p[0][0] * 50), 51) * 0.9 + 0.02, n = floor(max(0, want)); for (let q = 0; q < n; q++) { i++; let W = 0; const g = v.p.map((_, j) => { const a = luck(i, j, 52) ** 1.5; W += a; return a; }), at = [0, 1, 2].map((k) => v.p.reduce((s, p, j) => s + (p[k] * g[j]) / W, 0)); const to = [hx + 0.5 * (luck(i, 4, 51) - 0.5) - at[0], hy + 0.1 + 0.5 * (luck(i, 5, 51) - 0.5) - at[1], -6.2 - at[2]], l = sqrt(to[0] ** 2 + to[1] ** 2 + to[2] ** 2), L = min(l * 0.8, (0.22 + 0.62 * luck(i, 3, 51) ** 2) * (0.7 + 0.45 * v.deep)), d = to.map((e, k) => (e / l) * 0.8 + v.n[k] * 0.45); const t = i % 5 === 1 ? '#8fd0e8' : i % 5 === 2 ? '#f2f8fa' : i % 5 === 3 ? '#b5dbe8' : '#d6e8ef'; crystal(m, at, d, 0.035 + L * 0.14, L, t, 26 + round(20 * luck(i, 6, 51))); if (i % 3 !== 0) SPARKS.push([0, 1, 2].map((k) => at[k] + (d[k] * L * 0.95) / sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2) + (k === 2 ? 0.03 : 0))); } }
  // a shelf under it with a row of candles, wax down its edge: they worked by these, day and night
  m.box(hx - 1.15, 3.36, -7.05, hx + 1.0, 3.41, -6.78, 'wood', { tint: wood(4, 91), grain: 'x' }); for (let i = 0; i < 9; i++) { const x = hx - 1.02 + i * 0.235 + 0.06 * some(i, 5), h = 0.06 + 0.2 * some(i, 6), z = -6.88 + 0.05 * (some(i, 7) - 0.5); m.lathe(x, 3.41, z, [[0.034, 0], [0.024, 0.012], [0.02, h]], 6, 'plaster', { tint: C.tallow, cap: true }); if (i % 3 === 1) m.lathe(x + 0.02, 3.27, -6.775, [[0.006, 0], [0.014, 0.07], [0.018, 0.14]], 4, 'plaster', { tint: C.tallow }); if (some(i, 8) > 0.18) flame(m, x, 3.41 + h, z, 1.15); }
  // tools where they were let fall, drill holes in a ring, chalk marks
  m.push(-20.0, 3.55, -6.86, -0.08, 0, PI / 2 - 0.16); tool(m, 'shovel', 3); m.pop(); m.push(-15.3, 2.74, -6.4, 0.7); tool(m, 'pick', 4); m.pop(); for (let i = 0; i < 4; i++) m.rod([-15.0 + i * 0.07, 2.7, -6.62], [-14.86 + i * 0.075, 3.72 - 0.1 * i, -6.96], 0.013, 0.013, 6, 'metal', { tint: '#74767d', caps: true });
  for (const [x, y, z, dx, dz, lit] of [[-21.8, 1.5, -3.36, 0.3, 1, 1], [-13.2, 1.6, -3.36, -0.2, 1, 1], [-8.2, 1.6, 3.6, -0.4, 0.8, 1], [-9.6, 1.5, 0.84, 0.3, -1, 0]]) spike(m, x, y, z, dx, dz, x * 3, lit);
  // timbers wedged under the shoulders of the roof
  for (const [z, s] of [[5.2, 1], [1.4, 2], [-2.6, 3]]) { trunk(m, [-23.1, 4.5, z], [-21.6, 6.75, z + 0.1], 0.13, s + 100); trunk(m, [-11.9, 4.5, z - 0.3], [-13.3, 6.75, z - 0.2], 0.13, s + 104); }
}

// ---------------------------------------------------------------- the drift and the powder store
function east(m) {
  track(m, 'x', 4.1, 7.4, 15.4, 6); lagging(m, 'x', 8.4, 11.4, 2.5, 5.5, 2.68, 41); lagging(m, 'x', 11.4, 14, 2.5, 5.5, 2.68, 42); lagging(m, 'z', -6.4, 0.4, 14.1, 17.1, 2.78, 43); lagging(m, 'z', 0.4, 7.2, 14.1, 17.1, 2.78, 44);
  // the frame of the powder store's door, and its board
  for (const z of [-3.68, -2.32]) m.box(17.62, 0, z - 0.1, 17.98, 2.3, z + 0.1, 'wood', { tint: C.wood[1], grain: 'y' }); m.box(17.6, 2.13, -3.95, 18.0, 2.42, -2.05, 'wood', { tint: C.wood[0], grain: 'z' });
  m.push(17.1, 0, -3, -PI / 2, 0, 0.02); m.box(-0.62, 2.3, 0, 0.62, 2.62, 0.04, 'wood', { tint: C.cream, grain: 'x' }); letters(m, 'POWDER', 0, 2.38, 0.17, C.ink, 0.045); m.pop(); m.push(17.12, 0, -1.55, -PI / 2, 0, -0.05); m.box(-0.36, 1.42, 0, 0.36, 1.82, 0.035, 'wood', { tint: dim(C.cream, 0.9), grain: 'x' }); letters(m, 'NO', 0, 1.64, 0.12, C.ink, 0.04); letters(m, 'SMOKING', 0, 1.48, 0.1, C.ink, 0.04, { wide: 0.5 }); m.pop();
  // shelves on the store's far wall: tins, caps in their boxes, cord on pegs
  m.push(24.13, 0, -2.4, -PI / 2); for (const y of [1.25, 1.75]) { m.box(-1.2, y, 0, 1.25, y + 0.04, 0.26, 'wood', { tint: wood(3, y), grain: 'x' }); for (const x of [-1.05, 0.05, 1.1]) m.box(x - 0.025, y - 0.16, 0, x + 0.025, y, 0.22, 'wood', { tint: C.old }); } for (let i = 0; i < 9; i++) { const y = i < 5 ? 1.29 : 1.79, x = -1.0 + (i % 5) * 0.44 + 0.08 * some(i, 2); if (i % 3 === 0) m.lathe(x, y, 0.13, [[0.06, 0], [0.06, 0.16], [0.045, 0.17]], 8, 'metal', { tint: pick(['#8fa39a', '#b99a58'], i), cap: true }); else m.box(x - 0.11, y, 0.04, x + 0.11, y + 0.12 + 0.05 * some(i, 3), 0.2, 'wood', { tint: pick(['#cdb48d', '#b8966e', '#8f9d86'], i, 4), grain: 'x' }); } m.pop();
  const ring = (x, y, z, r, k, up) => { for (let t = 0; t < k; t++) for (let i = 0; i < 12; i++) { const P = (j) => { const a = (j / 12) * TAU, q = r * (1 - 0.05 * t); return up ? [x + cos(a) * q, y + 0.018 + t * 0.026, z + sin(a) * q] : [x + sin(a) * q * 0.85, y + cos(a) * q, z + 0.02 + 0.02 * t]; }; m.rod(P(i), P(i + 1), 0.013, 0.013, 4, 'cloth', { tint: dim('#dcc48e', 0.88 + 0.07 * t) }); } };
  /* the coil he takes from the table is drawn in gulch.js: it goes with him */ for (const [a, b, z] of [[0, 0, 0], [0.09, 0, 0.02], [0.045, 0.07, 0.01]]) m.rod([19.1 + a, 0.805 + b, -5.36 + z], [19.12 + a, 0.805 + b, -5.12 + z], 0.034, 0.034, 8, 'plaster', { tint: '#c9a874', caps: true }); for (const x of [21.2, 21.75, 22.2]) { m.rod([x, 1.72, -5.98], [x, 1.76, -5.84], 0.016, 0.016, 5, 'wood', { tint: C.wood[2] }); ring(x, 1.56, -5.96, 0.17, 3, false); }
  // straw on its floor, so that nothing strikes a spark
  for (let i = 0; i < 110; i++) { const x = 18.7 + 5.2 * some(i, 1), z = -5.7 + 5.8 * some(i, 2), a = some(i, 3) * TAU, l = 0.1 + 0.16 * some(i, 4), w = 0.008, dx = cos(a), dz = sin(a); m.quad([x - dz * w, 0.012, z + dx * w], [x + dx * l - dz * w, 0.02, z + dz * l + dx * w], [x + dx * l + dz * w, 0.02, z + dz * l - dx * w], [x + dz * w, 0.012, z - dx * w], 'cloth', { tint: dim('#d8b458', 0.75 + 0.4 * some(i, 5)) }); }
  // the little old man of the mine, in a hole in the wall: they leave him bread and a light
  m.push(14.0, 1.12, 6.2, PI / 2); m.box(-0.3, -0.06, -0.12, 0.3, 0, 0.2, 'wood', { tint: C.old, grain: 'x' }); m.lathe(-0.02, 0, 0.06, [[0.075, 0], [0.085, 0.05], [0.06, 0.13], [0.035, 0.16]], 7, 'plaster', { tint: '#b98a68' }); m.lathe(-0.02, 0.15, 0.06, [[0.03, 0], [0.05, 0.03], [0.045, 0.075], [0.075, 0.085], [0.035, 0.11], [0.02, 0.17]], 7, 'plaster', { tint: '#a8785a', cap: true }); for (const s of [-1, 1]) m.rod([-0.02 + s * 0.06, 0.12, 0.07], [-0.02 + s * 0.05, 0.05, 0.14], 0.018, 0.014, 5, 'plaster', { tint: '#b98a68' }); m.box(0.12, 0, 0.05, 0.22, 0.04, 0.12, 'plaster', { tint: '#c79a5c' }); m.lathe(-0.2, 0, 0.1, [[0.03, 0], [0.02, 0.012], [0.017, 0.1]], 6, 'plaster', { tint: C.tallow, cap: true }); flame(m, -0.2, 0.1, 0.1); m.pop();
  for (const [x, y, z, dx, dz, lit] of [[14.3, 1.6, 0.4, 1, 0.3, 1], [16.9, 1.6, -6.4, -1, 0.3, 0], [8.4, 1.6, 2.7, 0.3, 1, 1]]) spike(m, x, y, z, dx, dz, x * 5, lit);
}

// ---------------------------------------------------------------- the hall under the hill
function hall(m) {
  // the gang lives here: a rope from pillar to pillar with what they have washed, over a man's head
  const A = [-10.4, 2.75, -17.0], B = [-5.6, 2.8, -15.2], P = (t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - 0.9 * t * (1 - t), lerp(A[2], B[2], t)]; for (let i = 0; i < 10; i++) m.rod(P(i / 10), P((i + 1) / 10), 0.012, 0.012, 4, 'cloth', { tint: C.rope }); const dx = (B[0] - A[0]) / 5.1, dz = (B[2] - A[2]) / 5.1;
  [['#e6d8b8', 0.22, 0.7, 0.42], ['#6f8d8c', 0.42, 0.85, 0.5], ['#d6c39a', 0.63, 0.5, 0.3], ['#8a6f58', 0.79, 0.8, 0.34]].forEach(([t, u, w, h], i) => { const p = P(u), q = (a, b) => [p[0] + dx * a * w * 0.5, p[1] - b * h - 0.03 * abs(a) * b, p[2] + dz * a * w * 0.5 + 0.05 * b * (i % 2 ? 1 : -1)]; m.sheet(q(-1, 1), q(0, 1.12), q(0, 0), q(-1, 0), 'cloth', { tint: t }); m.sheet(q(0, 1.12), q(1, 0.94), q(1, 0), q(0, 0), 'cloth', { tint: dim(t, 0.92) }); });
  // a block under the beam, its rope and the bucket they brought the ore up in
  const x = -1.0, z = -13.2; m.lathe(x, 5.0, z, [[0.05, 0], [0.1, 0.08], [0.05, 0.2]], 7, 'wood', { tint: C.old }); m.rod([x + 0.04, 5.05, z], [x + 0.02, 3.62, z], 0.014, 0.014, 4, 'cloth', { tint: C.rope }); m.rod([x - 0.06, 5.05, z], [x - 0.6, 4.4, z - 2.0], 0.014, 0.014, 4, 'cloth', { tint: C.rope }); for (const s of [-1, 1]) m.rod([x + 0.02, 3.62, z], [x + s * 0.27, 3.3, z], 0.013, 0.013, 4, 'metal', { tint: C.iron }); m.lathe(x, 2.72, z, [[0.2, 0], [0.27, 0.12], [0.29, 0.34], [0.26, 0.6], [0.28, 0.62]], 10, 'wood', { tint: wood(2, 8), foot: true, tints: ['#8d5a42', wood(2, 8), wood(3, 8), '#8d5a42'] }); m.disc(x, 3.28, z, 0.26, 10, 'plaster', { tint: '#4a3a3c' });
  // the days they have been in here, cut into the rock of the middle pillar
  m.push(-3.58, 0, -14.4, PI / 2); for (let r = 0; r < 3; r++) for (let g = 0; g < (r === 2 ? 2 : 4); g++) { const u = -0.72 + g * 0.38, y = 1.75 - r * 0.24; for (let i = 0; i < 4; i++) m.quad([u + i * 0.055, y - 0.075, 0.1], [u + i * 0.055 + 0.016, y - 0.075, 0.1], [u + i * 0.06 + 0.016, y + 0.075, 0.1], [u + i * 0.06, y + 0.075, 0.1], 'plaster', { tint: C.cream }); if (r < 2 || g < 1) m.quad([u - 0.04, y - 0.05, 0.103], [u + 0.23, y + 0.04, 0.103], [u + 0.23, y + 0.058, 0.103], [u - 0.04, y - 0.032, 0.103], 'plaster', { tint: C.cream }); } m.pop();
  for (const [x1, z1, a, s] of [[-13.0, -10.3, 0, 1], [-10.2, -10.35, 0, 2], [4.2, -21.6, PI, 3]]) { m.push(x1, 0.02, z1 + (a ? 0.55 : -0.55), a); m.box(-0.9, 0, -0.36, 0.9, 0.06, 0.36, 'cloth', { tint: pick(['#c4a878', '#a89a7a'], s) }); m.box(-0.5, 0.05, -0.37, 0.92, 0.1, 0.37, 'blanket', { tint: '#ffffff' }); m.cushion(-0.86, 0.05, -0.24, -0.56, 0.15, 0.24, 0.05, 'cloth', { tint: '#d8cba8' }); m.pop(); }
  for (const [X, y, Z, ax, az, lit] of [[-10.36, 1.7, -17.6, 1, 0.1, 1], [3.7, 1.7, -18, 1, -0.2, 1], [-5.65, 1.65, -14.6, -1, 0.1, 1], [-14.1, 1.6, -22.6, -1, 0.4, 0]]) spike(m, X, y, Z, ax, az, X * 3, lit);
  // where the roof drips there is always water
  const pool = (cx, cz, r, k, tint, y) => { for (let i = 0; i < 14; i++) { const e = (j) => { const a = (j / 14) * TAU, q = r * k * (0.8 + 0.3 * some(floor(j) % 14, 5)); return [cx + cos(a) * q * 1.35, y, cz - sin(a) * q]; }; m.tri([cx, y, cz], e(i), e(i + 1), 'plaster', { tint }); } }; pool(5.4, -14.2, 1.15, 1.12, '#5c4a44', 0.008); pool(5.4, -14.2, 1.15, 1, '#233f49', 0.014); pool(5.2, -14.4, 1.15, 0.45, '#3d6470', 0.018);
}

// ---------------------------------------------------------------- out of doors: the mouth
function front(m) {
  track(m, 'z', 0, 24.4, 33.6, 9); // the track runs on to where they tipped the carts
  // the heavy frame before the first set, its struts, and whose mine it is
  for (const s of [-1, 1]) { trunk(m, [s * 1.92, -0.1, 24.36], [s * 1.86, 3.12, 24.3], 0.2, 5 + s, { n: 8 }); trunk(m, [s * 2.75, -0.1, 25.1], [s * 1.95, 2.35, 24.42], 0.11, 8 + s); } trunk(m, [-2.5, 3.3, 24.32], [2.5, 3.34, 24.32], 0.21, 11, { n: 8 }); lagging(m, 'z', 23.7, 24.75, -1.9, 1.9, 3.52, 12);
  m.push(0, 0, 24.62, 0, 0, -0.022); m.box(-1.62, 3.72, 0, 1.55, 4.1, 0.05, 'wood', { tint: C.cream, grain: 'x' }); m.box(-1.5, 4.11, 0.006, 1.66, 4.46, 0.056, 'wood', { tint: dim(C.cream, 0.92), grain: 'x' }); letters(m, 'LAST CANDLE', 0.04, 4.17, 0.22, C.ink, 0.062, { wide: 0.62 }); letters(m, 'SILVER MINE', -0.02, 3.8, 0.2, C.ink, 0.056, { wide: 0.6 }); m.pop(); for (const x of [-1.2, 1.2]) m.rod([x, 3.4, 24.42], [x, 4.5, 24.6], 0.045, 0.04, 6, 'wood', { tint: C.old });
  trunk(m, [1.75, 3.1, 24.36], [2.2, 3.12, 25.05], 0.05, 14, { n: 6 }); lantern(m, 2.15, 2.72, 24.95, 0.16);
  // the back way out: only a frame of poles, for nobody was to know of it
  for (const s of [-1, 1]) trunk(m, [-15.5 + s * 1.72, -0.1, -24.15], [-15.5 + s * 1.66, 2.86, -24.1], 0.13, 20 + s); trunk(m, [-17.5, 2.95, -24.1], [-13.5, 2.9, -24.1], 0.13, 23);
}

/** Small stones along the foot of every wall, more in the corners, none where he walks. */
function rubble(c, S, plan) {
  let n = 0; const quiet = (x, z) => plan.boxes.some((b) => b[1] < 0.3 && b[4] > 0.25 && b[7] !== 'rail' && x > b[0] - 0.1 && x < b[3] + 0.1 && z > b[2] - 0.1 && z < b[5] + 0.1);
  for (const { mid: [x, y, z] } of S.quads) { if (y > 0.5 || abs(z) > 23.9) continue; for (let k = 0; k < 2; k++) { n++; if (luck(n, 1, 3) > 0.27) continue; const e = 0.12, gx = S.flat(x + e, 0.5, z) - S.flat(x - e, 0.5, z), gz = S.flat(x, 0.5, z + e) - S.flat(x, 0.5, z - e), l = sqrt(gx * gx + gz * gz) || 1, d = S.flat(x, 0.5, z) + 0.08 + 0.4 * luck(n, 2, 3) ** 2, X = x - (gx / l) * d + (luck(n, 3, 3) - 0.5) * 0.5 * abs(gz / l), Z = z - (gz / l) * d + (luck(n, 4, 3) - 0.5) * 0.5 * abs(gx / l), r = 0.07 + 0.2 * luck(n, 5, 3) ** 2; if (quiet(X, Z) || S.flat(X, 0.5, Z) > -0.02) continue; chunk(c[part(X, Z)], X, -0.02, Z, r * 1.6, r, r * 1.4, n, luck(n, 6, 3) < (X < -12 && Z > -8 ? 0.22 : 0.03) ? C.quartz : pick(['#a07462', '#8a6664', '#b38a6e', '#7c626c'], n, 5), r > 0.17 ? {} : { low: true, n: r > 0.11 ? 5 : 4 }); } }
}
