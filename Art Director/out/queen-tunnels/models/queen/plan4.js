// The old mansion as my houses' painter wants it (../houses/houses.js): Wade, GD's own plan of the grand hotel (src\data\grand.js), its walls, floors,
// stairs, doors, windows, lamps and beds as he set them, and with each room what it wears. A change of his plan is a change here by itself; a new
// room needs one line in ROOMS. Look 4, Robin, 2026-12-27: "Yeah do 4."                                          Virgil, AD, 2026-12-27.
//   makeHouses({ plans: { ...HOUSES, ...mansionPlans(GRAND) }, light: [houseLight, [['grand-hotel'], mansionLight]], .. })
import { buildHouse } from '../houses/shell.js';
import { SIZES } from '../houses/sizes.js';
import { furnish, QUEEN_LOOKS, TOOLS } from './rooms4.js';
import { coalYard, sideDoors, sideLamps } from './rooms5.js';
import { lantern } from './hotel2.js';
import { Mesh } from '../houses/mesh.js';
import { hotel, win, door, LAMPS as OUTSIDE } from './hotel4.js';
import { wings, COURT_LAMPS, loftBoxes } from './wings.js';
import { lobby, LAMPS as HALL, LOOK as HALLOOK } from './lobby4.js';
import { still } from './build.js';

export const WAL = '#8d7052', WAL2 = '#775c42', DARK = '#574434';
const WALNUT = ['panel', WAL, DARK], POOR = ['bead', '#a58d6c', DARK], PINE = ['bead', '#b99c74', '#7a5d42'];
const DAMASK = ['paperB', '#f4f0dc'], OLDTEAL = ['paperB', '#b5b9a6'], GREEN = ['paperA', '#dcdcc0'], MOSS = ['paperA', '#a9ab84'], GOLD = ['paperC', '#d6cba4'], AMBER = ['paperC', '#b5a47c'], LIME = ['plaster', '#e6d6b4'], BRICK = ['brick', '#e2e6c4'], ROCK = ['stone', '#e0d2b4'];
const FLOOR = ['oak', '#c4a282'], WORN = ['plank', '#d0b896'], FLAG = ['flags', '#cdbb9c'], COFFER = ['panel', '#a58563'], CREAM = ['plaster', '#d8c5a0'], SOOTY = ['boards', '#b79c78'];
const wear = (wall, dado, floor, ceil, o = {}) => ({ wall, dado, floor, ceil, wood: DARK, beam: '#94734f', ...o });
const G = 0.6, F1 = 5, F2 = 8.6, BF = -3.2, RF = 12.2;
/** What a guest's room wears, no two next to each other alike. */
const GUEST = [wear(GREEN, WALNUT, FLOOR, CREAM), wear(GOLD, POOR, FLOOR, CREAM), wear(DAMASK, WALNUT, FLOOR, CREAM), wear(MOSS, POOR, WORN, CREAM), wear(AMBER, WALNUT, FLOOR, CREAM)], SHABBY = [wear(OLDTEAL, POOR, WORN, SOOTY, { beams: true }), wear(['news', '#e0d2b2'], POOR, WORN, SOOTY, { beams: true }), wear(GOLD, PINE, WORN, SOOTY, { beams: true }), wear(MOSS, PINE, WORN, SOOTY, { beams: true })];
/** The ballroom's own dress: ivory gone yellow, gilt, a paper the colour of old glass. */
const BALL = wear(['paperB', '#c3cfb9'], ['panel', '#cdb98f', '#c79f50'], ['oak', '#a89a84'], ['panel', '#b39870'], { high: 1.05, wood: '#cbb588' });
/** name: [floor, x0, z0, x1, z1, y, how high, what it wears], on the walls' middle lines. */
export const ROOMS = [
  ['storage', 0, -23, -13, -9, 13, BF, 3.55, wear(ROCK, null, FLAG, SOOTY, { beams: true })],
  ['wine cellar', 0, -9, -13, 9, 13, BF, 3.55, wear(ROCK, null, FLAG, SOOTY, { beams: true })],
  ['engine room', 0, 9, -1, 23, 13, BF, 3.55, wear(BRICK, null, FLAG, SOOTY, { beams: true })],
  ['cellar passage', 0, 9, -13, 14, -1, BF, 3.55, wear(ROCK, null, FLAG, SOOTY, { beams: true })],
  ['vault', 0, 14, -13, 23, -1, BF, 3.55, wear(['stone', '#cfc9b6'], null, FLAG, ['stone', '#b5ad9c'])],
  ['coal chute', 0, 23, 1.15, 26.95, 2.25, BF, 3.3, wear(BRICK, null, ['flags', '#8f8570'], 'none')],
  ['lobby', 1, -9, -13, 9, 13, G, 11.35, { skip: true }],
  ['stairs west', 1, -13, -13, -9, -1, G, 4.15, wear(DAMASK, WALNUT, FLOOR, COFFER)], ['stairs east', 1, 9, -13, 13, -1, G, 4.15, wear(DAMASK, WALNUT, FLOOR, COFFER)],
  ['kitchen', 1, -23, -13, -13, -1, G, 4.15, wear(LIME, ['bead', '#cdbb94', '#6d5238'], FLAG, SOOTY, { beams: true, high: 1.5 })],
  ['restaurant', 1, -23, -1, -9, 13, G, 4.15, wear(DAMASK, WALNUT, FLOOR, COFFER, { beams: true, high: 1.25 })],
  ['saloon', 1, 9, -1, 23, 13, G, 4.15, wear(AMBER, WALNUT, ['plank', '#cdb08a'], ['tin', '#b79a68'], { high: 1.5 })],
  ['office', 1, 13, -11.3, 23, -1, G, 4.15, wear(MOSS, WALNUT, FLOOR, COFFER, { beams: true, high: 1.5 })], ['behind the books', 1, 13, -13, 23, -11.3, G, 4.15, wear(BRICK, null, WORN, SOOTY)],
  ['stairs west, first', 2, -13, -13, -9, -1.2, F1, 3.35, wear(DAMASK, WALNUT, FLOOR, COFFER)], ['stairs east, first', 2, 9, -13, 13, -1.2, F1, 3.35, wear(DAMASK, WALNUT, FLOOR, COFFER)],
  ['stairs west, second', 3, -13, -13, -9, -1.2, F2, 3.35, wear(OLDTEAL, WALNUT, WORN, SOOTY)], ['stairs east, second', 3, 9, -13, 13, -1.2, F2, 3.35, wear(OLDTEAL, WALNUT, WORN, SOOTY)],
  ...[[2, F1, 'first'], [3, F2, 'second']].flatMap(([f, y, n]) => [[-1, 'west'], [1, 'east']].flatMap(([s, w]) => {
    const r = (a, b) => (s < 0 ? [-b, -a] : [a, b]), room = (name, a, b, z0, z1, k) => { const [x0, x1] = r(a, b), set = f === 2 ? GUEST : SHABBY; return [name, f, x0, z0, x1, z1, y, 3.35, set[k % set.length]]; }, at = (f - 2) * 2 + (s > 0 ? 1 : 0);
    const [c0, c1] = r(9, 23); return [[`hall ${w}, ${n}`, f, c0, -1.2, c1, 1.2, y, 3.35, f === 2 ? wear(['paperA', '#d0c8a4'], WALNUT, FLOOR, COFFER) : wear(OLDTEAL, POOR, WORN, SOOTY, { beams: true })],
      ...(f === 3 && s > 0 ? [['suite', f, 9, 1.2, 23, 13, y, 3.35, wear(DAMASK, WALNUT, FLOOR, COFFER, { beams: true, high: 1.5 })]] : []), ...(f === 2 && s > 0 ? [['cards and billiards', f, 9, 1.2, 18.2, 13, y, 3.35, wear(['paperA', '#a9b596'], WALNUT, ['plank', '#cdb08a'], ['tin', '#b79a68'], { high: 1.5 })], ['smoking lounge', f, 18.2, 1.2, 23, 13, y, 3.35, wear(['paperB', '#93aa9c'], WALNUT, ['oak', '#a89a84'], COFFER, { beams: true, high: 1.5 })]] : []),
      ...(s < 0 ? [f === 2 ? ['ballroom', f, -23, 1.2, -9, 13, y, 6.95, BALL] : ["band's balcony", f, -23, 1.2, -9, 4.4, y, 3.35, { ...BALL, ceil: 'none' }]] : []),
      ...[[13, f === 2 && s < 0 ? 19.4 : 18], [f === 2 && s < 0 ? 19.4 : 18, 23]].map(([a, b], k) => (f === 2 && k && s > 0 ? [`room east first north 2`, f, 18, -13, 23, -1.2, y, 3.35, wear(['paperC', '#c9d4c4'], PINE, FLOOR, CREAM)] : room(`room ${w} ${n} north ${k + 1}`, a, b, -13, -1.2, 3 + k + at)))];
  })),
  // the two wings behind the house, and what is under the east roof (Wade, GD's parts 2 and 3, 2026-12-27)
  ['library', 1, -23, -20.4, -11, -13, G, 4.12, wear(['paperB', '#93a894'], WALNUT, FLOOR, COFFER, { beams: true, high: 1.0 })],
  ['shut rooms', 1, -23, -27, -11, -20.4, G, 4.12, wear(['paperA', '#a3a898'], ['bead', '#8f8f80', '#62584c'], ['plank', '#a89e8a'], ['boards', '#a08e74'], { beams: true })],
  ['winter garden', 1, 11, -27, 23, -13, G, 4.12, wear(['plaster', '#dde0c8'], ['brick', '#d8dcc0', '#7f9684'], ['flags', '#d3c8aa'], ['bead', '#c9d1b8'], { high: 0.5, wood: '#8fa38c', base: 0.26 })],
  ['tower room', 4, 19.2, 9.2, 23, 13, RF, 3.0, wear(['boards', '#c0a884'], ['bead', '#9a8566', DARK], WORN, 'none', { base: 0.2 })],
  ['east loft', 4, 15.2, -9.2, 23, 9.2, RF, 2.7, wear(['boards', '#a98f6c'], null, ['plank', '#b39d7c'], 'none')],
];
/** The parts the house is drawn in: the basement f0 (f0v the vault, f0e the engine room), the two stair halls, each wing's floor by itself, and the lobby (lobby4.js). */
const APART = { library: 'lib', 'shut rooms': 'shut', 'winter garden': 'green', 'tower room': 'tow', 'east loft': 'tow', 'cellar passage': 'f0v', vault: 'f0v', 'engine room': 'f0e', 'coal chute': 'f0e' }, partOf = (name, floor, x) => APART[name] ?? (floor === 0 ? 'f0' : name === 'ballroom' || name === "band's balcony" ? 'ball' : name === 'lobby' ? 'hall' : name.startsWith('stairs') ? (x < 0 ? 'cw' : 'ce') : `${x < 0 ? 'w' : 'e'}${floor}`), BRIGHT = { 0: 0.2, 1: 0.12, 2: 0.13, 3: 0.12, 4: 0.1 };
const roomsOf = () => ROOMS.map(([name, floor, x0, z0, x1, z1, y, h, paint]) => ({ name, rect: [x0, z0, x1, z1], y, h, floor, paint, base: paint.base ?? BRIGHT[floor], ...(paint.skip ? {} : { part: partOf(name, floor, x0 + x1) }) }));
/** From the rooms at the end of the house one looks through no more doors than this. */
const DEEP = { 'behind the books': 1, library: 2, 'shut rooms': 1, 'winter garden': 2, 'tower room': 1, 'east loft': 1, 'coal chute': 3 };
/** Which parts are seen from where the eye is: from room to room through what stands open. Doors shut, the rest of the house costs nothing. */
function showFrom(plan, rooms) {
  const at = (x, y, z) => { let best = null; for (const r of rooms) if (x > r.rect[0] && x < r.rect[2] && z > r.rect[1] && z < r.rect[3] && y >= r.y - 0.05 && y < r.y + r.h + 0.4 && (!best || r.y > best.y)) best = r; return best; }, name = (r) => (r ? partOf(r.name, r.floor, r.rect[0] + r.rect[2]) : 'out'), ways = [], glass = new Set(), add = (a, b, door, hatch, q) => { if (a !== b && a !== 'out' && b !== 'out') ways.push([a, b, door, hatch, q, door === null && hatch === undefined && (a === 'green' || b === 'green')]); };
  doors(plan).forEach((o, i) => { if (/^(glazed|grand)$/.test(o.leaf)) glass.add(i); }); const books = plan.doors.findIndex((o) => o.id === 'bookcase'), chute = plan.hatches.findIndex((q) => q.id === 'coal'), front = plan.doors.map((o, i) => [o, i]).filter(([o]) => Math.abs(o.x) < 2 && o.z > 12).map(([, i]) => i);
  for (const w of plan.walls) for (const h of w.holes) { if (h.glass || w.y0 > 12) continue; const y = h.y0 + 0.4, p = (s) => (w.axis === 'x' ? at(h.at, y, w.c + s * 0.35) : at(w.c + s * 0.35, y, h.at)), q = w.axis === 'x' ? [h.at, w.c] : [w.c, h.at], d = h.door ? plan.doors.findIndex((o) => Math.abs(o.x - q[0]) < 0.05 && Math.abs(o.z - q[1]) < 0.05 && Math.abs(o.y - h.y0) < 0.05) : -1; add(name(p(-1)), name(p(1)), h.door ? (d < 0 ? null : d) : null, undefined, [...q, h.y0]); }
  plan.hatches.forEach((q, i) => add(name(at(q.x, q.y - 1, q.z)), name(at(q.x, q.y + 1, q.z)), null, i, [q.x, q.z, q.y]));
  const hidden = plan.doors.filter((o) => o.kind === 'secret' && o.y < -1).map((o) => (Math.abs(o.z) > 12 ? { at: o.x, end: o.z, k: 'z' } : { at: o.z, end: o.x, k: 'x' })); // the cellar's hidden doors, each at the end of a tunnel
  return (x, y, z, d, here, open, lid) => {
    // under the garden, in a tunnel: of the house only the cellar, and that only in line with one of its doors
    if (!here && y < -0.6 && z > -42.5 && z < 39 && Math.abs(x) < 50) return new Set(hidden.some((o) => { const [u, v] = o.k === 'z' ? [x, z] : [z, x]; return Math.abs(u - o.at) < 1.6 && v * o.end > 0 && Math.abs(v) > Math.abs(o.end) - 1.2; }) ? ['f0', 'f0v', 'f0e'] : []);
    const S = new Set(['out', 'back', 'far1', 'far2', 'far3', 'far4', 'far5', 'far6', 'far7']); if (z > 12.9 && y < 8) S.delete('back'); if (d > 9) { if (d < 45 && z > 12 && front.some((i) => open(i))) S.add('hall'); return S; }
    if (!here) { S.add('core'); if (y > 12.3) { S.add('hall'); S.add('tow'); S.delete('far6'); return S; }
      // behind the house: the wings to left and right; of the great house only what its back windows show from below
      if (z < -10) { if (x < 0 || y < 5) { S.add('lib'); S.delete('far4'); } if (x > 0 || y < 5) { S.add('green'); S.delete('far5'); } if (plan.hatches.some((q, i) => q.id === 'skylight' && lid(i)) && x < -9) S.add('shut'); if (z < -13 && Math.abs(x) < 23) { if (y > 5 && z > -17 && Math.abs(x) > 9) { S.add(x < 0 ? 'w2' : 'e2'); S.delete('far2'); } return S; } if (z < -13) { S.add(x < 0 ? 'w1' : 'e1'); return S; } }
      for (const s of [x < 9 ? 'w' : '', x > -9 ? 'e' : '']) if (s) for (const f of [1, 2, 3]) if (Math.abs(y - [0, 2, 6.5, 10][f]) < 4.5) { S.add(s + f); S.delete(`far${f}`); if (s === 'w' && f > 1) S.add('ball'); } if (Math.abs(x) < 12 || (z > 12.9 && Math.abs(x) < 17)) S.add('hall'); if (z < -12) { S.add('hall'); S.add('cw'); S.add('ce'); } if (chute >= 0 && lid(chute)) S.add('f0e'); return S; }
    const r = rooms.find((q) => q.name === here); let edge = [name(r)]; const edge0 = /^c/.test(edge[0]) ? `c${r.floor}` : edge[0]; S.add('core'); S.add(edge[0]); if (r.floor === 0 && r.name !== 'coal chute') { S.delete('out'); S.delete('back'); } const add = (...q) => { for (const k of q) S.add(k); }; if (r.name === 'kitchen') add('f0'); if (r.name === 'behind the books' || (r.name === 'office' && open(books))) add('f0v'); if (r.name === 'library') add('cw'); if (r.name === 'winter garden') add('ce'); const deep = DEEP[r.name] ?? 4; if (r.name === 'storage') add('w1', 'out'); if (r.name === 'vault') add('e1'); for (let step = 0; step < deep && edge.length; step++) { const next = []; for (const [a, b, door, hatch, at, crawl] of ways) { const by = step === 0 && Math.hypot(at[0] - x, at[1] - z) < 2.6 && Math.abs(at[2] + 1.2 - y) < 3; if (crawl && !(edge[0] === 'e1' && r.name === 'behind the books') && Math.hypot(at[0] - x, at[1] - z) > 3.5) continue; if (!by && (hatch !== undefined ? !lid(hatch) : door !== null && !glass.has(door) && !open(door))) continue; for (const [p, q] of [[a, b], [b, a]]) if (edge.includes(p) && !S.has(q)) { if (q.startsWith('f0') && r.floor && step > 0) continue; if (step > 0 && r.name !== 'lobby' && !(p === 'hall' && r.name.startsWith('hall')) && /[23]$/.test(q) && q.at(-1) !== edge0.at(-1)) continue; S.add(q); next.push(q); } } edge = next; }
    return S;
  };
}
const inHall = (x, z, y) => Math.abs(x) < 8.95 && Math.abs(z) < 12.9 && y > 0.3; // the lobby is drawn by lobby4.js
const r3 = (v) => Math.round(v * 1000) / 1000;

/** His recorded walls in my painter's words. */
function walls(plan) {
  const cloth = ['drape', 'lace', 'cloth', 'drape'];
  return plan.walls.filter((w) => w.y0 < 13).map((w) => {
    const f = w.y0 < 0 ? 0 : w.y0 < 4.9 ? 1 : w.y0 < 8.5 ? 2 : w.y0 < 12 ? 3 : 4, ext = f === 4 || (Math.abs(w.c) > (w.axis === 'x' ? 12.5 : 22.5) && Math.abs(w.c + 20.4) > 0.1) || (w.axis === 'z' && w.a1 < -12.9 && Math.abs(Math.abs(w.c) - 11.15) < 0.05);
    return { ax: w.axis, f, at: w.c, u0: w.a0, u1: w.a1, y0: w.y0, y1: w.y1, t: w.w, ext, mat: w.mat, holes: w.holes.map((h, i) => ({ hole: h.door ? 'door' : h.glass ? 'window' : 'arch', kind: h.door?.kind === 'secret' ? 'hidden' : h.door ? 'panel' : h.glass ? 'sash' : 'arch', u0: r3(h.at - h.w / 2), u1: r3(h.at + h.w / 2), y0: h.y0, y1: h.y1, ...(h.glass ? { curtain: f === 4 || (w.c > 0 && w.a1 < -12.9) || (w.axis === 'x' && w.c < -26 && w.a0 > 0) ? 'none' : plan.drapes?.some((d) => d.axis === w.axis && Math.abs(d.at - h.at) < 0.3 && Math.abs(d.face - w.c) < 0.4 && Math.abs(d.y - w.y0) < 1) ? 'none' : f === 1 ? 'drape' : cloth[(i + f + Math.round(Math.abs(w.c))) % 4] } : {}) })) };
  });
}
/** His flights: the rails he set along them are seen as one sloping rail on that side. */
function flights(plan) {
  const rails = plan.boxes.filter((b) => b[7] === 'rail');
  return plan.flights.filter((s) => !inHall((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, s.y1) && s.z0 < 13).map((s) => {
    const NS = s.dir === 'n' || s.dir === 's', cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, flip = s.dir === 'n' || s.dir === 'e' ? 1 : -1, x = NS ? cx : s.dir === 'e' ? s.x0 : s.x1, z = NS ? (s.dir === 'n' ? s.z1 : s.z0) : cz; let rail = '';
    for (const [e, u] of [[-1, NS ? s.x0 : s.z0], [1, NS ? s.x1 : s.z1]]) if (rails.some((b) => { const m = NS ? (b[0] + b[3]) / 2 : (b[2] + b[5]) / 2, a = NS ? (b[2] + b[5]) / 2 : (b[0] + b[3]) / 2, y = b[1]; return Math.abs(m - u) < 0.25 && a > (NS ? s.z0 : s.x0) && a < (NS ? s.z1 : s.x1) && y > s.y0 - 0.1 && y < s.y1 + 0.1; })) rail += e * flip < 0 ? 'l' : 'r';
    return { x, z, dir: s.dir, y: s.y0, rise: r3(s.y1 - s.y0), run: NS ? s.z1 - s.z0 : s.x1 - s.x0, width: NS ? s.x1 - s.x0 : s.z1 - s.z0, n: s.n, rail, skin: 'stair' };
  });
}
/** The level rails, those that follow no flight. */
function rails(plan) {
  const on = (b) => plan.flights.some((s) => { const cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2; return cx > s.x0 - 0.2 && cx < s.x1 + 0.2 && cz > s.z0 - 0.05 && cz < s.z1 + 0.05 && b[1] > s.y0 - 0.1 && b[1] < s.y1 - 0.05; });
  return plan.boxes.filter((b) => b[7] === 'rail' && !on(b) && !inHall((b[0] + b[3]) / 2, (b[2] + b[5]) / 2, b[1]) && b[2] < 13 && b[2] > -12.9 && b[1] < 12).map((b) => { const X = b[3] - b[0] > b[5] - b[2], cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2; return X ? { x0: b[0], z0: cz, x1: b[3], z1: cz, y: b[1], kind: 'turned' } : { x0: cx, z0: b[2], x1: cx, z1: b[5], y: b[1], kind: 'turned' }; });
}
/** Lamps: on a wall when one is near, else hanging; the wheels are drawn by rooms4.js. */
function lamps(plan, rooms) {
  return plan.hangs.map((l) => {
    const R = rooms.filter((r) => l.x > r.rect[0] && l.x < r.rect[2] && l.z > r.rect[1] && l.z < r.rect[3] && l.y > r.y && l.y < r.y + r.h + 0.2).sort((a, b) => b.y - a.y)[0]; if (!R || R.name === 'lobby' || l.z > 12.95) return null;
    const near = [[l.x - R.rect[0], 'e'], [R.rect[2] - l.x, 'w'], [l.z - R.rect[1], 's'], [R.rect[3] - l.z, 'n']].sort((a, b) => a[0] - b[0])[0], wall = near[0] < 0.45 && !l.r, top = Math.min(R.y + R.h, ...rooms.filter((r) => r !== R && r.y > l.y && l.x > r.rect[0] && l.x < r.rect[2] && l.z > r.rect[1] && l.z < r.rect[3]).map((r) => r.y - 0.25));
    return { x: l.x, y: l.y, z: l.z, kind: 'lamp', room: R.name, power: (l.r ? 1.6 + l.r : wall ? 0.95 : 1.35) * (R.floor === 0 ? 2.1 : R.name === 'suite' ? 1.5 : 1.15), ...(wall ? { on: near[1] } : { hang: Math.max(0.1, top - l.y - 0.1) }), ...(l.r ? { unseen: true, wheel: l.r, top } : {}) };
  }).filter(Boolean);
}
const LEAF = { rack: 'rack', stone: 'stones', shelf: 'shelves', books: 'books' };
function doors(plan) {
  return plan.doors.map((d, i) => ({ swing: 1, hinge: 0, ...d, id: d.id ?? `door${i + 1}`, outer: d.z > 12.5 || (d.z < -12.5 && !/wing|case/.test(d.id ?? '')) || d.y > 12, tint: d.kind === 'bars' ? undefined : d.locked ? '#4c5256' : d.y < 0 ? '#9c8160' : '#7f5f44', leaf: d.kind === 'secret' ? LEAF[d.look] ?? 'shelves' : d.kind === 'bars' ? 'bars' : d.id === 'front' ? 'grand' : d.locked ? 'iron' : d.y < 0 || d.y > 12 || d.id === 'kitchen' ? 'plank' : d.w > 1.8 || d.id === 'garden' ? 'glazed' : 'panel' }));
}
const SHELTERS = [[-23.2, 12.8, 23.2, 15.8, 0.3, 4.75, 0.4], [-23.4, 12.8, -8.8, 15.8, 4.9, 8.5, 0.5], [8.8, 12.8, 23.4, 15.8, 4.9, 8.5, 0.5]];
/** What throws the house's shadow: the plan's boxes under the roof, and my steep roofs, tower and gables as plain blocks well inside their slopes. */
function castOf(solid) {
  const roofs = [[-22, RF, -12, -16.2, RF + 3, 4.6], [-21, RF + 3, -11, -17.2, RF + 6.2, 3.6], [15.6, RF + 2.8, -12, 22, RF + 3.4, 9.2], [15.3, RF, -12.6, 15.6, RF + 2.8, 2.2], [15.3, RF, 3.8, 15.6, RF + 2.8, 9.2], [22.4, RF, -12.6, 22.7, RF + 2.8, 9.2], [17.2, RF + 3, -11, 21, RF + 7.2, 10], [-15.2, RF, 9.2, -8.2, RF + 2, 12.2], [-15.2, RF + 2, 9.9, -8.2, RF + 4.2, 11], [8.2, RF, 9.2, 15.2, RF + 2, 12.2], [8.2, RF + 2, 9.9, 15.2, RF + 4.2, 11], [-21.8, RF, 7.4, -15.4, RF + 10.4, 13.8], [-20.6, RF + 10.4, 8.6, -16.6, RF + 14, 12.6], [-19.6, RF + 14, 9.6, -17.6, RF + 16.4, 11.6], [-4.4, RF, -0.9, 4.4, RF + 4.8, 7.9], [-3, RF + 4.8, 0.5, 3, RF + 8, 6.5], [-3.6, RF, 9, 3.6, RF + 2.8, 13.1], [-1.4, RF + 2.8, 9, 1.4, RF + 5.4, 13.1], [20.8, 5.2, 10.8, 24.2, RF - 0.3, 14.2], [19, RF + 3.2, 9, 23.2, RF + 4.6, 13.2], [20, RF + 4.6, 10, 22.3, RF + 7, 12.2]];
  return solid.filter((b) => b[1] < 12.1 || (b[0] > 19.1 && b[2] > 9.1)).concat(roofs, [[-23, 8.0, 13, -8.8, 8.3, 16.3], [8.8, 8.0, 13, 23, 8.3, 16.3], [-23, 4.68, 13, 23, 5, 16]]);
}
export function mansionPlans(grand) {
  const plan = grand['grand-hotel']; if (!plan?.walls) return {};
  const rooms = roomsOf(), L = lamps(plan, rooms), kit = furnish(plan, rooms, L), W = walls(plan), solid = plan.boxes.filter((b) => !['see', 'rail', 'air', 'bars'].includes(b[7]));
  const look = { style: 'mansion', grand: true, trim: 'dark', wall: null, tint: null, blinds: false, lamp: ['#ffd8ae', 1.85], shine: 'own', day: 1.7, base: 0.09, door: '#7f5f44', walls: W, slabs: plan.slabs.filter((s) => s.y1 < 13).map((s) => ({ ...s, hidden: true, roof: s.mat === 'roof' && false })), flights: flights(plan), rails: rails(plan), roofs: [], pieces: kit.pieces, solids: [], signs: [], extra: kit.extra, draw: kit.draw, hard: solid.length };
  const me = { ...plan, drawn: true, reach: [-23, -27, 27, 16], rooms, lamps: [...L, ...kit.lamps], doors: doors(plan), things: plan.things.map((t) => (t.kind === 'lamp' ? { ...t, power: 1.15 } : t)), look, show: showFrom(plan, rooms), cast: castOf(solid) };
  me.solid = solid.concat(loftBoxes()); me.span = [50, 21, 58]; me.build = () => {
    const c = buildHouse(me), out = new Mesh(); delete c.none; for (const k of Object.keys(c)) if (k.startsWith('far')) delete c[k];
    hotel(out, plan, (q, m) => { const f = `far${q.n === 'n' && Math.abs(q.x) < 13.2 ? 7 : q.y > RF ? 6 : q.y > F2 ? 3 : q.y > F1 ? 2 : 1}`, g = (c[f] ??= new Mesh()); g.m = m.m; return g; }); coalYard(out, plan, TOOLS); sideDoors(out, plan, lantern); wings((c.back = new Mesh()), plan, { win, door, lantern }, (i) => (c[`far${i}`] ??= new Mesh()), TOOLS); c.out = out; lobby((c.hall ??= new Mesh()), true); return c;
  };
  /** How each part's still light is worked out (tools\queen-light.mjs): the outside by its own quick rule, the hall by its own lamps, the rooms by theirs. */
  const outdoors = (m) => still(m, SHELTERS, [...OUTSIDE, ...sideLamps(plan), ...COURT_LAMPS].map(([x, y, z, p, r]) => [x, y, z, p * 0.9, r])); me.lit = { out: outdoors, back: outdoors, hall: { boxes: solid.filter((b) => b[4] > 0), things: [], size: [48, 21, 36], lamps: HALL.map((l) => ({ kind: 'lamp', ...l })), rooms: [{ rect: [-9, -13, 9, 13], y: 0.5, h: 11.6 }], look: HALLOOK } };
  return { 'grand-hotel': me };
}
export { SIZES, QUEEN_LOOKS };

