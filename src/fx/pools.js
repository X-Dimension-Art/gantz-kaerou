import*as e from"three";export const uT={value:0},uPx={value:.0015},uSun={value:new e.Color(1,1,1)},uAmb={value:new e.Color(.5,.5,.5)},uSunV={value:new e.Vector3(0,1,0)},uWind={value:new e.Vector3(3.5,0,1.5)},FOG=()=>e.UniformsUtils.clone(e.UniformsLib.fog),END=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;const S=`attribute vec4 aP, aV, aS, aC, aB; uniform float uT, uPx; uniform vec3 uWind;
#include <fog_pars_vertex>
float dragT(float d, float t){ return d > 0.001 ? (1.0 - exp(-d * t)) / d : t; }`;class P{constructor(t,i,l,g,u){const c=this.geo=new e.InstancedBufferGeometry;c.index=l.index;for(const m in l.attributes)c.setAttribute(m,l.attributes[m]);this.n=i,this.a=new Float32Array(i*20),this.life=new Float32Array(i);const p=this.buf=new e.InstancedInterleavedBuffer(this.a,20,1);p.setUsage(e.DynamicDrawUsage),["aP","aV","aS","aC","aB"].forEach((m,y)=>c.setAttribute(m,new e.InterleavedBufferAttribute(p,4,y*4))),c.instanceCount=0;const n=this.mesh=new e.Mesh(c,g);n.frustumCulled=!1,n.renderOrder=u,n.userData.noShadow=n.userData.noReceive=!0,n.castShadow=n.receiveShadow=!1,t.add(n),this.lo=this.l0=1e9,this.hi=this.h0=-1,this.fix=0,this.clear()}clear(){this.i=this.fix,this.top=this.fix,this.end=0,this.a.fill(0);for(let t=0;t<this.n;t++)this.a[t*20+3]=-1e6;this.lo=0,this.hi=this.n-1,this.geo.instanceCount=0}put(t,i,l,g,u,c,p,n,m,y,k,z,w,x,s,f,d,b,h,C){const v=this.i,a=this.a,o=v*20;this.i=v+1>=this.n?this.fix:v+1,(this.i>this.top||v>=this.top)&&(this.top=v+1),v<this.lo&&(this.lo=v),v>this.hi&&(this.hi=v),a[o]=t,a[o+1]=i,a[o+2]=l,a[o+3]=g,a[o+4]=u,a[o+5]=c,a[o+6]=p,a[o+7]=n,a[o+8]=m,a[o+9]=y,a[o+10]=k,a[o+11]=z,a[o+12]=w,a[o+13]=x,a[o+14]=s,a[o+15]=f,a[o+16]=d,a[o+17]=b,a[o+18]=h,a[o+19]=C,g+n>this.end&&(this.end=g+n)}flush(t){this.end<t&&!this.fixOn?(this.geo.instanceCount=0,this.i=this.top=this.fix):this.geo.instanceCount=this.top,this.mesh.visible=this.geo.instanceCount>0;const i=this.buf;i.updateRanges.length||(this.l0=1e9,this.h0=-1),this.hi>=this.lo&&(this.l0=Math.min(this.l0,this.lo),this.h0=Math.max(this.h0,this.hi),i.clearUpdateRanges(),i.addUpdateRange(this.l0*20,(this.h0-this.l0+1)*20),i.needsUpdate=!0,this.lo=1e9,this.hi=-1)}}const _=()=>{const r=new e.PlaneGeometry(2,2);return r.deleteAttribute("normal"),r.deleteAttribute("uv"),r},B={transparent:!0,depthWrite:!1,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor};export const K={boom:0,puff:1,flame:2,flash:3,glow:4},softPool=(r,t,i)=>new P(r,t,_(),new e.ShaderMaterial({...B,fog:!0,uniforms:{...FOG(),uT,uPx,uWind,uTex:{value:i},uSun,uAmb,uSunV},vertexShader:S+`uniform vec3 uSunV; varying vec2 vU; varying vec4 vC, vK; varying float vF, vD; varying vec3 vL;
void main(){
  float age = uT - aP.w, life = aV.w, k = age / life; if (k < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float kind = aB.x, e = dragT(aS.w, age); vec3 p = aP.xyz + aV.xyz * e + uWind * age * step(kind, 1.5) * min(1.0, age * 0.4); p.y -= aS.z * (aS.w > 0.001 ? (age - e) / aS.w : 0.5 * age * age);
  float size = mix(aS.x, aS.y, 1.0 - exp(-max(aS.w, 1.2) * age)) * (1.0 + 0.22 * k), side = fract(aB.y * 7.31) > 0.5 ? 1.0 : -1.0; if (kind > 2.5) size = mix(aS.x, aS.y, sqrt(k));
  vec2 q = position.xy; float a = kind > 2.5 ? aB.y * 6.283 : kind > 1.5 ? (aB.y - 0.5) * 0.3 : (aB.y - 0.5) * 1.3 + age * (fract(aB.y * 3.7) - 0.5) * 0.12, c = cos(a), s = sin(a); vec2 o = mat2(c, s, -s, c) * q * size; if (kind > 1.5 && kind < 2.5) o.y += size * 0.78;
  p.y = max(p.y, aB.w + (aB.w > -900.0 ? size * 0.42 : 0.0));
  vec4 mvPosition = viewMatrix * vec4(p, 1.0); float d = -mvPosition.z; mvPosition.xy += o; mvPosition.z += min(size * 0.35, d * 0.3);
  gl_Position = projectionMatrix * mvPosition; vU = q; vU.x *= side; vC = aC; vK = vec4(kind, k, aB.z, aB.y); vD = age;
  vF = kind > 2.5 ? 1.0 : smoothstep(size * 0.25 + 2.0, size * 0.60 + 9.0, d);
  float up = clamp(abs(dot(normalize(p - cameraPosition), vec3(0.0, 1.0, 0.0))), 0.0, 1.0), th = dot(normalize(p - cameraPosition), uSunV); vL = vec3(up, max(th, 0.0), 0.0);
  #include <fog_vertex>
}`,fragmentShader:`uniform sampler2D uTex; uniform vec3 uSun, uAmb; varying vec2 vU; varying vec4 vC, vK; varying float vF, vD; varying vec3 vL;
#include <fog_pars_fragment>
vec4 cell(float f){ vec2 c = vec2(mod(f, 8.0), floor(f / 8.0)), u = clamp(vU * 0.5 + 0.5, 0.012, 0.988); u.y = 1.0 - u.y; vec2 w = (c + u) / 8.0; return texture2D(uTex, vec2(w.x, 1.0 - w.y)); }
float fine(){ float c = cos(vK.w * 40.0), d = sin(vK.w * 40.0); vec2 q = abs(fract(mat2(c, d, -d, c) * vU * 0.8 + vec2(vK.w * 5.3, vK.w * 9.1 - vD * 0.10)) * 2.0 - 1.0) * 0.44 + 0.28, w = (vec2(floor(fract(vK.w * 23.1) * 7.99), 7.0) + vec2(q.x, 1.0 - q.y)) / 8.0; return texture2D(uTex, vec2(w.x, 1.0 - w.y)).g - 0.42; }
void main(){
  float k = vK.y, kind = vK.x;
  if (kind > 2.5) { float r = length(vU), a; if (kind < 3.5) { float an = atan(vU.y, vU.x), sp = pow(abs(sin(an * 3.5 + vK.w * 9.0)), 14.0) * 0.5 + pow(abs(sin(an * 6.0 + vK.w * 5.0)), 10.0) * 0.35; a = pow(max(0.0, 1.0 - r), 2.6) * 1.6 + sp * pow(max(0.0, 1.0 - r), 1.5); a *= 1.0 - k * k; } else a = pow(max(0.0, 1.0 - r), 2.0) * (1.0 - k) * smoothstep(0.0, 0.05, k);
    a *= vC.a * vF; if (a < 0.003) discard; gl_FragColor = vec4(vC.rgb, 1.0); ${END} gl_FragColor = vec4(gl_FragColor.rgb * a, clamp(a, 0.0, 1.0) * 0.35); return; }
  vec4 t; float heat = 0.0, er;
  if (kind < 0.5) { float f = 39.0 * pow(k, 0.6), i = floor(f); t = mix(cell(i), cell(min(i + 1.0, 39.0)), f - i);
    float det = fine(); 
    float young = 1.0 - smoothstep(0.10, 0.42, k); t.a = clamp(t.a + det * 0.8 * (1.0 - t.a) * step(0.02, t.a), 0.0, 1.0); t.b *= 1.0 + det * 0.9; heat = t.b * vK.z; t.a *= mix(1.0, smoothstep(0.02, 0.34, heat), young); float thin = (1.0 - smoothstep(0.55, 1.0, t.a)) * (1.0 - young); t.rg = max(t.rg, vec2(0.55, 0.86) * thin); t.a *= mix(1.0, smoothstep(0.05, 1.0, t.a), 1.0 - young); er = smoothstep(0.5, 1.0, k); }
  else if (kind < 1.5) { t = cell(56.0 + floor(fract(vK.w * 13.7) * 7.99)); float det = fine() * (1.0 - smoothstep(0.3, 0.8, k)); t.a = clamp(t.a + det * 0.8 * (1.0 - t.a) * step(0.02, t.a), 0.0, 1.0); t.rg *= 1.0 + det * 0.8; heat = vK.z * exp(-vD * 3.0) * smoothstep(0.75, 0.2, t.r) * smoothstep(0.1, 0.6, t.a); er = max(smoothstep(0.25, 1.0, k), 1.0 - smoothstep(0.0, 0.06, k)); }
  else { float f = mod(vD * 17.0 + vK.w * 16.0, 16.0), i = floor(f); t = mix(cell(40.0 + i), cell(40.0 + mod(i + 1.0, 16.0)), f - i); heat = t.b * vK.z * 1.15; er = max(smoothstep(0.55, 1.0, k), 1.0 - smoothstep(0.0, 0.25, k)); t.a *= smoothstep(-1.0, -0.72, vU.y); }
  float a = smoothstep(er * 0.98, er * 0.98 + mix(0.55, 0.25, er), t.a); a = mix(t.a * t.a * (1.0 - k) * (1.0 - k), a, smoothstep(0.2, 0.5, vC.a)) * vC.a * vF; if (a < 0.004) discard;
  float li = mix(t.r, max(t.r, t.g), vL.x), edge = 1.0 - t.a; vec3 c = vC.rgb * (uSun * (li * li * (0.45 + 0.5 * li) + 0.35 * edge * vL.y) + uAmb * (0.10 + 0.95 * t.g * t.g));
  gl_FragColor = vec4(c, 1.0);
  #include <fog_fragment>
  c = gl_FragColor.rgb; float h = clamp(heat, 0.0, 1.4), fire = smoothstep(0.06, 0.42, h);
  vec3 em = vec3(1.0, 0.13, 0.012) * smoothstep(0.03, 0.45, h) * 1.5 + vec3(1.6, 0.62, 0.07) * smoothstep(0.28, 0.72, h) * 1.7 + vec3(1.7, 1.45, 0.95) * smoothstep(0.66, 1.05, h) * 2.4;
  gl_FragColor = vec4(c * (1.0 - fire * 0.9) + em, 1.0); ${END}
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - 0.25 * fire));
}`}),10);export function streakPool(r,t,i){const l=new P(r,t,_(),new e.ShaderMaterial({...B,uniforms:{uT,uPx,uWind},vertexShader:S.replace("#include <fog_pars_vertex>","")+`varying vec2 vU; varying vec4 vC; varying vec2 vK;
void main(){
  float age = uT - aP.w, k = age / aV.w, tr = aB.x; if (k < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float e = dragT(aS.w, age), sh = aS.y; vec3 v = aV.xyz * exp(-aS.w * age), p = aP.xyz + aV.xyz * e; if (tr > 0.5) { p = aP.xyz; v = aV.xyz; } else { p.y -= 0.5 * aS.z * age * age; v.y -= aS.z * age; sh = min(sh, age); if (p.y < aB.w) { p.y = aB.w; v.y = 0.0; } }
  vec4 h = viewMatrix * vec4(p, 1.0), t = viewMatrix * vec4(p - v * sh, 1.0); if (h.z > -0.6 && t.z > -0.6) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } if (t.z > -0.6) t = mix(h, t, (h.z + 0.6) / (h.z - t.z)); if (h.z > -0.6) h = mix(t, h, (t.z + 0.6) / (t.z - h.z));
  vec2 d = h.xy / -h.z - t.xy / -t.z; d = dot(d, d) > 1e-10 ? normalize(d) : vec2(0.0, 1.0); vec4 m = position.y > 0.0 ? h : t; float w0 = aS.x, w = max(w0, -m.z * uPx * aB.y); m.xy += (vec2(d.y, -d.x) * position.x + d * position.y) * w;
  gl_Position = projectionMatrix * m; vU = position.xy; vC = aC; vC.a *= mix(1.0, w0 / w, 0.3) * mix(smoothstep(3.0, 11.0, -max(h.z, t.z)), 1.0, tr); vK = vec2(k, tr);
}`,fragmentShader:`varying vec2 vU; varying vec4 vC; varying vec2 vK;
void main(){ float x = abs(vU.x), y = vU.y * 0.5 + 0.5, a, core; vec3 c = vC.rgb;
  if (vK.y > 0.5) { a = (1.0 - smoothstep(0.35, 1.0, x)) * smoothstep(0.0, 0.7, y) * (1.0 - smoothstep(0.94, 1.0, y)); core = (1.0 - smoothstep(0.0, 0.55, x)) * smoothstep(0.35, 0.9, y); c = mix(c, vec3(3.2, 2.6, 1.7), core); }
  else { a = (1.0 - smoothstep(0.3, 1.0, x)) * smoothstep(0.0, 0.8, y) * (1.0 - vK.x * vK.x); c = mix(c, c * vec3(0.8, 0.25, 0.07), vK.x); }
  a *= vC.a; if (a < 0.004) discard; gl_FragColor = vec4(c, 1.0); ${END} gl_FragColor = vec4(gl_FragColor.rgb * a, a * 0.75); }`}),14);return l.fix=i,l.clear(),l}function F(){let r=3;const t=()=>(r=r*16807%2147483647)/2147483647,i=[],l=[],g=(c,p,n,m,y)=>{const k=[];for(let s=0;s<c;s++){const f=(s+t()*.7)/c*6.283,d=p*(.55+.6*t());k.push([Math.cos(f)*d,Math.sin(f)*d])}const z=s=>m*(s[0]*s[0]-s[1]*.35),w=(...s)=>{for(const f of s)i.push(...f),l.push(y)},x=[0,0];for(let s=0;s<c;s++){const f=k[s],d=k[(s+1)%c],b=y?.62+.3*t():1,h=(C,v)=>[C[0]*(v>0?b:1),z(C)+v*n,C[1]*(v>0?b:1)];w([x[0],z(x)+n,x[1]],h(d,1),h(f,1)),w([x[0],z(x)-n,x[1]],h(f,-1),h(d,-1)),w(h(f,-1),h(f,1),h(d,1)),w(h(f,-1),h(d,1),h(d,-1))}};g(7,1,.05,.38,0),g(5,.85,.5,0,1);const u=new e.BufferGeometry;return u.setAttribute("position",new e.Float32BufferAttribute(i,3)),u.setAttribute("aId",new e.Float32BufferAttribute(l,1)),u}export const piecePool=(r,t)=>new P(r,t,F(),new e.ShaderMaterial({side:e.DoubleSide,fog:!0,uniforms:{...FOG(),uT,uPx,uWind,uSun,uAmb,uSunV},vertexShader:S+`attribute float aId; varying vec3 vW, vO; varying vec4 vC; varying float vA;
void main(){
  float age = uT - aP.w, k = age / aV.w; if (k < 0.0 || k >= 1.0 || abs(aId - aB.z) > 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  const float dr = 0.22; float e = dragT(dr, age), g = aS.w; vec3 p = aP.xyz + aV.xyz * e; p.y -= g * (age - e) / dr; float rest = 1.0;
  if (p.y < aB.w) { p.y = aB.w; rest = 0.0; }
  float a = aB.y * age * mix(0.15, 1.0, rest) + aB.x * 20.0; vec3 x = normalize(vec3(sin(aB.x * 91.0), cos(aB.x * 57.0), sin(aB.x * 33.0 + 1.0)) + 1e-3), q = position * aS.xyz * smoothstep(1.0, 0.93, k); q = q * cos(a) + cross(x, q) * sin(a) + x * dot(x, q) * (1.0 - cos(a));
  vW = p + q; vO = position; vec4 mvPosition = viewMatrix * vec4(vW, 1.0); gl_Position = projectionMatrix * mvPosition; vC = aC; vA = age;
  #include <fog_vertex>
}`,fragmentShader:`uniform vec3 uSun, uAmb, uSunV; varying vec3 vW, vO; varying vec4 vC; varying float vA;
#include <fog_pars_fragment>
void main(){ vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, cameraPosition - vW) < 0.0) n = -n; float s = max(dot(n, uSunV), 0.0), gr = 0.72 + 0.28 * sin(vO.x * 17.0) * sin(vO.z * 23.0 + vO.x * 9.0), ed = smoothstep(0.35, 1.0, length(vO.xz));
  vec3 v = normalize(cameraPosition - vW); float sp = pow(max(dot(n, normalize(v + uSunV)), 0.0), 24.0); gl_FragColor = vec4(vC.rgb * gr * (uSun * s * 1.1 + uAmb * (0.55 + 0.45 * n.y)) + uSun * sp * 0.25, 1.0);
  #include <fog_fragment>
  gl_FragColor.rgb += vec3(3.0, 0.62, 0.08) * vC.a * exp(-vA * 1.1) * (0.25 + ed) * step(0.35, gr); ${END} }`}),0),ringPool=(r,t)=>new P(r,t,_(),new e.ShaderMaterial({...B,side:e.DoubleSide,uniforms:{uT,uPx,uWind},vertexShader:S.replace("#include <fog_pars_vertex>","")+`varying vec2 vU; varying vec4 vC; varying vec4 vK;
void main(){ float age = uT - aP.w, k = age / aV.w; if (k < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float r = mix(aS.x, aS.y, 1.0 - exp(-aS.w * age)) * 1.08; vec3 n = aV.xyz, x, y; if (dot(n, n) < 0.01) { x = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); } else { n = normalize(n); x = normalize(abs(n.y) > 0.95 ? cross(n, vec3(1.0, 0.0, 0.0)) : cross(n, vec3(0.0, 1.0, 0.0))); y = cross(n, x); }
  vec4 m = viewMatrix * vec4(aP.xyz + (x * position.x + y * position.y) * r, 1.0); gl_Position = projectionMatrix * m; vU = position.xy * 1.08; vC = aC; if (aB.x < 1.5) vC.a *= smoothstep(4.0, 16.0, -m.z); vK = vec4(aB.x, k, max(aS.z, -m.z * uPx * 1.6 / r), aB.y); }`,fragmentShader:`varying vec2 vU; varying vec4 vC, vK;
void main(){ float r = length(vU), k = vK.y, w = vK.z, an = atan(vU.y, vU.x), a, dark = 0.0; vec3 c = vC.rgb; float n = sin(an * 5.0 + vK.w * 40.0) * 0.5 + sin(an * 11.0 - vK.w * 70.0) * 0.3 + sin(an * 23.0 + vK.w * 20.0) * 0.2;
  if (vK.x < 0.5) { float d = (r - (1.0 - w)) / w; a = exp(-d * d * 3.0) * (0.55 + 0.45 * n) * (1.0 - k) * (1.0 - k); float s = (r - (1.0 - 2.4 * w)) / w; dark = exp(-s * s * 1.5) * 0.35 * (1.0 - k); a *= step(r, 1.06); }
  else if (vK.x < 1.5) { float d = (r - (1.0 - w)) / (w * (1.0 - 0.6 * k)); a = exp(-d * d * 4.0) * (1.0 - k * k) * smoothstep(-0.25, 0.35, n + 0.15 - k * 0.5); dark = exp(-d * d * 0.7) * 0.35 * (1.0 - k); }
  else { float d = (r - 0.93) / 0.03; a = exp(-d * d) * (1.0 - k) * (0.7 + 0.3 * n); }
  a *= vC.a; dark *= vC.a; if (a + dark < 0.004) discard; gl_FragColor = vec4(c, 1.0); ${END} gl_FragColor = vec4(gl_FragColor.rgb * a, vK.x > 1.5 ? 0.0 : clamp(a * 0.6 + dark, 0.0, 1.0)); }`}),13);
