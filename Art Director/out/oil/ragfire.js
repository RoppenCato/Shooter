// The fire on a burning rag: one painted flame in three flat colours, as the camp's fires (fire.js), but it hangs on a
// point, stands up in the world however the thing is turned, and streams out behind when it is moved. Drops of it fall.
//   const fire = makeRagFire(4);  scene.add(fire.mesh);
//   fire.set([{ at, up, tall, wide, bend, k, seed }]);  fire.update(t);
// at: where it burns; up: which way is up there; tall, wide: metres; bend: metres its tip is dragged; k: 0 out .. 1 full.
// One draw for all of them, two triangles each.   Virgil, AD, 2026-12-28.
import { DoubleSide, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
const VERT = `varying vec2 vUv; varying float vP; varying float vK;
void main() { vUv = uv; vec3 at = instanceMatrix[ 3 ].xyz, up = instanceMatrix[ 1 ].xyz, bend = instanceMatrix[ 2 ].xyz; float wide = instanceMatrix[ 0 ].x; vP = instanceMatrix[ 0 ].y; vK = instanceMatrix[ 0 ].z;
  vec4 a = modelMatrix * vec4( at, 1.0 ); vec3 U = mat3( modelMatrix ) * up, B = mat3( modelMatrix ) * bend; float y = uv.y - 0.12; vec3 p = a.xyz + U * y + B * y * y, way = normalize( U + 2.0 * max( y, 0.0 ) * B + vec3( 1e-5 ) );
  vec3 to = isOrthographic ? vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] ) : normalize( cameraPosition - p ), side = cross( way, to ); side /= max( 1e-4, length( side ) );
  p += side * position.x * wide * length( modelMatrix[ 0 ].xyz ) + to * uFront; gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`;
const FRAG = `precision highp float; varying vec2 vUv; varying float vP; varying float vK; uniform float uTime;
float h( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ), u = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1.0, 0.0 ) ), u.x ), mix( h( i + vec2( 0.0, 1.0 ) ), h( i + vec2( 1.0, 1.0 ) ), u.x ), u.y ); }
float firm( float e, float x ) { float w = fwidth( x ) * 0.8 + 0.004; return smoothstep( e - w, e + w, x ); }
void main() {
  float t = uTime + vP * 7.0; vec2 p = vec2( vUv.x * 2.0 - 1.0, vUv.y );
  float big = n( vec2( p.x * 1.5 + vP, p.y * 2.1 - t * 2.9 ) ), small = n( vec2( p.x * 4.0 + vP, p.y * 4.4 - t * 5.2 ) );
  p.x += ( ( big - 0.5 ) * 0.85 + sin( t * 3.1 + p.y * 4.0 ) * 0.13 ) * p.y * p.y; // it is pulled about, more the higher
  float tall = ( 0.66 + 0.30 * n( vec2( t * 2.3, vP ) ) ) * ( 0.25 + 0.75 * vK ), y = p.y / tall;
  float body = 0.98 * sqrt( clamp( y * 2.4, 0.0, 1.0 ) ) * pow( max( 0.0, 1.0 - y ), 0.85 ) * ( 0.4 + 0.6 * vK ); // a drop, round below, drawn out above
  float f = body - abs( p.x ) + ( small - 0.5 ) * 0.62 * smoothstep( 0.18, 0.7, y ) * step( y, 1.0 ) + ( big - 0.5 ) * 0.16 * smoothstep( 0.0, 0.3, y );
  // a tongue comes loose and goes up by itself
  float go = fract( t * 1.35 ), yy = 0.58 * tall + go * ( 0.94 - 0.58 * tall ); f = max( f, ( 0.085 * ( 1.0 - go ) - length( ( p - vec2( ( n( vec2( floor( t * 1.35 ), vP ) ) - 0.5 ) * 0.5, yy ) ) * vec2( 1.0, 0.55 ) ) ) * vK );
  float a = firm( 0.0, f ); if ( a < 0.01 ) discard;
  vec3 c = mix( vec3( 0.92, 0.13, 0.004 ), vec3( 1.35, 0.46, 0.02 ), firm( 0.17, f ) ); c = mix( c, vec3( 2.1, 1.4, 0.38 ), firm( 0.42 - 0.12 * y, f ) );
  gl_FragColor = vec4( c * uBright, a );
  #ifdef FINISH
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #endif
}`;
/** finish: the scene is drawn straight to the screen, so the flame does the tone and the colours itself. front: metres it is held out before what burns. */
export function makeRagFire(max = 4, { finish = false, front = 0.012, bright = 1 } = {}) {
  const u = { uTime: { value: 0 }, uFront: { value: front }, uBright: { value: bright } }, M = new Matrix4(), X = new Vector3(), Z = new Vector3();
  const mesh = new InstancedMesh(new PlaneGeometry(1, 1), new ShaderMaterial({ uniforms: u, defines: finish ? { FINISH: '' } : {}, vertexShader: `uniform float uFront;\n${VERT}`, fragmentShader: `uniform float uBright;\n${FRAG}`, transparent: true, depthWrite: false, side: DoubleSide, fog: false }), max);
  mesh.name = 'rag fire'; mesh.count = 0; mesh.visible = false; mesh.frustumCulled = false; mesh.renderOrder = 6;
  return { mesh, set(list) { const n = Math.min(max, list.length); mesh.count = n; mesh.visible = n > 0; for (let i = 0; i < n; i++) { const f = list[i]; X.set(f.wide, f.seed ?? i * 0.37, f.k ?? 1); Z.copy(f.up).setLength(f.tall); M.makeBasis(X, Z, f.bend ?? ZERO).setPosition(f.at); mesh.setMatrixAt(i, M); } if (n) mesh.instanceMatrix.needsUpdate = true; }, update(t) { u.uTime.value = t % 1000; }, dispose() { mesh.geometry.dispose(); mesh.material.dispose(); } };
}
const ZERO = new Vector3();
