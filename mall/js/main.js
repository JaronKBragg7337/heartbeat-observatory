// The Mall. This file is the visitor: walking, looking, tapping, the address bar. Everything else plugs into it.
import {THREE,Stage,U,A,BASE,again,v3,clamp,lerp,sm,setTime,pictures} from './stage.js';
import {Place,UP,pd,wrap} from './place.js';
import {buildSigns,mapPicture} from './signs.js';
import {Seam} from '/lab/seam-room/seam.js';
const $=i=>document.getElementById(i),PI=Math.PI,D2=PI/180,phone=matchMedia('(pointer:coarse)').matches||innerWidth<700,SHOPS=JSON.parse($('shops').textContent);
const st=new Stage($('gl'),phone),cam=st.cam,V=new THREE.Vector3(),W=new THREE.Vector3(),RY=new THREE.Raycaster();
export const M=window.__mall={THREE,st,cam,phone,SHOPS,mods:[],obs:[],t:0,skew:0,shopName:id=>SHOPS.find(s=>s.id===id)?.n||'The Mall',
 ms(){return Date.now()+this.skew;},
 // Fort Wayne time, in hours
 hour(ms=this.ms()){const p=M.tz??=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',hour:'numeric',minute:'numeric',second:'numeric'});const o={};for(const q of p.formatToParts(new Date(ms)))o[q.type]=+q.value;return o.hour+o.minute/60+(o.second+(ms%1000)/1000)/3600;}};
// ---- how sharp
let dpr=Math.min(devicePixelRatio||1,phone?1.8:1.6);const full=dpr;
// a softer picture is drawn in a corner of the same canvas and stretched. Changing the canvas size mid-visit can freeze the picture in Safari's engine (12/22).
const soft=()=>{const k=dpr/full,c=st.r.domElement;st.r.setViewport(0,0,innerWidth*k,innerHeight*k);c.style.transformOrigin='0 100%';c.style.transform=k<.999?`scale(${1/k})`:'';M.dpr=dpr;for(const m of M.mods)m.size?.(innerWidth,innerHeight);};
const size=()=>{const w=innerWidth,h=innerHeight;st.r.setPixelRatio(full);st.r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?72:58;cam.updateProjectionMatrix();soft();};addEventListener('resize',size);
// ---- you
const me=M.me={x:0,y:0,z:0,h:0,pitch:-.02,vx:0,vy:0,bob:0,eye:1.6,sit:null,ride:null,look:0,went:0};
const stick=M.stick={on:false,id:null,x0:0,y0:0,x:0,y:0},keys=M.keys={};
let place,started=false,openSheet=null,mapPath=null;M.started=()=>started;
const put=M.put=(x,y,z,h,how)=>{me.x=x;me.y=y;me.z=z;if(h!==undefined)me.h=h;me.vx=me.vy=0;me.sit=null;eyeZ=z;if(!how)for(const m of M.mods)m.moved?.();};
let eyeZ=0;
const cv=$('gl'),pts=new Map();
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId);}catch{}for(const m of M.mods)if(m.down?.(e))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()});if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.5&&!stick.on&&started){Object.assign(stick,{on:true,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0});const s=$('stick');s.style.transform=`translate(${e.clientX-56}px,${e.clientY-56}px)`;s.classList.add('on');}});
cv.addEventListener('pointermove',e=>{for(const m of M.mods)if(m.drag?.(e))return;const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(stick.on&&e.pointerId===stick.id){let x=(p.x-stick.x0)/50,y=(p.y-stick.y0)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}stick.x=x;stick.y=y;$('nub').style.transform=`translate(${x*36}px,${y*36}px)`;return;}
 const k=dx*(phone?.0062:.0042);if(me.ride){me.look=wrap(me.look-k);me.lookT=2.2;}else me.h-=k;me.eyes=1;me.pitch=clamp(me.pitch-dy*(phone?.0052:.004),-1.15,1.2);});
const up=e=>{for(const m of M.mods)if(m.up?.(e))return;const p=pts.get(e.pointerId);pts.delete(e.pointerId);if(stick.on&&e.pointerId===stick.id){stick.on=false;stick.x=stick.y=0;$('stick').classList.remove('on');$('nub').style.transform='';}if(p&&e.type==='pointerup'&&Math.hypot(p.x-p.x0,p.y-p.y0)<9&&performance.now()-p.t<420)tap(e.clientX,e.clientY);};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>e.preventDefault(),{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=1;if(e.code==='Escape')close();if(e.code==='KeyE'||e.code==='Space'){const b=$('act').querySelector('button');if(b&&!openSheet){e.preventDefault();b.click();}}if(e.code==='KeyM')openSheet==='map'?close():showMap();});addEventListener('keyup',e=>{keys[e.code]=0;});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
// ---- tapping
function tap(x,y){if(!started)return;if(openSheet){close();return;}RY.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);const o=RY.ray.origin,d=RY.ray.direction;for(const m of M.mods)if(m.tap?.(RY,x,y))return;let best=null,bs=1e9;for(const m of M.mods)for(const q of m.things?.()||[]){V.set(q.x,q.z,-q.y).sub(o);const s=V.dot(d);if(s<.25||s>(q.far||16))continue;const miss=Math.sqrt(Math.max(0,V.lengthSq()-s*s)),r=Math.max(q.r,s*.03);if(miss>r)continue;const v=miss/r*3+s*.5;if(v<bs&&clear(o,q)){bs=v;best=q;}}if(best){best.tap();return;}
 // nothing right there? Then you tapped a shop: say what it is and offer to walk you over
 let sh=null,sd=60;for(const z of place.zones){const[fx,fy]=[z.cx,z.cy],c=Math.cos(z.r),s=Math.sin(z.r),L=[[0,2.6,z.w*.42]];for(const[u,h,r]of L){const q={x:fx+u*c,y:fy+u*s,z:z.z+h};V.set(q.x,q.z,-q.y).sub(o);const k=V.dot(d);if(k<3||k>sd)continue;if(Math.sqrt(Math.max(0,V.lengthSq()-k*k))<r&&z.id!==zoneNow){sd=k;sh=z;}}}if(sh)shopCard(sh.id);}
// can I actually see it, or is there a wall in the way?
/** is this spot in front of you (or right at your feet)? */
M.ahead=(x,y,k=.5)=>{const a=x-me.x,b=y-me.y,d=Math.hypot(a,b);return d<.5||(a*Math.cos(me.h)+b*Math.sin(me.h))/d>k;};
// how far it is open that way, up to n meters
M.space=(x,y,z,h,n=4)=>{const c=Math.cos(h),s=Math.sin(h);for(let i=.4;i<=n;i+=.3){const X=x+c*i,Y=y+s*i;if(place.blocked(X,Y,z+.5)||wallAt(X,Y,z+1.3)||z>3&&!place.upper(X,Y)&&!place.onEsc(X,Y,z))return i;}return n;};
const clear=M.clear=(o,q)=>{const x=o.x,y=-o.z,z=o.y,n=Math.ceil(Math.hypot(q.x-x,q.y-y)/.35);for(let i=1;i<n-2;i++){const t=i/n,zz=lerp(z,q.z,t);if(zz>.1&&wallAt(lerp(x,q.x,t),lerp(y,q.y,t),zz))return false;}return true;};
const wallAt=(x,y,z)=>{const L=place.cell.get(Math.floor(x/3)*1000+Math.floor(y/3));if(L)for(const[a,b,hx,hy,c,s,z0,z1]of L){if(z1-z0<2.4||z<z0||z>z1)continue;const dx=x-a,dy=y-b;if(Math.abs(dx*c+dy*s)<hx&&Math.abs(-dx*s+dy*c)<hy)return true;}return false;};
// ---- cards
const el=M.el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
export const close=M.close=()=>{openSheet=null;document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on'));document.body.classList.remove('carded');};
const show=M.show=id=>{close();openSheet=id;$(id).classList.add('on');$(id).scrollTop=0;document.body.classList.add('carded');};
/** c: {title, sub, text, pic, acts:[[label, fn or address, class]], facts:[[a,b]], foot:[nodes]} */
M.card=c=>{const h=$('card');h.innerHTML='';const x=el('button','x','×');x.setAttribute('aria-label','Close');x.onclick=close;h.append(x);if(c.pic){const i=el('img','pic');i.src=c.pic;i.alt='';i.onerror=()=>i.remove();h.append(i);}h.append(el('h2','',c.title));if(c.sub)h.append(el('p','sub',c.sub));if(c.text)h.append(el('p','',c.text));if(c.acts?.length){const r=el('div','row');for(const[l,f,k,extra]of c.acts){const b=el(typeof f==='string'?'a':'button','go '+(k||''),l);if(typeof f==='string'){b.href=f;Object.assign(b,extra||{});}else{b.onclick=f;if(extra?.pic){const i=el('img');i.src=extra.pic;i.alt='';i.loading='lazy';i.onerror=()=>i.remove();b.prepend(i);r.classList.add('pics');}}r.append(b);}h.append(r);}for(const[a,b,u]of c.facts||[]){const p=el('p','fact');p.append(el('b','',a+' '));if(u){const k=el('a','',b);k.href=u;k.target='_blank';k.rel='noopener';p.append(k);}else p.append(b);h.append(p);}for(const n of c.foot||[])h.append(n);show('card');};
let hintT=0;const hint=M.hint=(s,ms=4600)=>{const h=$('hint');h.textContent=s;h.classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.remove('on'),ms);};
const toast=M.toast=s=>{const p=$('place');p.textContent=s;p.classList.remove('on');void p.offsetWidth;p.classList.add('on');};
// ---- the map
let mapHit=[];const shopCard=M.shopCard=id=>{const s=SHOPS.find(q=>q.id===id),z=place.byId[id];M.card({title:s.n,sub:z?.ware?'In the warehouse':z?.floor?'Upstairs':'Ground floor',text:s.d,acts:[['Walk me there',()=>guide(id)]]});};
function showMap(){const c=$('mapc'),k=Math.min(2,devicePixelRatio||1),wide=innerWidth>innerHeight&&innerWidth>640,wa=place.i.ware,w=wide?Math.min(wa?860:620,innerWidth-80):Math.min(520,innerWidth-56),h=wide?w*(wa?.35:.52):w*(wa?2.72:1.98);c.width=w*k;c.height=h*k;c.style.width=w+'px';mapHit=mapPicture(c.getContext('2d'),c.width,c.height,place.i,SHOPS,[me.x,me.y,me.z,me.h],wide).map(q=>[q[0]/k,q[1]/k,q[2]/k,q[3],w]);
 c.onclick=e=>{const r=c.getBoundingClientRect(),s=w/r.width,x=(e.clientX-r.left)*s,y=(e.clientY-r.top)*s;let b=null,bd=1;for(const q of mapHit){const d=Math.hypot(q[0]-x,q[1]-y)/Math.max(q[2],20);if(d<bd){bd=d;b=q[3];}}if(!b)return;const d=place.i.doors.find(d=>'door-'+d.id===b);d?guide(b,d.name):shopCard(b);};
 let T=$('try');if(!T){T=el('div');T.id='try';$('mapc').before(T);}T.innerHTML='';const Tr=el('div');T.append(el('b','','Things to try'),Tr);for(const[n,f]of[...(mapPath?[['Stop the gold line',()=>{M.stopLine();close();}]]:[]),M.pal?.on?['Ride Shift',M.palCard]:['Meet Shift',()=>guide('friend')],M.haveTri?.()?['Open a doorway',M.triangle]:['Get the Triangle',()=>guide('triangle')],['Grab a skateboard',()=>guide('skate')],['Be somebody else',()=>guide('people')],['Play the claw',()=>guide('arcade')],['Fill the empty shop',()=>guide('open')],['See the stars',()=>{close();U.night.value>.8?guide('court','the fountain, and look up'):hint('Come back after dark, Fort Wayne time. The stars come out over the glass roof.',6500);}]]){const b=el('button','',n);b.onclick=f;Tr.append(b);}const L=$('maplist');L.innerHTML='';SHOPS.forEach((s,i)=>{const b=el('button'),n=el('i','',i+1);const z=place.byId[s.id];b.append(n,el('b','',s.n),el('span','',z?.ware?'Warehouse':z?.floor?'Upstairs':'Ground'));b.onclick=()=>guide(s.id);L.append(b);});for(const d of place.i.doors){const b=el('button','door');b.append(el('i','','→'),el('b','','To '+d.name),el('span','','World door'));b.onclick=()=>guide('door-'+d.id,d.name);L.append(b);}show('map');}
// a brass line on the floor, all the way to the shop you picked
const lineG=new THREE.BufferGeometry(),lineM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,polygonOffset:true,polygonOffsetFactor:-3,uniforms:{t:U.time},vertexShader:'attribute float d;varying float s;varying float e;attribute float w;void main(){s=d;e=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float s;varying float e;uniform float t;void main(){float g=abs(e),p=fract(s*.9-t*.9+g*.42),v=smoothstep(.0,.05,p)*smoothstep(.42,.36,p),i=smoothstep(.80,.70,g),a=smoothstep(1.,.93,g);gl_FragColor=vec4(mix(vec3(.012,.05,.036),mix(vec3(.60,.33,.07),vec3(1.9,1.25,.48),v),i),a*.95);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}),lineO=new THREE.Mesh(lineG,lineM);lineO.frustumCulled=false;lineO.visible=false;lineO.renderOrder=2;st.s.add(lineO);
function guide(id,name){close();const to=place.node[id]!==undefined?id:null,sp=place.i.spots[id];const target=to?id:[sp[0],sp[1],sp[2]];mapPath={id,target,name:name||M.shopName(id),t:0};redraw();face();hint('Follow the gold line to '+mapPath.name+'.');}
M.guide=guide;M.guideTo=m=>{close();mapPath={id:'mine',target:[m.x,m.y,m.z],name:'your '+M.items[m.id].name.toLowerCase(),t:0};redraw();face();hint('Follow the gold line to '+mapPath.name+'.');};
// turn to look down the line, unless you are already looking somewhere yourself
let turnTo=null;const turn=M.turn=h=>{if(me.ride)me.ride.face?.(h);else turnTo=h;};function face(){const p=mapPath?.p;if(!p||me.sit)return;let i=1;while(i<p.length-1&&Math.hypot(p[i][0]-me.x,p[i][1]-me.y)<2)i++;turn(Math.atan2(p[i][1]-me.y,p[i][0]-me.x));}
M.stopLine=()=>{mapPath=null;lineO.visible=false;};M.line=()=>mapPath;
function redraw(){if(!mapPath)return;const p=place.lead([me.x,me.y,me.z],mapPath.target);if(p.length<2)return;mapPath.p=p;// smooth the start: drop points behind you
 while(p.length>2&&Math.hypot(p[1][0]-me.x,p[1][1]-me.y)<1.2)p.splice(1,1);const P=[],D=[],Wd=[],I=[];let s=0;for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;if(i)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);for(const k of[-1,1]){P.push(p[i][0]-dy/l*.19*k,p[i][2]+.035,-(p[i][1]+dx/l*.19*k));D.push(s);Wd.push(k);}if(i)I.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2);}lineG.setAttribute('position',new THREE.Float32BufferAttribute(P,3));lineG.setAttribute('d',new THREE.Float32BufferAttribute(D,1));lineG.setAttribute('w',new THREE.Float32BufferAttribute(Wd,1));lineG.setIndex(I);lineO.visible=true;mapPath.len=s;}
// ---- one address per shop
let zoneNow='hall';const seam=M.seam=Seam.define({zones:[{id:'hall',url:'/mall/',title:'The Mall · Heartbeat Observatory',contains:()=>zoneNow==='hall'},...SHOPS.map(s=>({id:s.id,url:'/mall/'+s.id+'/',title:s.n+' · The Mall · Heartbeat Observatory',contains:()=>zoneNow===s.id}))],hysteresis:0,fallback:'hall',onEnter(z,from,how){$('where').textContent=z.id==='hall'?'The Mall':M.shopName(z.id);if(how.how==='walk'&&z.id!=='hall'){toast(M.shopName(z.id));for(const m of M.mods)m.enter?.(z.id);}if(how.how==='popstate')spawn(z.id);}});
// step a little past a doorway before the address changes, so it never flickers
function whichZone(){const a=place.zone(me.x,me.y,me.z)?.id||'hall';if(a===zoneNow)return;const c=Math.cos(me.h),s=Math.sin(me.h);if(a==='hall'){for(const[i,j]of[[.35,0],[-.35,0],[0,.35],[0,-.35]])if((place.zone(me.x+i,me.y+j,me.z)?.id||'hall')===zoneNow)return;}zoneNow=a;}
// where you are when no shop says so. Outside there is always a little light at night, from the lamps and the snow
M.outer=(x,y,z)=>{const w=place.ware?.at?.(x,y,z)||'';if(w==='back')return'backlot';if(w)return'';if(Math.hypot(x,y)<30.6||z>3)return'';let b='',bd=1e9;for(const k of['lot','trail','main']){const s=place.i.spots['enter-'+k],a=Math.abs(Math.atan2(Math.sin(Math.atan2(y,x)-Math.atan2(s[1],s[0])),Math.cos(Math.atan2(y,x)-Math.atan2(s[1],s[0]))));if(a<bd){bd=a;b=k;}}return b;};
M.outside=(x,y,z,ac)=>{if(!M.outer(x,y,z))return;const n=U.night.value*.11;for(const v of ac){v.x+=n*1.05;v.y+=n;v.z+=n*1.12;}};
const OUTN={lot:'The Parking Lot',trail:'The Snowy Trail',main:'Main Street'},nameBar=()=>{const c=seam.current?.id,w=place.ware?.at?.(me.x,me.y,me.z),t=c==='hall'||!c?(w==='ware'?'The Warehouse':OUTN[M.outer(me.x,me.y,me.z)]||'The Mall'):M.shopName(c),e=$('where');if(e.textContent!==t)e.textContent=t;};
function spawn(id,out){if(id==='hall'){let e=sessionDoor;const s=place.i.spots[e]||place.i.spots['enter-main'];const h=s[3]*D2,d=out&&e!=='enter-main'?(e==='enter-lot'?-23:-21):3.2,o=e==='enter-main'?-.95:0;/* a step to the side of the clock *//* the lot and the trail start outside, looking at the doors */put(s[0]+Math.cos(h)*d-Math.sin(h)*o,s[1]+Math.sin(h)*d+Math.cos(h)*o,s[2],h);zoneNow='hall';}else{const s=place.i.spots[id],h=s[3]*D2,[x,y]=place.free(s[0]+Math.cos(h)*3.6,s[1]+Math.sin(h)*3.6,s[2],.45);put(x,y,s[2],h);zoneNow=id;}me.pitch=-.03;}
M.spawn=spawn;let sessionDoor='enter-main';
M.snapEye=()=>{eyeZ=me.z;};
// ---- a frame
let ft=0,prev=0,fn=0,lastTime=0,actKey='';
const S=M.speed={walk:2.5,run:4.6};
// stop in front of something low and you look down at it, the way you would. Walk on, or move your own eyes, and it lets go.
let tl=null,glance=null,still=0;M.glance=(x,y,z,s=1.7)=>{glance={x,y,z,t:s};me.eyes=0;turn(Math.atan2(y-me.y,x-me.x));};
function tilt(dt,l){if(me.ride||me.sit||M.shot||M.__play?.mode){tl=null;glance=null;return;}if(l>.25)me.eyes=0;still=l<.1?still+dt:0;let g=null;const at=(x,y,z)=>Math.atan2(z-(me.z+1.6),Math.max(.35,Math.hypot(x-me.x,y-me.y)));if(glance){glance.t-=dt;g=clamp(at(glance.x,glance.y,glance.z)+.10,-.85,0);if(glance.t<0||l>.25)glance=null;}else if(!M.third&&still>.3&&!me.eyes&&M.near){const e=M.near,p=at(e.x,e.y,e.z+e.it.size[2]*.5*(e.k||1));if(e.R<1.3&&p<(tl?tl.p0:me.pitch)-.30)g=clamp(p+.17,-.80,0);}
 if(me.eyes)tl=null;else if(g!==null){tl??={p0:me.pitch};me.pitch=lerp(me.pitch,g,1-Math.exp(-dt*3.4));}else if(tl&&l>.1){me.pitch=lerp(me.pitch,tl.p0,1-Math.exp(-dt*3));if(Math.abs(me.pitch-tl.p0)<.02)tl=null;}}
let dodge=null;
function step(dt){
 const ms=M.ms();M.t=ms/1000;U.time.value=(ms%1e6)/1000;if(Math.abs(ms-lastTime)>20000){M.light=setTime(ms);lastTime=ms;if(M.lit&&Math.abs((M.lit.day-M.light.day)+(M.lit.su-M.light.su))>.12){st.reflect();M.lit=M.light;}}
 let x=stick.x,y=stick.y;if(keys.KeyW||keys.ArrowUp)y-=1;if(keys.KeyS||keys.ArrowDown)y+=1;if(keys.KeyA)x-=1;if(keys.KeyD)x+=1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}M.push=l;
 if(keys.ArrowLeft)me.ride?me.look+=0:me.h+=dt*1.8;if(keys.ArrowRight)me.ride?0:me.h-=dt*1.8;
 if(turnTo!==null){const d=wrap(turnTo-me.h);me.h+=d*Math.min(1,dt*4);me.pitch=lerp(me.pitch,-.14,Math.min(1,dt*3));if(Math.abs(d)<.02||pts.size||l>.2)turnTo=null;}
 tilt(dt,l);
 for(const m of M.mods)m.before?.(dt);
 if(me.ride)me.ride.drive(x,y,dt,me);
 else if(me.sit){if(l>.35)M.stand();else{const q=me.sit;me.x=lerp(me.x,q.x,1-Math.exp(-dt*7));me.y=lerp(me.y,q.y,1-Math.exp(-dt*7));me.vx=me.vy=0;}}
 else{const c=Math.cos(me.h),s=Math.sin(me.h),k=1-Math.exp(-dt*9),e=place.onEsc(me.x,me.y,me.z);let sp=keys.ShiftLeft||l>.96&&stick.on?S.run:S.walk;if(e&&e.t>0&&e.t<e.e.L)sp=1.1;me.vx=lerp(me.vx,(-y*c+x*s)*sp,k);me.vy=lerp(me.vy,(-y*s-x*c)*sp,k);let nx=me.x+me.vx*dt,ny=me.y+me.vy*dt;if(e){nx+=e.e.d[0]*e.e.dir*.62*dt;ny+=e.e.d[1]*e.e.dir*.62*dt;}[nx,ny]=place.go(me.x,me.y,nx,ny,me.z);/* walking straight into a post: step around it */{const w=Math.hypot(me.vx,me.vy)*dt,mv=Math.hypot(nx-me.x,ny-me.y);if(!e&&w>.004&&mv<w*.35){const fx=me.vx*dt/w,fy=me.vy*dt/w;if(!dodge||M.t>dodge.t){dodge=null;for(const s of[1,-1]){const q=.75*s,[ax,ay]=place.go(me.x,me.y,me.x-fy*q,me.y+fx*q,me.z);if(Math.hypot(ax-me.x,ay-me.y)<.6)continue;const[bx,by]=place.go(ax,ay,ax+fx*.8,ay+fy*.8,me.z);if((bx-ax)*fx+(by-ay)*fy>.72){dodge={s};break;}}}if(dodge){dodge.t=M.t+.8;[nx,ny]=place.go(me.x,me.y,me.x-fy*dodge.s*w*.85,me.y+fx*dodge.s*w*.85,me.z);}}}nx=clamp(nx,-140,140);ny=clamp(ny,-140,140);const z=place.floor(nx,ny,me.z);if(me.z>UP-1&&z<UP-1.7&&!place.onEsc(nx,ny,me.z)){nx=me.x;ny=me.y;}else me.z=z;me.went+=Math.hypot(nx-me.x,ny-me.y);me.x=nx;me.y=ny;const v=Math.hypot(me.vx,me.vy);me.bob+=v*dt*4.4;}
 whichZone();if(!M.hold)seam.update(0,0);if(fn%12===5)nameBar();
 M.obs.length=0;for(const m of M.mods)m.frame?.(dt);place.dyn=M.obs;
 // the camera
 eyeZ=lerp(eyeZ,me.z,1-Math.exp(-dt*14));if(M.shot){const s=M.shot;cam.position.set(s[0],s[2],-s[1]);cam.lookAt(s[3],s[5],-s[4]);}
 else if(me.ride)me.ride.view(cam,dt,me);
 else{me.eye=lerp(me.eye,me.sit?(me.sit.eye||1.12):1.6,1-Math.exp(-dt*6));cam.position.set(me.x,eyeZ+me.eye+Math.sin(me.bob)*.02*Math.min(1,Math.hypot(me.vx,me.vy)/2),-me.y);cam.rotation.set(me.pitch,me.h-PI/2,0,'YXZ');}
 if(M.third&&!me.ride&&!me.sit&&!M.shot)M.behind(2.9,1.55,.12,me.h,me.pitch-.10);
 cam.updateMatrixWorld();
 for(const m of M.mods)m.late?.(dt);
 if(mapPath&&fn%16===0){const d=mapPath.target;const g=Array.isArray(d)?d:place.N[place.node[d]];if(zoneNow===mapPath.id||Math.hypot(g[0]-me.x,g[1]-me.y)<2.2&&Math.abs(g[2]-me.z)<2){mapPath=null;lineO.visible=false;}else redraw();}
 want();st.r.render(st.s,cam);for(const m of M.mods)m.after?.(st.r);
 if(fn%7===0)hud();M.clock?.(M.hour(),1-(M.hour()%6)/6);fn++;}
// look at yourself from behind, without the camera ending up inside a wall
let camD=2.9;M.behind=(d,up,side,h,pitch)=>{const c=Math.cos(h),s=Math.sin(h),cp=Math.cos(pitch),sp=Math.sin(pitch);let k=d;for(let i=.4;i<=d+.2;i+=.2){const x=me.x-c*i*cp,y=me.y-s*i*cp,z=me.z+up-sp*i;if(z<me.z+.25||wallAt(x,y,z)||wallAt(x-s*.24,y+c*.24,z)||wallAt(x+s*.24,y-c*.24,z)||place.blocked(x,y,z)&&i<d){k=Math.max(.05,i-.38);break;}}camD=k<camD?k:lerp(camD,k,.08);M.close_=camD<.85;/* no room behind you: look out of your own eyes instead */if(M.close_)up=lerp(up,1.62,1-camD/.85);cam.position.set(me.x-c*camD*cp+s*side,eyeZ+up-sp*camD,-(me.y-s*camD*cp-c*side));cam.rotation.set(pitch,h-PI/2,0,'YXZ');};
M.stand=()=>{const q=me.sit;if(!q)return;me.sit=null;for(const r of[.62,.85,1.1])for(const a of[0,.6,-.6,1.2,-1.2,2.2,-2.2,PI]){const X=q.x+Math.cos(q.h+a)*r,Y=q.y+Math.sin(q.h+a)*r,[u,v]=place.free(X,Y,me.z);if(Math.hypot(u-X,v-Y)<.03){me.x=u;me.y=v;return;}}[me.x,me.y]=place.free(q.x+Math.cos(q.h)*.8,q.y+Math.sin(q.h)*.8,me.z);};
// ---- buttons that fit the moment
let rowT=0;
function hud(){const L=[];if(!openSheet&&started)for(const m of M.mods)for(const a of m.acts?.()||[])L.push(a);if(me.sit&&!openSheet)L.push(['Stand up',M.stand,1]);const only=L.filter(a=>a[4]);const top=(only.length?only:L).sort((a,b)=>(a[2]??5)-(b[2]??5)).slice(0,3),k=top.map(a=>a[0]+(a[3]||'')).join('|');if(k!==actKey){actKey=k;const h=$('act');h.innerHTML='';for(const a of top){const b=el('button','go '+(a[3]||''),a[0]);b.onclick=ev=>{if(ev.isTrusted&&performance.now()-rowT<260)return;/* the row just changed under your thumb */a[1]();actKey=null;hud();};h.append(b);}rowT=performance.now();}else[...$('act').children].forEach((b,i)=>{b.onclick=()=>{top[i]?.[1]();actKey=null;hud();};});}
M.hud=()=>{actKey=null;hud();};
// ---- the building comes in pieces: what you stand in first
let got=0;function want(){if(fn%20)return;const f=me.z>3||place.onEsc(me.x,me.y,me.z);if(!st.parts.up&&(f||got>2))st.part('up').then(()=>M.fresh());if(!st.parts.low&&(!f||got>2))st.part('low').then(()=>M.fresh());if(!st.parts.out&&(got>1||/lot|trail/.test(sessionDoor)&&st.parts.low))st.part('out').then(()=>{st.trees();M.fresh();});got+=.25;
 const L=st.parts.low?.g,Upp=st.parts.up?.g;}
M.fresh=()=>{if(M.lit)st.reflect();};
// ---- slow phones get a softer picture, but only if that helps
let acc=0,cnt=0,was=0,rest=3;function perf(dt){if(document.hidden||M.NOPERF||dt>.15)return;if(rest>0){rest-=dt;return;}acc+=dt;if(++cnt<90)return;const a=acc/cnt;acc=cnt=0;if(was&&a>was*.95){if(dpr<M.dpr0)dpr=Math.min(M.dpr0,dpr+.2);was=0;rest=40;soft();return;}was=0;if(a<1/45||dpr<=1)return;was=a;dpr=Math.max(1,dpr-.2);soft();}M.dpr0=dpr;M.soften=v=>{dpr=v;soft();};
function loop(ts){requestAnimationFrame(loop);if(M.pause)return;const dt=prev?Math.min(.1,Math.max(.001,(ts-prev)/1000)):1/60;if(prev)perf((ts-prev)/1000);prev=ts;step(M.dt??dt);st.feed();}
M.step=step;
// ---- when the phone takes its graphics memory back: wait, paint the light again, carry on from the same spot
let gone=0,busy=false;const lights=async()=>{if(busy)return;busy=true;try{M.trim?.(true);for(let i=0;i<4;i++){await st.relight();if(!st.dark())break;await new Promise(r=>setTimeout(r,400*2**i));}}catch(e){console.error('light',e);}busy=false;M.pause=false;prev=0;if(started)hint('The lights are back on.',1600);};
st.r.domElement.addEventListener('webglcontextlost',()=>{gone=Date.now();M.pause=true;if(started)hint('One moment. Turning the lights back on…',15000);});
st.r.domElement.addEventListener('webglcontextrestored',()=>{gone=0;lights();});
setInterval(()=>{if(document.hidden){if(gone)gone=Date.now();return;}if(gone&&Date.now()-gone>5000&&Date.now()-(+sessionStorage.getItem('mall.re')||0)>6e4){sessionStorage.setItem('mall.re',Date.now());location.reload();}},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>{if(!gone&&!busy&&st.live&&st.dark())lights();},500);});
// ---- begin
async function begin(){size();let cameBack=false;try{cameBack=!!sessionStorage.getItem('mall.back');}catch{}/* home from another world: no welcome card a second time */const z=seam.start();try{const q=location.hash.slice(1);if(/^(lot|trail|main)$/.test(q))sessionDoor='enter-'+q;}catch{}
 const info=await st.data();place=M.place=new Place(info);M.info=info;spawn(z.id);const again_=back();M.light=setTime(M.ms());lastTime=M.ms();
 const f=me.z>3?'up':'low',wz=me.z<3&&place.toWare(me.x,me.y)<4;await Promise.all([st.part('hall'),st.part('roof'),st.part(f),...(wz?info.ware.parts.map(n=>st.part(n)):[])]);M.clock=await buildSigns(st,info,SHOPS);
 step(1/60);st.reflect();M.lit=M.light;await pictures();document.body.classList.remove('slow','down');document.body.classList.add('ready');window.mallUp?.();st.live=true;requestAnimationFrame(loop);if(again_||cameBack){M.homeAgain=true;open();}
 for(const n of M.MODS){try{let i=0;const m=await again(()=>import('./'+n+'.js'+(i++?'?again='+i:'')),4);const o=await m.default(M);if(o){M.mods.push(o);o.size?.(innerWidth,innerHeight);}}catch(e){console.error('part',n,e);}}M.all=true;}
M.MODS=(document.body.dataset.mods||'').split(' ').filter(Boolean);
addEventListener('pagehide',()=>{if(started&&!me.ride)try{sessionStorage.setItem('mall.at',JSON.stringify([location.pathname,me.x,me.y,me.z,me.h,Date.now()]));}catch{}});
const back=()=>{try{const q=JSON.parse(sessionStorage.getItem('mall.at')||'0');if(!q||sessionStorage.getItem('mall.back')||performance.getEntriesByType('navigation')[0]?.type!=='back_forward'&&Date.now()-(+sessionStorage.getItem('mall.re')||0)>15e3||q[0]!==location.pathname||Date.now()-q[5]>36e5||location.hash)return false;put(q[1],q[2],q[3],q[4]);zoneNow=place.zone(q[1],q[2],q[3])?.id||'hall';return true;}catch{return false;}};
const open=door=>{if(door&&zoneNow==='hall'&&door!==sessionDoor){sessionDoor=door;spawn('hall',1);}started=true;document.body.classList.add('open');if(!M.homeAgain)hint(phone?'Left thumb walks, right thumb looks. Walk up to anything and tap it.':'W A S D to walk, drag to look, click anything.',9000);M.hud();if(!M.homeAgain)setTimeout(()=>{let s=0;try{s=localStorage.getItem('mall.map');}catch{}if(!s&&!openSheet&&!M.holding?.())hint('Not sure where to go? Tap Map. It has a list of fun things to try.',7000);},38000);import('./sound.js').then(s=>s.default(M,$('soundbtn'))).catch(()=>{});};
document.querySelectorAll('#title [data-door]').forEach(b=>b.onclick=()=>open(b.dataset.door));$('go')&&($('go').onclick=()=>open());
$('mapbtn').onclick=()=>{try{localStorage.setItem('mall.map','1');}catch{}showMap();};$('helpbtn')&&($('helpbtn').onclick=()=>M.card({title:'How to get around',acts:[['Open the map',showMap],['Back to the fountain',toFountain,'soft']],facts:phone?[['Walk:','slide your left thumb'],['Look:','slide your right thumb'],['Tap:','anything you want to know about'],['Ride:','push up to go, sideways to turn, down to stop'],['Find a shop:','Map, then follow the gold line on the floor'],['Doorways:','get the Triangle, then open one to any shop'],['Lost?','tap Back to the fountain']]:[['Walk:','W A S D, hold Shift to run'],['Look:','drag, or the arrow keys'],['Tap:','click anything you want to know about'],['Do the gold button:','E'],['Map:','M']]}));$('more').onclick=()=>show('menu');$('credbtn').onclick=()=>show('credits');$('where').onclick=()=>{const s=SHOPS.find(q=>q.id===seam.current.id);M.card(s?{title:s.n,text:s.d,acts:[['Share this shop',()=>share(s.n)]]}:{title:'The Mall',text:'Five sides, two floors, twenty shops. Every shop has its own address, and everything in it is free.',acts:[['Open the map',showMap],['Back to the fountain',toFountain,'soft'],['Share',()=>share('The Mall'),'soft']]});};
const toFountain=()=>{close();M.stopLine?.();put(0,9.4,0,-PI/2);};
const share=M.share=async(t,u=location.origin+location.pathname)=>{try{if(navigator.share){await navigator.share({title:t,url:u});return;}await navigator.clipboard.writeText(u);hint('Link copied.');}catch{}};$('sharebtn').onclick=()=>share(document.title.split(' · ')[0]);
document.querySelectorAll('.sheet .x').forEach(b=>b.onclick=close);
begin().catch(e=>{console.error(e);window.mallDown?.('file');});
