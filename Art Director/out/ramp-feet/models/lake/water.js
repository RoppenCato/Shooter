// The lake: a true mirror, drawn small and only of what is worth seeing in it (the sky, the mountains, the houses, the lamps), broken by a few long flat
// ripples in firm steps; the bed shows through at the shore; a bright line where it meets the land.                    Virgil, AD, 2026-12-27.
//   const lake = water(T, { y, ground, box, deep, shoal, foam, calm, air, size }); the things it shows are those with layer MIRROR on.
export const MIRROR = 3;
/** How far each place of a square net lies from the water's edge, in metres: above 0 on land, below 0 out in the lake. */
function edgeMap(ground, y, B, N) {
  const wet = new Uint8Array(N * N), INF = 1e9, cx = (B[2] - B[0]) / N, cz = (B[3] - B[1]) / N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) wet[j * N + i] = ground(B[0] + (i + 0.5) * cx, B[1] + (j + 0.5) * cz) < y ? 1 : 0;
  // the exact distance to the nearest place of the other kind, first along the columns and then along the rows
  const line = (f, n, h) => { const v = new Int32Array(n), z = new Float64Array(n + 1), d = new Float64Array(n), g = (q) => f[q] / (h * h); let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (g(q) + q * q - (g(r) + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k += 1; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k += 1; const r = v[k]; d[q] = (q - r) * (q - r) * h * h + f[r]; } return d; };
  const far = (of) => { const D = new Float64Array(N * N); for (let i = 0; i < N; i++) { const f = new Float64Array(N); for (let j = 0; j < N; j++) f[j] = wet[j * N + i] === of ? 0 : 1e6; const d = line(f, N, cz); for (let j = 0; j < N; j++) D[j * N + i] = d[j]; } for (let j = 0; j < N; j++) { const d = line(D.slice(j * N, j * N + N), N, cx); D.set(d, j * N); } return D; };
  const toWet = far(1), toLand = far(0); return (i, j) => (wet[j * N + i] ? -Math.sqrt(toLand[j * N + i]) + cx / 2 : Math.sqrt(toWet[j * N + i]) - cx / 2);
}
export function water(T, o) {
  const Y = o.y, size = o.size ?? [768, 432], rt = new T.WebGLRenderTarget(size[0], size[1], { type: T.HalfFloatType, samples: 2 }), cam = new T.PerspectiveCamera(), mat = new T.Matrix4(), plane = new T.Plane(), clip = new T.Vector4(), q = new T.Vector4(), normal = new T.Vector3(0, 1, 0), C = new T.Vector3(), L = new T.Vector3(), R = new T.Matrix4(), N = 512, B = o.box, data = new Uint8Array(N * N * 4), at = edgeMap(o.ground, Y, B, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { data[(j * N + i) * 4] = Math.max(0, Math.min(255, 128 + at(i, j) * 12)); data[(j * N + i) * 4 + 3] = 255; }
  const near = new T.DataTexture(data, N, N); near.magFilter = near.minFilter = T.LinearFilter; near.needsUpdate = true; cam.layers.set(MIRROR);
  const c = (h) => ({ value: new T.Color(h) }), u = T.UniformsUtils.merge([T.UniformsLib.fog, {}]); Object.assign(u, { mirror: { value: rt.texture }, tm: { value: mat }, near: { value: near }, box: { value: new T.Vector4(...B) }, time: { value: 0 }, deep: c(o.deep), shoal: c(o.shoal), foam: c(o.foam), under: c(o.under ?? '#2b5a68'), calm: { value: o.calm ?? 1 }, airU: o.air });
  const m = new T.ShaderMaterial({ uniforms: u, fog: true, side: T.DoubleSide, vertexShader: `
    uniform mat4 tm; varying vec4 vUv4; varying vec3 vW;
    #include <common>
    #include <fog_pars_vertex>
    void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vUv4 = tm * w; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `
    uniform sampler2D mirror, near; uniform vec4 box; uniform float time, calm; uniform vec3 deep, shoal, foam, under; varying vec4 vUv4; varying vec3 vW;
    #include <common>
    #include <fog_pars_fragment>
    float h1( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
    float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ), k = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h1( i ), h1( i + vec2( 1.0, 0.0 ) ), k.x ), mix( h1( i + vec2( 0.0, 1.0 ) ), h1( i + vec2( 1.0, 1.0 ) ), k.x ), k.y ); }
    void main() {
      vec3 e = cameraPosition - vW; float far = length( e ); vec3 d = e / far;
      if ( e.y < 0.0 ) { gl_FragColor = vec4( mix( under * ( 1.2 + 0.5 * step( 0.55, n2( vW.xz * 1.3 + time * 0.3 ) ) ), under * 0.5, smoothstep( 2.0, 14.0, far ) ), 1.0 ); return; } // from below: a pale sheet that moves
      // ripples: long to the east and west, short to north and south, wider far off, so they lie flat as strokes of a broad brush
      vec2 side = normalize( vec2( - d.z, d.x ) + 1e-5 ), way = vec2( dot( vW.xz, side ), dot( vW.xz, vec2( side.y, - side.x ) ) );
      float s = 1.0 + far * 0.02, a = n2( vec2( way.x * 0.24 + time * 0.11, way.y * 1.15 + time * 0.34 ) / s ), b = n2( vec2( way.x * 0.75 - time * 0.16, way.y * 3.1 + time * 0.62 ) / s ), r = a * 0.62 + b * 0.38;
      float edge = ( texture2D( near, ( vW.xz - box.xy ) / ( box.zw - box.xy ) ).r - 0.502 ) * 21.25; if ( vW.x < box.x || vW.x > box.z || vW.z < box.y || vW.z > box.w ) edge = -9.0;
      float band = smoothstep( 0.56, 0.6, r ) - smoothstep( 0.4, 0.36, r );
      vec2 uv = vUv4.xy / vUv4.w; uv.y += band * 0.011 * calm * ( 0.4 + 1.6 / ( 1.0 + far * 0.03 ) ); uv.x += ( b - 0.5 ) * 0.006 * calm;
      vec3 sky = texture2D( mirror, clamp( uv, 0.002, 0.998 ) ).rgb;
      float look = 1.0 - max( d.y, 0.0 ), fres = mix( 0.2, 0.93, pow( look, 3.2 ) );
      vec3 body = mix( deep, shoal, smoothstep( - 4.2, - 0.3, edge ) * ( 0.75 + 0.25 * step( 0.5, a ) ) );
      vec3 col = mix( body, sky, fres * ( band < - 0.5 ? 0.84 : 1.0 ) );
      // where it meets the land: shallows one sees into, then thin lines of light that wander along the shore, swell and break off (a solid pale band looked like ice)
      float open = 1.0 - smoothstep( 60.0, 200.0, far ), wob = 0.14 * sin( time * 0.7 + n2( vW.xz * 0.25 ) * 6.0 ) + ( n2( vW.xz * 0.5 ) - 0.5 ) * 0.42, soft = 0.03 + far * 0.004;
      col = mix( col, mix( under, vec3( 0.23, 0.20, 0.15 ), smoothstep( - 0.9, 0.1, edge ) ) * ( 0.62 + 0.10 * step( 0.55, n2( vW.xz * 2.3 ) ) ), smoothstep( - 1.7, 0.1, edge + 0.4 * ( a - 0.5 ) ) * 0.62 * ( 1.0 - 0.55 * fres ) * open );
      vec2 px = vec2( 0.45 ) / ( box.zw - box.xy ), at = ( vW.xz - box.xy ) / ( box.zw - box.xy ); float even = edge > - 8.0 ? ( 0.25 * ( texture2D( near, at + px ).r + texture2D( near, at - px ).r + texture2D( near, at + vec2( px.x, - px.y ) ).r + texture2D( near, at + vec2( - px.x, px.y ) ).r ) - 0.502 ) * 21.25 : edge; // the net's steps smoothed, or a line swells where they lie
      float lap = even + wob, thick = ( 0.03 + 0.07 * n2( vW.xz * 0.55 + 7.0 + time * 0.05 ) ) * mix( 0.32, 1.0, smoothstep( 3.0, 22.0, far ) ); // near him it is a thread, not a painted band
      // strokes, each a step or two long, thick in the middle and gone at its ends: along a straight quay whole lines were two scratches drawn with a ruler
      float bend = ( n2( vW.xz * 1.3 + 5.0 ) - 0.5 ) * 0.34, s1 = smoothstep( 0.2, 0.55, n2( vW.xz * 0.7 + 11.0 + time * 0.03 ) ), s2 = smoothstep( 0.52, 0.78, n2( vW.xz * 0.85 + time * 0.04 ) ), s3 = smoothstep( 0.6, 0.84, n2( vW.xz * 0.75 + 3.0 - time * 0.04 ) );
      float line = 1.0 - smoothstep( 0.0, soft, abs( lap + 0.24 ) - mix( - soft, thick, s1 ) );
      line += 0.75 * ( 1.0 - smoothstep( 0.0, soft, abs( lap + bend + 0.80 ) - mix( - soft, thick * 0.8, s2 ) ) );
      line += 0.5 * ( 1.0 - smoothstep( 0.0, soft, abs( lap - bend + 1.55 ) - mix( - soft, thick * 0.6, s3 ) ) );
      col = mix( col, foam, clamp( line, 0.0, 1.0 ) * mix( 0.22, 0.5, smoothstep( 3.0, 22.0, far ) ) * open );
      gl_FragColor = vec4( col, 1.0 );
      #include <fog_fragment>
    }` });
  const g = new T.PlaneGeometry(4600, 4600, 40, 40); g.rotateX(-Math.PI / 2); const mesh = new T.Mesh(g, m); mesh.position.set((B[0] + B[2]) / 2, Y, (B[1] + B[3]) / 2); mesh.name = 'lake:water'; mesh.frustumCulled = false; let busy = false, n = 0; mesh.userData.spent = 0; mesh.userData.every = 1;
  mesh.onBeforeRender = (renderer, sc, camera) => {
    if (busy || !camera.isPerspectiveCamera || camera.matrixWorld.elements[13] < Y + 0.02) return; if (n++ % mesh.userData.every) return; busy = true; C.setFromMatrixPosition(camera.matrixWorld); R.extractRotation(camera.matrixWorld); L.set(0, 0, -1).applyMatrix4(R).add(C); const under = (v) => new T.Vector3(v.x, 2 * Y - v.y, v.z);
    cam.position.copy(under(C)); cam.up.set(0, 1, 0).applyMatrix4(R).reflect(normal); cam.lookAt(under(L)); cam.near = camera.near; cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
    mat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); mat.multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(normal, new T.Vector3(0, Y - 0.02, 0)); plane.applyMatrix4(cam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const p = cam.projectionMatrix; q.x = (Math.sign(clip.x) + p.elements[8]) / p.elements[0]; q.y = (Math.sign(clip.y) + p.elements[9]) / p.elements[5]; q.z = -1; q.w = (1 + p.elements[10]) / p.elements[14]; clip.multiplyScalar(2 / clip.dot(q)); p.elements[2] = clip.x; p.elements[6] = clip.y; p.elements[10] = clip.z + 1; p.elements[14] = clip.w;
    const was = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, tone = renderer.toneMapping, before = renderer.info.render.triangles; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = T.NoToneMapping;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); mesh.userData.spent = renderer.info.render.triangles - before; renderer.shadowMap.autoUpdate = auto; renderer.toneMapping = tone; renderer.setRenderTarget(was); busy = false;
  };
  mesh.userData.free = () => { rt.dispose(); near.dispose(); g.dispose(); m.dispose(); };
  return mesh;
}
