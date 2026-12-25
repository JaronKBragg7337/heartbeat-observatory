// The Harlan County courthouse: street steps, lobby, hall, courtroom, jury room. Made by house/build, light painted in ahead of time in four layers.
// x east, y north, z up in every call. On screen that is (x, z, -y).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
const A = new URL('../a/house/', import.meta.url).href, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), D = Math.PI / 180;
const again = async (f, n = 3) => { for (let i = 0; ; i++) try { return await f(); } catch (e) { if (i >= n - 1) throw e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } };
// ---- the light of the day, per part: how much sky, morning sun, late sun and lamp light, in color. Hours in front.
const DAY = [ // hour, sky, sun A (from the south), sun B (low, from the west), lamps
  [0, [.022, .030, .058], [0, 0, 0], [0, 0, 0], 1], [5.6, [.026, .034, .064], [0, 0, 0], [0, 0, 0], 1], [7, [.42, .50, .64], [.10, .07, .045], [0, 0, 0], .9], [8.6, [.80, .88, 1.0], [.95, .82, .64], [0, 0, 0], .72], [10, [.92, .98, 1.06], [1.30, 1.20, 1.02], [0, 0, 0], .62], [13, [.95, 1.0, 1.06], [1.36, 1.27, 1.10], [.05, .05, .04], .60],
  [15, [.88, .90, .92], [.70, .62, .50], [.62, .50, .33], .66], [16, [.80, .79, .78], [.16, .13, .09], [1.25, .92, .54], .74], [17.4, [.36, .33, .38], [0, 0, 0], [.70, .34, .14], .92], [18.4, [.06, .065, .11], [0, 0, 0], [0, 0, 0], 1], [24, [.022, .030, .058], [0, 0, 0], [0, 0, 0], 1]];
const VIEW = 1.44; // how bright white is in a/house/view.webp
const LAMP = [1, .85, .66], WARM = { hall: [1, .88, .72], door: [1, .88, .72] }; // what the lamps look like to eyes in that room
// rooms are seen with eyes that have got used to them: each part has its own exposure for sky, sun and lamps
const GAIN = { front: [.58, 1.16, 1.12, .9], hall: [5, 3, 3, .82], court: [7, 5, 4, .92], jury: [4, 2.2, 2.2, 1.1], door: [1.7, 1.45, 1.3, .82] }; // door = the front doors, which hang in the hall but are seen from the street
const SKY = [[0, [.012, .017, .035], [.030, .032, .045]], [5.6, [.02, .03, .06], [.06, .055, .07]], [7, [.20, .30, .48], [.86, .62, .44]], [8.6, [.20, .38, .66], [.74, .78, .80]], [10, [.17, .36, .68], [.70, .80, .90]], [15, [.18, .35, .64], [.76, .80, .82]], [16, [.20, .33, .56], [.92, .76, .54]], [17.4, [.14, .17, .32], [.90, .42, .20]], [18.4, [.03, .04, .08], [.16, .11, .13]], [24, [.012, .017, .035], [.030, .032, .045]]];
const lampK = (g, l) => g === 'front' ? l * l * l * l : g === 'hall' || g === 'door' ? .5 + .5 * l : .4 + .6 * l;
const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : a + (b - a) * k;
const key = (T, h) => { let i = 0; while (i < T.length - 2 && h >= T[i + 1][0]) i++; const a = T[i], b = T[i + 1], k = clamp((h - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
// ---- one box per room, so reflections land where the wall or the window really is: [low corner, high corner, where the picture was taken] in screen axes
const BOX = { court: [[-6.5, 0, -9.5], [6.5, 6.0, 9.5], [0, 2.0, 0]], hall: [[-13, 0, 9.7], [13, 4.6, 14.5], [0, 2.0, 13.6]], jury: [[6.8, 0, -11.4], [13.2, 3, -4.6], [10, 1.6, -8]], front: null }; BOX.door = BOX.hall;
const RO = { oak: .42, lime: .7, terr: .2, marb: .24, carp: .95, leat: .5, ashlar: .82, grass: .95, conc: .85, asph: .92 }, NM = { oak: .28, ashlar: .9, carp: .55, leat: .7 }, ANI = { terr: 8, carp: 8, conc: 8, asph: 8, signs: 8, oak: 4 };
const HEAD = `
varying vec3 vWP;uniform float uCut;uniform vec3 uMx[4];uniform vec3 uLd;uniform float uEnv;uniform vec3 uB0,uB1,uBp,uC0,uC1,uCp;uniform sampler2D uLM,uTint,uDet;varying vec2 vLm;`;
const REF = `
#ifdef USE_ENVMAP
vec3 roomRef(vec3 V,vec3 N,float ro){vec3 r=reflect(-V,N);r=normalize(mix(r,N,ro*ro));r=inverseTransformDirection(r,viewMatrix);
#ifdef BOXED
 vec3 a=uB0,b=uB1;
 #ifdef TWOBOX
 if(vWP.z>14.52){a=uC0;b=uC1;}
 #endif
 vec3 q=max((a-vWP)/r,(b-vWP)/r);float t=max(min(min(q.x,q.y),q.z),.05);r=vWP+r*t-uBp;
#endif
 return textureCubeUV(envMap,normalize(r),ro).rgb;}
#endif`;
const LIT = `
 // the building carries its own painted light: lamps you add for people do not touch it
 reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);irradiance=vec3(0.);
 vec4 l4=texture2D(uLM,vLm);l4*=l4;vec3 li=(uMx[0]*l4.r+uMx[1]*l4.g+uMx[2]*l4.b+uMx[3]*l4.a)*texture2D(uTint,vLm).rgb*2.;
 #ifdef USE_NORMALMAP_TANGENTSPACE
 li*=clamp(1.+1.25*dot(normal-nonPerturbedNormal,normalize((viewMatrix*vec4(uLd,0.)).xyz)),.45,1.6);
 #endif
 irradiance+=li*PI;
 #ifdef USE_ENVMAP
 {float lu=dot(li,vec3(.3,.55,.15));radiance+=roomRef(geometryViewDir,geometryNormal,material.roughness)*uEnv*clamp(.34+lu*1.1+metalnessFactor*.5,0.,1.35);}
 #endif`;
function patch(m, U, o = {}) {
  if (o.lm) m.defines = { ...m.defines, USE_UV1: '' }; if (o.box) m.defines.BOXED = ''; if (o.two) m.defines.TWOBOX = '';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec2 vLm;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;' + (o.lm ? 'vLm=uv1;' : 'vLm=vec2(0.);'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + HEAD).replace('void main() {', (o.lit ? REF : '') + '\nvoid main() {' + (o.clip ? '\nif(vWP.y>uCut)discard;' : ''));
    if (o.lit) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', LIT)
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor.rgb*1.25;float fin_=vColor.a;float met_=step(fin_,.4975);\n{vec3 fn=abs(normalize(cross(dFdx(vWP),dFdy(vWP))));vec2 p=fn.y>.6?vWP.xz:fn.x>fn.z?vWP.zy:vWP.xy;float a=texture2D(uDet,p*.17).r,b=texture2D(uDet,p*'+(o.vc?'1.9':'.61')+').'+(o.vc?'g':'r')+';diffuseColor.rgb*=1.+(a-.5)*.20+(b-.5)*'+(o.vc?'.09':'.12')+';}')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp((met_>.5?fin_*2.:(fin_-.5)*2.)' + (o.ro || '') + ',.06,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met_*.74;');
    else s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor.rgb*1.25;');
  };
  if (o.glass) { const g = m.onBeforeCompile; m.onBeforeCompile = s => { g(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fr_=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);diffuseColor.a=clamp(.09+fr_*.55,0.,1.);\n#include <opaque_fragment>'); }; }
  m.customProgramCacheKey = () => 'house' + JSON.stringify(o); return m;
}
// West of x=-30 the ground belongs to Canal Street (js/canal.js): cut ours off there, so two grounds never lie on top of each other. Finds nothing to do in a model that already ends there.
function cutWest(G, X = -30) {
  G.updateMatrixWorld(true); const v = new THREE.Vector3();
  G.traverse(o => { const g = o.geometry; if (!o.isMesh || !g.index) return; const P = g.attributes.position, n = P.count, wx = new Float32Array(n), low = new Uint8Array(n); let any = false; for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); wx[i] = v.x; low[i] = v.y < -.5 ? 1 : 0; if (low[i] && v.x < X - .01) any = true; } if (!any) return;
    const I = g.index.array, out = [], add = [], seen = new Map(), mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!seen.has(k)) { seen.set(k, n + add.length); add.push([a, b, (X - wx[a]) / (wx[b] - wx[a])]); } return seen.get(k); };
    for (let i = 0; i < I.length; i += 3) { const T = [I[i], I[i + 1], I[i + 2]]; if (!T.every(a => low[a]) || T.every(a => wx[a] >= X - .01)) { out.push(...T); continue; } const Q = []; for (let k = 0; k < 3; k++) { const a = T[k], b = T[(k + 1) % 3], A = wx[a] >= X, B = wx[b] >= X; if (A) Q.push(a); if (A !== B) Q.push(mid(a, b)); } for (let k = 1; k + 1 < Q.length; k++) out.push(Q[0], Q[k], Q[k + 1]); }
    for (const k in g.attributes) { const q = g.attributes[k], s = q.itemSize, r = new q.array.constructor((n + add.length) * s); r.set(q.array.subarray(0, n * s)); add.forEach(([a, b, t], j) => { for (let c = 0; c < s; c++) r[(n + j) * s + c] = q.array[a * s + c] + (q.array[b * s + c] - q.array[a * s + c]) * t; }); g.setAttribute(k, new THREE.BufferAttribute(r, s, q.normalized)); }
    g.setIndex(out); g.computeBoundingBox(); g.computeBoundingSphere(); });
}
// doors: hinge side is in the shape itself. how far they turn (radians, seen from above, left is plus), how near you must be
const DOORS = {
  front: { at: [0, -22.1], w: .95, leaf: { door_front_l: 1.5, door_front_r: -1.5 }, near: 2.3 }, public: { at: [0, -9.6], w: .95, leaf: { door_public_l: -1.52, door_public_r: 1.52 }, near: 2.3 },
  gate: { at: [0, -1.4], w: .55, leaf: { gate_l: 1.35, gate_r: -1.35 }, near: 1.5, both: true }, gate_jury: { at: [4.5, 5.75], w: .43, leaf: { gate_jury: -1.45 }, near: 1.1 },
  judge: { at: [-3.6, 9.56], w: .48, leaf: { door_judge: 1.45 }, near: 1.35, staff: true }, holding: { at: [-6.56, 4.2], w: .5, leaf: { door_holding: 1.45 }, near: 1.35, staff: true }, jury: { at: [6.6, 7.0], w: .5, leaf: { door_jury: 1.5 }, near: 1.5 } };
const SKYF = `varying vec3 d;uniform vec3 z,h,s,su;uniform float n,r;
 float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}float F(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*N(p);p=p*2.03+7.;w*=.5;}return a;}
 void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(h,z,1.-exp(-y*3.));float sd=max(dot(q,s),0.);c+=su*(pow(sd,700.)*6.+pow(sd,18.)*.07);vec2 p=q.xz/(y+.24)*1.4;float cl=smoothstep(.48,.80,F(p))*smoothstep(.02,.22,y);c=mix(c,h*1.12+su*.10,cl*.75);
 if(n>.02){vec2 m=q.xz/(y+.35)*21.,i=floor(m),f=m-i-.5;float e=H(i);if(e>.80){vec2 o=(vec2(H(i+1.7),H(i+9.2))-.5)*.7;c+=n*(1.-cl)*smoothstep(.04,.25,y)*mix(.25,1.,H(i+3.1))*exp(-dot(f-o,f-o)*260.);}}
 // far trees and roofs, soft with distance, so the lawn does not end in the sky
 if(q.y<.09){float az=atan(q.z,q.x)*9.;float tl=.018+.030*N(vec2(az*1.7,3.))+.016*N(vec2(az*7.,7.))+.007*N(vec2(az*26.,1.));float e=fwidth(q.y)+.0012;vec3 tr=h*mix(vec3(.33,.33,.28),vec3(.46,.47,.41),N(vec2(az*5.,q.y*60.)));vec2 gp=q.xz/max(-q.y,.004);vec3 gr=h*mix(vec3(.30,.35,.17),vec3(.20,.26,.10),clamp(-q.y*2.2,0.,1.))*(.86+.28*N(gp*1.3)*clamp(-q.y*9.,0.,1.)+.10*N(gp*9.)*clamp(-q.y*3.,0.,1.));tr=mix(tr,gr,smoothstep(.004,-.004,q.y));c=mix(c,tr,(1.-smoothstep(tl-e,tl+e,q.y))*.92);}
 c=mix(c,vec3(.105,.082,.060),clamp(r*3.,0.,1.)); // with the roof off the room lies on a plain dark table
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
export async function loadHouse(scene, { renderer, onPart, sky = true } = {}) {
  const gl = new GLTFLoader(), dr = new DRACOLoader(); dr.setDecoderPath('/mall/vendor/draco/'); gl.setDRACOLoader(dr); const pics = new THREE.TextureLoader(), TX = {};
  const info = await again(() => fetch(A + 'house.json').then(r => { if (!r.ok) throw r.status; return r.json(); }), 5), RG = info.range; RG.door = RG.hall;
  const tex = (n, srgb = true) => TX[n] ??= (() => { const t = pics.load(A + n + '.webp'); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = n === 'signs' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = ANI[n] || 3; t.flipY = false; return t; })();
  const cut = { value: 99 }, U = {}, parts = {}, ready = {}, node = {}, LM = {}, ENV = {}, day = { glow: [], lay: [], view: [] };
  const uni = g => U[g] ??= { uCut: cut, uMx: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uLd: { value: new THREE.Vector3(-.45, .8, .35).normalize() }, uEnv: { value: 1 }, uLM: { value: null }, uTint: { value: null }, uDet: { value: tex('det', false) }, uB0: { value: new THREE.Vector3(...(BOX[g]?.[0] || [0, 0, 0])) }, uB1: { value: new THREE.Vector3(...(BOX[g]?.[1] || [0, 0, 0])) }, uBp: { value: new THREE.Vector3(...(BOX[g]?.[2] || [0, 0, 0])) }, uC0: { value: new THREE.Vector3(-6.5, 0, 14.5) }, uC1: { value: new THREE.Vector3(6.5, 7.2, 22) } };
  U.door = { ...uni('hall'), uMx: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uEnv: { value: 1 } };
  // ---- four grey light pictures become the four channels of one
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const draw = (m, rt) => { const r = renderer, o = r.getRenderTarget(), tm = r.toneMapping, ac = r.autoClear; quad.material = m; r.toneMapping = 0; r.autoClear = true; r.setRenderTarget(rt); r.render(qs, qc); r.setRenderTarget(o); r.toneMapping = tm; r.autoClear = ac; };
  async function light(g) {
    const L = await Promise.all(['sky', 'a', 'b', 'lamp'].map(k => again(() => pics.loadAsync(A + 'l_' + g + '_' + k + '.webp')))); for (const t of L) { t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    const w = L[0].image.width, rt = LM[g] ??= new THREE.WebGLRenderTarget(w, w, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, colorSpace: THREE.NoColorSpace });
    const m = new THREE.ShaderMaterial({ uniforms: { a: { value: L[0] }, b: { value: L[1] }, c: { value: L[2] }, e: { value: L[3] } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D a,b,c,e;void main(){gl_FragColor=vec4(texture2D(a,u).r,texture2D(b,u).r,texture2D(c,u).r,texture2D(e,u).r);}', depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false });
    draw(m, rt); m.dispose(); for (const t of L) t.dispose(); uni(g).uLM.value = rt.texture;
  }
  // if a light picture will not come, that part gets one even light instead of none
  const dot = v => { const t = new THREE.DataTexture(new Uint8Array(v), 1, 1); t.needsUpdate = true; return t; }, FLAT = { front: [.62, .35, .2, .02], hall: [.045, .012, .008, .55], court: [.04, .015, .02, .50], jury: [.10, 0, 0, .40] };
  const flat = g => { console.warn('house: even light in', g); uni(g).uLM.value = dot(['sky', 'a', 'b', 'lamp'].map((k, i) => 255 * Math.sqrt(clamp(FLAT[g][i] / RG[g][k])))); };
  // ---- what shiny things see: a round picture of each room, taken once, stored as square roots
  let pm; async function env(g) {
    try { const im = await again(() => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = A + 'e_' + g + '.webp'; })), c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data, f = new Uint16Array(w * h * 4), R = RG[g].env; for (let i = 0; i < w * h; i++) { const j = ((h - 1 - (i / w | 0)) * w + i % w) * 4; for (let k = 0; k < 3; k++) { const v = d[i * 4 + k] / 255; f[j + k] = THREE.DataUtils.toHalfFloat(v * v * v * R); } f[j + 3] = 15360; }
      const t = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.LinearSRGBColorSpace; t.needsUpdate = true; pm ??= new THREE.PMREMGenerator(renderer); const tm = renderer.toneMapping; renderer.toneMapping = 0; const rt = pm.fromEquirectangular(t); renderer.toneMapping = tm; t.dispose(); ENV[g]?.dispose(); ENV[g] = rt; return rt.texture; } catch (e) { console.warn('house: no reflections for', g, e); return null; } }
  function material(n, g, clip, ev) {
    const u = uni(g), o = { lm: true, lit: true, clip, box: !!BOX[g], two: g === 'hall' || g === 'door', vc: n === 'vc' };
    if (n === 'glow' || n === 'lay' || n === 'view') { const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: n === 'view' ? 0 : 2 }); if (n === 'view') m.map = tex('view'); day[n].push([m, g]); return patch(m, u, { clip, k: n === 'view' }); }
    if (n === 'glass') { const m = patch(new THREE.MeshStandardMaterial({ color: 0x9fb3ad, roughness: .05, transparent: true, opacity: .13, side: 2, depthWrite: false, envMap: ev, vertexColors: true }), u, { clip, glass: true }); return m; }
    if (n === 'dark') return new THREE.MeshStandardMaterial({ color: 0x090a0c, roughness: .18, envMap: ev, envMapIntensity: .6 });
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, envMap: ev, side: 2 }), t = n === 'sign' ? 'signs' : n === 'vc' ? null : n; if (t) m.map = tex(t); if (NM[n]) { m.normalMap = tex(n + '_n', false); m.normalScale.setScalar(NM[n]); } if (n === 'leaf') { m.alphaTest = .45; } if (n === 'oak') g === 'front' ? m.color.setRGB(.50, .42, .36) : m.color.setRGB(.86, .83, .80);
    return patch(m, u, o);
  }
  async function part(g, label) {
    uni(g).uTint.value = dot([128, 128, 128, 255]); const [f, ev] = await Promise.all([again(() => gl.loadAsync(A + g + '.glb'), 4), env(g), light(g).catch(() => flat(g)), again(() => pics.loadAsync(A + 'l_' + g + '_tint.webp')).then(t => { t.flipY = false; t.colorSpace = THREE.NoColorSpace; uni(g).uTint.value = t; }).catch(() => 0)]), M = {}, G = new THREE.Group(); G.name = 'house_' + g;
    const N = [...f.scene.children]; for (const o of N) { node[o.name] = o; G.add(o); } if (g === 'front') cutWest(G);
    G.traverse(o => { if (!o.isMesh) return; let r = o; while (r.parent !== G) r = r.parent; const n = o.material.name.replace(/\.\d+$/, ''), clip = /_up$|_top$|clock|case_screen|door_(public|front|jury)/.test(r.name), q = /^(door|fan)_front/.test(r.name) ? 'door' : g, k = n + clip + q; o.material = M[k] ??= material(n, q, clip, ev); if (n === 'view') { const P = o.geometry.attributes.position, uv = o.geometry.attributes.uv, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); uv.setXY(i, (13 - v.z) / 26, 1 - (v.y + 3) / 12.6); } uv.needsUpdate = true; } /* the real town, photographed from inside: canal/build/courtview.mjs */ o.userData.house = n; if (n === 'glass') o.renderOrder = 5; if (n === 'view') o.renderOrder = -5; o.castShadow = o.receiveShadow = false; });
    for (const o of N) if (/^door_(public|jury)/.test(o.name)) loose.add(o);
    parts[g] = G; G.updateMatrixWorld(true); sees(); light_(); if (g === 'court') { const e = node.exhibit_screen, q = e?.isMesh ? e : e?.children[0]; if (q) { const a = q.geometry.attributes.uv; for (let i = 0; i < a.count; i++) a.setY(i, 1 - a.getY(i)); a.needsUpdate = true; scr.m = q; scr.off = q.material; if (scr.want) api.screen(scr.want); } }
    try { const h = G.visible; G.visible = true; scene.add(G); await renderer.compileAsync?.(G, cam0, scene); G.visible = h; } catch { scene.add(G); } sees(); try { onPart?.(label, g); } catch (e) { console.warn(e); } return G;
  }
  // one part that will not load must not take the others with it: say so, carry on, and try it again in a while
  const safe = (g, label) => part(g, label).catch(e => { console.error('house: ' + g + ' did not load', e); setTimeout(() => safe(g, label).then(() => { api.clock(...time); light_(); }), 8000); return null; });
  const loose = new THREE.Group(); loose.name = 'house_doors'; scene.add(loose); // doors between two rooms belong to both
  const cam0 = new THREE.PerspectiveCamera(), scr = {};
  // ---- sky
  let dome = null; const su = { z: { value: new THREE.Vector3() }, h: { value: new THREE.Vector3() }, s: { value: new THREE.Vector3(-.55, .67, .5).normalize() }, su: { value: new THREE.Vector3() }, n: { value: 0 }, r: { value: 0 } };
  if (sky) { dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: su, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: SKYF })); dome.frustumCulled = false; dome.renderOrder = -10; dome.name = 'house_sky'; scene.add(dome); }
  // ---- time of day
  let hour = 10, roof = 0;
  function light_() {
    const [s, a, b, l] = key(DAY, hour), [z, h] = key(SKY, hour), out = clamp((s[0] + s[1] + s[2]) / 2.9), night = clamp(1 - out * 4);
    for (const g in U) { const R = RG[g], G = GAIN[g], V = U[g].uMx.value; if (!R) continue; for (let i = 0; i < 3; i++) { V[0].setComponent(i, s[i] * G[0] * R.sky); V[1].setComponent(i, a[i] * G[1] * R.a); V[2].setComponent(i, b[i] * G[2] * R.b); V[3].setComponent(i, (WARM[g] || LAMP)[i] * lampK(g, l) * G[3] * R.lamp); } U[g].uEnv.value = g === 'front' ? .03 + .97 * out : .45 + .55 * out; }
    for (const [m, g] of day.glow) { const k = g === 'front' || g === 'door' ? .55 + 2.6 * night : 2.1; m.color.setRGB(k, k * .93, k * .80); } for (const [m] of day.lay) m.color.setRGB(.05 + 1.5 * s[0] + .35 * a[0] + .4 * b[0], .05 + 1.5 * s[1] + .35 * a[1] + .36 * b[1], .06 + 1.45 * s[2] + .3 * a[2] + .3 * b[2]); const out3 = ([s, a, b]) => [s[0] * 1.15 + a[0] * .2 + b[0] * .25, s[1] * 1.15 + a[1] * .2 + b[1] * .2, s[2] * 1.15 + a[2] * .2 + b[2] * .15], v0 = out3(key(DAY, 10)), v1 = out3([s, a, b]); for (const [m] of day.view) m.color.setRGB(...v1.map((q, i) => VIEW * q / v0[i])); // taken at ten in the morning
    su.z.value.set(...z); su.h.value.set(...h); su.n.value = night; const lo = hour > 14; su.s.value.set(lo ? -.9 : -.55, lo ? .36 : .67, lo ? .3 : .5).normalize(); su.su.value.set(a[0] + b[0], a[1] + b[1], a[2] + b[2]);
    api.night = night; api.day = out;
  }
  // ---- what is worth drawing from here
  let me = [0, -29, -.96];
  function sees() {
    const [x, y] = me, inC = y > -9.6 && x < 6.55 && x > -8.5, inJ = x > 6.55 && y > 4.4 && y < 11.6, inH = y <= -9.6 && y > -22.1, a = n => doors[n]?.a > .01, k = roof > .001;
    const v = (g, on) => { if (parts[g]) parts[g].visible = on; }, n = (g, on) => { if (node[g]) node[g].visible = on; };
    v('court', k || inC || a('public') || (inJ && a('jury'))); v('jury', k || inJ || a('jury')); v('hall', k || inH || y < -22 || a('public')); v('front', !k && !inC && !inJ); loose.visible = k || y > -23;
    for (const m of ['court_top', 'court_up', 'jury_top', 'jury_up', 'clock_h', 'clock_m', 'jury_clock_h', 'jury_clock_m']) n(m, roof < .995); for (const m of ['hall_top', 'hall_up', 'hall_clock_h', 'hall_clock_m', 'case_screen']) n(m, !k); n('view_west', roof < .5); n('nook', !k && (a('judge') || a('holding'))); su.r.value = roof; if (dome) dome.visible = !inC || k || y < -9;
  }
  // ---- standing and bumping
  const FL = info.floor, SO = info.solid.map(s => ({ x: s[0], y: s[1], hx: s[2], hy: s[3], c: Math.cos(s[4]), s: Math.sin(s[4]), z0: s[5], z1: s[6], door: s[7] }));
  const cell = new Map(), CS = 2; for (const s of SO) { const R = Math.hypot(s.hx, s.hy) + .6; for (let i = Math.floor((s.x - R) / CS); i <= (s.x + R) / CS; i++) for (let j = Math.floor((s.y - R) / CS); j <= (s.y + R) / CS; j++) { const k = i + ',' + j; cell.has(k) || cell.set(k, []); cell.get(k).push(s); } }
  function ground(x, y, z = 0) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null; if (!Number.isFinite(z)) z = 0; let b = null, lo = null; for (const f of FL) if (x >= f[0] && x <= f[1] && y >= f[2] && y <= f[3]) { if (f[4] <= z + .42 && (b === null || f[4] > b)) b = f[4]; if (lo === null || f[4] < lo) lo = f[4]; } return b ?? lo;
  }
  function blocked(x, y, r = .28, z) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null; const L = cell.get(Math.floor(x / CS) + ',' + Math.floor(y / CS)); if (!L) return null; if (!Number.isFinite(z)) z = ground(x, y, 0) ?? 0; let bx = 0, by = 0, bd = 1e-4;
    for (const s of L) { if (s.door && doors[s.door] && doors[s.door].a > .45) continue; if (s.z1 < z + .22 || s.z0 > z + 1.7) continue; const dx = x - s.x, dy = y - s.y, u = dx * s.c + dy * s.s, v = -dx * s.s + dy * s.c, qx = clamp(u, -s.hx, s.hx), qy = clamp(v, -s.hy, s.hy); let ex = u - qx, ey = v - qy, d = Math.hypot(ex, ey), p; if (d >= r) continue; if (d > 1e-6) { p = r - d; ex /= d; ey /= d; } else { const a = s.hx - Math.abs(u), b = s.hy - Math.abs(v); if (a < b) { ex = Math.sign(u) || 1; ey = 0; p = a + r; } else { ex = 0; ey = Math.sign(v) || 1; p = b + r; } } if (p > bd) { bd = p; bx = (ex * s.c - ey * s.s) * p; by = (ex * s.s + ey * s.c) * p; } }
    return bd > 1e-4 ? [bx, by] : null;
  }
  // ---- doors. d.hold = true keeps one open, false keeps it shut, null lets it mind itself
  const doors = {}; for (const n in DOORS) doors[n] = { ...DOORS[n], a: 0, want: 0, hold: null, side: 1, linger: 0 };
  function swing(dt, p, P) {
    let moved = false; for (const n in doors) { const d = doors[n]; let near = false; for (const q of d.staff ? P : [p, ...P]) { if (!q) continue; const dx = q[0] - d.at[0], dy = q[1] - d.at[1], R = d.a > .1 ? d.near + .35 : d.near; if (dx * dx + dy * dy < R * R) { near = true; if (d.both && d.a < .02) d.side = dy < 0 ? 1 : -1; } } d.linger = near ? .5 : Math.max(0, d.linger - dt); const w = d.want = d.hold ?? (near || d.linger > 0) ? 1 : 0; if (d.a !== w) { const v = dt * (w ? 2.3 : 1.25); d.a = w ? Math.min(1, d.a + v) : Math.max(0, d.a - v); moved = true; const e = d.a * d.a * (3 - 2 * d.a); for (const l in d.leaf) if (node[l]) node[l].rotation.y = d.leaf[l] * e * (d.both ? d.side : 1); } } return moved;
  }
  const hand = (n, ax, a) => { if (node[n]) node[n].quaternion.setFromAxisAngle(ax, -a); }, E = new THREE.Vector3(-1, 0, 0), S = new THREE.Vector3(0, 0, 1); let time = [8, 41];
  const api = {
    parts, ready, nodes: node, doors, seats: info.seats, ground, blocked, sky: dome, night: 0, day: 1,
    setRoof(k) { roof = clamp(+k || 0); cut.value = roof <= 0 ? 99 : 6.7 + (1.5 - 6.7) * Math.min(1, roof / .98); sees(); },
    setDay(t) { t = Number.isFinite(+t) ? +t : 10; if (t <= 1) t = t <= 0 ? 0 : 5.6 + clamp(t) * 4.4; hour = ((t % 24) + 24) % 24; light_(); },
    clock(h, m = 0) { time = [h, m]; const a = (h % 12 + m / 60) * 30 * D, b = m * 6 * D; hand('clock_h', E, a); hand('clock_m', E, b); hand('jury_clock_h', E, a); hand('jury_clock_m', E, b); hand('hall_clock_h', S, a); hand('hall_clock_m', S, b); },
    screen(t) { scr.want = t || null; if (!scr.m) return; if (!t) { scr.m.material = scr.off; return; } scr.on ??= new THREE.MeshBasicMaterial({ toneMapped: false }); scr.on.color.setScalar(.94); scr.on.map = t; scr.on.needsUpdate = true; scr.m.material = scr.on; },
    update(dt, p, people = []) { if (p) me = p; swing(Math.min(.1, dt || 0), p, people || []); sees(); },
    /** phones can wipe painted light when the app is left; this paints it again */
    async relight() { pm?.dispose(); pm = null; for (const g in parts) { await light(g); const e = await env(g); parts[g].traverse(o => { if (o.isMesh && o.material.envMap) o.material.envMap = e; }); } light_(); } };
  /** the light for people standing here: numbers for one HemisphereLight and one DirectionalLight that agree with the painted light */
  const PR = (info.probes || []).map(p => ({ g: p[0], x: p[1], y: p[2], z: p[3], v: p.slice(4) })); api.light = (x, y, z = 1.3) => {
    const g = y < -22.1 ? 'front' : y < -9.6 ? 'hall' : x > 6.6 && y > 4.4 ? 'jury' : 'court', [s, a, b, l] = key(DAY, hour), G = GAIN[g], W = [s, a, b, (WARM[g] || LAMP).map(v => v * lampK(g, l))], q = Array.from({ length: 6 }, () => [0, 0, 0]); let sum = 0;
    for (const p of PR) { if (p.g !== g) continue; const w = 1 / (.4 + ((p.x - x) ** 2 + (p.y - y) ** 2 + 2 * (p.z - z) ** 2)) ** 2; sum += w; for (let d = 0; d < 6; d++) for (let k = 0; k < 4; k++) { const v = p.v[k * 6 + d] * G[k] * w; q[d][0] += v * W[k][0]; q[d][1] += v * W[k][1]; q[d][2] += v * W[k][2]; } }
    if (!sum) return null; for (const c of q) for (let i = 0; i < 3; i++) c[i] /= sum; const Y = c => c[0] * .3 + c[1] * .55 + c[2] * .15, [e, w, n, so, up, dn] = q, d = [Y(e) - Y(w), Y(n) - Y(so), Math.max(.15, (Y(up) - Y(dn)) * .8)], L = Math.hypot(...d) || 1, dir = d.map(v => v / L), side = dir.map((v, i) => [[w, e], [so, n], [dn, up]][i][v > 0 ? 1 : 0]), hue = [0, 1, 2].map(i => side[0][i] * Math.abs(dir[0]) + side[1][i] * Math.abs(dir[1]) + side[2][i] * Math.abs(dir[2])), hy = Y(hue) || 1, S4 = (Y(e) + Y(w) + Y(n) + Y(so)) / 4, den = dir[2] / 2 - (Math.abs(dir[0]) + Math.abs(dir[1])) / 4, D_ = L * clamp(den > .06 ? ((Y(up) + Y(dn)) / 2 - S4) / den / L : .6, .38, .8); // one sun and one soft light that add up to the same light on every side of a head
    const FILL = g === 'front' ? 1 : 1.2; // indoors, faces get a little more than the room gives, so you can read them
    return { dir, color: hue.map(v => v / hy), power: D_ * Math.PI * FILL, sky: up.map((v, i) => FILL * Math.max(.03, v * .25, v - D_ * dir[2] * hue[i] / hy)), ground: dn.map(v => FILL * Math.max(.03, v)), hemi: Math.PI };
  };
  renderer.domElement?.addEventListener?.('webglcontextrestored', () => setTimeout(() => api.relight(), 60));
  await Promise.all([safe('front', 'The street and the steps are ready'), safe('hall', 'The hall is ready')]); const cl = () => api.clock(...time); cl(); light_();
  ready.court = safe('court', 'The courtroom is ready').then(g => { cl(); return g; }); ready.jury = ready.court.then(() => safe('jury', 'The jury room is ready')).then(g => { cl(); return g; });
  return api;
}
