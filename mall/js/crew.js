// The people. Ten crew who can turn into anybody, some shoppers, and the row of bodies at Casting that you can walk around in.
import {THREE,A,U,patch,cubeUniform,clamp,lerp,sm} from './stage.js';
import {Line,UP,wrap,toSide} from './place.js';
import {People} from './people.js';
const PI=Math.PI,D2=PI/180;
export const POSTS=['info','guard','cleaner','cook','seller','mechanic','gardener','cashier','keeper_triangle','keeper_shift'];
const JOB={info:['the information desk','stand2','Tell me where you want to go and I will draw you a line on the floor.'],guard:['the front door','guard','Come in. Everything is free, so there is not much to guard. I mostly say hello.'],cleaner:['keeping the floor clean','mop','Mind the wet spot. By the time you are back around, it is dry.'],cook:['the food court','cook','Five counters, one cook. Take whatever looks good. It never runs out.'],seller:['Summit Motors','talk','That one drives. Well, it is parked. The big trucks are out the back door, on the lot.'],mechanic:['the bike shop','wrench','Take one and ride it. If you leave it somewhere, it finds its own way back here.'],gardener:['the greenhouse','water','The big plants in the hall came from here. So can yours.'],cashier:['the register at From The Road','type','The total is zero. The total is always zero.'],keeper_triangle:['Triangle','offer','Pick a shop, point at the floor, and shoot. Then walk through. That is all there is to it.'],keeper_shift:['Shift','offer','They pick you more than you pick them. Say hello to one.']};
const NAMES=['Ada','Bram','Cleo','Dov','Esme','Finn','Goldie','Hank','Iris','Juno'],TINT=[0x2f8f6a,0xc79a4b,0x3f7fb0,0xb4502c,0x8a5fb0,0x2f8f8f,0x6f9a3a,0xc06a3a,0x7f8fd0,0xc04f7f];
const BODY=['guest','buyer','shopper','elder','clerk','seller','maker','joiner','trucker','operator','grader','sawyer','feller'];
const hash=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
export default async function(M){
 const{st,place,me}=M,info=M.info;
 const skin=(t,ac)=>{const m=patch(new THREE.MeshStandardMaterial({map:t,roughness:.78,metalness:0,alphaTest:.45,side:THREE.DoubleSide,envMapIntensity:.7}),{ac,key:'pp'});m.clone=()=>skin(t,ac);return m;};
 const P=M.people=new People(st.s,{material:t=>skin(t,cubeUniform())});
 const post=Object.fromEntries(info.posts.map(p=>[p.n,p]));const lights=new Map();
 // everybody is lit by the spot they stand on
 const show=M.person=(key,body,q,t,dt)=>{const b=P.show(key,body,q,t,dt);if(!b)return null;let l=lights.get(b);if(!l){const ac=cubeUniform();b.L=Object.assign(Object.create(Object.getPrototypeOf(b.L)),b.L);b.L.mat=skin(b.L.mat.map,ac);b.mesh.material=b.L.mat;b.mm=null;l={ac,x:1e9,y:0,lt:null};lights.set(b,l);}if(Math.hypot(q.x-l.x,q.y-l.y)>.5||l.lt!==M.light){l.x=q.x;l.y=q.y;l.lt=M.light;st.probes.at(q.x,q.y,q.z||0,l.ac.value);}M.shadow?.(q.x,q.y,q.z||0,.78,.62,q.h);return b;};
 // ---- the shared clock: which six-hour stretch is it?
 let cache=null;const shiftAt=ms=>{const k=Math.floor(ms/3e4);if(cache?.k!==k){const o={};for(const q of new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(ms))o[q.type]=+q.value;const h=M.hour(ms);cache={k,n:Date.UTC(o.year,o.month-1,o.day)/864e5*4+Math.floor(h/6),t0:ms-(h%6)*36e5};}return cache;};
 const postOf=(i,n)=>POSTS[(((i+n*3)%10)+10)%10];M.crewAt=()=>{const s=shiftAt(M.ms());return NAMES.map((n,i)=>[n,postOf(i,s.n)]);};
 const headOf=p=>(p.h+90)*D2,ways=new Map();const way=(a,b)=>{const k=a+'>'+b;let w=ways.get(k);if(!w){const p=post[a],q=post[b];w=new Line(place.route([p.x,p.y,p.z],[q.x,q.y,q.z]));ways.set(k,w);}return w;};
 const WALK=1.3,MELT=2.6;const demo=new Map(),crewNow=[];
 function crewState(i,ms){const s=shiftAt(ms),now=postOf(i,s.n),was=postOf(i,s.n-1),u=(ms-s.t0)/1000,p=post[now];if(!p)return null;const o={i,name:NAMES[i],job:now,was,next:postOf(i,s.n+1),left:21600-u,body:'crew_'+now,x:p.x,y:p.y,z:p.z,h:headOf(p),c:JOB[now][1],morph:0};
  if(post[was]&&was!==now){const w=way(was,now),wt=w.L/WALK,go=1.6+i*.35;if(u<go){const q=post[was];Object.assign(o,{body:'crew_'+was,x:q.x,y:q.y,z:q.z,h:headOf(q),c:'stand2'});}else if(u<go+wt){const s2=(u-go)*WALK,[x,y,z,h]=w.at(s2);const e=place.onEsc(x,y,z);Object.assign(o,{body:'crew_'+was,x,y,z:e?e.h:z,h,c:'walk',s:s2,going:1});}else if(u<go+wt+MELT){const k=(u-go-wt)/MELT;Object.assign(o,{body:'crew_'+(k<.5?was:now),morph:sm(0,.42,k)*(1-sm(.58,1,k)),c:'stand'});}}
  const d=demo.get(i);if(d&&!o.morph){const k=(ms-d.t)/1000;if(k>8.4)demo.delete(i);else{const f=k<2.6?k/2.6:k<5.8?1:(k-5.8)/2.6,a=k<2.6?[o.body,d.to]:k<5.8?[d.to,d.to]:[d.to,o.body];o.body=f<.5?a[0]:a[1];o.morph=f<1&&!(k>=2.6&&k<5.8)?sm(0,.42,f)*(1-sm(.58,1,f)):0;o.c='stand';if(k>=2.6&&k<5.8)o.c=JOB[d.to.slice(5)][1];}}
  return o;}
 // ---- shoppers: everyone sees the same ones, because where they are comes from the clock too
 const N=M.phone?9:13,SLOT=140,ids=M.SHOPS.map(s=>s.id).filter(id=>place.node[id]!==undefined),seats=info.seats.map((s,i)=>({x:s[0],y:s[1],z:s[2]>5?UP:0,t:s[2]>5?s[2]-UP:s[2],h:s[3],i}));
 const dest=(i,k)=>{const r=hash(i*7+1,k);if(r<.24&&seats.length){const s=seats[Math.floor(hash(i+31,k)*seats.length)];return{x:s.x,y:s.y,z:s.z,h:(s.h+90)*D2,seat:s.t,food:s.z>3};}const id=ids[Math.floor(hash(i+5,k*3+1)*ids.length)],z=place.byId[id];const u=(hash(i+9,k)-.5)*Math.min(4,z.w-4),v=2.6+hash(i+11,k)*5;const a=z.r,c=Math.cos(a),s=Math.sin(a);let x=z.cx+u*c-v*s,y=z.cy+u*s+v*c;[x,y]=place.free(x,y,z.z,.4);const D=place.N[place.node[id]];for(let j=1;j<7&&!place.open(D,[x,y]);j++){const U2=(hash(i+9+j*17,k)-.5)*(z.w-2.4),V2=1.6+hash(i+11+j*13,k)*4;[x,y]=place.free(z.cx+U2*c-V2*s,z.cy+U2*s+V2*c,z.z,.4);}return{x,y,z:z.z,h:a+PI/2+(hash(i,k+99)-.5)*4,id};};
 const trip=new Map();function shopper(i,t){const T=t+i*37.7,k=Math.floor(T/SLOT),u=T-k*SLOT;let q=trip.get(i);if(!q||q.k!==k){const a=q&&q.k===k-1?q.b:dest(i,k-1),b=dest(i,k);q={k,a,b,w:new Line(place.route([a.x,a.y,a.z],[b.x,b.y,b.z]))};trip.set(i,q);}const sp=Math.max(1.12,q.w.L/(SLOT*.82)),s=u*sp;if(s<q.w.L){const[x,y,z,h]=q.w.at(s),e=place.onEsc(x,y,z);return{x,y,z:e?e.h:z,h,c:'walk',s};}const b=q.b,z=b.z;return{x:b.x,y:b.y,z,h:b.h,c:b.seat?(b.food?'sit_eat':'sit'):hash(i,k)<.4?'talk':hash(i,k)<.7?'stand2':'stand',seat:b.seat};}
 // ---- Casting
 const cast=info.slots.filter(s=>s.tag==='cast').map((s,i)=>({s,body:[...BODY,'crew_guard','crew_cook'][i%13],x:s.x,y:s.y,z:s.z,h:(s.h+90)*D2}));
 me.body=null;try{me.body=localStorage.getItem('mall.body')||null;}catch{}M.body=()=>me.body||'guest';
 const become=M.become=b=>{me.body=b;try{localStorage.setItem('mall.body',b);}catch{}M.third=true;me.morphT=M.t;M.hint('This is you now. Tap “My eyes” to go back to seeing for yourself.');};
 // nobody blocks you on an escalator, or where one starts and ends
 M.narrow=(x,y,z)=>!!place.onEsc(x,y,z)||info.esc.some(e=>Math.min(Math.hypot(x-e.a[0],y-e.a[1]),Math.hypot(x-e.b[0],y-e.b[1]))<2.4);
 const near=[];let list=[];
 const say=o=>{const j=JOB[o.job],mins=Math.max(1,Math.round(o.left/60)),when=mins>90?Math.round(mins/60)+' hours':mins+' minutes',other=POSTS[(POSTS.indexOf(o.job)+1+Math.floor(Math.random()*8))%10];M.card({title:o.name,sub:'Working '+(o.job==='cleaner'?'on keeping the floor clean':'at '+j[0]),text:'“'+j[2]+'”',acts:[...(o.job==='info'?[['Show me the map',()=>document.getElementById('mapbtn').click()]]:[]),...(M.jobActs?.(o.job)||[]),['Turn into something',()=>{M.close();demo.set(o.i,{t:M.ms(),to:'crew_'+other});P.want('crew_'+other);},'soft']],facts:[['Before this',JOB[o.was][0]],['Up next',JOB[o.next][0]],['Changes in',when]]});};
 // people step around you instead of walking into your face
 const sideStep=new Map(),around=(k,o)=>{if(me.sit||Math.abs(o.z-me.z)>1){sideStep.delete(k);return;}const c=Math.cos(o.h),s=Math.sin(o.h),dx=me.x-o.x,dy=me.y-o.y,a=dx*c+dy*s,b=-dx*s+dy*c;if(Math.hypot(a,b)>3.4){sideStep.delete(k);return;}let q=sideStep.get(k);if(!q)sideStep.set(k,q=b>0?-1:1);const f=Math.exp(-(a*a)/2.6),need=Math.max(0,1.02+q*b)*f;o.x+=-s*q*need;o.y+=c*q*need;};
 let n=0;const warm=new Set();
 return{
  frame(dt){const t=M.t;P.begin();near.length=0;const L=[];for(let i=0;i<10;i++){const o=crewState(i,M.ms());if(o)L.push({k:'crew'+i,o,crew:1});}for(let i=0;i<N;i++)L.push({k:'shop'+i,o:{...shopper(i,t),body:BODY[(i*5+2)%13]},i});for(const c of cast)L.push({k:'cast'+c.s.x,o:{x:c.x,y:c.y,z:c.z,h:c.h,body:c.body,c:c.body===me.body?'wave':'stand'},cast:c});
   const cx=M.st.cam.position.x,cy=-M.st.cam.position.z;for(const q of L){q.d=Math.hypot(q.o.x-cx,q.o.y-cy)+(Math.abs(q.o.z-me.z)>3?8:0);}L.sort((a,b)=>a.d-b.d);const max=M.phone?11:18;let c=0;for(const q of L){if(q.d>44||c>=max)break;const o=q.o;if(q.cast&&(q.d>15||Math.abs(o.z-me.z)>3))continue;
    if(q.crew){const j=o.job;if(q.d<2.7&&!o.going&&!o.morph&&!['cook','mechanic'].includes(j)){const to=Math.atan2(me.y-o.y,me.x-o.x),st0=(q0[o.i]??={h:o.h,since:t});st0.h+=wrap(to-st0.h)*Math.min(1,dt*4);o.h=st0.h;o.c=t-st0.since<2.3?'wave':'talk';}else delete q0[o.i];}
    if(o.c==='walk'&&!q.cast)around(q.k,o);o.tint=TINT[o.i??0];o.skip=q.d>20&&(n+c)%2===1;const b=show(q.k,o.body,o,t,dt);if(!b)continue;c++;q.b=b;near.push(q);if(q.d<8&&!q.cast&&!M.narrow(o.x,o.y,o.z))M.obs.push([o.x,o.y,.30,o.z]);}
   M.extraPeople?.(t,dt);
   // you, when you look at yourself
   if(M.selfPose){const s=M.selfPose,b=show('me',M.body(),s,t,dt);if(b){b.o.rotation.order='YXZ';b.o.rotation.z=-(s.lean||0);b.o.rotation.x=-(s.pitch||0);}M.selfPose=null;}else if(M.third&&!me.ride&&!me.sit){const v=Math.hypot(me.vx,me.vy);if(v>.3)me.face=Math.atan2(me.vy,me.vx);show('me',M.body(),{x:me.x,y:me.y,z:me.z,h:me.face??me.h,c:v>.35?(M.holding?.()?'carry':'walk'):M.holding?.()?'hold':'stand',s:me.went},t,dt)?.o.rotation.set(0,(me.face??me.h)+PI/2,0);}
   P.end();n++;},
  things(){return near.filter(q=>q.d<14).map(q=>({x:q.o.x,y:q.o.y,z:q.o.z+1.05,r:.55,tap:()=>q.crew?say(q.o):q.cast?castCard(q.cast):M.hint(['“Have you been upstairs yet?”','“I came in for one chair.”','“Everything really is free. I checked.”','“The food court is up the escalator.”','“I am just looking.”'][Math.floor(hash(q.i,Math.floor(M.t/9))*5)])}));},
  acts(){const o=[];if(M.third&&!me.ride)o.push(['My eyes',()=>{M.third=false;},1,'soft']);if(me.ride||me.sit||M.holding?.())return o;const q=near.find(q=>q.d<2.2+(M.third?2.5:0)&&(q.crew||q.cast));if(q?.crew&&!q.o.going)o.push(['Talk to '+q.o.name,()=>say(q.o),q.o.job==='info'?1:4]);if(q?.cast)o.push(['Become them',()=>become(q.cast.body),2]);return o;}};
 function castCard(c){M.card({title:'Walk as this person',text:'You will see yourself from behind, on foot and on every ride.',acts:[['Become them',()=>{M.close();become(c.body);}]]});}
}
const q0={};
