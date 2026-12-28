// The Grand Tent, folded out of the ink sheet round Wade, GD's plan (his src/data/bigshow.js): three rings in a row, the seats in steps
// round them, the stage behind its curtain, the poles with their platforms. Every step, rail and wall stands where his plan has it.
// "massive tents with audience seats etc and swings comjng down feom the roof, flaming rings etc" (Robin, 2026-12-28)
// Virgil, AD, 2026-12-28.
import { Place, T, GLOW, dim, tent, within, face, hem, candy } from './kit.js';
import { boxes } from './shells.js';
import { benches } from './bench.js';
const PI = Math.PI, { sin, cos, max, min, abs, round } = Math;
export { seatsOf } from './bench.js';
/** The still light of the lamps at a point (no shade): for the people, who are no mesh of the kit. */
export function lampsAt(lamps, x, y, z, k = 0.62) { const c = [0, 0, 0]; for (const l of lamps) { const r = Math.hypot(l.x - x, l.y - y, l.z - z), v = ((l.power ?? 1) / (1 + (r / (l.reach ?? 3)) ** 2)) * k, h = parseInt((l.c ?? '#ffc583').slice(1), 16); for (let i = 0; i < 3; i++) c[i] += v * (((h >> (16 - 8 * i)) & 255) / 255) ** 2.2; } return c; }

export function grand(plan, big) {
  const P = new Place('grand-tent'), m = P.mesh('in'), out = P.mesh('out'); P.plan = plan; P.big = big;
  // the canvas, outside and in
  tent(P, { at: [0, 0], y: 0, r: big.r, square: big.square, eave: big.eave, peak: big.peak, peaks: [[-big.pole, 0], [big.pole, 0]], bands: big.bands, colors: [T.wine, T.cream], trim: T.gold, open: [[0, big.r[1], 3.4], [0, -big.r[1], 1.6]] }, { inn: 'in', pole: 0, seams: 8, gap: 0.9, hem: 0.9 });
  // the floor of sawdust, the steps, the stage and all else that is a box
  boxes(m, plan, (b) => b[6] === 'net' || (b[6] === 'cloth' && b[7] === 'veil')); m.quad([-43, 0.03, 31], [43, 0.03, 31], [43, 0.03, -31], [-43, 0.03, -31], 'sawdust', { split: 1.6 });
  // the rings' kerbs, round and painted
  for (const [cx, r] of big.rings) { const n = round((r * PI * 2) / 0.95); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI, q = (t, R, y) => [cx + sin(t) * R, y, cos(t) * R], tint = [T.wine, T.cream][i % 2], r0 = r - 0.34, r1 = r + 0.34; m.quad(q(a, r1, 0), q(b, r1, 0), q(b, r1, 0.36), q(a, r1, 0.36), 'panel', { tint }); m.quad(q(b, r0, 0), q(a, r0, 0), q(a, r0, 0.36), q(b, r0, 0.36), 'panel', { tint }); m.quad(q(a, r1, 0.36), q(b, r1, 0.36), q(b, r0, 0.36), q(a, r0, 0.36), 'wood', { tint: T.gold }); } }
  benches(m, plan.audience);
  // the king poles, wound like candy, a crown of gaslights round each and one over the middle
  for (const s of [-1, 1]) candy(m, s * big.pole, 0, 0, big.peak - 1.6, 0.24, [T.wine, T.cream]);
  const crown = (x, y, r, power) => { const n = 40, q = (i, R, h) => { const a = (i / n) * 2 * PI; return [x + cos(a) * R, y + h, sin(a) * R]; }; for (let i = 0; i < n; i++) { m.quad(q(i, r, 0), q(i + 1, r, 0), q(i + 1, r, 0.32), q(i, r, 0.32), 'gilt', { tint: T.gold }); m.quad(q(i + 1, r - 0.08, 0), q(i, r - 0.08, 0), q(i, r - 0.08, 0.32), q(i + 1, r - 0.08, 0.32), 'gilt', { tint: T.gold }); P.bulbs.push([...q(i + 0.5, r - 0.04, 0.42), i % 4 ? GLOW.warm : GLOW.white, 0.11]); } for (let i = 0; i < 6; i++) { const a = q((i * n) / 6, r - 0.04, 0.3); m.rod(a, [x, y + 3.4, 0], 0.03, 0.03, 4, 'metal', { tint: T.ink }); } P.lamp(x, y - 0.4, 0, { c: '#ffd8a0', power, reach: 8.5 }); };
  crown(-big.pole, 18.6, 2.6, 5.5); crown(big.pole, 18.6, 2.6, 5.5); crown(0, 21.5, 3.6, 7.5);
  for (const l of plan.lamps) P.lamp(l.x, l.y, l.z, { c: GLOW.warm, power: 1.5, reach: 3.0 });
  P.size = [88, 32, 64]; return P;
}
