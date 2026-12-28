// The camp's fires: painted flames in three flat colours that lick, split and die. Virgil, AD, 2026-12-26.
//   const fires = makeFires(); scene.add(fires.mesh);  fires.set([{ x, y, z }, ..])  y: the ground under it;  fires.update(t)
// makeFires(63, { oil: true }): burning oil, a deeper orange, as the rag of the bottle it came from (ragfire.js; 2026-12-28).
// One draw for all of them: a card for each that turns to the eye and stands upright.
import { DoubleSide, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial } from 'three';
const VERT = `varying vec2 vUv; varying float vP; uniform vec2 uSize;
void main() { vUv = uv; vec3 at = instanceMatrix[ 3 ].xyz; vP = at.x * 3.7 + at.z * 1.9; vec3 r = normalize( vec3( viewMatrix[ 0 ][ 0 ], 0.0, viewMatrix[ 2 ][ 0 ] ) ); vec3 to = cameraPosition - at; to.y = 0.0; at += normalize( to ) * 0.12 + r * position.x * uSize.x + vec3( 0.0, uv.y * uSize.y, 0.0 ); gl_Position = projectionMatrix * viewMatrix * vec4( at, 1.0 ); }`;
const FRAG = `precision highp float; varying vec2 vUv; varying float vP; uniform float uTime;
float h( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ), u = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1.0, 0.0 ) ), u.x ), mix( h( i + vec2( 0.0, 1.0 ) ), h( i + vec2( 1.0, 1.0 ) ), u.x ), u.y ); }
float firm( float e, float x ) { float w = fwidth( x ) * 0.8 + 0.004; return smoothstep( e - w, e + w, x ); }
void main() {
  float t = uTime + vP; vec2 p = vec2( vUv.x * 2.0 - 1.0, vUv.y );
  float big = n( vec2( p.x * 1.7 + vP, p.y * 1.9 - t * 2.1 ) ), small = n( vec2( p.x * 4.2, p.y * 4.0 - t * 3.9 ) );
  p.x += ( big - 0.5 ) * 0.75 * p.y + sin( t * 2.3 + p.y * 3.0 ) * 0.09 * p.y; // the whole of it sways and is pulled about, more the higher
  float tongues = 0.5 + 0.5 * cos( p.x * 9.5 + sin( t * 1.7 ) * 1.2 ), tall = 0.62 + 0.38 * n( vec2( t * 1.9, vP ) );
  float f = 0.86 - abs( p.x ) * 1.35 - p.y / tall * ( 0.72 + 0.42 * ( 1.0 - tongues ) ) + ( small - 0.5 ) * 0.62 * smoothstep( 0.05, 0.5, p.y ) + ( big - 0.5 ) * 0.3;
  f = min( f, ( p.y + 0.02 ) * 9.0 ); float a = firm( 0.0, f ); if ( a < 0.01 ) discard;
  #ifdef OIL
  vec3 c = mix( vec3( 0.92, 0.13, 0.004 ), vec3( 1.35, 0.46, 0.02 ), firm( 0.2, f ) ); c = mix( c, vec3( 2.1, 1.4, 0.38 ), firm( 0.46, f ) );
  #else
  vec3 c = mix( vec3( 1.7, 0.34, 0.03 ), vec3( 2.5, 1.0, 0.10 ), firm( 0.2, f ) ); c = mix( c, vec3( 3.1, 2.3, 0.85 ), firm( 0.46, f ) );
  #endif
  gl_FragColor = vec4( c, a );
}`;
export function makeFires(max = 12, { oil = false } = {}) {
  const u = { uTime: { value: 0 }, uSize: { value: [1.25, 1.35] } }, mesh = new InstancedMesh(new PlaneGeometry(1, 1), new ShaderMaterial({ uniforms: u, defines: oil ? { OIL: '' } : {}, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide, fog: false }), max), M = new Matrix4();
  mesh.name = 'fires'; mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 5;
  return { mesh, set(list) { mesh.count = Math.min(max, list.length); list.slice(0, max).forEach((f, i) => mesh.setMatrixAt(i, M.makeTranslation(f.x, f.y, f.z))); mesh.instanceMatrix.needsUpdate = true; mesh.visible = mesh.count > 0; }, update(t) { u.uTime.value = t % 1000; } };
}
