// Steam where an engine lets it go: flat puffs in three clean steps that rise and thin out, all of it one drawing (the lake's own smoke, made to come and go).   Virgil, AD, 2026-12-28.
import { TAU, sin, cos, some } from '../ranch/bits.js';
/** from: [[x, y, z, size, how fast it blows, [which way]]]. Gives { mesh, update(t, on), own }; on 0: none, 1: all of it. */
export function steam(T, from, { air, white = '#fbe6d6', shade = '#c3b2c2' } = {}) {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), blobs = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, r = S * 0.17; return [S / 2 + cos(a) * r * (0.8 + 0.4 * some(i, 1)), S / 2 + sin(a) * r * (0.8 + 0.4 * some(i, 2)), S * (0.13 + 0.08 * some(i, 3))]; });
  const draw = (dx, dy, k, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + dx + r * k, y + dy); g.arc(x + dx, y + dy, r * k, 0, 7); } g.rect(S * 0.36, S * 0.36, S * 0.28, S * 0.28); g.fill(); }; draw(0, 0, 1, 'rgb(70,0,0)'); g.globalCompositeOperation = 'source-atop'; draw(-S * 0.035, -S * 0.05, 0.94, 'rgb(150,0,0)'); draw(-S * 0.075, -S * 0.1, 0.8, 'rgb(255,0,0)');
  const tex = new T.CanvasTexture(c), at = [], how = [], rnd = [], way = []; from.forEach(([x, y, z, k = 1, life = 4, dir = [0, 1, 0]], n) => { for (let i = 0; i < 7; i++) { at.push(x, y, z); how.push(k, i / 7 + some(n, 9), life); way.push(...dir); rnd.push(some(n, i), some(i, n + 3), some(i, n)); } });
  const base = new T.PlaneGeometry(1, 1), geo = new T.InstancedBufferGeometry(); geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv); for (const [k, a] of [['at', at], ['how', how], ['rnd', rnd], ['way', way]]) geo.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(a), 3)); geo.instanceCount = at.length / 3;
  const u = T.UniformsUtils.merge([T.UniformsLib.fog, {}]); Object.assign(u, { map: { value: tex }, white: { value: new T.Color(white) }, shade: { value: new T.Color(shade) }, time: { value: 0 }, on: { value: 0 }, airU: { value: air } }); // air: the game's own haze (assets/look/air.js); its fog reads it
  const mat = new T.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, vertexShader: `attribute vec3 at, rnd, how, way; uniform float time, on; varying vec2 vUv; varying float vA;
    #include <common>
    #include <fog_pars_vertex>
    void main() {
      float k = how.x, t = fract( time / how.z + how.y ), a = rnd.y * 6.2832, size = ( 0.3 + 1.6 * pow( t, 0.8 ) ) * k * ( 0.5 + 0.5 * on );
      vec3 p = at + way * k * 3.0 * ( 1.0 - pow( 1.0 - t, 1.6 ) ) + vec3( ( rnd.x - 0.5 ) * 0.7 * t * k, 0.9 * t * t * k, ( rnd.z - 0.5 ) * 0.7 * t * k );
      vUv = uv; vA = pow( 1.0 - t, 0.8 ) * 0.62 * smoothstep( 0.0, 0.08, t ) * on; vec2 q = position.xy * size * 2.0;
      vec4 mvPosition = modelViewMatrix * vec4( p, 1.0 ); mvPosition.xy += mix( q, vec2( q.x * abs( cos( a ) ) - q.y * sin( a ) * 0.4, q.y ), 0.6 ); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `uniform sampler2D map; uniform vec3 white, shade; varying vec2 vUv; varying float vA;
    #include <common>
    #include <fog_pars_fragment>
    void main() { vec4 t = texture2D( map, vUv ); float k = t.r / max( t.a, 0.01 ); gl_FragColor = vec4( mix( shade, white, smoothstep( 0.2, 0.95, k ) ), smoothstep( 0.35, 0.65, t.a ) * vA ); if ( gl_FragColor.a < 0.02 ) discard;
      #include <fog_fragment>
    }` });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false; mesh.name = 'ways:steam'; return { mesh, own: [geo, mat, tex, base], update(t, on) { mesh.visible = on > 0.01; u.time.value = t % 1e4; u.on.value = on; } };
}
