// The last step of the picture: how the light of the scene becomes colour on the screen. Virgil, AD, 2026-12-22.
//
// The game and the stage use three.js's Neutral tone mapping. It has one fault for this game: at its dark end it
// takes the same small amount off red, green and blue. In a dark colour the weakest of the three then falls to
// nothing, and every shade is pushed to the strongest colour it can be: boards under a roof go mustard, a floor
// that sees the sky goes pure blue, the dirt at night goes olive green.
//
// This is the same tone mapping with the dark end changed: a dark colour is made as dark as before, and keeps the
// colour it had. Nothing else is touched: a colour brighter than `to` comes out exactly as it does now.
//
// The numbers are in look.json under "tone": { "map": "neutral", "darks": { "keep", "from", "to" } }.
//   keep  how much of the change is used, 0 (three.js's own) to 1 (all of it)
//   from  below this brightness the dark end is all ours   (linear light, after the exposure)
//   to    above this brightness it is all three.js's own
// They are written into the shader, so they hold for the whole game, not for one time of day.
//
// How to use it, in the game and in the stage alike, once, before the first frame is drawn:
//   import { installTone } from './tone.js';
//   installTone(THREE, renderer, look.tone);
// THREE need not be the whole of three.js: { ShaderChunk, NeutralToneMapping, CustomToneMapping } is all it reads,
// and handing over only those keeps a built game small (Wade, GD, 2026-12-22: 190 kB).
// It sets renderer.toneMapping itself. A picture finished by three.js's OutputPass takes it with no more work.
// With no "tone" in the look file, or a three.js that has changed its shader, it falls back to plain Neutral.

const STOCK = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
let stockChunk = null;

const f = (n) => Number(n).toFixed(4);

/** The shader's own words: three.js's NeutralToneMapping (r187) with the dark end keeping its colour. */
export function toneGlsl({ keep = 1, from = 0.06, to = 0.22 } = {}) {
  return `vec3 CustomToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	// three.js's own dark end: the same amount off each of the three.
	vec3 cut = color - offset;
	// Ours: as dark as that, in the colour the scene had.
	const vec3 LUMA = vec3( 0.2126, 0.7152, 0.0722 );
	float bright = dot( color, LUMA );
	vec3 kept = color * ( dot( cut, LUMA ) / max( bright, 1e-6 ) );
	color = mix( cut, kept, ${f(keep)} * ( 1.0 - smoothstep( ${f(from)}, ${f(to)}, bright ) ) );
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}`;
}

/**
 * Sets the renderer's tone mapping from the look file's "tone". THREE is the game's own three.js (its ShaderChunk
 * is changed, so call this before the first frame). Returns true when the changed dark end is in use.
 */
export function installTone(THREE, renderer, tone) {
  const darks = tone?.darks;
  stockChunk ??= THREE.ShaderChunk.tonemapping_pars_fragment;
  if (!darks || (tone.map ?? 'neutral') !== 'neutral' || !stockChunk.includes(STOCK)) {
    if (darks && !stockChunk.includes(STOCK)) console.warn('tone.js: this three.js has another CustomToneMapping; using plain Neutral');
    THREE.ShaderChunk.tonemapping_pars_fragment = stockChunk;
    renderer.toneMapping = THREE.NeutralToneMapping;
    return false;
  }
  THREE.ShaderChunk.tonemapping_pars_fragment = stockChunk.replace(STOCK, toneGlsl(darks));
  renderer.toneMapping = THREE.CustomToneMapping;
  return true;
}
