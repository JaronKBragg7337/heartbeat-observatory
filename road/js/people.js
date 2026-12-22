// The crew. One set of motions per person, read as plain poses and blended, so anyone can stop work and walk off without a snap.
import {THREE,gltf,A,SUN,U,charMat} from './stage.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const lib={},WALK={walk:1.16,carry:.84,cart:.95};
async function load(n){
 const g=await gltf.loadAsync(A+'people/'+n+'.glb'),t=await new THREE.TextureLoader().loadAsync(A+'people/'+n+'.webp');t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 let rig=null;g.scene.traverse(o=>{if(o.userData.clips)rig=o;if(o.isMesh){o.material=charMat(t);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
 const cl={};for(const[c,s,k,secs,loop]of JSON.parse(rig.userData.clips))cl[c]={s,n:k,secs,loop};
 const tracks=[],an=g.animations[0],N=Math.max(...Object.values(cl).map(c=>c.s+c.n));
 for(const tr of an.tracks){const[b,prop]=[tr.name.slice(0,tr.name.lastIndexOf('.')),tr.name.slice(tr.name.lastIndexOf('.')+1)];if(prop==='scale')continue;const sz=prop==='quaternion'?4:3,I=tr.createInterpolant(),d=new Float32Array(N*sz);for(let f=0;f<N;f++){const v=I.evaluate(f/30);for(let i=0;i<sz;i++)d[f*sz+i]=v[i];}
  if(sz===3){let m=0;for(let f=1;f<N;f++)for(let i=0;i<3;i++)m=Math.max(m,Math.abs(d[f*3+i]-d[i]));if(m<.002)continue;}tracks.push({b,q:sz===4,d,arm:/clav|arm|hand|spine_0?[23]|neck|head/i.test(b)});}
 return{scene:g.scene,cl,tracks};}
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),va=new THREE.Vector3(),vb=new THREE.Vector3();
class Body{
 constructor(L){this.L=L;this.o=clone(L.scene);const m={};this.o.traverse(o=>{if(o.isBone)m[o.name]=o;});this.b=L.tracks.map(t=>m[t.b]);this.bones=m;this.fresh=true;}
 set(clip,time,dist,k,phase,dt=0){
  const L=this.L;let legs=null,c=clip;if(clip==='pushcart'){c=L.cl.push?'push':'walk';legs=L.cl.walk;}
  const C=L.cl[c]||L.cl.stand,ph=phase!==undefined?phase:(c==='walk'||c==='carry')&&dist!==null?dist/WALK[c]:time/C.secs;if(this.fresh){k=1;this.fresh=false;this.last=clip;this.held=9;}if(clip!==this.last){this.last=clip;this.held=0;}
  this.held+=dt;if(this.held>.3)k=Math.max(k,Math.min(1,(this.held-.3)/.35));      // blend when the job changes, then stand exactly where the step lands
  const pick=(C,ph)=>{let a,b,f;if(C.loop){const p=((ph%1)+1)%1*C.n;a=Math.floor(p)%C.n;b=(a+1)%C.n;f=p-Math.floor(p);}else{const p=Math.min(1,Math.max(0,ph))*(C.n-1);a=Math.floor(p);b=Math.min(C.n-1,a+1);f=p-a;}return[C.s+a,C.s+b,f];};
  const P=pick(C,legs?.25:ph),Q=legs?pick(legs,dist/WALK.cart):null;
  for(let i=0;i<L.tracks.length;i++){const t=L.tracks[i],B=this.b[i];if(!B)continue;const[a,b,f]=Q&&!t.arm?Q:P;
   if(t.q){qa.fromArray(t.d,a*4);qb.fromArray(t.d,b*4);qa.slerp(qb,f);k>=1?B.quaternion.copy(qa):B.quaternion.slerp(qa,k);}else{va.fromArray(t.d,a*3);vb.fromArray(t.d,b*3);va.lerp(vb,f);k>=1?B.position.copy(va):B.position.lerp(va,k);}}
 }
}
export class People{
 constructor(scene){this.s=scene;this.on=new Map();this.free={};}
 want(n){if(!lib[n])lib[n]={p:load(n).then(L=>{lib[n].L=L;}).catch(e=>console.error('person',n,e))};return lib[n].L;}
 begin(){for(const v of this.on.values())v.seen=false;}
 // key: who, name: which body, q: {x,y,z,h,c,ph,s}
 show(key,name,q,time,dt){
  let v=this.on.get(key);if(v&&v.name!==name){this.drop(key,v);v=null;}
  if(!v){const L=this.want(name);if(!L)return null;const b=(this.free[name]??=[]).pop()||new Body(L);b.fresh=true;b.o.visible=true;this.s.add(b.o);v={b,name};this.on.set(key,v);}
  v.seen=true;const o=v.b.o;const jump=Math.hypot(o.position.x-q.x,o.position.z+q.y)>1.5;o.position.set(q.x,q.z,-q.y);o.rotation.y=q.h+Math.PI/2;v.b.set(q.c,time+(q.off||0),q.s??null,jump?1:1-Math.exp(-dt*9),q.ph,dt);return v.b;}
 end(){for(const[k,v]of this.on)if(!v.seen)this.drop(k,v);}
 drop(k,v){v.b.o.visible=false;this.s.remove(v.b.o);this.free[v.name].push(v.b);this.on.delete(k);}
}
