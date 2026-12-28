// The wall in his living room where what he has found hangs: a cabinet, a board over it, a place for each weapon with its shape painted on the wood, as in
// a workshop, and a paper under it with its name. What hangs in his belt is off the wall. What he has not found is a pale shape and a question, and the
// name of the place where it is said to be.                                                                        Virgil, AD, 2026-12-27.
//   drawWall(mesh)                                   the wood, in the plan's own metres: baked with the house (plans.js)
//   rack = makeRack({ T, sheets, paint, mat, shapes, light }, house);  rack.show(list)  list: [{ id, name, have, belt, where }]
import { Mesh, dim, some, abs, min, max, sin, cos, PI, floor, IRON } from './bits.js';
const W = 1.46, TOP = 2.6, DEEP = 0.42, OAK = '#8d633f', BACK = '#86a0a2', KNOWN = '#516e74', PALEST = '#a3b9b6', PAPER = '#e7d8b2', INK = '#21161f';
/** Where the wall is in the plan of the house, and how it is turned: u to the right of who looks at it, y from the floor, out from the wood. */
export const AT = [-1.72, 0.3, -3.82, PI / 2];
/** Each weapon's place: u, y, its turn in the board's plane, turned round (muzzle to the right), where the two pegs meet it along its length. */
export const SPOTS = {
  longrifle: [-0.76, 2.36, 0, 0, [-0.3, 0.26]], rifle: [-0.76, 2.03, 0, 0, [-0.26, 0.26]], shotgun: [-0.76, 1.7, 0, 0, [-0.26, 0.24]], sawnoff: [-1.1, 1.33, 0, 0, [-0.02, 0.14]], derringer: [-0.42, 1.31, 0, 0, [0.035]],
  revolver: [0.33, 2.36, 0, 0, [0.08]], heavy: [0.33, 2.03, 0, 0, [0.08]], pair: [0.33, 1.67, 0, 0, [0]], knife: [0.33, 1.3, 0, 0, [-0.1, 0.08]], lasso: [1.06, 2.27, 0, 0, []], axe: [1.02, 1.6, 0, 0, [-0.12, 0.14]], dynamite: [1.02, 0.985, 0, 0, null], oil: [0.66, 1.034, 0, 0, null],
  harpoon: [-0.74, 1.045, 0, 0, [-0.3, 0.1]],
};
const TAGS = { dynamite: [1.02, 0.79, DEEP + 0.018], oil: [0.6, 0.79, DEEP + 0.018], harpoon: [-0.76, 0.79, DEEP + 0.018], lasso: [1.06, 2.03], pair: [0.33, 1.49], axe: [1.02, 1.42] };

export function drawWall(m) {
  m.push(...AT); const w = (t, o = {}) => ({ tint: t, ...o });
  // the cabinet: four doors, a drawer over each, a top of one thick board
  m.box(-W, 0, 0, W, 0.86, DEEP - 0.03, 'wood', w(OAK, { split: 0.7 })); m.box(-W, 0, DEEP - 0.03, W, 0.08, DEEP - 0.015, 'wood', w(dim(OAK, 0.7), { split: 0.7 }));
  for (let i = 0; i < 4; i++) { const a = -W + 0.03 + i * (W / 2 - 0.005), b = a + W / 2 - 0.05, t = dim('#7c9088', 0.96 + 0.08 * (i % 2)); m.box(a, 0.11, DEEP - 0.03, b, 0.62, DEEP - 0.008, 'wood', w(t, { grain: 'y', split: 0.7 })); m.box(a + 0.07, 0.18, DEEP - 0.012, b - 0.07, 0.55, DEEP - 0.004, 'bead', w(dim(t, 0.9))); m.box(a, 0.65, DEEP - 0.03, b, 0.83, DEEP - 0.008, 'wood', w(dim(t, 1.05), { grain: 'x', split: 0.7 })); const k = i % 2 ? a + 0.045 : b - 0.045; m.lathe(k, 0.36, DEEP + 0.004, [[0, -0.016], [0.016, 0], [0, 0.016]], 7, 'metal', w('#c9a24e')); if (i !== 3) m.lathe((a + b) / 2, 0.74, DEEP + 0.004, [[0, -0.016], [0.016, 0], [0, 0.016]], 7, 'metal', w('#c9a24e')); }
  m.box(-W - 0.03, 0.86, 0, W + 0.03, 0.905, DEEP + 0.025, 'wood', w('#a67a4e', { grain: 'x', split: 0.6 }));
  // the board: upright planks painted once, a frame round it, a rail between its two halves
  let u = -W + 0.06, i = 0; while (u < W - 0.07) { let v = u + 0.13 + 0.07 * some(i, 5); if (W - 0.06 - v < 0.07) v = W - 0.06; m.box(u, 0.905, 0, v, TOP - 0.08, 0.022 + 0.003 * some(i, 8), 'wood', w(dim(BACK, 0.95 + 0.09 * some(i, 6)), { grain: 'y', faces: 'sew', split: 0.5 })); u = v; i++; }
  for (const s of [-1, 1]) m.box(s * (W - 0.035) - 0.035, 0.905, 0, s * (W - 0.035) + 0.035, TOP - 0.08, 0.055, 'wood', w(OAK, { grain: 'y', split: 0.7 })); m.box(-0.045, 0.905, 0, -0.005, TOP - 0.08, 0.04, 'wood', w(dim(OAK, 1.05), { grain: 'y', split: 0.7 }));
  m.box(-W - 0.02, TOP - 0.09, 0, W + 0.02, TOP, 0.075, 'wood', w(OAK, { grain: 'x', split: 0.7 })); m.box(-W - 0.06, TOP, 0, W + 0.06, TOP + 0.035, 0.14, 'wood', w('#a67a4e', { grain: 'x', split: 0.7 }));
  // on the cabinet: an oil can, a rag, a brush, a box of rounds
  m.push(-1.2, 0.905, 0.26, 0.4); m.lathe(0, 0, 0, [[0.045, 0], [0.045, 0.05], [0.012, 0.085], [0.006, 0.17]], 9, 'metal', w('#b08d4a')); m.pop(); m.push(-0.82, 0.905, 0.25, 0.25); m.cushion(-0.13, 0, -0.08, 0.13, 0.022, 0.08, 0.01, 'cloth', w('#cfc4aa')); m.pop(); m.push(-0.5, 0.918, 0.27, -0.2); m.rod([-0.16, 0, 0], [0.05, 0, 0], 0.005, 0.005, 5, 'metal', w('#8f979b')); m.rod([0.05, 0, 0], [0.13, 0, 0], 0.013, 0.013, 7, 'wood', w('#5b4637', { caps: true })); m.pop(); m.push(0.1, 0.905, 0.22, -0.15); m.box(-0.07, 0, -0.045, 0.07, 0.065, 0.045, 'plaster', w('#d9c491')); m.box(-0.072, 0.05, -0.047, 0.072, 0.07, 0.047, 'plaster', w('#b89a62')); m.pop();
  m.pop();
}

/** The papers under the weapons, all on one picture. */
const CELL = [256, 64], COLS = 4, ROWS = 4;
function papers(list) {
  const c = document.createElement('canvas'); c.width = CELL[0] * COLS; c.height = CELL[1] * ROWS; const g = c.getContext('2d'); list.forEach((q, i) => { const x = (i % COLS) * CELL[0], y = floor(i / COLS) * CELL[1], w = CELL[0], h = CELL[1]; g.save(); g.beginPath(); g.moveTo(x + 4, y + 5); g.lineTo(x + w - 5, y + 3 + 3 * some(i, 1)); g.lineTo(x + w - 3, y + h - 5); g.lineTo(x + 5, y + h - 3 - 3 * some(i, 2)); g.closePath(); g.fillStyle = q.have ? PAPER : '#d5c69d'; g.fill(); g.clip(); g.textAlign = 'center'; g.fillStyle = INK;
    const say = (t, face, size, yy, wide) => { g.font = `${size}px "${face}"`; const m = g.measureText(t).width; g.save(); g.translate(x + w / 2, yy); g.scale(min(1, wide / m), 1); g.fillText(t, 0, 0); g.restore(); };
    if (q.have) say((q.name ?? q.id).toUpperCase(), 'Shooter Slab', 34, y + 44, w - 34); else { g.globalAlpha = 0.8; say(q.where ? `${q.where} ?` : '?', 'Shooter Slab Thin', 34, y + 44, w - 30); }
    g.restore(); }); return c;
}
const cell = (i) => [(i % COLS) / COLS, 1 - (floor(i / COLS) + 1) / ROWS, ((i % COLS) + 1) / COLS, 1 - floor(i / COLS) / ROWS];

/** The lowest point of a shape where a plane across its length cuts it: there a peg holds it. */
function under(tris, z) { let y = Infinity; for (const t of tris) for (let k = 0; k < 3; k++) { const a = t.p[k], b = t.p[(k + 1) % 3]; if ((a[2] - z) * (b[2] - z) > 0) continue; const f = abs(b[2] - a[2]) < 1e-6 ? 0 : (z - a[2]) / (b[2] - a[2]); y = min(y, a[1] + (b[1] - a[1]) * f); } return y === Infinity ? 0 : y; }

export function makeRack({ T, sheets, paint, mat, shapes, light = [90, 150, 230] }, h) {
  const group = new T.Group(); group.name = 'ranch:rack'; group.position.set(h.at[0], h.y ?? 0, h.at[1]); group.rotation.y = ((h.deg ?? 0) * PI) / 180; const inner = new T.Group(); inner.position.set(AT[0], AT[1], AT[2]); inner.rotation.y = AT[3]; group.add(inner);
  let own = [], map = null, tag = null; const col = new T.Color(), read = new Map();
  /** The triangles of a weapon with their colours, once. */
  const trisOf = (id) => { if (read.has(id)) return read.get(id); const g = shapes?.[`weapon-${id}`] ?? shapes?.[id]; if (!g) return null; const P = g.attributes.position, C = g.attributes.color, ix = g.index, n = ix ? ix.count : P.count, out = []; for (let i = 0; i < n; i += 3) { const p = [], t = [0, 0, 0]; for (let k = 0; k < 3; k++) { const v = ix ? ix.getX(i + k) : i + k; p.push(id === 'oil' ? [P.getZ(v), P.getY(v), -P.getX(v)] : [P.getX(v), P.getY(v), P.getZ(v)]); /* the crate stands with its long side to the room */ const r = C.getX(v), q = C.getY(v), b = C.getZ(v); if (r > 0.985 && q > 0.985 && b > 0.985) col.set(id === 'oil' && P.getY(v) > -0.014 ? '#d29a3c' : id === 'oil' ? '#9c7a52' : '#b98a52'); else col.setRGB(r, q, b); t[0] += col.r / 3; t[1] += col.g / 3; t[2] += col.b / 3; } out.push({ p, t: `#${col.setRGB(...t).getHexString()}` }); } read.set(id, out); return out; };
  const clear = () => { for (const o of own) { inner.remove(o); o.geometry.dispose(); } own = []; map?.dispose(); map = null; tag?.dispose(); tag = null; };
  return { group, show(list) {
    clear(); const m = new Mesh(), S = list.filter((q) => SPOTS[q.id]);
    for (const q of S) {
      const tris = trisOf(q.id), [u, y, turn, back, pegs] = SPOTS[q.id]; if (!tris) continue; let thick = 0; for (const t of tris) for (const p of t.p) thick = max(thick, abs(p[0])); const off = pegs ? 0.03 + thick : 0.2, c = cos(turn), s = sin(turn), d = back ? 1 : -1, put = (p, out) => { const a = d * p[2], b = p[1]; return [u + a * c - b * s, y + a * s + b * c, out ?? off - d * p[0]]; };
      // the shape on the wood
      if (pegs) for (const t of tris) { const [A, B, C] = t.p.map((p) => put(p, 0.0285)), k = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (k > 1e-7) m.tri(A, B, C, 'plaster', { tint: q.have ? KNOWN : PALEST }); }
      if (q.have && !q.belt) for (const t of tris) m.tri(...t.p.map((p) => put(p)), 'plaster', { tint: t.t });
      if (q.have && pegs) for (const z of pegs) { const yy = under(tris, z) - 0.011, a = put([0, yy, z], 0.02), b = put([0, yy, z], off + thick * 0.6 + 0.016); m.rod(a, [b[0], b[1] + 0.006, b[2]], 0.009, 0.011, 6, 'wood', { tint: '#6f4d33', caps: true }); }
      if (q.have && q.id === 'lasso') m.rod([u, y + 0.125, 0.02], [u, y + 0.14, 0.13], 0.011, 0.013, 6, 'wood', { tint: '#6f4d33', caps: true });
    }
    const place = (id) => TAGS[id] ?? [SPOTS[id][0], SPOTS[id][1] - 0.145]; for (const q of S) { const [u, y, o] = place(q.id); m.lathe(u, y + 0.021, (o ?? 0.03) + 0.004, [[0, -0.004], [0.005, 0], [0, 0.004]], 5, 'metal', { tint: IRON }); }
    if (m.idx.length) { const k = m.pack(), n = k.position.length / 3; for (let i = 0; i < n; i++) { const up = k.normal[i * 4 + 1] / 127, out = k.normal[i * 4 + 2] / 127; k.light[i * 4] = light[0]; k.light[i * 4 + 1] = min(255, light[1] * (0.8 + 0.25 * up + 0.2 * max(0, out))); k.light[i * 4 + 2] = light[2]; }
      const G = new T.BufferGeometry(); for (const [a, arr, s, norm] of [['position', k.position, 3], ['normal', k.normal, 4, true], ['uv', k.uv, 2], ['paint', k.paint, 4], ['edge', k.edge, 4], ['still', k.light, 4]]) G.setAttribute(a, new T.BufferAttribute(arr, s, norm)); G.setIndex(new T.BufferAttribute(k.index, 1)); G.computeBoundingSphere(); const o = new T.Mesh(G, paint); o.name = 'ranch:weapons'; o.receiveShadow = true; inner.add(o); own.push(o); }
    map = Object.assign(new T.CanvasTexture(papers(S)), { colorSpace: T.SRGBColorSpace, anisotropy: 8 }); tag = mat(map);
    const o = new T.Mesh(sheets(S.map((q, i) => { const [u, y, z] = place(q.id); return { at: [u, y, (z ?? 0.03) + 0.002], turn: 0, rz: 0.05 * (some(i, 4) - 0.5), w: 0.3, h: 0.075, uv: cell(i) }; }), light[0] / 255), tag); o.name = 'ranch:papers'; inner.add(o); own.push(o);
  }, /** Only drawn for who is in the house or at its windows. */ update(eye) { const dx = eye.x - group.position.x - AT[0], dz = eye.z - group.position.z - AT[2]; group.visible = dx * dx + dz * dz < 144; }, dispose: clear };
}
