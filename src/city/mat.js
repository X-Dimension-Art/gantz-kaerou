import*as c from"three";const a=[[0,0,0,0],[.82,.68,2.6,1],[.7,.66,2,1],[.98,.56,2.6,1],[.6,.93,3.2,1],[.86,.84,.8,1],[0,0,0,10],[0,0,0,3],[0,0,0,4],[0,0,0,5],[0,0,0,11],[0,0,0,12],[0,0,0,13],[0,0,0,6],[0,0,0,7],[0,0,0,8],[0,0,0,9],[0,0,0,14],[0,0,0,15],[.84,.66,3.8,1],[1,1,16,2]];export function cityMaterial(l,v,i,n){const r=l.quality==="low",o={uConc:{value:i},uBrk:{value:n},uCell:{value:v.cell.map((e,s)=>new c.Vector4(e[0],e[1],a[s][3],0))},uWin:{value:a.map(e=>new c.Vector4(...e))},uT:{value:0}},t=new(r?c.MeshLambertMaterial:c.MeshStandardMaterial)(r?{color:16777215}:{color:16777215,roughness:.9,metalness:0});return t.userData.U=o,t.customProgramCacheKey=()=>"city"+(r?"L":"H"),t.onBeforeCompile=e=>{Object.assign(e.uniforms,o),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aSt; varying vec2 vC; varying vec3 vRay; varying vec3 vWP; varying float vSh; flat varying float vS; flat varying float vH; flat varying vec4 vIn; varying vec3 vTv; varying vec3 vBv; varying vec3 vLP; flat varying vec2 vT;`).replace("#include <project_vertex>",`#include <project_vertex>
{ mat4 W = modelMatrix * batchingMatrix; mat3 M = mat3(W); vec3 T = abs(normal.y) > .9987 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), normal)), B = cross(normal, T);
  vec3 wt = normalize(M * T), wb = normalize(M * B), wn = normalize(M * normal); vWP = (W * vec4(position, 1.)).xyz; vec3 d = (vWP - cameraPosition) / length(M[0]); vRay = vec3(dot(d, wt), dot(d, wb), dot(d, wn));
  vTv = (viewMatrix * vec4(wt, 0.)).xyz; vBv = (viewMatrix * vec4(wb, 0.)).xyz; vLP = position; vT = T.xz; vC = uv; vS = aSt.x; vSh = aSt.y / 255.; vH = aSt.z;
  int i = int(getIndirectIndex(gl_DrawID)), z = textureSize(batchingColorTexture, 0).x; vIn = texelFetch(batchingColorTexture, ivec2(i % z, i / z), 0); }`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform sampler2D uConc, uBrk; uniform vec4 uCell[21]; uniform vec4 uWin[21]; uniform float uT;
varying vec2 vC; varying vec3 vRay; varying vec3 vWP; varying float vSh; flat varying float vS; flat varying float vH; flat varying vec4 vIn; varying vec3 vTv; varying vec3 vBv; varying vec3 vLP; flat varying vec2 vT;
float cR, cA; vec3 cE; vec2 cN;
float h21(vec2 p) { p = fract(p * vec2(.1031, .1030) + vIn.z * 3.17); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
vec3 storey(vec2 v, vec2 c, vec3 rd, float bright, float px) {
  vec2 f = fract(v), id = floor(v), m = v * c; float far = smoothstep(2.6, 7., px), r = h21(id + 3.1), k_ = texture2D(uBrk, m / vec2(41., 60.) + r * .1).b; vec3 quiet = vec3(.062, .061, .059) * bright; if (far > .99) return quiet;
  float y = f.y * c.y, sl = 1.5 + min(px, 3.) * .55, heap = sl + 4.2 * smoothstep(.36, .62, textureLod(uBrk, vec2(m.x / 90. + id.y * .37, .3), 5.).b) * (.4 + .6 * r); vec3 k;
  if (y < sl) k = mix(vec3(.25, .245, .235), vec3(.86, .84, .80), smoothstep(sl - 1.0, sl - .6, y)) * (.55 + .6 * k_);
  else if (y < heap) k = vec3(.30, .29, .275) * (.25 + .95 * k_) * (.75 + .5 * (y - sl) / (heap - sl));
  else { float up = c.y - y, dn = y - sl, tz = 16. / -rd.z, ty = rd.y > 0. ? up / rd.y : dn / max(1e-4, -rd.y), t = min(ty, tz), z = t * -rd.z; float x = f.x * c.x + rd.x * t, col = step(abs(fract(x / c.x) - .5), .07) * step(z, 9.);
    k = ty < tz ? (rd.y > 0. ? vec3(.13, .13, .133) : vec3(.40, .39, .375)) : vec3(.02); k *= exp(-z / 4.5); k = mix(k, vec3(.17) * exp(-z / 10.), col);
    float bx = m.x / 3.1, br = h21(vec2(floor(bx), id.y + 40.)), bl = c.y - 5.5 * br * step(.45, br), w = abs(fract(bx) - .5 + .05 * sin(br * 40.) * (c.y - y)) * 3.1; k = mix(k, vec3(.030, .028, .026), step(bl, y) * (1. - smoothstep(.14, .22 + px, w)) * clamp(.4 / px, 0., 1.)); }
  return mix(k * bright, quiet, far); }
float gone(vec2 q, vec2 cell, vec2 gu, vec4 B, vec3 D) {
  vec2 k = ((floor(q / gu) + .5) * gu - vC) * cell; vec2 xz = vLP.xz + vT * k.x; float y = vLP.y + k.y, v = (y - B.y) / B.w, l = dot(xz, vec2(-D.y, D.x)) - B.x; if (dot(xz, D.xy) * D.z < 0. || abs(v) > 1.) return 0.;
  return step(abs(l), B.z * sqrt(1. - v * v * .8) * (.72 + .5 * h21(vec2(floor(y / 15.), l > 0. ? 5. : 8.)))); }
void city(inout vec3 C) {
  int s = int(vS + .5); vec4 cw = uCell[s], w = uWin[s]; vec2 cell = cw.xy, m = vC * cell, fw = fwidth(vC) + 1e-5; float len = length(vRay), kd = cw.z, sd = vIn.z * 7.;
  vec4 a = texture2D(uConc, m / 58. + sd), b = texture2D(uConc, m / 410. + sd * .37); float str = texture2D(uConc, vec2(m.x / 96. + sd, (vWP.y) / 330.)).g; vec3 rd = vRay; rd.z = min(rd.z, -.03 * len);
  cR = .92; cA = 1.; cE = vec3(0.); cN = vec2(0.);
  float tone = (.30 + 1.12 * a.r) * mix(1.10, .42, smoothstep(.28, .70, str * .75 + b.g * .35)) * (.86 + .28 * b.r) * vIn.x; vec3 wall = vec3(.425, .416, .398) * tone;
  if (kd < 2.5) {
    vec2 id = floor(vC), f = vC - id, gu = vec2(cell.x > 20. ? .5 : cell.x < 8. ? 2. : 1., cell.y > 20. ? .5 : cell.y < 8. ? 2. : 1.), ho = vC; float hole = kd > 1.5 ? 1. : 0., rim = 0., side = 0., px = max(fw.x * cell.x, fw.y * cell.y);
    if (kd < 1.5 && vIn.y > .1) {
      float bd = floor(vLP.y / 120.), an = h21(vec2(bd, 2.)) * 6.283; vec3 D = vec3(cos(an), sin(an), 1.); D.z = dot(vLP.xz, D.xy) < 0. ? -1. : 1.; vec2 bi = vec2(bd, D.z * 3. + 11.);
      if (h21(bi) < vIn.y * 1.7) {
        float s1 = h21(bi + 21.), s2 = h21(bi + 47.), hh = mix(17., 54., s1), hw = mix(16., 42., s2); vec4 B = vec4((h21(bi + 71.) - .5) * 44., bd * 120. + mix(hh, 120. - hh, h21(bi + 93.)), hw, hh);
        float l = dot(vLP.xz, vec2(-D.y, D.x)) - B.x, y = vLP.y - B.y, dl = abs(l) / hw;
        float so = (1. - smoothstep(.35, 1.25, dl + (a.r - .5) * .35)) * smoothstep(-hh, hh * .5, y) * (1. - smoothstep(hh * .7, hh + 48., y)); wall *= 1. - .66 * so;
        if (kd > .5 && dl < 1.9 && abs(y) < hh + 45.) {
          vec2 n = (textureGrad(uBrk, m / 31., dFdx(m) / 31., dFdy(m) / 31.).rb - .5) * vec2(5.5, 5.) / cell * (1. - smoothstep(1., 4., px)), q = vC + n; hole = gone(q, cell, gu, B, D);
          if (hole > .5) { ho = vC + rd.xy * (2.2 / -rd.z) / cell; side = 1. - gone(ho + n, cell, gu, B, D); }
          else { vec2 u = q / gu, g = fract(u) - .5, w = .9 / (cell * gu); rim = max(gone((u + vec2(sign(g.x) * w.x, 0.)) * gu, cell, gu, B, D), gone((u + vec2(0., sign(g.y) * w.y)) * gu, cell, gu, B, D)) * (1. - smoothstep(.8, 2.5, px));
            float zz = abs(fract(y / 23. + s1) - .5) * 13. + abs(fract(y / 7.3) - .5) * 4.5, cr = min(abs(l + hw * .45 - zz + 4.), abs(l - hw * .5 + zz - 4.) + step(0., y) * 9.); wall *= 1. - .7 * (1. - smoothstep(.16, .34 + px, cr)) * clamp(.5 / px, 0., 1.) * (1. - smoothstep(hh * .7, hh + 40., abs(y))); }
        } } }
    vec2 jp = min(f, 1. - f) * cell; float jf = clamp(.5 / max(fw.x * cell.x, fw.y * cell.y), 0., 1.); 
    if (kd < .5) { float j = smoothstep(.18, .45, min(jp.x, jp.y)); wall *= mix(1., .45 + .55 * j, jf); C = wall; cN = (texture2D(uBrk, m / 21.).rg - .5) * .16; }
    else if (kd < 1.5) {
      vec2 o = w.xy * .5, hf = o * cell, p = (f - .5) * cell, e = o - abs(f - .5); float op = smoothstep(-fw.x, fw.x, e.x) * smoothstep(-fw.y, fw.y, e.y), r1 = h21(id + vH), r2 = h21(id * 1.7 + 9.1 + vH); vec3 q;
      float dep = w.z, t = dep / -rd.z; vec2 g = p + rd.xy * t; vec3 in_; float sp = smoothstep(-fw.x, fw.x, e.x) * smoothstep(0., .02 + fw.y, -e.y) * step(f.y, .5); wall *= 1. - .30 * sp * step(.5, w.x) * step(w.x, .95);
      float gone = step(1. - vIn.y * .13, r2); if (gone > .5) { dep = 11.; t = dep / -rd.z; g = p + rd.xy * t; }
      if (abs(g.x) < hf.x && abs(g.y) < hf.y) {
        float fr = pow(1. - clamp(-rd.z / len, 0., 1.), 3.); in_ = vec3(.013, .015, .018) + vec3(.30, .32, .34) * fr * (.35 + .65 * r1) + vec3(.03) * smoothstep(-hf.y, hf.y, g.y) * r2; cR = .35;
        vec2 mu = abs(fract(g / vec2(hf.x > 6. ? 4.5 : hf.x, hf.y) + .5) - .5) * vec2(hf.x > 6. ? 4.5 : hf.x, hf.y); in_ = mix(in_, vec3(.10), (1. - smoothstep(.10, .26, min(mu.x, mu.y))) * jf * (1. - gone));
        if (r1 > .90 && gone < .5) in_ = mix(in_, vec3(.36, .35, .33) * (.6 + .4 * r2), step(hf.y * (r2 * 1.6 - .9), g.y)); if (gone > .5) in_ = vec3(.006);
        if (r1 < .016 && gone < .5) { cE = vec3(1., .72, .40) * (.10 + .22 * r2) * op * (.35 + .65 * smoothstep(-hf.y, hf.y, g.y)) * smoothstep(.10, .30, min(mu.x, mu.y)); }
      } else { float tx = ((rd.x > 0. ? hf.x : -hf.x) - p.x) / (abs(rd.x) < 1e-4 ? 1e-4 : rd.x), ty = ((rd.y > 0. ? hf.y : -hf.y) - p.y) / (abs(rd.y) < 1e-4 ? 1e-4 : rd.y), k = clamp(min(tx, ty) * -rd.z / 2.6, 0., 1.);
        in_ = wall * (tx < ty ? .62 : rd.y > 0. ? .26 : 1.05) * (1. - .55 * k) * (gone > .5 ? 1. - .4 * k : 1.); }
      float far = smoothstep(.22, .55, max(fw.x, fw.y)), av = w.x * w.y; vec3 near_ = mix(wall, in_, op); float ln = min(jp.x, jp.y); near_ *= mix(1., .78 + .22 * smoothstep(.0, .5, ln), jf * (1. - op)); 
      C = mix(near_, mix(wall, vec3(.035, .037, .04), av * .86), far); cE *= 1. - far; if (far < .3 && op < .5 && len < 420.) { cN = (texture2D(uBrk, m / 21.).rg - .5) * .30; }
    }
    if (rim > 0.) { C = mix(C, vec3(.10, .097, .092) * vIn.x, rim * .85); cE *= 1. - rim; cR = .95; }
    if (hole > 0.) { C = side > .5 ? vec3(.20, .195, .185) * (.4 + .9 * texture2D(uBrk, m / 23.).b) : storey(ho / gu, gu * cell, rd, .75 + .35 * vIn.x, px); cN = vec2(0.); cE = vec3(0.); cR = .95; }
  }
  else if (kd < 3.5) { C = vec3(.135, .137, .142) * (.6 + .9 * a.r) * mix(vec3(1.), vec3(1.25, .95, .75), smoothstep(.55, .8, b.g)); cR = .62; }          
  else if (kd < 4.5) { 
    float x = vC.x * 56., y = vC.y * 20.; vec4 g = texture2D(uConc, vec2(x, y) / 74.); C = vec3(.155, .157, .163) * (.62 + .75 * g.r) * (1. - .35 * smoothstep(.45, .8, g.g)); float px = fwidth(x) * .7 + .05, ln = 0.;
    for (float l = 11.; l < 47.; l += 8.5) { float d = abs(x - l); bool mid = abs(l - 28.) < .1; ln += (1. - smoothstep(.35, .55 + px, d)) * (mid ? 1. : step(fract(y / 24.), .42)) * min(1., .5 / px); } ln += (1. - smoothstep(.3, .5 + px, abs(abs(x - 28.) - 24.5))) * min(1., .5 / px); C = mix(C, vec3(.66), min(1., ln) * (.55 + .45 * step(.36, g.b))); C = mix(C, vec3(.03), smoothstep(.60, .70, g.b) * .85); }
  else if (kd < 5.5) { vec4 k = texture2D(uBrk, m / 24.); C = vec3(.54, .527, .50) * (.24 + .90 * k.b) * (.75 + .5 * a.r) * vIn.x; cN = (k.rg - .5) * 1.5; cR = .96; }   
  else if (kd < 6.5) { vec4 k = texture2D(uBrk, m / 30.); C = vec3(.40, .392, .375) * (.45 + .8 * k.b) * (.6 + .7 * a.r); cN = (k.rg - .5) * .7; }                      
  else if (kd < 7.5) { C = vec3(.36, .357, .345) * (.55 + .8 * a.r) * mix(1.1, .5, smoothstep(.4, .75, b.g)) * vIn.x; cN = (texture2D(uBrk, m / 40.).rg - .5) * .3; }   
  else if (kd < 8.5) { vec2 f = fract(vC), j = min(f, 1. - f) * cell; C = vec3(.56, .56, .55) * (.6 + .6 * a.r) * mix(1.05, .5, smoothstep(.35, .75, str)) * (.45 + .55 * smoothstep(.1, .5, min(j.x, j.y))) * (.85 + .3 * h21(floor(vC))) * vIn.x; cR = .5; }
  else if (kd < 9.5) { 
    vec2 p = vWP.xz; vec4 g = texture2D(uConc, p / 160.), l = texture2D(uConc, p / 1100.), k = texture2D(uBrk, p / 60.); vec2 q = abs(fract(p / 130.) - .5) * 130.; float st = smoothstep(50., 52., max(q.x, q.y)); vec2 q2 = abs(fract(p / 130. + .5) - .5) * 130.; float mk = step(min(q2.x, q2.y), .5) * step(.5, fract((p.x + p.y) / 14.));
    vec3 rb = vec3(.44, .43, .41) * (.35 + .85 * k.b), rd_ = vec3(.17) * (.6 + .8 * g.r) + mk * .22; float rub = smoothstep(.40, .56, l.b * .6 + g.b * .4); C = mix(mix(rb * .8, rd_, st), rb, rub); C = mix(C, vec3(.035), smoothstep(.55, .68, texture2D(uConc, p / 700. + .3).b) * .85); cN = (k.rg - .5) * mix(1.1, .15, st * (1. - rub)); }
  else if (kd < 10.5) C = vec3(.012);
  else if (kd < 11.5) { C = vec3(.60, .60, .585) * (.7 + .45 * a.r) * vIn.x; cR = .42; }
  else if (kd < 12.5) { C = vec3(.02, .024, .03) + .22 * pow(1. - clamp(-rd.z / len, 0., 1.), 3.); cR = .2; }
  else if (kd < 13.5) { C = vec3(.9); cE = vec3(1., .93, .8) * 1.6; }
  else if (kd < 14.5) { 
    vec2 f = fract(vC), g = fract(vC * 5.); vec2 e = min(f, 1. - f) * 100., i = min(g, 1. - g) * 20.; float px = fwidth(vC.x * 100.) + fwidth(vC.y * 100.), bm = max(1. - smoothstep(4., 5. + px, min(e.x, e.y)), (1. - smoothstep(.9, 1.4 + px, min(i.x, i.y))) * clamp(2.2 / px, 0., 1.) * .8); float pn = h21(floor(vC * 5.)); C = vec3(.0); cE = vec3(.80, .82, .84) * mix(.98 * (pn > .10 ? 1. : .62), .46, bm); }
  else { C = vec3(.040, .038, .037) * (.5 + a.r) + vec3(.07, .035, .015) * smoothstep(.5, .8, b.g); cR = .8; }
  if (vIn.w > .5 && kd < 13.5) { C *= 1.6; cE = vec3(.30, .305, .315); }
  if (vIn.w > .3 && vIn.w < .7) cE += C * .30;
  float st_ = mix(.7, 1., smoothstep(-10., 120., vWP.y)); cA = mix(vSh, 1., .12) * st_; if (kd > 13.5 && kd < 14.5) cA = 1.;
}`).replace("#include <color_fragment>","city(diffuseColor.rgb);").replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = cR;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal = normalize(normal + vTv * cN.x + vBv * cN.y);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += cE;`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
reflectedLight.indirectDiffuse *= cA; reflectedLight.indirectSpecular *= cA; reflectedLight.directDiffuse *= mix(cA, 1., .45); reflectedLight.directSpecular *= cA;`)},t}
