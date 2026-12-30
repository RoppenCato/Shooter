// Candles that live: wax that has run, a flame that leans, dips and stands up again, a ring of light round it, and a thread of smoke when it is shot out. Three draws for all of them.
//   const F = flames(list)     list: { x, y, z: its foot; h: how high the wax; r: how thick; k: how big the flame; lamp: whose light it is (anything with `out`) or nothing }
//   F.group    F.update(t, eye, game)    F.shot(from, to): a ball that passes: what it touches goes out, the rest ducks    F.dispose()
// A new game lights them all again.   Virgil, AD, 2026-12-30.
import * as T from 'three';
const { sin, cos, max, min, PI, hypot, abs, floor } = Math, TAU = PI * 2, some = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - floor(s); };

/** A candle one high and one thick: it stands in what has run down it, its rim is worn on one side. */
function wax(seed) {
  const n = 9, p = [], q = [], idx = [], runs = [0, 1, 2].map((k) => [some(seed, k) * TAU, 0.15 + 0.6 * some(seed, k + 4) ** 1.5, 0.34 + 0.2 * some(seed, k + 8)]), rows = [[0, 1.75], [0.05, 1.28], [0.3, 1.04], [0.62, 1], [0.86, 0.98], [1, 0.95]];
  const out = (a, y) => { let r = 0; for (const [b, end, big] of runs) { let d = abs(((a - b + PI + TAU * 2) % TAU) - PI); d = max(0, 1 - d / 0.62); r = max(r, d * big * (y > end ? 1 : y > end - 0.12 ? 1.5 : 0)); } return r; };
  for (const [j, [y, r]] of rows.entries()) for (let i = 0; i < n; i++) { const a = (i / n) * TAU, k = r + (j ? out(a, y) : 0.5 * some(i, seed)), top = j === rows.length - 1 ? 0.045 * sin(a + seed) : 0; p.push(cos(a) * k, y + top, sin(a) * k); q.push(y); }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n); idx.push(a, a + n, b, b, a + n, b + n); } const c = p.length / 3; p.push(0, 0.955, 0); q.push(1.1); for (let i = 0; i < n; i++) idx.push(c, c - n + ((i + 1) % n), c - n + i);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('up', new T.Float32BufferAttribute(q, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const GUST = `uniform float t; uniform vec4 puff, eye; uniform vec3 way; // puff: where something banged, and how hard; eye: his place and how fast he goes, which way
float duck( vec3 p ) { return puff.w * exp( - dot( p - puff.xyz, p - puff.xyz ) / 40.0 ); }
vec3 blown( vec3 p ) { vec3 d = p - puff.xyz; return normalize( vec3( d.x, 0.0, d.z ) + 0.001 ) * duck( p ) * 1.6 + way * min( eye.w, 7.0 ) * 0.16 * exp( - dot( p - eye.xyz, p - eye.xyz ) / 2.2 ); }`;
export function flames(list) {
  const group = new T.Group(), own = [], u = { t: { value: 0 }, puff: { value: new T.Vector4(0, 0, 0, 0) }, eye: { value: new T.Vector4(0, -99, 0, 0) }, way: { value: new T.Vector3() } }; group.name = 'crooked:candles';
  const sets = [0, 1, 2].map((s) => list.filter((_, i) => i % 3 === s)), outs = [];
  // the wax: its upper end is lit from within
  const body = new T.ShaderMaterial({ uniforms: u, vertexShader: `attribute float up, gone; attribute vec3 size; varying float glow, low; varying vec3 n; varying vec3 w; void main() { vec4 p = instanceMatrix * vec4( position, 1.0 ); w = p.xyz; glow = ( gone < 0.0 ? 1.0 : 0.0 ) * exp( - max( 0.0, 1.0 - up ) * size.y / ( 0.035 + size.x * 0.6 ) ); low = up; n = normalize( normal / vec3( size.x, size.y, size.x ) ); gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `varying float glow, low; varying vec3 n; varying vec3 w; void main() { float g = floor( glow * 5.0 + 0.5 ) / 5.0, lit = 0.62 + 0.38 * n.y; vec3 c = vec3( 0.33, 0.265, 0.13 ) * lit * ( 0.55 + 0.45 * low ) + vec3( 1.25, 0.82, 0.33 ) * ( 0.55 * g + 0.45 * glow ); gl_FragColor = vec4( c * exp( - 0.008 * distance( w, cameraPosition ) ), 1.0 ); }` }); own.push(body);
  const M = new T.Matrix4(), V = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  sets.forEach((set, s) => { if (!set.length) return; const g = wax(s * 3 + 1), size = new Float32Array(set.length * 3), gone = new T.InstancedBufferAttribute(new Float32Array(set.length).fill(-1), 1); g.setAttribute('gone', gone); const m = new T.InstancedMesh(g, body, set.length); set.forEach((c, i) => { size.set([c.r, c.h, 0], i * 3); m.setMatrixAt(i, M.compose(V.set(c.x, c.y, c.z), Q.setFromAxisAngle(Y, some(i, s) * TAU), S.set(c.r, c.h, c.r))); c.wax = [gone, i]; }); g.setAttribute('size', new T.InstancedBufferAttribute(size, 3)); m.computeBoundingSphere(); m.name = 'crooked:wax'; group.add(m); own.push(g, m); outs.push(gone); });
  // the flames, their light in the air, and the smoke, on one card each
  const b = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.instanceCount = list.length; const at = new Float32Array(list.length * 4), gone = new T.InstancedBufferAttribute(new Float32Array(list.length).fill(-1), 1); list.forEach((c, i) => at.set([c.x, c.y + c.h, c.z, c.k ?? 1], i * 4)); g.setAttribute('at', new T.InstancedBufferAttribute(at, 4)); g.setAttribute('gone', gone);
  const fire = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: u, vertexShader: `${GUST}
attribute vec4 at; attribute float gone; varying vec2 v; varying float high, lean, on, dead, dim, seed;
void main() {
  vec3 p = at.xyz; seed = fract( sin( dot( p, vec3( 12.99, 78.23, 37.71 ) ) ) * 4375.85 ) * 40.0; float d = distance( p, cameraPosition ), big = at.w * clamp( d / 16.0, 1.0, 2.6 ); // far off a flame is a dab of the brush, never less
  on = gone < 0.0 ? 1.0 : 0.0; dead = gone < 0.0 ? 99.0 : t - gone; dim = exp( - 0.008 * d );
  float n = 0.5 * sin( t * 8.7 + seed ) + 0.3 * sin( t * 14.9 + seed * 2.3 ) + 0.2 * sin( t * 25.3 + seed * 3.1 ), low = smoothstep( 0.62, 0.95, sin( t * 0.63 + seed * 5.0 ) * sin( t * 0.41 + seed * 3.0 ) ); // now and then one nearly dies
  high = ( 0.085 + 0.013 * n * ( 1.0 + low ) ) * ( 1.0 - 0.45 * low ) * ( 1.0 - 0.72 * min( 1.0, duck( p ) ) );
  vec3 up = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), c = ( viewMatrix * vec4( p, 1.0 ) ).xyz, side = normalize( cross( up, - c ) ), air = ( viewMatrix * vec4( blown( p ), 0.0 ) ).xyz;
  lean = dot( air, side ) + 0.22 * sin( t * 1.3 + p.x * 1.7 + p.z ) + 0.10 * sin( t * 5.1 + seed ) + 0.25 * low * sin( t * 31.0 + seed );
  v = vec2( position.x * 0.62, ( position.y + 0.5 ) * 0.9 - 0.27 ); if ( on < 0.5 && dead > 6.0 ) { gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 ); return; }
  gl_Position = projectionMatrix * vec4( c + ( side * v.x + up * v.y ) * big + normalize( - c ) * 0.02, 1.0 );
}`, fragmentShader: `uniform float t; varying vec2 v; varying float high, lean, on, dead, dim, seed;
void main() {
  vec3 c = vec3( 0.0 ); float a = 0.0;
  if ( on > 0.5 ) {
    float y = ( v.y + 0.004 ) / high, bend = lean * 0.045 * y * y + 0.0035 * sin( y * 6.0 - t * 13.0 + seed ) * y, x = v.x - bend, w = 0.0245 * pow( max( y, 0.0 ) + 0.06, 0.5 ) * pow( max( 1.0 - y, 0.0 ), 0.72 ) * 1.55, e = abs( x ) / max( w, 0.0005 ), s = fwidth( e ) + 0.05;
    float body = y > 0.0 && y < 1.0 ? 1.0 - smoothstep( 1.0 - s, 1.0, e ) : 0.0, heart = y > 0.10 && y < 0.80 ? 1.0 - smoothstep( 0.62 - s, 0.62, e + 0.35 * abs( y - 0.40 ) ) : 0.0;
    c = mix( vec3( 1.9, 0.86, 0.16 ), vec3( 3.0, 2.45, 1.05 ), heart ); c = mix( vec3( 0.12, 0.2, 0.5 ), c, smoothstep( 0.02, 0.22, y + 0.25 * heart ) ); a = body * smoothstep( 0.0, 0.10, y ); c *= a;
    float r = length( vec2( v.x - lean * 0.01, v.y - high * 0.5 ) ), air = exp( - r * r / 0.0035 ) * 0.42 + max( 0.0, 1.0 - r / 0.27 ) * max( 0.0, 1.0 - r / 0.27 ) * 0.15; c += vec3( 1.0, 0.74, 0.30 ) * air * ( 1.0 - a ) * ( 0.6 + 4.6 * high );
  } else { // what is left of it: an ember, then a thread that curls up
    float ember = exp( - dead * 1.6 ) * ( 1.0 - smoothstep( 0.004, 0.007, length( v - vec2( 0.0, 0.006 ) ) ) ); c += vec3( 1.8, 0.42, 0.06 ) * ember;
    float y = v.y, x = v.x - 0.05 * sin( y * 11.0 - dead * 2.6 + seed ) * smoothstep( 0.0, 0.5, y ) - lean * 0.05 * y, w = 0.004 + 0.05 * y, thread = y > 0.0 ? exp( - x * x / ( w * w ) ) * smoothstep( dead * 0.35, dead * 0.35 - 0.08, y ) * smoothstep( 0.62, 0.2, y ) * exp( - dead * 0.55 ) : 0.0; a = thread * 0.42; c += vec3( 0.42, 0.46, 0.38 ) * a;
  }
  gl_FragColor = vec4( c * dim, a * dim );
}` });
  const q = new T.Mesh(g, fire); q.frustumCulled = false; q.renderOrder = 7; q.name = 'crooked:flames'; group.add(q); own.push(g, fire, b);
  const was = new T.Vector3(), now = new T.Vector3(); let game = null, last = 0, hard = 0;
  const set = (c, i, v) => { if (gone.array[i] === v || (gone.array[i] >= 0) === (v >= 0)) return; gone.array[i] = v; gone.needsUpdate = true; const [a, k] = c.wax; a.array[k] = v; a.needsUpdate = true; };
  return { group, own, list,
    update(t, eye, g) {
      const dt = min(0.1, max(0.001, t - last)); last = t; u.t.value = t; now.copy(eye); if (was.lengthSq() && dt > 0.002) { V.copy(now).sub(was); const fast = V.length() / dt; u.eye.value.w += ((fast > 30 ? 0 : fast) - u.eye.value.w) * min(1, dt * 7); if (fast > 0.3 && fast < 30) u.way.value.lerp(V.setY(0).normalize(), min(1, dt * 7)); } was.copy(now); u.eye.value.x = now.x; u.eye.value.y = now.y - 0.4; u.eye.value.z = now.z; hard *= Math.exp(-dt * 5.5); u.puff.value.w = hard;
      if (g && g !== game) { if (game) for (const c of list) { c.shot = false; if (c.lamp?.own) c.lamp.out = false; } game = g; } list.forEach((c, i) => set(c, i, c.shot || c.lamp?.out ? t : -1));
    },
    shot(from, to) { const [ax, ay, az] = from, d = [to[0] - ax, to[1] - ay, to[2] - az], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1; u.puff.value.set(ax, ay, az, 0); hard = 1; for (const c of list) { if (c.shot) continue; const p = [c.x - ax, c.y + c.h + 0.02 - ay, c.z - az], k = min(1, max(0, (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / l)); if (hypot(p[0] - d[0] * k, p[1] - d[1] * k, p[2] - d[2] * k) < 0.055) c.shot = true; } for (const q of new Set(list.map((c) => c.lamp))) if (q?.own && !q.out && list.every((c) => c.lamp !== q || c.shot)) q.out = true; },
    dispose() { for (const o of own) o.dispose?.(); } };
}
