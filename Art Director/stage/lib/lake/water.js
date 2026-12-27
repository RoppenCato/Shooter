// The lake's water: a true mirror, drawn small, broken by a few long flat ripples in firm steps; the bed shows through at the shore; a bright line where it
// meets the land; gold flakes under the sun. It draws the world once more from below (what that costs is in the notes).   Virgil, AD, 2026-12-27.
export function water(T, scene, o) {
  const size = o.size ?? [1024, 576], rt = new T.WebGLRenderTarget(size[0], size[1], { type: T.HalfFloatType, samples: 2 }), cam = new T.PerspectiveCamera(), mat = new T.Matrix4(), plane = new T.Plane(), clip = new T.Vector4(), q = new T.Vector4(), normal = new T.Vector3(0, 1, 0), P = new T.Vector3(), C = new T.Vector3(), V = new T.Vector3(), L = new T.Vector3(), R = new T.Matrix4(), N = 512, B = o.box, data = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = B[0] + ((i + 0.5) / N) * (B[2] - B[0]), z = B[1] + ((j + 0.5) / N) * (B[3] - B[1]), s = o.inland(x, z); data[(j * N + i) * 4] = Math.max(0, Math.min(255, 128 + s * 12)); data[(j * N + i) * 4 + 3] = 255; }
  const near = new T.DataTexture(data, N, N); near.magFilter = near.minFilter = T.LinearFilter; near.needsUpdate = true;
  const c = (h) => ({ value: new T.Color(h) }), u = T.UniformsUtils.merge([T.UniformsLib.fog, {}]); Object.assign(u, { mirror: { value: rt.texture }, tm: { value: mat }, near: { value: near }, box: { value: new T.Vector4(...B) }, time: { value: o.time ?? 3 }, deep: c(o.deep), shoal: c(o.shoal), foam: c(o.foam), sunC: { value: new T.Color(o.sunColor).multiplyScalar(o.glitter ?? 1) }, sunD: { value: o.sun }, calm: { value: o.calm ?? 1 }, airU: o.air });
  const m = new T.ShaderMaterial({ uniforms: u, fog: true, vertexShader: `
    uniform mat4 tm; varying vec4 vUv4; varying vec3 vW;
    #include <common>
    #include <fog_pars_vertex>
    void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vUv4 = tm * w; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `
    uniform sampler2D mirror, near; uniform vec4 box; uniform float time, calm; uniform vec3 deep, shoal, foam, sunC, sunD; varying vec4 vUv4; varying vec3 vW;
    #include <common>
    #include <fog_pars_fragment>
    float h1( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
    float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ), k = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h1( i ), h1( i + vec2( 1.0, 0.0 ) ), k.x ), mix( h1( i + vec2( 0.0, 1.0 ) ), h1( i + vec2( 1.0, 1.0 ) ), k.x ), k.y ); }
    void main() {
      vec3 e = cameraPosition - vW; float far = length( e ); vec3 d = e / far; vec2 side = normalize( vec2( - d.z, d.x ) ), way = vec2( dot( vW.xz, side ), dot( vW.xz, vec2( side.y, - side.x ) ) );
      // ripples: long across the eye, short along it, so they lie flat as strokes of a broad brush
      float s = 1.0 + far * 0.018, a = n2( vec2( way.x * 0.24 + time * 0.13, way.y * 1.15 + time * 0.5 ) / s ), b = n2( vec2( way.x * 0.75 - time * 0.2, way.y * 3.1 + time * 0.9 ) / s ), r = a * 0.62 + b * 0.38;
      float edge = ( texture2D( near, ( vW.xz - box.xy ) / ( box.zw - box.xy ) ).r - 0.502 ) * 21.25; if ( vW.x < box.x || vW.x > box.z || vW.z < box.y || vW.z > box.w ) edge = -9.0;
      float band = smoothstep( 0.56, 0.6, r ) - smoothstep( 0.4, 0.36, r );
      vec2 uv = vUv4.xy / vUv4.w; uv.y += band * 0.011 * calm * ( 0.4 + 1.6 / ( 1.0 + far * 0.03 ) ); uv.x += ( b - 0.5 ) * 0.006 * calm;
      vec3 sky = texture2D( mirror, clamp( uv, 0.002, 0.998 ) ).rgb;
      float look = 1.0 - max( d.y, 0.0 ), fres = mix( 0.2, 0.93, pow( look, 3.2 ) );
      vec3 body = mix( deep, shoal, smoothstep( - 4.2, - 0.3, edge ) * ( 0.75 + 0.25 * step( 0.5, a ) ) );
      vec3 col = mix( body, sky, fres * ( band < - 0.5 ? 0.84 : 1.0 ) );
      // the sun's road: flakes of light, more and wider towards it
      vec3 h = normalize( d + sunD ); float road = pow( max( h.y, 0.0 ), 90.0 ), flake = smoothstep( 0.62 - 0.3 * road, 0.66 - 0.3 * road, n2( vec2( way.x * 0.9, way.y * 4.4 + time ) / s ) * 0.6 + b * 0.4 ); col += sunC * road * flake;
      // where it meets the land: a firm pale line that wanders, and a second, thinner, further out
      float lap = edge + 0.35 * sin( time * 0.8 + n2( vW.xz * 0.4 ) * 6.0 ) + ( n2( vW.xz * 1.3 ) - 0.5 ) * 0.7; float line = smoothstep( - 0.62, - 0.5, lap ) + 0.45 * smoothstep( - 1.65, - 1.55, lap ) * ( 1.0 - smoothstep( - 1.4, - 1.3, lap ) ); col = mix( col, foam, clamp( line, 0.0, 1.0 ) * 0.6 * ( 1.0 - smoothstep( 60.0, 200.0, far ) ) );
      gl_FragColor = vec4( col, 1.0 );
      #include <fog_fragment>
    }` });
  const g = new T.PlaneGeometry(5200, 5200, 40, 40); g.rotateX(-Math.PI / 2); const mesh = new T.Mesh(g, m); mesh.name = 'lake:water'; mesh.frustumCulled = false; let busy = false; mesh.userData.spent = 0;
  mesh.onBeforeRender = (renderer, sc, camera) => {
    if (busy || camera.isOrthographicCamera || camera.position.y < 0) return; busy = true; C.setFromMatrixPosition(camera.matrixWorld); R.extractRotation(camera.matrixWorld); V.set(P.x - C.x, -C.y, P.z - C.z).reflect(normal).negate(); V.set(C.x, -C.y, C.z); L.set(0, 0, -1).applyMatrix4(R).add(C); const tgt = new T.Vector3(L.x, -L.y, L.z);
    cam.position.copy(V); cam.up.set(0, 1, 0).applyMatrix4(R).reflect(normal); cam.lookAt(tgt); cam.near = camera.near; cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
    mat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); mat.multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(normal, new T.Vector3(0, -0.02, 0)); plane.applyMatrix4(cam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const p = cam.projectionMatrix; q.x = (Math.sign(clip.x) + p.elements[8]) / p.elements[0]; q.y = (Math.sign(clip.y) + p.elements[9]) / p.elements[5]; q.z = -1; q.w = (1 + p.elements[10]) / p.elements[14]; clip.multiplyScalar(2 / clip.dot(q)); p.elements[2] = clip.x; p.elements[6] = clip.y; p.elements[10] = clip.z + 1; p.elements[14] = clip.w;
    const was = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, tone = renderer.toneMapping, before = renderer.info.render.triangles; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = T.NoToneMapping; mesh.visible = false; const hid = []; for (const h of o.hide?.() ?? []) if (h.visible) { h.visible = false; hid.push(h); }
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); mesh.visible = true; for (const h of hid) h.visible = true; mesh.userData.spent = renderer.info.render.triangles - before; renderer.shadowMap.autoUpdate = auto; renderer.toneMapping = tone; renderer.setRenderTarget(was); busy = false;
  };
  return mesh;
}
