// People, with faces that move. Everybody shares ONE file of motions; each body fits them to itself the first time it needs them: feet on the floor, hands on the table, seat on the seat.
//   const P=new People(scene); await P.ready(['judge','j1']);   every frame: P.begin(); P.show('judge','judge',{x,y,z,h,c:'sit_still',seat:.45},time,dt); P.end();
// Axes: x east, y north, z up, h = heading in radians (0 = east, counter-clockwise). three = (x, z, -y).
// q: x,y,z,h   c clip   s metres walked (walk, carry)   ph 0..1 place in the clip (else the clock runs it)   off seconds   scale   seat height of the chair (default .45; x,y = the middle of the seat)
//   P.face(key,{open,wide,purse,press,bite,blink,smile,frown,browUp,browDown,lookX,lookY})   0..1, looks -1..1 (lookX + = their left, lookY + = up). What you leave out stays as it was.
//   P.head(key,{yaw,pitch,roll})   radians on top of the motion: yaw + = their left, pitch + = up, roll + = tips to their right. Neck and upper back share it, hands stay where they are.
//   new People(scene,{feet:false})   leaves out the soft shade under the feet (one draw call for everybody)
//   P.look(key,{x,y,z} or 'another key' or null)   the easy way: eyes go first, the head follows
import * as THREE from 'three';
const DIR=new URL('../a/people/',import.meta.url).href,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),lib={};
let M=null,MP=null;
function moves(){const get=o=>Promise.all([fetch(DIR+'moves.json',o).then(r=>r.json()),fetch(DIR+'moves.bin',o).then(r=>r.arrayBuffer())]);return MP??=get({}).then(v=>v[1].byteLength===v[0].frames*(v[0].bones.length+1)*6?v:get({cache:'reload'})).then(([j,b])=>{
 const n=j.frames,B=j.bones.length,r=new Uint16Array(b,0,n*B*3),h=new Int16Array(b,n*B*6,n*3),D=new Float32Array(n*B*4),H=new Float32Array(n*3);
 for(let i=0;i<n*B;i++){const k=(r[i*3]>>15)|((r[i*3+1]>>15)<<1),v=[0,1,2].map(a=>((r[i*3+a]&32767)/32767-.5)*1.41421356);let s=0,a=0;for(let q=0;q<4;q++)if(q!==k){D[i*4+q]=v[a];s+=v[a]*v[a];a++;}D[i*4+k]=Math.sqrt(Math.max(0,1-s));}
 for(let i=0;i<n*3;i++)H[i]=h[i]/16384*j.hipHeight;
 const par={spine_01:'pelvis',spine_02:'spine_01',spine_03:'spine_02',neck_01:'spine_03',head:'neck_01'};for(const s of['_l','_r'])Object.assign(par,{['clavicle'+s]:'spine_03',['upperarm'+s]:'clavicle'+s,['lowerarm'+s]:'upperarm'+s,['hand'+s]:'lowerarm'+s,['thigh'+s]:'pelvis',['calf'+s]:'thigh'+s,['foot'+s]:'calf'+s});
 const I=Object.fromEntries(j.bones.map((b,i)=>[b,i]));M={j,D,H,B,I,par:j.bones.map(b=>b in par?I[par[b]]:-1),clip:Object.fromEntries(j.clips.map(c=>[c.name,c]))};M.ref=frame(j.ref.P.map(p=>V(...p)),j.ref);return M;}).catch(e=>{MP=null;throw e;});}
function frame(P,ms){const i=M.I,d=(a,b)=>P[i[a]].distanceTo(P[i[b]]),v=a=>a.map(p=>V(...p));
 return{P,o:P.map((p,k)=>M.par[k]<0?p.clone():p.clone().sub(P[M.par[k]])),sole:{l:v(ms.sole_l),r:v(ms.sole_r)},ball:{l:V(...ms.ball_l),r:V(...ms.ball_r)},A:Math.max(...ms.sole_l.map(s=>-s[1])),th:d('thigh_l','calf_l'),ca:d('calf_l','foot_l'),ua:d('upperarm_l','lowerarm_l'),la:d('lowerarm_l','hand_l'),sb:.045+.5*ms.butt,ms};}
const t1=V(),t2=V(),t3=V(),t4=V(),t5=V(),qa=Q(),qb=Q(),qc=Q(),low=(q,S)=>{let m=9;for(const s of S){const y=t1.copy(s).applyQuaternion(q).y;if(y<m)m=y;}return m;};
function bend(a,t,l1,l2,pole,k){const d=t2.copy(t).sub(a),n=d.length(),m=Math.min(n,(l1+l2)*.9995);d.multiplyScalar(1/Math.max(n,1e-9));t.copy(a).addScaledVector(d,m);const u=(l1*l1-l2*l2+m*m)/(2*m),h=Math.sqrt(Math.max(0,l1*l1-u*u));t3.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();return k.copy(a).addScaledVector(d,u).addScaledVector(t3,h);}
function swing(q,o,dir){t4.copy(o).applyQuaternion(q).normalize();qc.setFromUnitVectors(t4,dir.normalize());q.premultiply(qc);}
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
/** one clip, worked out for one body */
function fit(L,name,seat){
 const c=M.clip[name],r=M.ref,b=L.f,i=M.I,B=M.B,n=c.frames,out={n,c,q:new Float32Array(n*B*4),p:new Float32Array(n*3)},f=(b.th+b.ca)/(r.th+r.ca),fa=(b.ua+b.la)/(r.ua+r.la);
 out.f=f;out.stride=(c.stride||1)*f;const D=Array.from({length:B},Q),X=Array.from({length:B},()=>V()),Xr=Array.from({length:B},()=>V()),Pr=V(),P=V(),mid=V(),midr=V(),K=V(),T={l:V(),r:V()},pole=V(),want=V(),free=V(),S2=['l','r'],H0=M.j.fit.seat,RS=M.j.fit.rise,sit=c.feet==='seat';
 const fat=Math.max(0,b.ms.belly-r.ms.belly*f,b.ms.chest-r.ms.chest*f),side=Math.max(0,b.ms.hipw+.052);
 for(let k=0;k<n;k++){
  const F=c.start+k;for(let a=0;a<B;a++)D[a].fromArray(M.D,(F*B+a)*4);Pr.fromArray(M.H,F*3);
  Xr[0].copy(Pr);for(let a=1;a<B;a++)Xr[a].copy(r.o[a]).applyQuaternion(D[M.par[a]]).add(Xr[M.par[a]]);
  const u=c.feet==='rise'?ease(RS[0],RS[1],Pr.y):0,sy=seat+b.sb+(Pr.y-H0-r.sb),py=b.A+(Pr.y-r.A)*f;
  if(sit)P.set(Pr.x,sy,Pr.z);else if(c.feet==='rise')P.set(Pr.x,mix(sy,py,u),RS[2]+(Pr.z-RS[2])*f);else P.set(Pr.x*f,py,Pr.z*f);
  for(const s of S2){const a=i['foot_'+s],q=D[a],br=t5.copy(r.ball[s]).applyQuaternion(q).add(Xr[a]),lift=Xr[a].y+low(q,r.sole[s]);let x,z;
   if(sit){x=br.x;z=P.z+(br.z-Pr.z)*f;}else if(c.feet==='rise'){x=br.x;z=RS[2]+(br.z-RS[2])*f;}else{x=br.x*f;z=br.z*f;}
   const lo=low(q,b.sole[s]);t2.copy(b.ball[s]).applyQuaternion(q);T[s].set(x-t2.x,lift*f-lo,z-t2.z);}
  for(let it=0;it<4;it++)for(const s of S2){t1.copy(b.o[i['thigh_'+s]]).applyQuaternion(D[0]).add(P);const l=(b.th+b.ca)*.996,need=Math.sqrt(Math.max(.01,l*l-(t1.x-T[s].x)**2-(t1.z-T[s].z)**2))+T[s].y;if(t1.y>need)P.y-=t1.y-need;}
  X[0].copy(P);for(let a=1;a<B;a++)X[a].copy(b.o[a]).applyQuaternion(D[M.par[a]]).add(X[M.par[a]]);
  for(const s of S2){const h=i['thigh_'+s],kn=i['calf_'+s],ft=i['foot_'+s];t1.copy(Xr[ft]).sub(Xr[h]).normalize();pole.copy(Xr[kn]).sub(Xr[h]);pole.addScaledVector(t1,-pole.dot(t1));bend(X[h],T[s],b.th,b.ca,pole,K);
   swing(D[h],b.o[kn],want.copy(K).sub(X[h]));swing(D[kn],b.o[ft],want.copy(T[s]).sub(K));}
  mid.copy(X[i.upperarm_l]).add(X[i.upperarm_r]).multiplyScalar(.5);midr.copy(Xr[i.upperarm_l]).add(Xr[i.upperarm_r]).multiplyScalar(.5);
  for(const s of S2){const hm=c.side?.[s]||c.hands,U=i['upperarm_'+s],e=i['lowerarm_'+s],h=i['hand_'+s],sx=s==='l'?1:-1,w=T[s];pole.copy(Xr[e]).sub(Xr[U]);t1.copy(Xr[h]).sub(Xr[U]).normalize();pole.addScaledVector(t1,-pole.dot(t1));
   if(hm==='free'||u>0){w.copy(X[U]).addScaledVector(t1.copy(Xr[e]).sub(Xr[U]).normalize(),b.ua).addScaledVector(t2.copy(Xr[h]).sub(Xr[e]).normalize(),b.la);
    t1.copy(w).sub(P);qc.copy(D[0]).invert();t1.applyQuaternion(qc);const near=(1-ease(.10,.24,Math.abs(t1.z)))*(1-ease(.16,.30,t1.y)),miss=side-sx*t1.x;if(miss>0&&near>0){t1.x+=sx*miss*near;w.copy(t1.applyQuaternion(D[0])).add(P);if(pole.lengthSq()<1e-5)pole.set(0,0,-1);}free.copy(w);}
   if(hm==='body')w.set(mid.x+(Xr[h].x-midr.x),mid.y+(Xr[h].y-midr.y)*(Xr[h].y>midr.y?1:fa),mid.z+(Xr[h].z-midr.z)*fa+fat*(1-ease(midr.y-.12,midr.y+.05,Xr[h].y)));
   else if(hm==='lap'||hm==='rise'){w.set(Xr[h].x-Pr.x+P.x,Xr[h].y-Pr.y+P.y+(b.sb-r.sb)*.8,P.z+(Xr[h].z-Pr.z)*f+fat*.5);if(u>0)w.lerp(free,u);}
   else if(hm==='abs')w.copy(Xr[h]);
   if(pole.lengthSq()<1e-6)pole.set(0,0,-1);bend(X[U],w,b.ua,b.la,pole,K);swing(D[U],b.o[e],want.copy(K).sub(X[U]));swing(D[e],b.o[h],want.copy(w).sub(K));}
  for(let a=0;a<B;a++){qa.copy(D[a]);if(M.par[a]>=0)qa.premultiply(qb.copy(D[M.par[a]]).invert());qa.normalize();if(k){const j=((k-1)*B+a)*4;if(qa.x*out.q[j]+qa.y*out.q[j+1]+qa.z*out.q[j+2]+qa.w*out.q[j+3]<0)qa.set(-qa.x,-qa.y,-qa.z,-qa.w);}qa.toArray(out.q,(k*B+a)*4);}
  P.toArray(out.p,k*3);}
 return out;}
export const clips=()=>Object.keys(M?.clip||{});
// ---- one body from its small packed file (gzip; our own layout, see people/NOTES.md)
async function unzip(b){if(new Uint8Array(b,0,2)[0]!==31)return b;if(typeof DecompressionStream!=='undefined')return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const{gunzipSync}=await import('three/addons/libs/fflate.module.js');const u=gunzipSync(new Uint8Array(b));return u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength);}
// the body knows how many bytes its picture has: a body and a picture from two different builds (half an update, an old cache) are fetched again, never shown together
async function pair(n,o){for(let k=0;;k++){const get=async e=>{const r=await fetch(DIR+n+e,k?{cache:'reload'}:{});if(!r.ok)throw Error(n+e+' '+r.status);return r.arrayBuffer();},[raw,pic]=await Promise.all([get('.glb').then(unzip),get('.webp')]),hl=new DataView(raw).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,hl)));
 if(h.pic&&h.pic!==pic.byteLength&&k<6){await new Promise(r=>setTimeout(r,300+400*k));continue;}
 if(o.pic)return[raw,hl,h,await o.pic(DIR+n+'.webp')];const u=URL.createObjectURL(new Blob([pic],{type:'image/webp'}));try{return[raw,hl,h,await new THREE.TextureLoader().loadAsync(u)];}finally{URL.revokeObjectURL(u);}}}
async function load(n,o){
 const[[raw,hl,h,tex]]=await Promise.all([pair(n,o),moves()]);tex.flipY=false;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=o.anisotropy||4;tex.needsUpdate=true;const B=new Uint8Array(raw,4+hl),N=h.n,nm=h.nm;
 const get=(k,cnt,delta=true)=>{const[at,w,bits]=h.s[k],o=new Int32Array(cnt*w);for(let c=0;c<w;c++){let v=0;for(let i=0;i<cnt;i++){let x=B[at+c*cnt+i];if(bits===16)x|=B[at+(w+c)*cnt+i]<<8;if(delta){v+=x&1?-((x+1)>>1):x>>1;x=v;}o[i*w+c]=x;}}return o;};
 const p=get('p',N),pos=new Float32Array(N*3);for(let i=0;i<N*3;i++)pos[i]=h.lo[i%3]+p[i]*h.sc;
 const oc=get('n',N),nor=new Float32Array(N*3);for(let i=0;i<N;i++){let x=oc[i*2]/127,y=oc[i*2+1]/127;const z=1-Math.abs(x)-Math.abs(y);if(z<0){const a=x;x=(1-Math.abs(y))*(a>=0?1:-1);y=(1-Math.abs(a))*(y>=0?1:-1);}const l=1/Math.hypot(x,y,z);nor[i*3]=x*l;nor[i*3+1]=y*l;nor[i*3+2]=z*l;}
 const uv=get('u',N),UV=new Float32Array(N*2);for(let i=0;i<N;i++){UV[i*2]=uv[i*2]/4095;UV[i*2+1]=1-uv[i*2+1]/4095;}
 const a=get('a',N),MA=new Uint8Array(N*2);for(let i=0;i<N;i++){MA[i*2]=a[i*2];MA[i*2+1]=a[i*2+1]*8;}
 const j=get('j',N),w3=get('w',N),SI=Uint8Array.from(j),SW=new Uint8Array(N*4);for(let i=0;i<N;i++){const x=w3[i*3],y=w3[i*3+1],z=w3[i*3+2];SW[i*4]=255-x-y-z;SW[i*4+1]=x;SW[i*4+2]=y;SW[i*4+3]=z;}
 const e=get('i',h.t*3,false),IX=N<65536?new Uint16Array(h.t*3):new Uint32Array(h.t*3);let hi=-1;for(let i=0;i<e.length;i++){const x=hi+1-(e[i]&1?-((e[i]+1)>>1):e[i]>>1);IX[i]=x;if(x>hi)hi=x;}
 // the shapes of the face, and how each bends the light: two small pictures the graphics chip reads by point number
 const K=h.morph.length,m=get('m',nm),W=1024,R=Math.ceil(nm*K/W),dp=new Float32Array(W*R*4),dn=new Uint8Array(W*R*4);{
  const key=new Map(),id=new Int32Array(N);let g=0;for(let i=0;i<N;i++){const s=p[i*3]*1.1e9+p[i*3+1]*33000+p[i*3+2],q=MA[i*2]>3?i+4e13:s;let v=key.get(q);if(v===undefined)key.set(q,v=g++);id[i]=v;}
  const tri=[];for(let t=0;t<IX.length;t+=3)if(IX[t]<nm||IX[t+1]<nm||IX[t+2]<nm)tri.push(IX[t],IX[t+1],IX[t+2]);
  const P=new Float32Array(g*3),S=(out,k)=>{for(let i=0;i<N;i++)for(let c=0;c<3;c++)P[id[i]*3+c]=pos[i*3+c]+(k>=0&&i<nm?m[i*K*3+k*3+c]/127*h.ms[k]:0);out.fill(0);for(let t=0;t<tri.length;t+=3){const A=id[tri[t]]*3,E=id[tri[t+1]]*3,C=id[tri[t+2]]*3,ux=P[E]-P[A],uy=P[E+1]-P[A+1],uz=P[E+2]-P[A+2],vx=P[C]-P[A],vy=P[C+1]-P[A+1],vz=P[C+2]-P[A+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[A,E,C]){out[q]+=x;out[q+1]+=y;out[q+2]+=z;}}for(let i=0;i<g*3;i+=3){const l=1/Math.max(1e-12,Math.hypot(out[i],out[i+1],out[i+2]));out[i]*=l;out[i+1]*=l;out[i+2]*=l;}return out;},n0=S(new Float32Array(g*3),-1),n1=new Float32Array(g*3);
  for(let k=0;k<K;k++){S(n1,k);for(let i=0;i<nm;i++){const d=(k*nm+i)*4,s=i*K*3+k*3,q=id[i]*3;for(let c=0;c<3;c++){dp[d+c]=m[s+c]/127*h.ms[k];dn[d+c]=clamp(Math.round((n1[q+c]-n0[q+c])*63.5+127.5),0,255);}dp[d+3]=dn[d+3]=0;}}}
 const half=new Uint16Array(dp.length);for(let i=0;i<dp.length;i++)half[i]=THREE.DataUtils.toHalfFloat(dp[i]*100);
 const T1=new THREE.DataTexture(half,W,R,THREE.RGBAFormat,THREE.HalfFloatType),T2=new THREE.DataTexture(dn,W,R,THREE.RGBAFormat,THREE.UnsignedByteType);T1.needsUpdate=T2.needsUpdate=true;
 const G=new THREE.BufferGeometry(),at=(k,b,s,nn=false)=>G.setAttribute(k,new THREE.BufferAttribute(b,s,nn));at('position',pos,3);at('normal',nor,3);at('uv',UV,2);at('aMA',MA,2);at('skinIndex',SI,4);at('skinWeight',SW,4,true);G.setIndex(new THREE.BufferAttribute(IX,1));G.boundingSphere=new THREE.Sphere(V(0,.95,0),1.45);
 const P=h.P.map(q=>V(...q)),L={n,h,G,tex,T1,T2,nm,fits:{},f:frame(P,h),eyes:h.eyes.map(q=>V(...q))};L.inv=P.map(q=>new THREE.Matrix4().makeTranslation(-q.x,-q.y,-q.z));L.eye=L.eyes[0].clone().add(L.eyes[1]).multiplyScalar(.5).sub(P[M.I.head]);L.eye.z+=.012;
 L.grip={};for(const s of['l','r']){const d=V(...M.j.grip[s].point),p=V(...M.j.grip[s].palm),y=V().crossVectors(d,p).normalize();if(s==='l')y.negate();const X=V().crossVectors(y,d);L.grip[s]=new THREE.Matrix4().makeBasis(X,y,d).setPosition(d.clone().multiplyScalar(.088).addScaledVector(p,.034));}
 return L;}
// ---- one material for skin, eyes, teeth, hair, cloth and metal, so a person is one draw call
const ROUGH=[.56,.16,.24,.38,.60,.88,.55,.34,.36],METAL=[0,0,0,0,0,0,0,.30,0];
function material(L,o){
 const m=new THREE.MeshStandardMaterial({map:L.tex,roughness:1,metalness:0,alphaTest:.42,alphaToCoverage:o.smooth!==false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.ZeroFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor/* smooth hair edges must not make the canvas itself see-through */,side:THREE.DoubleSide,shadowSide:THREE.FrontSide}),K=L.h.morph.length,U=m.userData.U={uMt:{value:L.T1},uMn:{value:L.T2},uF:{value:new Float32Array(K)},uE:{value:L.eyes},uLook:{value:new THREE.Vector4()},uNm:{value:L.nm},uOpen:{value:0}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec2 aMA;uniform highp sampler2D uMt;uniform lowp sampler2D uMn;uniform float uF[${K}];uniform vec3 uE[2];uniform vec4 uLook;uniform int uNm;varying float vMat,vAO;
 vec3 gaze(vec3 v,vec4 a){v=vec3(v.x,v.y*a.z-v.z*a.w,v.y*a.w+v.z*a.z);return v;}
 vec3 gazeY(vec3 v,vec4 a){return vec3(v.x*a.x+v.z*a.y,v.y,-v.x*a.y+v.z*a.x);}`).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 vMat=aMA.x;vAO=aMA.y/248.;vec3 mo=vec3(0.);
 if(gl_VertexID<uNm){vec3 mn=vec3(0.);for(int k=0;k<${K};k++){float f=uF[k];if(abs(f)>.002){int q=k*uNm+gl_VertexID;ivec2 c=ivec2(q&1023,q>>10);mo+=texelFetch(uMt,c,0).xyz*(f*.01);mn+=(texelFetch(uMn,c,0).xyz*255.-127.5)*(f/63.5);}}objectNormal=normalize(objectNormal+mn);}
 if(vMat>.5&&vMat<1.5)objectNormal=gazeY(gaze(objectNormal,uLook),uLook);`).replace('#include <begin_vertex>',`vec3 transformed=position+mo;
 if(vMat>.5&&vMat<1.5){vec3 c=position.x>(uE[0].x+uE[1].x)*.5?uE[0]:uE[1];transformed=c+gazeY(gaze(position-c,uLook),uLook);}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying float vMat,vAO;uniform float uOpen;
 float pick9(float a[9],int i){for(int k=0;k<9;k++)if(k==i)return a[k];return a[0];}
 const float RG[9]=float[9](${ROUGH.map(x=>x.toFixed(3)).join()}),MT[9]=float[9](${METAL.map(x=>x.toFixed(3)).join()});`)
   .replace('#include <alphatest_fragment>',`
#ifdef ALPHA_TO_COVERAGE
 if(int(vMat+.5)==4){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));diffuseColor.a=clamp(smoothstep(.12,.80,diffuseColor.a)+(n-.5)*.24,0.,1.);if(diffuseColor.a<.13)discard;}else{
 diffuseColor.a=smoothstep(alphaTest,alphaTest+fwidth(diffuseColor.a),diffuseColor.a);if(diffuseColor.a==0.)discard;}
#else
 if(diffuseColor.a<alphaTest)discard;
#endif`)
   .replace('#include <roughnessmap_fragment>','int mk=int(vMat+.5);float roughnessFactor=RG[mk];').replace('#include <metalnessmap_fragment>','float metalnessFactor=MT[mk];')
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 if(mk==4)normal=normalize(mix(normal,normalize(vNormal),1.));`)
   .replace('#include <aomap_fragment>',`float ao=mk==2?mix(.10,.62,uOpen)*(.55+.45*vAO):mk==3?.12+.25*uOpen:vAO;if(mk==1)ao=.80;
 if(mk==5){reflectedLight.directSpecular*=.35;reflectedLight.indirectSpecular*=.5;}
 vec3 aoC=mk==0?pow(vec3(max(ao,.02)),vec3(.72,1.05,1.12)):vec3(ao);reflectedLight.indirectDiffuse*=aoC;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(vec3(1.),aoC,mk==2||mk==3?1.:.45);reflectedLight.directSpecular*=mk==2||mk==3?ao:mix(.35,1.,ao);
 if(mk==0){float ndv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);vec3 lit=clamp((reflectedLight.indirectDiffuse+reflectedLight.directDiffuse)/max(diffuseColor.rgb,vec3(.02))*1.7,0.,1.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*lit*vec3(.10,.028,.014)*pow(1.-ndv,2.)*ao*2.;}`);};
 m.customProgramCacheKey=()=>'person2'+K;return m;}
// ---- a person on stage
const FACE={open:0,wide:1,purse:2,press:3,bite:4,smile:5,frown:6,blink:7,browUp:8,browDown:9,flat_l:10,flat_r:11,point_r:12},RATE=[26,24,24,30,30,9,8,60,10,10,7,7,7],SH={spine_02:.05,spine_03:.14,neck_01:.50,head:1.},CH=['spine_02','spine_03','neck_01','head'];
class Body{
 constructor(L,o){this.L=L;this.o=new THREE.Group();this.b=M.j.bones.map((n,k)=>{const b=new THREE.Bone();b.name=n;b.position.copy(L.f.o[k]);return b;});this.b.forEach((b,k)=>{if(M.par[k]>=0)this.b[M.par[k]].add(b);});this.o.add(this.b[0]);this.bones=Object.fromEntries(this.b.map(b=>[b.name,b]));
  const me=this.mesh=new THREE.SkinnedMesh(L.G,material(L,o));this.U=me.material.userData.U;me.bind(new THREE.Skeleton(this.b,L.inv),new THREE.Matrix4());me.castShadow=o.shadow!==false;me.receiveShadow=true;me.boundingSphere=L.G.boundingSphere;this.o.add(me);this.from=new Float32Array(M.B*4+3);this.fresh=true;this.hm={l:new THREE.Matrix4(),r:new THREE.Matrix4()};
  this.q0=this.b.map(Q);this.hw=Q();this.f=new Float32Array(13);this.lx=this.ly=0;this.yaw=this.pit=this.rol=0;}
 pose(name,time,dt,q,off,moved){
  if(!M.clip[name])name=name?.startsWith('sit')?'sit_still':'stand';const L=this.L,seat=q.seat??M.j.fit.seat,sits=M.clip[name].feet!=='plant',id=name+(sits?'@'+seat.toFixed(2):''),A=L.fits[id]??=fit(L,name,seat),c=A.c,B=M.B,Z=this.q0;
  if(this.id!==id||this.fresh){this.t0=time;if(this.fresh)this.w=1;else{for(let a=0;a<B;a++)Z[a].toArray(this.from,a*4);this.b[0].position.toArray(this.from,B*4);if(moved){qc.copy(this.o.quaternion).invert();t1.copy(moved).applyQuaternion(qc).divideScalar(this.o.scale.x);this.from[B*4]-=t1.x;this.from[B*4+1]-=t1.y;this.from[B*4+2]-=t1.z;}this.w=0;}this.id=id;this.fresh=false;this.clip=c;}
  const ph=q.ph??(c.stride&&q.s!=null?q.s/A.stride:c.loop?(time+off)/c.seconds:(time-this.t0)/c.seconds);let i,j,f;
  if(c.loop){const p=((ph%1)+1)%1*A.n;i=Math.floor(p)%A.n;j=(i+1)%A.n;f=p-Math.floor(p);}else{const p=clamp(ph,0,1)*(A.n-1);i=Math.floor(p);j=Math.min(A.n-1,i+1);f=p-i;}
  this.w=Math.min(1,this.w+dt/(q.blend??.40));const w=ease(0,1,this.w);
  for(let a=0;a<B;a++){qa.fromArray(A.q,(i*B+a)*4);qb.fromArray(A.q,(j*B+a)*4);qa.slerp(qb,f);if(w<1){qb.fromArray(this.from,a*4);qb.slerp(qa,w);Z[a].copy(qb);}else Z[a].copy(qa);this.b[a].quaternion.copy(Z[a]);}
  t1.fromArray(A.p,i*3);t2.fromArray(A.p,j*3);t1.lerp(t2,f);if(w<1)t1.lerp(t2.fromArray(this.from,B*4),1-w);this.b[0].position.copy(t1);}
 /** the turn of the head on top of the motion: each bone up the back takes its share, shoulders keep theirs */
 turn(yaw,pit,rol){
  const I=M.I,Z=this.q0,b=this.b,W=qa.copy(Z[0]).multiply(Z[I.spine_01]),prev=qb.copy(W);
  for(const n of CH){const k=I[n],s=SH[n];W.multiply(Z[k]);E.set(-pit*(n==='head'?1:s*.85),yaw*s,rol*s,'YXZ');qd.setFromEuler(E).multiply(W);b[k].quaternion.copy(prev).invert().multiply(qd);prev.copy(qd);
   if(n==='spine_03')for(const c of['clavicle_l','clavicle_r'])b[I[c]].quaternion.copy(qd).invert().multiply(W).multiply(Z[I[c]]);}
  this.hw.copy(prev);}
 hand(s='r'){const b=this.bones['hand_'+s];b.updateWorldMatrix(true,false);return this.hm[s].multiplyMatrices(b.matrixWorld,this.L.grip[s]);}
}
const E=new THREE.Euler(),qd=Q(),EX=.56,EY=.36,mv=V(),noise=(t,s)=>Math.sin(t*.61+s)*.5+Math.sin(t*1.07+s*2.3)*.3+Math.sin(t*1.93+s*4.1)*.2;
// ---- soft shade on the floor: one patch under each foot, a faint one under the body, everybody in one draw call
class Shade{
 constructor(scene){this.s=scene;this.n=0;this.make(120);}
 make(cap){if(this.m){this.s.remove(this.m);this.m.geometry.dispose();}this.cap=cap;const g=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);this.a=new THREE.InstancedBufferAttribute(new Float32Array(cap),1).setUsage(THREE.DynamicDrawUsage);g.setAttribute('aA',this.a);
  this.mat??=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'attribute float aA;varying vec2 vP;varying float vA;void main(){vP=position.xz;vA=aA;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vP;varying float vA;void main(){float r=clamp(1.-dot(vP,vP),0.,1.);float a=vA*r*r;if(a<.004)discard;gl_FragColor=vec4(.012,.008,.005,a);}'});
  const m=this.m=new THREE.InstancedMesh(g,this.mat,cap);m.frustumCulled=false;m.renderOrder=1;m.castShadow=m.receiveShadow=false;m.count=0;m.name='people shade';this.s.add(m);}
 put(x,y,z,ry,w,l,a){if(a<.01||this.n>=this.cap)return;const i=this.n++,e=this.m.instanceMatrix.array,k=i*16,c=Math.cos(ry),n=Math.sin(ry);e.fill(0,k,k+16);e[k]=c*w;e[k+2]=-n*w;e[k+5]=1;e[k+8]=n*l;e[k+10]=c*l;e[k+12]=x;e[k+13]=y;e[k+14]=z;e[k+15]=1;this.a.array[i]=a;}
 done(){const m=this.m;m.count=this.n;m.visible=this.n>0;m.instanceMatrix.needsUpdate=true;this.a.needsUpdate=true;this.n=0;}
}
// ---- who is here
export class People{
 constructor(scene,o={}){this.s=scene;this.o=o;this.shade=o.feet===false?null:new Shade(scene);this.on=new Map();this.free={};this.st=new Map();moves().catch(()=>{});}
 want(n){lib[n]??={p:load(n,this.o).then(L=>lib[n].L=L).catch(e=>{console.error('person',n,e);setTimeout(()=>{if(!lib[n]?.L)delete lib[n];},4000);})};return lib[n].L;}
 ready(names){return Promise.all(names.map(n=>{this.want(n);return lib[n].p;}));}
 state(key){let s=this.st.get(key);if(!s){let h=0;for(const c of String(key))h=(h*31+c.charCodeAt(0))%9973;s={seed:h,off:h*.0137,f:new Float32Array(10),lx:0,ly:0,yaw:0,pitch:0,roll:0,own:false,at:null,next:1+h%37/9,bl:0,sx:0,sy:0,sn:0};this.st.set(key,s);}return s;}
 face(key,v){const s=this.state(key);for(const k in v){const x=+v[k]||0;if(k==='lookX')s.lx=clamp(x,-1,1);else if(k==='lookY')s.ly=clamp(x,-1,1);else if(FACE[k]<10){s.f[FACE[k]]=clamp(x,0,1);if(k==='blink')s.own=true;}}}
 head(key,v){const s=this.state(key);if(!v)v={};s.yaw=+v.yaw||0;s.pitch=+v.pitch||0;s.roll=+v.roll||0;}
 look(key,at){this.state(key).at=at??null;}
 begin(){for(const v of this.on.values())v.seen=false;}
 show(key,name,q,time,dt){
  let v=this.on.get(key);if(v&&v.name!==name){const L=this.want(name);if(L){this.drop(key,v);v=null;}else name=v.name;}      // while the next body is still on its way, the old one stays
  if(!v){const L=this.want(name);if(!L)return null;const b=(this.free[name]??=[]).pop()||new Body(L,this.o);b.fresh=true;b.o.visible=true;this.s.add(b.o);v={b,name};this.on.set(key,v);}
  const s=this.state(key),B=v.b;v.seen=true;const o=B.o;mv.copy(o.position);o.position.set(q.x,q.z||0,-q.y);const far=mv.distanceTo(o.position);if(far>1.5)B.fresh=true;o.rotation.y=(q.h||0)+Math.PI/2;o.scale.setScalar(q.scale||1);mv.subVectors(o.position,mv);
  if(!q.skip||B.fresh)B.pose(q.c||'stand',time,dt,q,q.off??s.off,far>.02?mv:null);this.act(key,s,B,q,time,dt);return B;}
 act(key,s,B,q,time,dt){
  const F=B.f,U=B.U,d=Math.min(dt,.1),k=r=>1-Math.exp(-d*r),I=M.I;
  let yaw=s.yaw,pit=s.pitch,lx=s.lx*EX,ly=s.ly*EY,goal=null;
  if(s.at!=null){if(typeof s.at==='string'){const p=this.on.get(s.at);if(p)goal=this.eyes(s.at,t3);}else goal=t3.set(s.at.x,s.at.z||0,-s.at.y);}
  if(goal){const me=this.eyes(key,t4);t2.subVectors(goal,me);const ty=Math.atan2(t2.x,t2.z)-B.o.rotation.y,y=Math.atan2(Math.sin(ty),Math.cos(ty)),p=Math.atan2(t2.y,Math.hypot(t2.x,t2.z));qb.copy(B.q0[0]);for(const n of['spine_01',...CH])qb.multiply(B.q0[I[n]]);t1.set(0,0,1).applyQuaternion(qb);const my=Math.atan2(t1.x,t1.z),mp=Math.asin(clamp(t1.y,-1,1)),Y=clamp(y,-1.75,1.75);
   yaw+=clamp(Y*.86-my,-1.35,1.35);pit+=clamp(p*.8-mp,-.55,.45);lx+=Y-(B.yaw+my);ly+=p-(B.pit+mp);}
  const n1=noise(time,s.seed),n2=noise(time*.83+40,s.seed*1.7);B.yaw+=(yaw-B.yaw)*k(5.5);B.pit+=(pit-B.pit)*k(6);B.rol+=(s.roll-B.rol)*k(5);B.turn(clamp(B.yaw+n1*.016,-1.45,1.45),clamp(B.pit+n2*.011,-.7,.6),B.rol+n1*n2*.012);
  // eyes: quick little jumps, never frozen
  if(time>s.sn||time<s.sn-9){s.sn=time+.5+Math.random()*1.9;s.sx=(Math.random()-.5)*.07;s.sy=(Math.random()-.5)*.045;}
  lx=clamp(lx+s.sx,-EX,EX);ly=clamp(ly+s.sy,-EY,EY);if(Math.abs(lx-B.lx)>.38&&s.at!=null&&!s.bl&&Math.random()<.3)s.next=Math.min(s.next,time);const e=k(28);B.lx+=(lx-B.lx)*e;B.ly+=(ly-B.ly)*e;U.uLook.value.set(Math.cos(B.lx),Math.sin(B.lx),Math.cos(-B.ly),Math.sin(-B.ly));
  let bl=0;if(!s.own){if(s.next>time+12)s.next=time+2;if(time>=s.next){const p=(time-s.next)/.17;if(p>=1){s.next=time+(Math.random()<.14?.12:1.8+Math.random()*4.2);}else bl=p<.4?p/.4:1-(p-.4)/.6;}}
  const hd=B.clip.hand||{};for(let i=0;i<13;i++){let g=i<10?s.f[i]:hd[i===10?'flat_l':i===11?'flat_r':'point_r']||0;F[i]+=(g-F[i])*(B.new?k(RATE[i]):1);}B.new=true;
  const W=U.uF.value;W.set(F);const lid=clamp(-B.ly/EY,-.6,1)*.30;W[7]=clamp(Math.max(F[7],bl)*(1-Math.max(0,lid))+lid,-.18,1);const cl=1-.85*F[3];W[0]=F[0]*cl;W[4]=F[4]*(1-.5*F[3]);U.uOpen.value=clamp(F[0]*1.6+F[4]*.5+F[1]*.35,0,1);}
 /** the point between a person's eyes, in three's own axes */
 eyes(key,out=V()){const v=this.on.get(key);if(!v)return null;const B=v.b,X=M.I;out.copy(B.b[0].position);qb.copy(B.b[0].quaternion);for(const n of['spine_01',...CH]){const b=B.b[X[n]];out.add(t1.copy(b.position).applyQuaternion(qb));qb.multiply(b.quaternion);}out.add(t1.copy(B.L.eye).applyQuaternion(qb));return out.multiplyScalar(B.o.scale.x).applyQuaternion(qb.copy(B.o.quaternion)).add(B.o.position);}
 /** where the right hand (or 'l') holds something: Y runs along a held bar toward the thumb, Z the way the hand points, X out of the palm (right hand). The matrix is reused: copy it to keep it */
 hand(key,side='r'){return this.on.get(key)?.b.hand(side)??null;}
 /** halfway between both hands, turned the way the person faces */
 both(key,m=new THREE.Matrix4()){const v=this.on.get(key);if(!v)return null;t1.setFromMatrixPosition(v.b.hand('l'));t2.setFromMatrixPosition(v.b.hand('r'));return m.compose(t1.add(t2).multiplyScalar(.5),v.b.o.quaternion,t3.set(1,1,1));}
 /** height, metres of one walk cycle, eye height standing, and how far in front of the chair a person stands after 'rise' */
 facts(name){const L=lib[name]?.L;if(!L)return null;const f=L.f,k=(f.th+f.ca)/(M.ref.th+M.ref.ca),r=M.j.fit.rise;return{tall:f.ms.tall,stride:M.clip.walk.stride*k,carry:M.clip.carry.stride*k,eye:L.eyes[0].y,rise:r[2]+(r[3]-r[2])*k,tris:L.h.t,points:L.h.n};}
 end(){for(const[k,v]of this.on)if(!v.seen)this.drop(k,v);if(this.shade)this.floor();}
 floor(){if(!M)return; /* the movement file is still on its way: nobody stands anywhere yet */ const S=this.shade,I=M.I;if(this.on.size*3>S.cap)S.make(this.on.size*4);
  for(const v of this.on.values()){const B=v.b,o=B.o,k=o.scale.x,ry=o.rotation.y,y=o.position.y+.008;let mx=0,mz=0;
   for(const s of['l','r']){t1.copy(B.b[0].position);qb.copy(B.b[0].quaternion);for(const n of['thigh_','calf_','foot_']){const b=B.b[I[n+s]];t1.add(t2.copy(b.position).applyQuaternion(qb));qb.multiply(b.quaternion);}
    const up=Math.max(0,t1.y-.11);t1.z+=.055;t1.multiplyScalar(k).applyQuaternion(o.quaternion);const x=o.position.x+t1.x,z=o.position.z+t1.z;mx+=x/2;mz+=z/2;S.put(x,y,z,ry,.115*k,.215*k,.72*Math.exp(-up*7));}
   t2.copy(B.b[0].position).multiplyScalar(k).applyQuaternion(o.quaternion);S.put((mx+o.position.x+t2.x)/2,y-.002,(mz+o.position.z+t2.z)/2,ry,.44*k,.46*k,.34);}
  S.done();}
 drop(k,v){v.b.o.visible=false;this.s.remove(v.b.o);v.b.new=false;(this.free[v.name]??=[]).push(v.b);this.on.delete(k);}
}
