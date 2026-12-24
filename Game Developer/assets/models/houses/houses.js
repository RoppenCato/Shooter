// The houses with rooms, drawn: the hotel, the jail, the homes. The game asks for a level's houses once and calls update every picture.
//
//   import { makeHouses } from '../../assets/models/houses/houses.js';
//   const houses = makeHouses({ plans, map: surfacesUrl, light: lightUrl, dress: skyLit, anisotropy: 8, half: false });
//   await houses.ready;                                  // the paint and the light are read (the shapes stand at once without them)
//   const town = houses.build(level);                    // level.view.houses [{ id, plan, at, deg, drawn }], level.doors
//   scene.add(town.group);  town.update(g, dt, t, eye);  // eye: the camera's place; g.doors[i].open turns the doors
//   town.dispose();                                      // the level is left (the paint stays for the next one)
//
// One material for everything: a picture sheet of 32 painted surfaces, a tint and a firm line at the edges from the corners, the still
// light (sky through the windows, lamps behind walls) worked out beforehand. `dress` is the game's own rule for the fill light.
// What is far is not drawn: a house keeps its outside, and dark blinds stand behind the glass.      Virgil, AD, 2026-12-24.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, DataArrayTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Mesh as Mesh3, MeshBasicMaterial, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking, RepeatWrapping, SRGBColorSpace, Vector4 } from 'three';
import { buildHouse } from './shell.js';
import { buildLeaves } from './leaves.js';
import { LAYERS } from './layers.js';
import { Mesh, dim } from './mesh.js';
import { drawPiece, PIECES, BREAKS } from './furniture.js';
import { SIZES } from './sizes.js';

/** The lid of a hatch: boards on two battens and a ring, its hinge at x = 0, lying flat with its top at y = 0. */
function lid(w, d) { const m = new Mesh(), n = Math.max(3, Math.round(d / 0.2)); for (let i = 0; i < n; i++) m.box(0.01, -0.05, -d / 2 + 0.01 + ((d - 0.02) * i) / n, w - 0.01, 0, -d / 2 + 0.01 + ((d - 0.02) * (i + 1)) / n, 'wood', { tint: dim('#a98a62', [1, 0.93, 1.05, 0.97][i % 4]), grain: 'x' }); for (const x of [0.12, w - 0.2]) { m.box(x, -0.085, -d / 2 + 0.04, x + 0.09, -0.05, d / 2 - 0.04, 'wood', { tint: '#7d6245' }); } for (const z of [-d / 4, d / 4]) m.box(0, 0, z - 0.025, w * 0.55, 0.008, z + 0.025, 'metal', { tint: '#45444a' }); m.box(w - 0.2, 0, -0.07, w - 0.08, 0.012, 0.07, 'metal', { tint: '#45444a' }); return m; }

/** How far off the rooms are drawn, and how many storeys over and under the eye. Metres. */
export const REACH = { rooms: 24, core: 40, storey: 5.2 };
const LAMP = '#ffc98c', SIZE = 512, ACROSS = 4;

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
uniform sampler2DArray houseMap; uniform vec3 houseLamp; uniform float houseTime; uniform float houseShare; uniform float houseNight;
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
  if ( vStill.w > 0.5 ) { totalEmissiveRadiance = vTint * ( vStill.w > 0.97 ? vec3( 3.2, 2.3, 1.15 ) : vec3( 1.15, 1.3, 0.35 ) ); diffuseColor.rgb = vec3( 0.0 ); }
}`;

function patch(material, shared, leaves, loose = false) {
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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG_PARS}`).replace('#include <map_fragment>', PAINT).replace('#include <emissivemap_fragment>', GLOW)
      // the game's own lamps have no walls to stop them; the still light has. They keep a share here, the flash of a shot keeps all.
      .replaceAll('getPointLightInfo( pointLight, geometryPosition, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight );\nif ( pointLight.distance > 17.0 ) directLight.color *= houseShare;\nif ( pointLight.distance > 25.0 ) directLight.color *= 0.35;');
  };
  const key = material.customProgramCacheKey?.() ?? ''; material.customProgramCacheKey = () => `${key}-house${leaves ? leaves.value.length : ''}${loose ? '-loose' : ''}`;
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

export function makeHouses({ plans, map, light, dress = (m) => m, anisotropy = 4, half = false, share = 0.16 }) {
  const tex = new DataArrayTexture(new Uint8Array(LAYERS.length * 4).fill(200), 1, 1, LAYERS.length); Object.assign(tex, { colorSpace: SRGBColorSpace, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy, needsUpdate: true });
  const shared = { houseMap: { value: tex }, houseLamp: { value: new Color(LAMP).multiplyScalar(2.1) }, houseTime: { value: 0 }, houseNight: { value: 1 }, houseShare: { value: share } }, paintAll = patch(dress(new MeshLambertMaterial()), shared, null), caster = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: DoubleSide });
  const kept = new Map(); let lit = null;
  const relight = (e) => { for (const [name, c] of Object.entries(e.chunks)) { const L = lit?.(e.id, name, c.verts), a = c.geometry.attributes.still; if (!L) { if (lit) console.warn(`houses: no light for ${e.id} ${name}`); continue; } const n = c.verts; for (let i = 0; i < n; i++) { a.array[i * 4] = L[i]; a.array[i * 4 + 1] = L[n + i]; a.array[i * 4 + 2] = L[2 * n + i]; } a.needsUpdate = true; } };
  const geometry = (m) => { const p = m.pack(), g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p.position, 3)); g.setAttribute('normal', new BufferAttribute(p.normal, 4, true)); g.setAttribute('uv', new BufferAttribute(p.uv, 2)); g.setAttribute('paint', new BufferAttribute(p.paint, 4)); g.setAttribute('edge', new BufferAttribute(p.edge, 4)); g.setAttribute('still', new BufferAttribute(p.light, 4)); g.setIndex(new BufferAttribute(p.index, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; };
  /** The shapes of a plan, made the first time a level has the house and kept. */
  const shapes = (id) => {
    let e = kept.get(id); if (e) return e; const plan = plans[id], built = buildHouse(plan), doors = buildLeaves(plan); e = { id, plan, chunks: {}, leaves: doors.leaves };
    for (const [name, m] of [...Object.entries(built), ['leaves', doors.mesh]]) if (m.idx.length) e.chunks[name] = { geometry: geometry(m), verts: m.verts, triangles: m.idx.length / 3 };
    if (e.chunks.leaves) e.chunks.leaves.geometry.setAttribute('leaf', new BufferAttribute(doors.of, 1));
    // what throws the shadows: the plan's own boxes, whole, so no sun comes through a wall
    const box = new BoxGeometry(1, 1, 1), bp = box.attributes.position.array, bi = box.index.array, list = plan.boxes.filter((b) => b[7] !== 'see'), pos = new Float32Array(list.length * 72), idx = new Uint32Array(list.length * 36);
    list.forEach((b, i) => { for (let k = 0; k < 24; k++) for (let a = 0; a < 3; a++) pos[i * 72 + k * 3 + a] = bp[k * 3 + a] > 0 ? b[3 + a] : b[a]; for (let k = 0; k < 36; k++) idx[i * 36 + k] = bi[k] + i * 24; });
    e.cast = new BufferGeometry(); e.cast.setAttribute('position', new BufferAttribute(pos, 3)); e.cast.setIndex(new BufferAttribute(idx, 1)); e.cast.computeBoundingSphere(); box.dispose(); if (lit) relight(e); kept.set(id, e); return e;
  };
  // ---- the furniture that breaks, for the game's own loose things: a shape for each kind and for the pieces it leaves
  const looseMat = patch(dress(new MeshLambertMaterial()), shared, null, true), loose = new Map();
  /** The shape of a kind (or of a piece of one, 'piece-..'), standing as the game wants it; null when it is none of mine. Clone it for an InstancedMesh with `furniture.material`; it reads two numbers an instance, skyVis (the game's) and lampVis (`lampAt`). */
  const shape = (kind) => { if (loose.has(kind)) return loose.get(kind); const m = new Mesh(), P = PIECES[kind]; if (P) P.draw(m); else if (SIZES[kind]?.thing) drawPiece(m, { kind }); const g = m.idx.length ? geometry(m) : null; if (g && !P) { const a = g.attributes.still, y = SIZES[kind].h; for (let i = 0; i < m.verts; i++) a.array[i * 4 + 2] = SIZES[kind].wall !== undefined || y < 0.45 ? 255 : Math.min(255, 120 + (m.pos[i * 3 + 1] / 0.4) * 135); } loose.set(kind, g); return g; };
  /** How much lamplight reaches a place, 0 to 1: the level's lamps in sight of it. `ray(from, dir, far)`: does something stand between (the game's own look along a line)? */
  const lampAt = (lamps, x, y, z, blocked) => { let v = 0; for (const l of lamps) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz); if (d > 9 || (l.on === false)) continue; if (!blocked(x, y, z, dx / d, dy / d, dz / d, d - (l.kind === 'fire' ? 0.6 : 0.15))) v += 0.62 / (1 + (d / 2.4) ** 2); } return Math.min(1, v); };
  const furniture = { material: looseMat, shape, lampAt, breaksInto: BREAKS, pieces: Object.fromEntries(Object.entries(PIECES).map(([k, p]) => [k, p.box])) };
  const ready = Promise.all([readPaint(map, tex, half), light ? readLight(light).then((f) => { lit = f; for (const e of kept.values()) relight(e); }) : null]).then(() => true, (err) => { console.error('houses: the paint or the light could not be read', err); return false; });

  function build(level) {
    const group = new Group(), towns = [], own = []; group.name = 'houses';
    for (const h of level.view.houses ?? []) {
      if (!plans[h.plan] || h.drawn === false) continue; const e = shapes(h.plan), root = new Group(), parts = {}; root.name = `house:${h.id}`; root.position.set(h.at[0], 0, h.at[1]); root.rotation.y = (h.deg * Math.PI) / 180;
      for (const [name, c] of Object.entries(e.chunks)) { if (name === 'leaves') continue; const m = new Mesh3(c.geometry, paintAll); m.receiveShadow = true; m.name = `${h.id}:${name}`; m.matrixAutoUpdate = false; parts[name] = m; root.add(m); }
      const cast = new Mesh3(e.cast, caster); cast.castShadow = true; cast.name = `${h.id}:shade`; root.add(cast);
      const leaves = e.leaves.map((l) => ({ ...l, a: 0, index: level.doors.findIndex((d) => d.id === `${h.id}-${e.plan.doors[l.door].id}`) })), turn = { value: leaves.map((l) => new Vector4(l.hx, l.hz, 1, 0)) }; for (const l of leaves) l.a = level.doors[l.index]?.open ? 1 : 0;
      if (e.chunks.leaves) { const mat = patch(dress(new MeshLambertMaterial()), shared, turn), deep = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }); deep.defines = { LEAVES: leaves.length }; deep.onBeforeCompile = (s) => { s.uniforms.leaves = turn; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float leaf; uniform vec4 leaves[ LEAVES ];').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 lf = leaves[ int( leaf + 0.5 ) ]; vec2 q = position.xz - lf.xy; transformed = vec3( lf.x + lf.z * q.x + lf.w * q.y, position.y, lf.y - lf.w * q.x + lf.z * q.y ); }'); }; deep.customProgramCacheKey = () => `house-leaf${leaves.length}`; own.push(mat, deep);
        const m = new Mesh3(e.chunks.leaves.geometry, mat); m.customDepthMaterial = deep; m.castShadow = m.receiveShadow = true; m.name = `${h.id}:doors`; root.add(m); parts.leaves = m; }
      const hatches = e.plan.hatches.map((q) => { const m = lid(q.w, q.d), geo = geometry(m), o = new Mesh3(geo, paintAll), a = geo.attributes.still; for (let i = 0; i < m.verts; i++) { a.array[i * 4] = 190; a.array[i * 4 + 1] = m.nor[i * 3 + 1] < -0.5 ? 60 : 0; } o.position.set(q.x - q.w / 2, q.y, q.z); o.castShadow = o.receiveShadow = true; o.name = `${h.id}:hatch`; root.add(o); own.push(geo); return { o, a: 0, index: level.doors.findIndex((d) => d.id === `${h.id}-${q.id}`) }; });
      const [x0, z0, x1, z1] = e.plan.reach, floors = [...new Set(e.plan.rooms.map((r) => r.floor))].map((f) => ({ f, y: Math.min(...e.plan.rooms.filter((r) => r.floor === f).map((r) => r.y)) }));
      group.add(root); towns.push({ h, e, root, parts, leaves, turn, hatches, floors, x0, z0, x1, z1, cos: Math.cos(root.rotation.y), sin: Math.sin(root.rotation.y) });
    }
    group.updateMatrixWorld(true);
    return {
      group, towns,
      /** Where the eye is: { house, room, floor } or null out of doors. Set by update. */
      here: null,
      update(g, dt, t, eye) {
        shared.houseTime.value = t % 1000; this.here = null;
        for (const T of towns) {
          const dx = eye.x - T.h.at[0], dz = eye.z - T.h.at[1], x = dx * T.cos - dz * T.sin, z = dx * T.sin + dz * T.cos, d = Math.hypot(Math.max(T.x0 - x, 0, x - T.x1), Math.max(T.z0 - z, 0, z - T.z1)); T.far = d; if (d < 0.01) { let q = null; for (const r of T.e.plan.rooms) if (x > r.rect[0] && x < r.rect[2] && z > r.rect[1] && z < r.rect[3] && eye.y > r.y && eye.y < r.y + r.h + 0.3 && (!q || r.y > q.y)) q = r; if (q) this.here = { house: T.h.id, room: q.name, floor: q.floor, y: q.y }; }
          if (T.parts.core) T.parts.core.visible = d < REACH.core;
          for (const { f, y } of T.floors) { const on = d < REACH.rooms && eye.y > y - REACH.storey - (d > 1 ? 4 : 0) && eye.y < y + 3 + REACH.storey; if (T.parts[`f${f}`]) T.parts[`f${f}`].visible = on; if (T.parts[`far${f}`]) T.parts[`far${f}`].visible = !on; }
          if (T.parts.leaves) T.parts.leaves.visible = d < 70;
          for (const l of T.hatches) { const to = (g?.doors ?? level.doors)[l.index]?.open ? 1 : 0; l.a += (to - l.a) * Math.min(1, dt * 7); l.o.rotation.z = l.a * 1.75; }
          for (let i = 0; i < T.leaves.length; i++) { const l = T.leaves[i], to = (g?.doors ?? level.doors)[l.index]?.open ? 1 : 0; l.a += (to - l.a) * Math.min(1, dt * 7); const a = l.sign * l.a * 1.7, v = T.turn.value[i]; v.z = Math.cos(a); v.w = Math.sin(a); }
        }
      },
      dispose() { for (const m of own) m.dispose(); group.clear(); },
    };
  }
  return { ready, build, shapes, furniture, material: paintAll, shared,
    /** After dark the lit windows of a house far off are the warmest thing in the street. */
    night(on) { shared.houseNight.value = on ? 2.6 : 1; },
    dispose() { for (const e of kept.values()) { for (const c of Object.values(e.chunks)) c.geometry.dispose(); e.cast.dispose(); } paintAll.dispose(); tex.dispose(); } };
}
