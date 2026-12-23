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

export function stepPaint({ name = '', color = '#ffffff', map = null, vertexColors = false, steps, shine = null }) {
  const m = new THREE.MeshToonMaterial({ name, color, map, vertexColors, gradientMap: stepRamp(steps) });
  m.userData.light = { steps, shine };
  const sh = { uShine: { value: new THREE.Color(shine?.color ?? '#000000') }, uShineAt: { value: new THREE.Vector2(shine?.from ?? 2, shine?.second ?? 2) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sh);
    s.fragmentShader = s.fragmentShader
      .replace('#include <gradientmap_pars_fragment>', `uniform sampler2D gradientMap;
uniform vec3 uShine; uniform vec2 uShineAt;
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) { vec3 c = texture2D( gradientMap, vec2( dot( normal, lightDirection ) * 0.5 + 0.5, 0.5 ) ).rgb; return c * c; }`)
      .replace('#include <lights_toon_pars_fragment>', THREE.ShaderChunk.lights_toon_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	float glint = dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ), w = fwidth( glint ) + 0.0005;
	reflectedLight.directDiffuse += directLight.color * uShine * ( smoothstep( uShineAt.x - w, uShineAt.x + w, glint ) + 0.35 * smoothstep( uShineAt.y - w, uShineAt.y + w, glint ) ) * step( 0.0, dot( geometryNormal, directLight.direction ) );`));
  };
  return m;
}
