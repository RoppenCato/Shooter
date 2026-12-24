// What colour a horse is and what he wears: the coats of 1880 (bay, chestnut, black, grey, buckskin, palomino, dun, pinto),
// dealt like cards so no two at a rail are alike, and the one paint for all of him. His hide's marks (dark legs, white
// socks, a blaze, patches, dapples) are worked out in the paint from where a place was when he was built, so every horse
// has his own and none needs a picture.
//   const deal = makeDeal(seed); deal(id, want) -> { coat, wears: [pieces], colours: { slot: colour }, marks, build }
//   dressHorse(pieces, w, 'near' | 'far') -> one shape      horsePaint({ sky }) -> its material     setMarks(material, w)
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';

export const SLOTS = ['hide', 'hoof', 'hair', 'dark', 'eye', 'glint', 'inner', 'stroke', 'leather', 'leather2', 'cloth', 'stripe', 'stripe2', 'iron', 'brass', 'rope', 'wood', 'canvas'];
/** hide, the points (legs and nose), hair, and how high the dark goes on the legs. */
export const COATS = {
  bay: { hide: '#653b27', point: '#2c1e1c', hair: '#241a1a', legs: 0.62, nose: 1, often: 2, kin: 'dark' }, darkbay: { hide: '#4e2c20', point: '#231a1c', hair: '#1f181b', legs: 0.66, nose: 1, often: 2, kin: 'dark' },
  chestnut: { hide: '#5f4335', point: '#4e3529', hair: '#6d4d3c', legs: 0, nose: 0.4, kin: 'red', often: 2 }, sorrel: { hide: '#775845', point: '#634838', hair: '#c4ab8a', legs: 0, nose: 0.3, kin: 'red', often: 1 },
  black: { hide: '#3a3238', point: '#29242b', hair: '#231f27', legs: 0.7, nose: 0.6, kin: 'dark', often: 1 }, buckskin: { hide: '#b98f58', point: '#33251f', hair: '#2a2020', legs: 0.60, nose: 1, kin: 'pale', often: 1 },
  palomino: { hide: '#bd9358', point: '#a67e4a', hair: '#d6c5a4', legs: 0, nose: 0.3, kin: 'pale', often: 1 }, grey: { hide: '#a19c9a', point: '#625f69', hair: '#c4beb6', legs: 0.55, nose: 1, dapple: 1, kin: 'grey', often: 1 }, dun: { hide: '#b08a5e', point: '#4a3529', hair: '#3a2b25', legs: 0.58, nose: 1, stripe: 1, kin: 'pale', often: 1 },
};
const WHITE = '#d8cbb8', LEATHER = [['#6f4328', '#3e261c'], ['#573322', '#33201a'], ['#82552f', '#4c2f1f'], ['#432a20', '#2a1c19']], CLOTH = [['#2f6d72', '#e3cfa0', '#d9952f'], ['#d8c090', '#2f5f68', '#a8622c'], ['#c88a34', '#23454f', '#ead9b2'], ['#5a6b3c', '#e0cb98', '#c88a34'], ['#33485e', '#d9b56a', '#e6d8b8'], ['#a9a08c', '#4a3a30', '#2f6d72']];
export function random(key) { let h = 1779033703; for (const c of String(key)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

export function makeDeal(seed = 1) {
  const R = random('horses' + seed), bags = {}; const draw = (name, list) => { if (!bags[name]?.length) { bags[name] = [...list]; for (let i = bags[name].length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [bags[name][i], bags[name][j]] = [bags[name][j], bags[name][i]]; } } return bags[name].pop(); };
  const coats = Object.entries(COATS).flatMap(([n, c]) => Array(c.often).fill(n)); let last = '';
  /** want: { saddled (yes unless false), coat?, wears? } */
  return function deal(id, want = {}) {
    let coat = want.coat; if (!coat) for (let k = 0; k < 6; k++) { coat = draw('coat', coats); if (COATS[coat].kin !== last || k === 5) break; bags.coat.unshift(coat); } last = COATS[coat].kin; const C = COATS[coat], r = random('horse' + seed + '/' + id), some = (p) => r() < p, saddled = want.saddled !== false;
    const l = draw('leather', LEATHER), c = draw('cloth', CLOTH), socks = [0, 0, 0, 0].map(() => (some(0.42) ? [0.16, 0.24, 0.34, 0.46][Math.floor(r() * 4)] : 0)), blaze = draw('face', ['blaze', 'star', 'none', 'strip', 'none', 'bald', 'star', 'blaze']), pinto = want.pinto ?? (coat === 'grey' ? 0 : draw('pinto', [1, 0, 0, 0, 1, 0])), hair = pinto && some(0.4) ? WHITE : C.hair;
    const wears = want.wears ?? ['horse', draw('mane', ['mane', 'mane', 'mane-left', 'mane-long', 'mane', 'mane-roached']), 'tail', ...(saddled ? ['blanket', 'saddle', 'bridle', ...draw('load', [['bedroll'], ['bedroll', 'bags'], ['rifle', 'bedroll'], ['lariat'], ['bags', 'rifle', 'lariat'], ['canteen', 'bedroll', 'bags'], ['rifle', 'canteen'], ['lariat', 'bedroll']])] : ['halter'])];
    const patches = pinto ? [[0.2, 1.30, 0.34, 0.24], [0.25, 1.02, 0.05, 0.19], [-0.25, 1.22, 0.05, 0.27], [-0.2, 0.95, 0.45, 0.17], [0.1, 1.42, -0.52, 0.25], [-0.2, 1.05, -0.62, 0.22], [0.1, 1.30, 0.92, 0.17], [-0.12, 1.10, 0.66, 0.16]].map(([x, y, z, k]) => [x + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.16, z + (r() - 0.5) * 0.22, k * (0.75 + 0.5 * r())]) : [];
    return { id, coat, wears, saddled, build: 0.95 + 0.09 * r(), marks: { point: C.point, legs: C.legs, nose: C.nose, socks: pinto ? socks.map((s) => Math.max(s, 0.40)) : coat === 'grey' ? [0, 0, 0, 0] : socks, blaze, patches, dapple: C.dapple ?? 0, stripe: C.stripe ?? 0, seed: r() * 10 },
      colours: { hide: C.hide, hoof: some(0.5) ? '#4a4038' : '#8c7355', hair, dark: '#1d1618', eye: '#1a1210', glint: '#ffffff', inner: '#6e4a3e', stroke: C.hide, leather: l[0], leather2: l[1], cloth: c[0], stripe: c[1], stripe2: c[2], iron: '#4b4f58', brass: '#c79a45', rope: '#c4a46c', wood: '#5a3a26', canvas: '#b9a47c' } };
  };
}

const C = new THREE.Color();
/** The hide without what the blanket hides. */
function under(g, hidden) {
  if (!g || !hidden) return g; if (g.userData.under) return g.userData.under; const P = g.attributes.position, keep = [], inn = (i) => { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); return z > -0.335 && z < 0.372 && y > 1.13 && Math.abs(Math.atan2(x, y - 1.13)) < 1.12; };
  for (let i = 0; i < P.count; i += 3) if (!(inn(i) && inn(i + 1) && inn(i + 2))) keep.push(i, i + 1, i + 2);
  const o = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) { const k = a.itemSize, A = new a.array.constructor(keep.length * k); keep.forEach((i, j) => { for (let q = 0; q < k; q++) A[j * k + q] = a.array[i * k + q]; }); o.setAttribute(n, new THREE.BufferAttribute(A, k, a.normalized)); } return (g.userData.under = o);
}
/** All his pieces as one shape, with their colours. Hide and strokes keep a mark of their own: the paint colours them. */
export function dressHorse(pieces, w, which = 'near') {
  const list = w.wears.map((n) => under(pieces[n]?.[which], n === 'horse' && w.wears.includes('blanket'))).filter(Boolean), n = list.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Uint16Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), lin = SLOTS.map((s) => { C.set(w.colours[s] ?? '#ff00ff'); return [C.r, C.g, C.b]; }); let k = 0;
  for (const g of list) { const { position: P, normal: N, color: K, skinIndex: S, skinWeight: W } = g.attributes; for (let i = 0; i < P.count; i++, k++) {
    for (let j = 0; j < 3; j++) { pos[k * 3 + j] = P.getComponent(i, j); nor[k * 3 + j] = N.getComponent(i, j); } const slot = Math.round(K.getX(i) * 255), tone = K.getY(i) * 2, c = lin[slot]; for (let j = 0; j < 3; j++) col[k * 4 + j] = Math.round(Math.min(1, slot === 0 ? tone * 0.5 : c[j] * tone) * 65535); col[k * 4 + 3] = SLOTS[slot] === 'hide' ? 65535 : SLOTS[slot] === 'stroke' ? 43690 : SLOTS[slot] === 'glint' ? 21845 : 0;
    let sum = 0; for (let j = 0; j < 4; j++) { si[k * 4 + j] = S.getComponent(i, j); const b = Math.round(W.getComponent(i, j) * 255); sw[k * 4 + j] = b; sum += b; } sw[k * 4] += 255 - sum; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.0, 0.1), 1.9); return g;
}

/** The light in flat steps, the same as the men have it (outlaws: gang-dress.js), with a step more for the shine of a coat. */
export const STEPS = { hide: { deep: '#3b3a58', shade: '#5a5670', open: '#7c7684', half: '#b3a39c', lit: '#f6eee2' }, cloth: { deep: '#3a4560', shade: '#566482', open: '#758298', half: '#a8a2a6', lit: '#fdf6ee' } };
const begin = THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[\s\S]*?: 1\.0);/, 'gCast = $1;');
if (begin === THREE.ShaderChunk.lights_fragment_begin) console.error('horses: three.js has changed its light loop');
export function horsePaint({ sky = { value: 1 } } = {}) {
  const m = new THREE.MeshToonMaterial({ name: 'horse', color: '#ffffff', vertexColors: true }), col = (c) => ({ value: new THREE.Color(c) });
  const u = { uAt: { value: new THREE.Vector2(0.03, 0.44) }, uSkyWay: { value: new THREE.Vector3(0.45, 0.62, 0.64).normalize() }, uSkyOver: sky, uHide: col('#8a4622'), uPoint: col('#2c1e1c'), uWhite: col(WHITE), uLegs: { value: 0.6 }, uNose: { value: 1 }, uSocks: { value: new THREE.Vector4() }, uFace: { value: new THREE.Vector3(0, 0, 0) }, uPatch: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uDapple: { value: 0 }, uBack: { value: 0 }, uSeed: { value: 0 }, uShine: { value: 0.16 } };
  for (const k of ['deep', 'shade', 'open', 'half', 'lit']) { u['s_' + k] = col(STEPS.hide[k]); u['c_' + k] = col(STEPS.cloth[k]); } m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest, vEye;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;').replace('#include <project_vertex>', '#include <project_vertex>\nvEye = - mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <gradientmap_pars_fragment>', `
uniform vec3 s_deep, s_shade, s_open, s_half, s_lit, c_deep, c_shade, c_open, c_half, c_lit, uSkyWay, uHide, uPoint, uWhite, uFace; uniform vec2 uAt; uniform vec4 uSocks, uPatch[ 8 ]; uniform float uSkyOver, uLegs, uNose, uDapple, uBack, uSeed, uShine;
varying vec3 vRest, vEye; float gCast = 1.0;
float firm( float e, float x ) { float w = fwidth( x ) * 0.7 + 0.0008; return smoothstep( e - w, e + w, x ); }
float edgy( vec3 p ) { return sin( p.z * 23.0 + p.x * 17.0 + uSeed ) * 0.5 + sin( p.y * 29.0 - p.x * 21.0 + uSeed * 1.7 ) * 0.3 + sin( ( p.y + p.z ) * 61.0 + uSeed * 2.3 ) * 0.2; }
vec3 coat( vec3 p ) {
	float e = edgy( p ), a = atan( p.x - sign( p.x ) * 0.117, p.z - ( p.z > 0.0 ? 0.45 : -0.71 ) ), jag = sin( a * 5.0 + uSeed ) * 0.5 + sin( a * 11.0 + uSeed * 3.0 ) * 0.5;
	vec2 h = p.yz - vec2( 1.765, 1.055 ); float u = -h.x * 0.766 + h.y * 0.643, v = h.x * 0.643 + h.y * 0.766; bool head = p.z > 0.86 && p.y > 1.12 && u > -0.03;
	vec3 c = uHide; float leg = p.y < 0.86 ? 1.0 : 0.0;
	if ( uDapple > 0.0 && p.y > 0.7 ) { vec2 q = vec2( p.z, p.y * 1.05 ) * 11.5, g = floor( q ); float d = 9.0; for ( int i = -1; i < 2; i ++ ) for ( int j = -1; j < 2; j ++ ) { vec2 o = g + vec2( float( i ), float( j ) ), r = fract( sin( vec2( dot( o, vec2( 12.7, 31.1 ) ), dot( o, vec2( 26.9, 18.3 ) ) ) ) * 43758.5 ); d = min( d, length( q - o - 0.2 - 0.6 * r ) - 0.16 * r.x ); }
		float where = smoothstep( 0.45, 0.0, abs( p.y - 1.12 ) - 0.12 ) * ( head ? 0.0 : 1.0 ); c = mix( c * vec3( 0.80, 0.81, 0.86 ), c * 1.10, firm( 0.0, 0.36 * where + 0.04 - d ) ); }
	if ( uBack > 0.0 ) c = mix( c, uPoint, firm( 0.0, 0.022 + 0.006 * e - abs( p.x ) ) * step( 1.36, p.y ) * step( p.z, 0.45 ) ); // the dun's dark line along the back
	float hi = uLegs + ( p.z < 0.0 ? 0.05 : 0.0 ); if ( uLegs > 0.0 ) { c = mix( c, mix( uHide, uPoint, 0.55 ), firm( 0.0, hi + 0.09 + 0.045 * jag - p.y ) ); c = mix( c, uPoint, firm( 0.0, hi + 0.035 * jag - p.y ) ); }
	if ( head ) { float n = u - 0.435 - 0.10 * smoothstep( -0.02, -0.12, v ) * 0.4 + 0.012 * e; c = mix( c, mix( uHide, uPoint, 0.5 * uNose ), firm( 0.0, n ) ); c = mix( c, mix( uHide, uPoint, uNose ), firm( 0.055, n ) ); }
	for ( int i = 0; i < 8; i ++ ) if ( uPatch[ i ].w > 0.0 ) c = mix( c, uWhite, firm( 0.0, uPatch[ i ].w + 0.035 * e - length( ( p - uPatch[ i ].xyz ) * vec3( 0.75, 1.0, 0.9 ) ) ) );
	float sock = p.z > 0.0 ? ( p.x > 0.0 ? uSocks.x : uSocks.y ) : ( p.x > 0.0 ? uSocks.z : uSocks.w ); if ( sock > 0.0 ) c = mix( c, uWhite, firm( 0.0, sock + 0.022 * jag - p.y ) );
	if ( head && uFace.x > 0.0 ) { float w = uFace.x * ( 0.75 + 0.25 * sin( u * 11.0 + uSeed ) ) + 0.004 * e, on = min( u - uFace.y, uFace.z - u ); c = mix( c, uWhite, firm( 0.0, min( w * smoothstep( -0.001, 0.05, on ) - abs( p.x ), v + 0.045 ) ) ); }
	return c;
}
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float d = dot( normal, lightDirection ), f = step( 0.5, vColor.a );
	float k = dot( normal, normalize( ( viewMatrix * vec4( uSkyWay, 0.0 ) ).xyz ) );
	vec3 shade = mix( mix( c_deep, s_deep, f ), mix( mix( c_shade, s_shade, f ), mix( c_open, s_open, f ), firm( 0.62, k ) ), firm( 0.02, k ) ) * mix( 0.55, 1.0, uSkyOver );
	float inLight = smoothstep( 0.35, 0.65, gCast ), sh = f * uShine * firm( 0.955, dot( normal, normalize( lightDirection + normalize( vEye ) ) ) );
	vec3 light = mix( mix( c_half, s_half, f ), mix( c_lit, s_lit, f ), firm( uAt.y, d ) ) + sh;
	return mix( shade, light, firm( uAt.x, d ) * inLight );
}`)
      .replace('#include <color_fragment>', `
	diffuseColor.rgb = vColor.a > 0.5 ? coat( vRest ) * ( vColor.a > 0.8 ? 1.0 : 0.62 ) : vColor.rgb;`)
      .replace('#include <lights_fragment_begin>', begin)
      .replace('#include <opaque_fragment>', 'if ( vColor.a > 0.25 && vColor.a < 0.45 ) outgoingLight = vec3( 0.85, 0.88, 0.9 );\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'horses'; return m;
}
const FACES = { none: [0, 0, 0], star: [0.026, 0.10, 0.20], strip: [0.014, 0.10, 0.47], blaze: [0.034, 0.05, 0.62], bald: [0.066, 0.03, 0.70] };
export function setMarks(m, w) { const u = m.userData.u, k = w.marks; u.uHide.value.set(w.colours.hide); u.uPoint.value.set(k.point); u.uLegs.value = k.legs; u.uNose.value = k.nose; u.uSocks.value.set(...k.socks); u.uFace.value.set(...FACES[k.blaze]); u.uPatch.value.forEach((v, i) => v.set(...(k.patches[i] ?? [0, 0, 0, 0]))); u.uDapple.value = k.dapple; u.uBack.value = k.stripe; u.uSeed.value = k.seed; return m; }
