// Writes the things for the game: things.glb (every shape by name, two paints, their pictures inside), the pictures that
// lie flat (panes, marks, shards) and things.json (the numbers). Virgil, AD, 2026-12-23.
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { log, save } from './boot.js';
import * as TP from './thingspaint.js';
import { THINGS, GLASSES, PIECES, GLASSPIECES, WHEEL } from './things.js';
import { GLASS_LIGHT } from './glass.js';

export async function exportThings({ TINT, GLASSTINT, OUT = 'out/things' }) {
  const tex = (c, type) => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.userData = { mimeType: type }; return t; };
  const mat = (name, t) => new THREE.MeshStandardMaterial({ name, map: t, vertexColors: true, roughness: 1, metalness: 0 });
  const wood = mat('things', tex(TP.paintThings(2048), 'image/webp')), glass = mat('glass', tex(TP.paintGlass(512), 'image/webp'));
  const root = new THREE.Group(); root.name = 'things';
  const data = { file: 'things.glb', madeBy: 'Virgil, AD', made: '2026-12-23', units: 'metres, y up, the front towards +z, the origin on the ground under the middle (a piece and the wheel: about their own middle)', models: {} };
  const add = (list, m, use) => { for (const [name, make] of Object.entries(list)) { const g = mergeVertices(make(), 1e-5), key = use === 'piece' ? `piece-${name}` : name, mesh = new THREE.Mesh(g, m); g.computeBoundingBox(); const b = g.boundingBox; mesh.name = key; root.add(mesh); data.models[key] = { triangles: g.index.count / 3, points: g.attributes.position.count, box: ['x', 'y', 'z'].map((a) => Math.round((b.max[a] - b.min[a]) * 1000) / 1000), foot: Math.round(b.min.y * 1000) / 1000, material: m.name }; } };
  add(THINGS, wood); add(GLASSES, glass); add(PIECES, wood, 'piece'); add(GLASSPIECES, glass, 'piece');
  Object.assign(data, {
    cart: { wheel: 'cart-wheel', at: WHEEL.at, radius: WHEEL.r, roll: 'turn it about its own z by -(metres the cart has moved along its own x) / radius' },
    bottles: { shapes: ['bottle-rye', 'bottle-tall', 'bottle-gin'], colours: TINT, often: { amber: 4, olive: 2, aqua: 2, smoke: 1, straw: 1 }, glass: GLASSTINT },
    glassLight: GLASS_LIGHT,
    breaksInto: { crate: { 'piece-plank': 7, 'piece-frame': 4 }, barrel: { 'piece-stave': 7, 'piece-hoop': 2, 'piece-plank': 1 }, chair: { 'piece-leg': 3, 'piece-slat': 3 }, bottle: { 'piece-foot': 1, 'piece-neck': 1 }, glass: { 'piece-foot': 1 } },
    pieceSize: [0.8, 1.15],
    panes: { file: 'panes.webp', squares: 3, order: ['whole', 'cracked', 'teeth'] },
    marks: { file: 'marks.webp', columns: 4, rows: 3, squares: { wood: TP.MARKS.wood, wall: TP.MARKS.wall, ground: TP.MARKS.ground, iron: TP.MARKS.iron, rock: TP.MARKS.rock }, metres: TP.MARKS.metres, varies: [0.85, 1.2], up: 'wood: up in the picture lies along the grain, or half a turn from it; ground: up is the way the ball flew; the rest: any turn',
      grain: { frame: 'the way the boards run, in the axes of the shape itself, before the game turns it', crate: { sides: 'y', top: 'z' }, barrel: { sides: 'y', top: 'x' }, chair: { sides: 'y', top: 'y' }, cart: { long: 'x', ends: 'z' } }, canvas: { on: 'cart', above: 1.1, squares: 'iron', turn: 'any' },
      edges: { what: 'where the wood ends, in the axes of the shape itself: a wood mark is cut there', crate: { x: [-0.45, 0.45], y: [0, 0.9], z: [-0.45, 0.45] }, barrel: { y: [0, 0.95] }, cart: { x: [-0.98, 0.98], y: [0.5, 1.235], z: [-0.51, 0.51] } },
      small: { what: 'too narrow for the wood mark: the iron one, any turn', cart: 'the wheels; the bar and its arms, |x| above 1.0', barrel: 'the rim on top, more than 0.24 from the middle' } },
    shards: { file: 'shards.webp', squares: 4, order: ['shard', 'long shard', 'splinter', 'crumb'], tint: 'white: the game gives the colour' },
  });
  const buf = await new Promise((ok, no) => new GLTFExporter().parse(root, ok, no, { binary: true }));
  data.bytes = buf.byteLength;
  await fetch('/save?file=' + encodeURIComponent(`${OUT}/things.glb`), { method: 'POST', body: new Blob([buf]) });
  await fetch('/save?file=' + encodeURIComponent(`${OUT}/things.json`), { method: 'POST', body: new Blob([JSON.stringify(data, null, 2)]) });
  await save(TP.paintPanes(256), `${OUT}/panes.webp`, 'image/webp', 0.92); await save(TP.paintMarks(128), `${OUT}/marks.webp`, 'image/webp', 0.92); await save(TP.paintShards(64), `${OUT}/shards.webp`, 'image/webp', 0.92);
  log('glb', buf.byteLength, 'bytes', Object.keys(data.models).length, 'models');
}
