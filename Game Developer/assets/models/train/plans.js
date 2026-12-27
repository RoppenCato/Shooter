// The five cars with rooms, as the houses' painter wants them (../houses/houses.js): the game's own plans (src\data\cars.js), and with each
// the room that is drawn in it, how its doors look and turn, and from how near it is drawn.                       Virgil, AD, 2026-12-26.
//   makeHouses({ plans: { ...HOUSES, ...trainPlans(CARS) }, light: [houseLight, trainLight], looks: LOOKS, .. })
import { ROOMS, LOOKS } from './rooms.js';
import { Car, blinds, F, H } from './inside.js';
export { LOOKS };
/** near: the room is drawn from this close to its car; through: the same while one of its end doors stands open; over: not from the roofs. */
const SEEN = { near: 5, through: 42, over: 4.75 };
const WOOD = { coach: '#a2764a', diner: '#7f9a86', sleeper: '#8a5f3e', saloon: '#7d5236', express: '#76907f' };
/** The doors at the ends open outwards, the front one hung on the east and the rear one on the west, so two that face each other never meet. */
function doors(id, plan) {
  return plan.doors.map((d) => (d.id === 'front' ? { ...d, leaf: id === 'express' ? 'plank' : 'glazed', outer: true, tint: WOOD[id], hinge: 1, swing: -1 } : d.id === 'rear' ? { ...d, leaf: id === 'express' ? 'plank' : 'glazed', outer: true, tint: WOOD[id], hinge: 0, swing: 1 }
    : { ...d, leaf: d.kind === 'bars' ? 'bars' : 'panel', tint: d.kind === 'bars' ? undefined : WOOD[id], hinge: 1, swing: -1, turn: d.id === 'kitchen' ? 1.45 : 1.62 }));
}
/** Everything in the room but its flames and lamps wears the mark 100: houses.js lets the day in stronger there. */
const windows = (m) => { for (let i = 0; i < m.own.length; i++) if (!m.own[i]) m.own[i] = 100; return m; };
export function trainPlans(cars) {
  const out = {}; for (const id of Object.keys(ROOMS)) { const key = `car-${id}`, plan = cars[key]; if (!plan?.inner) continue; const h = plan.len / 2; let made = null; const make = () => (made ??= ROOMS[id](plan));
    out[key] = { ...plan, ...SEEN, look: {}, hatches: [], doors: doors(id, plan), reach: [-H, -h, H, h], cast: [...plan.inner].filter((b) => !['bars', 'see', 'rail', 'air'].includes(b[7])), rooms: [{ name: id, rect: [-H, -h, H, h], y: F, h: 3.4, floor: 0 }], build: () => ({ f0: windows(make().m), far0: blinds(plan) }), car: make }; }
  return out;
}
