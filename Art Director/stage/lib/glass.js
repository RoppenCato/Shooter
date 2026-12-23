// How glass takes the light, without see-through: the bottle glows in its own colour where the sun comes through it from
// behind, goes deep at its edges, gives back a strip of sky down one side and one hard glint of the sun. Solid paint, so
// 170 bottles are one draw and need no sorting.
//
//   material.onBeforeCompile = (shader) => { ...the game's own steps and sky...; glassy(shader); };
//
// It hangs on lines of three.js's own Lambert and Toon shaders (r187) and returns false if it does not find them.
// The picture's upper half takes the instance colour (the glass), the lower half keeps its own (label, cork, whiskey).
// Standalone on purpose: the game may take the file as it is.   Virgil, AD, 2026-12-23.
const COLOUR = '#include <color_fragment>', AFTER = '#include <lights_fragment_maps>';

export const GLASS_LIGHT = { through: 1.15, edge: 0.5, strip: 0.5, glint: 2.6 };

export function glassy(shader, L = GLASS_LIGHT) {
  const f = shader.fragmentShader;
  if (!f.includes(COLOUR) || !f.includes(AFTER)) return false;
  const n = (v) => Number(v).toFixed(3);
  shader.fragmentShader = f
    .replace(COLOUR, () => `bool isGlass = true;
#ifdef USE_MAP
	isGlass = vMapUv.y < 0.5;
#endif
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR )
	if ( isGlass ) diffuseColor.rgb *= vColor.rgb;
#endif`)
    .replace(AFTER, () => `${AFTER}
	if ( isGlass ) {
		float facing = abs( dot( geometryNormal, geometryViewDir ) );
		float deep = 1.0 - ${n(L.edge)} * step( facing, 0.42 );
		reflectedLight.directDiffuse *= deep;
		reflectedLight.indirectDiffuse *= deep;
		#if NUM_DIR_LIGHTS > 0
			// directLight is the sun as it reached this spot, its shadow already taken off
			float away = - dot( geometryNormal, directLight.direction );
			reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * RECIPROCAL_PI * ${n(L.through)} * smoothstep( 0.10, 0.14, away ) * deep;
			float glint = dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ), w = fwidth( glint ) + 0.001;
			reflectedLight.directDiffuse += directLight.color * RECIPROCAL_PI * ${n(L.glint)} * 0.4 * smoothstep( 0.955 - w, 0.955 + w, glint );
		#endif
		float side = geometryNormal.x, e = fwidth( side ) + 0.001;
		float strip = smoothstep( -0.74 - e, -0.74 + e, side ) * ( 1.0 - smoothstep( -0.46 - e, -0.46 + e, side ) ) * step( abs( geometryNormal.y ), 0.45 );
		reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * ${n(L.strip)} * strip;
	}`);
  return true;
}
