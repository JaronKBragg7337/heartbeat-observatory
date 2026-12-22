// Everything that moves, put where the story says it is, once a frame.
import {THREE,plain,tex} from './stage.js';
import * as S from './story.js';
import {ground,floor,clamp,lerp,sm} from './land.js';
const {T,LL,DK}=S,PI=Math.PI,M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),SC=new THREE.Vector3(),C=new THREE.Color(),AX=new THREE.Vector3(),AY=new THREE.Vector3(),AZ=new THREE.Vector3();
const set=(o,p)=>{o.position.set(p.x,p.z,-p.y);o.rotation.set(p.rx||0,p.h||0,p.p||0,'YZX');return o;};
const wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;};
class Inst{ // many copies of one shape, drawn together
 constructor(scene,parts,cap,shadow=true){this.m=parts.map(([g,mat])=>{const m=new THREE.InstancedMesh(g,mat,cap);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;m.count=0;m.setColorAt(0,C.set(1,1,1));scene.add(m);return m;});this.cap=cap;this.n=0;}
 begin(){this.n=0;}
 add(p,sx=1,sy=1,sz=1,r=1,g=1,b=1){if(this.n>=this.cap)return;P.set(p.x,p.z,-p.y);E.set(p.rx||0,p.h||0,p.p||0,'YZX');Q.setFromEuler(E);SC.set(sx,sz,sy);M4.compose(P,Q,SC);C.setRGB(r,g,b);for(const m of this.m){m.setMatrixAt(this.n,M4);m.setColorAt(this.n,C);}this.n++;}
 end(){for(const m of this.m){m.count=this.n;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}}}
}
class Pool{
 constructor(scene,proto,prep){this.s=scene;this.p=proto;this.a=[];this.n=0;this.prep=prep;}
 begin(){this.n=0;}
 get(){let o=this.a[this.n];if(!o){o=this.p.clone(true);o.position.set(0,0,0);o.userData={...this.p.userData,spin:[],j:{}};o.traverse(q=>{if(q.userData.spin&&typeof q.userData.spin==='number')o.userData.spin.push(q);o.userData.j[q.name]=q;});this.prep?.(o);this.s.add(o);this.a.push(o);}o.visible=true;this.n++;return o;}
 end(){for(let i=this.n;i<this.a.length;i++)this.a[i].visible=false;}
}
const white=g=>{const n=g.attributes.position.count;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));return g;};
export class Cast{
 constructor(stage,people,phone){
  this.st=stage;this.pp=people;const s=this.s=stage.s,pr=stage.props,tr=stage.trees,sh=stage.shared;this.phone=phone;this.things=[];
  const inst=(n,cap,mat)=>new Inst(s,tr[n].map(m=>[m.geometry,mat?mat(m.material.name):sh(m.material.name)]),cap);
  this.logs=['a','b','c'].map(k=>inst('log_'+k,120));this.bare=['a','b','c'].map(k=>inst('log_'+k+'_bare',12));
  stage.r.localClippingEnabled=true;this.pBark=new THREE.Plane(new THREE.Vector3(-1,0,0),239.4);this.pBare=new THREE.Plane(new THREE.Vector3(1,0,0),-239.4);this.pCut=new THREE.Plane(new THREE.Vector3(0,0,-1),0);
  const clip=pl=>{const c={};return n=>c[n]??=(()=>{const m=sh(n).clone();m.onBeforeCompile=sh(n).onBeforeCompile;m.customProgramCacheKey=sh(n).customProgramCacheKey;m.clippingPlanes=[pl];m.clipShadows=true;m.side=2;return m;})();};
  const cb=clip(this.pBark),cn=clip(this.pBare),cc=clip(this.pCut);this.mixA=['a','b','c'].map(k=>inst('log_'+k,2,cb));this.mixB=['a','b','c'].map(k=>inst('log_'+k+'_bare',2,cn));this.cutL=['a','b','c'].map(k=>inst('log_'+k+'_bare',2,cc));
  this.crown=inst('crown',20);this.stump=inst('stump',10);this.sap=inst('sapling',10);
  const oak=sh('oak'),box=white(new THREE.BoxGeometry(1,1,1));{const u=box.attributes.uv;for(let i=0;i<u.count;i++){const top=i>=8&&i<16,side=i>=16;if(top)u.setXY(i,u.getX(i)*.35,u.getY(i)*2.1);else if(side)u.setXY(i,u.getX(i)*.1,u.getY(i)*.1);}for(let i=8;i<16;i++){const x=box.attributes.position.getX(i),z=box.attributes.position.getZ(i);u.setXY(i,(z+.5)*.30,(x+.5)*2.2);}for(let i=16;i<24;i++){const x=box.attributes.position.getX(i),y=box.attributes.position.getY(i);u.setXY(i,(y+.5)*.05,(x+.5)*2.2);}}
  this.box=new Inst(s,[[box,oak]],420);
  // a pack of boards on sticks: 3.0 x 1.1 x 1.13
  const q=(p,uv)=>{const g=new THREE.BufferGeometry(),a=[],b=[],ix=[];p.forEach((f,i)=>{f.forEach(v=>a.push(...v));b.push(...uv.flat());const o=i*4;ix.push(o,o+1,o+2,o,o+2,o+3);});g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b,2));g.setIndex(ix);g.computeVertexNormals();return white(g);},L=1.5,W=.55,H=1.13,U1=[[0,0],[1,0],[1,1],[0,1]];
  this.pack=new Inst(s,[[q([[[-L,0,W],[L,0,W],[L,H,W],[-L,H,W]],[[L,0,-W],[-L,0,-W],[-L,H,-W],[L,H,-W]]],U1),sh('stackside')],[q([[[L,0,W],[L,0,-W],[L,H,-W],[L,H,W]],[[-L,0,-W],[-L,0,W],[-L,H,W],[-L,H,-W]]],U1),sh('stackend')],[q([[[-L,H,W],[L,H,W],[L,H,-W],[-L,H,-W]]],[[0,0],[0,2],[.8,2],[.8,0]]),oak]],40);
  const sheet=[pr.chair,pr.chair];this.pools={};for(const n of['truck_log','truck_flat','truck_semi','log_trailer','flatbed','van','skidder','kb_base','slasher','wloader','forklift','pickup','pickup2','carton','cart','chainsaw','pallet'])this.pools[n]=new Pool(s,pr[n]);
  this.pools.chair=new Pool(s,pr.chair,o=>{const m=plain({map:tex('oak'),normalMap:tex('oak_n',{srgb:false}),roughness:.6,vertexColors:true},true);m.normalScale.setScalar(.2);o.userData.m=m;o.traverse(q=>{if(q.isMesh)q.material=m;});});
  {const r=pr.chair.clone(true),ch=r.children.slice(),get=n=>ch.find(c=>c.name===n);r.children.length=0;const mt=o=>{const m=plain({map:tex('oak'),normalMap:tex('oak_n',{srgb:false}),roughness:.72,vertexColors:true},true);m.normalScale.setScalar(.2);m.color.setRGB(1.75,1.58,1.28);o.traverse(q=>{if(q.isMesh)q.material=m;});};this.pools.legs=new Pool(s,r,mt);this.pools.seat=new Pool(s,get('chair_seat'),mt);this.pools.back2=new Pool(s,get('chair_back'),mt);}
  const mk=(list)=>{const g=new THREE.Group();for(const[geo,o,x,y,z,rx=0,ry=0,rz=0]of list){const m=new THREE.Mesh(geo,plain(o));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;g.add(m);}return g;},B=(x,y,z)=>new THREE.BoxGeometry(x,y,z),Cy=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),red={color:0x7a1710,roughness:.45},steel={color:0x9a9c9e,roughness:.3,metalness:.9},dark={color:0x17181a,roughness:.55};
  // small things in people's hands
  {const c=document.createElement('canvas');c.width=1024;c.height=116;const g=c.getContext('2d');g.fillStyle='#0f4a43';g.fillRect(0,0,1024,116);g.fillStyle='#f4ead2';g.textBaseline='middle';g.textAlign='center';g.font='700 74px Georgia,serif';g.fillText('Patoka Chair Works',512,61);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=plain({map:t,roughness:.4});this.pools.van.prep=o=>{for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(8.4,.95),m);q.position.set(-7.08,2.825,s*1.312);if(s<0)q.rotation.y=PI;q.receiveShadow=true;o.add(q);}};}
  this.pools.clip=new Pool(s,mk([[B(.23,.012,.31),{color:0x5a3a1c,roughness:.7},0,0,0],[B(.205,.004,.27),{color:0xe9e6da,roughness:.9},0,.008,.01],[B(.09,.018,.03),steel,0,.012,-.14]]));
  this.pools.mug=new Pool(s,mk([[Cy(.036,.030,.115),{color:0x2b4d3a,roughness:.35},0,0,0],[Cy(.037,.037,.018),dark,0,.062,0]]));
  this.pools.axe=new Pool(s,mk([[Cy(.016,.018,.72,8),{color:0xa8814c,roughness:.6},0,0,0,0,0,PI/2],[B(.05,.17,.07),{color:0x8b1a12,roughness:.4,metalness:.5},.34,0,0]]));
  this.pools.gun=new Pool(s,mk([[B(.16,.035,.03),steel,.05,0,0],[B(.03,.11,.025),dark,0,-.06,0],[Cy(.032,.028,.09),steel,.05,.06,0]]));
  // the head saw's carriage: a frame on rails with three posts that push the log toward the blade
  const cg=[[B(4.3,.16,.12),red,0,.62,-.70],[B(4.3,.16,.12),red,0,.62,.62],[B(.5,.6,.5),dark,-2.2,.95,-.75]];for(const x of[-1.45,0,1.45])cg.push([B(.26,.16,1.75),red,x,.78,.0]);for(const x of[-1.9,1.9])for(const z of[-.7,.62])cg.push([Cy(.2,.2,.09,18),steel,x,.42,z,PI/2]);this.car=mk(cg);this.knee=mk([-1.45,0,1.45].flatMap(x=>[[B(.2,.95,.22),red,x,1.32,-.12],[B(.12,.10,.34),steel,x,1.62,.04],[B(.14,.10,.5),dark,x,.93,-.4]]));s.add(this.car,this.knee);
  // kiln 2's sliding door
  const dw=[[B(6.4,4.2,.16),{color:0x9da2a4,roughness:.42,metalness:.55},0,2.1,0]];for(let i=-5;i<=5;i++)dw.push([B(.06,4.1,.05),{color:0x7d8285,roughness:.45,metalness:.55},i*.57,2.1,.10]);dw.push([B(6.6,.10,.12),dark,0,4.24,.04],[B(.7,.08,.08),{color:0xc98a10,roughness:.5},-2.6,1.1,.16]);this.kd=mk(dw);s.add(this.kd);
  this.puffs(s);
  // chairs a visitor can keep: they came from trees cut earlier today
  this.held=null;
 }
 puffs(s){
  const g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(1,1);g.index=p.index;g.attributes.position=p.attributes.position;g.attributes.uv=p.attributes.uv;const N=this.pN=260;this.pa=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);this.pb=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);this.pa.setUsage(35048);this.pb.setUsage(35048);g.setAttribute('a',this.pa);g.setAttribute('b',this.pb);g.instanceCount=0;this.pg=g;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{n:{value:null}}]),vertexShader:`attribute vec4 a,b;varying vec2 u;varying vec4 c;varying float r;
   #include <fog_pars_vertex>
   void main(){u=uv;c=b;r=fract(a.x*3.1+a.w*7.7);vec4 mvPosition=viewMatrix*vec4(a.xyz,1.);mvPosition.xy+=position.xy*a.w;gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
   }`,fragmentShader:`varying vec2 u;varying vec4 c;varying float r;uniform sampler2D n;
   #include <common>
   #include <fog_pars_fragment>
   void main(){float d=length(u-.5)*2.;float k=texture2D(n,u*.16+vec2(r,r*2.3)).r;float a=c.a*smoothstep(1.,.15,d+(k-.5)*.9);if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   #include <fog_fragment>
   }`});m.uniforms.n.value=tex('noise',{srgb:false});this.pm=new THREE.Mesh(g,m);this.pm.frustumCulled=false;this.pm.renderOrder=6;s.add(this.pm);
 }
 // a plume: n puffs, each lives life seconds
 plume(t,seed,n,x,y,z,vx,vy,vz,life,s0,s1,r,g,b,al,grav=0){for(let i=0;i<n;i++){if(this.pn>=this.pN)return;const k=t/life+i/n+seed*.137,a=k-Math.floor(k),id=Math.floor(k)*7.13+i*3.7+seed,w1=Math.sin(id*12.9),w2=Math.cos(id*7.7),q=this.pn++*4;this.pa.array[q]=x+(vx+w1*.35*Math.abs(vx||.6))*a*life;this.pa.array[q+1]=z+vz*a*life-grav*(a*life)**2;this.pa.array[q+2]=-(y+(vy+w2*.35*Math.abs(vy||.6))*a*life);this.pa.array[q+3]=lerp(s0,s1,Math.sqrt(a));this.pb.array[q]=r;this.pb.array[q+1]=g;this.pb.array[q+2]=b;this.pb.array[q+3]=al*Math.sin(Math.min(1,a*4)*PI/2)*(1-a);}}
 thing(id,x,y,z,r,o){this.things.push({id,x,y,z,r,...o});}
 wheels(o,s,steer=0){for(const w of o.userData.spin){w.rotation.order='YZX';w.rotation.z=-s/w.userData.spin;if(/steer/.test(w.name))w.rotation.y=steer;}}
 vehicle(kind,q,q2,n,base,fifth,L,trailer){
  const t=S.tractorPose(q,base),o=set(this.pools['truck_'+kind].get(),t);let st=0;if(q2){const ds=Math.hypot(q2.x-q.x,q2.y-q.y);if(ds>.05)st=clamp(wrap(q2.h-q.h)/ds*base,-.6,.6)*(q.dir<0?-1:1);}const ss=q.s*(q.dir||1);this.wheels(o,q.s,st);const tr=S.onTrailer(q,fifth,L,base),k=set(this.pools[trailer].get(),tr);this.wheels(k,q.s);k.userData.tr=tr;return k;}
 frame(t,dt,cam,fol){
  const A=this.pools,near=(x,y,r)=>Math.abs(x-cam.x)<r&&Math.hypot(x-cam.x,y+cam.z)<r,n0=Math.floor(t/T),st=this.st;this.things.length=0;this.pn=0;for(const p of Object.values(A))p.begin();for(const l of[this.logs,this.bare,this.mixA,this.mixB,this.cutL])l.forEach(i=>i.begin());for(const i of[this.crown,this.stump,this.sap,this.box,this.pack])i.begin();this.pp.begin();
  const VR=330,DR=this.phone?95:130,PR=this.phone?48:70,tag=n=>'#'+(S.FIRST+n);
  // ---- the woods
  if(cam.x<250){for(let i=0;i<8;i++){const[x,y]=S.FELL[i],g=ground(x,y);let n=n0-(((n0-i)%8)+8)%8;if(t-n*T<20.5)n-=8;const u=t-n*T,m=n+8,v=u-8*T,gr=clamp((v+345)/300),big=gr>.34;
    if(!big||v>=0){const f=v>=0?0:1-sm(210,330,u);if(f>.02){this.stump.add({x,y,z:g-.02*(1-f),h:0},f,f,f);this.thing('STP-'+(S.FIRST+n),x,y,g+.3,.6,{kind:'stump',n,name:'Stump of '+tag(n)});}}
    if(gr>0&&v<20.5){if(!big)this.sap.add({x:x+.55,y:y+.3,z:g-.04,h:i},lerp(.12,1.25,gr/.34),lerp(.12,1.25,gr/.34),lerp(.12,1.25,gr/.34));else{const s=v>-45?1:lerp(.36,1,sm(.34,1,gr)),q=S.stem(m,Math.max(v,-1));for(let k=0;k<3;k++)this.logs[k].add({x:q.x,y:q.y,z:q.z+k*LL*s,h:q.h,p:q.p},s,s,s);const cx=q.x+Math.cos(q.p)*Math.cos(q.h)*3*LL*s,cz=q.z+3*LL*s;this.crown.add({x:cx,y:q.y,z:cz,h:q.h,p:q.p-PI/2},s,s,s);if(v>-60)this.paint(q.x,q.y,g);}
      this.thing('TREE-'+(S.FIRST+m),x,y,g+2,1.4,{kind:'tree',n:m,name:'Tree '+tag(m)});}
    // the top stays in the woods and goes back to the soil
    if(u<300){const q=S.stem(n,Math.min(u,34.4)),f=1-sm(150,300,u),d=3*LL;this.crown.add({x:q.x+Math.cos(q.h)*Math.cos(q.p)*d,y:q.y+Math.sin(q.h)*Math.cos(q.p)*d,z:q.z+Math.sin(q.p)*d-(1-f)*1.4,h:q.h,p:q.p-PI/2},.25+.75*f,.25+.75*f,1);}}
   if(near(50,25,190)){const s=S.skidder(t),z=ground(s.x,s.y),o=set(A.skidder.get(),{x:s.x,y:s.y,z,h:s.h,p:Math.atan2(ground(s.x+Math.cos(s.h)*1.5,s.y+Math.sin(s.h)*1.5)-ground(s.x-Math.cos(s.h)*1.5,s.y-Math.sin(s.h)*1.5),3)}),j=o.userData.j,f=S.skidder(t+.35),bend=clamp(wrap(f.h-s.h)*(s.v<0?.8:-.8),-.5,.5);if(j.skidder_rear)j.skidder_rear.rotation.y=bend;if(j.skidder_grapple){j.skidder_grapple.position.y=2.95-s.low*1.0;j['skidder_jaw-1'].rotation.x=-(1-s.grip)*0-.55*s.grip+.0;j.skidder_jaw1.rotation.x=.55*s.grip;}this.wheels(o,s.s);this.thing('HAR-SKD-01',s.x,s.y,1.8,2.6,{kind:'machine',key:'skidder',n:s.n});if(Math.abs(s.v)>.3)this.plume(t,1,8,s.x-Math.cos(s.h)*2,s.y-Math.sin(s.h)*2,.4,-Math.cos(s.h)*.3,-Math.sin(s.h)*.3,.5,2.2,.8,3.2,.30,.22,.15,.10);
    this.loader(t);
    const sl=set(A.slasher.get(),{x:62,y:18,z:ground(62,18),h:0}),a=S.sawArm(t);const ar=sl.userData.j.slasher_arm;if(ar){ar.rotation.x=a*.62;}if(a>.15)this.plume(t,3,14,62,17.6,1.0,.2,-1.6,.6,.7,.12,.8,.78,.62,.38,.55,1.4);this.thing('HAR-SAW-01',62,18.4,1,2,{kind:'machine',key:'slasher'});}
  }
  // ---- one tree at a time: logs, boards, packs, parts, chairs
  for(let n=n0-15;n<=n0;n++){const u=t-n*T;if(u<20.5||u>S.DK+130)continue;
   for(let k=0;k<3;k++){if(u>KDmax[k])continue;const l=S.log(n,k,u);if(!l||!near(l.x,l.y,DR+40))continue;const z=l.z+(l.where==='bucking'||l.where==='loading'?0:0),p={x:l.x,y:l.y,z,h:l.h,p:l.p,rx:l.roll?-l.roll:0};
    if(l.cut>0||l.on==='carriage'){const d=[9,.23,.196,.162,.128][l.cut],top=l.y-d;this.pCut.set(this.v||(this.v=new THREE.Vector3(0,0,-1)),0);this.pCut.normal.set(0,0,-1);this.pCut.constant=-top;/* keep y>top : -z>top */this.cutL[k].add(p);if(l.cut){const R=[.33,.30,.27][k],w=2*Math.sqrt(Math.max(.01,R*R-d*d));this.box.add({x:l.x+Math.cos(l.h)*1.6,y:top+.003,z:l.z,h:0,rx:PI/2},3.19,w,.006,1.02,.88,.64);}}
    else if(l.mix&&l.bark>0&&l.bark<1){this.mixA[k].add(p);this.mixB[k].add(p);}else(l.bark>0?this.logs:this.bare)[k].add(p);
    if(u>=61.4)this.thing('LOG-'+(S.FIRST+n)+'abc'[k],l.x+Math.cos(l.h)*1.6,l.y+Math.sin(l.h)*1.6,l.z,1.2,{kind:'log',n,k,name:`Log ${'ABC'[k]} of ${tag(n)}`});}
   if(u<61.4){const s=S.stem(n,u);this.thing('STEM-'+(S.FIRST+n),s.x+Math.cos(s.h)*4,s.y+Math.sin(s.h)*4,s.z+.4,2.4,{kind:'stem',n,name:'The trunk of '+tag(n)});}
   if(u>158&&u<222&&near(265,28,DR))for(let k=0;k<3;k++)for(let j=0;j<4;j++){const b=S.board(n,k,j,u);if(!b)continue;if(b.slab)this.box.add(b,3.1,b.w,b.t,.62,.44,.28);else this.box.add(b,3.05,b.w,b.t,1.02,.88,.64);if(j)this.thing(`BRD-${S.FIRST+n}${'abc'[k]}${j}`,b.x,b.y,b.z,.7,{kind:'board',n,k,j,name:`Board ${'ABC'[k]}${j} of ${tag(n)}`});}
   const p=S.pack(n,u);if(p&&near(p.x,p.y,DR+30)){this.stack(p,p.n/22,p.dry);this.thing('PACK-'+(S.FIRST+n),p.x,p.y,p.z+.6,1.3,{kind:'pack',n,name:'Boards from '+tag(n)});}
   for(const q of S.parts(n,u)){if(!near(q.x,q.y,45))continue;if(q.k==='board')this.box.add({...q,z:q.z+q.sz/2},q.sx,q.sy,q.sz,1.0,.88,.68);else if(q.k==='blank')this.box.add({...q,z:q.z+.02},.52,.50,.044,1,.88,.68);else this.chairBit(q,q.k);}
   const c=S.chair(n,u);if(c&&near(c.x,c.y,DR)){this.product(c,n);this.thing('CHR-'+(S.FIRST+n),c.x,c.y,c.z+.5,.8,{kind:'chair',n,live:1,name:'Chair '+tag(n)});}
  }
  // ---- trucks
  const drive=(r,off,range,fn)=>{for(let n=Math.floor((t-off-r.t1)/range);n<=n0+1;n++){const u=t-off-n*range,q=r.at(u);if(!q||!near(q.x,q.y,VR))continue;fn(q,r.at(u+.3),n,u);}};
  drive(S.LOG,0,T,(q,q2,n,u)=>{const k=this.vehicle('log',q,q2,n,5,4.35,12.5,'log_trailer'),tr=k.userData.tr;this.thing('TRK-LOG',q.x,q.y,2,3.4,{kind:'machine',key:'logtruck',n});if(!near(q.x,q.y,DR+40))return;const pl=S.place;for(const[b,bx]of[[0,-2.9],[1,-6.6],[2,-10.3]]){for(let i=0;i<5;i++){const c=pl(tr,bx+1.6,-.92+i*.46,1.50);this.logs[2].add({...c,h:tr.h+PI,p:-tr.p,rx:i+b},1,.80,.80,.9,.9,.9);}for(let i=0;i<4;i++){const c=pl(tr,bx+1.6,-.69+i*.46,1.91);this.logs[2].add({...c,h:tr.h+PI,p:-tr.p,rx:i*2+b},1,.76,.76);}if(b!==1)for(let i=0;i<3;i++){const c=pl(tr,bx+1.6,-.7+i*.7,2.46);this.logs[i].add({...c,h:tr.h+PI,p:-tr.p,rx:i*3+b});}}this.dust(t,q,n);});
  drive(S.FLAT,0,T,(q,q2,n,u)=>{const k=this.vehicle('flat',q,q2,n,5,4.35,12.9,'flatbed'),tr=k.userData.tr;this.thing('TRK-FLT',q.x,q.y,2,3.4,{kind:'machine',key:'flatbed',n});for(const lx of[-2.6]){const c=S.place(tr,lx,0,1.42);this.stack({...c,h:tr.h,p:tr.p},1,.1,.86);}});
  drive(S.SEMI,0,T,(q,q2,n,u)=>{const k=this.vehicle('semi',q,q2,n,6,5.55,13.8,'van');this.thing('TRK-SEMI',q.x,q.y,2.2,3.8,{kind:'machine',key:'semi',n});const d=Math.max(sm(474,478,u)*(1-sm(506,509,u)),sm(DK-9,DK-5,u)*(1-sm(DK+15,DK+18,u)));if(k.userData.j.van_door_l){k.userData.j.van_door_l.rotation.y=-d*4.55;k.userData.j.van_door_r.rotation.y=d*4.55;}});
  for(const i of[0,1])drive(S.BUYER[i],i*T,2*T,(q,q2,n,u)=>this.carAt(['pickup','pickup2'][i],q,q2,'CAR-'+i,'buyercar'));
  for(const[r,k,ph]of S.PASS)drive(r,ph,T,(q,q2)=>this.carAt(k==='car'?'pickup':'pickup2',q,q2,'CAR-P','traffic'));
  // ---- the mill
  if(near(245,24,DR+30)){const w=S.wloader(t),o=set(A.wloader.get(),{x:w.x,y:w.y,z:ground(w.x,w.y),h:w.h}),j=o.userData.j,R=2.508,ph=-.4101,a=Math.asin(clamp((w.e-1.85)/R,-.98,.98))-ph;if(j.wl_arm)j.wl_arm.rotation.z=a;if(j.wl_forks)j.wl_forks.rotation.z=-a;const f=S.wloader(t+.3);if(j.wl_front)j.wl_front.rotation.y=clamp(wrap(f.h-w.h)*.6*(w.v<0?-1:1),-.5,.5);this.wheels(o,w.s);this.thing('MIL-LDR-01',w.x,w.y,1.8,2.4,{kind:'machine',key:'wloader'});
   const cu=((t-155)%16+16)%16+155,cx=S.carriage(cu).x;set(this.car,{x:cx,y:33.95,z:0});let ky=33.42;{for(let n=n0-4;n<=n0;n++)for(let k=0;k<3;k++){const m=t-n*T-S.KD[k];if(m>156.6&&m<169.7){const l=S.log(n,k,t-n*T);if(l)ky=l.y+[.33,.30,.27][k]+.02;}}}set(this.knee,{x:cx,y:ky,z:0});this.car.visible=this.knee.visible=true;const v=(cu-158.5);if(v>0&&v<12&&v%3<1.9)this.plume(t,5,16,257.6,32.3,1.0,-.5,-1.8,-.2,.6,.10,.7,.80,.64,.40,.6,1);const db=((t-149)%16+16)%16;if(db<6.4)this.plume(t,6,12,239.4,33,.9,0,-.8,-.4,.7,.2,.8,.20,.13,.08,.6,1);
   this.fork(S.fkMill(t),'MIL-FLT-01',.05);}else this.car.visible=this.knee.visible=false;
  // ---- the drying yard
  this.kd.visible=near(440,26,DR+30);if(this.kd.visible){set(this.kd,{x:439.9+6.55*S.kilnDoor(t),y:25.86,z:.05});this.fork(S.fkDry1(t),'DRY-FLT-01',.3);this.fork(S.fkDry2(t),'DRY-FLT-02',.6);if(S.kilnDoor(t)>.4)this.plume(t,9,8,439.9,25.4,2.6,.2,-.7,.6,3,1.2,3.4,.9,.88,.86,.10);}
  if(cam.x>280&&cam.x<640){this.plume(t,7,26,461.2,31,11.5,1.5,.5,1.5,9,.9,7,.93,.90,.88,.42);for(let i=0;i<4;i++)this.plume(t,20+i,6,433.3+i*6.6,30.5,5.6,.7,.2,.8,4,.5,2.4,.95,.93,.9,.20);}
  if(near(560,22,DR))this.fork(S.fkShop(t),'SHP-FLT-01',.8);
  this.cast(t,dt,near,PR,n0);
  for(const p of Object.values(A))p.end();for(const l of[this.logs,this.bare,this.mixA,this.mixB,this.cutL])l.forEach(i=>i.end());for(const i of[this.crown,this.stump,this.sap,this.box,this.pack])i.end();this.pp.end();this.pg.instanceCount=this.pn;this.pa.needsUpdate=this.pb.needsUpdate=true;
 }
 paint(x,y,g){this.box.add({x:x-.02,y:y-.336,z:g+1.45,h:0,rx:PI/2+.03},  .16,.10,.03,.05,.16,1.7);this.box.add({x:x-.02,y:y-.40,z:g+.16,h:0,rx:PI/2+.3},.16,.08,.03,.05,.16,1.7);}
 dust(t,q,n){if(q.x<100&&Math.abs(q.v)>1.5)this.plume(t,n+40,14,q.x-15*Math.cos(q.hR),q.y-15*Math.sin(q.hR),.4,-1,.4,.6,2.6,1.2,5,.50,.42,.34,.12);}
 stack(p,f,dry,sh=1){const d=clamp(dry);const r=lerp(1.0,1.10,d)*sh,g=lerp(.86,1.02,d)*sh,b=lerp(.62,.90,d)*sh;this.pack.add({...p,z:p.z-(1-f)*1.13},1,1,1,r,g,b);if(p.z<.5)for(const q of[-1.2,0,1.2]){const c=S.place({...p,p:p.p||0},q,0,-.05);this.box.add({x:c.x,y:c.y,z:c.z,h:p.h,p:p.p},.10,1.1,.10,.6,.5,.4);}}
 carAt(kind,q,q2,id,key){const c=S.place(S.tractorPose(q,3.4),-1.72,0,0),p=S.tractorPose(q,3.4),o=set(this.pools[kind].get(),{...c,h:p.h,p:p.p});this.wheels(o,q.s);this.thing(id,c.x,c.y,1,2,{kind:'machine',key});}
 loader(t){const g=ground(62,13),o=set(this.pools.kb_base.get(),{x:62,y:13,z:g,h:0}),j=o.userData.j,b=S.boom(t),dx=b.x-62,dy=b.y-13,r=Math.hypot(dx,dy),L1=5,L2=4.4,hx=r-.25,hz=b.z+1.95-2.5-g,D=clamp(Math.hypot(hx,hz),1.2,9.3),a=Math.atan2(hz,hx)+Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),e=PI-Math.acos(clamp((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1));
  j.kb_turret.rotation.y=Math.atan2(dy,dx);j.kb_boom.rotation.z=a;j.kb_stick.rotation.z=-e;j.kb_grapple.rotation.order='ZYX';j.kb_grapple.rotation.set(0,PI/2-Math.atan2(dy,dx)+(b.y<9||b.y>9?0:0),e-a);const op=b.open*.62;j['kb_jaw-1'].rotation.x=.28-op;j.kb_jaw1.rotation.x=-.28+op;this.thing('HAR-LDR-01',62,13,3,2.6,{kind:'machine',key:'loader'});}
 fork(q,id,off){const z=floor(q.x,q.y),o=set(this.pools.forklift.get(),{x:q.x,y:q.y,z,h:q.h}),j=o.userData.j;if(j.forklift_forks)j.forklift_forks.position.y=q.e;this.wheels(o,q.s);this.thing(id,q.x,q.y,z+1.2,1.4,{kind:'machine',key:'forklift'});const w={'MIL-FLT-01':'trucker','DRY-FLT-01':'operator','DRY-FLT-02':'sawyer','SHP-FLT-01':'maker'}[id];if(Math.hypot(q.x-this.st.cam.position.x,q.y+this.st.cam.position.z)<(this.phone?45:70)){const b=this.pp.show('drv'+id,w==='maker'?'operator':w,{x:q.x-Math.cos(q.h)*.42,y:q.y-Math.sin(q.h)*.42,z:z+.74,h:q.h,c:'drive',off},this.t,this.dt);}}
 chairBit(q,k){const o=set(this.pools[k==='back'?'back2':k].get(),q);if(k==='seat')o.position.y-=.455;if(k==='legs')o.scale.setScalar(Math.max(.01,q.grow));}
 product(c,n){
  if(c.cart){this.cartOn=n;}
  if(c.box&&!c.drop){const o=set(this.pools.carton.get(),{...c,rx:0});if(c.cart||true)o.rotation.set(0,c.h,c.p||0,'YZX');return;}
  const o=set(this.pools.chair.get(),c);o.scale.setScalar(1);o.traverse(m=>{if(m.isMesh)m.visible=true;});const f=c.fin||0;o.userData.m.color.setRGB(lerp(1.75,1.62,f),lerp(1.58,1.16,f),lerp(1.28,.72,f));o.userData.m.roughness=lerp(.72,.34,f);return o;}
 cast(t,dt,near,PR,n0){
  this.t=t;this.dt=dt;const pp=this.pp,A=this.pools;const put=(key,name,q,o={})=>{if(!near(q.x,q.y,PR))return null;const z=q.z??floor(q.x,q.y);const b=pp.show(key,name,{...q,z,...o},t,dt);this.thing(o.id||key,q.x,q.y,z+1,.55,{kind:'person',key:o.role||key,who:name});return b;};
  const f=S.fellerAt(t),fb=put('feller','feller',{...f,z:ground(f.x,f.y)},{id:'HAR-P-01',role:'feller'});if(fb){const saw=A.chainsaw.get(),R=fb.bones.hand_r,L=fb.bones.hand_l;fb.o.updateWorldMatrix(false,true);R.getWorldPosition(P);L.getWorldPosition(SC);if(f.c==='saw'){AX.copy(SC).sub(P);AX.y=0;AX.normalize();const fw=AY.set(Math.cos(f.h),0,-Math.sin(f.h));AX.multiplyScalar(.45).addScaledVector(fw,.9).normalize();saw.position.copy(P).lerp(SC,.5).addScaledVector(AX,.06);saw.position.y-=.06;saw.rotation.set(0,Math.atan2(-AX.z,AX.x),-.04,'YZX');const u=((t%T)+T)%T;this.plume(t,2,14,P.x+.1,-P.z-.1,P.y-.02,.9,-1.6,.2,.55,.06,.5,.82,.68,.44,.7,1.6);}else{const hm=f.c==='hammer';if(hm){const ax=A.axe.get();ax.position.copy(P);ax.rotation.set(0,f.h,.5,'YZX');}saw.position.set(f.x+Math.cos(f.h+(hm?1.2:-1.25))*(hm?.75:.36),hm?ground(f.x,f.y)+.12:P.y-.12,-(f.y+Math.sin(f.h+(hm?1.2:-1.25))*(hm?.75:.36)));if(!hm){saw.position.set(P.x,P.y-.13,P.z);}saw.rotation.set(0,f.h+(hm?.4:PI),hm?0:.12,'YZX');}}
  S.CREW.forEach(([name,x,y,h,c,ph,z,job],i)=>{const b=put('c'+i,name,{x,y,z:z?floor(x,y)+z:undefined,h:h*PI/180,c,ph:c==='sit'?1:undefined},{off:ph*4,id:'CREW-'+String(i+1).padStart(2,'0'),role:job||'crew'});if(b)this.hands(b,c,h*PI/180);});
  const q1=S.runner1(t);put('run1','joiner',q1,{id:'SHP-P-01',role:'runner1'});const q2=S.runner2(t),b2=put('run2','maker',{...q2,z:S.floor(q2.x,q2.y),c:q2.cart?'pushcart':q2.c},{id:'SHP-P-02',role:'runner2'});if(b2&&q2.c==='coffee')this.hands(b2,'coffee',q2.h);const q3=S.dockhand(t),b5=put('dock','sawyer',{...q3,z:S.floor(q3.x,q3.y),c:q3.cart?'pushcart':q3.c},{id:'SHP-P-03',role:'dockhand'});if(b5)this.hands(b5,q3.c,q3.h);this.cartAt(S.cart1(t));
  const rc=S.receiver(t),b3=put('recv','grader',{...rc,z:S.floor(rc.x,rc.y),c:rc.cart?'pushcart':rc.c},{id:'STR-P-01',role:'receiver'});if(b3)this.hands(b3,rc.c,rc.h);this.cartAt(S.cart2(t));
  const sn=Math.floor((t-DK-20)/T),sl=S.seller(t-sn*T,sn),b4=put('sell','seller',sl,{id:'STR-P-02',role:'seller'});if(b4)this.hands(b4,sl.c,sl.h);
  for(let n=n0-15;n<=n0;n++){const u=t-n*T;if(u<DK+44||u>DK+102.2)continue;const b=S.buyer(u,n),ph=b.c==='sit0'?S.seg(u,DK+59,DK+60.7):b.c==='sit1'?1:b.c==='sit2'?1-S.seg(u,DK+69,DK+70.7):undefined;put('buy'+(((n%4)+4)%4),'buyer',{...b,c:b.c.startsWith('sit')?'sit':b.c,ph},{id:'STR-P-03',role:'buyer'});}
 }
 cartAt(c){if(Math.hypot(c.x-this.st.cam.position.x,c.y+this.st.cam.position.z)>60)return;const o=set(this.pools.cart.get(),{...c,z:S.floor(c.x,c.y)});this.wheels(o,c.s||0);}
 hands(b,c,h){const A=this.pools;if(c!=='clip'&&c!=='coffee'&&c!=='spray')return;b.o.updateWorldMatrix(false,true);const L=b.bones.hand_l.getWorldPosition(P),R=b.bones.hand_r.getWorldPosition(SC);if(c==='clip'){const o=A.clip.get();o.position.set(L.x+Math.cos(h)*.09,L.y+.045,L.z-Math.sin(h)*.09);o.rotation.set(.25,h-PI/2,0,'YXZ');}else if(c==='coffee'){const o=A.mug.get();o.position.set(R.x+Math.cos(h)*.07,R.y+.05,R.z-Math.sin(h)*.07);o.rotation.set(0,h,0);}else{const o=A.gun.get();o.position.set(R.x+Math.cos(h)*.08,R.y+.03,R.z-Math.sin(h)*.08);o.rotation.set(0,h,0,'YZX');this.plume(this.t,8,8,R.x+Math.cos(h)*.2,-(R.z-Math.sin(h)*.2),R.y+.03,Math.cos(h)*1.6,Math.sin(h)*1.6,-.1,.5,.05,.6,.95,.93,.88,.25);}}
}
const KDmax=S.KD.map(k=>182+k);
