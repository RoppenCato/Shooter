// The paint of the rock: bands by height from the look's own colours, a broad brush along them, dark varnish running down from the ledges, cracks;
// sand on what lies flat, snow high up. And one great shadow map for the far land, drawn once: the sun does not move.   Virgil, AD, 2026-12-27.
export function strata(T, list, seed = 5) {
  const N = 1024, SPAN = 420, from = -80, d = new Uint8Array(N * 4), c = new T.Color(); let i = 0, q = seed; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; let last = -1;
  while (i < N) { let p = Math.floor(r() * list.length); if (p === last) p = (p + 1) % list.length; last = p; const [h, t] = list[p], n = Math.max(1, Math.round(((t * (0.6 + 0.8 * r())) / SPAN) * N)); c.set(h); for (let j = 0; j < n && i < N; j++, i++) { d[i * 4] = Math.round(c.r ** (1 / 2.2) * 255); d[i * 4 + 1] = Math.round(c.g ** (1 / 2.2) * 255); d[i * 4 + 2] = Math.round(c.b ** (1 / 2.2) * 255); d[i * 4 + 3] = 255; } }
  const t = new T.DataTexture(d, 1, N, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearFilter; t.needsUpdate = true; return { t, span: SPAN, from };
}
/** Draws the land once from the sun and keeps how far it saw: { map, matrix }. */
export function farShade(T, renderer, objects, sun, o = {}) {
  const R = o.reach ?? 520, S = o.size ?? 4096, cam = new T.OrthographicCamera(-R, R, R * 0.62, -R * 0.62, 1, 2400), mid = new T.Vector3(...(o.mid ?? [0, 0, -60])); cam.position.copy(sun).multiplyScalar(1200).add(mid); cam.lookAt(mid); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const rt = new T.WebGLRenderTarget(S, S, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, type: T.FloatType, format: T.RedFormat }), mat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float d; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); d = gl_Position.z * 0.5 + 0.5; }', fragmentShader: 'varying float d; void main(){ gl_FragColor = vec4( d, 0.0, 0.0, 1.0 ); }' }), sc = new T.Scene(); sc.background = null;
  for (const ob of objects) { ob.updateMatrixWorld(true); ob.traverse((q) => { if (!q.isMesh || q.isInstancedMesh) return; const m = new T.Mesh(q.geometry, mat); m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.matrixWorld.copy(q.matrixWorld); m.frustumCulled = false; sc.add(m); }); }
  const old = renderer.getRenderTarget(), cc = new T.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha(), tone = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(rt); renderer.clear(); const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.render(sc, cam); renderer.shadowMap.autoUpdate = auto; renderer.setRenderTarget(old); renderer.setClearColor(cc, ca); renderer.toneMapping = tone;
  return { map: { value: rt.texture }, matrix: { value: new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse) }, texel: { value: 1 / S } };
}
const PARS = `
uniform sampler2D rkBands; uniform vec4 rkAt; uniform vec3 rkSand; uniform vec3 rkDark; uniform vec4 rkSnow; uniform sampler2D farMap; uniform mat4 farMat; uniform float farTexel; uniform float farOn; uniform float rkCross;
varying vec3 vRk; varying vec3 vRkN;
float rkH( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float rkN( vec2 p ) { vec2 i = floor( p ), f = fract( p ), u = f * f * ( 3.0 - 2.0 * f ); return mix( mix( rkH( i ), rkH( i + vec2( 1.0, 0.0 ) ), u.x ), mix( rkH( i + vec2( 0.0, 1.0 ) ), rkH( i + vec2( 1.0, 1.0 ) ), u.x ), u.y ); }
float rkStep( float v, float n ) { float s = v * n, f = fract( s ), w = clamp( fwidth( s ), 0.05, 0.5 ); return ( floor( s ) + smoothstep( 0.5 - w, 0.5 + w, f ) ) / n; }
float farShade( vec3 p, vec3 n ) {
  if ( farOn < 0.5 ) return 1.0; vec4 q = farMat * vec4( p + n * 1.1, 1.0 ); vec3 s = q.xyz * 0.5 + 0.5; if ( s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0 ) return 1.0; float v = 0.0;
  for ( int i = 0; i < 9; i ++ ) { vec2 o = vec2( float( i % 3 ) - 1.0, float( i / 3 ) - 1.0 ) * farTexel * 1.2; v += step( s.z - 0.0009, texture2D( farMap, s.xy + o ).r ); } return smoothstep( 0.25, 0.75, v / 9.0 );
}`;
const PAINT = `
{
  vec3 p = vRk, n = normalize( vRkN ); float far = length( p - cameraPosition ), fine = 1.0 - smoothstep( 40.0, 260.0, far ), mid = 1.0 - smoothstep( 260.0, 900.0, far );
  float bed = p.y + rkCross * ( 9.0 * sin( p.x * 0.031 + 1.0 ) + 7.0 * sin( p.z * 0.027 ) + 0.16 * p.x ) + 2.6 * sin( p.x * 0.019 + p.z * 0.013 ) + 1.2 * sin( p.z * 0.041 - p.x * 0.017 ) + ( rkN( p.xz * 0.12 ) - 0.5 ) * 1.2;
  vec3 c = pow( texture2D( rkBands, vec2( 0.5, ( bed - rkAt.x ) / rkAt.y ) ).rgb, vec3( 2.2 ) );
  float along = dot( p.xz, normalize( vec2( - n.z, n.x ) + vec2( 0.0001 ) ) ), steep = 1.0 - smoothstep( 0.45, 0.8, n.y );
  // a broad brush drawn along the beds, in three tones
  float b = rkN( vec2( along * 0.10, p.y * 0.45 ) ) * 0.55 + rkN( vec2( along * 0.35 + 9.0, p.y * 1.5 ) ) * 0.45; c *= mix( 1.0, 0.8 + 0.4 * rkStep( b, 3.0 ), 0.35 + 0.65 * mid );
  // the desert's dark varnish: tongues running down from the ledges
  float run = rkN( vec2( along * 0.42, p.y * 0.035 + 3.0 ) ) * 0.6 + rkN( vec2( along * 1.3, p.y * 0.05 ) ) * 0.4; c = mix( c, c * rkDark * 1.7, smoothstep( 0.6, 0.66, run ) * steep * ( 0.6 - 0.38 * rkCross ) * mid );
  // cracks, close by
  float k = rkN( vec2( along * 0.55 + 0.8 * rkN( vec2( along, p.y * 0.4 ) ), p.y * 0.09 ) ), line = 1.0 - smoothstep( 0.0, 0.016 + 0.6 * fwidth( k ), abs( k - 0.5 ) ); c *= 1.0 - 0.5 * line * steep * fine;
  float grain = rkN( vec2( along * 3.1, p.y * 5.0 ) ); c *= 1.0 + ( rkStep( grain, 3.0 ) - 0.5 ) * 0.16 * fine;
  // what lies flat has sand on it, and up high snow
  float flatK = smoothstep( 0.5, 0.72, n.y + ( rkN( p.xz * 0.21 ) - 0.5 ) * 0.3 ); c = mix( c, rkSand * ( 0.86 + 0.28 * rkStep( rkN( p.xz * 0.16 + 4.0 ), 3.0 ) ), flatK * 0.85 );
  float s = smoothstep( - 0.06, 0.06, ( p.y - rkSnow.w ) / 160.0 + ( n.y - 0.62 ) * 1.1 + ( rkN( p.xz * 0.03 ) - 0.5 ) * 0.5 ) * step( 1.0, rkSnow.w ) * step( rkSnow.w * 0.55, p.y ); c = mix( c, rkSnow.rgb, s );
  diffuseColor.rgb = c;
}`;
/** dress: the game's own fill light (skyLit): it wants skyVis at every corner. */
export function rockMaterial(T, dress, L, shade) {
  const S = strata(T, L.strata), col = (h) => new T.Color(h), snow = col('#e9eef2'), u = { rkBands: { value: S.t }, rkAt: { value: new T.Vector4(S.from, S.span, 0, 0) }, rkSand: { value: col(L.sand) }, rkDark: { value: col(L.dark) }, rkSnow: { value: new T.Vector4(snow.r, snow.g, snow.b, L.snow ?? 0) }, farMap: shade.map, farMat: shade.matrix, farTexel: shade.texel, farOn: { value: 1 }, rkCross: { value: L.cross ?? 0 } };
  const m = dress(new T.MeshLambertMaterial({ side: T.DoubleSide })), prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { prev?.call(m, s, r); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRk; varying vec3 vRkN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRk = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vRkN = normalize( mat3( modelMatrix ) * normal );');
    let L0 = T.ShaderChunk.lights_fragment_begin; const at = L0.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), call = L0.indexOf('RE_Direct( directLight', at); L0 = `${L0.slice(0, call)}directLight.color *= farShade( vRk, normalize( vRkN ) );\n\t\t${L0.slice(call)}`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${PARS}`).replace('#include <map_fragment>', PAINT).replace('#include <lights_fragment_begin>', L0); };
  const key = m.customProgramCacheKey?.() ?? ''; m.customProgramCacheKey = () => key + '-queen-rock'; m.userData.u = u; return m;
}
