// The sea of cloud: a low net under it, and on it heaps on heaps of round balls. Each ball is one square that always looks at one and paints itself round, two triangles
// each, so its edge is never cornered however near it is. The light in three firm steps. It breathes, very slowly.                Virgil, AD, 2026-12-27.
import { TAU, sin, cos, sqrt, abs, min, max, floor, hypot, some, sm, lerp, noise } from './bits.js';
export const CLOUD = { lit: '#fff0d4', mid: '#dcdcf0', dark: '#a3b4e0', rim: '#fffaf0', low: '#b4c4ea', lowK: 0.6 };
const heap = (x, z, s) => { const u = x / s, v = z / s, xi = floor(u), zi = floor(v); let b = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = xi + i, c = zi + j, px = a + 0.2 + 0.6 * some(a * 1.3 + s, c), pz = c + 0.2 + 0.6 * some(a, c * 1.7 + s), r = 0.62 + 0.42 * some(a + 3, c + s), d2 = ((u - px) ** 2 + (v - pz) ** 2) / (r * r); if (d2 < 1) b = max(b, sqrt(1 - d2) * r); } return b; };
const SHADE = `uniform vec3 lit, mid, dark, rim, low, sunD; uniform float lowK, base;
  #include <common>
  #include <fog_pars_fragment>
  float h1( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
  float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ), k = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h1( i ), h1( i + vec2( 1.0, 0.0 ) ), k.x ), mix( h1( i + vec2( 0.0, 1.0 ) ), h1( i + vec2( 1.0, 1.0 ) ), k.x ), k.y ); }
  vec3 shade( vec3 n, vec3 p ) { float s = dot( n, sunD ) + ( n2( p.xz * 0.33 + p.y * 0.4 ) - 0.5 ) * 0.26 + ( n2( p.xz * 0.05 ) - 0.5 ) * 0.14; float lowS = smoothstep( base + 1.5, base - 6.5, p.y + ( n2( p.xz * 0.12 ) - 0.5 ) * 3.0 ); s -= 0.28 * lowS;
    float w = max( 0.03, fwidth( s ) ); vec3 c = mix( dark, mid, smoothstep( 0.10 - w, 0.10 + w, s ) ); c = mix( c, lit, smoothstep( 0.42 - w, 0.42 + w, s ) ); c = mix( c, rim, smoothstep( 0.74 - w, 0.74 + w, s ) * 0.6 ); return mix( c, low, lowK * lowS ); }`;
/** o: y the cloud's height, sun, air, mid [x, z] the town, rise(x, z) how much it piles up there, clear(x, y, z, r) false where no ball may be. */
export function cloudSea(T, o) {
  const C = { ...CLOUD, ...o.paint }, [mx, mz] = o.mid, H = (x, z) => { const d = hypot(x - mx, z - mz), far = sm(300, 900, d); return o.y - 1.6 + (o.rise?.(x, z) ?? 0) + 11 * (heap(x + 31, z, 58) - 0.6) * (0.5 + far * 2.2) + 6 * (heap(x, z + 13, 21) - 0.55); };
  const c = (h) => ({ value: new T.Color(h) }), t = { value: 0 }, u = { ...T.UniformsUtils.clone(T.UniformsLib.fog), lit: c(C.lit), mid: c(C.mid), dark: c(C.dark), rim: c(C.rim), low: c(C.low), lowK: { value: C.lowK }, base: { value: o.y }, sunD: { value: o.sun }, airU: { value: o.air }, uT: t };
  const NA = o.round ?? 72, rad = [0.1]; while (rad[rad.length - 1] < 3000) rad.push(rad[rad.length - 1] * 1.085 + 3.2); const NR = rad.length, pos = new Float32Array(NA * NR * 3), nor = new Float32Array(NA * NR * 3), idx = [];
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = ((i + (j % 2) * 0.5) / NA) * TAU, r = rad[j], x = mx + sin(a) * r, z = mz - cos(a) * r, e = max(2, r * 0.02), k = (j * NA + i) * 3; pos[k] = x; pos[k + 1] = H(x, z) - 1.2; pos[k + 2] = z; const nx = (H(x - e, z) - H(x + e, z)) / (2 * e), nz = (H(x, z - e) - H(x, z + e)) / (2 * e), l = hypot(nx, 1, nz); nor[k] = nx / l; nor[k + 1] = 1 / l; nor[k + 2] = nz / l; if (j < NR - 1) { const p = j * NA + i, q = j * NA + ((i + 1) % NA); idx.push(p, q, q + NA, p, q + NA, p + NA); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx);
  const net = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, fog: true, side: T.DoubleSide, vertexShader: `varying vec3 vN, vW;
    #include <common>
    #include <fog_pars_vertex>
    void main() { vN = normal; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `varying vec3 vN, vW; ${SHADE}
    void main() { gl_FragColor = vec4( shade( normalize( vN ), vW ), 1.0 );
    #include <fog_fragment>
    }` })); net.name = 'alpine:cloud'; net.frustumCulled = false;
  const balls = [], add = (x, y, z, r, dx, dy, dz) => { if (o.clear && !o.clear(x, y, z, r)) return false; balls.push([x, y, z, r, dx, dy, dz]); return true; };
  // parents on a loose net that widens with the distance, on each of them smaller ones, near by smaller ones again
  for (let r = 4, ring = 0; r < 1250; ring++) { const R = lerp(2.9, 4.4, sm(20, 90, r)) + max(0, r - 90) * 0.046, step = R * 1.95, n = Math.round((TAU * r) / step); for (let i = 0; i < n; i++) { const q = ((i + 0.5 * (ring % 2) + 0.55 * (some(i, ring) - 0.5)) / n) * TAU, rr = r + step * 0.5 * (some(ring, i) - 0.5), x = mx + sin(q) * rr, z = mz - cos(q) * rr, RR = R * (0.66 + 0.95 * some(i + 3, ring) ** 2.2), y = H(x, z) - RR * 0.36; if (o.open && !o.open(x, y + RR, z, RR)) continue; if (!add(x, y, z, RR, 0, 0.35, 0)) continue;
      const kids = o.lean ? (r < 160 ? 5 : 0) : r < 135 ? 8 : r < 420 ? 5 : 2; for (let k = 0; k < kids; k++) { const a = (k / kids) * TAU * 1.62 + some(i, k), e = 0.1 + 0.95 * some(k, i + ring), v = RR * (0.3 + 0.3 * some(k + 3, i)), dx = sin(a) * cos(e), dy = sin(e), dz = cos(a) * cos(e), X = x + dx * RR * 0.86, Y = y + dy * RR * 0.74, Z = z + dz * RR * 0.86; if (!add(X, Y, Z, v, dx, dy, dz) || r > 70 || o.lean) continue; for (let w = 0; w < 2; w++) { const p = TAU * some(w + k, i + 5), f = 0.25 + 1.0 * some(w, k + i), s = v * (0.34 + 0.22 * some(w + 7, k)); add(X + sin(p) * cos(f) * v * 0.86, Y + sin(f) * v * 0.8, Z + cos(p) * cos(f) * v * 0.86, s, dx, dy, dz); } } }
    r += step * 0.84; }
  balls.sort((a, b) => hypot(a[0] - mx, a[2] - mz) - hypot(b[0] - mx, b[2] - mz));
  const b = new T.InstancedBufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); b.setIndex([0, 1, 2, 0, 2, 3]); b.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(balls.flatMap((q) => q.slice(0, 4))), 4)); b.setAttribute('off', new T.InstancedBufferAttribute(new Float32Array(balls.flatMap((q) => q.slice(4))), 3)); b.instanceCount = balls.length;
  const m = new T.Mesh(b, new T.ShaderMaterial({ uniforms: u, fog: true, side: T.DoubleSide, vertexShader: `attribute vec4 at; attribute vec3 off; uniform float uT; varying vec2 vU; varying vec3 vR, vP, vC, vOff; varying float vRad;
    #include <common>
    #include <fog_pars_vertex>
    void main() { float ph = at.x * 0.13 + at.z * 0.17; vRad = at.w * ( 1.0 + 0.035 * sin( uT * 0.23 + ph * 3.0 ) ); vec3 c = at.xyz + vec3( sin( uT * 0.07 + ph ), 0.5 * sin( uT * 0.11 + ph * 1.7 ), 0.0 ) * at.w * 0.09; vC = normalize( cameraPosition - c + vec3( 0.0, 0.0, 0.0001 ) ); vR = normalize( cross( abs( vC.y ) > 0.98 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 0.0, 1.0, 0.0 ), vC ) ); vP = cross( vC, vR ); vU = position.xy; vOff = off;
      vec4 mvPosition = viewMatrix * vec4( c + ( vR * position.x + vP * position.y ) * vRad, 1.0 ); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `varying vec2 vU; varying vec3 vR, vP, vC, vOff; varying float vRad; ${SHADE}
    void main() { float d = dot( vU, vU ); if ( d > 1.0 ) discard; vec3 n = vR * vU.x + vP * vU.y + vC * sqrt( 1.0 - d ), at = cameraPosition + vAirWay + vC * vRad * sqrt( 1.0 - d ); gl_FragColor = vec4( shade( normalize( n + 0.45 * vOff ), at ), 1.0 );
    #include <fog_fragment>
    }` })); m.name = 'alpine:heaps'; m.frustumCulled = false; net.add(m); net.userData = { balls: balls.length, triangles: idx.length / 3 + balls.length * 2, time: t }; return net;
}
