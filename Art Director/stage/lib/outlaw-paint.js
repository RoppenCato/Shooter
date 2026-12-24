// The paint of the outlaws: the look's light in flat steps, as steppaint.js has it, with two things a figure needs that
// the gun does not. (1) A shadow cast on him is a colour too: where the hat shades his face the paint drops to its shade
// steps instead of going out. (2) The shade has planes of its own: it is stepped by a second, soft light from the open
// sky, so a face in the shade still has a brow, a cheek and a jaw.
//   outlawPaint({ name, map, steps: { deep, shade, open, half, lit }, at: [half, lit], rim })
// Colours multiply the sun. Costs what the toon paint costs, plus one dot product.   Virgil, AD, 2026-12-24.
import * as THREE from 'three';

const begin = THREE.ShaderChunk.lights_fragment_begin.replace(
  /directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[\s\S]*?: 1\.0);/, 'gCast = $1;');
if (begin === THREE.ShaderChunk.lights_fragment_begin) console.error('outlaw-paint: three.js has changed its light loop');

export function outlawPaint({ name = '', map = null, steps, at = [0.06, 0.5], rim = null, side = THREE.FrontSide }) {
  const m = new THREE.MeshToonMaterial({ name, color: '#ffffff', map, vertexColors: true, side });
  const u = { uRim: { value: new THREE.Color(rim ?? '#000000') }, uAt: { value: new THREE.Vector2(...at) }, uSkyWay: { value: new THREE.Vector3(0.45, 0.62, 0.64).normalize() } };
  for (const k of ['deep', 'shade', 'open', 'half', 'lit']) u['u_' + k] = { value: new THREE.Color(steps[k]) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader
      .replace('#include <gradientmap_pars_fragment>', `
uniform vec3 u_deep, u_shade, u_open, u_half, u_lit, uSkyWay, uRim; uniform vec2 uAt;
float gCast = 1.0;
float firm( float e, float x ) { float w = fwidth( x ) * 0.7 + 0.006; return smoothstep( e - w, e + w, x ); }
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float d = dot( normal, lightDirection );
	float k = dot( normal, normalize( ( viewMatrix * vec4( uSkyWay, 0.0 ) ).xyz ) );
	vec3 shade = mix( u_deep, mix( u_shade, u_open, firm( 0.62, k ) ), firm( 0.05, k ) );
	float inLight = smoothstep( 0.35, 0.65, gCast );
	vec3 light = mix( u_half, u_lit, firm( uAt.y, d ) );
	return mix( shade, light, firm( uAt.x, d ) * inLight );
}`)
      .replace('#include <lights_fragment_begin>', begin)
      .replace('#include <opaque_fragment>', `
	{ float r = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ); outgoingLight += diffuseColor.rgb * uRim * firm( 0.74, r ) * step( 0.0, normal.y ); }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'outlaw';
  return m;
}

export const STEPS = {
  skin: { deep: '#4a4260', shade: '#6a5a72', open: '#877580', half: '#b9a39e', lit: '#f2eeec' },
  cloth: { deep: '#3a4560', shade: '#566482', open: '#758298', half: '#a8a2a6', lit: '#fdf6ee' },
  dark: { deep: '#30364c', shade: '#4a5268', open: '#6a7386', half: '#a8a2a4', lit: '#fff4e4' },
};
