// The sun coming in: a beam of lit dust behind every window and open door the sun stands on. Virgil, AD, 2026-12-26.
//   const beams = makeBeams();  scene.add(beams.mesh)
//   beams.build(level, { sun, def, ray, sky })    sun: the way to it. ray(x, y, z, dx, dy, dz, far): metres to the first thing that never moves, or Infinity.
//                                                 sky(x, y, z): how much sky a place sees, 0 to 1
//   beams.update(dt, doorOpen, eye, out)          doorOpen(i): is the level's door i open now
// One draw for all of them. A beam is the opening pushed along the light until it meets the floor: a slanted box. The shader asks how
// many metres of that box the eye looks through, so a beam is thick where it is deep and has the window's own firm edges.
import { AIR } from './air.js';
import { AdditiveBlending, BoxGeometry, Color, FrontSide, InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial, Vector3 } from 'three';

const VERT = `attribute vec4 beam; varying vec3 vP; varying vec3 vW; flat varying vec3 vE; flat varying vec4 vB;
void main() { vP = position + 0.5; vec4 w = instanceMatrix * vec4( vP, 1.0 ); vW = w.xyz; vE = ( inverse( instanceMatrix ) * vec4( cameraPosition, 1.0 ) ).xyz; vB = beam; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = `precision highp float; varying vec3 vP; varying vec3 vW; flat varying vec3 vE; flat varying vec4 vB; uniform vec3 uColor, uSun; uniform float uTime; uniform vec4 airU[ 6 ];
void main() {
  vec3 d = vP - vE, way = vW - cameraPosition; d += step( abs( d ), vec3( 1e-5 ) ) * 1e-5; vec3 a = - vE / d, b = ( 1.0 - vE ) / d, lo = min( a, b ), hi = max( a, b );
  float t0 = max( max( lo.x, lo.y ), max( lo.z, 0.0 ) ), t1 = min( hi.x, min( hi.y, hi.z ) );
  if ( way.y < 0.0 && cameraPosition.y > vB.y ) t1 = min( t1, ( vB.y - cameraPosition.y ) / way.y ); // not through the floor
  float m = length( way ), deep = max( t1 - t0, 0.0 ) * m; vec3 q = vE + d * mix( t0, t1, 0.5 );
  float bars = vB.z > 0.5 ? 1.0 - 0.35 * ( 1.0 - smoothstep( 0.02, 0.05, abs( q.x - 0.5 ) ) ) : 1.0; // the window's cross
  float streak = 0.86 + 0.14 * sin( q.x * 23.0 + sin( q.y * 9.0 + uTime * 0.13 ) * 1.4 );
  float see = 0.55 + 0.9 * pow( max( dot( way / m, uSun ), 0.0 ), 2.0 );
  float k = ( 1.0 - exp( - deep * 1.1 ) ) * mix( 1.0, 0.3, smoothstep( 0.0, 1.0, q.z ) ) * bars * streak * see * vB.x * smoothstep( 0.05, 0.6, t0 * m );
  if ( airU[ 5 ].z > 0.5 ) { // seen through a sea of cloud (air.js, "deep") it is lost as the houses are
    float r = airU[ 4 ].x, y0 = cameraPosition.y - airU[ 4 ].y, y1 = y0 + way.y, a = min( y1, 0.0 ) - min( y0, 0.0 ) + ( exp( - r * max( y0, 0.0 ) ) - exp( - r * max( y1, 0.0 ) ) ) / r; k *= exp( - airU[ 3 ].w * m * a / ( abs( way.y ) > 0.05 ? way.y : 0.05 ) );
  }
  gl_FragColor = vec4( uColor * k, 1.0 );
}`;
const MAX = 160;

export function makeBeams() {
  const box = new BoxGeometry(1, 1, 1), data = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4), uniforms = { uColor: { value: new Color() }, uSun: { value: new Vector3() }, uTime: { value: 0 }, airU: { value: AIR } }; box.setAttribute('beam', data);
  const mesh = new InstancedMesh(box, new ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending, side: FrontSide, fog: false }), MAX);
  mesh.name = 'beams'; mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.castShadow = mesh.receiveShadow = false;
  let list = []; const M = new Matrix4(), U = new Vector3(), V = new Vector3(), W = new Vector3();
  return {
    mesh, get list() { return list; },
    build(level, { sun, def, ray, sky }) {
      list = []; const b = def.air?.beams ?? {}; uniforms.uColor.value.set(b.color ?? def.sun.color).multiplyScalar(b.power ?? 0); uniforms.uSun.value.copy(sun); mesh.visible = (b.power ?? 0) > 0; if (!mesh.visible) { mesh.count = 0; return; }
      const holes = level.things.filter((p) => p.kind === 'pane').map((p) => { const alongX = p.w > p.d; return { alongX, x: p.x, z: p.z, w: alongX ? p.w : p.d, y0: p.y, y1: p.y + p.h, door: -1 }; });
      level.doors.forEach((d, i) => { if (!d.flat && d.kind !== 'bars') holes.push({ alongX: d.alongX, x: (d.x0 + d.x1) / 2, z: (d.z0 + d.z1) / 2, w: d.width, y0: d.y0, y1: d.y1, door: i, much: d.beam }); });
      for (const h of holes) {
        const face = h.alongX ? sun.z : sun.x, s = Math.sign(face); if (Math.abs(face) < 0.1 || list.length >= MAX) continue;
        const nx = h.alongX ? 0 : s, nz = h.alongX ? s : 0, ux = h.alongX ? 1 : 0, uz = h.alongX ? 0 : 1, my = (h.y0 + h.y1) / 2;
        if (sky(h.x - nx * 0.9, my, h.z - nz * 0.9) > 0.45) continue; // no room behind it
        // Which part of the opening the sun reaches: a porch's roof keeps it off the upper part, a house across the street off all of it.
        let lo = 9, hi = -1, far = 0; const N = 7, seen = (u, y) => ray(h.x + ux * u + nx * 0.25, y, h.z + uz * u + nz * 0.25, sun.x, sun.y, sun.z, 140) === Infinity;
        for (let k = 0; k < N; k++) { const y = h.y0 + ((k + 0.5) / N) * (h.y1 - h.y0); if ([-0.3, 0, 0.3].filter((u) => seen(u * h.w, y)).length >= 2) { lo = Math.min(lo, k); hi = Math.max(hi, k); } }
        if (hi < 0) continue; const H = h.y1 - h.y0, y0 = h.y0 + (lo / N) * H, y1 = h.y0 + ((hi + 1) / N) * H; if (y1 - y0 < 0.25) continue;
        let floor = Infinity, low = null; for (const u of [-0.35, 0, 0.35]) for (const y of [y0 + 0.1, y1 - 0.1]) { const t = ray(h.x + ux * u * h.w - nx * 0.25, y, h.z + uz * u * h.w - nz * 0.25, -sun.x, -sun.y, -sun.z, 12); far = Math.max(far, Math.min(t, 12) + 0.25); if (t < 12 && y - sun.y * t < floor) { floor = y - sun.y * t; low = [h.x + ux * u * h.w - nx * 0.25 - sun.x * (t - 0.1), h.z + uz * u * h.w - nz * 0.25 - sun.z * (t - 0.1)]; } }
        if (low) { const d = ray(low[0], floor + sun.y * 0.1, low[1], 0, -1, 0, 9); if (d < 9) floor += sun.y * 0.1 - d; } // it met a wall: the floor under that
        list.push({ at: [h.x - ux * h.w * 0.47, y0, h.z - uz * h.w * 0.47], u: [ux * h.w * 0.94, uz * h.w * 0.94], v: y1 - y0, far, floor: floor === Infinity ? h.y0 : floor, door: h.door, k: h.door < 0 ? 1 : 0, much: h.much ?? 1 });
      }
      list.forEach((q, i) => { U.set(q.u[0], 0, q.u[1]); V.set(0, q.v, 0); W.copy(sun).multiplyScalar(-q.far); M.makeBasis(U, V, W); M.setPosition(q.at[0], q.at[1], q.at[2]); if (M.determinant() < 0) { M.makeBasis(U.negate(), V, W); M.setPosition(q.at[0] + q.u[0], q.at[1], q.at[2] + q.u[1]); } mesh.setMatrixAt(i, M); data.setXYZW(i, q.k, q.floor + 0.02, q.door < 0 ? 1 : 0, 0); });
      mesh.count = list.length; mesh.instanceMatrix.needsUpdate = data.needsUpdate = true;
    },
    /** `sunny`: how much of the sun is out (a cloud over the house takes the beams with it). */
    update(dt, t, open, sunny = () => 1) {
      uniforms.uTime.value = t; let change = false;
      for (let i = 0; i < list.length; i++) { const q = list[i], want = q.door < 0 ? 1 : open(q.door) ? 1 : 0; if (Math.abs(q.k - want) > 0.004) q.k += (want - q.k) * Math.min(1, dt * 6); else q.k = want; const v = q.k * q.much * sunny(q.at[0], q.at[1], q.at[2]); if (Math.abs(v - data.getX(i)) > 0.004) { data.setX(i, v); change = true; } }
      if (change) data.needsUpdate = true;
    },
  };
}
