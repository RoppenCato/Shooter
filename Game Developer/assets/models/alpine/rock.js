// The mountain of the town in the snow: Wade, GD's land cut anew into firm uneven faces, its rock violet-grey, the snow lying on it in patches with hard edges.
//   geometry = recut(T, geometry, { near, warp, holes })   his triangles in, fewer and bigger ones out; where `near` says 0 nothing moves; holes: boxes cut out of it
//   material = snowRock(T, skyLit, shade)             shade: from farShade below, one shadow picture for all that the game's own does not reach
// The rule of the snow, in words: it lies where a face looks up by more than a third (its normal's y over 0.33); a slow noise along the wall moves that line up and
// down by a fifth, so on a slope bare rock shows through. Round the town (`town`, within some 70 m to the west and 100 to the other sides: by the place, not by how far he stands from it, or it would creep as he rides up), on a face steeper than a roof, it lies on the ledges of the wall: a firm lower edge, a ragged
// upper one, the thicker the more the face leans back; so none hangs in blades or drops. On a steep wall (n.y under 0.2) none hangs free: only thin lines on the edge of a course.               Virgil, AD, 2026-12-27.
import { noise, some, sm, lerp, min, max, floor, hypot, abs } from './bits.js';

/** The colours, as painted: the rock's bands [colour, about how many metres], the snow in light, the snow's hollows, the dark that runs down the wall. */
export const ROCK = { bands: [['#8a7d7f', 9], ['#75697a', 6], ['#968783', 8], ['#6a6072', 5], ['#80747a', 11], ['#a08f86', 3]], snow: '#eef2fb', hollow: '#d3dcee', dark: '#4d4a5e', town: [22, 45, 5] };

/** What is left of a flat piece (corners [x, y, z, sky]) when the box [x0, y0, z0, x1, y1, z1] is cut out of it: pieces of it, or the piece itself. */
function outside(poly, B) {
  for (let i = 0; i < 3; i++) if (poly.every((p) => p[i] <= B[i]) || poly.every((p) => p[i] >= B[i + 3])) return [poly];
  const out = []; let rest = poly; for (let i = 0; i < 6 && rest.length > 2; i++) { const a = i % 3, s = i < 3 ? 1 : -1, lim = B[i], d = (p) => s * (p[a] - lim), In = [], Off = []; // In: on the box's side of this face
    rest.forEach((p, k) => { const q = rest[(k + 1) % rest.length], u = d(p), v = d(q); (u >= 0 ? In : Off).push(p); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v), m = p.map((w, j) => w + (q[j] - w) * t); In.push(m); Off.push(m); } }); if (Off.length > 2) out.push(Off); rest = In; }
  return out;
}

/** near(x, z): how far a place lies from what is walked (0: leave it be). warp(x, y, z, d): the place moved, for the mountain's outline. */
export function recut(T, g, o) {
  const P = g.attributes.position.array, n = P.length / 3, S = g.attributes.skyVis?.array, cell = new Map(), of = new Array(n);
  const sizes = [2.6, 3.4, 5, 7.5, 11, 17, 27, 42, 64, 96], at = [1.5, 6, 18, 45, 90, 160, 280, 480, 800, 1300];
  for (let i = 0; i < n; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const d = o.near(x, y, z); if (o.warp) [x, y, z] = o.warp(x, y, z, d); let l = -1; while (l < at.length - 1 && d > at[l + 1]) l++;
    let k; if (l < 0) k = `k${Math.round(x * 50)},${Math.round(y * 50)},${Math.round(z * 50)}`;
    else { const s = sizes[l], w = 0.55 * s, a = 0.37 / s; k = `${l},${floor((x + w * (noise(z * a + 3, y * a + l) - 0.5) * 2) / s)},${floor((y + w * (noise(x * a + 7, z * a + 5) - 0.5) * 2) / (s * 1.15))},${floor((z + w * (noise(x * a + 11, y * a + 2) - 0.5) * 2) / s)}`; }
    let c = cell.get(k); if (!c) cell.set(k, (c = { x: 0, y: 0, z: 0, s: 0, n: 0, seen: new Set() })); const q = `${Math.round(x * 20)},${Math.round(y * 20)},${Math.round(z * 20)}`; if (!c.seen.has(q)) { c.seen.add(q); c.x += x; c.y += y; c.z += z; c.s += S ? S[i] : 1; c.n++; } of[i] = c;
  }
  let id = 0; for (const c of cell.values()) { c.x /= c.n; c.y /= c.n; c.z /= c.n; c.s /= c.n; c.id = id++; c.seen = null; }
  const pos = [], nor = [], sky = [], had = new Set();
  for (let t = 0; t < n; t += 3) { const [a, b, c] = [of[t], of[t + 1], of[t + 2]]; if (a === b || b === c || a === c) continue; const key = [a.id, b.id, c.id].sort((p, q) => p - q).join(); if (had.has(key)) continue; had.add(key);
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = hypot(nx, ny, nz); if (l < 1e-6 || o.drop?.((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3)) continue; nx /= l; ny /= l; nz /= l; let parts = [[a, b, c].map((p) => [p.x, p.y, p.z, p.s])]; for (const B of o.holes ?? []) parts = parts.flatMap((q) => outside(q, B));
    for (const q of parts) for (let k = 1; k < q.length - 1; k++) for (const p of [q[0], q[k], q[k + 1]]) { pos.push(p[0], p[1], p[2]); nor.push(nx, ny, nz); sky.push(p[3]); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('skyVis', new T.Float32BufferAttribute(sky, 1)); G.computeBoundingSphere(); return G;
}

/** The mountain drawn once from the sun: what stands farther off than the game's own shadows reach is in shade all the same. */
export function farShade(T, renderer, objects, sun, o = {}) {
  const R = o.reach ?? 260, S = o.size ?? 2048, cam = new T.OrthographicCamera(-R, R, R * 0.7, -R * 0.7, 1, 2400), mid = new T.Vector3(...(o.mid ?? [0, 40, -40])); cam.position.copy(sun).multiplyScalar(1200).add(mid); cam.lookAt(mid); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const rt = new T.WebGLRenderTarget(S, S, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, type: T.FloatType, format: T.RedFormat }), mat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float d; void main(){ vec4 p = vec4( position, 1.0 );\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * p; d = gl_Position.z * 0.5 + 0.5; }', fragmentShader: 'varying float d; void main(){ gl_FragColor = vec4( d, 0.0, 0.0, 1.0 ); }' }), sc = new T.Scene();
  for (const q of objects) { q.updateMatrixWorld(true); const m = q.isInstancedMesh ? new T.InstancedMesh(q.geometry, mat, q.count) : new T.Mesh(q.geometry, mat); if (q.isInstancedMesh) m.instanceMatrix = q.instanceMatrix; m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.matrixWorld.copy(q.matrixWorld); m.frustumCulled = false; sc.add(m); }
  const old = renderer.getRenderTarget(), cc = new T.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha(), tone = renderer.toneMapping, auto = renderer.shadowMap.autoUpdate; renderer.toneMapping = T.NoToneMapping; renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(rt); renderer.clear(); renderer.shadowMap.autoUpdate = false; renderer.render(sc, cam); renderer.shadowMap.autoUpdate = auto; renderer.setRenderTarget(old); renderer.setClearColor(cc, ca); renderer.toneMapping = tone; mat.dispose();
  return { map: { value: rt.texture }, matrix: { value: new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse) }, texel: { value: 1 / S }, dispose: () => rt.dispose() };
}

function strip(T, list, seed = 5) { const N = 512, SPAN = 420, from = -80, d = new Uint8Array(N * 4), c = new T.Color(); let i = 0, q = seed, last = -1; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; while (i < N) { let p = floor(r() * list.length); if (p === last) p = (p + 1) % list.length; last = p; const [h, t] = list[p], n = max(1, Math.round(((t * (0.6 + 0.8 * r())) / SPAN) * N)); c.set(h); for (let j = 0; j < n && i < N; j++, i++) { d[i * 4] = Math.round(c.r ** (1 / 2.2) * 255); d[i * 4 + 1] = Math.round(c.g ** (1 / 2.2) * 255); d[i * 4 + 2] = Math.round(c.b ** (1 / 2.2) * 255); d[i * 4 + 3] = 255; } } const t = new T.DataTexture(d, 1, N, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return { t, at: new T.Vector4(from, SPAN, 0, 0) }; }
const PARS = `
uniform sampler2D rkBands; uniform vec4 rkAt; uniform vec3 rkSnow, rkHollow, rkDark, rkTown; uniform sampler2D farMap; uniform mat4 farMat; uniform float farTexel; varying vec3 vRk; varying vec3 vRkN;
float rkH( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float rkN( vec2 p ) { vec2 i = floor( p ), f = fract( p ), u = f * f * ( 3.0 - 2.0 * f ); return mix( mix( rkH( i ), rkH( i + vec2( 1.0, 0.0 ) ), u.x ), mix( rkH( i + vec2( 0.0, 1.0 ) ), rkH( i + vec2( 1.0, 1.0 ) ), u.x ), u.y ); }
float rkStep( float v, float n ) { float s = v * n, f = fract( s ), w = clamp( fwidth( s ), 0.05, 0.5 ); return ( floor( s ) + smoothstep( 0.5 - w, 0.5 + w, f ) ) / n; }
float farShade( vec3 p, vec3 n ) { vec4 q = farMat * vec4( p + n * 1.1, 1.0 ); vec3 s = q.xyz * 0.5 + 0.5; if ( s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0 ) return 1.0; float v = 0.0;
  for ( int i = 0; i < 5; i ++ ) { vec2 o = vec2( i == 0 ? 0.0 : i < 3 ? float( i ) * 2.0 - 3.0 : 0.0, i < 3 ? 0.0 : float( i ) * 2.0 - 7.0 ) * farTexel * 0.9; v += step( s.z - 0.0009, texture2D( farMap, s.xy + o ).r ); } return smoothstep( 0.2, 0.8, v / 5.0 ); }`;
const PAINT = `
float rkWhite;
{
  vec3 p = vRk, n = normalize( vRkN ); if ( n.y < 0.0 ) n = - n; float far = length( p - cameraPosition ), fine = 1.0 - smoothstep( 40.0, 260.0, far ), mid = 1.0 - smoothstep( 260.0, 900.0, far );
  float bed = p.y + 0.5 * ( 9.0 * sin( p.x * 0.031 + 1.0 ) + 7.0 * sin( p.z * 0.027 ) + 0.16 * p.x ) + 1.2 * sin( p.z * 0.041 - p.x * 0.017 ) + ( rkN( p.xz * 0.12 ) - 0.5 ) * 1.2;
  vec3 c = pow( texture2D( rkBands, vec2( 0.5, ( bed - rkAt.x ) / rkAt.y ) ).rgb, vec3( 2.2 ) );
  float along = dot( p.xz, normalize( vec2( - n.z, n.x ) + vec2( 0.0001 ) ) ), steep = 1.0 - smoothstep( 0.45, 0.8, n.y );
  float b = rkN( vec2( along * 0.10, p.y * 0.45 ) ) * 0.55 + rkN( vec2( along * 0.35 + 9.0, p.y * 1.5 ) ) * 0.45; c *= mix( 1.0, 0.8 + 0.4 * rkStep( b, 3.0 ), 0.35 + 0.65 * mid );
  float run = rkN( vec2( along * 0.42, p.y * 0.035 + 3.0 ) ) * 0.6 + rkN( vec2( along * 1.3, p.y * 0.05 ) ) * 0.4; { float w = clamp( fwidth( run ), 0.002, 0.04 ); c = mix( c, c * rkDark * 1.7, smoothstep( 0.63 - w, 0.63 + w, run ) * steep * 0.41 * mid ); }
  float k = rkN( vec2( along * 0.55 + 0.8 * rkN( vec2( along, p.y * 0.4 ) ), p.y * 0.09 ) ), fk = max( fwidth( k ), 0.0008 ), line = 1.0 - smoothstep( 0.005, 0.005 + 1.4 * fk, abs( k - 0.5 ) ); c *= 1.0 - 0.42 * line * steep * fine * smoothstep( 0.35, 0.6, rkN( vec2( along * 0.2, p.y * 0.3 + 5.0 ) ) );
  // broken courses: ledges a hand high, each a tone of its own
  { float row = floor( p.y * 0.8 + 1.4 * rkN( vec2( along * 0.13, p.y * 0.1 ) ) ), cut = rkH( vec2( row, floor( along * 0.33 + rkH( vec2( row, 3.0 ) ) * 7.0 ) ) ); c *= 1.0 + ( floor( cut * 3.0 ) - 1.0 ) * 0.085 * steep * ( 1.0 - smoothstep( 30.0, 90.0, far ) ); }
  c *= 1.0 + ( rkStep( rkN( vec2( along * 3.1, p.y * 5.0 ) ), 3.0 ) - 0.5 ) * 0.16 * fine;
  c *= 1.0 + ( rkStep( rkN( vec2( along * 1.1 + 2.0, p.y * 13.0 ) ), 3.0 ) - 0.5 ) * 0.2 * ( 1.0 - smoothstep( 6.0, 26.0, far ) );
  // the snow, by the rule above
  float at = dot( p.xz, normalize( vec2( 0.8, 0.6 ) ) ), lie = p.y * 0.36 + 1.1 * rkN( vec2( at * 0.09, p.y * 0.03 ) ) + 0.1 * rkN( vec2( at * 0.9, 2.0 ) ), rowN = floor( lie ), h = lie - rowN;
  float hold = smoothstep( 0.13, 0.31, n.y ), up = n.y + ( mix( rkN( vec2( along * 0.07, p.y * 0.04 ) ), rkN( vec2( along * 0.5, p.y * 0.22 ) ), 1.0 - smoothstep( 90.0, 240.0, far ) ) - 0.5 ) * 0.42 * hold + ( rkN( p.xz * 0.9 ) - 0.5 ) * 0.12 * fine; {
    float ledge = min( ( n.y - 0.24 ) / 0.3 + ( rkN( vec2( at * 0.21 + rowN * 5.7, rowN * 2.3 ) ) - 0.5 ) * 0.7 * hold, 0.36 + 0.4 * rkN( vec2( at * 0.55 + rowN * 3.1, rowN * 1.7 ) ) ) + ( rkN( vec2( at * 1.1, rowN * 3.7 ) ) - 0.5 ) * 0.22 - h;
    float v = mix( ledge * 0.3, up - 0.33, max( smoothstep( 80.0, 125.0, length( ( p - rkTown ) * vec3( 1.3, 1.0, 1.0 ) ) ), smoothstep( 0.55, 0.62, n.y ) ) ), w = clamp( fwidth( v ), 0.003, 0.04 ); rkWhite = smoothstep( - w, w, v ); }
  // and on a steep wall only a line of it here and there, on the edge of a course
  { float lies = rkN( vec2( at * 0.33 + rowN * 7.3, rowN * 3.1 ) ) - 0.6, thick = lies * 0.42 * ( 0.45 + rkN( vec2( at * 1.7, rowN ) ) ), w = max( fwidth( lie ), 0.002 ), wall = steep * step( 0.0, lies ) * ( 1.0 - smoothstep( 45.0, 110.0, far ) );
    c *= 1.0 - 0.38 * wall * smoothstep( 1.0 - thick * 1.6 - 0.012 - w, 1.0 - thick * 1.6 - 0.012 + w, h ); rkWhite = max( rkWhite, ( 1.0 - smoothstep( thick - w * 0.5, thick + w * 0.5, h ) ) * wall * smoothstep( 0.0, 0.02, lies ) ); }
  c = mix( c, mix( rkHollow, rkSnow, rkStep( rkN( p.xz * 0.16 + 4.0 ), 2.0 ) ), rkWhite * 0.97 );
  diffuseColor.rgb = c;
}`;
export function snowRock(T, skyLit, shade, look = ROCK) {
  const S = strip(T, look.bands), col = (h) => ({ value: new T.Color(h) }), u = { rkBands: { value: S.t }, rkAt: { value: S.at }, rkSnow: col(look.snow), rkHollow: col(look.hollow), rkDark: col(look.dark), rkTown: { value: new T.Vector3(...(look.town ?? ROCK.town)) }, farMap: shade.map, farMat: shade.matrix, farTexel: shade.texel };
  const m = skyLit(new T.MeshLambertMaterial({ side: T.DoubleSide })), prev = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? ''; m.defines = { ...(m.defines ?? {}), NO_SNOW: 1 };
  m.onBeforeCompile = (s, r) => { prev?.call(m, s, r); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRk; varying vec3 vRkN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRk = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vRkN = normalize( mat3( modelMatrix ) * normal );');
    let L = T.ShaderChunk.lights_fragment_begin; const at = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), call = L.indexOf('RE_Direct( directLight', at); L = `${L.slice(0, call)}directLight.color *= farShade( vRk, normalize( vRkN ) );\n\t\t${L.slice(call)}`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${PARS}`).replace('#include <map_fragment>', PAINT).replace('#include <lights_fragment_begin>', L); };
  m.customProgramCacheKey = () => key + '-alpine-rock'; m.userData.dispose = () => S.t.dispose(); return m;
}
