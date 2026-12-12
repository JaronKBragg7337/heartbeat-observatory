// Shared, fixed-step race model. Distances in metres, speed in metres/second.
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mod=(x,n)=>(x%n+n)%n, mix=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
const models=[
 // name, class, kg, peak, launch, lateral grip, oversteer, dimensions, wheel radius
 ['Vesper R6','Sport coupe',1380,78,10.4,1.47,1.03,4.55,1.99,1.26,.357],
 ['Orra Flux','Hot hatch',1140,65,9.6,1.36,.66,4.03,1.81,1.49,.327],
 ['Bront V8','Muscle',1780,83,10.7,1.22,1.46,4.91,2.01,1.38,.366],
 ['Kairo RS','Rally',1260,71,10,1.45,.8,4.28,1.87,1.47,.35],
 ['Strata TX','Pickup',2120,68,8.1,1.16,1.24,5.28,2.1,1.79,.409],
 ['Nival X1','Open wheel',780,91,13.2,1.8,1.12,4.95,2,1.01,.368]
].map(([name,type,mass,top,power,grip,slide,len,w,h,r])=>({name,type,mass,top,power,grip,slide,len,w,h,r}));
const paint=[0xff5a12,0xeeeeda,0x17a6ed,0xdb1434,0x9be550,0x8d72f5,0x272c37,0xf9bb16];
const tracks=[
 ['Suncrest Oval','High desert','Clear',3],
 ['Skyline Eight','Alpine pass','Clear',3],
 ['Port Meridian','Docklands','Night rain',3],
 ['Copper Ridge','Canyon road','Sunset',3]
];
const names=['Echo','Flash','Puma','Nova','Finch','Pixel','Wolf','Lynx','Dash','Comet','Blaze','Otter','Fox','Ace','Storm','Jet'];
function driver(){return names[Math.random()*16|0]+' '+(10+(Math.random()*90|0))}
const cache=[];
function track(id){
 if(cache[id])return cache[id];
 const pts=[],R=104,S=308,L=S*2+TAU*R;let d=0;
 for(let i=0;i<=2400;i++){
  let t=i*TAU/2400,x,y=0,z;
  if(id===0){
   let a=mod(L*i/2400+S*.57,L),b=(a-S)/R,c=a-S-Math.PI*R,e=(c-S)/R;
   if(a<S){x=R;z=S/2-a}
   else if(c<0){x=R*Math.cos(b);z=-S/2-R*Math.sin(b)}
   else if(c<S){x=-R;z=-S/2+c}
   else{x=-R*Math.cos(e);z=S/2+R*Math.sin(e)}
  }else if(id===1){
   x=262*Math.sin(t);z=-117*Math.sin(2*t); y=12.5*Math.pow((1+Math.cos(t))/2,9)
  }else if(id===2){
   x=178*Math.cos(t)+34*Math.cos(3*t+.65);z=-235*Math.sin(t)+20*Math.sin(2*t)
  }else{
   x=189*Math.cos(t)+36*Math.sin(3*t);z=-250*Math.sin(t)-54*Math.cos(2*t);y=11+10*Math.sin(2*t+.7)
  }
  if(i)d+=Math.hypot(x-pts[i-1].x,z-pts[i-1].z);
  pts.push({x,y,z,d})
 }
 function at(s){
  s=mod(s,d);let a=0,b=2400;
  while(b-a>1){let m=(a+b)>>1;if(pts[m].d<=s)a=m;else b=m}
  let p=pts[a],q=pts[b],t=(s-p.d)/(q.d-p.d);
  return {x:mix(p.x,q.x,t),z:mix(p.z,q.z,t),y:mix(p.y,q.y,t)}
 }
 const n=Math.ceil(d),step=d/n,table=[];
 for(let i=0;i<n;i++){
  let s=i*step,p=at(s),a=at(s-3),b=at(s+3);
  p.rx=(a.z-b.z)/6;p.rz=(b.x-a.x)/6;p.grade=(b.y-a.y)/6;
  let u=at(s-8),v=at(s+8);
  p.k=((v.x+u.x-2*p.x)*p.rx+(v.z+u.z-2*p.z)*p.rz)/64;
  table.push(p)
 }
 function pos(s,l=0){
  let f=mod(s,d)/step,i=Math.floor(f),a=table[i%n],b=table[(i+1)%n],t=f-i;
  let rx=mix(a.rx,b.rx,t),rz=mix(a.rz,b.rz,t);
  return {x:mix(a.x,b.x,t)+rx*l,z:mix(a.z,b.z,t)+rz*l,y:mix(a.y,b.y,t),yaw:Math.atan2(-rz,rx),grade:mix(a.grade,b.grade,t),k:a.k}
 }
 return cache[id]={id,len:d,pos,sample:s=>table[Math.round(mod(s,d)/step)%n],wet:id===2};
}
const empty=()=>({front:0,rear:0,left:0,right:0,engine:0,radiator:0,wing:0,suspension:0});
function car(i,m,color,up=[0,0,0]){
 return {i,m,color,up,name:names[i],s:-6-Math.floor(i/2)*8.6,l:i%2?2:-2,v:0,vl:0,steer:0,yaw:0,roll:0,pitch:0,slip:0,fuel:100,tires:100,temp:74,dmg:empty(),flat:0,missing:0,lap:0,last:0,best:0,lapStart:0,done:0,pit:0,plan:0,service:0,stops:0,brake:0,hit:0,flash:0,mistake:0,boost:0,spin:0}
}
function setup(id=0,laps=3,m=0,color=0,up,trial=false,skill=1){
 const cars=Array.from({length:trial?1:8},(_,i)=>car(i,[1,3,4,0,2,5,3,1][i],[2,7,4,0,5,1,3,6][i]));
 let me=trial?0:3;cars[me]=car(me,m,color,up);
 return {id,laps,skill,trial,cars,time:-3.25,debris:[],crew:null,serial:0,me,finish:0,events:[]}
}
function stats(c){
 let a=models[c.m];return {power:a.power*(1+c.up[0]*.059),top:a.top*(1+c.up[0]*.036),grip:a.grip*(1+c.up[1]*.055),brakes:13.6*(1+c.up[2]*.088)*Math.sqrt(1400/a.mass)}
}
function limits(c,tr){
 let a=stats(c),wear=.62+.38*Math.min(c.tires/64,1),dam=c.dmg,edge=Math.abs(c.l);
 let ground=edge>8.7&&c.pit<2?(c.m===3?.82:.52):edge>7.45&&c.pit<2?.83:1;
 return a.grip*9.81*wear*ground*(tr.wet?(c.m===3?.85:.71):1)*(c.flat?.56:1)*(1-.24*dam.suspension-.14*dam.wing)*(c.missing?.54:1)
}
function target(c,tr,g){
 let speed=110;
 for(let j=0;j<=190;j+=10){
  let k=Math.abs(tr.sample(c.s+j).k);
  speed=Math.min(speed,Math.sqrt(g/(k+.00013)+Math.max(0,j-10)*Math.min(21,g*1.6)))
 }
 return speed
}
function order(w){return w.cars.slice().sort((a,b)=>a.done&&b.done?a.done-b.done:a.done?-1:b.done?1:b.s-a.s)}
function delta(a,b,len){return mod(a-b+len*.5,len)-len*.5}
function ai(w,c,tr,g,dt){
 let dist=w.laps*tr.len-c.s,phase=mod(c.s+130,tr.len)-130;
 if(!c.pit&&dist>230&&((phase<0&&c.fuel<tr.len*(.024+c.i*.00069)+5)||c.tires<26||c.flat||c.missing||c.temp>111||c.dmg.engine>.49))c.pit=1;
 if(c.v<.2&&(c.fuel<=0||c.missing||c.temp>=131||c.flat)&&c.pit<2)c.stuck=(c.stuck||0)+dt;
 else c.stuck=0;
 if(c.stuck>3){recover(c,tr);return {gas:0,brake:1,steer:0}}
 let ahead=tr.sample(c.s+c.v*.43+9).k,far=tr.sample(c.s+c.v*1.9+20).k;
 let line=clamp((ahead*1.65-far)*245,-4.4,4.4)+(c.i%3-1)*.64;
 let pace=(.867+.077*Math.sin(c.i*12+1.2))*w.skill,goal=target(c,tr,g)*pace;
 if(c.mistake>0){line+=3.4;goal*=1.18;c.mistake-=dt}
 else if(Math.random()<dt*.016)c.mistake=1.15;
 if(w.crew&&Math.abs(delta(w.crew.s,c.s,tr.len))<80)goal=Math.min(goal,32);
 for(let b of w.cars){
  if(c===b||b.pit>=2||b.done)continue;
  let ds=delta(b.s,c.s,tr.len),gap=b.l-c.l;
  if(ds>0&&ds<26&&Math.abs(gap)<3.4){
   let sign=Math.abs(b.l)>3?-Math.sign(b.l):gap>.2?-1:gap<-.2?1:c.i%2?1:-1;
   line=b.l+sign*3.3;if(ds<10&&Math.abs(gap)<2.16)goal=Math.min(goal,b.v*.92)
  }else if(Math.abs(ds)<6&&Math.abs(gap)<2.75)line=c.l-Math.sign(gap)*1.2;
  else if(ds< -7&&ds> -19&&b.v>c.v&&c.i%2)line=mix(line,b.l,.33)
 }
 for(let b of w.debris){let ds=delta(b.s,c.s,tr.len);if(ds>5&&ds<33&&Math.abs(c.l-b.l)<2.5&&c.i%3)line=b.l+(b.l>0?-3:3)}
 line=clamp(line,-6.1,6.1);
 return {gas:clamp((goal-c.v)*.44,0,1)*clamp(.81+.19*Math.sin(c.i*45+1)+.07*w.skill,.65,1),brake:clamp((c.v-goal)*.28,0,1),steer:clamp(((line-c.l)*1.42-c.vl*.72)/6,-1,1)}
}
function event(w,c,msg){w.events.push([c.i,msg,w.time]);if(w.events.length>6)w.events.shift()}
function drop(w,c,kind,side=0){
 if(w.debris.length>=24)return;
 w.debris.push({id:++w.serial,kind,s:c.s-2,l:c.l+side*.88,h:.65,vs:c.v*.42,vl:side*2.6,vy:kind==='tire'?5:2,age:0,owner:c.i})
}
function hit(w,c,part,force,side){
 let d=c.dmg,before=d[part],x=force*(1-.07*c.up[2]);
 let add=(p,v)=>d[p]=clamp(d[p]+v,0,1);
 add(part,x);c.hit=.38;c.flash=.23;
 if(part==='front'){add('engine',x*.49);add('radiator',x*.88)}
 if(part==='rear'){add('wing',x*.86);if(c.m===5||c.m===0)add('engine',x*.24)}
 if(part==='left'||part==='right'){
  add('suspension',x*.64);
  if(d[part]>.78&&!c.missing){drop(w,c,'tire',side);c.missing=side}
  else if(d[part]>.51)c.flat=side
 }
 if(before<.48&&d[part]>=.48&&['rear','front'].includes(part))drop(w,c,'bumper',side);
 if(part==='rear'&&before<.82&&d.rear>=.82)drop(w,c,'wing');
 if(x>.092)drop(w,c,'shard',side);
 if(x>.045)event(w,c,part.toUpperCase()+' IMPACT')
}
function recover(c,tr){
 if(c.pit>=2||c.done)return;
 let dist=mod(c.s+38,tr.len);
 c.returnTo=c.s;c.s=-38+Math.floor((c.s+38)/tr.len)*tr.len;c.l=12;c.pit=2;c.plan=0;c.v=c.vl=0;c.stuck=0;c.tow=8+Math.min(dist,tr.len-dist)/55;c.invalid=true
}
function pit(w,c,p,dt){
 // 0 full service, 1 splash, 2 tyres, 3 repairs
 if(c.pit===1&&p>=-122&&p< -75){c.pit=2;c.l=Math.min(c.l,9);c.entry=c.l}
 if(c.pit<2)return;
 let box=-32+c.i*8;
 if(c.tow>0){c.tow-=dt;return {gas:0,brake:1,steer:0}}
 if(c.pit===2&&p>=box-.001){
  c.pit=3;c.v=c.vl=0;c.s-=p-box;c.l=12;
  let cost=Object.values(c.dmg).reduce((a,b)=>a+b,0)*1.35+(c.missing?3:0)+(c.flat?1:0);
  c.service=1.2+([Math.max(2.6,(100-c.fuel)*.052)+cost,(100-c.fuel)*.052,2.6,cost][c.plan]);c.duration=c.service
 }
 if(c.pit===3){
  c.service-=dt;
  if(c.service<=0){
   if(!c.plan||c.plan===1)c.fuel=100;
   if(!c.plan||c.plan===2||c.plan===3){c.flat=c.missing=0;if(c.plan!==3)c.tires=100}
   if(!c.plan||c.plan===3){c.dmg=empty();c.temp=76}
   c.pit=4;c.stops++;c.plan=0
  }
  return {gas:0,brake:1,steer:0}
 }
 if(p>120&&c.pit===4){
  c.pit=0;
  if(c.returnTo!=null){c.s=Math.max(c.s,c.returnTo);c.returnTo=null;c.l=5;c.v=8}
  return
 }
 let v=c.pit===2?clamp((box-p)*1.7,3,19):20;
 c.v=Math.min(c.v,v+2);let l=p>60?12-(p-60)*.15:p< -78?mix(c.entry??12,12,clamp((p+122)/44,0,1)):12;
 c.l=mix(c.l,l,Math.min(1,dt*2.9));c.vl=0;
 return {gas:c.v<v?1:0,brake:c.v>v?1:0,steer:0}
}
function drive(w,c,tr,input,dt){
 let road=tr.sample(c.s),a=models[c.m],st=stats(c),g=limits(c,tr),d=c.dmg;
 let p=mod(c.s+tr.len/2,tr.len)-tr.len/2;
 let u=pit(w,c,p,dt)||(!input||c.done?ai(w,c,tr,g,dt):input);
 let gas=u.gas,brake=u.brake,assist=u.assist;
 if(assist&&c.pit<2){
  let limit=target(c,tr,g)*.925;
  if(c.v>limit){gas=0;brake=Math.max(brake,clamp((c.v-limit)*.35,0,1))}
 }
 let lane=c.pit>=2,off=Math.abs(c.l)>8.7&&!lane,curb=Math.abs(c.l)>7.45&&!off&&!lane;
 let v=c.v;c.hit=Math.max(0,c.hit-dt);c.flash=Math.max(0,c.flash-dt);
 let steer=clamp(u.steer||0,-1,1);
 c.steer=mix(c.steer,steer,Math.min(1,dt*(7+1300/a.mass)));
 let throttle=c.fuel>0&&c.temp<133&&!c.missing?gas:0;
 if(lane)throttle=u.gas;
 c.brake=brake;
 let drag=.21+.00056*v*v+(off?4:0)+(c.flat?2.8:0)+(c.missing?10:0)+(c.fuel<=0?4:0);
 let top=st.top*(1-d.engine*.32)*(1-d.front*.05);
 let pull=st.power*(1-.6*d.engine)*Math.max(.15,1-.58*v/top)*clamp((top-v)/9,0,1)*(c.temp>112?.58:1);
 let acc=Math.min(pull,g*1.08)*throttle-brake*Math.min(st.brakes,g*1.29)-drag-9.81*road.grade;
 if(lane)acc=u.gas*7-u.brake*13;
 if(!lane&&v<.23&&(!throttle||brake))acc=Math.min(0,acc);
 c.v=clamp(v+acc*dt,0,top+2);if(c.pit===3||c.tow>0)c.v=0;
 let need=road.k*v*v,avail=g*(1-.29*brake-.12*throttle*a.slide);
 let aim=c.steer*clamp(v*.46,0,9.6)+(d.right-d.left)*2.7+c.flat*1.6;
 let lateral=(aim-c.vl)*(2.8*1400/a.mass)**.8;
 let demand=need+lateral;
 let oversteer=Math.max(0,Math.abs(need)/avail-.91)*throttle*a.slide;
 let slide=clamp((Math.abs(demand)/avail-.84)*.59+oversteer*.27,0,1)*Math.min(1,v/15);
 c.slip=mix(c.slip,slide,dt*5);
 if(!lane){
  c.vl+=dt*(clamp(demand,-avail,avail)-need-c.vl*.36-Math.sign(need)*Math.min(4,oversteer*3.2));
  c.vl=clamp(c.vl,-Math.min(15,v*.55),Math.min(15,v*.55));c.l+=c.vl*dt;
  if(Math.abs(c.l)>10.5){
   let sign=Math.sign(c.l),f=Math.abs(c.vl)+v*.068;
   if(!c.hit&&v>2){hit(w,c,sign<0?'left':'right',f*.027,sign);if(f>6)hit(w,c,'front',f*.024,sign);c.v*=.75}
   c.l=sign*10.49;c.vl=-sign*Math.max(1.5,Math.abs(c.vl)*.38)
  }
 }
 c.yaw=mix(c.yaw,Math.atan2(-c.vl,Math.max(8,v))-c.slip*a.slide*.235*Math.sign(demand),dt*6);
 c.roll=mix(c.roll,clamp((need+lateral)*.005,-.105,.105)*(a.h/1.3),dt*5);
 c.pitch=mix(c.pitch,clamp(acc*.006,-.09,.06)*Math.min(v,1),dt*6);
 if(!lane&&c.slip>.22)c.v*=1-.042*dt*c.slip;
 let ds=c.v*dt/clamp(1-road.k*c.l,.78,1.25);
 c.s+=ds;c.spin+=ds/a.r;
 let burn=(.0168+.0092*throttle+.000045*v)*Math.pow(a.mass/1380,.23);
 c.fuel=Math.max(0,c.fuel-ds*burn);
 c.tires=Math.max(0,c.tires-ds*(.0105+.028*c.slip+.016*brake+.008*Number(curb)+.004*Math.abs(need)/14)*(1-.07*c.up[1]));
 c.temp+=dt*((76+throttle*13+d.radiator*80-c.temp)*.087);
 if(c.temp>=131&&!lane){c.temp=134;c.v=Math.max(0,c.v-3*dt)}
 if(c.done&&w.time>c.done+4){c.v=0;c.vl=0;return}
 let lap=Math.floor(c.s/tr.len);
 if(lap>c.lap&&!c.done){
  c.last=w.time-c.lapStart;
  if(!c.invalid)c.best=c.best?Math.min(c.last,c.best):c.last;
  c.invalid=false;c.lapStart=w.time;c.lap=lap;
  if(lap>=w.laps&&!c.done){c.done=w.time;if(!w.finish)w.finish=w.time}
 }
}
function collisions(w,tr){
 for(let a of w.cars)for(let b of w.cars){
  if(a.i>=b.i||a.pit>=2||b.pit>=2||a.done||b.done)continue;
  let ds=delta(b.s,a.s,tr.len),dl=b.l-a.l,m=models[a.m],n=models[b.m],x=(m.w+n.w)*.49-Math.abs(dl),z=(m.len+n.len)*.49-Math.abs(ds);
  if(x<=0||z<=0)continue;
  let ratio=n.mass/(m.mass+n.mass),side=Math.sign(dl)||1,dir=Math.sign(ds)||1;
  if(z<x){
   let dif=Math.max(0,(a.v-b.v)*dir);a.s-=z*dir*ratio;b.s+=z*dir*(1-ratio);
   a.v=Math.max(0,a.v-dir*dif*ratio*1.23);b.v=Math.max(0,b.v+dir*dif*(1-ratio)*1.23);
   if(!a.hit&&!b.hit&&dif>.35){hit(w,a,dir>0?'front':'rear',(.02+dif*.021)*ratio*2,side);hit(w,b,dir>0?'rear':'front',(.02+dif*.021)*(1-ratio)*2,-side)}
  }else{
   let dif=Math.max(0,(a.vl-b.vl)*side);
   a.l-=x*side*ratio;b.l+=x*side*(1-ratio);a.vl-=side*dif*ratio*1.35;b.vl+=side*dif*(1-ratio)*1.35;
   if(!a.hit&&!b.hit&&dif>.45){hit(w,a,side>0?'right':'left',.017+dif*.038*ratio,side);hit(w,b,side>0?'left':'right',.017+dif*.038*(1-ratio),-side)}
  }
 }
}
function debris(w,tr,dt){
 for(let b of w.debris){
  b.age+=dt;b.vy-=dt*12;b.h+=dt*b.vy;
  if(b.h<0){b.h=0;b.vy*=(b.kind==='tire'?-.61:-.2);b.vs*=.75;b.vl*=.8}
  b.s+=dt*b.vs;b.l=clamp(b.l+dt*b.vl,-10,10);
  for(let c of w.cars){
   if(c.pit>=2||b.age<.4||c.hit||c.v<1||Math.abs(delta(c.s,b.s,tr.len))>2||Math.abs(c.l-b.l)>1.25||b.h>1.3)continue;
   let side=c.l>b.l?-1:1,f=c.v/90;
   if(b.kind==='tire'){b.vy=3+f*5;b.vs=c.v*.6;c.vl-=side*6*f;hit(w,c,'front',.38*f,side)}
   else if(b.kind==='shard'){if(c.v>17)c.flat=side;hit(w,c,side<0?'left':'right',f*.13,side)}
   else {c.v*=1-.21*f;hit(w,c,'front',f*.28,side);c.dmg.suspension=clamp(c.dmg.suspension+f*.3,0,1)}
   b.vl=side*3;b.age=0;event(w,c,b.kind==='shard'&&c.flat?'PUNCTURE':'DEBRIS HIT')
  }
 }
 if(!w.crew&&w.debris.length){let b=w.debris[0];w.crew={id:b.id,s:b.s-48,l:b.l>0?10:-10,work:0}}
 if(w.crew){
  let a=w.crew,b=w.debris[0],d=Math.hypot(b.s-a.s,b.l-a.l);
  if(d>1){a.s+=(b.s-a.s)/d*dt*5.8;a.l+=(b.l-a.l)/d*dt*5.8}
  else if((a.work+=dt)>2.1){w.debris.shift();w.crew=null}
 }
}
function step(w,inputs,dt=1/60){
 w.time+=dt;if(w.time<0)return;let tr=track(w.id);
 for(let c of w.cars)drive(w,c,tr,inputs[c.i],dt);
 collisions(w,tr);debris(w,tr,dt)
}
function command(w,i,action,plan=0){
 let c=w.cars[i];if(!c||c.done||c.pit>=2||!Number.isInteger(plan)||plan<0||plan>3)return;
 if(action==='pit'){c.pit=c.pit?0:1;c.plan=plan|0}
 if(action==='tow'&&w.time>0)recover(c,track(w.id))
}
// Stable wire format shared by the browser and server. Send car numbers once per
// snapshot without repeating every property name for each seat.
const fields=Object.keys(car(0,0,0)).filter(k=>k!=='dmg').concat(['entry','tow','invalid','returnTo','duration','stuck']);
const parts=Object.keys(empty());
function pack(w){
 return {...w,cars:w.cars.map(c=>fields.map(k=>c[k]??null).concat(parts.map(k=>c.dmg[k])))}
}
function unpack(w){
 w.cars=w.cars.map(row=>{
  const c={dmg:{}};
  fields.forEach((k,i)=>{if(row[i]!=null)c[k]=row[i]});
  parts.forEach((k,i)=>c.dmg[k]=row[fields.length+i]);
  return c
 });
 return w
}
root.Grid={pack,unpack,models,paint,tracks,track,setup,step,command,driver,order,delta,clamp,mix,mod,stats,limits,target,empty,hit};
})(typeof module==='object'?module.exports:window);
