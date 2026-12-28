// The ways that open in the longer levels: every iron lever, the gates on Amber Lake, the grating before the malt loft, Abel Marten's three gates, the two
// drifts of Silver Stair and what the slide leaves of them, the cab's iron, and the steam engine with all that it drives. It goes by the gates' and pulls' own
// names, so a level that has none of them pays nothing. Nothing here stops a man or a ball: Wade, GD's boxes do.
//   const ways = makeWays({ paint: houses.own, air: AIR });                                                  once
//   path = ways.build(level, world, { sky: probe, ray }); scene.add(path.group);       after the world is built and the sky's probe is there
//   path.update(eye, t, g); path.dispose();        g: the game as it stands (its doors, its pulls)
// Virgil, AD, 2026-12-28.
import * as T from 'three';
import { Mesh, shapeOf, min, max, hypot, abs } from '../ranch/bits.js';
import { stand, bar } from './lever.js';
import * as G from './gates.js';
import { heavy } from '../gulch/gulch.js';
import { drift, gone } from './drift.js';
import { engine } from './engine.js';
import { book, BULB } from './book.js';
import { makeGlints } from './glints.js';

/** Which gate wears what, by its name in the level. */
const LEAVES = { 'green-gate': G.toll, 'covered-gate': G.covered, 'den-hall': G.denHall, 'den-street': G.denStreet, 'den-inn': G.denInn, 'cab-gate': G.plates, 'mine-gate': heavy, 'hall-gate': heavy, 'hoist-gate': (m, k, W, H) => G.covered(m, 1, W, H) };
/** The drifts: from which side the wind came, and whether a door of a house stands behind. */
const DRIFTS = { drift: [1, 'behind'], 'track-drift': [-1, 'frame'], 'mine-drift': [1, 'behind'] };
/** Gates that go up: how high, in how many seconds, in how many hauls (Hank, SD's gate_chains: five, home at 3.34 s), and how high over their floor the chains are wound up. */
const RISING = { 'loft-gate': { up: 2.42, s: 3.34, hauls: 5, top: 5.2 } };
export const TRIANGLES = {};

export function makeWays({ paint, air }) {
  return { build(level, world, { sky = () => 1, ray = () => Infinity } = {}) {
    const group = new T.Group(), own = [], near = [], named = {}; group.name = 'ways'; world.group.traverse((o) => { if (/^(door|lever|arm|fall|rest):/.test(o.name)) (named[o.name] ??= []).push(o); });
    const add = (m, into, name, how = {}) => { const g = shapeOf(T, m, how.lamps, how.roofs), o = new T.Mesh(g, paint); o.name = `ways:${name}`; o.castShadow = how.shade ?? true; o.receiveShadow = true; own.push(g); into.add(o); TRIANGLES[name] = g.index.count / 3; return o; };
    const lamps = (world.lamps ?? []).filter((l) => l.on), v = new T.Vector3(), inv = new T.Matrix4();
    /** The still light a thing at `o` stands in: the lamps it can see, and how much sky there is on its two sides (n: the way its +z looks, or null for one that stands against a wall). */
    const light = (o, [x, y, z], n) => { o.updateWorldMatrix(true, false); inv.copy(o.matrixWorld).invert(); const at = (p) => v.set(...p).applyMatrix4(inv).toArray(), out = [];
      for (const l of lamps) { const d = hypot(l.x - x, l.y - y, l.z - z); if (d > 8 || d < 0.2) continue; const u = [(l.x - x) / d, (l.y - y) / d, (l.z - z) / d], s = 0.35; if (ray(x + u[0] * s, y + u[1] * s, z + u[2] * s, ...u, max(0.1, d - s - 0.5)) < d - s - 0.55) continue; out.push([...at([l.x, l.y, l.z]), l.kind === 'fire' ? 1.3 : 0.95, 6]); }
      const roofs = []; for (const s of n ? [1, -1] : [1]) { const p = n ? [x + n[0] * s * 0.7, y, z + n[2] * s * 0.7] : [x, y, z], k = min(1, max(0.06, sky(...p))); roofs.push([-9, s > 0 ? 0 : -9, 9, s > 0 ? 9 : 0, -9, 9, k]); if (!n) roofs.push([-9, -9, 9, 0, -9, 9, k]); } return { lamps: out, roofs }; };
    const far = (o, x, z, r) => { near.push([o, x, z, r]); return o; }, bare = (o) => { for (const c of o.children) if (!c.name.startsWith('ways:')) c.visible = false; };

    // ---- the levers
    for (const q of level.pulls ?? []) { if (q.look !== 'lever') continue; const all = named[`lever:${q.id}`]?.[0], arm = named[`arm:${q.id}`]?.[0]; if (!all || !arm) continue; bare(all); arm.visible = true; bare(arm); const a = (q.face * Math.PI) / 180, how = light(all, [q.x + Math.sin(a) * 0.3, q.y + 0.1, q.z + Math.cos(a) * 0.3], null), S = new Mesh(), B = new Mesh(); stand(S); bar(B); far(add(S, all, 'lever', { ...how, shade: false }), q.x, q.z, 45); const h2 = light(arm, [q.x + Math.sin(a) * 0.3, q.y + 0.1, q.z + Math.cos(a) * 0.3], null); far(add(B, arm, 'lever-bar', h2), q.x, q.z, 45); }
    // ---- the gates that swing: two hinges, both carry the leaf along their own +x; the second looks the other way
    for (const d of level.doors) { const draw = LEAVES[d.id]; if (!draw) continue; (named[`door:${d.id}`] ?? []).forEach((o, k, all) => { if (o.children.some((c) => c.name)) return; /* hung already, by the level's own round */ bare(o); const m = new Mesh(), W = d.width / all.length, n = d.alongX ? [0, 0, 1] : [1, 0, 0]; draw(m, k, W, d.height); o.updateWorldMatrix(true, false); const f = v.set(0, 0, 1).transformDirection(o.matrixWorld).toArray(); far(add(m, o, `${d.id}${k}`, light(o, [d.cx, d.y0 + 1.7, d.cz], n[0] ? [Math.sign(f[0]), 0, 0] : [0, 0, Math.sign(f[2])])), d.cx, d.cz, 120); }); }
    // ---- the gates that go up
    const rising = []; for (const d of level.doors) { const R = RISING[d.id]; if (!R) continue; for (const o of named[`door:${d.id}`] ?? []) o.visible = false; const hold = new T.Group(), gate = new T.Group(); hold.position.set(d.cx, d.y0, d.cz); if (!d.alongX) hold.rotation.y = Math.PI / 2; hold.add(gate); group.add(hold); const how = light(hold, [d.cx, d.y0 + 1.6, d.cz], d.alongX ? [0, 0, 1] : [1, 0, 0]), m = new Mesh(), f = new Mesh(), c = new Mesh(); G.grating(m, d.width, d.height); G.chains(c, [-1, 1].map((s) => s * (d.width / 2 - 0.2)), d.height + 0.05, R.top); G.grooves(f, d.width, d.height); const links = add(c, gate, `${d.id}-chains`, { ...how, shade: false }); far(links, d.cx, d.cz, 40); far(add(m, gate, d.id, how), d.cx, d.cz, 40); far(add(f, hold, `${d.id}-grooves`, how), d.cx, d.cz, 40); rising.push({ id: d.id, gate, links, all: links.geometry.index.count, long: R.top - d.height - 0.05, ...R, a: d.open ? 1 : 0 }); }
    // ---- the guest book on its desk, its lamp always lit
    for (const q of level.pulls ?? []) { if (q.id !== 'book') continue; const hold = new T.Group(), m = new Mesh(), a = q.x < 0 ? 1 : -1; /* it lies open to the room */ hold.position.set(q.x, q.y - 0.08, q.z); hold.rotation.y = (a * Math.PI) / 2 - 0.12 * a; group.add(hold); book(m); const how = light(hold, [q.x + a * 0.3, q.y + 0.5, q.z], null); how.lamps.push([BULB[0], BULB[1] - 0.02, BULB[2] + 0.02, 0.9, 1.7]); far(add(m, hold, 'book', how), q.x, q.z, 40);
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [f, w] of [[0, 1], [0.12, 0.62], [0.35, 0.2], [0.7, 0.04], [1, 0]]) r.addColorStop(f, `rgba(255,255,255,${w})`); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const map = new T.CanvasTexture(c), glow = makeGlints(T, { map, air, room: 1 }), p = hold.localToWorld(v.set(...BULB)); glow.begin(); glow.add(p.x, p.y, p.z, 1.5, [0.75, 0.47, 0.17]); glow.end(); own.push(map, glow); group.add(glow.mesh); far(glow.mesh, q.x, q.z, 40); }
    // ---- the drifts: each four times, whole and as the first, the second and the third blow of the axe leave it
    const packs = []; for (const d of level.doors) { const how = DRIFTS[d.id]; if (d.fall !== 'snow' || !how) continue; const heap = named[`fall:${d.id}`]?.[0], rest = named[`rest:${d.id}`]?.[0]; if (!heap) continue; bare(heap); if (rest) bare(rest); const lay = (draw, into, name) => { const m = new Mesh(); m.push(d.cx, d.y0, d.cz, d.alongX ? 0 : Math.PI / 2); draw(m, d.width, d.height, ...how); m.pop(); return add(m, into, name); }; const hold = new T.Group(); group.add(hold); far(hold, d.cx, d.cz, 90); packs.push({ d, at: null, a: 1, all: [0, 1, 2, 3].map((k) => { const o = lay((m, ...q) => drift(m, ...q, k), hold, `${d.id}-${k}`); o.visible = k === 0; return o; }) }); lay(gone, rest ?? group, `${d.id}-gone`); }
    // ---- the steam engine, and what it drives
    const run = engine({ level, group, add, light, own, air });

    let last = null; const ease = (a, R) => { const u = a * R.hauls, i = Math.floor(u), f = u - i; return min(1, (i + (f < 0.62 ? (f / 0.62) ** 1.4 : 1)) / R.hauls); };
    return { group, update(eye, t = 0, g = null) {
      const dt = last === null ? 0 : min(0.1, max(0, t - last)); last = t; for (const [o, x, z, r] of near) o.visible = hypot(eye.x - x, eye.z - z) < r;
      for (const r of rising) { const d = g?.doors?.find((q) => q.id === r.id), up = d ? d.open && g.t >= (d.from ?? 0) : false; r.a = max(0, min(1, r.a + (up ? dt / r.s : -dt * 4))); const h = r.up * ease(r.a, r); r.gate.position.y = h; r.links.geometry.setDrawRange(0, Math.ceil(((r.long - h) / r.long) * (r.all / 48)) * 48 /* a row: two links of eight triangles */); }
      for (const r of packs) { // a blow, and it sinks to its next shape in a tenth of a second; the last one takes it to the ground
        const d = g?.doors?.find((q) => q.id === r.d.id), k = (d ? d.open && g.t >= (d.from ?? 0) : r.d.open) ? 4 : min(3, d?.dug ?? 0), left = (n) => 1 - n / 4;
        if (r.at === null || k < r.at) { r.at = k; r.a = k === 4 ? 0 : 1; } else if (k > r.at) { if (k < 4) r.a = left(r.at) / left(k); r.at = k; }
        r.a += ((k === 4 ? 0 : 1) - r.a) * min(1, dt * (k === 4 ? 9 : 16)); const now = k < 4 ? k : r.all.findIndex((o) => o.visible);
        r.all.forEach((o, i) => { o.visible = i === now && r.a > 0.05; o.scale.y = r.a; o.position.y = r.d.y0 * (1 - r.a); });
      }
      run?.update(eye, t, dt, g);
    }, dispose() { for (const q of own) q.dispose(); group.clear(); } };
  } };
}
