// What gunfire does to wood and cloth before it gives way: dark holes with a pale torn edge and splits along the grain, more of them the more
// it has taken, always in the same places. One small addition to a material of the game or of mine:
//   worn(material)              every instance has its own: an instanced attribute `wear` (how far gone 0 to 1, a number of its own)
//   worn(material, { value })   one for the whole mesh: a Vector2 with the same two numbers                      Virgil, AD, 2026-12-26.
const PARS = `varying vec2 vWear; varying vec3 vWearAt;
vec3 wearLuck( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }
`;
const HOLES = `#include <color_fragment>
{
  float wearSoft = max( length( fwidth( vWearAt ) ) * 4.0, 0.004 );
  if ( vWear.x > 0.01 ) {
    vec3 q = vWearAt * 4.0 + vWear.y * 17.0 + 60.0, c = floor( q - 0.5 ); float m = 9.0;
    for ( int i = 0; i < 8; i ++ ) {
      vec3 o = c + vec3( float( i & 1 ), float( ( i >> 1 ) & 1 ), float( ( i >> 2 ) & 1 ) ), h = wearLuck( o );
      if ( h.x > vWear.x * 0.8 ) continue;
      vec3 d = q - ( o + 0.5 + ( wearLuck( o + 7.7 ) - 0.5 ) * 0.7 ); float a = atan( d.y, d.x + d.z );
      float r = 0.13 + 0.2 * h.y + 0.06 * sin( a * 5.0 + h.z * 6.3 ) + 0.035 * sin( a * 11.0 + h.y * 9.0 );
      m = min( m, min( length( d ) - r, length( d * vec3( 2.6, 0.42, 2.6 ) ) - r * 0.62 ) );
    }
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.64, 0.42, 0.2 ), 1.0 - smoothstep( 0.085, 0.085 + wearSoft, m ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.028, 0.014, 0.012 ), 1.0 - smoothstep( 0.0, wearSoft, m ) );
  }
}`;
export function worn(material, uniform = null) {
  const prev = material.onBeforeCompile, key = material.customProgramCacheKey?.() ?? '';
  material.onBeforeCompile = (s, r) => {
    prev?.call(material, s, r); if (uniform) s.uniforms.wear = uniform;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${uniform ? 'uniform' : 'attribute'} vec2 wear; varying vec2 vWear; varying vec3 vWearAt;`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvWear = wear; vWearAt = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${PARS}`).replace('#include <color_fragment>', HOLES);
  };
  material.customProgramCacheKey = () => `${key}-worn${uniform ? '-one' : ''}`;
  return material;
}
