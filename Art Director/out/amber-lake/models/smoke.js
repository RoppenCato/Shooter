// The smoke of the village's chimneys and the steam of the brewery: flat puffs in three clean steps that rise, lean with the morning air and thin out.
// All of it is one drawing; each puff finds its own place from the time.                                               Virgil, AD, 2026-12-27.
import { TAU, sin, cos, some } from './bits.js';
/** from: [[x, y, z, size, steam (1) or smoke (0)]]. Gives { mesh, update(t), own }. */
export function smoke(T, from, { air, wind = [0.8, 0.3], lit = '#e2b8a8', dark = '#6f6888', white = '#f6d8c4' } = {}) {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), blobs = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, r = S * 0.17; return [S / 2 + cos(a) * r * (0.8 + 0.4 * some(i, 1)), S / 2 + sin(a) * r * (0.8 + 0.4 * some(i, 2)), S * (0.13 + 0.08 * some(i, 3))]; });
  const draw = (dx, dy, k, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + dx + r * k, y + dy); g.arc(x + dx, y + dy, r * k, 0, 7); } g.rect(S * 0.36, S * 0.36, S * 0.28, S * 0.28); g.fill(); }; draw(0, 0, 1, 'rgb(70,0,0)'); g.globalCompositeOperation = 'source-atop'; draw(-S * 0.035, -S * 0.05, 0.94, 'rgb(150,0,0)'); draw(-S * 0.075, -S * 0.1, 0.8, 'rgb(255,0,0)');
  const tex = new T.CanvasTexture(c), at = [], how = [], rnd = []; for (const [n, [x, y, z, k = 1, steam = 0]] of from.entries()) { const N = steam ? 7 : 11; for (let i = 0; i < N; i++) { at.push(x, y, z); how.push(k, steam, i / N + some(n, 9), steam ? 5 : 11); rnd.push(some(n, i), some(i, n + 3), some(i, n)); } }
  const base = new T.PlaneGeometry(1, 1), geo = new T.InstancedBufferGeometry(); geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv); for (const [k, a, s] of [['at', at, 3], ['how', how, 4], ['rnd', rnd, 3]]) geo.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(a), s)); geo.instanceCount = at.length / 3;
  const col = (h) => ({ value: new T.Color(h) }), u = T.UniformsUtils.merge([T.UniformsLib.fog, {}]); Object.assign(u, { map: { value: tex }, lit: col(lit), dark: col(dark), white: col(white), airU: air, time: { value: 0 }, wind: { value: new T.Vector2(...wind) } });
  const mat = new T.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, vertexShader: `attribute vec3 at, rnd; attribute vec4 how; uniform float time; uniform vec2 wind; varying vec2 vUv; varying float vA; varying float vS;
    #include <common>
    #include <fog_pars_vertex>
    void main() {
      float k = how.x, steam = how.y, t = fract( time / how.w + how.z ), blow = mix( 7.5, 1.4, steam ) * k * pow( t, 2.25 );
      vec3 p = at + vec3( wind.x * blow + ( rnd.x - 0.5 ) * 0.5 * t * k, mix( 9.0, 3.2, steam ) * k * t, wind.y * blow + ( rnd.z - 0.5 ) * 0.5 * t * k );
      vUv = uv; vS = steam; vA = pow( 1.0 - t, 0.8 ) * mix( 0.8, 0.62, steam ) * smoothstep( 0.0, 0.06, t );
      float a = rnd.y * 6.2832, size = ( 0.32 + 1.75 * pow( t, 0.8 ) ) * k * mix( 1.0, 0.75, steam ); vec2 q = position.xy * size * 2.0;
      vec4 mvPosition = modelViewMatrix * vec4( p, 1.0 ); mvPosition.xy += mix( q, vec2( q.x * abs( cos( a ) ) - q.y * sin( a ) * 0.4, q.y ), 0.6 ); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `uniform sampler2D map; uniform vec3 lit, dark, white; varying vec2 vUv; varying float vA; varying float vS;
    #include <common>
    #include <fog_pars_fragment>
    void main() { vec4 t = texture2D( map, vUv ); float k = t.r / max( t.a, 0.01 ); vec3 c = mix( dark, mix( lit, white, vS ), smoothstep( 0.2, 0.95, k ) ); gl_FragColor = vec4( c, smoothstep( 0.35, 0.65, t.a ) * vA ); if ( gl_FragColor.a < 0.02 ) discard;
      #include <fog_fragment>
    }` });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.name = 'lake:smoke'; return { mesh, own: [geo, mat, tex, base], update: (t) => { u.time.value = t % 1e4; } };
}
