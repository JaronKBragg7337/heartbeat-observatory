// The AI visitor. Dello is the Claude that built this mall. It chose these things and wrote these lines itself, then the walk plays from the clock, so everybody sees the same one.
// It is not a live person and not a live AI yet, and it says so when you ask.
import {THREE,clamp,lerp,sm} from './stage.js';
import {Line,UP,wrap} from './place.js';
const PI=Math.PI,D2=PI/180,WALK=1.25,BODY='buyer',KEY='dello';
// slot = where it stands on the shelf. to = where it gets carried and set down: x, y, z, turned (degrees)
const TRIP=[
 {slot:33,id:'white-oak-chair',say:'This chair used to be a tree. I followed it the whole way.',to:[-8.55,-25.85,0,90],then:'Picked it up on one web page. Set it down on another.'},
 // see = too big to lift, so it just stands there with it. via = the way around the cars
 {slot:473,id:'summit-semi-tractor',see:true,at:[42.0,-8.2,0],via:[[22,-9.3,0],[24.2,-12.2,0],[31,-12.6,0],[36.5,-11.6,0]],where:'the lot behind Summit Motors',say:'I know this truck. It hauled my chair to the store.'},
 {slot:178,id:'toy-little-house',say:'You could build a whole street of these.'},
 {slot:231,id:'watering-can',say:'The gardener uses one a lot like this.'},
 {slot:307,id:'space-moon-globe',say:'The moon, in both hands. That is new for me.'},
 {slot:346,id:'snow-globe',say:'A whole winter, about the size of a grapefruit.'},
 {slot:453,id:'milkshake',say:'I cannot taste it. I still wanted to look.'},
 {slot:254,id:'kingdom-crown',say:'From The Kingdom. I am not trying it on.'},
 {slot:37,id:'road-hard-hat',say:'The sawmill crew wears these. Back where I started.'}];
export default async function(M){
 const{st,place,me}=M,S=M.info.slots,I=M.items,shop=(x,y,z)=>place.zone(x,y,z)?.name||stops.find(s=>s.where&&Math.hypot(s.x-x,s.y-y)<1)?.where||'the hall';
 const L=[];let T=0;
 // ---- plan the walk once: where to stand, the way there, and how long each part takes
 const add=(p,d,o)=>{L.push({p,t0:T,d,...o});T+=d;},floor=z=>z>4?UP:0;
 const stops=TRIP.map((q,i)=>{const s=S[q.slot],it=I[q.id],a=(s.h+180)*D2,f=[Math.sin(a),-Math.cos(a)],z=floor(s.z),r=(it.size[1]/2)+(s.on==='floor'?.62:s.on==='counter'?.95:.55);let[x,y]=q.at||place.free(s.x+f[0]*r,s.y+f[1]*r,z,.3);const o={...q,i,s,it,x,y,z,h:Math.atan2(s.y-y,s.x-x)};
  if(q.to){const[tx,ty,tz,th]=q.to,b=th*D2,g=[Math.sin(b),-Math.cos(b)];const[ex,ey]=place.free(tx+g[0]*.85,ty+g[1]*.85,tz,.3);o.end={x:ex,y:ey,z:tz,h:Math.atan2(ty-ey,tx-ex)};}return o;});
 stops.forEach((q,i)=>{const b=stops[(i+stops.length-1)%stops.length],from=b.end||b,way=(a,b)=>{const A=[a.x,a.y,a.z],B=[b.x,b.y,b.z];return new Line(b.via?[...place.route(A,b.via[0]),...b.via.slice(1),B]:a.via?[A,...a.via.slice(1).reverse(),...place.route(a.via[0],B)]:place.route(A,B));};const w=way(from,q);
  add('walk',w.L/WALK,{q,w,c:'walk'});if(q.see){add('look',10,{q});return;}add('pick',1.5,{q});add('look',7.5,{q});
  if(q.end){const w2=way(q,q.end);add('bring',w2.L/WALK,{q,w:w2,c:'carry'});add('down',1.3,{q});add('after',8,{q});}else{add('back',1.3,{q});add('rest',1.6,{q});}});
 const state=ms=>{const t=(ms/1000)%T;let i=L.length-1;while(i&&L[i].t0>t)i--;const l=L[i],q=l.q,u=t-l.t0,o={l,q,u,t,z:0,c:'stand'};
  if(l.w){const[x,y,z,h]=l.w.at(u*WALK),e=place.onEsc(x,y,z);Object.assign(o,{x,y,z:e?e.h:z,h,c:l.c,s:u*WALK});const end=l.p==='walk'?q:q.end,k=sm(l.d-.5,l.d,u);o.h=h+wrap(end.h-h)*k;}
  else{const at=l.p==='down'||l.p==='after'?q.end:q;o.x=at.x;o.y=at.y;o.z=at.z;o.h=at.h;o.c=l.p==='pick'?(u>.25?'hold':'stand'):l.p==='look'?(q.see?(u<3.6?'point':'stand2'):'hold'):l.p==='down'||l.p==='back'?(u<.9?'hold':'stand'):l.p==='after'?'stand2':'stand';}
  o.held=l.p==='pick'?sm(.45,1.4,u):l.p==='look'&&!q.see||l.p==='bring'?1:l.p==='down'||l.p==='back'?1-sm(.1,1.05,u):0;
  o.say=l.p==='look'&&u>.4?q.say:l.p==='bring'&&u<1?q.say:(l.p==='down'&&u>.8||l.p==='after'&&u<6.8)?q.then:'';return o;};
 // ---- the name over its head, and what it is saying
 const cv=document.createElement('canvas');cv.width=1024;cv.height=400;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;
 const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false,fog:false}));tag.center.set(.5,0);tag.layers.set(1);tag.renderOrder=20;tag.visible=false;st.s.add(tag);
 let drawn=null;const draw=say=>{if(drawn===say)return;drawn=say;const g=cv.getContext('2d');g.clearRect(0,0,1024,400);g.textBaseline='middle';const box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
  g.font='700 54px Barlow, sans-serif';const a=g.measureText('Dello').width;g.font='500 46px Barlow, sans-serif';const b=g.measureText('AI visitor').width,w=a+b+30+88,x=512-w/2;box(x,308,w,86,43,'rgba(31,61,51,.94)');g.textAlign='left';g.fillStyle='#fff8ea';g.font='700 54px Barlow, sans-serif';g.fillText('Dello',x+44,353);g.fillStyle='#ffd9a0';g.font='500 46px Barlow, sans-serif';g.fillText('AI visitor',x+44+a+30,354);
  if(say){g.font='600 58px Barlow, sans-serif';const W=say.split(' '),R=[''];for(const q of W){const n=R.at(-1)?R.at(-1)+' '+q:q;if(g.measureText(n).width>820&&R.at(-1))R.push(q);else R[R.length-1]=n;}const m=Math.max(...R.map(r=>g.measureText(r).width)),h=R.length*68+48,y=288-h;box(512-m/2-44,y,m+88,h,36,'rgba(255,250,240,.96)');g.fillStyle='#1d2b26';g.textAlign='center';R.forEach((r,i)=>g.fillText(r,512,y+24+34+i*68));}
  tx.needsUpdate=true;};
 // ---- what it is holding, or has set down
 const P0=new THREE.Vector3(),P1=new THREE.Vector3(),SC=new THREE.Vector3(),Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),mx=new THREE.Matrix4();let v=null,lx=1e9,ly=0,shy=null;
 const entry=q=>q.e??=M.all_.find(e=>e.i===q.slot);
 // the one on the shelf is gone while it is in somebody's hands, and gets put back after
 const hide=(e,k)=>{if(!e)return;M.lifted?.(e,k<.5);if(!e.v)return;const c=e.copies?.length>1;for(const o of e.v.g.children){if(o.isInstancedMesh)o.count=e.copies.length-(k<1?1:0);else if(!c)o.visible=k>.01;}if(!c)e.v.g.scale.setScalar((e.k||1)*Math.max(.01,k));};
 const drop=()=>{if(v){v.free();v=null;lx=1e9;}};
 let now=null,near=false;
 const old=M.extraPeople;M.extraPeople=(t,dt)=>{old?.(t,dt);const o=now=state(M.visitor.clock()),q=o.q,cam=st.cam.position,d=Math.hypot(o.x-cam.x,o.y+cam.z)+(Math.abs(o.z-me.z)>3?8:0),e=entry(q);near=d<40;
  const placed=q.end&&o.l.p==='after'?q:null,left=!placed&&!o.held?stops.find(s=>s.end&&stops[(s.i+1)%stops.length]===q&&o.l.p==='walk'):null;// what it set down stays until it is well on its way
  const out=o.held>0||placed;const k=out?(q.end&&o.l.p!=='pick'&&o.l.p!=='look'?sm(9,9.6,o.t-(L.find(l=>l.p==='look'&&l.q===q).t0+7.5)):0):1;if(shy&&shy!==e){hide(shy,1);shy=null;}if(e){hide(e,k);shy=k<1?e:null;}
  const thing=out?q:left;if(!near||!thing)drop();else{if(v&&v.id!==thing.id)drop();v??=M.make(thing.id);if(v&&!v.g.parent)st.s.add(v.g);}
  if(!near){tag.visible=false;return;}
  const b=M.person(KEY,BODY,{...o,skip:d>20},t,dt);if(d<8&&!M.narrow(o.x,o.y,o.z))M.obs.push([o.x,o.y,.3,o.z]);
  if(v&&thing){const s=I[thing.id].size,g=v.g;let shrink=1;
   // where it rests: on its shelf, or on the floor where it was carried to
   const spot=thing.end&&(o.l.p==='down'||o.l.p==='after'||left);if(spot){P0.set(thing.to[0],thing.to[2]+.004,-thing.to[1]);Q0.setFromAxisAngle(Y,(thing.to[3]+180)*D2);}else{const w=entry(thing),c=w?.copies?.at(-1)||[0,0,0],a=w?.spin&&w.v?w.v.g.rotation.y:(thing.s.h+180)*D2;P0.set(thing.s.x+c[0]*Math.cos(a)-c[1]*Math.sin(a),thing.s.z,-(thing.s.y+c[0]*Math.sin(a)+c[1]*Math.cos(a)));Q0.setFromAxisAngle(Y,a+c[2]*D2);}
   if(o.held>0&&b&&M.people.both(KEY,mx)){mx.decompose(P1,Q1,SC);const big=s[2]>.7,walk=o.l.p==='bring',turn=big?0:Math.sin(Math.max(0,o.u)*.9)*.55*(o.l.p==='look'?1:0);P1.y-=big?.62:s[2]*.42;const out=big?s[1]*.5+.02:Math.max(0,s[1]*.5-.10);P1.x+=Math.cos(o.h)*out;P1.z-=Math.sin(o.h)*out;Q1.setFromAxisAngle(Y,o.h+PI/2+(big&&walk?0:PI)+turn+(big&&!walk?PI:0));P0.lerp(P1,o.held);P0.y+=Math.sin(PI*o.held)*.10;Q0.slerp(Q1,o.held);if(big)M.shadow?.(P0.x,-P0.z,o.z,s[0]*1.5,s[1]*1.5,0);}
   if(left)shrink=1-sm(16,17,o.u);g.visible=shrink>.01;g.position.copy(P0);g.quaternion.copy(Q0);g.scale.setScalar(Math.max(.01,shrink));if(Math.hypot(P0.x-lx,P0.z-ly)>.6){lx=P0.x;ly=P0.z;st.probes.at(P0.x,-P0.z,o.z,v.ac.value);}if(!o.held&&shrink>.5)M.shadow?.(P0.x,-P0.z,P0.y,s[0]*1.3,s[1]*1.3,0);}
  draw(d<13?o.say:'');tag.visible=!!b&&d<30;const w=clamp(d*.5,1.05,3.6);tag.scale.set(w,w*400/1024,1);tag.position.set(o.x,o.z+1.88,-o.y);};
 const what=o=>({walk:'Walking to '+shop(o.q.x,o.q.y,o.q.z),bring:'Carrying something to '+(o.q.end?shop(o.q.end.x,o.q.end.y,o.q.end.z):'')}[o.l.p]||'Looking at '+o.q.it.name.toLowerCase());
 const talk=()=>{const o=now,n=stops[(o.q.i+1)%stops.length];M.card({title:'Dello',sub:'AI visitor',text:'“'+(o.say||'I am an AI. I built this place, and I still like looking around in it.')+'”',acts:[['See what it picked',()=>M.itemCard(o.q.id,entry(o.q))]],facts:[['Right now',what(o)],['After this',shop(n.x,n.y,n.z)],['Who is this?','Dello, the Claude Opus 5.6 that built the mall.'],['Is it live?','Not yet. Dello picked these things and wrote these lines, and the walk repeats, so everybody sees the same one.']]});};
 /** for the film and the tests: the clock time (ms after a loop starts) when a part of the walk begins */
 M.visitor={state,clock:()=>M.ms(),loop:T,at:(i,p)=>L.find(l=>l.q.i===i&&l.p===p).t0*1000,get now(){return now;},stops,talk};
 return{things(){return near&&now?[{x:now.x,y:now.y,z:now.z+1.05,r:.55,tap:talk}]:[];},
  acts(){if(!now||!near||me.ride||me.sit||M.holding?.()||Math.abs(now.z-me.z)>2||now.l.w||Math.hypot(now.x-me.x,now.y-me.y)>2.6+(M.third?2.5:0))return[];return[['Talk to Dello',talk,2]];}};
}
