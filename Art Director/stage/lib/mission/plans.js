// The old mission of Bitter Wells for the game's houses.js: Wade, GD's own plan (src\data\mission.js), its walls, floors, doors, windows and posts
// as he set them, drawn whole by the studio.   Virgil, AD, 2026-12-28.
//   makeHouses({ plans: { .., ...missionPlans(MISSION) }, light: [.., [['mission'], missionLight]], .. })
import { Mesh } from '../houses/mesh.js';
import { outside, crownBoxes } from './out.js';
import { nave } from './nave.js';
import { court, vestry, cells, hall } from './rooms.js';

const FL = 0.12, W = { wall: null };
/** name: [part, rect, y, how high, how bright by itself]. The walk's four sides are rooms too, so that its lamps count for it. */
const ROOMS = [['church', 'nave', [1.7, -13.3, 11.3, 11.3], 6.6, 0.24], ['vestry', 'vestry', [1.5, -19, 11.5, -14], 3.2, 0.26], ['hall', 'hall', [-16.95, -14.5, -6.15, -9.35], 3.2, 0.26], ['kitchen', 'hall', [-5.85, -14.5, 1, -9.35], 3.2, 0.26], ['store', 'hall', [-21.5, -14.5, -17.25, -9.35], 3.2, 0.2], ['cell 1', 'cells', [-21.5, 2.75, -17.25, 8.45], 3.2, 0.26], ['cell 2', 'cells', [-21.5, -3.15, -17.25, 2.55], 3.2, 0.26], ['cell 3', 'cells', [-21.5, -9.05, -17.25, -3.35], 3.2, 0.26],
  ['walk north', 'court', [-16.95, -9.05, 1, -6.5], 3.2, 0.2], ['walk south', 'court', [-16.95, 5.6, 1, 8.5], 3.2, 0.2], ['walk west', 'court', [-16.95, -6.5, -14.5, 5.6], 3.2, 0.2], ['walk east', 'court', [-2.2, -6.5, 1, 5.6], 3.2, 0.2]];
/** How strong each lamp is, by where it hangs. */
const power = (l) => (l.z < -11.9 && l.z > -12.5 && l.x > 5 && l.x < 8 ? 0.85 : l.x > 6 && l.y > 4 ? 1.5 : l.y > 2.4 ? 0.95 : l.x > -1 && l.z < -12 ? 1.2 : 0.6);
const LEAF = { door: ['mission', '#6f9a94'], gate: ['barn', '#7d9a8c'], side: ['plank', '#8a9d84'], vestry: ['plank', '#a98a5c'], back: ['plank', '#8a7458'], kitchen: ['plank', '#8a7458'], hall: ['mission', '#a9805a'], pantry: ['plank', '#8fa08c'], cell1: ['plank', '#9a7a58'], cell2: ['plank', '#8f7a60'], cell3: ['plank', '#a08360'] };

export function missionPlans(M) {
  const plan = M.mission; if (!plan?.walls) return {};
  const solid = plan.boxes.filter((b) => !['see', 'rail', 'air', 'bars'].includes(b[7]));
  const rooms = ROOMS.map(([name, part, rect, h, base]) => ({ name, part, rect, y: FL, h, floor: 1, paint: W, base }));
  const lamps = plan.lamps.map((l) => ({ ...l, power: power(l) })), doors = plan.doors.map((d, i) => ({ swing: 1, hinge: 0, ...d, id: d.id ?? `door${i + 1}`, leaf: LEAF[d.id]?.[0] ?? 'plank', tint: LEAF[d.id]?.[1] })), at = Object.fromEntries(doors.map((d, i) => [d.id, i]));
  // no sun comes in where a wall meets the roof: the walls go up into it
  const cast = solid.map((b) => (b[6] === 'adobe' && b[4] > 3.2 && b[4] < 3.35 ? [...b.slice(0, 4), 3.5, b[5]] : b)).filter((b) => !(b[1] > 7.1 && b[2] > 11.2)).concat(crownBoxes(), [[1, 7.0, -14, 12, 7.2, 12]]);
  const me = { ...plan, drawn: true, reach: [-22, -19.5, 13.1, 13.6], rooms, lamps, doors, look: { style: 'mission', shine: 'own', day: 3.0, base: 0.16, door: '#7d9a8c', walls: [], hard: solid.length, soft: 0.22 }, cast, solid, span: [46, 13, 41] };
  // What to draw: the part you stand in, and through every open door the part behind it, and the one behind that. Checked with rays from 900 places.
  const LINK = [['vestry', 'nave', 'vestry'], ['side', 'nave', 'court'], ['cell1', 'cells', 'court'], ['cell2', 'cells', 'court'], ['cell3', 'cells', 'court'], ['hall', 'hall', 'court'], ['pantry', 'hall', 'court']];
  me.show = (x, y, z, d, here, open) => {
    const S = new Set(['out']), o = (id) => open(at[id]), way = (id) => o(id) || (y < 4 && Math.hypot(plan.doors[at[id]].x - x, plan.doors[at[id]].z - z) < 1.2), room = rooms.find((q) => q.name === here)?.part, inCourt = x > -14.3 && x < -2.4 && z > -6.3 && z < 5.4 && y < 3.7, roof = y > 3.7;
    if (room) S.add(room);
    else { // out of doors, on the roofs, in the open court
      if (inCourt || roof || (z > 8.5 && d < 75) || (d < 30 && x < -20)) S.add('court');
      if ((z > 11 && (o('door') || d < 13) && d < 70) || (roof && d < 12) || (x > 11.9 && d < 9)) S.add('nave');
      if (d < 9 && y < 4 && !inCourt) { if (z < -14.9 && x < 1.2) S.add('hall'); if (x < -21.9) { S.add('cells'); if (z < -8) S.add('hall'); } if (z < -19 || x > 11.9) S.add('vestry'); }
      if (z < -14.5 && d < 40) { if (way('kitchen')) S.add('hall'); if (way('back')) S.add('vestry'); }
    }
    for (let i = 0; i < 3; i++) { for (const [id, p, q] of LINK) if (S.has(p) !== S.has(q) && (way(id) && (room || d < 60))) { S.add(p); S.add(q); } if (S.has('hall') !== S.has('vestry') && o('kitchen') && o('back') && (room || z < -14.5)) { S.add('hall'); S.add('vestry'); } }
    if (room === 'nave' && (o('door') || y > 3.6)) S.add('court');
    if (!S.has('nave')) S.add('far1'); if (!S.has('hall') || !S.has('cells') || !S.has('vestry')) S.add('far2'); return S;
  };
  me.build = () => { const c = { out: new Mesh(), nave: new Mesh(), court: new Mesh(), vestry: new Mesh(), cells: new Mesh(), hall: new Mesh(), far1: new Mesh(), far2: new Mesh() }; outside(c.out, plan, c.far1, c.far2); nave(c.nave, plan); court(c.court, plan); vestry(c.vestry, plan); cells(c.cells, plan); hall(c.hall, plan); return c; };
  return { mission: me };
}
