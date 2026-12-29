// The sea of cloud: one soft skin of great calm swellings over the whole land, and the mist he rides up through. Virgil, AD, 2026-12-28.
// (Robin, 2026-12-28: "The clouds were also buggy at the start. The clouds look kinda crap tbh.") It took the place of 16 000 round balls that always faced the eye.
//   sea = cloudSea(T, { renderer, y, sun, air, mid, mist, layout(x, z), drifts, lean })     layout → [how much higher or lower the sea lies there, how much it swells, 0 to 1]
//   mist: the time of day's own (look.json, air.mist); drifts: [x, y, z, half its width, its own number, how flat, how much, 1 light or 0 blue]
//   scene.add(sea.group);  sea.update(eye, t);  sea.dispose()
// How: the shape is a height, painted once into a small picture that repeats (`tile`), read at two sizes that drift past one another, so it changes slowly and never shows its
// repeat. A net that goes with the eye, finer near him, carries it; its corners lie on fixed places of the land, so nothing swims. Its squares are drawn from far to near,
// and each point looks a few steps into the cloud: thin at a crest's edge, thick below it. So every edge is soft at its own true size and nothing is cut. Before all that, where
// no thing stands, the mist itself (one dome). The mist on the things is the game's own air (assets/look/air.js, "deep").
import { TAU, sin, cos, max, min, noise, some, sm, lerp } from './bits.js';
export const CLOUD = { lit: '#fff7ec', mid: '#e3e6f6', dark: '#b3c3ea', deep: '#93aae0', hollow: '#d3dcf4', rim: '#fffaf0' };
const TILE = 170, WIDE = 520, SIZE = 512, TALL = 14; // metres one tile covers, near and wide; its dots; how high its heaps stand

const BAKE_V = 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
/** The heaps: rounded domes on a loose net that closes on itself, four sizes, the small ones on the backs of the great. */
const BAKE_H = `precision highp float; varying vec2 vU;
  vec3 h3( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yxz + 33.33 ); return fract( ( q.xxy + q.yzz ) * q.zyx ); }
  vec2 heap( vec2 u, float n, float s, float k ) { u *= n; vec2 i = floor( u ), f = u - i; float a = 0.0, b = 0.0; // how high, and how near the top of its own ball
    for ( int x = -2; x <= 2; x++ ) for ( int y = -2; y <= 2; y++ ) { vec2 c = vec2( x, y ); vec3 r = h3( mod( i + c, n ) + s ); vec2 d = c + 0.5 + 0.62 * ( r.xy - 0.5 ) - f; float R = 0.50 + 0.50 * r.z * r.z, q = pow( max( 0.0, 1.0 - dot( d, d ) / ( R * R ) ), 0.8 ), w = exp( k * R * q ) - 1.0; a += w; b += w * q; }
    return vec2( log( 1.0 + a ) / k, b / ( a + 0.6 ) ); }
  void main() { vec2 a = heap( vU, 6.0, 3.0, 7.0 ), b = heap( vU + 0.13, 14.0, 17.0, 7.0 ), c = heap( vU + 0.4, 31.0, 41.0, 6.0 ); float up = smoothstep( 0.05, 0.6, a.x ), up2 = up * smoothstep( 0.0, 0.5, b.x );
    gl_FragColor = vec4( 0.62 * a.x + ( 0.06 + 0.16 * up ) * b.x + ( 0.01 + 0.03 * up2 ) * c.x, 0.40 * a.y + 0.42 * b.y * ( 0.5 + 0.5 * up ) + 0.18 * c.y * up2, 0.0, 1.0 ); }`;
/** Beside the height: how bright it stands there. Bright on the top of every swelling, blue at its foot, a little more so away from the sun and behind the next one. */
const BAKE_N = `precision highp float; varying vec2 vU; uniform sampler2D h; uniform vec3 sun; uniform float size, one;
  void main() { vec2 o = texture2D( h, vU ).xy; float e = one * 9.0; vec2 g = ${TALL.toFixed(1)} * vec2( texture2D( h, vU + vec2( e, 0.0 ) ).x - texture2D( h, vU - vec2( e, 0.0 ) ).x, texture2D( h, vU + vec2( 0.0, e ) ).x - texture2D( h, vU - vec2( 0.0, e ) ).x ) / ( 2.0 * e * size );
    float face = dot( normalize( vec3( - g.x, 1.0, - g.y ) ), sun ), s = 0.0, l = max( 0.05, length( sun.xz ) ); vec2 way = sun.xz / l; for ( int i = 1; i <= 40; i++ ) { float m = 1.5 * float( i ) + 0.012 * float( i * i ); s = max( s, ( texture2D( h, vU + way * m / size ).x - o.x ) * ${TALL.toFixed(1)} / ( m + 4.0 ) ); }
    float tone = 0.62 * o.y + 0.38 * smoothstep( -0.25, 0.95, face ) - 0.16 * smoothstep( -0.1, 0.35, s - sun.y / l ); gl_FragColor = vec4( o.x, tone, 0.0, 1.0 ); }`;

function bake(T, renderer, sun) {
  const rt = () => new T.WebGLRenderTarget(SIZE, SIZE, { type: T.HalfFloatType, format: T.RGBAFormat, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
  const a = rt(), b = rt(), was = renderer.getRenderTarget(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T.Mesh(new T.PlaneGeometry(2, 2), null); q.frustumCulled = false;
  b.texture.generateMipmaps = true; b.texture.minFilter = T.LinearMipmapLinearFilter;
  const one = new T.ShaderMaterial({ vertexShader: BAKE_V, fragmentShader: BAKE_H, depthTest: false, depthWrite: false }), two = new T.ShaderMaterial({ vertexShader: BAKE_V, fragmentShader: BAKE_N, depthTest: false, depthWrite: false, uniforms: { h: { value: a.texture }, sun: { value: sun }, size: { value: TILE }, one: { value: 1 / SIZE } } });
  const auto = renderer.autoClear; renderer.autoClear = true; q.material = one; renderer.setRenderTarget(a); renderer.render(q, cam); q.material = two; renderer.setRenderTarget(b); renderer.render(q, cam);
  const c = new T.WebGLRenderTarget(1024, 512, { type: T.HalfFloatType, format: T.RGBAFormat, magFilter: T.LinearFilter, depthBuffer: false }), three = new T.ShaderMaterial({ vertexShader: BAKE_V, fragmentShader: BAKE_P, depthTest: false, depthWrite: false }); c.texture.generateMipmaps = true; c.texture.minFilter = T.LinearMipmapLinearFilter;
  q.material = three; renderer.setRenderTarget(c); renderer.render(q, cam); renderer.setRenderTarget(was); renderer.autoClear = auto; a.dispose(); one.dispose(); two.dispose(); three.dispose(); q.geometry.dispose(); return [b, c];
}

/** Eight puffs, each a heap of balls seen from the front: which way its face looks (r, g), how thick it is (b), how deep in a fold (a). */
const BAKE_P = `precision highp float; varying vec2 vU; float h1( float n ) { return fract( sin( n * 91.7 + 3.1 ) * 43758.55 ); }
  void main() { vec2 g = vU * vec2( 4.0, 2.0 ), cell = floor( g ), p = ( g - cell ) * 2.0 - 1.0; float id = cell.x + 4.0 * cell.y, sw = 0.0; vec3 n = vec3( 0.0 ); float z = 0.0, top = 0.0;
    for ( int i = 0; i < 26; i++ ) { float k = float( i ), a, l, r; vec2 c; float bz;
      if ( i == 0 ) { c = vec2( 0.0, -0.22 ); r = 0.50; bz = 0.0; } else if ( i < 6 ) { a = ( k - 1.0 ) / 4.0; c = vec2( mix( -0.46, 0.46, a ), -0.30 + 0.30 * h1( id * 7.0 + k ) ); r = 0.26 + 0.12 * h1( id * 3.0 + k * 5.0 ); bz = 0.05; }
      else { a = 6.2832 * ( 0.02 + 0.46 * fract( k * 0.618 + h1( id ) ) ); l = 0.30 + 0.26 * h1( id * 13.0 + k ); c = vec2( cos( a ) * l * 1.18, sin( a ) * l * ( 0.75 + 0.5 * h1( id + 40.0 ) ) - 0.16 ); r = 0.10 + 0.17 * h1( id * 17.0 + k * 3.0 ); bz = 0.10 + 0.22 * h1( id * 5.0 + k * 11.0 ); }
      vec2 d = p - c; float q = 1.0 - dot( d, d ) / ( r * r ); if ( q <= 0.0 ) continue; float e = sqrt( q ) * r + bz, w = exp( 11.0 * e ); sw += w; n += w * vec3( d / r, sqrt( q ) ); z += w * e; top = max( top, q * r ); }
    if ( sw > 0.0 ) { n = normalize( n ); z /= sw; } gl_FragColor = vec4( n.xy, top * 2.2, z ); }`;
/** The net: squares round the eye in rings, each ring twice as coarse; [i, j, size of a square], the far ones first. */
/** The net lies round the eye. Its middle is one piece; the rest lies in WEDGES wedges round it, one after another in the index and then the first ones over again, so the wedges he looks at are always one run of it. */
const WEDGES = 64, CORE = 7;
function net(T, half, rings) {
  const pos = [], core = [], wedge = Array.from({ length: WEDGES }, () => []), at = new Map(), dot = (i, j, L) => { const k = `${i},${j},${L}`; let n = at.get(k); if (n === undefined) { at.set(k, (n = pos.length / 3)); pos.push(i, j, 2 ** L); } return n; };
  for (let L = rings - 1; L >= 0; L--) { const hole = L ? half / 2 - 3 : 0, list = []; for (let i = -half; i < half; i++) for (let j = -half; j < half; j++) if (max(Math.abs(i + 0.5), Math.abs(j + 0.5)) > hole) list.push([i, j, (i + 0.5) ** 2 + (j + 0.5) ** 2]); list.sort((a, b) => b[2] - a[2]);
    for (const [i, j, far] of list) { const idx = L === 0 && far < CORE * CORE ? core : wedge[Math.floor((Math.atan2(j + 0.5, i + 0.5) / TAU + 1) * WEDGES) % WEDGES], a = dot(i, j, L), b = dot(i + 1, j, L), c = dot(i + 1, j + 1, L), d = dot(i, j + 1, L); if ((i + j) & 1) idx.push(a, d, b, b, d, c); else idx.push(a, d, c, a, c, b); } }
  const place = new T.Float32BufferAttribute(pos, 3), make = (idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', place); g.setIndex(idx); return g; }, start = [0], round = []; for (let k = 0; k < WEDGES * 2; k++) { for (const q of wedge[k % WEDGES]) round.push(q); start.push(round.length); }
  return { core: make(core), round: make(round), start };
}
/** Before the net is drawn: only the wedges this camera sees. Looking so far down that its own feet come into the picture, all of them. */
function look(T, start) {
  const v = new T.Vector3(), step = TAU / WEDGES; return function (renderer, scene, camera, g) {
    camera.getWorldDirection(v); const mid = Math.atan2(v.z, v.x), down = Math.asin(Math.max(-1, Math.min(1, v.y))); let side = 0, all = !camera.isPerspectiveCamera || Math.abs(down) + (camera.fov / 360) * Math.PI * 1.02 > Math.PI / 2;
    if (!all) for (const x of [-1, 1]) for (const y of [-1, 1]) { v.set(x, y, 0.5).unproject(camera).sub(camera.getWorldPosition(new T.Vector3())); let a = Math.atan2(v.z, v.x) - mid; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); side = Math.max(side, a); }
    const from = Math.floor((mid - side - 0.16) / step), n = Math.ceil((mid + side + 0.16) / step) - from; if (all || n >= WEDGES) { g.setDrawRange(0, start[WEDGES]); return; } const a = ((from % WEDGES) + WEDGES) % WEDGES; g.setDrawRange(start[a], start[a + n] - start[a]);
  };
}

const SHAPE = `uniform sampler2D tile, lay; uniform vec4 drift; uniform vec3 map; uniform float base;
  float wide( float d ) { return mix( 8.0, 40.0, smoothstep( 100.0, 900.0, d ) ); }
  float bowl( float h, vec2 p ) { float r = length( p - cameraPosition.xz ), lim = cameraPosition.y - 2.1 + 0.62 * max( 0.0, r - 3.5 ), k = 3.0, q = max( k - abs( h - lim ), 0.0 ) / k; return min( h, lim ) - q * q * k * 0.25; } // it gives way before him
  // the heaps, and between them the hollows, filled to one calm level with mist; fill: how much of this place is that mist
  float heaps( vec2 p, float lod, vec2 m, out float fill ) { float d = length( p - cameraPosition.xz ), B = textureLod( tile, p / ${WIDE}.0 + drift.zw, max( 0.0, lod - 1.5 ) ).x - 0.42;
    float h = m.y * ( ${TALL.toFixed(1)} * ( textureLod( tile, p / ${TILE}.0 + drift.xy, lod ).x - 0.42 ) + wide( d ) * B ), l = m.y * ( 0.35 * wide( d ) * B - 1.5 ), k = 5.0, q = max( k - abs( h - l ), 0.0 ) / k; fill = smoothstep( 4.5, -1.5, h - l ); return base + m.x + max( h, l ) + q * q * k * 0.25; }
  vec2 lie( vec2 p ) { return textureLod( lay, ( p - map.xy ) / map.z, 0.0 ).xy; }
  float high( vec2 p, float lod ) { float f; return bowl( heaps( p, lod, lie( p ), f ), p ); }`;
const PAINT = `uniform vec4 tune, tune2, tune3; uniform vec3 hollow, lit, mid, dark, low, rim, sunD;
  vec3 paint( float s ) { vec3 c = mix( low, dark, smoothstep( 0.0, 0.25, s ) ); c = mix( c, mid, smoothstep( 0.22, 0.46, s ) ); return mix( c, lit, smoothstep( 0.42, 0.70, s ) ); } // few tones, soft between them
  float wool( vec3 p, float far ) { vec2 v = p.xz + p.y * vec2( 0.8, -0.55 ); float k = smoothstep( 60.0, 260.0, far ), a = 0.0, b = 0.0; // near by two small waves, far off one great one
    #ifdef LEAN
      return 1.55 * textureLod( tile, v * ( k < 0.5 ? 0.021 : 0.0071 ) + 0.3, 3.0 ).y - tune2.x;
    #else
      if ( k < 1.0 ) a = textureLod( tile, v * 0.021 + 0.3, 3.0 ).y + 0.55 * textureLod( tile, v * 0.052 + vec2( 0.1, 0.7 ), 3.0 ).y; if ( k > 0.0 ) b = 1.55 * textureLod( tile, v * 0.0071 + 0.6, 3.0 ).y; return mix( a, b, k ) - tune2.x;
    #endif
  }
  float broad( vec2 p ) { return textureLod( tile, p / 2300.0 + drift.zw * 0.5, 4.0 ).y - 0.5; }
  // the haze of the land, and the mist he is in himself
  vec3 air( vec3 c, vec3 at, vec3 d, float far ) { float to = max( dot( d, sunD ), 0.0 ), gl = pow( to, airU[ 0 ].w ), hz = fogDensity * far * ( 1.0 + airU[ 5 ].y * gl ); hz = 1.0 - exp( - hz * hz ); c = mix( c, mix( fogColor, airU[ 1 ].rgb, gl * airU[ 1 ].w ), hz );
    float dy = at.y - cameraPosition.y, mean = abs( dy ) > 0.05 ? ( below( at.y ) - below( cameraPosition.y ) ) / dy : full( at.y ); mean = min( mean, full( cameraPosition.y ) * 1.6 ); return mix( c, mist, 1.0 - exp( - deep.x * far * mean ) ); }`;
const MIST = `uniform vec3 mist; uniform vec4 deep; // x how thick, y one over how fast it thins, z the height it is full at, w how much the eye is over it
  float below( float y ) { y -= deep.z; return min( y, 0.0 ) + ( 1.0 - exp( - deep.y * max( y, 0.0 ) ) ) / deep.y; }
  float full( float y ) { return exp( - deep.y * max( y - deep.z, 0.0 ) ); }
  float near( float far ) { float k = clamp( ( cameraPosition.y - deep.z - 6.0 ) / 24.0, 0.0, 1.0 ); return smoothstep( mix( 22.0, 10.0, k ), mix( 60.0, 34.0, k ), far ); }`; // round him the plain mist alone, the wider the lower he is

export function cloudSea(T, o) {
  const C = { ...CLOUD, ...o.paint }, half = o.lean ? 36 : 56, rings = 7, [tile, puff] = bake(T, o.renderer, o.sun), c = (h) => ({ value: new T.Color(h) }), group = new T.Group(); group.name = 'alpine:cloud';
  // the lie of the sea, read once: 192 dots over 1300 m
  const N = 192, S = 1300, [mx, mz] = o.mid, map = [mx - S / 2, mz - S / 2, S], data = new Float32Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) data.set(o.layout(map[0] + ((i + 0.5) / N) * S, map[1] + ((j + 0.5) / N) * S), (j * N + i) * 4);
  const half16 = new Uint16Array(data.length); for (let i = 0; i < data.length; i++) half16[i] = T.DataUtils.toHalfFloat(data[i]); const lay = new T.DataTexture(half16, N, N, T.RGBAFormat, T.HalfFloatType); lay.minFilter = lay.magFilter = T.LinearFilter; lay.needsUpdate = true;
  const M = o.mist, own = { tile: { value: tile.texture }, lay: { value: lay }, drift: { value: new T.Vector4() }, map: { value: new T.Vector3(...map) }, base: { value: o.y }, mist: c(M.color), deep: { value: new T.Vector4(M.thick, 1 / M.high, M.at, 0) }, uT: { value: 0 } };
  const u = { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...own, lit: c(C.lit), mid: c(C.mid), dark: c(C.dark), low: c(C.deep), hollow: c(C.hollow), rim: c(C.rim), sunD: { value: o.sun }, tune3: { value: new T.Vector4(0, 0, 0, 0) }, tune2: { value: new T.Vector4(0.87, 0.16, 0.15, 0) }, tune: { value: new T.Vector4(0.46, 1.4, 1.2, 3.7) }, airU: { value: o.air } };
  const N0 = net(T, half, rings), sea = new T.Mesh(N0.round, new T.ShaderMaterial({ uniforms: u, fog: true, transparent: true, defines: o.lean ? { STEPS: 2, FIRST: 0.9, LEAN: 1 } : { STEPS: 7, FIRST: 0.34 }, vertexShader: `varying vec3 vW; varying float vLod, vSoft, vFill; varying vec3 vRing;
    ${SHAPE}
    #include <common>
    #include <fog_pars_vertex>
    void main() { float s = position.z; vec2 mid = floor( cameraPosition.xz / ( 2.0 * s ) + 0.5 ) * 2.0 * s, p = mid + position.xy * s, q = abs( p - cameraPosition.xz ) / s; float R = max( q.x, q.y ), k = smoothstep( ${(half - 16).toFixed(1)}, ${(half - 5).toFixed(1)}, R );
      vec2 even = floor( p / ( 2.0 * s ) + 0.5 ) * 2.0 * s; p = mix( p, even, k ); vRing = vec3( p, s ); vLod = max( 0.0, log2( s * ( 1.0 + k ) * ${(SIZE / TILE).toFixed(3)} ) - 0.6 ); float d = length( p - cameraPosition.xz ); vSoft = min( 1.8 + 0.018 * d, 18.0 );
      vW = vec3( p.x, bowl( heaps( p, vLod, lie( p ), vFill ), p ) + vSoft, p.y ); vec4 mvPosition = viewMatrix * vec4( vW, 1.0 ); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `varying vec3 vW; varying float vLod, vSoft, vFill; varying vec3 vRing; uniform float uT;
    #include <common>
    #include <fog_pars_fragment>
    ${SHAPE}
    ${MIST}
    ${PAINT}
    void main() { vec2 cell = abs( vRing.xy - cameraPosition.xz ) / vRing.z; float R = max( cell.x, cell.y ); if ( R > ${(half - 4).toFixed(1)} || ( vRing.z > 1.5 && R < ${((half - 4) / 2).toFixed(1)} ) ) discard;
      vec3 way = vW - cameraPosition; float far = length( way ); vec3 d = way / far; if ( near( far ) * deep.w < 0.02 ) discard;
      // into the cloud: how thick is it along the look, and where does one see it
      float rag = smoothstep( 120.0, 20.0, far ); float tau = 0.0, step = vSoft * FIRST, t = 0.0, was = 0.0, seen = 0.0, sum = 0.0;
      for ( int i = 0; i < STEPS; i++ ) { t += step; vec3 p = vW + d * t; float in1 = clamp( ( high( p.xz, vLod ) + vSoft - p.y ) / vSoft - ( rag > 0.01 ? 0.9 * rag * textureLod( tile, p.xz * 0.043 + vec2( p.y * 0.019, uT * 0.004 ), 1.0 ).x : 0.0 ), 0.0, 2.0 ), add = ( in1 * in1 + was ) * 0.5 * step * 1.5 / vSoft, w = add * exp( - tau ); seen += w * t; sum += w; tau += add; was = in1 * in1; step *= 1.32; if ( tau > 4.0 ) break; }
      tau += was * 2.0; float a = 1.0 - exp( - tau ); if ( a < 0.004 ) discard;
      vec3 p = vW + d * ( sum > 0.0 ? seen / sum : 0.0 );
      // its form
      float fine = max( 0.0, log2( far * 0.0028 * ${(SIZE / TILE).toFixed(3)} ) ), fill = vFill, more = smoothstep( 80.0, 700.0, far );
      #ifndef LEAN
        heaps( p.xz, max( fine + 1.0, 3.8 ), lie( p.xz ), fill );
      #endif
      vec2 A = textureLod( tile, p.xz / ${TILE}.0 + drift.xy, max( fine + tune.z, tune.w ) ).xy, B = textureLod( tile, p.xz / ${WIDE}.0 + drift.zw, max( fine - 1.5 + tune.z, 1.6 ) ).xy;
      float s = ( mix( A.y, B.y, 0.25 + 0.35 * more ) - 0.55 + tune2.y * wool( p, far ) * smoothstep( 1400.0, 300.0, far ) + tune2.z * broad( p.xz ) ) * tune.y + tune.x;
      vec3 c = mix( paint( s ), hollow, fill * 0.9 );
      float to = max( dot( d, sunD ), 0.0 ); c += rim * 0.35 * pow( to, 6.0 ) * ( 1.0 - 0.6 * a ); // thin against the sun: it shines
      c = air( c, vW, d, far );
      a *= deep.w * near( far ); if ( a < 0.02 ) discard; // what is not seen must hide nothing behind it
      gl_FragColor = vec4( c, a );
    }` })); sea.name = 'alpine:sea'; sea.frustumCulled = false; sea.renderOrder = -8; sea.onBeforeRender = look(T, N0.start); group.add(sea); const feet = new T.Mesh(N0.core, sea.material); feet.name = 'alpine:sea'; feet.frustumCulled = false; feet.renderOrder = -8; sea.add(feet);
  // the puffs on it: soft pictures that face the eye, each lit by its own form; no edge, a foot that melts into the skin, and always drawn from the far ones to the near
  const list = [], many = o.lean ? 1.5 : 1; for (let r = 16, ring = 0; r < 1500; ring++) { const R = lerp(8.5, 14, sm(20, 170, r)) + max(0, r - 170) * 0.036, step = R * 1.2 * many, n = Math.round((TAU * r) / step); for (let i = 0; i < n; i++) { const q = ((i + 0.5 * (ring % 2) + 0.7 * (some(i, ring) - 0.5)) / n) * TAU, rr = r + step * 0.6 * (some(ring, i) - 0.5), x = mx + sin(q) * rr, z = mz - cos(q) * rr, a = o.layout(x, z)[1]; if (a < 0.5) continue;
      const k = noise(x * 0.016 + 3, z * 0.016 + 9) * 0.7 + 0.3 * noise(x * 0.045, z * 0.045); if (k < 0.47) continue; const S = R * (0.45 + 2.0 * (k - 0.42) + 0.75 * some(i + 3, ring) ** 3) * sm(0.5, 0.8, a); if (S < R * 0.72) continue; list.push([x, z, S, some(i, ring + 7)]); } r += step * 0.82; }
  const far2 = (q, x, z) => (q[0] - x) ** 2 + (q[1] - z) ** 2; list.sort((a, b) => far2(b, mx, mz) - far2(a, mx, mz)); const NEAR = 420, first = max(0, list.findIndex((q) => far2(q, mx, mz) < NEAR * NEAR)), near = list.slice(first), at = new T.InstancedBufferAttribute(new Float32Array(list.flat()), 4), last = [1e9, 0]; at.setUsage(T.DynamicDrawUsage);
  const sort = (x, z) => { if ((x - last[0]) ** 2 + (z - last[1]) ** 2 < 6) return; last[0] = x; last[1] = z; for (const q of near) q[4] = far2(q, x, z); near.sort((a, b) => b[4] - a[4]); for (let i = 0; i < near.length; i++) { const k = (first + i) * 4, q = near[i]; at.array[k] = q[0]; at.array[k + 1] = q[1]; at.array[k + 2] = q[2]; at.array[k + 3] = q[3]; } at.addUpdateRange?.(first * 4, near.length * 4); at.needsUpdate = true; };
  const pg = new T.InstancedBufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); pg.setIndex([0, 1, 2, 0, 2, 3]); pg.setAttribute('at', at); pg.instanceCount = list.length;
  const puffs = new T.Mesh(pg, new T.ShaderMaterial({ defines: o.lean ? { LEAN: 1 } : {}, uniforms: { ...u, puff: { value: puff.texture } }, fog: true, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute vec4 at; uniform float uT; varying vec2 vU; varying vec3 vW, vX, vY, vZ; varying vec4 vK;
    ${SHAPE}
    #include <common>
    #include <fog_pars_vertex>
    void main() { float d = length( at.xy - cameraPosition.xz ), R = at.z * ( 1.0 + 0.03 * sin( uT * 0.21 + at.w * 40.0 ) ), ground = high( at.xy, 3.0 ) + min( 1.8 + 0.018 * d, 18.0 ); vec3 c = vec3( at.x, ground + R * 0.30, at.y ); vZ = normalize( cameraPosition - c ); vX = normalize( vec3( vZ.z, 0.0, - vZ.x ) ); vY = normalize( mix( cross( vZ, vX ), vec3( 0.0, 1.0, 0.0 ), 0.3 ) );
      float turn = fract( at.w * 7.3 ) < 0.5 ? -1.0 : 1.0, id = floor( at.w * 7.999 ); vW = c + ( vX * position.x * 1.3 + vY * position.y ) * R; vU = ( vec2( mod( id, 4.0 ), floor( id / 4.0 ) ) + 0.5 + 0.49 * vec2( position.x * turn, position.y ) ) / vec2( 4.0, 2.0 ); vK = vec4( ground, R, turn, at.w );
      vec4 mvPosition = viewMatrix * vec4( vW, 1.0 ); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `uniform sampler2D puff; uniform float uT; varying vec2 vU; varying vec3 vW, vX, vY, vZ; varying vec4 vK;
    #include <common>
    #include <fog_pars_fragment>
    ${SHAPE}
    ${MIST}
    ${PAINT}
    void main() { vec4 P = texture2D( puff, vU ); if ( P.b < 0.02 ) discard; vec3 way = vW - cameraPosition; float far = length( way ); vec3 d = way / far;
      float w = wool( vW, far ), up = ( vW.y - vK.x ) / vK.y + 0.45 * vZ.y * vZ.y, foot = smoothstep( -0.10, 0.62, up ), a = smoothstep( 0.05, 0.50, P.b + 0.45 * w ) * smoothstep( -0.05, 0.40, up ); if ( a < 0.004 ) discard;
      vec3 n = vX * P.r * vK.z + vY * P.g + vZ * sqrt( max( 0.0, 1.0 - dot( P.rg, P.rg ) ) );
      float s = tune.x + tune3.x + 0.42 * ( dot( n, sunD ) - 0.25 ) + 0.26 * n.y + 0.65 * ( P.a - 0.42 ) + 1.3 * tune2.y * w + tune2.z * tune.y * broad( vW.xz ); vec3 c = mix( hollow, paint( s ), foot );
      c += rim * 0.45 * pow( max( dot( d, sunD ), 0.0 ), 5.0 ) * ( 1.0 - a ); c = air( c, vW, d, far );
      gl_FragColor = vec4( c, a * deep.w * near( far ) ); }` })); puffs.name = 'alpine:puffs'; puffs.frustumCulled = false; puffs.renderOrder = -7.5; group.add(puffs);
  // the mist where nothing stands in it: the open air before the sky
  const veil = new T.Mesh(new T.SphereGeometry(1, 24, 12), new T.ShaderMaterial({ uniforms: own, transparent: true, depthWrite: false, side: T.BackSide, vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = viewMatrix * vec4( position, 0.0 ); gl_Position = projectionMatrix * vec4( p.xyz, 1.0 ); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 vD; ${MIST}
    void main() { float y = normalize( vD ).y, over = full( cameraPosition.y ) / deep.y + max( deep.z - cameraPosition.y, 0.0 ); gl_FragColor = vec4( mist, y > 0.0 ? 1.0 - exp( - deep.x * over / max( y, 0.0005 ) ) : 1.0 ); }` })); veil.name = 'alpine:mist'; veil.frustumCulled = false; veil.renderOrder = -9; group.add(veil);
  // drifts of mist beside the way up: broad soft veils, each at its own place; they turn to the eye, which nobody sees, they have no form of their own
  const W = o.drifts ?? [], drifts = new T.Mesh(new T.InstancedBufferGeometry(), new T.ShaderMaterial({ uniforms: own, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute vec4 at; attribute vec4 kind; uniform float uT; varying vec2 vU; varying vec3 vK; varying float vFar;
    void main() { vec3 c = at.xyz + vec3( sin( uT * 0.11 + kind.x * 9.0 ), 0.25 * sin( uT * 0.17 + kind.x * 23.0 ), 0.5 * cos( uT * 0.09 + kind.x * 5.0 ) ) * 1.6, to = cameraPosition - c, x = normalize( vec3( to.z + 0.0001, 0.0, - to.x ) ), z = normalize( to ), y = normalize( cross( z, x ) ); vec3 w = c + ( x * position.x + y * position.y * kind.y ) * at.w; vU = position.xy; vK = vec3( kind.x, kind.z, kind.w ); vFar = length( to ); gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 ); }`,
    fragmentShader: `uniform sampler2D tile; uniform vec3 mist; uniform float uT; varying vec2 vU; varying vec3 vK; varying float vFar;
    void main() { float r = dot( vU, vU ); if ( r > 1.0 ) discard; vec2 q = vU * vec2( 0.16, 0.07 ) + vK.x * vec2( 3.7, 9.1 ); float n = textureLod( tile, q + vec2( uT * 0.0035, 0.0 ), 2.0 ).y * 0.65 + 0.35 * textureLod( tile, q * 2.7 - vec2( uT * 0.005, 0.0 ), 2.0 ).y;
      float a = smoothstep( 0.30, 0.75, n + 0.25 - 0.55 * r ) * ( 1.0 - r ) * ( 1.0 - r ) * vK.y * smoothstep( 2.5, 7.0, vFar ) * smoothstep( 60.0, 25.0, vFar ); gl_FragColor = vec4( mix( mist, vK.z > 0.5 ? vec3( 1.0, 0.97, 0.92 ) : vec3( 0.50, 0.60, 0.83 ), 0.75 ), a ); }` })); if (W.length) {
    const g = drifts.geometry; g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(W.flatMap((q) => q.slice(0, 4))), 4)); g.setAttribute('kind', new T.InstancedBufferAttribute(new Float32Array(W.flatMap((q) => q.slice(4))), 4)); g.instanceCount = W.length; drifts.name = 'alpine:drifts'; drifts.frustumCulled = false; drifts.renderOrder = -8.5; /* before the skin: that writes its depth, and would cut them */ group.add(drifts); }
  return { group, triangles: N0.start[WEDGES] / 3 + N0.core.index.count / 3 + list.length * 2, puffs: list.length, update(eye, t) { const k = 1 / TILE, w = 1 / WIDE; own.uT.value = t; own.drift.value.set((0.34 * t * k) % 1, (-0.12 * t * k) % 1, (-0.22 * t * w) % 1, (0.3 * t * w) % 1);
    own.deep.value.w = sm(M.at + 0.4, M.at + 5, eye.y); sea.visible = puffs.visible = own.deep.value.w > 0.01; if (puffs.visible) sort(eye.x, eye.z); veil.visible = eye.y < M.at + 9 * M.high; drifts.visible = eye.y < M.at + 14; }, dispose() { sea.geometry.dispose(); feet.geometry.dispose(); sea.material.dispose(); pg.dispose(); puffs.material.dispose(); puff.dispose(); veil.geometry.dispose(); veil.material.dispose(); drifts.geometry.dispose(); drifts.material.dispose(); lay.dispose(); tile.dispose(); } };
}
