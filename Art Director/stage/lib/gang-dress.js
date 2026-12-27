// Dressing an outlaw: which clothes, which colours and which build a man gets, and all of it sewn into one shape with one
// paint. The pieces come from the wardrobe (outlaws.glb in the game, gang-parts.js on the stage). A bag for each kind
// deals the hats, coats and scarves out in turn, so two men of one gang are never dressed alike.
//   makeBag(seed)                    deals: bag.wear(kind) gives an outfit; the same seed deals the same gang
//   dress(wardrobe, outfit, which)   'near' or 'far': the man as one geometry on the shared bones
//   outlawPaint({ sky })             his paint: the look's light in flat steps; .userData.dark = { value } turns him to one dark shape
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { V, clamp, smooth, lerp } from './gang-frame.js';
import { BONE, BIND } from './gang-rig.js';

/** What a piece of colour is part of; the wardrobe keeps the number, the outfit says the colour. */
export const SLOTS = ['skin', 'hair', 'white', 'iris', 'ink', 'socket', 'coat', 'lapel', 'lining', 'shirt', 'vest', 'trousers', 'leather', 'dark', 'boot', 'brass', 'steel', 'hat', 'band', 'scarf', 'blanket', 'stripe', 'lip', 'wood'];

const RED = '#69262a';
const COATS = [ // coat, lapel, lining
  ['#6a543f', '#4d3a2d', '#46343a'], ['#44424c', '#2f2d36', '#4a3a34'], ['#6d4632', '#4b2e22', '#3d3236'], ['#5b5b4b', '#403f34', '#40363a'], ['#84705a', '#5e4c3a', '#4c3a38'], ['#50575f', '#373d45', '#46343a'], ['#39302f', '#262022', '#4e3a30'],
];
const HATS = [['#4c3c32', '#6e5c44'], ['#2e2a2e', '#5a4a3a'], ['#7a6750', '#3a2a22'], ['#5a5450', '#2c2624'], ['#5b3c2a', '#2a1e1a'], ['#8c7c62', '#4d3226']];
const VESTS = ['#4a5264', '#4c3236', '#5a5338', '#33323a', '#6b583a', '#50443a'], SHIRTS = ['#a39a88', '#6c7d8a', '#8a8580', '#96794f', '#a08474', '#74786a'], TROUSERS = ['#4c4a50', '#5a4a3a', '#3a4454', '#75654c', '#3a3432'], BOOTS = ['#3d2a22', '#2a2224', '#573a28'];
const SCARVES = [RED, '#8a6430', RED, '#3c5666', RED, '#a0967f', RED, '#2f2a2e'], SKINS = ['#88705f', '#9a7c68', '#755845', '#7f6450', '#5c4436', '#a08672'], HAIR = ['#33261f', '#4a3426', '#6f4a2c', '#211b1c', '#77706a', '#6a3c22'], IRIS = ['#5f6d6c', '#4b6474', '#4a3a2a'];
const BLANKETS = [['#7d6c50', RED], ['#4c5a56', '#a08e6a'], ['#5e3c34', '#a39a88'], ['#8e8068', '#3b4a58']];

// The kinds are told apart by the shape first: the gunman's long coat and wide hat, the rifleman tall and lean with his
// cartridges across the chest, the shotgunner broad under a blanket or a short coat.
// Their heights differ by little: every head must lie in the game's head zone (1.45 to 1.76 m), or a good shot goes over it.
export const KINDS = {
  gunman: { gun: 'six-shooter', tall: [0.97, 1.02], girth: [0.95, 1.05], belly: [0, 0.2], over: ['duster', 'jacket', 'duster', 'vest', 'duster', 'jacket'], hats: ['wide', 'slouch', 'tall', 'wide', 'bowler', 'slouch'], legs: ['boots', 'boots', 'long'], face: ['mask', 'mask', 'moustache', 'mask', 'bare', 'mask', 'beard'], extra: [] },
  rifleman: { gun: 'rifle', tall: [1.0, 1.025], girth: [0.88, 0.95], belly: [0, 0], over: ['vest', 'shirt', 'jacket', 'vest', 'shirt'], hats: ['peak', 'tall', 'wide', 'peak', 'slouch'], legs: ['boots', 'long', 'boots'], face: ['bare', 'mask', 'moustache', 'mask', 'beard'], extra: ['bandolier'] },
  shotgunner: { gun: 'sawn-off', tall: [0.985, 1.01], girth: [1.12, 1.20], belly: [0.5, 1], over: ['poncho', 'jacket', 'poncho', 'vest'], hats: ['bowler', 'slouch', 'wide', 'bowler', 'tall'], legs: ['long', 'boots'], face: ['beard', 'mask', 'moustache', 'beard', 'mask'], extra: ['chaps', null, 'chaps'] },
};

const hashOf = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const random = (seed) => { let a = hashOf(seed); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export function makeBag(seed = 1) {
  const R = random('bag' + seed), decks = {};
  const deal = (name, list) => { let d = decks[name]; if (!d || !d.left.length) { const left = list.map((_, i) => i); for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [left[i], left[j]] = [left[j], left[i]]; } if (d && left.length > 1 && list[left.at(-1)] === d.last) left.unshift(left.pop()); d = decks[name] = { left, last: d?.last }; } const v = list[d.left.pop()]; d.last = v; return v; };
  const between = ([a, b]) => lerp(a, b, R());
  let jail = 0;
  return { wear(kind) {
    if (kind === 'prisoner') return jailbird(++jail);
    const K = KINDS[kind] ?? KINDS.gunman, over = deal(kind + 'over', K.over), hat = deal(kind + 'hat', K.hats), face = deal(kind + 'face', K.face), legs = deal(kind + 'legs', K.legs), extra = K.extra.length ? deal(kind + 'extra', K.extra) : null;
    const [coat, lapel, lining] = deal('coat', COATS), [hatC, band] = deal('hatC', HATS), [blanket, stripe] = deal('blanket', BLANKETS), hair = deal('hair', HAIR), shirt = deal('shirt', SHIRTS), long = R() < 0.35;
    const parts = ['neck', legs === 'long' ? 'legs-long' : 'legs-boots', 'hat-' + hat, long ? 'hair-long' : 'hair-short', R() < 0.4 ? 'face-lean' : 'face-broad', 'hand-gun', K.gun === 'six-shooter' ? 'hand-loose' : 'hand-grip'];
    if (over === 'duster' || over === 'jacket') parts.push('front', over, 'sleeves-coat'); else if (over === 'poncho') parts.push('shirt', 'poncho', 'sleeves-shirt'); else parts.push(over, R() < 0.5 ? 'sleeves-rolled' : 'sleeves-shirt');
    if (over !== 'poncho') parts.push('belt'); if (K.gun === 'six-shooter' && over !== 'poncho') parts.push('holster');
    if (extra && !(extra === 'bandolier' && over === 'poncho')) parts.push(extra);
    parts.push(face === 'mask' ? 'mask' : 'scarf'); if (face === 'moustache' || face === 'beard') parts.push(face);
    return { kind, gun: K.gun, parts, tall: between(K.tall), girth: between(K.girth), belly: between(K.belly), tilt: (R() - 0.5) * 8, side: R() < 0.5 ? -1 : 1, name: [over, hat, face, legs].join(' '),
      colours: { skin: deal('skin', SKINS), hair, white: '#b9b5a8', iris: deal('iris', IRIS), ink: '#1d1618', socket: '#5a4540', coat, lapel, lining, shirt, vest: deal('vest', VESTS), trousers: deal('trousers', TROUSERS), leather: '#5c3826', dark: '#38241b', boot: deal('boot', BOOTS), brass: '#a8843f', steel: '#8a9099', hat: hatC, band, scarf: deal('scarf', SCARVES), blanket, stripe, lip: '#6f4c46', wood: '#5a3320' } };
  } };
}

/** A man behind bars: stripes, no gun, no belt, bareheaded or in a cap. He is dealt apart, so the gang stays the same with him or without. */
function jailbird(n) {
  const R = random('jail' + n), one = (l) => l[(n * 7 + Math.floor(R() * 3)) % l.length], face = ['beard', 'bare', 'moustache', 'bare', 'beard'][n % 5], cap = n % 3 === 0, parts = ['neck', 'legs-jail', 'shirt-jail', 'sleeves-jail', cap ? 'cap-jail' : 'crown', n % 2 ? 'hair-short' : 'hair-long', n % 2 ? 'face-lean' : 'face-broad', 'hand-open', 'hand-loose']; if (face !== 'bare') parts.push(face);
  return { kind: 'prisoner', gun: null, hat: cap, parts, tall: lerp(0.97, 1.02, R()), girth: lerp(0.9, 1.08, R()), belly: R() * 0.4, tilt: 0, side: 1, name: 'prisoner ' + n, colours: { skin: one(SKINS), hair: one(HAIR), white: '#b9b5a8', iris: one(IRIS), ink: '#1d1618', socket: '#5a4540', shirt: '#b3a98f', stripe: '#3c4350', trousers: '#b3a98f', leather: '#5c3826', dark: '#38241b', boot: '#3a2c26', brass: '#a8843f', steel: '#8a9099', lip: '#6f4c46', wood: '#5a3320', coat: '#3c4350', lapel: '#3c4350', lining: '#3c4350', vest: '#3c4350', hat: '#3c4350', band: '#b3a98f', scarf: '#b3a98f', blanket: '#b3a98f' } };
}

const C = new THREE.Color(), GIRTH = new Set(['hips', 'chest', 'coat0', 'coat1', 'coat2', 'coat3', 'hem0', 'hem1', 'hem2', 'hem3'].map((b) => BONE[b])), LIMB = new Map(['upperL', 'upperR', 'foreL', 'foreR', 'thighL', 'thighR', 'shinL', 'shinR'].map((b) => [BONE[b], BIND.F[b]]));
/** All the pieces of an outfit as one geometry. colour: four numbers, the last one 1 where it is skin. */
export function dress(wardrobe, w, which = 'near') {
  const list = w.parts.map((n) => { const p = wardrobe[n]; if (!p) throw new Error('no piece ' + n); return p[which] ?? p.near; }), n = list.reduce((s, g) => s + g.attributes.position.count, 0);
  const pos = new Float32Array(n * 3), col = new Uint16Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), lin = SLOTS.map((s) => { C.set(w.colours[s] ?? '#ff00ff'); return [C.r, C.g, C.b]; }), p = V(), q = V(), ax = V();
  let k = 0;
  for (const g of list) {
    const P = g.attributes.position, K = g.attributes.color, S = g.attributes.skinIndex, W = g.attributes.skinWeight;
    for (let i = 0; i < P.count; i++, k++) {
      p.fromBufferAttribute(P, i); q.set(0, 0, 0);
      for (let j = 0; j < 4; j++) { // his build: wider round the middle of the body and round each limb
        const s = W.getComponent(i, j), b = S.getComponent(i, j); if (s <= 0) continue; if (GIRTH.has(b)) { const m = w.girth - 1; q.x += s * p.x * m; q.z += s * (p.z + 0.01) * (m * 0.9 + 0.17 * w.belly * smooth(p.y, 1.36, 1.12) * smooth(p.y, 0.80, 0.98) * (p.z > 0 ? 1 : 0)); } else if (LIMB.has(b)) { const f = LIMB.get(b); ax.set(0, 1, 0).applyQuaternion(f.q); const d = p.clone().sub(f.o), t = d.dot(ax); d.addScaledVector(ax, -t); q.addScaledVector(d, s * (w.girth - 1) * 0.8); }
      }
      p.add(q); pos.set([p.x, p.y, p.z], k * 3);
      const slot = Math.round(K.getX(i) * 255), tone = K.getY(i) * 2, c = lin[slot]; for (let j = 0; j < 3; j++) col[k * 4 + j] = Math.round(clamp(c[j] * tone) * 65535); col[k * 4 + 3] = K.getZ(i) > 0.5 ? 65535 : 0;
      let sum = 0; for (let j = 0; j < 4; j++) { si[k * 4 + j] = S.getComponent(i, j); const b = j < 3 ? Math.round(W.getComponent(i, j) * 255) : 255 - sum; sw[k * 4 + j] = Math.max(0, b); sum += b; } if (sum !== 255) sw[k * 4] += 255 - sum;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeVertexNormals();
  g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  g.boundingSphere = new THREE.Sphere(V(0, 0.95, 0), 1.7); return g;
}

// ------------------------------------------------------------------------------------------------------- the paint
export const STEPS = {
  skin: { deep: '#4a4260', shade: '#6a5a72', open: '#877580', half: '#b9a39e', lit: '#f2eeec' },
  cloth: { deep: '#3a4560', shade: '#566482', open: '#758298', half: '#a8a2a6', lit: '#fdf6ee' },
};
/** three.js's own light loop with the shadow kept as a number (gCast). Read when it is first needed, so the game's air (the shade of clouds, assets/look/air.js) is in it. */
let begun = null;
const begin = () => {
  if (begun) return begun; const C = THREE.ShaderChunk.lights_fragment_begin;
  begun = C.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[\s\S]*?: 1\.0);/, 'gCast = $1;').replace('directLight.color *= airShade( cameraPosition + vAirWay );', 'gCast *= airShade( cameraPosition + vAirWay );').replace('reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * (', 'reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * gCast * 1.6 * (');
  if (begun === C) console.error('outlaws: three.js has changed its light loop'); return begun;
};
/**
 * Hard planes in flat steps of light. A shadow cast on him is a colour too, and his shade has planes of its own, from a
 * second soft light out of the open sky. sky: { value } 0..1, how much open sky is over him (the game's roof number).
 * floor: nothing of him is drawn under the ground he lies on.
 */
export function outlawPaint({ sky = { value: 1 }, map = null, flat = true, name = 'outlaw' } = {}) {
  const m = new THREE.MeshToonMaterial({ name, color: '#ffffff', map, vertexColors: true });
  const u = { uAt: { value: new THREE.Vector2(0.04, 0.42) }, uSkyWay: { value: V(0.45, 0.62, 0.64).normalize() }, uSkyOver: sky, uDark: { value: 0 }, uDarkInk: { value: new THREE.Color('#1d1210') }, uFloor: { value: -1e3 } };
  for (const k of ['deep', 'shade', 'open', 'half', 'lit']) { u['s_' + k] = { value: new THREE.Color(STEPS.skin[k]) }; u['c_' + k] = { value: new THREE.Color(STEPS.cloth[k]) }; }
  m.userData = { dark: u.uDark, ink: u.uDarkInk, floor: u.uFloor };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uFloor;').replace('#include <skinning_vertex>', `#include <skinning_vertex>\n#ifdef USE_SKINNING\n\tif ( abs( skinIndex.x - ${BONE.hat}.0 ) > 0.5 ) transformed.y = max( transformed.y, uFloor + 0.004 );\n#endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <gradientmap_pars_fragment>', `
uniform vec3 s_deep, s_shade, s_open, s_half, s_lit, c_deep, c_shade, c_open, c_half, c_lit, uSkyWay, uDarkInk; uniform vec2 uAt; uniform float uSkyOver, uDark;
float gCast = 1.0;
float firm( float e, float x ) { float w = fwidth( x ) * 0.7 + 0.006; return smoothstep( e - w, e + w, x ); }
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float d = dot( normal, lightDirection ), f = step( 0.5, vColor.a );
	float k = dot( normal, normalize( ( viewMatrix * vec4( uSkyWay, 0.0 ) ).xyz ) );
	vec3 shade = mix( mix( c_deep, s_deep, f ), mix( mix( c_shade, s_shade, f ), mix( c_open, s_open, f ), firm( 0.62, k ) ), firm( 0.05, k ) ) * mix( 0.55, 1.0, uSkyOver );
	float inLight = smoothstep( 0.35, 0.65, gCast );
	vec3 light = mix( mix( c_half, s_half, f ), mix( c_lit, s_lit, f ), firm( uAt.y, d ) );
	return mix( shade, light, firm( uAt.x, d ) * inLight );
}`)
      .replace('#include <lights_fragment_begin>', begin())
      .replace('#include <opaque_fragment>', '{ vec3 L = outgoingLight / max( diffuseColor.rgb, vec3( 0.004 ) ); float m = max( L.r, max( L.g, L.b ) ); if ( m > 1.5 ) outgoingLight *= ( 1.5 + ( m - 1.5 ) / ( 1.0 + ( m - 1.5 ) * 1.2 ) ) / m; } // close to a fire he does not burn away to white\noutgoingLight += vColor.rgb * 1.7 * step( 0.12, vColor.a ) * step( vColor.a, 0.4 ); // a flame, a lantern\'s glass\noutgoingLight = mix( outgoingLight, uDarkInk, uDark );\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'outlaws' + (map ? '-map' : '');
  return m;
}
