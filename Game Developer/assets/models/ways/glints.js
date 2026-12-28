// The soft glow behind each thing that can be picked up, all of them in one drawing: each had a drawing of its own before, 20 to 40 of them in a view of a long level.   Virgil, AD, 2026-12-28.
//   const glints = makeGlints(THREE, { map, air });  group.add(glints.mesh);     then every frame:  glints.begin(); glints.add(x, y, z, size, [r, g, b], floor); .. glints.end();
/** map: the glow's picture; air: the game's own haze (assets/look/air.js), which its fog reads. */
export function makeGlints(T, { map, air, room = 128 }) {
  const base = new T.PlaneGeometry(1, 1), geo = new T.InstancedBufferGeometry(), at = new T.InstancedBufferAttribute(new Float32Array(room * 4), 4), col = new T.InstancedBufferAttribute(new Float32Array(room * 4), 4); // a colour, and how high the floor lies under it: the glow is gone before it meets it, or it ends there in a straight line
  geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv); geo.setAttribute('at', at); geo.setAttribute('col', col); at.setUsage(T.DynamicDrawUsage); col.setUsage(T.DynamicDrawUsage); geo.instanceCount = 0;
  const u = T.UniformsUtils.merge([T.UniformsLib.fog, {}]); Object.assign(u, { map: { value: map }, airU: { value: air } });
  const mat = new T.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute vec4 at; attribute vec4 col; varying vec2 vUv; varying vec3 vCol; varying float vUp;
    #include <common>
    #include <fog_pars_vertex>
    void main() {
      vUv = uv; vCol = col.rgb; vUp = at.y + dot( viewMatrix[ 1 ].xy, position.xy ) * at.w - col.a; vec4 mvPosition = modelViewMatrix * vec4( at.xyz, 1.0 ); mvPosition.xy += position.xy * at.w; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vCol; varying float vUp;
    #include <common>
    #include <fog_pars_fragment>
    void main() { vec4 t = texture2D( map, vUv ); gl_FragColor = vec4( t.rgb * vCol * smoothstep( 0.0, 0.3, vUp ), t.a );
      #include <fog_fragment>
    }` });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.name = 'pickups:glow'; let n = 0;
  return {
    mesh,
    begin() { n = 0; },
    add(x, y, z, size, c, floor = -1e3) { if (n >= room) return; at.setXYZW(n, x, y, z, size); col.setXYZW(n, c[0], c[1], c[2], floor); n++; },
    end() { geo.instanceCount = n; mesh.visible = n > 0; at.clearUpdateRanges(); at.addUpdateRange(0, n * 4); at.needsUpdate = true; col.clearUpdateRanges(); col.addUpdateRange(0, n * 4); col.needsUpdate = true; },
    dispose() { geo.dispose(); mat.dispose(); base.dispose(); },
  };
}
