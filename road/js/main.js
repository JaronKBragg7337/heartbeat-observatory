import {THREE,Stage,v3,U,BASE,tex,pictures} from './stage.js';
import * as S from './story.js';
import {ZONES,X0,X1,ground,floor,clamp,lerp,sm} from './land.js';
import {Cast} from './cast.js';
import {People} from './people.js';
import {STATIONS,cardFor,noteFor} from './cards.js';
import {Seam} from '/lab/seam-room/seam.js';
import {quality,steady,panel} from '/lib/quality/1/quality.js';
const $=i=>document.getElementById(i),{T,DK,FIRST}=S,PI=Math.PI,D2=PI/180,Qs=new URLSearchParams(location.search);
const phone=matchMedia('(pointer:coarse)').matches||innerWidth<700;
const st=new Stage($('gl'),phone),cam=st.cam,pp=new People(st.s),wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;};
let cast=null,shift=0,rate=1,held=0,mode='follow',fn=0,replay=false,started=false,ids=false,lastT=0,openCard=null;
let ft=0,fdt=1/60;      // the moment this picture will be on the glass, so things move by the screen's own beat
const live=()=>(performance.timeOrigin+(ft||performance.now()))/1000-S.EPOCH,now=()=>held||live()+shift;
// ---- sizes: sharp when the phone can take it, softer when it can not
// The shared settings decide (/lib/quality/1/): they start at today's look, go lighter only when that helps, and leave a phone alone that holds a
// steady 30 on purpose. Shadows: 3 = drawn for every picture, 2 = every other, 1 = every third, 0 = off.
let shade=3;const pic=steady(st.r,(w,h)=>{cam.aspect=w/h;cam.fov=w<h?60:50;const lift=w<h?.085:.045;cam.setViewOffset(w,h,0,Math.round(h*lift),w,h);cam.updateProjectionMatrix();const c=$('ids');c.width=w*Math.min(2,devicePixelRatio);c.height=h*Math.min(2,devicePixelRatio);});
const qual=quality({key:'hb.road.q',still:true,uses:['dpr','shadow'],start:3,ladder:[{id:'light',name:'Lightest',dpr:1,shadow:0},{id:'fair',name:'Light',dpr:1.25,shadow:1},{id:'good',name:'Good',dpr:1.5,shadow:2},{id:'sharp',name:'Sharp',dpr:phone?1.8:1.6,shadow:3},{id:'best',name:'Sharpest',dpr:2.4,shadow:3}],
 set:q=>{pic.set(q.dpr);shade=q.shadow;st.sun.shadow.intensity=shade?1:0;st.r.shadowMap.needsUpdate=true;},place:()=>location.pathname.split('/')[2]||'',onnote:n=>tell(n)});
function tell(n){const b=$('qnote'),p=document.createElement('p'),r=document.createElement('div'),bye=()=>{b.classList.remove('on');clearTimeout(tell.t);};p.textContent=n.text;n.acts.forEach(([l,f])=>{const q=document.createElement('button');q.textContent=l;q.onclick=()=>{f();bye();};r.append(q);});b.replaceChildren(p,r);b.classList.add('on');tell.t=setTimeout(bye,25000);}
// A phone can wipe the graphics of a page it put aside. The pictures come back by themselves, the light from the sky has to be made again.
let gone=false;st.r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();gone=true;qual.lost();});st.r.domElement.addEventListener('webglcontextrestored',()=>{gone=false;st.skylight();pic.size();st.r.shadowMap.needsUpdate=true;});
// ---- which tree
const alive=n=>{const u=now()-n*T;return u>-40&&u<DK+126;};
const inZone=(id)=>{const t=now(),n0=Math.floor(t/T),z=ZONES.find(z=>z.id===id);let here=null,next=null;for(let n=n0+1;n>n0-16;n--){const u=t-n*T;if(u<-12||u>DK+90)continue;const f=S.focus(n,u);if(!f)continue;if(f.x>=z.x0-(id==='harvest'?999:0)&&f.x<z.x1-8){if(here===null)here=n;}else if(f.x<z.x0)next=n;}return here??next??n0;};  // the newest one in that place, or the next one coming
// ---- the camera's own eyes for each step: [seconds, where to stand (degrees, 0 = up the road, -90 = the road side), how high, how far]
const EYE=[[-60,-62,10,1],[1,-58,6,1],[4,-40,13,1.15],[16,-40,8,1],[20,-66,9,1.15],[25,-74,16,1.15],[30,-60,16,.9],[36,-70,22,1.2],[42,-96,20,1.25],[52,-150,20,1.15],[60,-150,20,1.05],[66,-14,22,1.05],[72,-10,20,1],[76,-38,20,1.1],[82,-62,20,1.15],[104,-58,14,1.2],[108,-48,11,1.05],[118,-52,12,1],[125,-30,18,1],[128,10,24,1.1],[134,-50,34,1.25],[141,-128,20,1.1],[147,-122,20,1],[150,-100,24,1],[156,-88,26,1],[162,-80,28,1],[170,-86,30,1],[174,-120,30,1],[181,-150,32,1],[188,-150,24,1.4],[200,-140,20,1.4],[209,-80,14,1],[214,-52,11,1],[226,-58,14,1],[232,-40,20,1],[240,-150,16,1.05],[250,-120,12,1.1],[290,-60,12,1.1],[304,-30,18,1],[314,-105,14,1.15],[322,-146,17,2.2],[340,-138,17,2.2],[348,-92,13,1.2],[352,-140,18,1.1],[361,-60,14,1],[380,-60,18,1],[386,-110,22,1],[391,-60,28,.9],[400,-78,26,1],[412,-70,28,1],[422,-100,24,1],[425,-158,30,1.15],[434,-150,30,1.15],[438,-70,24,1],[447,-80,18,1],[462,-70,14,1],[476,-110,12,1],[486,-60,20,1],[492,-165,16,1.25],[497,179,13,1.35],[500.4,-34,12,1,1],[505,-36,12,1],[508,-52,11,1],[517,-50,10,1],[522.5,160,15,1.25],[536,160,15,1.25],[542,-50,10,1],[DK-20,-52,12,1],[DK-8,-40,13,1],[DK+2.6,178,16,1.15,1],[DK+7.2,60,18,1.1,1],[DK+9.6,50,18,1.1],[DK+12.4,-35,18,1],[DK+15,-110,16,1],[DK+25,-150,12,1.1],[DK+31,-120,12,1.1],[DK+37,-70,10,1],[DK+55,-28,10,1.1],[DK+72,-24,12,1.3],[DK+80,20,14,1.3],[DK+85,70,14,1.3],[DK+91,80,16,1.3],[DK+94,-65,14,1.2,1],[DK+100,-65,14,1.15],[DK+130,-60,14,1]];
const eye=u=>{let i=0;while(i<EYE.length-2&&u>=EYE[i+1][0])i++;const a=EYE[i],b=EYE[i+1],f=b[4]?0:sm(Math.max(a[0],b[0]-5),b[0],u);eye.cut=a[4]?i:0;return[a[1]*D2+wrap((b[1]-a[1])*D2)*f,lerp(a[2],b[2],f)*D2,lerp(a[3],b[3],f)];};
const rig={t:new THREE.Vector3(),p:new THREE.Vector3(),az:0,el:0,zoom:1,idle:9,r:8,glide:null,init:false},V=new THREE.Vector3(),W=new THREE.Vector3(),RY=new THREE.Raycaster();
function wantCam(u,dt,out){const f=S.focus(fn,u);if(!f)return false;const[a,e,m]=eye(u),tall=cam.aspect<.75,wide=tall?1.3:1.05;const el=clamp(e*(tall?.8:1)+rig.el,-.05,1.45),az=a+rig.az+dodge(f,a+rig.az,el,f.r*m*rig.zoom*wide,dt,u);if(eye.cut!==rig.cut){if(rig.cut!==undefined&&eye.cut)rig.init=false;rig.cut=eye.cut;}const r=f.r*m*rig.zoom*wide;rig.r=rig.init?lerp(rig.r,r,1-Math.exp(-dt*2)):r;out.t.copy(v3(f.x,f.y,f.z));out.p.copy(v3(f.x+Math.cos(az)*Math.cos(el)*rig.r,f.y+Math.sin(az)*Math.cos(el)*rig.r,f.z+Math.sin(el)*rig.r));const g=floor(out.p.x,-out.p.z)+.45;if(out.p.y<g)out.p.y=g;return true;}
// look past a trunk instead of at it
let dz=0,dzTo=0,dzT=0;function dodge(f,az,el,r,dt,u){dzT-=dt;if(dt===0||dzT<0||!rig.init){dzT=.3;const q=[];const X=f.x,Y=f.y;for(const Z of Object.values(st.zones)){for(const t of Z.info?.trees||[])if(t[5]!==3&&Math.abs(t[0]-X)<r+2&&Math.abs(t[1]-Y)<r+2)q.push(t);for(const[a,b,c,d]of Z.info?.solid||[])if(c-a<.75&&d-b<.75&&Math.abs(a-X)<r+2&&Math.abs(b-Y)<r+2)q.push([(a+c)/2,(b+d)/2]);}if(X<110){const n0=Math.floor(now()/T);for(let n=n0;n<n0+7;n++)if(n!==fn){const[x,y]=S.spotOf(n);q.push([x,y]);}}
  const hit=a=>{const ex=Math.cos(a),ey=Math.sin(a);let h=0;for(const t of q){const dx=t[0]-X,dy=t[1]-Y,s=dx*ex+dy*ey;if(s<r*.22||s>r+.6)continue;if(Math.abs(dx*ey-dy*ex)<.42+.12*s)h++;}return h;};let b=dzTo,bh=hit(az+dzTo);if(bh)for(const o of[0,.22,-.22,.42,-.42,.62,-.62,.85,-.85]){const h=hit(az+o);if(h<bh){bh=h;b=o;if(!h)break;}}else if(dzTo&&!hit(az)&&!hit(az+dzTo*.5))b=0;dzTo=b;if(!rig.init)dz=dzTo;}dz=lerp(dz,dzTo,1-Math.exp(-dt*1.8));return dz;}
const want={t:new THREE.Vector3(),p:new THREE.Vector3()};
function glideTo(){rig.glide={k:0,p:cam.position.clone(),t:rig.t.clone()};}
// ---- on foot
const me={x:0,y:0,h:0,pitch:0,z:1.62,vx:0,vy:0,bob:0,sit:null},stick={on:false,id:null,x0:0,y0:0,x:0,y:0},keys={};
const solids=()=>{const o=[];for(const Z of Object.values(st.zones))if(Z.info)o.push(...Z.info.solid);return o;};
function free(x,y,r=.34){for(let k=0;k<3;k++){for(const[a,b,c,d]of solids()){if(x<a-r||x>c+r||y<b-r||y>d+r)continue;const px=clamp(x,a,c),py=clamp(y,b,d),dx=x-px,dy=y-py,l=Math.hypot(dx,dy);if(l>1e-5){if(l<r){x=px+dx/l*r;y=py+dy/l*r;}}else{const m=[x-a,c-x,y-b,d-y],i=m.indexOf(Math.min(...m));if(i===0)x=a-r;else if(i===1)x=c+r;else if(i===2)y=b-r;else y=d+r;}}for(const[a,b,q]of cast?.obs||[]){const dx=x-a,dy=y-b,l=Math.hypot(dx,dy),R=q+r;if(l<R&&l>1e-4){x=a+dx/l*R;y=b+dy/l*R;}}}return[clamp(x,X0+4,X1-4),clamp(y,-70,86)];}
function toWalk(at){mode='walk';document.body.dataset.mode='walk';rig.glide=null;if(at){[me.x,me.y]=[at[0],at[1]];me.h=at[2]*D2;me.pitch=-.03;}else{const p=cam.position;cam.getWorldDirection(V);me.h=Math.atan2(-V.z,V.x);me.pitch=clamp(Math.asin(V.y),-.5,.3);[me.x,me.y]=free(p.x,-p.z);}me.z=cam.position.y;me.sit=null;hint(phone?'Left thumb walks. Right thumb looks. Tap anything.':'W A S D to walk, drag to look, click anything.');}
function toFollow(n,re=false){mode='follow';document.body.dataset.mode='follow';fn=n;replay=re;me.sit=null;rig.az=rig.el=0;rig.zoom=1;rig.t.copy(cam.position).add(cam.getWorldDirection(V).multiplyScalar(6));glideTo();done=0;hud(true);}
let done=0;
function pickNumber(num){const n=Math.round(num)-FIRST;if(!Number.isFinite(n))return;const u=live()-n*T;if(u>-30&&u<DK+100){shift=0;rate=1;toFollow(n);}else{shift=n*T-2-live();rate=1;toFollow(n,true);}closeAll();}
// ---- input
const cv=$('gl'),pts=new Map();let moved=0,downAt=0,pinch=0;
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId);}catch{}pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()});moved=0;if(mode==='walk'&&e.pointerType!=='mouse'&&e.clientX<innerWidth*.5&&!stick.on){Object.assign(stick,{on:true,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0});const s=$('stick');s.style.transform=`translate(${e.clientX-56}px,${e.clientY-56}px)`;s.classList.add('on');}if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved=Math.max(moved,Math.hypot(p.x-p.x0,p.y-p.y0));if(stick.on&&e.pointerId===stick.id){let x=(p.x-stick.x0)/50,y=(p.y-stick.y0)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}stick.x=x;stick.y=y;$('nub').style.transform=`translate(${x*36}px,${y*36}px)`;return;}
 if(mode==='follow'){if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)rig.zoom=clamp(rig.zoom*pinch/d,.45,3.2);pinch=d;}else{rig.az-=dx*.0062;rig.el=clamp(rig.el+dy*.005,-.6,1.2);}rig.idle=0;}else{me.h-=dx*(phone?.0058:.0042);me.pitch=clamp(me.pitch-dy*(phone?.005:.004),-1.1,.9);}});
const up=e=>{const p=pts.get(e.pointerId);pts.delete(e.pointerId);pinch=0;if(stick.on&&e.pointerId===stick.id){stick.on=false;stick.x=stick.y=0;$('stick').classList.remove('on');$('nub').style.transform='';}if(p&&e.type==='pointerup'&&Math.hypot(p.x-p.x0,p.y-p.y0)<9&&performance.now()-p.t<420)tap(e.clientX,e.clientY);};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{e.preventDefault();if(mode==='follow'){rig.zoom=clamp(rig.zoom*Math.exp(e.deltaY*.0011),.45,3.2);rig.idle=0;}},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=1;if(e.code==='Escape')closeAll();if(e.code==='KeyF')mode==='walk'?toFollow(nearest()):toWalk();});addEventListener('keyup',e=>{keys[e.code]=0;});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});document.addEventListener('gesturestart',e=>e.preventDefault());
const nearest=()=>{const t=now(),n0=Math.floor(t/T);let b=n0,d=1e9;for(let n=n0-14;n<=n0;n++){const f=S.focus(n,t-n*T);if(!f)continue;const q=Math.hypot(f.x-cam.position.x,f.y+cam.position.z);if(q<d){d=q;b=n;}}return b;};
function all(){return cast?[...cast.things,...STATIONS]:[];}
function tap(x,y){if(!started)return;if(openCard){closeAll();return;}RY.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);const o=RY.ray.origin,d=RY.ray.direction;let best=null,bs=1e9;for(const q of all()){V.set(q.x,q.z,-q.y).sub(o);const s=V.dot(d);if(s<.4||s>70)continue;const miss=Math.sqrt(Math.max(0,V.lengthSq()-s*s)),r=Math.max(q.r,s*.028);if(miss>r)continue;const v=miss/r*4+s*.35+(q.st?1.5:0)+(q.r>2?1.2:0);if(v<bs){bs=v;best=q;}}if(best)show(best);}
// ---- a card for whatever was tapped
function show(q){const u=q.n!==undefined?now()-q.n*T:null,c=cardFor(q,u,now());if(!c)return;openCard=q;const h=$('card');h.innerHTML='';const el=(t,cl,tx)=>{const e=document.createElement(t);if(cl)e.className=cl;if(tx!==undefined)e.textContent=tx;return e;};
 const x=el('button','x','×');x.setAttribute('aria-label','Close');x.onclick=closeAll;h.append(x,el('h2','',c.title),el('p','id',c.id+'  ·  '+Math.round(q.x)+', '+Math.round(q.y)));if(c.text)h.append(el('p','',c.text));for(const[a,b]of c.facts||[]){const d=el('p','fact');d.append(el('b','',a),document.createTextNode(' '+b));h.append(d);}
 if(q.n!==undefined||q.kind==='chair'){const r=el('div','row');for(const[l,f]of acts(q)){const b=el('button','go',l);b.onclick=f;r.append(b);}if(r.children.length)h.append(r);}
 if(c.log){const o=el('ol','log');for(const[a,b,cl,w]of c.log){const li=el('li',cl),sp=el('span','',a);if(w)sp.append(el('small','',w));li.append(sp,el('i','',b));o.append(li);}h.append(o);}
 if(c.made)h.append(el('p','made',c.made));if(c.src){const a=el('a','src','Where the facts come from');a.href=c.src;a.target='_blank';a.rel='noopener';h.append(a);}h.scrollTop=0;h.classList.add('on');document.body.classList.add('carded');}
function acts(q){const o=[];if(q.n!==undefined&&alive(q.n)&&!(mode==='follow'&&fn===q.n))o.push(['Follow #'+(FIRST+q.n),()=>{closeAll();toFollow(q.n,replay);}]);if(q.kind==='chair'&&mode==='walk')o.push(...shop.acts(q));return o;}
function closeAll(){openCard=null;$('card').classList.remove('on');$('menu').classList.remove('on');$('pick').classList.remove('on');$('credits').classList.remove('on');$('picture').classList.remove('on');$('picbox').replaceChildren();document.body.classList.remove('carded');}
// ---- chairs a visitor can carry. They live on this phone only.
const shop={list:[],hold:null,key:'road.chairs.v1',
 init(){const base=[[909.4,28.6,-60],[912.2,29.8,-95],[914.9,28.8,-125]];let s=null;try{s=JSON.parse(localStorage.getItem(this.key));}catch{}this.list=(s&&s.length===3?s:base.map((b,i)=>({num:[7298,7305,7311][i],x:b[0],y:b[1],h:b[2]*D2})));},
 save(){try{localStorage.setItem(this.key,JSON.stringify(this.list));}catch{}},
 near(){let b=null,d=1.9;for(const c of this.list){if(c===this.hold)continue;const q=Math.hypot(c.x-me.x,c.y-me.y);if(q<d){d=q;b=c;}}return b;},
 atDesk(){return Math.hypot(me.x-940.6,me.y-29.2)<3.4;},
 acts(q){const c=this.list.find(c=>c.num===q.num);if(!c)return[];return[['Pick it up',()=>{closeAll();this.take(c);}],['Sit down',()=>{closeAll();this.sit(c);}]];},
 take(c){this.hold=c;me.sit=null;hint(c.mine?'It is yours. Carry it anywhere.':'Carry it to the order desk to buy it. Nothing is charged.');},
 put(){const c=this.hold;if(!c)return;const[x,y]=free(me.x+Math.cos(me.h)*.85,me.y+Math.sin(me.h)*.85,.25);Object.assign(c,{x,y,h:me.h+PI});this.hold=null;this.save();},
 buy(){const c=this.hold;c.mine=Date.now();this.save();hint(`Chair #${c.num} is yours. No money moved. Put it anywhere on The Road.`);},
 sit(c){me.sit=c;me.h=c.h;me.pitch=-.05;},
 draw(){for(const c of this.list){let p=c;if(c===this.hold){p={x:me.x+Math.cos(me.h)*.78,y:me.y+Math.sin(me.h)*.78,h:me.h+PI,z:cam.position.y-1.30};}if(Math.hypot(p.x-cam.position.x,p.y+cam.position.z)>90)continue;const z=p.z??floor(p.x,p.y);cast.product({x:p.x,y:p.y,z,h:p.h,fin:1});if(c!==this.hold)cast.things.push({id:'CHR-'+c.num,x:c.x,y:c.y,z:z+.55,r:.6,kind:'chair',num:c.num,mine:c.mine,name:'Chair #'+c.num});}}};
// ---- the strip at the bottom
let hintT=0;function hint(s,ms=5200){const h=$('hint');h.textContent=s;h.classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.remove('on'),ms);}
let lastHud='';
function hud(force){const t=now(),u=t-fn*T,z=ZONES.find(z=>cam.position.x<z.x1)||ZONES[5];let a,b,c='';
 if(mode==='follow'){const k=S.stage(u);a='#'+(FIRST+fn);b=k.name;c=noteFor(k.key,u)||'Day '+Math.max(1,S.day(u))+' of about '+S.day(1e4);}else{a=z.name;b=shop.hold?(shop.hold.mine?'Your chair #':'Carrying chair #')+shop.hold.num:me.sit?'Sitting on chair #'+me.sit.num:'On foot';c='';}
 const tag=rate>1?'Fast':!shift?'Live':shift>0?'Ahead of live':'Replay',s=[a,b,c,tag,mode].join('|');const f=mode==='follow'?S.focus(fn,u):null,px=f?f.x:me.x;$('dot').style.left=clamp((px-X0)/(X1-X0))*100+'%';if(s===lastHud&&!force)return;lastHud=s;$('num').textContent=a;$('stage').textContent=b;$('note').textContent=c;$('tag').textContent=tag;$('tag').className=tag==='Live'?'live':'';$('fast').hidden=mode!=='follow';$('fast').textContent=rate>1?'1×':'4×';$('fast').setAttribute('aria-label',rate>1?'Normal speed':'Four times speed');$('back').hidden=!shift||mode!=='follow'&&!shift;$('mode').textContent=mode==='follow'?'Walk':'Follow a tree';
 const act=$('act');act.innerHTML='';if(mode==='walk'){const add=(l,f)=>{const b=document.createElement('button');b.className='go';b.textContent=l;b.onclick=()=>{f();hud(true);};act.append(b);};if(shop.hold){if(!shop.hold.mine&&shop.atDesk())add('Buy it',()=>shop.buy());add('Put it down',()=>shop.put());}else if(me.sit)add('Stand up',()=>{const c=me.sit;me.sit=null;[me.x,me.y]=free(c.x+Math.cos(c.h)*.7,c.y+Math.sin(c.h)*.7);});else{const c=shop.near();if(c){add('Pick it up',()=>shop.take(c));add('Sit down',()=>shop.sit(c));}}}}
let actKey='';const actCheck=()=>{const k=mode+(shop.hold?.num||'')+(me.sit?.num||'')+(shop.near()?.num||'')+shop.atDesk();if(k!==actKey){actKey=k;hud(true);}};
// ---- numbers and a grid, so a thing can be named exactly
const g2=$('ids').getContext('2d');
function drawIds(){const k=$('ids').width/innerWidth,w=innerWidth,h=innerHeight;g2.setTransform(k,0,0,k,0,0);g2.clearRect(0,0,w,h);if(!ids)return;const pr=(x,y,z)=>{V.set(x,z,-y).project(cam);return V.z>1||V.z<-1?null:[(V.x+1)/2*w,(1-V.y)/2*h];},cx=Math.round(cam.position.x/10)*10,cy=Math.round(-cam.position.z/10)*10;g2.lineWidth=1;g2.strokeStyle='rgba(255,240,205,.38)';g2.font='600 10px ui-monospace,Menlo,monospace';g2.textAlign='center';const G={};for(let x=cx-60;x<=cx+60;x+=10)for(let y=cy-60;y<=cy+60;y+=10)G[x+','+y]=pr(x,y,floor(x,y)+.03);for(let x=cx-60;x<=cx+60;x+=10)for(let y=cy-60;y<=cy+60;y+=10){const a=G[x+','+y];if(!a)continue;for(const b of[G[(x+10)+','+y],G[x+','+(y+10)]])if(b){g2.beginPath();g2.moveTo(...a);g2.lineTo(...b);g2.stroke();}if(Math.hypot(x-cam.position.x,y+cam.position.z)<34){g2.fillStyle='rgba(255,240,205,.9)';g2.fillText(x+','+y,a[0],a[1]-4);}}
 const L=all().map(q=>({q,d:Math.hypot(q.x-cam.position.x,q.y+cam.position.z)})).filter(o=>o.d<46).sort((a,b)=>b.d-a.d);for(const{q,d}of L){const p=pr(q.x,q.y,q.z+Math.min(1.2,q.r*.5));if(!p||p[0]<-40||p[0]>w+40)continue;const s=q.id+'  '+q.x.toFixed(1)+','+q.y.toFixed(1);g2.globalAlpha=clamp(1.3-d/46,.35,1);const m=g2.measureText(s).width+12;g2.fillStyle='#241a10';g2.beginPath();g2.roundRect(p[0]-m/2,p[1]-15,m,17,8);g2.fill();g2.fillStyle='#ffe9c2';g2.fillText(s,p[0],p[1]-3);g2.globalAlpha=1;}}
// ---- the seam: one road, six real addresses
const seam=Seam.define({zones:ZONES.map(z=>({id:z.id,url:'/road/'+z.id+'/',title:z.name+' · The Road · Heartbeat Observatory',contains:x=>x>=(z.id==='harvest'?-1e9:z.x0)&&x<(z.id==='store'?1e9:z.x1)})),hysteresis:2,fallback:'harvest',onEnter(z,from,how){document.querySelectorAll('#stops button').forEach(b=>b.classList.toggle('on',b.dataset.z===z.id));if(from&&how.how==='walk'){const p=$('place');p.textContent=ZONES.find(q=>q.id===z.id).name;p.classList.remove('on');void p.offsetWidth;p.classList.add('on');}if(how.how==='popstate'){const n=inZone(z.id);toFollow(n);}}});
// ---- every frame
let frameN=0,shT=0;
// follow a moving point with the same lag no matter how uneven the frames are
const was={t:new THREE.Vector3(),p:new THREE.Vector3()};function chase(y,to,from,L,dt){const e=Math.exp(-L*dt);for(const c of['x','y','z']){const v=(to[c]-from[c])/dt/L;y[c]=to[c]-v+(y[c]-from[c]+v)*e;}}
function step(){
 const dt=__road.dt??fdt;if(rate>1)shift+=dt*(rate-1);const t=now(),u=t-fn*T;U.time.value=t%1000;
 if(mode==='follow'){
  rig.idle+=dt;if(rig.idle>9&&!pts.size){const k=Math.min(1,dt*.7);rig.az*=1-k;rig.el*=1-k;rig.zoom=lerp(rig.zoom,1,k);}
  if(__road.shot){const s=__road.shot;cam.position.set(s[0],s[2],-s[1]);cam.lookAt(s[3],s[5],-s[4]);rig.t.set(s[3],s[5],-s[4]);rig.r=14;}
  else if(wantCam(u,dt,want)){if(!rig.init){rig.t.copy(want.t);rig.p.copy(want.p);was.t.copy(want.t);was.p.copy(want.p);rig.init=true;}
   if(rig.glide){const g=rig.glide,d=g.p.distanceTo(want.p);g.d??=d;const Z=st.zones[ZONES.find(z=>want.t.x<z.x1)?.id];const dur=clamp(1.5+g.d/150,1.5,8.5);let v=dt/dur;if(!Z?.info&&g.k>.72)v*=.05;g.k=Math.min(1,g.k+v);const e=sm(0,1,g.k),hh=Math.min(46,g.d*.14)*Math.sin(PI*e);rig.p.lerpVectors(g.p,want.p,e);rig.p.y+=hh;rig.t.lerpVectors(g.t,want.t,Math.min(1,e*1.15));if(g.k>=1)rig.glide=null;}
   else{const jump=rig.t.distanceTo(want.t);if(jump>30){glideTo();}else if(dt>0){const L=(5.5+3.5*sm(3,14,jump))*Math.max(1,rate*.7);chase(rig.t,want.t,was.t,L,dt);chase(rig.p,want.p,was.p,L,dt);}}
   was.t.copy(want.t);was.p.copy(want.p);
   cam.position.copy(rig.p);cam.lookAt(rig.t);}
  if(u>DK+118&&!done){done=1;hint(`Chair #${FIRST+fn} is on its way home. Next tree.`);setTimeout(()=>{if(mode==='follow'&&done)toFollow(Math.floor(now()/T)+(((now()%T)+T)%T>14?1:0),replay);},2600);}
 }else{
  let x=stick.x,y=stick.y;if(keys.KeyW||keys.ArrowUp)y-=1;if(keys.KeyS||keys.ArrowDown)y+=1;if(keys.KeyA)x-=1;if(keys.KeyD)x+=1;if(keys.ArrowLeft)me.h+=dt*1.7;if(keys.ArrowRight)me.h-=dt*1.7;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}const sp=(keys.ShiftLeft||l>.96&&stick.on?5.4:3.1)*(shop.hold?.7:1),c=Math.cos(me.h),s=Math.sin(me.h),k=1-Math.exp(-dt*9);
  if(me.sit&&l>.3){const q=me.sit;me.sit=null;[me.x,me.y]=free(q.x+Math.cos(q.h)*.7,q.y+Math.sin(q.h)*.7);}
  if(me.sit){const q=me.sit;me.x=q.x;me.y=q.y;me.vx=me.vy=0;const z=floor(q.x,q.y)+1.18;me.z=lerp(me.z,z,1-Math.exp(-dt*6));}else{me.vx=lerp(me.vx,(-y*c+x*s)*sp,k);me.vy=lerp(me.vy,(-y*s-x*c)*sp,k);[me.x,me.y]=free(me.x+me.vx*dt,me.y+me.vy*dt);const v=Math.hypot(me.vx,me.vy);me.bob+=v*dt*4.6;me.z=lerp(me.z,floor(me.x,me.y)+1.63,1-Math.exp(-dt*10));}
  cam.position.set(me.x,me.z+Math.sin(me.bob)*.022*Math.min(1,Math.hypot(me.vx,me.vy)/2),-me.y);cam.rotation.set(me.pitch,me.h-PI/2,0,'YXZ');
 }
 cam.updateMatrixWorld();const cx=cam.position.x;st.want(clamp(mode==='follow'&&!rig.glide?rig.t.x:cx,X0,X1-1));if(!rig.glide)seam.update(mode==='follow'?rig.t.x:me.x);
 cam.getWorldDirection(V);W.copy(mode==='follow'?rig.t:cam.position).addScaledVector(V.setY(0).normalize(),mode==='follow'?Math.min(6,st.shR*.2):st.shR*.62);W.y=ground(W.x,-W.z);const wr=mode==='follow'?clamp(rig.r*2.4,13,46):24;if(Math.abs(wr-st.shR)>st.shR*.22)st.setShadow(wr);st.aim(W);
 cast.obs=[];cast.frame(t,dt,cam.position,fn);shop.draw();
 for(const q of cast.things){if(q.kind!=='machine')continue;if(/truck|semi|flat/.test(q.key)&&q.body)for(const b of q.body)cast.obs.push(b);else cast.obs.push([q.x,q.y,Math.min(1.7,q.r*.62)]);}
 st.lod(cam.position);st.r.shadowMap.autoUpdate=__road.forceShadow===undefined?shade>0&&frameN%(4-shade)===0:!!__road.forceShadow;st.r.render(st.s,cam);frameN++;
 if(frameN%6===0){hud();actCheck();}if(ids||idsWas){drawIds();idsWas=ids;}chip(u);
}
let idsWas=false;
function chip(u){const e=$('chip');if(mode!=='follow'||rig.glide||!started||openCard){e.style.opacity=0;return;}const f=S.focus(fn,u);if(!f){e.style.opacity=0;return;}V.copy(rig.t);V.y+=clamp(rig.r*.16,.45,2.6);V.project(cam);e.style.opacity=1;e.textContent='#'+(FIRST+fn);e.style.transform=`translate(${(V.x+1)/2*innerWidth}px,${(1-V.y)/2*innerHeight}px) translate(-50%,-100%)`;}
let prev=0;function loop(ts){requestAnimationFrame(loop);if(!cast||__road.dt!==undefined)return;ft=ts;if(prev){fdt=Math.min(.1,Math.max(.001,(ts-prev)/1000));}if(gone){prev=ts;return;}qual.begin();step();qual.end(st.r.getContext());if(prev&&!window.NOPERF)qual.tick((ts-prev)/1000);prev=ts;}
// ---- begin
async function begin(){
 const zone=seam.start();const h=location.hash.match(/^#(\d{1,7})$/);shop.init();
 await st.init();cast=new Cast(st,pp,phone);
 if(h){const n=+h[1]-FIRST,u=live()-n*T;fn=n;if(!(u>-30&&u<DK+100)){let u0=-2;for(const[s,,z]of S.STAGES)if(z===zone.id){u0=s+2;break;}shift=n*T+u0-live();replay=true;}}else fn=inZone(zone.id);
 const f=S.focus(fn,now()-fn*T);await st.want(f?f.x:ZONES.find(z=>z.id===zone.id).start[0]);wantCam(now()-fn*T,0,want);rig.t.copy(want.t);rig.p.copy(want.p);rig.init=true;cast.frame(now(),0,cam.position,fn);await pictures();
 document.body.classList.add('ready');requestAnimationFrame(loop);
}
$('go').onclick=()=>{open('follow');};$('walkin').onclick=()=>{open('walk');};
function open(m){started=true;document.body.classList.add('open');if(m==='walk')toWalk(S.focus?ZONES.find(z=>z.id===seam.current.id).start:null);else hint(phone?'Drag to look around it. Tap anything to see what it is.':'Drag to look around it, scroll to zoom, click anything.');hud(true);import('./sound.js').then(s=>s.start(()=>({t:now(),cam,cast}),$('soundbtn'))).catch(()=>{});}
$('mode').onclick=()=>{closeAll();if(mode==='follow')toWalk();else toFollow(nearest(),replay);hud(true);};$('fast').onclick=()=>{rate=rate>1?1:4;hud(true);};$('back').onclick=()=>{shift=0;rate=1;const n=inZone(seam.current.id);toFollow(n);};
$('find').onclick=()=>{const o=$('pick').classList.contains('on');closeAll();if(!o){const l=$('list');l.innerHTML='';const t=now(),n0=Math.floor(t/T);for(let n=n0+1;n>=n0-13;n--){const u=t-n*T;if(u>DK+110)continue;const k=S.stage(u),b=document.createElement('button');const s=document.createElement('b'),i=document.createElement('span');s.textContent='#'+(FIRST+n);i.textContent=k.name;b.append(s,i);if(n===fn&&mode==='follow')b.className='on';b.onclick=()=>{closeAll();toFollow(n,replay);};l.append(b);}$('pick').classList.add('on');document.body.classList.add('carded');}};
$('numform').onsubmit=e=>{e.preventDefault();const v=parseInt($('numin').value.replace(/\D/g,''),10);$('numin').blur();if(v)pickNumber(v);};
$('more').onclick=()=>{const o=$('menu').classList.contains('on');closeAll();if(!o){$('menu').classList.add('on');document.body.classList.add('carded');}};$('idbtn').onclick=()=>{ids=!ids;$('idbtn').textContent=ids?'Hide IDs and grid':'Show IDs and grid';closeAll();};$('picbtn').onclick=()=>{closeAll();$('picbox').replaceChildren(panel(qual));$('picture').classList.add('on');document.body.classList.add('carded');};$('credbtn').onclick=()=>{closeAll();$('credits').classList.add('on');document.body.classList.add('carded');};document.querySelectorAll('.x').forEach(b=>b.onclick=closeAll);
$('sharebtn').onclick=async()=>{const url=location.origin+'/road/harvest/#'+(FIRST+fn);try{if(navigator.share)await navigator.share({title:'The Road, tree #'+(FIRST+fn),url});else{await navigator.clipboard.writeText(url);hint('Link copied.');}}catch{}closeAll();};
document.querySelectorAll('#stops button').forEach(b=>b.onclick=()=>{closeAll();toFollow(inZone(b.dataset.z),replay);});
window.__road={qual,pic,inZone,dt:undefined,set held(v){held=v;},S,st,cam,rig,me,get cast(){return cast;},settled(){return st.zones[ZONES.find(z=>rig.t.x<z.x1).id]?.info&&Object.values(st.zones).every(z=>z.info)},shot:null,seek(n,u,freeze=true){this.shot=null;fn=n;held=freeze?n*T+u:0;rig.glide=null;rig.init=false;rig.az=rig.el=0;mode='follow';},free(){held=0;},step,mode:()=>mode,toWalk,toFollow,look(x,y,z,tx,ty,tz){rig.init=false;mode='shot';},now,set shift(v){shift=v;},set rate(v){rate=v;},open,get fn(){return fn;},ids(v){ids=v;},info:()=>st.r.info,zones:()=>Object.keys(st.zones).filter(z=>st.zones[z].info)};
begin().catch(e=>{console.error(e);document.body.classList.add('broke');});
