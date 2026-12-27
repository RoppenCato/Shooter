// what stands in the hotel's rooms besides walls, floors, stairs and rails: each box, and the loose things, room by room
const { GRAND } = await import('file:///C:/dev/Shooter/Art%20Director/work/hotel/game/src/data/grand.js'); await null; const p = GRAND[process.argv[2] ?? 'grand-hotel'], y = [-3.2, 0.6, 5, 8.6, 12.2], fl = (v) => y.filter((q) => q <= v + 0.02).length - 1, r = (v) => Math.round(v * 100) / 100;
console.log('walls', p.walls.length, 'slabs', p.slabs.length, 'flights', p.flights.length, 'beds', p.beds.length);
const rest = p.boxes.filter((b) => !b.by && !['rail', 'air'].includes(b[7])); for (let f = 0; f < 5; f++) { console.log('--- floor', f); for (const b of rest.filter((q) => fl(q[1]) === f)) console.log(b.slice(0, 6).map(r).join(' '), b[6], b[7] ?? ''); }
if (process.argv[3]) for (let f = 0; f < 5; f++) console.log('things', f, p.things.filter((t) => fl(t.y) === f).map((t) => `${t.kind} ${r(t.x)} ${r(t.z)} ${r(t.y - y[f])} ${t.rot ?? 0}`).join(' | '));
