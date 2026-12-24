// Light, materials, places and trees.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {ZONES,X0,X1,ground} from './land.js';
export const BASE=new URL('../',import.meta.url).href,A=BASE+'assets/';
export const v3=(x,y,z,o=new THREE.Vector3())=>o.set(x,z,-y);
export const SUN=v3(-.58,-.70,.42).normalize();
const draco=new DRACOLoader();draco.setDecoderPath(BASE+'vendor/draco/');draco.setDecoderConfig({type:'wasm'});
export const gltf=new GLTFLoader();gltf.setDRACOLoader(draco);
const tl=new THREE.TextureLoader(),TX=new Map(),WAIT=[];
// every picture asked for so far has arrived (or 7 seconds have gone by)
export const pictures=()=>Promise.race([Promise.all(WAIT),new Promise(r=>setTimeout(r,7000))]);
export function tex(name,{srgb=true,wrap=true,aniso=4,path=A+'tex/'+name+'.webp'}={}){
 if(TX.has(path))return TX.get(path);let ok;const w=new Promise(r=>ok=r);const t=tl.load(path,ok,undefined,ok);WAIT.push(w);t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;TX.set(path,t);return t;}
export const U={time:{value:0},rooms:{value:Array.from({length:8},()=>new THREE.Vector4(0,0,0,0))},roomL:{value:new Float32Array(8)}};
const NM={stackside:0,bark:1.0,mud:.8,gravel:.8,plank:.8,iron:.8,concrete:.5,rust:.6,brick:1,roughwood:.8,block:.9,oak:.25,parquet:.35},ROUGH={bark:.95,plank:.8,iron:.42,concrete:.82,precast:.9,rust:.8,brick:.92,oak:.62,parquet:.38,roughwood:.9,block:.95,stackside:.85,stackend:.88,logend:.8,twigs:.95,oakleaf:.9};
// light: the baked picture carries sky, lamps and bounce. The sun is live, so moving things cast real shadows.
const LMF=`
 vec3 lmT=texture2D(uLM,vLm).rgb; lmT=lmT*lmT*3.0; lmT=mix(vec3(dot(lmT,vec3(.25,.6,.15))),lmT,uSat)*vec3(1.05,1.,.97); irradiance+=lmT*PI; 
 #ifdef USE_ENVMAP
 radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*clamp(dot(lmT,vec3(.4))/.5,0.,1.);
 #endif
`;
const MVF=`
 #ifdef USE_ENVMAP
 float inR=0.,lvR=0.; for(int i=0;i<8;i++){vec4 r=uRooms[i]; if(r.z<=r.x)continue; vec2 d=min(vWP.xz-r.xy,r.zw-vWP.xz); float k=smoothstep(-.5,1.2,min(d.x,d.y))*(1.-smoothstep(5.5,7.5,vWP.y)); if(k>inR){inR=k;lvR=uRoomL[i];}}
 vec3 wn=inverseTransformDirection(geometryNormal,viewMatrix);
 iblIrradiance+=getIBLIrradiance(geometryNormal)*(1.-inR)+inR*lvR*vec3(1.,.93,.83)*PI*(.42+.20*wn.y+.10*wn.z);
 radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*mix(1.,.30,inR);
 #endif
`;
function patch(m,{lm=null,vc=false,extra=null,key=''}={}){
 if(lm){m.defines={...m.defines,USE_UV1:''};}
 m.onBeforeCompile=s=>{
  s.uniforms.uTime=U.time;if(lm){s.uniforms.uLM={value:lm};s.uniforms.uSat={value:lm.sat??.62};}else{s.uniforms.uRooms=U.rooms;s.uniforms.uRoomL=U.roomL;}
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;'+(lm?'varying vec2 vLm;':'')).replace('#include <project_vertex>',`#include <project_vertex>
   vec4 wpX=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    wpX=instanceMatrix*wpX;
   #endif
   vWP=(modelMatrix*wpX).xyz;${lm?'vLm=uv1;':''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uTime;'+(lm?'varying vec2 vLm;uniform sampler2D uLM;uniform float uSat;':'uniform vec4 uRooms[8];uniform float uRoomL[8];')).replace('#include <lights_fragment_maps>',lm?LMF:MVF);
  if(vc)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb; float fin_=vColor.a; float met_=step(fin_,.4975);').replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(met_>.5?fin_*2.:(fin_-.5)*2.,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=met_;');
  if(extra)extra(s);
 };m.customProgramCacheKey=()=>key+(lm?'L':'M')+(vc?'V':'');return m;}
export function charMat(t){return patch(new THREE.MeshStandardMaterial({map:t,roughness:.78,alphaTest:.45,side:2}),{key:'person'});}
export function plain(o,vcol=false){return patch(new THREE.MeshStandardMaterial(o),{key:'plain'+(o.map?'m':'')+(o.normalMap?'n':'')+(vcol?'c':'')});}
// one maker for every material name the builders use
const GL={glow:[1,.80,.52,3.2],skylight:[.82,.91,1,2.2],lamp:[1,.95,.82,1.2],amber:[1,.42,.04,.9],red:[.9,.05,.03,.5],green:[.1,1,.35,3]};
export function material(name,lm=null){
 const n=name.replace(/\.\d+$/,'');
 if(GL[n]){const[r,g,b,k]=GL[n];return new THREE.MeshBasicMaterial({color:new THREE.Color(r*k,g*k,b*k),side:2});}
 if(n==='glass')return patch(new THREE.MeshStandardMaterial({color:0x9fb4b8,roughness:.05,metalness:0,transparent:true,opacity:.16,side:2,depthWrite:false}),{lm:null,key:'glass'});
 if(n==='vc')return patch(new THREE.MeshStandardMaterial({vertexColors:true,side:lm?2:0}),{lm,vc:true,key:'vc'});
 if(n==='road2'||n==='road4'||n==='lane1')return road(n,lm);
 const alpha=n==='twigs'||n==='oakleaf';
 const m=new THREE.MeshStandardMaterial({map:tex(n),roughness:ROUGH[n]??.8,metalness:n==='iron'?.45:0,vertexColors:true,side:alpha?2:(lm?2:0)});if(NM[n]&&!alpha){m.normalMap=tex(n+'_n',{srgb:false});m.normalScale.setScalar(NM[n]);}
 if(n==='oak')m.color.setRGB(1.62,1.58,1.5);if(n==='parquet')m.color.setRGB(1.0,.92,.84);
 if(alpha){m.alphaTest=.30;m.alphaToCoverage=true;}
 return patch(m,{lm,key:'tx'});
}
function road(n,lm){
 const m=new THREE.MeshStandardMaterial({map:tex('asphalt'),normalMap:tex('asphalt_n',{srgb:false}),roughness:.86,side:2});
 return patch(m,{lm:null,key:n,extra:s=>{s.uniforms.uNo={value:tex('noise',{srgb:false})};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uNo;').replace('#include <map_fragment>',`
  vec2 q=vMapUv; vec3 as=texture2D(map,q*.4).rgb; float no=texture2D(uNo,q*.05).r,n2=texture2D(uNo,q*.31).r; float w=smoothstep(.30,.62,n2);
  as=mix(vec3(dot(as,vec3(.33))),as,.4)*1.25*mix(.80,1.12,no); float tr=0.;
  ${n==='road2'?'tr=exp(-pow((q.y-1.05)/.33,2.))+exp(-pow((q.y-2.95)/.33,2.));':n==='road4'?'tr=exp(-pow((mod(q.y-2.2,3.6)-.95)/.34,2.))+exp(-pow((mod(q.y-2.2,3.6)-2.75)/.34,2.));':'tr=exp(-pow((q.y-1.05)/.3,2.))+exp(-pow((q.y-2.85)/.3,2.));'}
  as*=1.-.20*tr; as=mix(as,vec3(.62,.63,.66),smoothstep(.60,.8,no)*.10);
  float yl=0.,wh=0.; float e=.035;
  ${n==='road2'?'yl=smoothstep(.06,.09,q.y)*(1.-smoothstep(.19,.22,q.y)); wh=smoothstep(3.52,3.55,q.y)*(1.-smoothstep(3.65,3.68,q.y));':n==='road4'?'yl=smoothstep(.55,.58,q.y)*(1.-smoothstep(.69,.72,q.y)); wh=smoothstep(7.72,7.75,q.y)*(1.-smoothstep(7.86,7.89,q.y)); wh=max(wh,smoothstep(4.08,4.11,q.y)*(1.-smoothstep(4.21,4.24,q.y))*step(mod(q.x,12.),3.));':'wh=smoothstep(.12,.15,q.y)*(1.-smoothstep(.25,.28,q.y))+smoothstep(3.62,3.65,q.y)*(1.-smoothstep(3.75,3.78,q.y));'}
  as=mix(as,vec3(.72,.50,.06),yl*mix(.55,.95,w)); as=mix(as,vec3(.74,.74,.72),clamp(wh,0.,1.)*mix(.5,.95,w)); diffuseColor.rgb*=as;`);}});
}
export function groundMat(zone,lm,plain=false){
 const m=new THREE.MeshStandardMaterial({roughness:.95});const un=zone?{uMix:{value:tex('',{srgb:false,wrap:false,path:A+'world/'+zone+'_mix.webp'})},uWood:{value:tex('',{srgb:false,wrap:false,path:A+'world/'+zone+'_wood.webp'})}}:{};
 return patch(m,{lm,key:plain?'gp':'g',extra:s=>{Object.assign(s.uniforms,un,{tLe:{value:tex('leaves')},tMu:{value:tex('mud')},tGr:{value:tex('gravel')},tGs:{value:tex('grass')},uNo:{value:tex('noise',{srgb:false})}});
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tLe,tMu,tGr,tGs,uNo;'+(plain?'':'uniform sampler2D uMix,uWood;')).replace('#include <map_fragment>',`
  vec2 q=vWP.xz; float n1=texture2D(uNo,q*.021).r,n2=texture2D(uNo,q*.13).r,n3=texture2D(uNo,q*.61).r;
  vec3 le=mix(texture2D(tLe,q*.42).rgb,texture2D(tLe,q.yx*.17+.3).rgb,.35+.3*n1)*mix(vec3(.96,.86,.78),vec3(1.14,1.01,.90),n1); le=mix(vec3(dot(le,vec3(.3,.6,.1)))*vec3(1.08,.98,.86),le,.62);
  vec3 gs=mix(texture2D(tGs,q*.45).rgb,texture2D(tGs,q.yx*.13).rgb,.4)*mix(vec3(1.0,.98,.72),vec3(1.25,1.12,.80),n1);
  ${plain?'vec3 c=le*vec3(.80,.80,.82); float wet=0.; vec3 mx=vec3(0.,0.,smoothstep(.55,.75,n1)*.6);':`vec3 mx=texture2D(uMix,vLm).rgb; float wd=texture2D(uWood,vLm).r; vec3 c=mix(gs,le,smoothstep(.25,.75,wd+(n2-.5)*.7));
  vec3 mu=mix(texture2D(tMu,q*.33).rgb,texture2D(tMu,q.yx*.11).rgb,.35)*vec3(.95,.86,.76); vec3 gr=mix(texture2D(tGr,q*.55).rgb,texture2D(tGr,q.yx*.21).rgb,.35); gr=mix(vec3(dot(gr,vec3(.35,.5,.15))),gr,.22)*vec3(1.62,1.56,1.46)*mix(.78,1.08,n1);
  float a=smoothstep(.30,.70,mx.r+(n2-.5)*.5+(n3-.5)*.25); c=mix(c,gr,a); float b=smoothstep(.30,.72,mx.g+(n2-.5)*.6); c=mix(c,mu,b); float wet=b*smoothstep(.45,.75,n2);`}
  float sn=smoothstep(.42,.60,mx.b*.9+(n2-.5)*.35+(n3-.5)*.18); c=mix(c,vec3(.80,.84,.90)*(.92+.12*n3),sn*.95); c*=1.-.35*wet; diffuseColor.rgb*=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.96,.34,wet*.8);');}});
}
export class Stage{
 constructor(canvas,small){
  const r=this.r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.22;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const s=this.s=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(56,1,.08,900);s.fog=new THREE.Fog(0xc9c3bd,60,520);
  const sun=this.sun=new THREE.DirectionalLight(new THREE.Color(1,.86,.69),4.2);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=2.2;s.add(sun,sun.target);this.setShadow(34);
  // the sky
  const sky=tex('sky',{srgb:false,wrap:false});sky.wrapS=THREE.RepeatWrapping;sky.generateMipmaps=false;sky.minFilter=THREE.LinearFilter;const off=(Math.atan2(SUN.z,SUN.x)-.1*Math.PI*2)/(Math.PI*2);
  const sm=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:true,uniforms:{t:{value:sky},o:{value:off},sun:{value:SUN},g:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform sampler2D t;uniform float o,g;uniform vec3 sun;
   void main(){vec3 n=normalize(d);float el=asin(clamp(n.y,-1.,1.));float v=(.5-el/3.14159265)*1024./536.;vec3 e=texture2D(t,vec2(atan(n.z,n.x)/6.2831853+.5-o,clamp(v,0.,.995))).rgb;e*=e;vec3 c=min(e/max(1.-e,.02),vec3(6.));
   float h=exp(-max(n.y,0.)*9.);c=mix(c,vec3(.86,.80,.74),h*.55);if(g>.5&&n.y<0.)c=mix(c,vec3(.20,.155,.105),smoothstep(0.,-.12,n.y));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),sm);dome.frustumCulled=false;dome.renderOrder=-10;s.add(dome);this.sky=sm;this.skyTex=sky;
  this.zones={};this.near=[];this.lastLod=new THREE.Vector3(1e9,0,0);
 }
 async init(){ // the sky also lights everything that moves
  await new Promise(ok=>{const t=this.skyTex;const w=()=>t.image&&t.image.complete&&t.image.width?ok():setTimeout(w,20);w();});
  this.skylight();
  const paint=n=>new THREE.TextureLoader().loadAsync(A+'props/'+n+'.webp').then(t=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return plain({map:t,roughness:.34,envMapIntensity:1.15});});const[t,p,k,k1,k2]=await Promise.all([gltf.loadAsync(A+'props/trees.glb'),gltf.loadAsync(A+'props/props.glb'),gltf.loadAsync(A+'props/pickup.glb'),paint('pickup'),paint('pickup2')]);this.trees={};t.scene.traverse(o=>{if(o.isMesh){const root=o.parent&&!o.parent.isMesh&&o.parent!==t.scene&&o.parent.type!=='Scene'?o.parent.name||o.name:o.name;(this.trees[root.replace(/_\d+$/,'')]??=[]).push(o);}});
  this.props={};this.mats=new Map();const shared=n=>{if(!this.mats.has(n))this.mats.set(n,material(n));return this.mats.get(n);};this.shared=shared;p.scene.traverse(o=>{if(o.isMesh){o.material=shared(o.material.name);o.castShadow=true;o.receiveShadow=true;if(['lamp','amber','red'].includes(o.material.name))o.castShadow=false;}});for(const c of p.scene.children)this.props[c.name]=c;for(const[n,m]of[['pickup',k1],['pickup2',k2]]){const o=k.scene.getObjectByName('pickup').clone(true);o.traverse(q=>{if(q.isMesh){q.material=m;q.castShadow=q.receiveShadow=true;}});this.props[n]=o;}this.propScene=p.scene;
  this.forest();this.far();
 }
 skylight(){ // the sky lights everything. Made on the graphics chip, so it has to be made again if the phone wiped that
  const g=new THREE.PMREMGenerator(this.r),es=new THREE.Scene(),m=this.sky.clone();m.uniforms.t.value=this.skyTex;m.uniforms.g.value=1;m.toneMapped=false;m.fragmentShader=m.fragmentShader.replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');es.add(new THREE.Mesh(new THREE.SphereGeometry(5,40,24),m));m.vertexShader='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  this.s.environment=g.fromScene(es,.02,.1,20).texture;this.s.environmentIntensity=.92;}
 setShadow(r){const c=this.sun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=230;c.updateProjectionMatrix();this.shR=r;}
 aim(p){const r=this.shR,t=2*r/this.sun.shadow.mapSize.x,s=this.sun,z=SUN,x=new THREE.Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x);const a=Math.round(p.dot(x)/t)*t,b=Math.round(p.dot(y)/t)*t,c=p.dot(z);s.target.position.set(0,0,0).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,c);s.position.copy(s.target.position).addScaledVector(z,110);}
 // ---- places
 async load(id){
  if(this.zones[id])return this.zones[id].ready;const Z=this.zones[id]={id,g:new THREE.Group(),info:null};Z.ready=(async()=>{
   const[j,m]=await Promise.all([fetch(A+'world/'+id+'.json').then(r=>r.json()),gltf.loadAsync(A+'world/'+id+'.glb')]);if(this.zones[id]!==Z)return Z;Z.info=j;
   const lmG=tex('',{srgb:false,wrap:false,aniso:1,path:A+'world/'+id+'_ground_lm.webp'}),lmB=tex('',{srgb:false,wrap:false,aniso:1,path:A+'world/'+id+'_built_lm.webp'});Z.tex=[lmG,lmB];lmG.sat=lmB.sat=id==='store'?.22:.62;const M={};
   m.scene.traverse(o=>{if(!o.isMesh)return;const n=o.material.name.replace(/\.\d+$/,'');const gr=n==='ground',rd=/^(road2|road4|lane1)$/.test(n);o.material=gr?groundMat(id,lmG):M[n]??=material(n,GL[n]?null:rd?lmG:lmB);o.receiveShadow=true;o.castShadow=!gr&&!rd&&!GL[n]&&n!=='glass';if(n==='glass')o.renderOrder=5;o.matrixAutoUpdate=false;o.updateMatrix();});
   Z.g.add(m.scene);this.signs(Z,j.signs);this.s.add(Z.g);this.lastLod.x=1e9;this.rooms();return Z;})();return Z.ready;}
 drop(id){const Z=this.zones[id];if(!Z)return;delete this.zones[id];this.s.remove(Z.g);Z.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.userData?.sign&&o.material.map.dispose();o.material.dispose?.();}});for(const t of Z.tex||[]){t.dispose();}for(const[k,t]of TX)if(k.includes('/world/'+id+'_')){t.dispose();TX.delete(k);}this.rooms();this.lastLod.x=1e9;}
 rooms(){let i=0;for(const Z of Object.values(this.zones))for(const r of Z.info?.inside||[]){if(i>=8)break;U.rooms.value[i].set(r[0],-r[3],r[2],-r[1]);U.roomL.value[i]=r[4];i++;}for(;i<8;i++)U.rooms.value[i].set(0,0,0,0);}
 want(x){const i=ZONES.findIndex(z=>x<z.x1),k=i<0?ZONES.length-1:i,z=ZONES[k],need=new Set([z.id]);if(x>z.x1-115&&ZONES[k+1])need.add(ZONES[k+1].id);if(x<z.x0+115&&ZONES[k-1])need.add(ZONES[k-1].id);for(const id of need)this.load(id).catch(e=>console.error(id,e));for(const id of Object.keys(this.zones)){const j=ZONES.findIndex(z=>z.id===id);if(Math.abs(j-k)>1&&this.zones[id].info)this.drop(id);}return this.load(z.id);}
 signs(Z,list){for(const s of list){const ls=s.t.split('|'),W=Math.min(1024,Math.max(160,Math.round(s.w*(s.w>6?70:150)))),H=Math.round(W*s.h/s.w),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle=s.bg;g.fillRect(0,0,W,H);g.strokeStyle=s.fg;g.fillStyle=s.fg;const b=Math.max(2,H*.03);if(s.h>.6){g.lineWidth=b*.8;g.globalAlpha=.85;g.strokeRect(b*1.6,b*1.6,W-b*3.2,H-b*3.2);g.globalAlpha=1;}g.textAlign='center';g.textBaseline='middle';const wt=ls.map((_,i)=>i?.62:1),sum=wt.reduce((a,b)=>a+b,0);let y=H*.10;const av=H*.80;ls.forEach((l,i)=>{const h=av*wt[i]/sum;let f=h*.78;const font=f=>`${i?600:800} ${f}px "Helvetica Neue",Arial,sans-serif`;g.font=font(f);const m=g.measureText(l).width;if(m>W*.88)f*=W*.88/m;g.font=font(f);g.fillText(l,W/2,y+h/2+f*.04);y+=h;});
   g.globalAlpha=.10;g.fillStyle='#3a2c18';for(let i=0;i<26;i++)g.fillRect(Math.random()*W,0,1+Math.random()*2,H*(.2+Math.random()*.7));g.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.userData.sign=1;const m=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),patch(new THREE.MeshStandardMaterial({map:t,roughness:.6}),{key:'sign'}));const h=s.rz*Math.PI/180;m.position.copy(v3(s.x+Math.sin(h)*.016,s.y-Math.cos(h)*.016,s.z));m.rotation.y=h;m.receiveShadow=true;Z.g.add(m);}}
 // ---- trees: shapes near by, pictures far off
 forest(){
  const mk=(n,cap)=>(this.trees[n]||[]).map(o=>{const m=new THREE.InstancedMesh(o.geometry,this.shared(o.material.name),cap);m.count=0;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;this.s.add(m);return m;});
  this.kinds=[mk('tree0',90),mk('tree1',90),mk('tree2',90),mk('sapling',90)];
  const FS=[29.66,31.07,26.9],g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const ig=new THREE.InstancedBufferGeometry();ig.index=g.index;ig.attributes.position=g.attributes.position;ig.attributes.uv=g.attributes.uv;const N=this.farN=3200;this.fa=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);this.fb=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);this.fa.setUsage(35048);ig.setAttribute('a',this.fa);ig.setAttribute('b',this.fb);ig.instanceCount=0;this.fg=ig;this.FS=FS;
  const t=tex('fartrees',{wrap:false});const m=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:null}}]),fog:true,side:2,alphaToCoverage:true,vertexShader:`attribute vec4 a;attribute vec2 b;varying vec2 u;varying float sh;
   #include <fog_pars_vertex>
   void main(){u=vec2((uv.x*b.y>0.?uv.x:1.-uv.x),uv.y);u.x=(clamp(uv.x,.01,.99)*sign(b.y)+(b.y<0.?1.:0.)+b.x)/3.;u.y=1.-uv.y;sh=.86+.28*fract(a.x*7.31+a.z*3.7);vec3 c=a.xyz;vec2 d=normalize(cameraPosition.xz-c.xz+1e-4);vec3 r=vec3(d.y,0.,-d.x);vec3 p=c+r*position.x*a.w+vec3(0.,position.y*a.w,0.);vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
   }`,fragmentShader:`uniform sampler2D t;varying vec2 u;varying float sh;
   #include <common>
   #include <fog_pars_fragment>
   void main(){vec4 c=texture2D(t,u);float a=c.a*1.9;if(a<.30)discard;gl_FragColor=vec4(c.rgb*sh*vec3(1.02,.95,.88)*.62,clamp(a,0.,1.));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   #include <fog_fragment>
   }`});m.uniforms.t.value=t;const im=new THREE.Mesh(ig,m);im.frustumCulled=false;this.s.add(im);
  // woods beyond the edge of the map
  this.back=[];let q=7;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<1500;i++){const e=R();let x,y;if(e<.88){x=X0-60+R()*(X1-X0+120);const d=R()**1.5*90;y=R()<.5?93+d:-79-d;if(x>700&&x<850&&R()<.7)continue;}else{x=R()<.5?X0-6-R()*70:X1+6+R()*70;y=-70+R()*160;if(Math.abs(y)<9)continue;}this.back.push([x,y,ground(x,y),.8+R()*.5,0,Math.floor(R()*3)]);}
 }
 far(){ // the land past the edge
  const xs=[],ys=[];for(let x=-330;x<=1300;x+=20)xs.push(x);for(let y=-330;y<=340;y+=20)ys.push(y);const p=[],ix=[],n=ys.length;for(const x of xs)for(const y of ys){const ins=x>X0-1&&x<X1+1&&y>-78&&y<92;p.push(x,ground(x,y)-(ins?3:.12),-y);}
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<n-1;j++){const x=xs[i]+10,y=ys[j]+10;if(x>X0+10&&x<X1-10&&y>-68&&y<82)continue;const a=i*n+j;ix.push(a,a+n,a+n+1,a,a+n+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=groundMat(null,null,true);m.side=2;const o=new THREE.Mesh(g,m);o.receiveShadow=false;o.position.y=-.1;this.s.add(o);
 }
 lod(c){
  if(c.distanceTo(this.lastLod)<3)return;this.lastLod.copy(c);const n=[0,0,0,0];let f=0;const m=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion(),s=new THREE.Vector3(),p=new THREE.Vector3(),col=new THREE.Color(),fa=this.fa.array,fb=this.fb.array;
  const put=(t,back)=>{const d=Math.hypot(t[0]-c.x,-t[1]-c.z),k=t[5];if(!back&&(k===3?d<46:d<54)&&n[k]<90){p.set(t[0],t[2]-.05,-t[1]);e.set(0,t[4],0);q.setFromEuler(e);s.setScalar(t[3]);m.compose(p,q,s);col.setScalar(.82+.36*((t[0]*3.7+t[1]*1.3)%1+1)%1*.36+.1);for(const o of this.kinds[k])o.setMatrixAt(n[k],m);n[k]++;}else if(k!==3&&f<this.farN){fa[f*4]=t[0];fa[f*4+1]=t[2]-.2;fa[f*4+2]=-t[1];fa[f*4+3]=this.FS[k]*t[3];fb[f*2]=k;fb[f*2+1]=t[4]>3.1?1:-1;f++;}};
  for(const Z of Object.values(this.zones))for(const t of Z.info?.trees||[])put(t);for(const t of this.back)if(Math.abs(t[0]-c.x)<430)put(t,true);
  this.kinds.forEach((l,k)=>l.forEach(o=>{o.count=n[k];o.instanceMatrix.needsUpdate=true;}));this.fg.instanceCount=f;this.fa.needsUpdate=this.fb.needsUpdate=true;
 }
}
export {THREE};
