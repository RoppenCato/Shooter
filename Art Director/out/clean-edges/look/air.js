// The air of a level, laid into three.js's own shader words once, so everything that takes the haze takes this too.
// Virgil, AD, 2026-12-26 (Robin: "Do work on the lighting in the game so it looks nice and immersive"). Four things:
//   the haze glows towards the sun      a street looked at against the light goes gold, away from it it stays clear
//   mist lies on the ground             where the time of day has some (the canyon at night)
//   the shade of clouds goes over land  soft-edged patches that drift, or run past a train
//   the light skims                     ground, roofs and shoulders shine towards the sun when seen flat against it
//
//   installAir({ lean })                once, before the first frame (like installTone). false: this three.js words its shaders otherwise; all stays as it was. lean: for a weak
//                                       computer: the haze alone, without the shade of clouds and the skimming light
//   setAir(def, sunDir)                 a time of day from look.json (its "air") and the way to the sun
//   blowAir(t, landX, landZ)            every frame: seconds, and how far a train's land has run
//   shadeAt(x, y, z)                    1 in the sun, less under a cloud: for what is lit by hand (the gun)
import { Color, ShaderChunk, ShaderLib } from 'three';

/** Every number of the air. One list for all materials: three.js hands a list on as it is, so a change here is a change everywhere. */
export const AIR = new Float32Array(24);
//  0-2 the way to the sun     3 how tight the glow sits round it
//  4-6 the glow's colour      7 how much of the haze it takes
//  8 how dark the shade of a cloud   9 one over its size   10, 11 how far it has drifted
// 12-14 the mist's colour    15 how thick it is at the ground
// 16 how fast it thins upwards   17 the height it lies on   18 how much of the land is under clouds   19 how soft their edge is
// 20 how much the light skims    21 how much thicker the haze is towards the sun   22 is the mist deep: thick all the way down under its height (a sea of cloud he can be in)
const PARS = `
	uniform vec4 airU[ 6 ];
	varying vec3 vAirWay;
	float airShade( vec3 at ) {
		if ( airU[ 2 ].x <= 0.0 ) return 1.0;
		vec2 q = ( at.xz - airU[ 0 ].xz * ( at.y / max( airU[ 0 ].y, 0.2 ) ) + airU[ 2 ].zw ) * airU[ 2 ].y;
		float n = sin( q.x + 1.7 * sin( q.y * 0.61 ) ) * sin( q.y * 0.83 + 1.5 * sin( q.x * 0.47 ) );
		return 1.0 - airU[ 2 ].x * smoothstep( airU[ 4 ].z - airU[ 4 ].w, airU[ 4 ].z + airU[ 4 ].w, n );
	}
	vec4 airHaze( vec3 way, vec3 haze, float density ) {
		float far = length( way ); vec3 d = way / max( far, 0.001 );
		float s = pow( max( dot( d, airU[ 0 ].xyz ), 0.0 ), airU[ 0 ].w );
		float a = density * far * ( 1.0 + airU[ 5 ].y * s ); a = 1.0 - exp( - a * a );
		vec3 c = mix( haze, airU[ 1 ].rgb, s * airU[ 1 ].w );
		if ( airU[ 3 ].w > 0.0 ) {
			float k = airU[ 4 ].x, y0 = cameraPosition.y - airU[ 4 ].y, dy = way.y, e = exp( - k * max( y0, 0.0 ) );
			float m = abs( dy ) > 0.02 ? ( e - exp( - k * max( y0 + dy, 0.0 ) ) ) / ( k * dy ) : y0 > 0.0 ? e : 0.0; // under it there is none, also straight ahead: or a line stands at the height of the eye
			if ( airU[ 5 ].z > 0.5 ) m = abs( dy ) > 0.05 ? ( min( y0 + dy, 0.0 ) - min( y0, 0.0 ) ) / dy + ( e - exp( - k * max( y0 + dy, 0.0 ) ) ) / ( k * dy ) : e; // deep: under its height it is as thick all the way down
			m = 1.0 - exp( - airU[ 3 ].w * ( far - airU[ 5 ].z * min( far, 2.5 ) ) * max( m, 0.0 ) ); // deep: what he can touch stays clear
			if ( airU[ 5 ].z > 0.5 ) m = 1.0 - ( 1.0 - m ) * ( 1.0 - smoothstep( -1.5, 2.5, - y0 - dy ) * smoothstep( 0.5, 4.5, y0 ) * smoothstep( 3.0, 8.0, far ) * smoothstep( 42.0, 18.0, far ) ); // and seen from over it, what stands in it near him is gone a few metres down
			c = mix( c, airU[ 3 ].rgb, m / max( m + a, 0.001 ) ); a = a + m - a * m;
		}
		return vec4( c, a );
	}`;
const FOG_AT = 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', FOG_V = 'vFogDepth = - mvPosition.z;', VAR = 'varying float vFogDepth;';
const DIR = '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )', CALL = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
let done = false, plain = false;

export function installAir({ lean = false } = {}) {
  if (done) return true;
  const C = ShaderChunk, i = C.lights_fragment_begin.indexOf(DIR), j = C.lights_fragment_begin.indexOf(CALL, i);
  if (!C.fog_fragment.includes(FOG_AT) || !C.fog_vertex.includes(FOG_V) || !C.fog_pars_vertex.includes(VAR) || !C.fog_pars_fragment.includes(VAR) || i < 0 || j < 0) { console.warn('air.js: this three.js words its shaders otherwise; the air stays plain'); return false; }
  C.fog_pars_vertex = C.fog_pars_vertex.replace(VAR, `${VAR}\n\tvarying vec3 vAirWay;`);
  C.fog_vertex = C.fog_vertex.replace(FOG_V, `${FOG_V}\n\tvAirWay = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;`);
  C.fog_pars_fragment = C.fog_pars_fragment.replace(VAR, () => VAR + PARS);
  C.fog_fragment = `#ifdef USE_FOG\n\t#ifdef FOG_EXP2\n\t\tvec4 air = airHaze( vAirWay, fogColor, fogDensity );\n\t\tgl_FragColor.rgb = mix( gl_FragColor.rgb, air.rgb, air.a );\n\t#else\n\t\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, smoothstep( fogNear, fogFar, vFogDepth ) );\n\t#endif\n#endif\n`;
  plain = lean;
  const L = C.lights_fragment_begin;
  if (!lean)   C.lights_fragment_begin = `${L.slice(0, j)}#ifdef USE_FOG
		directLight.color *= airShade( cameraPosition + vAirWay );
		{
			float airG = max( - dot( geometryViewDir, directLight.direction ), 0.0 ), airE = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) );
			airG *= airG; airE *= airE;
			reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * ( airG * airG * airE * airE * airU[ 5 ].x );
		}
		#endif
		${L.slice(j)}`;
  for (const s of Object.values(ShaderLib)) if (s.uniforms?.fogColor) s.uniforms.airU = { value: AIR };
  return (done = true);
}

const c = new Color();
let wind = [1.6, 0.7];
export function setAir(def, sun) {
  const a = def.air ?? {}, g = a.glow ?? {}, s = plain ? {} : a.shade ?? {}, m = a.mist ?? {};
  AIR.set([sun.x, sun.y, sun.z, g.tight ?? 6]);
  c.set(g.color ?? def.haze.color).multiplyScalar(g.bright ?? 1); AIR.set([c.r, c.g, c.b, g.much ?? 0], 4);
  AIR.set([s.dark ?? 0, 6.283 / (s.size ?? 150), 0, 0], 8);
  c.set(m.color ?? def.haze.color); AIR.set([c.r, c.g, c.b, m.thick ?? 0], 12);
  AIR.set([1 / (m.high ?? 2), m.at ?? 0, s.cover ?? 0.35, s.soft ?? 0.16], 16);
  AIR.set([a.skim ?? 0, g.thick ?? 0, m.deep ? 1 : 0, 0], 20);
  wind = s.wind ?? [1.6, 0.7];
}
export function blowAir(t, landX = 0, landZ = 0) { AIR[10] = -wind[0] * t - landX; AIR[11] = -wind[1] * t - landZ; }
export function shadeAt(x, y, z) {
  if (AIR[8] <= 0) return 1;
  const k = y / Math.max(AIR[1], 0.2), u = (x - AIR[0] * k + AIR[10]) * AIR[9], v = (z - AIR[2] * k + AIR[11]) * AIR[9], n = Math.sin(u + 1.7 * Math.sin(v * 0.61)) * Math.sin(v * 0.83 + 1.5 * Math.sin(u * 0.47));
  const q = Math.min(1, Math.max(0, (n - AIR[18] + AIR[19]) / (2 * AIR[19]))); return 1 - AIR[8] * q * q * (3 - 2 * q);
}
