// The paint of the hands and the gun: the light in a few flat steps, each step with a colour of its own, so a shadow is
// never black; firm edges between the steps, a hair soft so they do not stair; and, for metal, one flat glint.
//
//   import { stepPaint } from './steppaint.js';
//   stepPaint({ name: 'skin', color, map, vertexColors, steps: [['#241a22', 0], ...] })
//
// steps: a list of [colour, where it begins]; where: how far the surface is turned to the light, -1 (away) to 1 (straight
// at it). The colour multiplies the sun (white is the full sun). shine: { color, from }: the glint lies where the surface
// would mirror the light within `from` (0 to 1). It answers every light there is: the sun, a lamp, the flash of a shot.
// Standalone on purpose: the game may take the file as it is.   Virgil, AD, 2026-12-23.
//
// Metal mirrors the place he stands in (2026-12-28): over the land a pale sky and higher up a deeper one, a dark line where
// the land begins, then warm ground, and his own shade underneath. Flat bands with firm, hand-drawn edges that slide
// over the gun as it moves. Its colours are the scene's own hemisphere light, so it is blue at noon, cold at night and dim
// under a roof. Under ground, where there is no sky, it mirrors a room by its lamplight: the second directional light (the
// order in the game's gun scene is the sun, then the room). Which paints: MIRROR below, by the paint's name, or `shine.mirror` ({ much, tint, base }, or false).
import * as THREE from 'three';

/** The steps as a picture one point high: the way it is read is three's own (left: turned away, right: at the light). */
export function stepRamp(steps, soft = 0.012, n = 512) {
  const d = new Uint8Array(n * 4), col = steps.map(([c]) => new THREE.Color(c));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * 2 - 1, c = col[0].clone();
    for (let k = 1; k < steps.length; k++) { const t = Math.min(1, Math.max(0, (x - steps[k][1] + soft) / (2 * soft))); c.lerp(col[k], t * t * (3 - 2 * t)); }
    d.set([c.r, c.g, c.b].map((v) => Math.round(Math.sqrt(v) * 255)).concat(255), i * 4); // kept as square roots: the dark steps need the finer grain
  }
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

// much: how strong the picture in the metal is; tint: how much of the metal's own colour it takes (1: brass, all of it);
// base: how much of the plain paint is left under it; grey: the metal the untinted part is seen in; cool: how much of the
// sky's own colour is left in it; sun: how strong the broad stroke is where it mirrors the sun;
// wave: how uneven the metal is (hammered brass more, turned steel less).
const MIRROR = {
  steel: { much: 1.15, tint: 0.8, base: 0.8, grey: '#7d8790', cool: 0.24, sun: 0.1, wave: 0.4 },
  brass: { much: 2.1, tint: 1, base: 0.55, grey: '#a08a5a', cool: 0.25, sun: 0.3, wave: 1 },
  glass: { much: 0.7, tint: 0.3, base: 1, grey: '#8fa6a0', cool: 0.8, sun: 0.1, wave: 0.6 },
};
const BANDS = `
#if NUM_HEMI_LIGHTS > 0
	if ( uMirror.x > 0.0 ) {
		vec3 mUp = hemisphereLights[ 0 ].direction, mR = reflect( - geometryViewDir, geometryNormal );
		float mWob = 0.0;
		#ifdef USE_MAP
			vec2 mP = vMapUv * 20.0; mWob = uMirrorSky.z * ( 0.045 * sin( mP.x * 1.7 + 1.4 * sin( mP.y * 1.3 ) ) + 0.02 * sin( mP.y * 2.6 + mP.x * 1.9 ) );
		#endif
		float mH = dot( mR, mUp ) + mWob, mW = min( 0.08, fwidth( mH ) ) + 0.004;
		vec3 mSky = hemisphereLights[ 0 ].skyColor, mLand = hemisphereLights[ 0 ].groundColor;
		float mDim = 1.0 - smoothstep( 0.05, 0.6, dot( mSky, vec3( 0.3, 0.55, 0.15 ) ) ); // 1: under ground, 0: under the open sky
		mSky = mix( vec3( dot( mSky, vec3( 0.3, 0.55, 0.15 ) ) ), mSky, uMirrorSky.x );
		vec3 mE = mLand * 0.18;
		mE = mix( mE, mLand * 0.55, smoothstep( -0.74 - mW, -0.74 + mW, mH ) );
		mE = mix( mE, mLand * 1.25, smoothstep( -0.44 - mW, -0.44 + mW, mH ) );
		mE = mix( mE, mLand * 0.12, smoothstep( -0.12 - mW, -0.12 + mW, mH ) );
		mE = mix( mE, mSky * 2.0 + mLand * 0.3, smoothstep( 0.04 - mW, 0.04 + mW, mH ) );
		mE = mix( mE, mSky * 0.95, smoothstep( 0.3 - mW, 0.3 + mW, mH ) );
		mE = mix( mE, mSky * 0.45, smoothstep( 0.66 - mW, 0.66 + mW, mH ) );
		#if NUM_DIR_LIGHTS > 0
			float mS = dot( mR, directionalLights[ 0 ].direction ) + mWob;
			mE += directionalLights[ 0 ].color * uMirrorSky.y * smoothstep( 0.86 - mW, 0.86 + mW, mS );
		#endif
		#if NUM_DIR_LIGHTS > 1
			// Where there is little sky it mirrors the room by its lamplight: a lit wall, the dark line where the floor begins, the floor, and
			// one small hot stroke for the lamp itself.
			vec3 mR1 = directionalLights[ 1 ].color * mDim;
			float mK = mix( 0.03, 0.12, smoothstep( -0.74 - mW, -0.74 + mW, mH ) );
			mK = mix( mK, 0.26, smoothstep( -0.44 - mW, -0.44 + mW, mH ) );
			mK = mix( mK, 0.04, smoothstep( -0.12 - mW, -0.12 + mW, mH ) );
			mK = mix( mK, 0.52, smoothstep( 0.04 - mW, 0.04 + mW, mH ) );
			mK = mix( mK, 0.22, smoothstep( 0.3 - mW, 0.3 + mW, mH ) );
			mK = mix( mK, 0.07, smoothstep( 0.66 - mW, 0.66 + mW, mH ) );
			mE += mR1 * ( mK + 0.7 * smoothstep( 0.92 - mW, 0.92 + mW, dot( mR, directionalLights[ 1 ].direction ) + mWob ) );
		#endif
		float mLum = dot( material.diffuseColor, vec3( 0.333 ) ), mPol = uMirror.z * ( 1.0 - 0.5 * smoothstep( 0.16, 0.5, mLum ) ); // bright metal is polished: less paint, more picture
		mPol = mix( mPol, 0.9, mDim ); // in the dark it keeps its paint
		// What is cut into the metal is darker than the metal round it: no picture lies in a groove, and the ink stays.
		float mCut = 1.0;
		#ifdef USE_MAP
			mCut = smoothstep( 0.5, 0.9, dot( texture2D( map, vMapUv ).rgb, vec3( 0.333 ) ) / max( 0.004, dot( texture2D( map, vMapUv, 3.0 ).rgb, vec3( 0.333 ) ) ) );
		#endif
		mPol *= 0.35 + 0.65 * mCut;
		vec3 mC = mix( uMirrorGrey * ( 0.25 + 1.2 * mLum / 0.2 ), material.diffuseColor, uMirror.y );
		reflectedLight.directDiffuse *= mPol; reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * mPol + mC * mE * uMirror.x * ( 0.12 + 0.88 * mCut ) * RECIPROCAL_PI;
	}
#endif`;

export function stepPaint({ name = '', color = '#ffffff', map = null, vertexColors = false, steps, shine = null }) {
  const m = new THREE.MeshToonMaterial({ name, color, map, vertexColors, gradientMap: stepRamp(steps) });
  m.userData.light = { steps, shine };
  const mirror = shine?.mirror === false ? null : { ...MIRROR[name], ...shine?.mirror }, much = shine ? mirror?.much ?? 0 : 0;
  const sh = { uShine: { value: new THREE.Color(shine?.color ?? '#000000') }, uShineAt: { value: new THREE.Vector2(shine?.from ?? 2, shine?.second ?? 2) }, uMirror: { value: new THREE.Vector3(much, mirror?.tint ?? 1, mirror?.base ?? 1) }, uMirrorSky: { value: new THREE.Vector3(mirror?.cool ?? 1, mirror?.sun ?? 0, mirror?.wave ?? 1) }, uMirrorGrey: { value: new THREE.Color(mirror?.grey ?? '#808080') } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sh);
    s.fragmentShader = s.fragmentShader
      .replace('#include <gradientmap_pars_fragment>', `uniform sampler2D gradientMap;
uniform vec3 uShine, uMirror, uMirrorGrey; uniform vec2 uShineAt; uniform vec3 uMirrorSky;
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) { vec3 c = texture2D( gradientMap, vec2( dot( normal, lightDirection ) * 0.5 + 0.5, 0.5 ) ).rgb; return c * c; }`)
      .replace('#include <lights_toon_pars_fragment>', THREE.ShaderChunk.lights_toon_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	float glint = dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ), w = fwidth( glint ) + 0.0005;
	reflectedLight.directDiffuse += directLight.color * uShine * ( smoothstep( uShineAt.x - w, uShineAt.x + w, glint ) + 0.35 * smoothstep( uShineAt.y - w, uShineAt.y + w, glint ) ) * step( 0.0, dot( geometryNormal, directLight.direction ) );`))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${much ? BANDS : ''}`);
    m.userData.shader = s;
  };
  // One program for the paints that mirror and one for those that do not.
  m.customProgramCacheKey = () => `step${much ? 'mirror' : ''}`;
  return m;
}
