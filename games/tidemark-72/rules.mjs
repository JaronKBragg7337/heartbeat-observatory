import {P,TAU,DT,S,C,clamp,wrap,mix,smooth,dist,bearing,modes,decks,level,makeMap,free,cast,clear,flagSites,way,blocked,dock,ferries,tide,preloadPaths} from './district.mjs'
export * from './district.mjs'
export const crewNames=['Cinder','Current']
const names=['Vale','Rook','Ida','Brio','Fenn','Kite','Slate','Ari','Noon','Bay','Moss','Lark','August','Loop','Otto','Fia','Ibis','Quartz','Echo','Tess','Aster','Mars','Skip','West']
export const blank=()=>({x:0,z:0,yaw:0,pitch:0,fire:0,dash:0,skill:0,use:0,tone:0})
const valid=(x,l,h)=>Number.isFinite(x)?clamp(x,l,h):0
export function input(c={}){
 return {x:valid(c.x,-1,1),z:valid(c.z,-1,1),yaw:wrap(valid(c.yaw,-1e4,1e4)),pitch:valid(c.pitch,-.7,.64),fire:c.fire?1:0,dash:c.dash?1:0,skill:c.skill?1:0,use:c.use?1:0,tone:valid(c.tone,0,3)|0}
}
export function loadout(o={}){
 return {move:o.move===1?1:0,skill:o.skill===1?1:0,perk:o.perk===1?1:0,stop:valid(o.stop,0,2)|0,base:Number.isInteger(o.base)?clamp(o.base,0,2):1}
}
export const target=g=>({x:decks[g.relay],z:0,y:level(decks[g.relay],0,g.time)})
export function fresh(mode=0,options={},humans=[0]){
 const map=makeMap(mode),g={mode,time:0,k:0,cycle:0,relay:1,owner:-1,hold:0,contested:false,score:[0,0],end:null,
  calls:[],flashes:[],seq:0,players:[],flags:flagSites.map(([x,z,n])=>({x,z,n,team:-1,who:-1,hold:0,contested:false})),
  drones:[],items:[],spools:[],console:[0,0],openUntil:0,loot:[],overtime:false}
 Object.defineProperty(g,'map',{value:map})
 if(humans.length<map.spec.n)preloadPaths(map)
 for(let id=0;id<map.spec.n;id++){
  const p={id,name:names[id],team:mode===3?id:id%2,bot:!humans.includes(id),tags:0,downs:0,banks:0,gifts:0,
   kit:loadout(options[id]||{move:(id>>1)%2,skill:(id>>2)%2,perk:id%2,stop:id%3,base:Math.floor(id/2)%3}),used:-1,cd:0,pocket:0,repair:0,until:0,out:false,last:0,shots:0,tide:100}
  g.players.push(p);spawn(g,p)
 }
 return g
}
export function human(g,id,kit){
 const p=g.players[id];p.bot=false;p.kit=loadout(kit);delete p.ai
 p.last=0;p.pocket=Math.min(p.pocket,p.kit.perk?1:2)
}
export function spawn(g,p){
 const s=p.team===0?1:-1,rank=Math.floor(p.id/2),spread=[0,-4.5,4.5,-10,10,-14,14,-1.5][rank]||0
 let x=(p.downs>0?[-.96,1.6,-2.4,10,-10,14,-14,2.8][rank]:spread)*s,z=p.downs>0?24.86*s:(rank===0?16.72:14.64+Math.abs(spread)*.073)*s
 if(g.mode===1){
  const side=(rank+p.downs)%5
  x=[-26,-21,-30,3,24][side]*s;z=[24.1,29.4,28.82,24.93,30.08][side]*s
 }
 if(g.mode===3){const at=dock(p.kit.stop,p.id);x=at.x;z=at.z}
 if(g.mode===2){
  const pt=g.flags[p.kit.base]
  x=pt.x+[-3,0,3,-7,6,9,-10,13][rank];z=pt.z+(37+rank%3)*s
  for(let k=0;k<18&&!free(g.map,x,z,.81);k++)z+=s*1.1
 }
 Object.assign(p,{x,y:0,z,vx:0,vz:0,yaw:s===1?0:P,pitch:0,hp:100,hit:-10,lastFire:-10,aimAt:-1,confirm:-1,until:0,
  guard:g.time+1.65,shot:0,dash:0,busy:0,last:0,phase:0,riding:null,hitBy:-1})
 p.y=level(p.x,p.z,g.time)
 if(g.mode===3){p.yaw=bearing(p,{x:0,z:0});p.guard=9}
 if(g.mode===2)p.yaw=bearing(p,g.flags[p.kit.base])
 if(g.mode===1)p.yaw=bearing(p,{x:p.x*.48,z:0})
}
export function event(g,type,data={}){
 g.calls.push({seq:++g.seq,t:g.time,type,...data})
 if(g.calls.length>16)g.calls.shift()
}
export function finish(g,team,why){
 if(g.end)return
 g.end={team,why};event(g,'end',{team})
}
function fall(g,p,by){
 p.hp=0;p.downs++;p.until=g.time+4;p.vx=p.vz=0;p.riding=null;p.dash=0
 if(g.mode===3){p.out=true;p.until=0}
 if(by){by.tags++;if(g.mode===1)g.score[by.team]++}
 event(g,'tag',{id:p.id,by:by?.id??-1})
}
export function sight(g,p,yaw=p.yaw,pitch=p.pitch){
 const x=p.x,z=p.z,y=p.y+1.36,dx=S(yaw),dz=-C(yaw),slope=Math.tan(pitch)
 let length=cast(g.map,x,y,z,dx,slope,dz,38)
 let who=null,best=Infinity
 for(const q of g.players){
  if(q===p||q.hp<=0||q.team===p.team||q.guard>g.time)continue
  const X=q.x-x,Z=q.z-z,d=X*dx+Z*dz
  if(d<=0||d>length+.05)continue
  const side=Math.abs(X*dz-Z*dx),elevation=Math.abs(y+d*slope-(q.y+(q.dash>0?.83:1.05)))
  const error=Math.hypot(side,Math.max(0,elevation-.57))
  if(error>.45+d*.035)continue
  const factor=error/(1+.036*d)+.004*d
  if(factor<best&&clear(g.map,p,q)){best=factor;who=q}
 }
 if(who)length=dist(p,who)
 return {who,length,x:who?who.x:x+length*dx,y:who?who.y+1.15:y+length*slope,z:who?who.z:z+length*dz}
}
function emit(g,p){
 const {who:q,x,y,z}=sight(g,p)
 p.lastFire=g.time;p.shots++;p.guard=0;p.shot=g.time+(p.bot?.357:.242)
 if(q){
  q.hp=Math.max(0,q.hp-22);q.hit=g.time;q.hitBy=p.id;p.confirm=g.time;p.aimAt=q.id
  if(!q.hp)fall(g,q,p)
 }
 g.flashes.push({i:p.id,j:q?.id??-1,t:g.time,x,y,z,a:p.x+.27*C(p.yaw)+.53*S(p.yaw),b:p.y+1.23,c:p.z+.27*S(p.yaw)-.53*C(p.yaw)})
}
const active=(g,p)=>p.hp>0&&!p.out
export function near(list,p,range){
 let found=null
 for(const a of list){const d=dist(p,a);if(d<range){range=d;found=a}}
 return found
}
export function destination(g,p){
 if(!g.mode)return target(g)
 if(g.mode===2)return near(g.flags.filter(a=>a.team!==p.team),p,1e5)||g.flags[1]
 if(g.mode===3)return {x:0,z:0}
 return near(g.players.filter(q=>q.team!==p.team&&q.hp>0),p,1e4)||{x:0,z:0}
}
function deploy(g,p){
 if(g.cycle===p.used)return
 p.used=g.cycle
 if(p.kit.skill){p.print=g.time+3;event(g,'print',{id:p.id});return}
 const goal=destination(g,p)
 const socket=g.mode===0?target(g):g.mode===2?goal:near(g.map.drops,p,1e4)||{x:0,z:0}
 g.drones.push({id:p.id,x:p.x,y:p.y,z:p.z,a:socket.x,b:socket.z,t:g.time})
 event(g,'send',{id:p.id})
}
export function nearestCase(g,p,d){
 let best=null
 for(let i=0;i<g.map.drops.length;i++)if(!g.loot[i]){
  const pt=g.map.drops[i],D=dist(pt,p)
  if(D<d){best={x:pt.x,z:pt.z,i};d=D}
 }
 return best
}
export const offers=(p,i)=>['Repair',i%2?'Refill':p.kit.move?'Spool':'Skim']
function loot(g,p,choice){
 const o=nearestCase(g,p,2.47)
 if(!o)return
 const offer=offers(p,o.i)[choice-1]
 if(offer==='Repair'||offer==='Refill'){
  if(p.repair+p.pocket>=(p.kit.perk?1:2))return
  if(offer==='Repair')p.repair++;else p.pocket++
 }else if(offer){p.kit.move=1-p.kit.move}
 else return
 g.loot[o.i]=choice;event(g,'loot',{id:p.id})
}
export function context(g,p){
 if(g.mode===3){
  if(p.repair&&p.hp<100)return {kind:'repair',text:'Repair'}
  if(!p.riding&&nearestCase(g,p,2.47))return {kind:'case',text:'Supplies'}
 }
 const pickup=near(g.items,p,2.42)
 if(pickup)return {kind:'pickup',text:'Refill',value:pickup}
 const follow=near(g.spools,p,2.4)
 if(follow)return {kind:'follow',text:'Follow',value:follow}
 const control=near(g.map.switches,p,2.6)
 if(control)return {kind:'switch',text:'Tune',value:control}
 if(p.cd>g.time&&p.pocket)return {kind:'use',text:'Recharge'}
 return null
}
export function moveOption(g,p){
 const pad=near(g.map.pads,p,3.55)
 if(p.cd>g.time)return ''
 if(p.kit.move)return 'Skim'
 if(pad)return 'Ride'
 return ''
}
function ride(g,p,pt){
 const s=pt.z>=0?1:-1
 p.riding={x:p.x,z:p.z,y:p.y,a:pt.x,b:-s*2.11,t:g.time}
 p.dash=0
}
function tool(g,p){
 const action=moveOption(g,p);if(!action)return
 if(action==='Ride'){
  const pt=near(g.map.pads,p,3.55);ride(g,p,pt)
  g.spools.push({...pt,id:p.id,until:g.time+4})
 }else{
  p.dash=.55;p.slideYaw=p.yaw
 }
 p.cd=g.time+18;event(g,'move',{id:p.id})
}
export const pattern=(g)=>[1+g.cycle%3,1+(g.cycle+2)%3,1+(g.cycle+1)%3]
function use(g,p,tone){
 if(g.mode===3&&tone&&nearestCase(g,p,2.47)){loot(g,p,tone);return}
 const o=context(g,p)
 if(!o)return
 if(o.kind==='repair'){p.repair--;p.hp=Math.min(100,p.hp+39);event(g,'collect',{id:p.id});return}
 if(o.kind==='pickup'){
  if(p.cd>g.time)p.cd=g.time
  else if(p.pocket+p.repair<(p.kit.perk?1:2))p.pocket++
  else return
  g.items.splice(g.items.indexOf(o.value),1);event(g,'collect',{id:p.id})
 }else if(o.kind==='use'){p.pocket--;p.cd=g.time}
 else if(o.kind==='follow'){ride(g,p,o.value)}
 else if(o.kind==='switch'&&tone){
  const i=g.map.switches.indexOf(o.value),k=g.console[i]
  g.console[i]=tone===pattern(g)[k]?k+1:0
  if(g.console[i]===3){
   g.console[i]=0;g.openUntil=g.time+(g.openUntil>g.time?24:12);event(g,'platform',{id:p.id})
  }
 }
}
function transit(g,p,c,dt){
 const moving=p.dash>0,ang=moving?p.slideYaw:c.yaw
 const speed=moving?14.75:5.8,mag=Math.max(1,Math.hypot(c.x,c.z)),u=moving?0:c.x/mag,v=moving?1:c.z/mag
 p.vx=mix(p.vx,(u*C(ang)+v*S(ang))*speed,clamp(dt*(moving?30:17),0,1))
 p.vz=mix(p.vz,(u*S(ang)-v*C(ang))*speed,clamp(dt*(moving?30:17),0,1))
 const open=g.openUntil>g.time
 let X=p.x+p.vx*dt,Z=p.z+p.vz*dt
 if(free(g.map,X,p.z,.326,open)&&Math.abs(level(X,p.z,g.time)-level(p.x,p.z,g.time))<.42)p.x=X
 else p.vx=0
 if(free(g.map,p.x,Z,.326,open))p.z=Z
 else p.vz=0
 p.dash=Math.max(0,p.dash-dt);p.y=level(p.x,p.z,g.time)
}
export function control(g,p,c,dt=DT,predict=false){
 if(!active(g,p))return
 p.yaw=c.yaw;p.pitch=c.pitch
 const mask=c.dash+2*c.skill+4*c.use+8*c.tone
 if(!predict&&!p.riding){
  if(c.dash&&!(p.last&1))tool(g,p)
  if(c.skill&&!(p.last&2))deploy(g,p)
  if(c.use&&!(p.last&4)||c.tone&&c.tone!==p.last>>3)use(g,p,c.tone)
  p.last=mask
 }
 if(p.riding){
  const r=p.riding,k=clamp((g.time-r.t)/1.08,0,1),e=smooth(k)
  p.x=mix(r.x,r.a,e);p.z=mix(r.z,r.b,e);p.y=mix(r.y,level(r.a,r.b,g.time),e)+1.16*S(P*k);p.vx=0;p.vz=0
  if(k>=1)p.riding=null
 }else{
  transit(g,p,c,dt)
  if(!predict&&c.fire&&p.shot<=g.time)emit(g,p)
 }
}
function bot(g,p){
 const id=p.id,t=g.time,h=id*43.87,k=p.ai||(p.ai={next:0,c:blank(),spot:0,j:-1})
 if(t>=k.next){
  k.next=t+.155+.075*(1+S(t+h));let enemy=null,best=28
  for(const q of g.players){
   if(!active(g,q)||p.team===q.team||q.guard>t)continue
   const d=dist(p,q)
   if(g.mode===0&&Math.abs(p.z)>10.9&&d>12)continue
   if(g.mode===3&&d>19.8)continue
   if(d<best&&clear(g.map,p,q)){enemy=q;best=d}
  }
  if(k.j!==(enemy?.id??-1)){k.j=enemy?.id??-1;k.spot=t+.28+.28*(.5+.5*S(h+t))}
  k.wander=.9*S(t*.87+h)
 }
 const enemy=g.players[k.j]
 let point=destination(g,p),x=point.x+1.57*S(h+1.1)+k.wander*.29,z=point.z+(p.team?-.93:.93)+C(h+t*.8)*.69
 // Routes to the two decks meet a flat landing at either end.
 if(g.mode===0){
  const escort=id>1&&g.owner!==p.team&&S(t*.165+Math.floor(id/2)*2.317+p.team*1.7)>-.115
  if(escort&&Math.abs(p.x-point.x)<=3.09)z=(p.team?-1:1)*(5.4+1.4*C(t*.85+h))
  if(Math.abs(p.x-point.x)>3.09){
   const side=Math.abs(p.z)>.18?Math.sign(p.z):(p.team?-1:1)
   if(Math.abs(p.z)<11.51){x=p.x;z=side*12.46}
   else {x=point.x;z=side*12.31}
  }else if(Math.abs(p.z)>6.4){x=point.x+.7*S(h);z=point.z}
 }
 if(g.mode===1){
  const spots=[[4,0],[-24,1],[23,3],[10,-14],[-21,11],[3,8],[-4,-3],[34,-4]]
  if(!k.patrol||dist(p,k.patrol)<3||k.nextPatrol<t){
   const dest=spots[(id*3+Math.floor(t/10)+p.downs*3)%spots.length]
   k.patrol={x:dest[0],z:dest[1]};k.nextPatrol=t+14
  }
  const pt=enemy?.hp>0?enemy:k.patrol
  if(enemy?.hp>0&&dist(p,enemy)<12){
   const a=bearing(p,enemy)
   x=p.x+C(a)*k.wander*2.2;z=p.z+S(a)*k.wander*2.2
  }else{
   const next=way(g.map,p,pt,k,t)
   x=next.x;z=next.z
  }
 }
 if(g.mode===2){
  let flag=g.flags[p.kit.base]
  if(flag.team===p.team&&!flag.contested&&id%4>=2){
   flag=near(g.flags.filter(v=>v.team!==p.team||v.contested),p,1e4)||flag
  }
  const r=flag===g.flags[1]?1.4:3.34
  let pt={x:flag.x+r*S(h+.25*S(t*.62)),z:flag.z+r*C(h+.22*C(t*.62))}
  if(!free(g.map,pt.x,pt.z,.4))pt=flag
  const next=way(g.map,p,pt,k,t)
  x=next.x;z=next.z
 }
 if(g.mode===3){
  const water=tide(t),R=Math.hypot(p.x,p.z),outward=R>water.next*.83
  if(!k.mark||dist(k.mark,p)<3.71||t>k.think){
   const r=Math.max(6,water.next*(.51+.38*(.5+.5*S(h*.21+t*.12))))
   const a=Math.atan2(p.z,p.x)+.273*S(h+.138*t)
   let aim={x:r*C(a),z:r*S(a)}
   if(water.next<35)aim={x:id%2?4:-4,z:5*S(h+t)}
   const item=nearestCase(g,p,33)
   if(item&&!outward&&!p.repair&&R<water.r-20)aim=item
   if(!free(g.map,aim.x,aim.z,.58))aim={x:4,z:0}
   k.mark={x:aim.x,z:aim.z};k.think=t+5.1+.23*(id%7)
  }
  let mark=k.mark
  if(enemy?.hp>0&&R<water.r-7){
   if(dist(p,enemy)>8.1)mark=enemy
   else mark={x:p.x+1.78*S(t+h),z:p.z+1.82*C(t+h)}
  }
  const next=way(g.map,p,mark,k,t)
  x=next.x;z=next.z
  if(p.hp<57&&p.repair){p.repair--;p.hp=Math.min(100,p.hp+39)}
  if(g.k%14===id%14&&nearestCase(g,p,2.24))loot(g,p,1)
 }
 const aim=enemy?.hp>0?enemy:null,d=Math.hypot(x-p.x,z-p.z)
 let yaw=d>.29?Math.atan2(x-p.x,p.z-z):p.yaw
 let pitch=0,fire=0
 if(aim){
  const D=dist(p,aim)
  yaw=bearing(p,aim)+.089*S(t*3.4+h)+.066*C(t*1.8+h)
  pitch=Math.atan2(aim.y-p.y-.22,D)+.043*S(t*3.9+h)
  fire=t>k.spot&&Math.abs(wrap(yaw-p.yaw))<.235&&S(t*3.37+h)>.39?1:0
 }
 yaw=p.yaw+clamp(wrap(yaw-p.yaw),-.197,.197)
 const mag=d<.24?0:Math.min(p.downs&&Math.abs(p.z)>11?.80:1,d*.94)/d
 const vx=(x-p.x)*mag,vz=(z-p.z)*mag
 const dash=!p.kit.move&&moveOption(g,p)&&Math.abs(p.x-point.x)<2.21&&Math.abs(p.z)>10.7&&id%3===1?1:0
 return {x:vx*C(yaw)+vz*S(yaw),z:vx*S(yaw)-vz*C(yaw),yaw:wrap(yaw),pitch,fire,dash,skill:g.cycle!==p.used&&t%72>6+(h%13)&&id%3===0?1:0,use:g.items.length&&near(g.items,p,2.1)?1:0,tone:0}
}
export function occupancy(g,pt,r){
 const counts=[0,0]
 for(const p of g.players)if(active(g,p)&&!p.riding&&dist(p,pt)<=r)counts[p.team]++
 const contested=!!(counts[0]&&counts[1]),owner=contested?-1:counts[0]?0:counts[1]?1:-1
 return {owner,contested,counts}
}
export function objectives(g,dt=DT){
 const spec=g.map.spec
 if(g.mode===3){
  const water=tide(g.time)
  for(const p of g.players){
   if(p.out||!p.hp)continue
   const d=Math.hypot(p.x,p.z)
   p.tide=clamp(p.tide+(d>water.r?-9:15)*dt,0,100)
   if(water.final&&d<8.1&&Math.abs(Math.abs(p.x)-4)<3.28)p.banks+=dt
   if(p.tide<=0)fall(g,p,null)
  }
  const left=g.players.filter(p=>p.hp>0&&!p.out)
  if(left.length===1)finish(g,left[0].id,'last')
  if(!left.length)finish(g,-1,'tie')
  if(g.time>=540&&left.length>1){
   left.sort((a,b)=>b.banks-a.banks)
   finish(g,left[0].banks===left[1].banks?-1:left[0].id,'platform')
  }
  return
 }
 if(g.mode===0){
  const pt=target(g),{owner,contested}=occupancy(g,pt,2.89)
  if(owner!==g.owner||owner<0)g.hold=0
  g.owner=owner;g.contested=contested
  if(owner>=0)g.hold+=dt
  if(g.hold>=8-1e-5){
   for(const p of g.players)if(active(g,p)&&p.team===owner&&dist(p,pt)<=2.89)p.banks++
   g.score[owner]++;event(g,'bank',{team:owner})
   g.relay=1-g.relay;g.hold=0;g.owner=-1
  }
 }
 if(g.mode===2){
  const owned=[0,0]
  for(let i=0;i<3;i++){
   const f=g.flags[i],{owner,contested}=occupancy(g,f,i===1?2.92:6.04)
   f.contested=contested
   if(owner!==f.who||owner===f.team||owner<0)f.hold=0
   f.who=owner
   if(owner!==f.team&&owner>=0)f.hold+=dt
   if(f.hold>=5-1e-6){
    f.team=owner;f.hold=0
    for(const p of g.players)if(active(g,p)&&p.team===owner&&dist(p,f)<=(i===1?2.92:6.04))p.banks++
    event(g,'flag',{team:owner,id:i})
   }
   if(f.team>=0&&!f.contested){
    owned[f.team]++
    if(g.k%180===0&&!g.overtime)g.score[f.team]++
   }
  }
  if(g.overtime&&Math.max(...owned)>=2)finish(g,owned[0]>owned[1]?0:1,'flags')
 }
 if(g.mode<3){
  const [a,b]=g.score
  if(Math.max(a,b)>=spec.goal||g.time>=spec.max){
   if(a!==b)finish(g,a>b?0:1,Math.max(a,b)>=spec.goal?'target':'clock')
   else g.overtime=true
  }
 }
}
function avoid(g){
 for(let i=0;i<g.players.length-1;i++){
  const a=g.players[i];if(!active(g,a)||a.riding)continue
  for(let j=i+1;j<g.players.length;j++){
   const b=g.players[j];if(!active(g,b)||b.riding)continue
   const d=dist(a,b);if(d>.655||Math.abs(a.y-b.y)>.43)continue
   const t=(.662-d)*.425/(d||1),dx=d?(a.x-b.x)*t:.08,dz=d?(a.z-b.z)*t:.05
   for(const p of [a,b]){
    const s=p===a?1:-1,x=p.x+dx*s,z=p.z+dz*s
    if(free(g.map,x,z,.326,g.openUntil>g.time)&&Math.abs(p.y-level(x,z,g.time))<.25){p.x=x;p.z=z;p.y=level(x,z,g.time)}
   }
  }
 }
}
export function tick(g,controls={}){
 if(g.end)return
 g.k++;g.time=g.k*DT
 const t=g.time
 if(t>=72*(g.cycle+1)){
  g.cycle++;g.console=[0,0];event(g,'change',{})
  for(const p of g.players)p.pocket=p.kit.perk?Math.min(1,p.pocket):0
 }else if(g.k%(72*30)===60*30)event(g,'warn',{})
 g.flashes=g.flashes.filter(f=>t-f.t<.168)
 g.items=g.items.filter(a=>t<a.until)
 g.spools=g.spools.filter(a=>t<a.until)
 g.drones=g.drones.filter(d=>{
  if(t-d.t<5)return true
  g.items.push({x:d.a,z:d.b,until:t+19});g.players[d.id].gifts++;event(g,'drop',{id:d.id})
  return false
 })
 // Rotate priority on every clock step, including the offline match.
 for(let i=0;i<g.players.length;i++){
  const p=g.players[(i+g.k)%g.players.length]
  if(p.out)continue
  if(p.hp<=0){if(p.until<=t){spawn(g,p);event(g,'back',{id:p.id})}else continue}
  if(g.mode!==3&&t-p.hit>4)p.hp=Math.min(100,p.hp+DT*13)
  if(!p.riding&&g.openUntil<=t&&Math.abs(p.x)<.71&&Math.abs(p.z)<6.4)p.x=p.x<0?-1.21:1.21
  const c=p.bot?bot(g,p):controls[p.id]||{...blank(),yaw:p.yaw,pitch:p.pitch}
  control(g,p,c)
 }
 avoid(g);objectives(g)
}
