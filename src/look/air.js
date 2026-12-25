import*as a from"three";export const AIR=new Float32Array(24),AIR_GLSL=`
uniform vec4 uAir[6];
float airH(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float airN(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(airH(i), airH(i + vec2(1.0, 0.0)), f.x), mix(airH(i + vec2(0.0, 1.0)), airH(i + vec2(1.0)), f.x), f.y); }
vec3 airColor(vec3 d){ float s = max(dot(d, uAir[3].xyz), 0.0), s2 = s * s; s2 *= s2; return mix(uAir[0].rgb, uAir[1].rgb, smoothstep(-0.20, 0.42, d.y)) + uAir[2].rgb * (0.40 * s2 + 0.60 * s2 * s2 * s2 * s2); }
float airAmount(vec3 r, float y, float drift){ float L = length(r) + 1e-3, H = uAir[2].w, h = max(y - uAir[5].x, 0.0) / H, e = max(h + r.y / H, -0.5) - h, a = exp(-h);
  float m = abs(e) > 0.01 ? a * (1.0 - exp(-e)) / e : a; float t = (uAir[1].w + uAir[0].w * m * drift) * max(L - uAir[3].w, 0.0); return uAir[5].y * (1.0 - exp(-t * sqrt(t + 0.15))); }
`,uAir={value:AIR};let t=!1;export function patchAir(s){if(t)return;t=!0;const r=a.ShaderChunk;r.fog_pars_vertex=`#ifdef USE_FOG
	varying vec3 vAirR;
#endif`,r.fog_vertex=`#ifdef USE_FOG
	vAirR = transpose( mat3( viewMatrix ) ) * mvPosition.xyz;
#endif`,r.fog_pars_fragment=`#ifdef USE_FOG
	varying vec3 vAirR;
`+AIR_GLSL+"#endif",r.fog_fragment=`#ifdef USE_FOG
	{ vec3 aw = cameraPosition + vAirR; float ad = 1.0;
	${s?"":"if (uAir[4].w > 0.0) ad += uAir[4].w * (airN(aw.xz * 0.0052 + vec2(aw.y * 0.006 + uAir[4].z * 0.012, -aw.y * 0.004)) + 0.5 * airN(aw.zx * 0.017 + vec2(uAir[4].z * 0.03, aw.y * 0.02)) - 0.75);"}
	float al = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
	gl_FragColor.rgb *= mix(1.0 - uAir[4].x * (1.0 - smoothstep(0.0, uAir[4].y, aw.y - uAir[5].x)), 1.0, smoothstep(0.7, 1.5, al));
	gl_FragColor.rgb = mix(gl_FragColor.rgb, airColor(normalize(vAirR)), airAmount(vAirR, cameraPosition.y, ad)); }
#endif`;const f="return mix( 1.0, shadow, shadowIntensity );",i="shadowmap_pars_fragment",e=r[i].indexOf(f);e>0&&(r[i]=r[i].slice(0,e)+`{ vec2 se = abs( shadowCoord.xy - 0.5 ) * 2.0; shadow = mix( shadow, 1.0, smoothstep( 0.78, 0.98, max( se.x, se.y ) ) ); }
		`+r[i].slice(e)),a.UniformsLib.fog.uAir=uAir;for(const n in a.ShaderLib){const o=a.ShaderLib[n].uniforms;o&&o.fogColor&&(o.uAir=uAir)}}
