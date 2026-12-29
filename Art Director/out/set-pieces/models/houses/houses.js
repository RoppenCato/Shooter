// The houses with rooms, drawn: the hotel, the jail, the homes. The game asks for a level's houses once and calls update every picture.
//
//   import { makeHouses } from '../../assets/models/houses/houses.js';
//   const houses = makeHouses({ plans, map: surfacesUrl, light: lightUrl, dress: skyLit, anisotropy: 8, half: false });
//   await houses.ready;                                  // the paint and the light are read (the shapes stand at once without them)
//   const town = houses.build(level);                    // level.view.houses [{ id, plan, at, deg, drawn }], level.doors
//   scene.add(town.group);  town.update(g, dt, t, eye);  // eye: the camera's place; g.doors[i].open turns the doors
//   town.struck(from, dir, far)     a ball flew: the pictures, lamps, pans.. it met are gone; gives back what burst, for the game's shards, pieces and sounds
//   town.worn(house, no, gone)      furniture took a ball and stands (gone 0 to 1); town.broke(house, no): it is in pieces, and what lay on it; town.reset(): all whole
//   town.dispose();                                      // the level is left (the paint stays for the next one)
// A plan may bring its own drawing: plan.build() gives its chunks (f0, far0, ..), plan.cast the boxes that throw its shade, plan.near how far
// off its rooms are drawn (plan.through: the same while one of its outer doors stands open), plan.over from how high up they are not. `light` may be a list of files. `looks`: other shapes for the game's things.
//
// One material for everything: a picture sheet of 32 painted surfaces, a tint and a firm line at the edges from the corners, the still
// light (sky through the windows, lamps behind walls) worked out beforehand. `dress` is the game's own rule for the fill light.
// What is far is not drawn: a house keeps its outside, and dark blinds stand behind the glass.      Virgil, AD, 2026-12-24.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, DataArrayTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Mesh as Mesh3, MeshBasicMaterial, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking, RepeatWrapping, SRGBColorSpace, Sphere, Vector2, Vector3, Vector4 } from 'three';
import { buildHouse } from './shell.js';
import { buildLeaves } from './leaves.js';
import { LAYERS } from './layers.js';
import { Mesh, dim } from './mesh.js';
import { drawPiece, PIECES, BREAKS, BITS } from './furniture.js';
import { worn } from './wear.js';
import { SIZES } from './sizes.js';

/** The lid of a hatch: boards on two battens and a ring, its hinge at x = 0, lying flat with its top at y = 0. */
function lid(w, d) { const m = new Mesh(), n = Math.max(3, Math.round(d / 0.2)); for (let i = 0; i < n; i++) m.box(0.01, -0.05, -d / 2 + 0.01 + ((d - 0.02) * i) / n, w - 0.01, 0, -d / 2 + 0.01 + ((d - 0.02) * (i + 1)) / n, 'wood', { tint: dim('#a98a62', [1, 0.93, 1.05, 0.97][i % 4]), grain: 'x' }); for (const x of [0.12, w - 0.2]) { m.box(x, -0.085, -d / 2 + 0.04, x + 0.09, -0.05, d / 2 - 0.04, 'wood', { tint: '#7d6245' }); } for (const z of [-d / 4, d / 4]) m.box(0, 0, z - 0.025, w * 0.55, 0.008, z + 0.025, 'metal', { tint: '#45444a' }); m.box(w - 0.2, 0, -0.07, w - 0.08, 0.012, 0.07, 'metal', { tint: '#45444a' }); return m; }

/** How far off the rooms are drawn, and how many storeys over and under the eye. Metres. */
export const REACH = { rooms: 24, above: 16, core: 40, storey: 5.2 }; // above: the first floor up, looked at from the street: nearer than that its rooms, farther off its painted windows (the floors over it: painted from the street always)
const DAY = 0.62, LAMP = '#ffc98c', SIZE = 512, ACROSS = 4;

const VERT_PARS = `attribute vec4 paint; attribute vec4 edge; attribute vec4 still;
varying vec3 vTint; varying float vLayer; varying vec4 vEdge; varying vec4 vStill; varying vec2 vHuv; uniform float houseTime;
#ifdef LEAVES
attribute float leaf; uniform vec4 leaves[ LEAVES ];
#endif
`;
const TURN = `#ifdef LEAVES
vec4 lf = leaves[ int( leaf + 0.5 ) ];
#endif
`;
const FRAG_PARS = `precision highp sampler2DArray;
uniform sampler2DArray houseMap; uniform vec3 houseLamp; uniform float houseTime; uniform float houseShare; uniform float houseNight; uniform vec3 houseDay;
varying vec3 vTint; varying float vLayer; varying vec4 vEdge; varying vec4 vStill; varying vec2 vHuv;
float inSteps( float v, float n ) { float s = v * n, f = fract( s ), w = clamp( fwidth( s ), 0.06, 0.5 ); return ( floor( s ) + smoothstep( 0.5 - w, 0.5 + w, f ) ) / n; }
`;
const PAINT = `
{
  vec3 tex = texture( houseMap, vec3( vHuv, floor( vLayer + 0.5 ) ) ).rgb;
  diffuseColor.rgb *= tex * vTint;
  // a firm dark line at the edge of a board, a lighter one beside it: as wide as a brush, and gone where it would be a hair
  float e = min( min( vEdge.x, vEdge.y ), min( vEdge.z, vEdge.w ) ), w = max( fwidth( e ), 0.0004 );
  float see = clamp( 0.011 / w, 0.0, 1.0 );
  diffuseColor.rgb *= 1.0 - 0.5 * see * ( 1.0 - smoothstep( 0.006, 0.006 + w, e ) );
  diffuseColor.rgb *= 1.0 + 0.16 * see * smoothstep( 0.006, 0.006 + w, e ) * ( 1.0 - smoothstep( 0.016, 0.016 + w, e ) );
  float corner = inSteps( vStill.z, 5.0 );
  diffuseColor.rgb *= mix( vec3( 0.5, 0.44, 0.45 ), vec3( 1.0 ), corner );
}`;
const GLOW = `#include <emissivemap_fragment>
{
  float wave = 0.97 + 0.03 * sin( houseTime * 9.0 + vHuv.x );
  totalEmissiveRadiance += diffuseColor.rgb * houseLamp * ( inSteps( vStill.y, 9.0 ) * wave * ( vStill.w > 0.05 && vStill.w < 0.3 ? houseNight : 1.0 ) );
  if ( vStill.w > 0.35 && vStill.w < 0.45 ) totalEmissiveRadiance += diffuseColor.rgb * houseDay * inSteps( vStill.x, 9.0 ); // a room that is all windows: the day comes in from both sides
  if ( vStill.w > 0.5 ) { totalEmissiveRadiance = vTint * ( vStill.w > 0.97 ? vec3( 3.2, 2.3, 1.15 ) : vec3( 1.15, 1.3, 0.35 ) ); diffuseColor.rgb = vec3( 0.0 ); }
}`;

/** The other rule for what shines by itself (a plan's look.shine 'own'): the tint says the colour, the corner's own number how strongly. */
const GLOW_OWN = GLOW.replace(/  if \( vStill\.w > 0\.35[^\n]*\n  if \( vStill\.w > 0\.5 \)[^\n]*\n/, '  if ( vStill.w > 0.05 ) { totalEmissiveRadiance += vTint * vStill.w * 2.0; diffuseColor.rgb *= 1.0 - smoothstep( 0.2, 0.45, vStill.w ); }\n');

function patch(material, shared, leaves, loose = false, own = false) {
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (s, r) => {
    prev?.call(material, s, r);
    Object.assign(s.uniforms, shared, leaves ? { leaves } : {});
    if (loose) s.vertexShader = s.vertexShader.replace('attribute float skyVis;', 'attribute float skyVis; attribute float lampVis;');
    else s.vertexShader = s.vertexShader.replace('attribute float skyVis;', '').replace('vSkyVis = skyVis;', 'vSkyVis = still.x / 255.0;');
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${TURN}#ifdef LEAVES\nobjectNormal = vec3( lf.z * normal.x + lf.w * normal.z, normal.y, - lf.w * normal.x + lf.z * normal.z );\n#endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef LEAVES
{ vec2 q = position.xz - lf.xy; transformed = vec3( lf.x + lf.z * q.x + lf.w * q.y, position.y, lf.y - lf.w * q.x + lf.z * q.y ); }
#endif
vTint = pow( paint.rgb / 255.0, vec3( 2.2 ) ); vLayer = paint.a; vEdge = edge / 4096.0; vStill = still / 255.0; vHuv = uv;${loose ? ' vStill.y = lampVis * ( 0.55 + 0.45 * clamp( normal.y + 0.35, 0.0, 1.0 ) );' : ''}
if ( still.w > 150.0 && still.w < 250.0 ) { float up = fract( still.w * 0.5 ) ; transformed.x += sin( houseTime * 7.0 + position.x * 40.0 ) * 0.012; transformed.y += sin( houseTime * 11.0 + position.x * 53.0 + position.y * 9.0 ) * 0.014; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG_PARS}`).replace('#include <map_fragment>', PAINT).replace('#include <emissivemap_fragment>', own ? GLOW_OWN : GLOW)
      // the game's own lamps have no walls to stop them; the still light has. They keep a share here, the flash of a shot keeps all.
      .replaceAll('getPointLightInfo( pointLight, geometryPosition, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight );\nif ( pointLight.distance > 17.0 ) directLight.color *= houseShare;\nif ( pointLight.distance > 25.0 ) directLight.color *= 0.35;\nif ( pointLight.distance <= 17.0 && vStill.w > 0.35 && vStill.w < 0.45 ) directLight.color *= 0.45; // a shot in a narrow car does not burn its walls white');
  };
  const key = material.customProgramCacheKey?.() ?? ''; material.customProgramCacheKey = () => `${key}-house${leaves ? leaves.value.length : ''}${loose ? '-loose' : ''}${own ? '-own' : ''}`;
  if (leaves) material.defines = { ...material.defines, LEAVES: leaves.value.length };
  return material;
}

async function readPaint(url, tex, half) {
  const img = await createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), S = half ? SIZE / 2 : SIZE, c = document.createElement('canvas'); c.width = S * ACROSS; c.height = S * Math.ceil(LAYERS.length / ACROSS);
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height); img.close?.();
  const data = new Uint8Array(S * S * 4 * LAYERS.length), row = S * 4; LAYERS.forEach((_, i) => { const d = g.getImageData((i % ACROSS) * S, Math.floor(i / ACROSS) * S, S, S).data; for (let y = 0; y < S; y++) data.set(d.subarray(y * row, (y + 1) * row), (i * S + S - 1 - y) * row); }); // the foot of a picture is row 0
  tex.image = { data, width: S, height: S, depth: LAYERS.length }; tex.dispose(); tex.needsUpdate = true;
}
async function readLight(url) {
  const zipped = await (await fetch(url)).arrayBuffer(), raw = new Uint8Array(zipped)[0] === 0x1f ? await new Response(new Response(zipped).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : zipped, n = new DataView(raw).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n)));
  return (id, chunk, verts) => { const e = head[id]?.[chunk]; return e && e[1] === verts ? new Uint8Array(raw, 4 + n + e[0], verts * 3) : null; };
}

/** A mesh that is there for its shadow alone: in the picture itself none of it is drawn. */
const NOWHERE = new Sphere(new Vector3(0, -1e6, 0), 0.001); let casting = null; // null: nobody told us which of the two passes it is
/** Once, with the scene and the light that casts: from then on a shape that is there for its shadow alone is left out of the picture itself (it was an empty drawing there: one a house). */
export function shadowPass(scene, light) { casting = false; const was = scene.onBeforeRender, S = light.shadow, up = S.updateMatrices; scene.onBeforeRender = function (...a) { casting = false; was?.apply(this, a); }; S.updateMatrices = function (...a) { casting = true; return up.apply(this, a); }; }
export function shadeOnly(m) { if (!m.isInstancedMesh) Object.defineProperty(m, 'boundingSphere', { configurable: true, get() { if (casting === false) return NOWHERE; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); return m.geometry.boundingSphere; } }); let kept = null; m.onBeforeRender = (r, s, c, g) => { kept = [g.drawRange.start, g.drawRange.count]; g.setDrawRange(0, 0); }; m.onAfterRender = (r, s, c, g) => { if (kept) g.setDrawRange(...kept); kept = null; }; return m; }
export function makeHouses({ plans, map, light, looks = {}, dress = (m) => m, anisotropy = 4, half = false, share = 0.16 }) {
  const tex = new DataArrayTexture(new Uint8Array(LAYERS.length * 4).fill(200), 1, 1, LAYERS.length); Object.assign(tex, { colorSpace: SRGBColorSpace, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy, needsUpdate: true });
  const shared = { houseMap: { value: tex }, houseLamp: { value: new Color(LAMP).multiplyScalar(2.1) }, houseTime: { value: 0 }, houseNight: { value: 1 }, houseDay: { value: new Color('#dcecf4').multiplyScalar(DAY) }, houseShare: { value: share } }, paintUsual = patch(dress(new MeshLambertMaterial()), shared, null), caster = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: DoubleSide });
  const kept = new Map(); let paintOwn = null;
  // The light worked out before, file by file. An entry is a file's address (read at once), or [the plans it is for, its address]: read when the first of them is built, so a level's light is not in the first load.
  const lights = (typeof light === 'string' ? [light] : light ?? []).map((q) => (Array.isArray(q) ? { of: new Set(q[0]), url: q[1] } : { of: null, url: q })), plain = (id) => id.split('@')[0], forPlan = (id) => lights.filter((s) => !s.of || s.of.has(id) || s.of.has(plain(id))); // another coat of a house keeps its light
  const lit = (id, name, verts) => { for (const s of forPlan(id)) { const L = s.read?.(id, name, verts) ?? (id.includes('@') ? s.read?.(plain(id), name, verts) : null); if (L) return L; } return null; };
  const fetchLight = (s) => (s.got ??= readLight(s.url).then((read) => { s.read = read; for (const e of kept.values()) if (!s.of || s.of.has(e.id) || s.of.has(plain(e.id))) relight(e); return true; }, (err) => { console.error('houses: the light could not be read', err); return false; }));
  const relight = (e) => { for (const [name, c] of Object.entries(e.chunks)) { const L = lit(e.id, name, c.verts), a = c.geometry.attributes.still; if (!L) { if (forPlan(e.id).every((s) => s.read)) console.warn(`houses: no light for ${e.id} ${name}`); continue; } const n = c.verts; for (let i = 0; i < n; i++) { a.array[i * 4] = L[i]; a.array[i * 4 + 1] = L[n + i]; a.array[i * 4 + 2] = L[2 * n + i]; } a.needsUpdate = true; } };
  const geometry = (m) => { const p = m.pack(), g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p.position, 3)); g.setAttribute('normal', new BufferAttribute(p.normal, 4, true)); g.setAttribute('uv', new BufferAttribute(p.uv, 2)); g.setAttribute('paint', new BufferAttribute(p.paint, 4)); g.setAttribute('edge', new BufferAttribute(p.edge, 4)); g.setAttribute('still', new BufferAttribute(p.light, 4)); g.setIndex(new BufferAttribute(p.index, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; };
  /** The shapes of a plan, made the first time a level has the house and kept. */
  const shapes = (id) => {
    let e = kept.get(id); if (e) return e; for (const s of forPlan(id)) fetchLight(s); const plan = plans[id], built = plan.build ? plan.build() : buildHouse(plan), doors = buildLeaves(plan); e = { id, plan, chunks: {}, leaves: doors.leaves };
    for (const [name, m] of [...Object.entries(built), ['leaves', doors.mesh]]) if (m.idx.length) e.chunks[name] = { geometry: geometry(m), verts: m.verts, triangles: m.idx.length / 3, marks: m.marks };
    if (e.chunks.leaves) e.chunks.leaves.geometry.setAttribute('leaf', new BufferAttribute(doors.of, 1));
    // what throws the shadows: the plan's own boxes, whole, so no sun comes through a wall
    const box = new BoxGeometry(1, 1, 1), bp = box.attributes.position.array, bi = box.index.array, list = plan.cast ?? plan.boxes.filter((b) => b[7] !== 'see'), pos = new Float32Array(list.length * 72), idx = new Uint32Array(list.length * 36);
    list.forEach((b, i) => { for (let k = 0; k < 24; k++) for (let a = 0; a < 3; a++) pos[i * 72 + k * 3 + a] = bp[k * 3 + a] > 0 ? b[3 + a] : b[a]; for (let k = 0; k < 36; k++) idx[i * 36 + k] = bi[k] + i * 24; });
    e.cast = new BufferGeometry(); e.cast.setAttribute('position', new BufferAttribute(pos, 3)); e.cast.setIndex(new BufferAttribute(idx, 1)); e.cast.computeBoundingSphere(); box.dispose(); if (forPlan(id).some((s) => s.read)) relight(e); kept.set(id, e); return e;
  };
  // ---- the furniture that breaks, for the game's own loose things: a shape for each kind and for the pieces it leaves
  const looseMat = worn(patch(dress(new MeshLambertMaterial()), shared, null, true)), loose = new Map();
  /** The shape of a kind (or of a piece of one, 'piece-..'), standing as the game wants it; null when it is none of mine. Clone it for an InstancedMesh with `furniture.material`; it reads two numbers an instance, skyVis (the game's) and lampVis (`lampAt`). */
  const shape = (kind) => { if (loose.has(kind)) return loose.get(kind); const m = new Mesh(), P = PIECES[kind], K = looks[kind]; if (P) P.draw(m); else if (K) K.draw(m); else if (SIZES[kind]?.thing) drawPiece(m, { kind }); const g = m.idx.length ? geometry(m) : null; if (g && !P) { const a = g.attributes.still, y = K?.h ?? SIZES[kind].h; for (let i = 0; i < m.verts; i++) a.array[i * 4 + 2] = SIZES[kind]?.wall !== undefined || y < 0.45 ? 255 : Math.min(255, 120 + (m.pos[i * 3 + 1] / 0.4) * 135); } loose.set(kind, g); return g; };
  /** How much lamplight reaches a place, 0 to 1: the level's lamps in sight of it. `ray(from, dir, far)`: does something stand between (the game's own look along a line)? */
  const lampAt = (lamps, x, y, z, blocked) => { let v = 0; for (const l of lamps) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz); if (d > 9 || (l.on === false)) continue; if (!blocked(x, y, z, dx / d, dy / d, dz / d, d - (l.kind === 'fire' ? 0.6 : 0.15))) v += 0.62 / (1 + (d / 2.4) ** 2); } return Math.min(1, v); };
  const furniture = { material: looseMat, shape, lampAt, breaksInto: BREAKS, pieces: Object.fromEntries(Object.entries(PIECES).map(([k, p]) => [k, p.box])) };
  const paint = readPaint(map, tex, half).then(() => true, (err) => { console.error('houses: the paint could not be read', err); return false; }); for (const s of lights) if (!s.of) fetchLight(s);

  function build(level) {
    const group = new Group(), towns = [], own = []; group.name = 'houses';
    for (const h of level.view.houses ?? []) {
      const key = plans[`${h.plan}@${h.id}`] ? `${h.plan}@${h.id}` : h.plan; /* a plan that several houses share may have a coat for each */ if (!plans[key] || h.drawn === false) continue; const e = shapes(key), look = e.plan.look, root = new Group(), parts = {}; if (look?.lamp) shared.houseLamp.value.set(look.lamp[0]).multiplyScalar(look.lamp[1]); if (look?.shine === 'own') paintOwn ??= patch(dress(new MeshLambertMaterial()), shared, null, false, true); const paintAll = look?.shine === 'own' ? paintOwn : paintUsual; root.name = `house:${h.id}`; root.position.set(h.at[0], h.y ?? 0, h.at[1]); root.rotation.y = (h.deg * Math.PI) / 180;
      for (const [name, c] of Object.entries(e.chunks)) { if (name === 'leaves') continue; const m = new Mesh3(c.geometry, paintAll); m.receiveShadow = true; m.name = `${h.id}:${name}`; m.matrixAutoUpdate = false; parts[name] = m; root.add(m); }
      const cast = new Mesh3(e.cast, caster); cast.castShadow = true; cast.name = `${h.id}:shade`; root.add(shadeOnly(cast));
      const leaves = e.leaves.map((l) => ({ ...l, a: 0, index: level.doors.findIndex((d) => d.id === `${h.id}-${e.plan.doors[l.door].id}`) })), turn = { value: leaves.map((l) => new Vector4(l.hx, l.hz, 1, 0)) }; for (const l of leaves) l.a = level.doors[l.index]?.open ? 1 : 0;
      if (e.chunks.leaves) { const mat = patch(dress(new MeshLambertMaterial()), shared, turn), deep = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }); deep.defines = { LEAVES: leaves.length }; deep.onBeforeCompile = (s) => { s.uniforms.leaves = turn; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float leaf; uniform vec4 leaves[ LEAVES ];').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 lf = leaves[ int( leaf + 0.5 ) ]; vec2 q = position.xz - lf.xy; transformed = vec3( lf.x + lf.z * q.x + lf.w * q.y, position.y, lf.y - lf.w * q.x + lf.z * q.y ); }'); }; deep.customProgramCacheKey = () => `house-leaf${leaves.length}`; own.push(mat, deep);
        const m = new Mesh3(e.chunks.leaves.geometry, mat); m.customDepthMaterial = deep; m.castShadow = m.receiveShadow = true; m.name = `${h.id}:doors`; root.add(m); parts.leaves = m; }
      const hatches = e.plan.hatches.map((q) => { const m = lid(q.w, q.d), geo = geometry(m), o = new Mesh3(geo, paintAll), a = geo.attributes.still; for (let i = 0; i < m.verts; i++) { a.array[i * 4] = 190; a.array[i * 4 + 1] = m.nor[i * 3 + 1] < -0.5 ? 60 : 0; } o.position.set(q.x - q.w / 2, q.y, q.z); o.castShadow = o.receiveShadow = true; o.name = `${h.id}:hatch`; root.add(o); own.push(geo); return { o, a: 0, index: level.doors.findIndex((d) => d.id === `${h.id}-${q.id}`) }; });
      const [x0, z0, x1, z1] = e.plan.reach, floors = [...new Set(e.plan.rooms.map((r) => r.floor))].map((f) => ({ f, y: Math.min(...e.plan.rooms.filter((r) => r.floor === f).map((r) => r.y)) }));
      const bits = Object.entries(e.chunks).flatMap(([part, c]) => (parts[part] && part !== 'leaves' && !part.startsWith('far') ? c.marks.map((q) => ({ ...q, part, alive: true, was: null })) : []));
      group.add(root); towns.push({ h, e, root, parts, bits, own: {}, leaves, turn, hatches, floors, x0, z0, x1, z1, cos: Math.cos(root.rotation.y), sin: Math.sin(root.rotation.y) });
    }
    // ---- what breaks. A range of the house's own triangles is taken out: the light, the paint and the corners stay where they are
    const wornMat = (wear) => worn(patch(dress(new MeshLambertMaterial()), shared, null), wear), shaken = [];
    const slice = (T, b) => { const base = T.e.chunks[b.part].geometry, g = new BufferGeometry(); for (const [k, a] of Object.entries(base.attributes)) g.setAttribute(k, a); g.setIndex(new BufferAttribute(base.index.array.slice(b.i0, b.i1), 1)); g.boundingSphere = base.boundingSphere; return g; };
    const drop = (g) => { for (const k of Object.keys(g.attributes)) g.deleteAttribute(k); g.dispose(); }; // its numbers belong to the house: only the list of corners goes
    const hide = (T, b) => {
      const m = T.parts[b.part]; if (!T.own[b.part]) { const base = m.geometry, g = new BufferGeometry(); for (const [k, a] of Object.entries(base.attributes)) g.setAttribute(k, a); g.setIndex(new BufferAttribute(base.index.array.slice(), 1)); g.boundingSphere = base.boundingSphere; g.boundingBox = base.boundingBox; T.own[b.part] = g; m.geometry = g; }
      const ix = T.own[b.part].index; ix.array.fill(0, b.i0, b.i1); ix.addUpdateRange(b.i0, b.i1 - b.i0); ix.needsUpdate = true;
    };
    const gone = (T, b) => { b.alive = false; if (b.was) { T.root.remove(b.was.mesh); drop(b.was.mesh.geometry); b.was.mesh.material.dispose(); b.was = null; } else hide(T, b); };
    /** Every lamp that lit a plan's walls when their light was laid (bake.js), each with what it gives at a distance d. */
    const lampsOf = (e) => (e.lampList ??= e.plan.lamps.concat(e.plan.things.filter((t) => t.kind === 'lamp').map((t) => ({ x: t.x, y: t.y + 0.27, z: t.z, kind: 'table', power: t.power ?? 0.3 }))).map((l) => ({ ...l, out: false })));
    const gives = (l, x, y, z) => { const d = Math.hypot(l.x - x, l.y - y, l.z - z); return d > 11 ? 0 : ((l.power ?? 1) * (1 - (d / 11) ** 2)) / (1 + (d / 2.1) ** 2); };
    /** Lays the lamplight of the room of lamp `l` anew: each corner keeps the share of the lamps that still burn. */
    const relamp = (e, l) => {
      const all = lampsOf(e), room = (q) => { let best = null; for (const r of e.plan.rooms) if (q.x > r.rect[0] && q.x < r.rect[2] && q.z > r.rect[1] && q.z < r.rect[3] && q.y > r.y - 0.1 && q.y < r.y + r.h + 0.5 && (!best || r.y > best.y)) best = r; return best; }, R = room(l); if (!R) return;
      const mine = all.filter((q) => room(q) === R), [x0, z0, x1, z1] = R.rect, y0 = R.y - 0.1, y1 = R.y + R.h + 0.5;
      for (const [name, c] of Object.entries(e.chunks)) {
        const only = /^(?:f|far)(\d+)$/.exec(name); if (only && +only[1] !== R.floor) continue; // the other storeys keep theirs
        const at = c.geometry.attributes.position, a = c.geometry.attributes.still, was = (c.lampWas ??= Uint8Array.from({ length: at.count }, (_, i) => a.array[i * 4 + 1])); let lo = at.count, hi = -1;
        for (let i = 0; i < at.count; i++) { if (!was[i]) continue; const x = at.getX(i), y = at.getY(i), z = at.getZ(i); if (x < x0 - 0.06 || x > x1 + 0.06 || z < z0 - 0.06 || z > z1 + 0.06 || y < y0 || y > y1) continue; let sum = 1e-4, live = 0; for (const q of mine) { const f = gives(q, x, y, z); sum += f; if (!q.out) live += f; } a.array[i * 4 + 1] = Math.round((was[i] * live) / sum); if (i < lo) lo = i; if (i > hi) hi = i; }
        if (hi >= 0) { a.addUpdateRange(lo * 4, (hi - lo + 1) * 4); a.needsUpdate = true; }
      }
    };
    /** What burst, as the game tells it of its own things: its place in the level, its size, what it leaves. */
    const told = (T, b, by) => { const B = b.box, x = (B[0] + B[3]) / 2, z = (B[2] + B[5]) / 2, q = Math.round(T.h.deg / 90) % 2 !== 0, w = B[3] - B[0], d = B[5] - B[2], K = BITS[b.kind]; return { type: 'smash', id: 'bit', kind: `bit-${b.kind}`, mat: K.mat, sound: K.sound, x: T.h.at[0] + x * T.cos + z * T.sin, y: B[1] + (T.h.y ?? 0), z: T.h.at[1] - x * T.sin + z * T.cos, w: q ? d : w, h: B[4] - B[1], d: q ? w : d, by, stood: false }; };
    const meets = (B, o, v, far) => { let t0 = 0, t1 = far; for (let k = 0; k < 3; k++) { const a = B[k] - 0.02 - o[k], c = B[k + 3] + 0.02 - o[k]; if (Math.abs(v[k]) < 1e-9) { if (a > 0 || c < 0) return false; continue; } const p = a / v[k], q = c / v[k]; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); if (t0 > t1) return false; } return true; };
    if (towns.some((T) => T.bits.some((b) => b.no !== undefined))) { const g = new BufferGeometry(), src = towns[0].parts, any = Object.values(src)[0].geometry; for (const [k, a] of Object.entries(any.attributes)) g.setAttribute(k, a); g.setIndex([0, 0, 0]); const warm = new Mesh3(g, wornMat({ value: new Vector2() })); warm.frustumCulled = false; warm.receiveShadow = true; warm.name = 'houses:warm'; group.add(warm); shaken.warm = { m: warm, n: 4 }; } // the paint of worn wood is made ready now, not at the first shot
    group.updateMatrixWorld(true);
    return {
      group, towns,
      struck(from, dir, far, by = null) {
        const out = []; for (const T of towns) { const dx = from[0] - T.h.at[0], dz = from[2] - T.h.at[1], o = [dx * T.cos - dz * T.sin, from[1] - (T.h.y ?? 0), dx * T.sin + dz * T.cos], v = [dir[0] * T.cos - dir[2] * T.sin, dir[1], dir[0] * T.sin + dir[2] * T.cos]; for (const b of T.bits) if (b.alive && b.no === undefined && T.parts[b.part].visible && meets(b.box, o, v, far + 0.06)) { gone(T, b); out.push(told(T, b, by)); } } return out;
      },
      worn(house, no, k) {
        const T = towns.find((q) => q.h.id === house), b = T?.bits.find((q) => q.no === no); if (!b?.alive) return;
        if (!b.was) { const wear = { value: new Vector2(0, (no * 0.618) % 1) }, m = new Mesh3(slice(T, b), wornMat(wear)); hide(T, b); m.receiveShadow = true; m.name = `${house}:worn`; T.root.add(m); m.updateMatrixWorld(true); b.was = { mesh: m, wear, jolt: 0 }; }
        b.was.wear.value.x = Math.max(b.was.wear.value.x, k); b.was.jolt = 0.16; if (!shaken.includes(b.was)) shaken.push(b.was);
      },
      broke(house, no, by = null) {
        const T = towns.find((q) => q.h.id === house), b = T?.bits.find((q) => q.no === no); if (!b?.alive) return []; gone(T, b); const B = b.box, out = [];
        for (const c of T.bits) if (c.alive && c.no === undefined && c.part === b.part) { const C = c.box, x = (C[0] + C[3]) / 2, z = (C[2] + C[5]) / 2; if (x > B[0] - 0.05 && x < B[3] + 0.05 && z > B[2] - 0.05 && z < B[5] + 0.05 && C[1] > B[1] - 0.05 && C[1] < B[4] + 0.12) { gone(T, c); out.push(told(T, c, by)); } }
        return out;
      },
      /** A lamp at (x, y, z) of the level is shot out: the walls of its room lose its light. true when there was one. */
      dark(house, x, y, z) {
        const T = towns.find((q) => q.h.id === house); if (!T) return false; const dx = x - T.h.at[0], dz = z - T.h.at[1], lx = dx * T.cos - dz * T.sin, lz = dx * T.sin + dz * T.cos; let best = null, far = 0.9;
        for (const l of lampsOf(T.e)) { const d = Math.hypot(l.x - lx, l.y + (T.h.y ?? 0) - y, l.z - lz); if (!l.out && d < far) { far = d; best = l; } } if (!best) return false; best.out = true; relamp(T.e, best); return true;
      },
      reset() { for (const T of towns) { for (const l of T.e.lampList ?? []) if (l.out) { l.out = false; relamp(T.e, l); } for (const b of T.bits) { if (b.was) { T.root.remove(b.was.mesh); drop(b.was.mesh.geometry); b.was.mesh.material.dispose(); } b.was = null; b.alive = true; } for (const [part, g] of Object.entries(T.own)) { T.parts[part].geometry = T.e.chunks[part].geometry; drop(g); } T.own = {}; } shaken.length = 0; },
      /** Where the eye is: { house, room, floor } or null out of doors. Set by update. */
      here: null,
      /** A number that changes whenever other parts of a house are drawn than before; `seen` answers for a place of the level: out of doors, or in a room that is drawn now? For what stands loose in the rooms: nobody sees a chair behind a shut door. */
      stamp: 0,
      seen(x, y, z, man = false) { // man: he is hidden only where the plan itself says what is in sight from where
        for (const T of towns) { if (man && !T.e.plan.show && !(y - (T.h.y ?? 0) < T.e.plan.blind)) continue; /* blind: up to this height nobody looks in while its room is not drawn (the train's cars: their far windows are painted) */ const dx = x - T.h.at[0], dz = z - T.h.at[1], ly = y - (T.h.y ?? 0), lx = dx * T.cos - dz * T.sin, lz = dx * T.sin + dz * T.cos; let q = null; for (const r of T.e.plan.rooms) if (lx > r.rect[0] && lx < r.rect[2] && lz > r.rect[1] && lz < r.rect[3] && ly > r.y - 0.1 && ly < r.y + r.h && (!q || r.y > q.y)) q = r; if (!q) continue; const m = T.parts[q.paint?.skip ? 'hall' : q.part ?? (/^(stairs|service|well|lobby|gallery)/.test(q.name) ? 'core' : `f${q.floor}`)]; return !m || m.visible; }
        return true;
      },
      update(g, dt, t, eye) {
        shared.houseTime.value = t % 1000; this.here = null; if (shaken.warm && --shaken.warm.n < 0) { shaken.warm.m.visible = false; shaken.warm = null; }
        for (let i = shaken.length - 1; i >= 0; i--) { const w = shaken[i], q = Math.max(0, (w.jolt -= dt)) / 0.16; w.mesh.position.set(Math.sin(t * 91) * 0.012 * q, 0, Math.cos(t * 77) * 0.012 * q); if (q <= 0) shaken.splice(i, 1); }
        for (const T of towns) {
          const ey = eye.y - (T.h.y ?? 0), dx = eye.x - T.h.at[0], dz = eye.z - T.h.at[1], x = dx * T.cos - dz * T.sin, z = dx * T.sin + dz * T.cos, d = Math.hypot(Math.max(T.x0 - x, 0, x - T.x1), Math.max(T.z0 - z, 0, z - T.z1)); T.far = d; if (d < 0.01) { let q = null; for (const r of T.e.plan.rooms) if (x > r.rect[0] && x < r.rect[2] && z > r.rect[1] && z < r.rect[3] && ey > r.y && ey < r.y + r.h + 0.3 && (!q || r.y > q.y)) q = r; if (q) this.here = { house: T.h.id, room: q.name, floor: q.floor, y: q.y + (T.h.y ?? 0) }; }
          if (T.e.plan.show) { const S = T.e.plan.show(x, ey, z, d, this.here?.house === T.h.id ? this.here.room : null, (i) => T.leaves.some((l) => l.door === i && (l.a > 0.01 || (g?.doors ?? level.doors)[l.index]?.open)), (i) => T.hatches[i] && (g?.doors ?? level.doors)[T.hatches[i].index]?.open); for (const [k, m] of Object.entries(T.parts)) if (k !== 'leaves') m.visible = S.has(k); } else {
          if (T.parts.core) T.parts.core.visible = d < (T.e.plan.core ?? REACH.core); for (const [k, f] of Object.entries(T.e.plan.seen ?? {})) if (T.parts[k]) T.parts[k].visible = f(x, ey, z, d);
          for (const { f, y } of T.floors) { const on = d < (T.e.plan.through && T.leaves.some((l) => l.a > 0.02 && T.e.plan.doors[l.door].outer) ? T.e.plan.through : T.e.plan.near ?? (y - ey > 2 && d > 1 ? REACH.above : REACH.rooms)) && ey < (T.e.plan.over ?? 99) && ey > y - REACH.storey && ey < y + 3 + REACH.storey; /* from the street the third floor up is its painted windows */ if (T.parts[`f${f}`]) T.parts[`f${f}`].visible = on; if (T.parts[`far${f}`]) T.parts[`far${f}`].visible = !on; } }
          if (T.parts.leaves) T.parts.leaves.castShadow = d < 22; // every door of a big house, for shadows nobody sees from down the street
          let drawn = 0; for (const m of Object.values(T.parts)) drawn = drawn * 2 + (m.visible ? 1 : 0); if (drawn !== T.drawn) { T.drawn = drawn; this.stamp += 1; }
          for (const b of T.bits) if (b.was) b.was.mesh.visible = T.parts[b.part].visible;
          if (T.parts.leaves) T.parts.leaves.visible = d < 70;
          for (const l of T.hatches) { const to = (g?.doors ?? level.doors)[l.index]?.open ? 1 : 0; l.a += (to - l.a) * Math.min(1, dt * 7); l.o.rotation.z = l.a * 1.75; }
          for (let i = 0; i < T.leaves.length; i++) { const l = T.leaves[i], to = (g?.doors ?? level.doors)[l.index]?.open ? 1 : 0; l.a += (to - l.a) * Math.min(1, dt * 7); const a = l.sign * l.a * l.turn, v = T.turn.value[i]; v.z = Math.cos(a); v.w = Math.sin(a); }
        }
      },
      dispose() { this.reset(); for (const m of own) m.dispose(); group.clear(); },
    };
  }
  return { /** The paint, and the light asked for up to now, are read. */ get ready() { return Promise.all([paint, ...lights.filter((s) => s.got).map((s) => s.got)]).then((all) => all.every(Boolean)); }, build, shapes, furniture, material: paintUsual, shared, /** More plans later on, with the address of their light: for a level whose code is fetched when it opens. */ more(add, url = null) { Object.assign(plans, add); if (url) lights.push({ of: new Set(Object.keys(add)), url }); }, get own() { return (paintOwn ??= patch(dress(new MeshLambertMaterial()), shared, null, false, true)); },
    /** After dark the lit windows of a house far off are the warmest thing in the street. */
    night(on) { shared.houseNight.value = on ? 2.6 : 1; shared.houseLamp.value.set(LAMP).multiplyScalar(on ? 2.1 : 1.6); shared.houseDay.value.set('#dcecf4').multiplyScalar(on ? 0.06 : DAY); },
    dispose() { for (const e of kept.values()) { for (const c of Object.values(e.chunks)) c.geometry.dispose(); e.cast.dispose(); } paintUsual.dispose(); paintOwn?.dispose(); tex.dispose(); } };
}
