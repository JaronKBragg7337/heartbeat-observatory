// Light, surfaces and the building itself.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
export {THREE};
export const BASE=new URL('../',import.meta.url).href,A=BASE+'assets/';
export const v3=(x,y,z,o=new THREE.Vector3())=>o.set(x,z,-y);
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
// a phone drops a file now and then. Ask again a few times before giving up, whatever is asking.
export const again=async(f,n=3,ms=350)=>{for(let i=1;;i++)try{return await f();}catch(e){if(i>=n)throw e;await new Promise(r=>setTimeout(r,ms*2**(i-1)));}};
{const F=window.fetch.bind(window);window.fetch=(r,o)=>{if((o?.method||r?.method||'GET')!=='GET')return F(r,o);return again(async()=>{const q=await F(r instanceof Request?r.clone():r,o);if(q.status>=500)throw new Error(q.status+' '+q.url);return q;},4);};
 const P=THREE.Loader.prototype,L=P.loadAsync;P.loadAsync=function(...a){return again(()=>L.apply(this,a),2);};}
const draco=new DRACOLoader();draco.setDecoderPath(BASE+'vendor/draco/');draco.setDecoderConfig({type:'wasm'});
export const gltf=new GLTFLoader();gltf.setDRACOLoader(draco);
// A phone gives a page very little room. Once a picture is on the graphics chip its unpacked copy goes away; only the small packed one stays, in case the phone wipes the chip.
const PACK=new Map(),LIVE=new Set(),unpack=async(b,w)=>{const o={premultiplyAlpha:'none',colorSpaceConversion:'none'};if(w)Object.assign(o,{resizeWidth:w,resizeHeight:w,resizeQuality:'high'});const i=await createImageBitmap(b,o);i.src_=b;i.w_=w;return i;};
export function slim(t){const s=t?.source;if(!s?.data?.src_||LIVE.has(t))return t;LIVE.add(t);s.n_=(s.n_||0)+1;t.onUpdate=()=>{s.d_=(s.d_||0)+1;const b=s.data;if(s.d_>=s.n_&&b?.close){s.data={width:b.width,height:b.height,src_:b.src_,w_:b.w_,complete:false};b.close();}};t.addEventListener('dispose',()=>{if(LIVE.delete(t))s.n_--;});return t;}
gltf.register(p=>{if(p.textureLoader.isImageBitmapLoader)p.textureLoader={isImageBitmapLoader:true,load(u,ok,_,bad){fetch(u).then(r=>r.blob()).then(b=>unpack(b)).then(ok,bad);}};return{name:'slim'};});
const tl=new THREE.TextureLoader(),TX=new Map(),WAIT=[];
export const pictures=()=>Promise.race([Promise.all(WAIT),new Promise(r=>setTimeout(r,9000))]);
export function tex(name,{srgb=true,wrap=true,aniso=4,path=A+'tex/'+name+'.webp'}={}){
 if(TX.has(path))return TX.get(path);let ok;WAIT.push(new Promise(r=>ok=r));let tries=0;const t=tl.load(path,ok,undefined,function bad(){if(++tries>4)return ok();setTimeout(()=>new THREE.ImageLoader().load(path,i=>{t.image=i;t.needsUpdate=true;ok();},undefined,bad),350*2**tries);});t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;TX.set(path,t);return t;}
// big pictures are unpacked away from the main thread, so walking stays smooth while they arrive
export async function big(url,w){try{const i=await unpack(await(await fetch(url)).blob(),w);const t=new THREE.Texture(i);t.flipY=false;t.needsUpdate=true;return t;}catch{const t=await tl.loadAsync(url);t.flipY=false;return t;}}
// ---- what time is it in Fort Wayne? The sun outside the glass roof is the real one.
const D2=Math.PI/180;
export function sunAt(ms){const d=ms/864e5+2440587.5-2451545,g=(357.529+.98560028*d)*D2,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*D2,e=(23.439-3.6e-7*d)*D2,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L)),H=((18.697374558+24.06570982441908*d)*15-85.139)*D2-ra,la=41.079*D2;const alt=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H)),az=Math.atan2(-Math.sin(H),Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(H));return{alt:alt/D2,az};}      // az from north, clockwise
export const U={time:{value:0},sky:{value:new THREE.Vector3()},sun:{value:new THREE.Vector3()},lamp:{value:new THREE.Vector3()},env:{value:1},night:{value:0},out:{value:0},sunDir:{value:new THREE.Vector3(0,1,0)},hor:{value:new THREE.Color()},zen:{value:new THREE.Color()}};
export function setTime(ms){
 const{alt,az}=sunAt(ms),day=sm(-7,9,alt),su=sm(-.5,13,alt),low=1-sm(4,22,alt),dusk=sm(-9,-1,alt)*(1-sm(2,14,alt));
 U.sky.value.set(lerp(.030,.80,day)+dusk*.16,lerp(.042,.92,day)+dusk*.02,lerp(.10,1.10,day));U.sun.value.set(2.5,lerp(2.25,1.6,low),lerp(1.85,.82,low)).multiplyScalar(su);
 const l=lerp(1.0,.72,day);U.lamp.value.set(1.10*l,.93*l,.73*l);U.night.value=1-day;U.env.value=lerp(.62,.95,day);
 U.sunDir.value.set(Math.sin(az)*Math.cos(alt*D2),Math.sin(alt*D2),-Math.cos(az)*Math.cos(alt*D2)).normalize();
 U.hor.value.setRGB(lerp(.030,.72,day)+dusk*.62,lerp(.040,.80,day)+dusk*.20,lerp(.075,.90,day)-dusk*.06);U.zen.value.setRGB(lerp(.004,.14,day),lerp(.007,.30,day),lerp(.022,.62,day));
 return{alt,day,su};}
const NM={bark:1,plank:.8,concrete:.35,brick:1,block:.9,roughwood:.8,oak:.25,parquet:.3,asphalt:.8},RO={bark:.95,plank:.75,concrete:.6,brick:.92,oak:.5,parquet:.34,roughwood:.9,block:.92,logend:.8,terrazzo:.20,marble:.16,tiles:.22,carpet:1,funcarpet:1,weave:1,asphalt:.9,snow:.85,sealed:.34};
const HEAD='\nvarying vec3 vWP;uniform float uTime;uniform vec3 uSky,uSun,uLamp;uniform float uEnv;';
// outdoors a shiny thing mirrors the sky, the snow and a dark line of trees, not the bright hall
const OUTREF=`
 uniform float uOut;vec3 outRef(vec3 V,vec3 N,float ro){vec3 r=inverseTransformDirection(normalize(mix(reflect(-V,N),N,ro*ro)),viewMatrix);float y=r.y,b=.02+ro*.5;vec3 sky=uSky*mix(vec3(1.02,1.02,1.),vec3(.34,.50,.82),smoothstep(0.,.75,y)),gr=uSky*vec3(.66,.67,.72)*mix(1.,.42,smoothstep(0.,-.85,y));float h=.16+.05*sin(r.x*8.+r.z*3.)+.03*sin(r.z*17.);vec3 k=mix(gr,sky,smoothstep(-b,b,y));k=mix(k,uSky*vec3(.09,.12,.12),smoothstep(-b,b,y+.03)*(1.-smoothstep(h-b,h+b,y))*(.92-ro*.6));return k+uLamp*.05;}`;
// reflections were caught from one spot, 4.2 metres over the fountain; bend them so they land in the right place
const REF=`
 #ifdef USE_ENVMAP
 vec3 hallRef(vec3 V,vec3 N,float ro){vec3 r=reflect(-V,N);r=normalize(mix(r,N,ro*ro));r=inverseTransformDirection(r,viewMatrix);float R=21.5;vec2 p=vWP.xz;float a=dot(r.xz,r.xz)+1e-5,b=dot(p,r.xz),c=dot(p,p)-R*R;float t=c<0.?(-b+sqrt(max(b*b-a*c,0.)))/a:6.;float tz=r.y>0.?(13.5-vWP.y)/max(r.y,1e-4):(0.-vWP.y)/min(r.y,-1e-4);t=min(t,max(tz,0.));vec3 q=vWP+r*t-vec3(0.,4.2,0.);return textureCubeUV(envMap,normalize(q),ro).rgb*envMapIntensity;}
 #endif`;
const LMF=`
 vec3 lt=vec3(texture2D(uLM,vLm).rgb);lt*=lt;vec3 li=uSky*lt.r+uSun*lt.g+uLamp*lt.b*4.;irradiance+=li*PI;
 #ifdef USE_ENVMAP
 float liL=dot(li,vec3(.3,.5,.2));radiance+=hallRef(geometryViewDir,geometryNormal,material.roughness)*uEnv*mix(clamp(liL*1.6,0.,1.),1.,.35);
 #endif`;
// things on shelves and people: six numbers say how much light comes from each side
const ACF=`
 vec3 wn=inverseTransformDirection(geometryNormal,viewMatrix);vec3 w2=wn*wn;vec3 ac=w2.x*(wn.x>0.?uAC[0]:uAC[1])+w2.y*(wn.y>0.?uAC[4]:uAC[5])+w2.z*(wn.z>0.?uAC[3]:uAC[2]);irradiance+=ac*PI;
 #ifdef USE_ENVMAP
 vec3 aa=(uAC[0]+uAC[1]+uAC[2]+uAC[3]+uAC[4])*.2;vec2 wl=vec2(vWP.x*.30902-vWP.z*.95106,-vWP.x*.95106-vWP.z*.30902);
 if(uOut>.5)radiance+=outRef(geometryViewDir,geometryNormal,material.roughness);else if(wl.y>25.&&wl.y<140.&&abs(wl.x)<42.){/* out in the warehouse: the light around the thing itself, and the rows of lamps under the ceiling */
  float ro=material.roughness;vec3 r=inverseTransformDirection(normalize(mix(reflect(-geometryViewDir,geometryNormal),geometryNormal,ro*ro)),viewMatrix);vec3 q=r*r;vec3 k=q.x*(r.x>0.?uAC[0]:uAC[1])+q.y*(r.y>0.?uAC[4]:uAC[5])+q.z*(r.z>0.?uAC[3]:uAC[2]);k=mix(k,aa,.35)*1.25;
  if(r.y>.04&&wl.y>40.&&wl.y<84.&&vWP.y<7.){float t=(7.7-vWP.y)/r.y;vec2 p=wl+vec2(r.x*.30902-r.z*.95106,-r.x*.95106-r.z*.30902)*t;vec2 g=vec2(abs(fract(p.x/8.+.5)-.5)*8.,abs(fract((p.y-43.3)/7.32+.5)-.5)*7.32);float w=.34+ro*t*.75,e=smoothstep(w+.34,max(.34-w*.4,0.),length(g));k+=uLamp*e*min(7.,2.2/(w*w))*step(abs(p.x),19.)*.55;}
  radiance+=k;
 }else radiance+=hallRef(geometryViewDir,geometryNormal,material.roughness)*uEnv*clamp(dot(aa,vec3(.55)),.12,1.3);
 #endif`;
export const cubeUniform=()=>({value:Array.from({length:6},()=>new THREE.Vector3(.4,.36,.3))});
export function patch(m,{lm=null,ac=null,vc=false,extra=null,key='',vert=null}={}){
 if(lm)m.defines={...m.defines,USE_UV1:''};
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uTime:U.time,uSky:U.sky,uSun:U.sun,uLamp:U.lamp,uEnv:U.env});if(lm)s.uniforms.uLM={value:lm};if(ac){s.uniforms.uAC=ac;s.uniforms.uOut=U.out;}
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uTime;'+(lm?'varying vec2 vLm;':'')).replace('#include <project_vertex>',`#include <project_vertex>
   vec4 wpX=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    wpX=instanceMatrix*wpX;
   #endif
   vWP=(modelMatrix*wpX).xyz;${lm?'vLm=uv1;':''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>'+HEAD+(lm?'varying vec2 vLm;uniform sampler2D uLM;':'')+(ac?'uniform vec3 uAC[6];'+OUTREF:'')).replace('void main() {',REF+'\nvoid main() {').replace('#include <lights_fragment_maps>',lm?LMF:ac?ACF:'');
  if(vc)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb; float fin_=vColor.a; float met_=step(fin_,.4975);').replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(met_>.5?fin_*2.:(fin_-.5)*2.,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=met_;');
  if(vert)vert(s);if(extra)extra(s);
 };m.customProgramCacheKey=()=>key+(lm?'L':ac?'A':'0')+(vc?'V':'');return m;}
const GL={glow:[1,.84,.62,2.6],cove:[1,.80,.55,1.9],neonp:[1,.16,.72,2.6],neona:[1,.42,.08,2.6],neonb:[.35,.66,1,2.2],neong:[.25,1,.68,2.0]};
// the hall floor: a five-pointed star in brass and green, drawn by arithmetic so the lines stay sharp at your feet
const FLOOR=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  float brass_=0.;
  if(vWP.y<.3){vec2 q=vec2(vWP.x,-vWP.z);float pd=-9.,ins=9.,cn=0.;for(int k=0;k<5;k++){float a=(-90.+72.*float(k))*.01745329;float d=dot(q,vec2(cos(a),sin(a)));pd=max(pd,d);float e=-d-4.02;cn+=step(0.,e);ins=min(ins,abs(e));}
   float w=max(fwidth(q.x),fwidth(q.y))*.7;
   #define LN(x,h) (1.-smoothstep(h,h+w+.002,abs(x)))
   float inn=1.-smoothstep(10.52,10.54,pd);float gr=0.;if(pd<10.53)gr=step(.5,cn)*(1.-step(1.5,cn));gr=max(gr,step(10.53,pd)*step(pd,11.05));gr=max(gr,step(20.9,pd)*step(pd,21.45));float dk=step(4.02,pd)*0.+step(cn,.5)*step(pd,10.53);
   vec3 g3=diffuseColor.rgb;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.10,.17,.135),g3*vec3(.30,.44,.37),.55),gr);diffuseColor.rgb=mix(diffuseColor.rgb,g3*vec3(.90,.80,.66),dk*.75);
   brass_=max(LN(ins,.018)*inn,max(LN(pd-10.53,.022),max(LN(pd-11.05,.018),max(LN(pd-20.9,.018),LN(pd-21.45,.018)))));
   float cl=1e9;for(int k=0;k<5;k++){float a=(-54.+72.*float(k))*.01745329;vec2 d=vec2(cos(a),sin(a));if(dot(q,d)>0.)cl=min(cl,abs(q.x*d.y-q.y*d.x));}brass_=max(brass_,LN(cl,.014)*step(11.05,pd)*step(pd,20.9));}
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.56,.25),brass_);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness*(.85+.5*texture2D(map,vMapUv*.13).g*.5),.24,brass_);').replace('#include <metalnessmap_fragment>','float metalnessFactor=brass_;');};
export const GLASS=[];
export function material(name,lm=null){
 const n=name.replace(/\.\d+$/,'');
 if(GL[n]){const[r,g,b,k]=GL[n];return new THREE.MeshBasicMaterial({color:new THREE.Color(r*k,g*k,b*k),side:2});}
 if(n==='glass'||n==='roofglass'||n==='glassfloor'){const m=patch(new THREE.MeshStandardMaterial({color:n==='roofglass'?0xbcd2dc:0xa9c4bf,roughness:.04,metalness:0,transparent:true,opacity:n==='glassfloor'?.42:n==='roofglass'?.10:.10,side:2,depthWrite:false}),{ac:{value:Array.from({length:6},()=>new THREE.Vector3(.2,.2,.2))},key:'glass'+n});m.envMapIntensity=n==='roofglass'?.35:1.0;return m;}
 if(n==='vc')return patch(new THREE.MeshStandardMaterial({vertexColors:true,side:2}),{lm,vc:true,key:'vc'});
 const m=new THREE.MeshStandardMaterial({map:tex(n,{aniso:n==='terrazzo'?8:4}),roughness:RO[n]??.8,vertexColors:true,side:2});if(NM[n]){m.normalMap=tex(n+'_n',{srgb:false});m.normalScale.setScalar(NM[n]);}
 if(n==='oak')m.color.setRGB(1.35,1.32,1.26);
 return patch(m,{lm,key:'tx'+(n==='terrazzo'?'F':''),extra:n==='terrazzo'?FLOOR:null});
}
// ---- light at a point, from the baked probes
const PL=z=>z>4?Math.floor((z+1.5)/5.5):0;/* which floor's points to ask */
export class Probes{
 constructor(b){const h=new Uint32Array(b,0,2),n=this.n=h[0];this.ns=h[1];this.p=new Float32Array(b,8,n*3);this.v=new Uint8Array(b,8+n*12,n*18);this.g=new Map();for(let i=this.ns;i<n;i++){const k=Math.round(this.p[i*3]/2.2)+','+Math.round(this.p[i*3+1]/2.2)+','+PL(this.p[i*3+2]);this.g.set(k,i);}}
 // six colours for probe i, written into an array of vectors
 mix(list,out){for(const o of out)o.set(0,0,0);for(const[i,w]of list)for(let f=0;f<6;f++){const k=i*18+f*3,a=this.v[k]/255,b=this.v[k+1]/255,c=this.v[k+2]/255;out[f].addScaledVector(U.sky.value,a*a*w).addScaledVector(U.sun.value,b*b*w).addScaledVector(U.lamp.value,c*c*4*w);}return out;}
 slot(i,out){return this.mix([[i,1]],out);}
 at(x,y,z,out){const lv=PL(z),gx=x/2.2,gy=y/2.2,ix=Math.floor(gx),iy=Math.floor(gy),l=[];let s=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const i=this.g.get((ix+a)+','+(iy+b)+','+lv);if(i===undefined)continue;const w=(a?gx-ix:1-gx+ix)*(b?gy-iy:1-gy+iy)+.02;l.push([i,w]);s+=w;}if(!s)return out;for(const q of l)q[1]/=s;return this.mix(l,out);}
}
export class Stage{
 constructor(canvas,small){
  const r=this.r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=false;this.small=small;
  const s=this.s=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(60,1,.07,420);this.cam.layers.enable(1);s.fog=null;this.q=[];
  this.sky=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{h:U.hor,z:U.zen,s:U.sunDir,su:U.sun,n:U.night,t:U.time},vertexShader:'varying vec3 d;void main(){d=(modelMatrix*vec4(position,0.)).xyz;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(d,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform vec3 h,z,s,su;uniform float n,t;
   float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}float F(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*N(p);p=p*2.03+7.;w*=.5;}return a;}
   void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(h,z,1.-exp(-y*3.2));float sd=max(dot(q,s),0.);c+=su*(pow(sd,900.)*9.+pow(sd,24.)*.05);
   vec2 p=q.xz/(y+.22)*1.5+t*.004;float cl=smoothstep(.46,.80,F(p))*smoothstep(.02,.25,y);c=mix(c,h*1.12+su*.05,cl*.72);
   if(n>.4){vec2 m=q.xz/(y+.35);float px=max(length(fwidth(m))*.62,2e-5),k=(n-.4)*(1.-cl)*smoothstep(.03,.22,y);for(int l=0;l<3;l++){float sc=l==0?11.:l==1?23.:41.;vec2 u=m*sc+float(l)*17.3,i=floor(u),f=u-i-.5;float e=H(i);if(e>(l==0?.82:.80)){vec2 o=(vec2(H(i+1.7),H(i+9.2))-.5)*.72;float mg=l==0?mix(.7,2.6,pow(H(i+3.1),4.)):(l==1?.42:.16)*mix(.35,1.,H(i+6.3));float r=length(f-o)/sc,w=px*(l==0?1.25:1.);float b=exp(-r*r/(w*w));if(l==0)b+=.05*exp(-r/(w*2.6));b*=1.-(l==0?.25:.12)*sin(t*(2.+e*5.)+e*90.);c+=k*mg*b*mix(vec3(1.,.86,.68),vec3(.78,.88,1.15),H(i+5.5));}}}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});
  const dome=this.dome=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),this.sky);dome.frustumCulled=false;dome.renderOrder=-10;s.add(dome);
  this.parts={};
 }
 // things that come and go sit on layer 1: you see them, but the reflection pass skips them
 loose(o){o.traverse(x=>x.layers.set(1));return o;}
 // new pictures go to the graphics chip one a frame, so nothing freezes while you walk
 soon(L){L=L.filter(t=>t?.image&&!this.r.properties.get(t).__webglTexture);if(!this.live){return Promise.resolve();}return L.length?new Promise(ok=>L.forEach((t,i)=>this.q.push([t,i===L.length-1?ok:null]))):Promise.resolve();}
 // get the shaders ready before anything is shown: once for the eye, once for the reflection pass
 async ready(g){const r=this.r,rt=this.dummy??=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),w=[];try{w.push(r.compileAsync(g,this.cam,this.s));const tm=r.toneMapping,ev=this.s.environment;r.toneMapping=0;this.s.environment=null;r.setRenderTarget(rt);w.push(r.compileAsync(g,this.cam,this.s));r.setRenderTarget(null);this.s.environment=ev;r.toneMapping=tm;await Promise.all(w);}catch{r.setRenderTarget(null);}}
 feed(){const t0=performance.now();while(this.q.length&&performance.now()-t0<5){const[t,ok]=this.q.shift();this.r.initTexture(t);ok?.();}}
 // three grey light pictures become the three colours of one
 async light(n,old=null,size=0){const L=async k=>{const u=A+'core/'+n+'_'+k+'.webp',b=PACK.get(u);if(b)try{const t=new THREE.Texture(await unpack(b));t.needsUpdate=true;return t;}catch{}const t=await big(u);if(t.image.src_)PACK.set(u,t.image.src_);return t;},t=await Promise.all(['sky','sun','lamp'].map(L));for(const q of t){q.flipY=false;q.colorSpace=THREE.NoColorSpace;q.generateMipmaps=false;q.minFilter=THREE.LinearFilter;}await this.soon(t);
  const w=size||t[0].image.width;if(old&&old.width!==w)old.setSize(w,w);const rt=old||new THREE.WebGLRenderTarget(w,w,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,colorSpace:THREE.NoColorSpace});const m=new THREE.ShaderMaterial({uniforms:{a:{value:t[0]},b:{value:t[1]},c:{value:t[2]}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a,b,c;void main(){gl_FragColor=vec4(texture2D(a,u).r,texture2D(b,u).r,texture2D(c,u).r,1.);}',depthTest:false,depthWrite:false});
  const sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);const tm=this.r.toneMapping;this.r.toneMapping=0;this.r.setRenderTarget(rt);this.r.render(sc,new THREE.Camera());this.r.setRenderTarget(null);this.r.toneMapping=tm;for(const x of t){x.dispose();x.image.close?.();}m.dispose();q.geometry.dispose();rt.texture.flipY=false;(this.LM??={})[n]=rt;return rt.texture;}
 // Phones wipe the graphics memory when you switch apps or run low. Pictures come back by themselves; light we painted ourselves does not. So paint it again.
 async relight(){const was=this.live;this.live=false;try{await this.refill();await Promise.all(Object.entries(this.LM||{}).map(([n,rt])=>this.light(n,rt)));this.pm?.dispose();this.pm=null;this.env=null;this.reflect();}finally{this.live=was;}}
 async refill(){const S=new Map();for(const t of LIVE)if(t.source.data?.complete===false)S.set(t.source,[...(S.get(t.source)||[]),t]);const L=[...S];for(let i=0;i<L.length;i+=6)await Promise.all(L.slice(i,i+6).map(async([s,T])=>{try{s.data=await unpack(s.data.src_,s.data.w_);s.d_=0;for(const t of T){t.needsUpdate=true;this.r.initTexture(t);}}catch{}}));}
 // is the painted light really there? look at sixteen dots of it
 dark(){const rt=this.LM?.hall;if(!rt)return false;const r=this.r,s=this.eye??=(()=>{const o=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),m=new THREE.ShaderMaterial({uniforms:{a:{value:rt.texture}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a;void main(){gl_FragColor=texture2D(a,u,4.);}',depthTest:false,depthWrite:false}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),c=new THREE.Scene();q.frustumCulled=false;c.add(q);return{o,c,k:new THREE.Camera(),b:new Uint8Array(64)};})();const tm=r.toneMapping;r.toneMapping=0;r.setRenderTarget(s.o);r.render(s.c,s.k);r.readRenderTargetPixels(s.o,0,0,4,4,s.b);r.setRenderTarget(null);r.toneMapping=tm;let v=0;for(let i=0;i<64;i++)if(i%4<3)v+=s.b[i];return v<60;}
 // a row of small triangles on every tall pane, the way real malls mark their glass
 marks(root){const P=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),seen=new Set();root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||o.userData.k!=='glass')return;const p=o.geometry.attributes.position,I=o.geometry.index,N=I?I.count:p.count;for(let i=0;i<N;i+=3){const g=k=>I?I.getX(i+k):i+k;a.fromBufferAttribute(p,g(0)).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(p,g(1)).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(p,g(2)).applyMatrix4(o.matrixWorld);const y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y),fl=y0>4?Math.floor((y0+.3)/5.5)*5.5:0;if(y0-fl>.2||y0-fl<-.05||y1-y0<2.4)continue;n.subVectors(b,a).cross(c.clone().sub(a)).normalize();if(Math.abs(n.y)>.05)continue;let d0=1e9,d1=-1e9;const tx=-n.z,tz=n.x;for(const q of[a,b,c]){const d=q.x*tx+q.z*tz;d0=Math.min(d0,d);d1=Math.max(d1,d);}if(d1-d0<.5)continue;const off=a.x*n.x+a.z*n.z,key=[Math.min(a.x,b.x,c.x),Math.max(a.x,b.x,c.x),Math.min(a.z,b.z,c.z),Math.max(a.z,b.z,c.z),fl].map(v=>v.toFixed(1)).join();if(seen.has(key))continue;seen.add(key);const w=d1-d0-.16,m=Math.max(2,Math.round(w/.22));for(let j=0;j<=m;j++){const d=d0+.08+w*j/m,x=d*tx+off*n.x,z=d*tz+off*n.z,y=fl+1.32,s=.036;P.push(x-tx*s,y-s*.8,z-tz*s,x+tx*s,y-s*.8,z+tz*s,x,y+s,z);}}});if(!P.length)return;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));const M=new THREE.Mesh(G,this.markMat??=new THREE.MeshBasicMaterial({color:0xd9a441,transparent:true,opacity:.85,side:2,depthWrite:false}));M.renderOrder=7;M.matrixAutoUpdate=false;root.add(M);}
 async part(n){if(this.parts[n])return this.parts[n].ready;const P=this.parts[n]={g:new THREE.Group()};P.ready=(async()=>{const[m,lm]=await Promise.all([gltf.loadAsync(A+'core/'+n+'.glb'),this.light(n)]),M={};m.scene.traverse(o=>{if(!o.isMesh)return;const k=o.material.name.replace(/\.\d+$/,'');o.userData.k=k;o.material=M[k]??=material(k,GL[k]?null:lm);if(/glass/.test(k))o.renderOrder=k==='roofglass'?3:6;o.matrixAutoUpdate=false;o.updateMatrix();});P.g.add(m.scene);if(n==='roof'&&this.up_){m.scene.position.y=this.up_;}this.marks(P.g);this.under(P.g,n);if(this.live){const T=new Set();P.g.traverse(o=>{if(o.isMesh)for(const k of['map','normalMap'])if(o.material[k])T.add(o.material[k]);});await this.soon([...T]);await this.ready(P.g);}this.s.add(P.g);P.ok=true;return P;})();return P.ready;}
 // from a lower floor the edge of the walkway hides whatever stands low in the shops above: chairs, tables, floorboards. Sort those last, and leave them out when the eye is below. Asked per eye, so a doorway to that floor still shows it all
 under(root,n){const f=n==='up'?1:/^[lh]\d/.test(n)?+n.slice(1)-1:0;if(!f)return;const H=f*5.5,lim=H-2.9,v=new THREE.Vector3(),R=[0,1,2,3,4].map(k=>(-90+72*k)*Math.PI/180).map(a=>[Math.cos(a),Math.sin(a)]);root.updateMatrixWorld(true);root.traverse(o=>{const g=o.isMesh&&o.geometry,I=g&&g.index;if(!I||I.count<900||g.groups.length||g.userData.keep!==undefined)return;const p=g.attributes.position,A=I.array,out=new A.constructor(A.length),low=[];let w=0;for(let i=0;i<A.length;i+=3){let z=-99,r=99;for(let k=0;k<3;k++){v.fromBufferAttribute(p,A[i+k]).applyMatrix4(o.matrixWorld);let d=0;for(const[c,q]of R)d=Math.max(d,v.x*c-v.z*q);if(v.y>z)z=v.y;if(d<r)r=d;}if(r>22.6&&z-H<.065*(r-14))low.push(A[i],A[i+1],A[i+2]);else{out[w++]=A[i];out[w++]=A[i+1];out[w++]=A[i+2];}}const keep=w;out.set(low,w);A.set(out);I.needsUpdate=true;g.userData.keep=keep;const N=A.length;o.onBeforeRender=(_,__,cam)=>{g.drawRange.count=!this.showAll&&cam.matrixWorld.elements[13]<lim?keep:N;};});}
 // let go of a part nobody is near: its shapes, its painted light, and the pictures only it uses
 drop(n){const P=this.parts[n];if(!P?.ok)return;delete this.parts[n];P.g.removeFromParent();const used=new Set(),mine=new Set(),mats=new Set(),each=(g,f)=>g.traverse(o=>{if(o.isMesh)f(o);});for(const q of Object.values(this.parts))each(q.g,o=>{for(const k of['map','normalMap'])if(o.material[k])used.add(o.material[k]);});each(P.g,o=>{o.geometry.dispose();mats.add(o.material);for(const k of['map','normalMap'])if(o.material[k]&&!used.has(o.material[k]))mine.add(o.material[k]);});for(const m of mats)m.dispose();for(const[k,t]of TX)if(mine.has(t)){t.dispose();TX.delete(k);}this.LM[n]?.dispose();delete this.LM[n];}
 // the parts of the upper floors you always see: walkways, rails, shop fronts, and the brick outside
 shell(top){const L=['hall','roof'];for(let f=2;f<=top;f++)L.push('h'+(f+1),'x'+(f+1));return L.map(n=>this.part(n));}
 // the glass roof sits on top of however many floors there are
 lift(y){this.up_=y;}
 // light in full or at half size, without a dark moment in between
 async fine(n,on){const rt=this.LM?.[n];if(!rt||this.sizing)return;const full=this.full_??={};full[n]??=rt.width;const w=on?full[n]:full[n]/2;if(rt.width===w)return;this.sizing=1;try{await this.light(n,rt,w);}catch{}this.sizing=0;}
 async data(){const[j,b,w]=await Promise.all([again(()=>fetch(A+'core/mall.json').then(r=>r.json())),again(()=>fetch(A+'core/probes.bin').then(r=>r.arrayBuffer())),fetch(A+'core/snow.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)]);if(w){const q=new Int16Array(w,0,1+new Int16Array(w,0,1)[0]*4);let o=q.length*2;j.snow=[];for(let k=1;k<q.length;k+=4){const n=q[k+2]*q[k+3];j.snow.push([q[k],q[k+1],q[k+2],q[k+3],new Uint8Array(w,o,n)]);o+=n;}}this.probes=new Probes(b);return this.info=j;}
 // look around once from over the fountain, so stone, brass and glass have something true to reflect
 reflect(){const g=this.pm??=new THREE.PMREMGenerator(this.r),old=this.env,p=this.s.position.clone();this.s.position.set(0,-4.2,0);this.s.updateMatrixWorld(true);const tm=this.r.toneMapping;this.r.toneMapping=0;this.s.environment=null;this.env=g.fromScene(this.s,0,.1,300);this.r.toneMapping=tm;this.s.position.copy(p);this.s.updateMatrixWorld(true);this.s.environment=this.env.texture;this.s.environmentIntensity=1;old?.dispose();}
 // everything past the doors: grounds, trees, cars, the road, the town (yard.js). It arrives after the building's own outside part
 trees(){import('./yard.js').then(y=>y.yard(this)).then(()=>window.__mall?.fresh?.()).catch(e=>console.error('outside',e));}
}