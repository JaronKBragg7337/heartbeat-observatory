// People. Everybody shares ONE file of motions; each body fits them to itself the first time it needs them: feet on the floor, hands on the bars, seat on the seat.
//   const P=new People(scene); await P.ready(['crew_cook','guest']);   every frame: P.begin(); P.show('ana','crew_cook',{x,y,z,h,c:'cook'},time,dt); P.end();
// Mall axes: x east, y north, z up, h = heading in radians (0 = east, counter-clockwise). three = (x, z, -y).
// q: x,y,z,h   c clip   s metres walked (walk, carry)   ph 0..1 place in the clip (else the clock runs it)   off seconds   scale
//    seat  height of the chair (sit, sit_eat; default .45; x,y = the middle of the seat)      fit  numbers of the ride, see moves.json "fit"
//    morph 0..1 melts into liquid chrome   tint its colour
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const DIR=new URL('../assets/people/',import.meta.url).href,V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),lib={};
let M=null,MP=null;
// ---- the shared motions
function moves(){return MP??=Promise.all([fetch(DIR+'moves.json').then(r=>r.json()),fetch(DIR+'moves.bin').then(r=>r.arrayBuffer())]).then(([j,b])=>{
 const n=j.frames,B=j.bones.length,r=new Uint16Array(b,0,n*B*3),h=new Int16Array(b,n*B*6,n*3),D=new Float32Array(n*B*4),H=new Float32Array(n*3);
 for(let i=0;i<n*B;i++){const k=(r[i*3]>>15)|((r[i*3+1]>>15)<<1),v=[0,1,2].map(a=>((r[i*3+a]&32767)/32767-.5)*1.41421356);let s=0,a=0;for(let q=0;q<4;q++)if(q!==k){D[i*4+q]=v[a];s+=v[a]*v[a];a++;}D[i*4+k]=Math.sqrt(Math.max(0,1-s));}
 for(let i=0;i<n*3;i++)H[i]=h[i]/16384*j.hipHeight;
 const par={spine_01:'pelvis',spine_02:'spine_01',spine_03:'spine_02',neck_01:'spine_03',head:'neck_01'};for(const s of['_l','_r'])Object.assign(par,{['clavicle'+s]:'spine_03',['upperarm'+s]:'clavicle'+s,['lowerarm'+s]:'upperarm'+s,['hand'+s]:'lowerarm'+s,['thigh'+s]:'pelvis',['calf'+s]:'thigh'+s,['foot'+s]:'calf'+s});
 const I=Object.fromEntries(j.bones.map((b,i)=>[b,i]));M={j,D,H,B,I,par:j.bones.map(b=>b in par?I[par[b]]:-1),clip:Object.fromEntries(j.clips.map(c=>[c.name,c]))};M.ref=frame(j.ref.P.map(p=>V(...p)),j.ref.R.map(q=>Q().fromArray(q)),j.ref);return M;});}
// a skeleton at rest, floor at 0
function frame(P,R,ms){const i=M.I,d=(a,b)=>P[i[a]].distanceTo(P[i[b]]),v=a=>a.map(p=>V(...p));
 return{P,R,o:P.map((p,k)=>M.par[k]<0?p.clone():p.clone().sub(P[M.par[k]])),sole:{l:v(ms.sole_l),r:v(ms.sole_r)},ball:{l:V(...ms.ball_l),r:V(...ms.ball_r)},A:Math.max(...ms.sole_l.map(s=>-s[1])),th:d('thigh_l','calf_l'),ca:d('calf_l','foot_l'),ua:d('upperarm_l','lowerarm_l'),la:d('lowerarm_l','hand_l'),sb:.045+.5*ms.butt,ms};}
const low=(q,S)=>{let m=9;for(const s of S){const y=t1.copy(s).applyQuaternion(q).y;if(y<m)m=y;}return m;},t1=V(),t2=V(),t3=V(),t4=V(),qa=Q(),qb=Q(),qc=Q();
function bend(a,t,l1,l2,pole,k){const d=t2.copy(t).sub(a),n=d.length(),m=Math.min(n,(l1+l2)*.9995);d.multiplyScalar(1/Math.max(n,1e-9));t.copy(a).addScaledVector(d,m);const u=(l1*l1-l2*l2+m*m)/(2*m),h=Math.sqrt(Math.max(0,l1*l1-u*u));t3.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();return k.copy(a).addScaledVector(d,u).addScaledVector(t3,h);}
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
/** one clip, worked out for one body */
function fit(L,name,seat,fx){
 const c=M.clip[name],r=M.ref,b=L.f,i=M.I,B=M.B,n=c.frames,out={n,c,q:new Float32Array(n*B*4),p:new Float32Array(n*3)},F0=M.j.fit,f=(b.th+b.ca)/(r.th+r.ca),fa=(b.ua+b.la)/(r.ua+r.la),ride={skate:'skate',skate_push:'skate',scoot:'scoot',bike:'bike'}[name];
 out.f=f;out.stride=(c.stride||1)*f;const D=Array.from({length:B},Q),W=Array.from({length:B},Q),X=Array.from({length:B},()=>V()),Xr=Array.from({length:B},()=>V()),Pr=V(),P=V(),mid=V(),midr=V(),K=V(),T={l:V(),r:V()},pole=V(),want=V(),S2=['l','r'];
 const deck0=F0.deck[name]??0,deck=fx?.deck??deck0,bars0=F0[ride]?.bars,bars=fx?.bars??bars0,cr0=F0.bike.crank,ar0=F0.bike.arm,cr=fx?.crank??cr0,arm=fx?.arm??ar0,sad=fx?.saddle??F0.bike.saddle,up=fx?.hands??0,H0=F0.seat;
 const fat=Math.max(0,b.ms.belly-r.ms.belly*f,b.ms.chest-r.ms.chest*f),side=Math.max(0,b.ms.hipw+.052);
 for(let k=0;k<n;k++){
  const F=c.start+k;for(let a=0;a<B;a++)D[a].fromArray(M.D,(F*B+a)*4);Pr.fromArray(M.H,F*3);
  Xr[0].copy(Pr);for(let a=1;a<B;a++)Xr[a].copy(r.o[a]).applyQuaternion(D[M.par[a]]).add(Xr[M.par[a]]);
  if(c.feet==='seat')P.set(Pr.x,seat+b.sb+(Pr.y-H0-r.sb),Pr.z);else if(c.feet==='pedal')P.set(Pr.x,sad[1]+b.sb,sad[0]);else P.set(Pr.x*f,b.A+deck+(Pr.y-r.A-deck0)*f,Pr.z*f);
  for(const s of S2){const a=i['foot_'+s],q=D[a],br=t1.copy(r.ball[s]).applyQuaternion(q).add(Xr[a]),lift=Xr[a].y+low(q,r.sole[s]);let x,y,z;br.copy(r.ball[s]).applyQuaternion(q).add(Xr[a]);
   if(c.feet==='pedal'){x=br.x;z=br.z*arm/ar0;y=cr+(br.y-cr0)*arm/ar0;t2.copy(b.ball[s]).applyQuaternion(q);T[s].set(x-t2.x,y-t2.y,z-t2.z);continue;}
   if(c.feet==='seat'){x=br.x;z=P.z+(br.z-Pr.z)*f;}else{x=br.x*f;z=br.z*f;}
   y=c.feet==='deck'?lift+(lift>deck0-.006?deck-deck0:0):lift*f;const lo=low(q,b.sole[s]);t2.copy(b.ball[s]).applyQuaternion(q);T[s].set(x-t2.x,y-lo,z-t2.z);}
  for(let it=0;it<4;it++)for(const s of S2){t1.copy(b.o[i['thigh_'+s]]).applyQuaternion(D[0]).add(P);const l=(b.th+b.ca)*.996,need=Math.sqrt(Math.max(.01,l*l-(t1.x-T[s].x)**2-(t1.z-T[s].z)**2))+T[s].y;if(t1.y>need)P.y-=t1.y-need;}
  X[0].copy(P);for(let a=1;a<B;a++)X[a].copy(b.o[a]).applyQuaternion(D[M.par[a]]).add(X[M.par[a]]);
  for(const s of S2){const h=i['thigh_'+s],kn=i['calf_'+s],ft=i['foot_'+s];t1.copy(Xr[ft]).sub(Xr[h]).normalize();pole.copy(Xr[kn]).sub(Xr[h]);pole.addScaledVector(t1,-pole.dot(t1));bend(X[h],T[s],b.th,b.ca,pole,K);
   swing(D[h],b.o[kn],want.copy(K).sub(X[h]));swing(D[kn],b.o[ft],want.copy(T[s]).sub(K));}
  mid.copy(X[i.upperarm_l]).add(X[i.upperarm_r]).multiplyScalar(.5);midr.copy(Xr[i.upperarm_l]).add(Xr[i.upperarm_r]).multiplyScalar(.5);
  for(const s of S2){const u=i['upperarm_'+s],e=i['lowerarm_'+s],h=i['hand_'+s],sx=s==='l'?1:-1,w=T[s];pole.copy(Xr[e]).sub(Xr[u]);t1.copy(Xr[h]).sub(Xr[u]).normalize();pole.addScaledVector(t1,-pole.dot(t1));
   if(c.hands==='free'){w.copy(X[u]).addScaledVector(t1.copy(Xr[e]).sub(Xr[u]).normalize(),b.ua).addScaledVector(t2.copy(Xr[h]).sub(Xr[e]).normalize(),b.la);
    t1.copy(w).sub(P);qc.copy(D[0]).invert();t1.applyQuaternion(qc);const near=(1-ease(.10,.24,Math.abs(t1.z)))*(1-ease(.16,.30,t1.y)),miss=side-sx*t1.x;if(miss>0&&near>0){t1.x+=sx*miss*near;w.copy(t1.applyQuaternion(D[0])).add(P);if(pole.lengthSq()<1e-5)pole.set(0,0,-1);}}
   else if(c.hands==='body')w.set(mid.x+(Xr[h].x-midr.x),mid.y+(Xr[h].y-midr.y)*(Xr[h].y>midr.y?1:fa),mid.z+(Xr[h].z-midr.z)*fa+fat*(1-ease(midr.y-.12,midr.y+.05,Xr[h].y)));
   else if(c.hands==='lap')w.set(Xr[h].x-Pr.x+P.x,Xr[h].y-Pr.y+P.y+(b.sb-r.sb)*.8,P.z+(Xr[h].z-Pr.z)*f+fat*.5);
   else{w.copy(Xr[h]);w.y+=up;if(c.feet==='seat'){w.y+=seat-H0;w.addScaledVector(t1.copy(mid).sub(midr).setY(mid.y-midr.y-(seat-H0)),ease(.84,1.12,Xr[h].y));}if(bars0&&c.hands==='abs'){w.x+=sx*(bars[0]-bars0[0]);w.y+=bars[1]-bars0[1];w.z+=bars[2]-bars0[2];/* elbows hang down and back, not out like wings */pole.normalize().multiplyScalar(.35).add(t2.set(sx*.38,-.80,-.34));}}
   if(pole.lengthSq()<1e-6)pole.set(0,0,-1);bend(X[u],w,b.ua,b.la,pole,K);swing(D[u],b.o[e],want.copy(K).sub(X[u]));swing(D[e],b.o[h],want.copy(w).sub(K));}
  for(let a=0;a<B;a++){W[a].copy(D[a]).multiply(b.R[a]);qa.copy(W[a]);if(M.par[a]>=0)qa.premultiply(qb.copy(W[M.par[a]]).invert());qa.normalize();if(k){const j=((k-1)*B+a)*4;if(qa.x*out.q[j]+qa.y*out.q[j+1]+qa.z*out.q[j+2]+qa.w*out.q[j+3]<0)qa.set(-qa.x,-qa.y,-qa.z,-qa.w);}qa.toArray(out.q,(k*B+a)*4);}
  P.toArray(out.p,k*3);}
 return out;}
function swing(q,o,dir){t4.copy(o).applyQuaternion(q).normalize();qc.setFromUnitVectors(t4,dir.normalize());q.premultiply(qc);}
// ---- bodies
export const clips=()=>Object.keys(M?.clip||{});
/** one clip fitted to one loaded body, as plain numbers (for making the download files) */
export const fitted=(name,clip)=>{const L=lib[name]?.L;if(!L)return null;const A=fit(L,clip,M.j.fit.seat);return{n:A.n,seconds:A.c.seconds,loop:A.c.loop,bones:M.j.bones,q:[...A.q],p:[...A.p]};};
const skinMat=t=>new THREE.MeshStandardMaterial({map:t,roughness:.74,metalness:0,alphaTest:.45,side:THREE.DoubleSide});
async function load(n,o){
 const G=o.loader||new GLTFLoader(),[g,t]=await Promise.all([G.loadAsync(DIR+n+'.glb'),(o.pic?o.pic(DIR+n+'.webp'):new THREE.TextureLoader().loadAsync(DIR+n+'.webp')),moves()]);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 let ms=null,mesh=null;g.scene.updateMatrixWorld(true);const bone={};g.scene.traverse(x=>{if(x.userData.sole_l)ms=x.userData;if(x.isBone)bone[x.name]=x;if(x.isMesh)mesh=x;});
 const P=[],R=[];for(const b of M.j.bones){const p=V(),q=Q();bone[b].matrixWorld.decompose(p,q,V());P.push(p);R.push(q);}
 const L={n,scene:g.scene,mat:(o.material||skinMat)(t),fits:{},f:frame(P,R,ms)};mesh.material=L.mat;mesh.castShadow=true;mesh.receiveShadow=true;mesh.boundingSphere=new THREE.Sphere(V(0,.95,0),1.45);
 L.top=P[M.I.head].y-(P[M.I.foot_l].y-L.f.A);
 // which part each corner belongs to, for the melt: 0 body, 1 arm, 2 left leg, 3 right leg
 const ge=mesh.geometry,J=ge.attributes.skinIndex,N=J.count,a=new Uint8Array(N);for(let k=0;k<N;k++){const b=M.j.bones[J.getX(k)];a[k]=/arm|hand/.test(b)?1:/(thigh|calf|foot)_l/.test(b)?2:/(thigh|calf|foot)_r/.test(b)?3:0;}ge.setAttribute('part',new THREE.BufferAttribute(a,1));
 const q=Q().fromArray(M.j.ref.R[M.I.hand_r]);L.grip={};for(const s of['l','r']){const d=V(...M.j.grip[s].point),p=V(...M.j.grip[s].palm),y=V().crossVectors(d,p).normalize();if(s==='l')y.negate();const X=V().crossVectors(y,d);const m=new THREE.Matrix4().makeBasis(X,y,d).setPosition(d.clone().multiplyScalar(.088).addScaledVector(p,.034));L.grip[s]=new THREE.Matrix4().makeRotationFromQuaternion(R[M.I['hand_'+s]].clone().invert()).multiply(m);}
 return L;}
class Body{
 constructor(L){this.L=L;this.o=clone(L.scene);const m={};this.o.traverse(x=>{x.layers.set(1);if(x.isBone)m[x.name]=x;if(x.isMesh)this.mesh=x;});this.bones=m;this.b=M.j.bones.map(n=>m[n]);this.from=new Float32Array(M.B*4+3);this.fresh=true;this.hm={l:new THREE.Matrix4(),r:new THREE.Matrix4()};}
 pose(name,time,dt,q,off){
  if(!M.clip[name])name='stand';const L=this.L,seat=q.seat??M.j.fit.seat,fx=q.fit,id=name+(q.seat!==undefined?'@'+seat.toFixed(2):'')+(fx?'#'+(fx.id??=JSON.stringify(fx)):''),A=L.fits[id]??=fit(L,name,seat,fx),c=A.c,B=M.B;
  if(this.id!==id||this.fresh){this.t0=time;if(this.fresh)this.w=1;else{for(let a=0;a<B;a++)this.b[a].quaternion.toArray(this.from,a*4);this.b[0].position.toArray(this.from,B*4);this.w=0;}this.id=id;this.fresh=false;}
  const ph=q.ph??(c.stride&&q.s!=null?q.s/A.stride:c.loop?(time+off)/c.seconds:(time-this.t0)/c.seconds);let i,j,f;
  if(c.loop){const p=((ph%1)+1)%1*A.n;i=Math.floor(p)%A.n;j=(i+1)%A.n;f=p-Math.floor(p);}else{const p=Math.min(1,Math.max(0,ph))*(A.n-1);i=Math.floor(p);j=Math.min(A.n-1,i+1);f=p-i;}
  this.w=Math.min(1,this.w+dt/(q.blend??.32));const w=ease(0,1,this.w);
  for(let a=0;a<B;a++){qa.fromArray(A.q,(i*B+a)*4);qb.fromArray(A.q,(j*B+a)*4);qa.slerp(qb,f);if(w<1){qb.fromArray(this.from,a*4);qb.slerp(qa,w);this.b[a].quaternion.copy(qb);}else this.b[a].quaternion.copy(qa);}
  t1.fromArray(A.p,i*3);t2.fromArray(A.p,j*3);t1.lerp(t2,f);if(w<1)t1.lerp(t2.fromArray(this.from,B*4),1-w);this.b[0].position.copy(t1);}
 melt(m,tint,time){
  if(!(m>.001)){if(this.mm&&this.mesh.material!==this.L.mat){this.mesh.material=this.L.mat;this.mesh.customDepthMaterial=undefined;}return;}
  if(!this.mm){const U=this.u={uM:{value:0},uT:{value:0},uTint:{value:new THREE.Color()},uTall:{value:this.L.f.ms.tall},uJ:{value:Array.from({length:9},()=>V())}};this.mm=chrome(this.L.mat.clone(),U);this.md=chrome(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}),U,true);}
  this.mesh.material=this.mm;this.mesh.customDepthMaterial=this.md;const U=this.u;U.uM.value=Math.min(1,m);U.uT.value=time;U.uTint.value.set(tint??0x1f3d33);this.o.updateWorldMatrix(true,true);qc.copy(this.o.quaternion).invert();
  U.uTall.value=t1.setFromMatrixPosition(this.bones.head.matrixWorld).sub(this.o.position).y/this.o.scale.x+this.L.f.ms.tall-this.L.top;['pelvis','spine_03','head','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r'].forEach((b,k)=>{U.uJ.value[k].setFromMatrixPosition(this.bones[b].matrixWorld).sub(this.o.position).applyQuaternion(qc).divideScalar(this.o.scale.x);});}
 hand(s='r'){const b=this.bones['hand_'+s];b.updateWorldMatrix(true,false);return this.hm[s].multiplyMatrices(b.matrixWorld,this.L.grip[s]);}
}
// ---- liquid chrome: it creeps up from the floor, then everything runs together into one standing drop, the same drop for every body
function chrome(m,U,depth=false){
 const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute float part;uniform float uM,uT,uTall;uniform vec3 uJ[9];varying float vK,vS;varying vec3 vMp;varying vec2 vC;varying mat3 vNM;
 vec3 alongJ(vec3 a,vec3 b,vec3 c,float y){float t=clamp((y-a.y)/(b.y-a.y+1e-4),0.,1.),u=clamp((y-b.y)/(c.y-b.y+1e-4),0.,1.);return mix(mix(a,b,t),c,u);}`).replace('#include <project_vertex>',`
 {float y0=transformed.y,h=clamp(y0/uTall,0.,1.);
  float wob=.05*sin(transformed.x*13.+uT*2.1)+.04*sin(transformed.z*17.-uT*2.7+transformed.x*5.);
  vK=smoothstep(0.,.10,uM*1.75-h-.04-wob*step(.001,uM));
  float kS=smoothstep(.22+.10*h,1.-.06*(1.-h),uM);
  bool leg=part>1.5;vec3 ax=leg?(part<2.5?alongJ(uJ[5],uJ[4],uJ[3],y0):alongJ(uJ[8],uJ[7],uJ[6],y0)):alongJ(uJ[0],uJ[1],uJ[2],y0);
  vec2 d=transformed.xz-ax.xz;float dl=length(d);d=dl>1e-4?d/dl:vec2(0.,1.);
  float u=clamp(h*2.-1.,-.999,.999),ex=u<0.?.24:.42,e=pow(max(1.-u*u,0.),ex),R=.205*e*(1.-.20*u)+.07*(1.-smoothstep(0.,.07,h));
  float lo=1.-smoothstep(.28,.44,h);vec2 c=leg?vec2((part<2.5?.05:-.05)*lo,0.):vec2(0.);if(part>.5&&part<1.5)R*=.90;if(leg)R*=1.-.15*lo;
  vec3 bl=vec3(c.x+d.x*R,.02+h*1.42,c.y+d.y*R);
  float ang=atan(d.y,d.x),liv=.35+2.6*uM*(1.-uM),w1=sin(bl.y*15.-uT*6.+ang*2.),w2=sin(bl.y*27.+uT*7.3-ang*3.);
  transformed=mix(transformed,bl,kS);vS=kS;vC=mix(ax.xz,c,kS);${depth?'':'vNM=normalMatrix;'}
  transformed+=normalize(vec3(d.x,.001,d.y))*vK*liv*(.007*w1+.004*w2);vMp=transformed;}
 #include <project_vertex>`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 uniform float uM,uT;uniform vec3 uTint;varying float vK,vS;varying vec3 vMp;varying vec2 vC;varying mat3 vNM;
 vec3 room(vec3 r){float y=r.y,a=atan(r.z,r.x);vec3 c=mix(vec3(.22,.20,.17),vec3(.50,.45,.38),smoothstep(-1.,-.45,y));c=mix(c,vec3(.03,.034,.038),smoothstep(-.42,-.12,y));
  c=mix(c,vec3(.92,.90,.86),smoothstep(-.05,.0,y)*(1.-smoothstep(.06,.20,y)));c=mix(c,vec3(.11,.13,.15),smoothstep(.12,.30,y));c=mix(c,vec3(.42,.48,.55),smoothstep(.35,.95,y));
  float bay=smoothstep(.10,.30,sin(a*5.+.6)),win=smoothstep(.34,.42,y)*(1.-smoothstep(.66,.74,y));c+=vec3(2.1,2.0,1.85)*bay*win;c+=vec3(.75,.68,.52)*smoothstep(.80,.92,sin(a*3.+2.1))*smoothstep(-.55,-.40,y)*(1.-smoothstep(.02,.16,y));c+=vec3(1.4,1.45,1.5)*smoothstep(.90,.97,y);return c;}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float h=clamp((vMp.y-.02)/1.42,0.,1.),u=clamp(h*2.-1.,-.995,.995),ex=u<0.?.24:.42,e=pow(1.-u*u,ex),sl=clamp(.205*(ex*pow(1.-u*u,ex-1.)*(-2.*u)*(1.-.20*u)-.20*e)*1.41,-3.,3.);
 vec2 d=vMp.xz-vC;d/=max(length(d),1e-4);float an=atan(d.y,d.x),liv=.4+2.4*uM*(1.-uM);vec3 b=normalize(vec3(d.x,-sl,d.y));
 vec3 rp=vec3(-d.y,0.,d.x)*(.16*sin(vMp.y*21.+uT*5.+an*3.)+.10*sin(vMp.y*9.-uT*3.7-an*2.))+vec3(0.,1.,0.)*(.20*sin(vMp.y*16.-uT*6.+an*2.)+.10*sin(vMp.y*34.+uT*8.-an*5.));
 normal=normalize(mix(normal,normalize(vNM*b),smoothstep(.15,.85,vS)*step(.01,vK))+vNM*rp*vK*liv);}`)
   .replace('#include <alphatest_fragment>','if(diffuseColor.a<.45&&vK<.5)discard;diffuseColor.a=1.;');
  if(!depth)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 vd=normalize(vViewPosition),rr=inverseTransformDirection(reflect(-vd,normal),viewMatrix);float fr=pow(1.-clamp(dot(vd,normal),0.,1.),3.);
  vec3 tn=uTint/max(max(uTint.r,uTint.g),max(uTint.b,.02));vec3 ch=room(rr)*mix(vec3(1.),tn,.40*(1.-fr))+uTint*.06;ch=mix(ch,vec3(.80,.84,.85),fr*.5);float ed=vK*(1.-vK)*4.;outgoingLight=mix(outgoingLight,ch,smoothstep(0.,1.,vK))+tn*ed*.35;}
 #include <opaque_fragment>`);
 };m.customProgramCacheKey=()=>'melt'+(depth?'D':'');return m;}
// ---- who is here
export class People{
 constructor(scene,o={}){this.s=scene;this.o=o;this.on=new Map();this.free={};moves();}
 want(n){lib[n]??={p:load(n,this.o).then(L=>lib[n].L=L).catch(e=>{console.error('person',n,e);MP=MP&&M?MP:null;setTimeout(()=>{if(!lib[n]?.L)delete lib[n];},9000);})};return lib[n].L;}
 ready(names){return Promise.all(names.map(n=>{this.want(n);return lib[n].p;}));}
 /** get the melt ready so the first one does not stutter */
 warm(renderer,camera,name){const L=this.want(name);if(!L)return;const b=new Body(L);b.pose('stand',0,0,{},0);b.melt(.5,0,0);this.s.add(b.o);renderer.compile(this.s,camera);this.s.remove(b.o);}
 begin(){for(const v of this.on.values())v.seen=false;}
 show(key,name,q,time,dt){
  let v=this.on.get(key);const other=v&&v.name!==name;if(other){const L=this.want(name);if(L){this.drop(key,v);v=null;}else name=v.name;}      // while the next body is still on its way, the old one stays
  if(!v){const L=this.want(name);if(!L)return null;const b=(this.free[name]??=[]).pop()||new Body(L);b.fresh=true;b.o.visible=true;this.s.add(b.o);let h=0;for(const c of String(key))h=(h*31+c.charCodeAt(0))%9973;v={b,name,off:h*.0137};this.on.set(key,v);}
  v.seen=true;const o=v.b.o;if(Math.hypot(o.position.x-q.x,o.position.z+q.y)>1.5)v.b.fresh=true;o.position.set(q.x,q.z||0,-q.y);o.rotation.y=(q.h||0)+Math.PI/2;o.scale.setScalar(q.scale||1);
  if(!q.skip||v.b.fresh)v.b.pose(q.c||'stand',time,dt,q,q.off??v.off);v.b.melt(q.morph||0,q.tint,time);return v.b;}
 /** where the right hand (or 'l') holds something: Y runs along a held bar toward the thumb, Z the way the hand points, X out of the palm (right hand). The matrix is reused: copy it to keep it */
 hand(key,side='r'){return this.on.get(key)?.b.hand(side)??null;}
 /** halfway between both hands, turned the way the person faces: for a box or a chair being carried */
 both(key,m=new THREE.Matrix4()){const v=this.on.get(key);if(!v)return null;t1.setFromMatrixPosition(v.b.hand('l'));t2.setFromMatrixPosition(v.b.hand('r'));return m.compose(t1.add(t2).multiplyScalar(.5),v.b.o.quaternion,t3.set(1,1,1));}
 /** metres of one walk cycle, and the saddle height that suits this body */
 facts(name){const L=lib[name]?.L;if(!L)return null;const f=L.f,k=(f.th+f.ca)/(M.ref.th+M.ref.ca);return{tall:f.ms.tall,stride:M.clip.walk.stride*k,carry:M.clip.carry.stride*k,saddle:Math.min(1,M.j.fit.bike.crank-M.j.fit.bike.arm+f.A+(f.th+f.ca)*.955-f.sb+.01)};}
 end(){for(const[k,v]of this.on)if(!v.seen)this.drop(k,v);}
 drop(k,v){v.b.melt(0);v.b.o.visible=false;this.s.remove(v.b.o);(this.free[v.name]??=[]).push(v.b);this.on.delete(k);}
}
