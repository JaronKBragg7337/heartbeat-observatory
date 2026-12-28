// A world = one path-traced picture all around, laid on a flat ground, plus the light that made it. The robot is drawn live in the middle.
import * as THREE from 'three'; import { again } from './again.js';
const M = 8, DEC = `vec3 dec(vec3 c){return pow(c,vec3(2.4))*${M.toFixed(1)};}`;
const tl = new THREE.TextureLoader(), wait = u => new Promise((ok, no) => tl.load(u, ok, null, no));
async function pic(u, wrap, aniso = 1) { const t = await again(() => wait(u)); t.colorSpace = THREE.NoColorSpace; t.wrapS = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.wrapT = wrap === 2 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = aniso; return t; }
// Radiance .hdr, the plain run-length kind
async function hdr(u) {
  const b = new Uint8Array(await again(async () => { const r = await fetch(u); if (!r.ok) throw new Error(r.status + ' ' + u); return r.arrayBuffer(); })); let p = 0, s = ''; while (true) { let e = p; while (b[e] !== 10) e++; const l = new TextDecoder().decode(b.subarray(p, e)); p = e + 1; if (/^-Y/.test(l)) { s = l; break; } } const [, h, w] = s.match(/-Y (\d+) \+X (\d+)/).map(Number), out = new Float32Array(w * h * 4), row = new Uint8Array(w * 4);
  for (let y = 0; y < h; y++) {
    if (b[p] === 2 && b[p + 1] === 2 && w > 7 && w < 32768) { p += 4; for (let c = 0; c < 4; c++) { let x = 0; while (x < w) { let n = b[p++]; if (n > 128) { n -= 128; const v = b[p++]; while (n--) row[x++ * 4 + c] = v; } else while (n--) row[x++ * 4 + c] = b[p++]; } } } else { row.set(b.subarray(p, p + w * 4)); p += w * 4; }
    for (let x = 0; x < w; x++) { /* turned a quarter: three.js puts its middle at +X, our pictures at +Z */ const e = row[x * 4 + 3], f = e ? Math.pow(2, e - 136) : 0, i = (y * w + (x + w / 4) % w) * 4; out[i] = row[x * 4] * f; out[i + 1] = row[x * 4 + 1] * f; out[i + 2] = row[x * 4 + 2] * f; out[i + 3] = 1; }
  }
  // three.js looks at pictures from the bottom row up
  const fl = new Float32Array(out.length); for (let y = 0; y < h; y++) fl.set(out.subarray(y * w * 4, (y + 1) * w * 4), (h - 1 - y) * w * 4);
  const hf = new Uint16Array(fl.length); for (let i = 0; i < fl.length; i++) hf[i] = THREE.DataUtils.toHalfFloat(Math.min(fl[i], 60000)); const t = new THREE.DataTexture(hf, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true; return t;
}
export const RING = `uniform sampler2D hzr;vec3 hzc(vec3 p){vec3 d=p-cameraPosition;return texture2D(hzr,vec2(atan(-d.x,d.z)*.15915494+.5/24.,.5)).rgb;}`;
const DIR = `vec2 eq(vec3 d){return vec2(.5-atan(d.x,d.z)*.15915494,.5+asin(clamp(d.y,-1.,1.))*.31830989);}`;
// everything behind the ground: a round wall that stands where the flat floor ends, melting into a far sky higher up
const backMat = () => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, side: THREE.BackSide, uniforms: { pano: { value: null }, wide: { value: null }, wideS: { value: 0 }, dome: { value: 40 }, lift: { value: new THREE.Vector2(9, 26) }, eye: { value: new THREE.Vector3() }, dim: { value: 1 }, tile: { value: null }, tileK: { value: 0 } },
  vertexShader: `varying vec3 vd;void main(){vd=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader: `uniform sampler2D pano,wide,tile;uniform float dome,dim,wideS,tileK;uniform vec2 lift;uniform vec3 eye;varying vec3 vd;${DEC}${DIR}
  void main(){vec3 d=normalize(vd);vec3 q;float t=1e9;if(d.y<-1e-4)t=-eye.y/d.y;vec3 g=eye+d*t;
   if(t<1e8&&dot(g.xz,g.xz)<dome*dome)q=normalize(vec3(g.x,0.,g.z)-vec3(0.,5.,0.));
   else{float a=dot(d.xz,d.xz),b=dot(eye.xz,d.xz),c=dot(eye.xz,eye.xz)-dome*dome;float s=(-b+sqrt(max(b*b-a*c,0.)))/max(a,1e-6);float y=eye.y+d.y*s;vec3 w=normalize(vec3(eye.x+d.x*s,y,eye.z+d.z*s)-vec3(0.,5.,0.));q=normalize(mix(w,d,smoothstep(lift.x,lift.y,y)));}
   vec2 u=eq(q);vec2 dx=dFdx(u),dy=dFdy(u);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);vec3 col=dec(textureGrad(pano,u,dx,dy).rgb);if(wideS>1.&&t<1e8){vec2 wu=vec2(g.x,-g.z)/wideS+.5;float r=length(g.xz);float k=smoothstep(23.,31.,r)*(1.-smoothstep(.36*wideS,.48*wideS,r));if(k>0.)col=mix(col,dec(textureLod(wide,clamp(wu,0.,1.),max(0.,log2(length(vec2(length(dFdx(g.xz)),length(dFdy(g.xz))))*2048./wideS)*.6)).rgb),k);}if(tileK>.001&&t<1e8){float r=length(g.xz),k=tileK*smoothstep(105.,150.,r)*(1.-smoothstep(500.,1500.,r));if(k>.001){vec2 tu=g.xz/150.;float L=log2(max(length(dFdx(g.xz)),length(dFdy(g.xz)))*2048./150.);vec3 w=dec(textureLod(tile,tu,max(0.,L*.8)).rgb)*.6+dec(textureLod(tile,tu*.23+.37,max(0.,L*.8-2.1)).rgb)*.4,av=dec(textureLod(tile,vec2(.5),11.).rgb),lo=dec(textureLod(pano,u,5.).rgb);col=mix(col,lo*w/max(av,vec3(.01)),k);}}gl_FragColor=vec4(col*dim,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` });
// the ground right around the robot: its own picture from straight above, plus the robot's shadow, contact dark and (if wet) its reflection
const groundMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: true, lights: true, defines: {}, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, { map: { value: null }, detail: { value: null }, shade: { value: new THREE.Vector3(.4, .4, .4) }, haze: { value: new THREE.Vector4() }, contact: { value: null }, cbox: { value: new THREE.Vector4(0, 0, 16, 1) }, refl: { value: null }, reflM: { value: new THREE.Matrix4() }, wet: { value: 0 }, useR: { value: 0 }, pano: { value: null }, dim: { value: 1 }, sunOn: { value: 1 }, uT: { value: 0 }, rain: { value: 0 }, beam: { value: new THREE.Vector4() }, beamOn: { value: 0 }, hzr: { value: null }, gsz: { value: 64 }, edge: { value: new THREE.Vector2(29, 21) }, mud: { value: null }, slab: { value: null }, padT: { value: null }, padB: { value: new THREE.Vector4(0, 0, 80, 0) }, mudK: { value: 0 } }]),
  vertexShader: `#include <common>
  #include <shadowmap_pars_vertex>
  varying vec3 wp;varying vec4 rp;uniform mat4 reflM;
  void main(){vec3 transformed=position;vec3 objectNormal=vec3(0.,1.,0.);vec3 transformedNormal=normalMatrix*objectNormal;vec4 worldPosition=modelMatrix*vec4(position,1.);wp=worldPosition.xyz;rp=reflM*worldPosition;gl_Position=projectionMatrix*viewMatrix*worldPosition;
  #include <shadowmap_vertex>
  }`,
  fragmentShader: `#include <common>
  #include <packing>
  #include <bsdfs>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  uniform sampler2D map,detail,contact,refl,pano;uniform vec3 shade;uniform float gsz,mudK;uniform sampler2D mud,slab,padT;uniform vec4 padB;uniform vec2 edge;uniform vec4 haze,cbox;uniform vec4 beam;uniform float wet,useR,dim,sunOn,uT,rain,beamOn;varying vec3 wp;varying vec4 rp;${DEC}${DIR}${RING}
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec2 drops(vec2 p){vec2 r=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?2.2:3.1)+float(k)*7.3;vec2 c=floor(q),f=fract(q)-.5;float a=h21(c),t=fract(uT*.9+a*9.);vec2 o=(vec2(h21(c+3.1),h21(c+8.7))-.5)*.5;vec2 e=f-o;float d=length(e);float w=sin((d-t*.5)*70.)*exp(-abs(d-t*.5)*26.)*(1.-t);r+=e/max(d,.001)*w;}return r;}
  void main(){float r=length(wp.xz);vec2 uv=vec2(wp.x,-wp.z)/gsz+.5;vec3 c=texture2D(map,uv).rgb;float pk=0.;if(padB.w>0.){vec2 pu=vec2(wp.x-padB.x,padB.y-wp.z)/padB.z;vec2 e=.5-abs(pu);pk=smoothstep(0.,3.5/padB.z,min(e.x,e.y));if(pk>0.)c=mix(c,texture2D(padT,pu+.5).rgb,pk);}float near=smoothstep(14.,2.,length(wp-cameraPosition));c*=mix(1.,texture2D(detail,wp.xz/1.5).r*2.,near*.85);if(mudK>0.){float D=length(wp-cameraPosition),f=mudK*(1.-pk*.8)*(1.-smoothstep(30.,80.,D));if(f>.01){vec2 mu=wp.xz/64.;vec3 a=texture2D(mud,mu).rgb,m=textureLod(mud,mu,5.).rgb;float hi=dot(a-m,vec3(.3333))/max(dot(m,vec3(.3333)),.1)*smoothstep(.10,.20,min(dot(textureLod(mud,mu,3.).rgb,vec3(.3333)),dot(m,vec3(.3333))*.55)),sand=1.-texture2D(slab,uv).r;c*=1.+f*(hi*1.15*sand+(texture2D(detail,wp.xz/4.7).r-.5)*.34*(1.-sand)+(texture2D(detail,wp.xz/13.1+.4).r-.5)*.16);}}c=dec(c);
   vec2 cu=(wp.xz-cbox.xy)/cbox.z+.5;vec2 k=vec2(0.);if(cu.x>0.&&cu.x<1.&&cu.y>0.&&cu.y<1.)k=texture2D(contact,cu).rg;float ao=(1.-.90*min(k.r*1.9,1.))*(1.-min(1.55*k.g,.82));
   float sh=1.;
   #if NUM_DIR_LIGHT_SHADOWS > 0
   sh=mix(1.,getShadowMask(),sunOn);
   #endif
   c*=shade*ao+(1.-shade)*sh*mix(1.,ao,.35);
   if(beamOn>0.){vec2 q=wp.xz-beam.xy;float a=dot(q,beam.zw),b=dot(q,vec2(beam.w,-beam.z));if(a>1.)c*=1.+beamOn*exp(-pow((a-8.5)/5.2,2.)-pow(b/(1.3+a*.24),2.))*vec3(.9,1.,1.1);}
   vec3 v=normalize(wp-cameraPosition);
   if(wet>.001){float fr=.02+.98*pow(1.-clamp(-v.y,0.,1.),5.);vec2 rip=(texture2D(detail,wp.xz/3.7).rg-.5)*.10*(1.-wet)+(rain>0.?drops(wp.xz)*rain*.05*near:vec2(0.));vec3 rd=reflect(v,normalize(vec3(rip.x,1.,rip.y)));float puddle=smoothstep(.50,.62,texture2D(detail,wp.xz/23.).r*.5+texture2D(detail,wp.xz/9.7+.3).r*.5+wet*.22-.08);float f=fr*mix(.35,1.,puddle)*wet;
     vec3 sky=dec(textureLod(pano,eq(normalize(vec3(rd.x,abs(rd.y)+.02,rd.z))),mix(5.,3.,puddle)).rgb);c*=1.-.25*puddle*wet;
     if(useR>.5){vec2 q=rp.xy/rp.w*.5+.5+rip*.35;vec4 m=vec4(0.);float bl=mix(.0060,.0014,puddle);for(int i=0;i<5;i++)m+=texture2D(refl,q+vec2(0.,(float(i)-2.)*bl))*.2;sky=mix(sky,m.rgb/max(m.a,.001),clamp(m.a,0.,1.));f=max(f,fr*wet*m.a*.9+.05*m.a*wet);}
     c=mix(c,sky,clamp(f,0.,1.));}
   float hz=1.-exp(-haze.w*length(wp-cameraPosition));c=mix(c,hzc(wp),hz);gl_FragColor=vec4(c*dim,smoothstep(edge.x,edge.y,r));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` });
// fog is brighter toward the sun: 24 colours round the circle
const ringTex = j => { if (j.ringT) return j.ringT; const h = j.haze || { color: [0, 0, 0] }, r = h.ring || Array(24).fill(h.color), a = new Uint16Array(96); r.forEach((c, i) => { for (let k = 0; k < 3; k++) a[i * 4 + k] = THREE.DataUtils.toHalfFloat(c[k]); a[i * 4 + 3] = 15360; }); const t = new THREE.DataTexture(a, 24, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return j.ringT = t; };
export class Worlds {
  constructor(R, scene, base) {
    this.R = R; this.scene = scene; this.base = base; this.all = {}; this.pm = new THREE.PMREMGenerator(R); this.pm.compileEquirectangularShader();
    this.back = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), backMat()); this.back.frustumCulled = false; this.back.renderOrder = -10; scene.add(this.back);
    const g = new THREE.CircleGeometry(30, 64); g.rotateX(-Math.PI / 2); this.floor = new THREE.Mesh(g, groundMat()); this.floor.receiveShadow = true; this.floor.renderOrder = -5; scene.add(this.floor);
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true; const c = this.sun.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 1; c.far = 90; this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .035; this.sun.shadow.radius = 2.2; scene.add(this.sun, this.sun.target);
    // the glow round a work lamp: strongest when you stand in its light
    const q = new THREE.BufferGeometry(); for (const [n, k] of [['position', 3], ['way', 3], ['col', 3]]) q.setAttribute(n, new THREE.BufferAttribute(new Float32Array(4 * k), k)); this.glow = new THREE.Points(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec3 way,col;varying vec3 c;uniform float h;void main(){vec3 e=cameraPosition-position;float d=length(e),f=max(0.,dot(normalize(way),e/d));c=col*(.10+.90*f*f*f);vec4 v=viewMatrix*vec4(position,1.);v.xyz+=normalize(-v.xyz)*.5;gl_Position=projectionMatrix*v;gl_PointSize=min((2.2+5.*f*f)*h*projectionMatrix[1][1]*.5/max(-v.z,.1),h*1.2);}', fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=pow(1.-d,3.4)*.75+pow(max(0.,1.-d*3.2),2.)*1.6;gl_FragColor=vec4(c*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.glow.frustumCulled = false; this.glow.renderOrder = 9; this.glow.visible = false; scene.add(this.glow);
  }
  /** size: 3 = sharp (computers), 2 = phones, 1 = the little boxes. A sharper one replaces a softer one, never the other way */
  load(id, size, gltf) {
    const w = this.all[id] ??= { id, size: 0, jobs: {} }; if (w.size >= size) return Promise.resolve(w); for (let k = 3; k >= size; k--) if (w.jobs[k]) return w.jobs[k];
    const b = this.base + id + '/', v = '?v=' + (globalThis.HBV || 1);
    w.core ??= Promise.all([again(() => fetch(b + 'world.json' + v).then(r => r.json())), hdr(b + 'light.hdr' + v), pic(b + 'detail.jpg' + v, 2, 4)]).then(async ([j, h, d]) => {
      w.j = j; w.detail = d; w.env = this.pm.fromEquirectangular(h).texture; h.dispose(); if (j.wide) w.wide = await pic(b + 'wide.jpg' + v, 0, 8).catch(() => null); if (j.near && !this.bare) { const g = await again(() => (gltf || this.gltf).loadAsync(b + 'near.glb' + v)); w.near = g.scene; w.near.traverse(o => { if (o.isMesh) { const s = o.material; o.material = this.nearMat(s, j); o.castShadow = false; o.receiveShadow = false; } }); w.near.visible = false; this.scene.add(w.near); } });
    return w.jobs[size] = Promise.all([w.core, pic(b + ['', 'pano2.jpg', 'pano2.jpg', 'pano.jpg'][size] + v, 1, 4), pic(b + ['', 'ground1.jpg', 'ground2.jpg', 'ground.jpg'][size] + v, 0, 8)]).then(([, p, g]) => { delete w.jobs[size]; if (size > w.size) { w.pano?.dispose(); w.map?.dispose(); w.pano = p; w.map = g; w.size = size; } else { p.dispose(); g.dispose(); } w.ready = true; return w; }, e => { delete w.jobs[size]; if (!w.j || !w.env) w.core = null; throw e; });
  }
  /** give back the memory of worlds that aren't on the screen */
  trim(keep) { for (const w of Object.values(this.all)) if (w.ready && !keep.includes(w.id) && !Object.keys(w.jobs).length) { w.pano.dispose(); w.map.dispose(); w.pano = w.map = null; w.size = 0; w.ready = false; } }
  nearMat(s, j) {
    const m = new THREE.MeshBasicMaterial({ map: s.map || null, vertexColors: !!s.vertexColors, alphaTest: s.map && (s.alphaTest || s.transparent || s.alphaMode) ? .45 : (s.alphaTest || 0), side: THREE.DoubleSide }); if (m.map) m.map.colorSpace = THREE.NoColorSpace; const h = j.haze || { color: [0, 0, 0], density: 0 };
    m.onBeforeCompile = q => { q.uniforms.hz = { value: new THREE.Vector4(...h.color, h.density) }; q.uniforms.hzr = { value: ringTex(j) }; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wpp;').replace('#include <project_vertex>', '#include <project_vertex>\nwpp=(modelMatrix*vec4(transformed,1.)).xyz;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wpp;uniform vec4 hz;${DEC}${RING}`).replace('#include <opaque_fragment>', `outgoingLight=dec(clamp(diffuseColor.rgb,0.,1.));outgoingLight=mix(outgoingLight,hzc(wpp),1.-exp(-hz.w*length(wpp-cameraPosition)));${j.id === 'jungle' ? 'float tf=smoothstep(7.,16.,wpp.y);outgoingLight=mix(outgoingLight,hzc(wpp),tf*.85);if(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)<smoothstep(.35,1.,tf))discard;' : ''}\n#include <opaque_fragment>`); }; return m;
  }
  /** put this world around the robot. at = where the robot is (for the shadow box) */
  use(id, at, reach = 9) {
    const w = this.all[id]; if (!w?.ready) return null; const j = w.j, f = this.floor.material.uniforms, b = this.back.material.uniforms; for (const o of Object.values(this.all)) if (o.near) o.near.visible = o === w;
    b.pano.value = w.pano; b.wide.value = w.wide || null; b.wideS.value = w.wide ? j.wide : 0; b.dome.value = j.dome || 40; const TALL = { jungle: [48, 100], hangar: [70, 140], studio: [60, 120], snow: [26, 60], night: [26, 60] }; const li = j.lift || TALL[id] || [Math.max(9, (j.dome || 40) * .22), Math.max(22, (j.dome || 40) * .6)]; b.lift.value.set(...li); f.map.value = w.map; f.detail.value = w.detail; f.pano.value = w.pano; f.shade.value.set(...(j.shade || [.4, .4, .4])); const h = j.haze || { color: [0, 0, 0], density: 0 }; f.haze.value.set(...h.color, h.density); f.hzr.value = ringTex(j); this.ring = f.hzr.value; f.wet.value = j.wet || 0; f.rain.value = j.rain || (id === 'night' ? 1 : 0);
    const Lm = j.lamps || []; this.glow.visible = Lm.length > 0; if (Lm.length) { const a = this.glow.geometry.attributes; Lm.slice(0, 4).forEach((l, i) => { const m = Math.max(...l.color, 1e-3); a.position.setXYZ(i, ...l.pos); a.way.setXYZ(i, ...l.toward); a.col.setXYZ(i, ...l.color.map(v => v / m)); }); for (const k in a) a[k].needsUpdate = true; this.glow.geometry.setDrawRange(0, Math.min(4, Lm.length)); } this.scene.environment = w.env; const s = j.sun || { dir: [0, 1, 0], color: [1, 1, 1], strength: 0 }; const on = s.strength > .001; f.sunOn.value = on ? 1 : 0; this.sun.shadow.autoUpdate = on; const leafy = on && s.strength > 2 && Math.max(...(j.shade || [0])) > .6; this.dap = [...s.dir, leafy ? 1 : 0]; this.sun.intensity = on ? s.strength * (leafy ? .55 : 1) : 0; this.sun.color.setRGB(...s.color); const d = new THREE.Vector3(...s.dir).normalize(); this.sun.target.position.copy(at); this.sun.position.copy(at).addScaledVector(d, 45); const c = this.sun.shadow.camera; if (c.right !== reach) { c.left = c.bottom = -reach; c.right = c.top = reach; c.updateProjectionMatrix(); } this.sun.target.updateMatrixWorld(); this.sun.updateMatrixWorld(); return w;
  }
}
