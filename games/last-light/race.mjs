import {circuit} from './events.mjs';
import {schedule,advanceService} from './service.mjs';
// Shared by the page and the authoritative room. No wall clock or random calls.
import {DT,clamp,pilot,spawn,stepCar,collide} from './physics.mjs';
import {offsetAt} from './road.mjs';

const {min,max,abs,sign,hypot,sin,cos,sqrt}=Math;
const mix=(a,b,t)=>a+(b-a)*clamp(t,0,1);
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const corners=['fl','fr','rl','rr'];
export const plans=['Full service','Fuel only','Fresh tires','Repairs'];
export const colors=[0x186396,0xe5921c,0xe1e1da,0x8e1217,0x116344,0x432268,0x32414c,0xc94c14];
export const names=['Finch','Nova','Echo','Lynx','Wolf','Puma','Ace','Dash'];
const intact=()=>({front:0,rear:0,left:0,right:0,engine:0,radiator:0,suspension:0,wing:0});
export function race(road,model,laps=circuit(road.data.id).laps){
  const cars=[6,0,1,2,3,4,5,7].map((slot,i)=>{
    const [s,l]=road.data.grid[slot];
    return {...spawn(road,model,s,l),i,lane:l,base:l,pace:[.84,.805,.823,.789,.817,.795,.809,.826][i],
      fuel:56,tires:100,temp:76,damage:intact(),flat:null,missing:null,parts:[],plan:-1,
      service:0,pit:'',stops:0,stuck:0,tow:0,recoveries:0,cool:0};
  });
  return {cars,time:0,finish:Array(8).fill(0),laps,serial:0,debris:[],crew:null,events:[]};
}
export function rank(w,i){
  const t=w.finish[i];
  return 1+w.cars.filter(b=>b.i!==i && (w.finish[b.i]?(!t||w.finish[b.i]<t):(!t&&b.s>w.cars[i].s))).length;
}
function event(w,c,text){
  w.events.push({i:c.i,text,until:w.time+2.2});
  if(w.events.length>12)w.events.shift();
}
function reposition(c,road,s,l,v=0){
  const p=road.sample(s,l);
  Object.assign(c,{s,l,x:p.x,y:p.y,z:p.z,heading:-p.yaw,rate:0,steer:0,forward:v,speed:v,
    vx:p.rz*v,vz:-p.rx*v,ax:0,ay:0,brake:0,gas:0,pitch:0,roll:0,heave:0,stuck:0});
  c.turf.fill(null);c.travel.fill(0);
}
function restore(c){
  c.damage=intact();c.temp=76;c.flat=c.missing=null;c.parts=[];c.impact=0;
}
// One rule for the pause action and the actual recovery, offline and live.
export function towSeconds(c){
  if(c.fuel<=0)return 24;
  return c.missing!==null||c.temp>125||c.damage.engine>.8?16:0;
}
export function order(w,road,i,op,value){
  const c=w.cars[i];
  if(!c||w.finish[i]||c.pit||c.tow)return;
  if(op==='pit' && Number.isInteger(value) && value>=-1 && value<plans.length)c.plan=value;
  if(op==='reset'){
    c.recoveries++;
    const tow=towSeconds(c);
    if(tow){c.tow=tow;c.brake=1;c.gas=c.speed=c.forward=c.vx=c.vz=0;c.turf.fill(null)}
    else rejoin(w,road,c);
  }
}
function rejoin(w,road,c){
  const lanes=[-3.8,0,3.8];
  const clearance=l=>min(100,...w.cars.filter(b=>b!==c&&!b.tow&&!w.finish[b.i])
    .map(b=>hypot(road.phase(b.s-c.s),2.5*(b.l-l))));
  const lane=lanes.sort((a,b)=>clearance(b)-clearance(a))[0];
  reposition(c,road,c.s,lane);c.lane=lane;
}
function drop(w,c,kind,part,side=0){
  if(part)c.parts.push(part);
  if(w.debris.length>=24)return;
  w.debris.push({id:++w.serial,owner:c.i,kind,part,s:c.s+(part==='bumper_f'?2:-2),l:c.l+side*.8,
    h:.5,vy:kind==='tire'?5:2,vs:min(24,c.speed*.44),vl:side*2.9,spin:0,age:0});
}
// Body impulses in physics.mjs already damaged the contacted panel. Propagate
// only this tick's increment to the hardware behind it.
function consequences(w,c,before){
  const d=c.damage,front=max(0,d.front-before.front),rear=max(0,d.rear-before.rear);
  const side=d.left>before.left?-1:d.right>before.right?1:0;
  const amount=side<0?d.left-before.left:side>0?d.right-before.right:0;
  d.engine=min(1,d.engine+front*.55+rear*.18);
  d.radiator=min(1,d.radiator+front*.98);
  d.suspension=min(1,d.suspension+amount*.82);
  if(c.model.wing||c.model.id==='formula')d.wing=min(1,d.wing+rear);
  if(front>0 && d.front>=.48&&!c.parts.includes('bumper_f'))drop(w,c,'bumper','bumper_f');
  if(rear>0 && d.rear>=.48&&!c.parts.includes('bumper_r'))drop(w,c,'bumper','bumper_r');
  if(d.wing>.68&&!c.parts.includes('wing'))drop(w,c,'wing','wing');
  if(side){
    const wheel=(c.hitAxle==='rear'?2:0)+(side>0?1:0);
    const damage=side<0?d.left:d.right;
    if(damage>.77 && c.missing===null){
      c.missing=wheel;drop(w,c,'tire','wheel_'+corners[wheel],side);
    }else if(damage>.46 && c.flat===null)c.flat=wheel;
  }
  if(max(front,rear,amount)>.1){drop(w,c,'shard',null,side);event(w,c,side?'Suspension hit':front?'Radiator hit':'Rear impact')}
}
function sweep(w,road){
  for(const b of w.debris){
    b.age+=DT;b.vy-=11*DT;b.h+=b.vy*DT;b.s+=b.vs*DT;b.l=clamp(b.l+b.vl*DT,-9.7,9.7);
    b.spin+=DT*b.vs/(b.kind==='tire'?.36:1.6);
    if(b.h<0){
      b.h=0;b.vy=abs(b.vy)<.8?0:-b.vy*(b.kind==='tire'?.62:.17);
      b.vs*=.78;b.vl*=.72;
    }
    for(const c of w.cars){
      if(c.pit||c.tow||w.finish[c.i]||b.age<.38||c.cool||c.speed<2||b.h>1.25||
        abs(road.phase(b.s-c.s))>2.1||abs(b.l-c.l)>1.12)continue;
      const r=b.l>c.l?1:-1,v=clamp(c.speed/50,.04,1.45);
      if(b.kind==='shard'){
        if(c.speed>14)c.flat=r>0?1:0;
        event(w,c,c.flat!==null?'Puncture · Pit now':'Loose fragments');
      }else{
        const tire=b.kind==='tire',loss=v*(tire?.34:b.kind==='wing'?.13:.21);
        c.damage.front=min(1,c.damage.front+loss);
        c.damage.suspension=min(1,c.damage.suspension+loss*.7);
        c.vx*=1-loss*.58;c.vz*=1-loss*.58;c.rate-=r*loss*1.1;
        b.vy=tire?4+v*3:1;b.vs=c.speed*.36;
        event(w,c,tire?'Loose wheel hit':'Underbody hit');
      }
      b.vl=2*r;b.age=0;c.cool=.55;c.impact=.4;break;
    }
  }
  const target=w.debris[0];
  if(!target){w.crew=null;return}
  // Walk between nearby pieces, even across the finish line. Distant
  // incidents get a marshal from their own section of the oval.
  if(!w.crew||abs(road.phase(target.s-w.crew.s))>50)
    w.crew={id:target.id,s:target.s-20,l:target.l<0?-9.8:9.8,work:0};
  const a=w.crew,ds=road.phase(target.s-a.s),dl=target.l-a.l,dist=hypot(ds,dl);
  if(dist>.9){
    a.s+=ds/dist*DT*4.1;a.l+=dl/dist*DT*4.1;a.work=0;
  }else if((a.work+=DT)>1.9){
    w.debris.shift();
    if(w.debris.length){a.work=0;a.id=w.debris[0].id}
    else w.crew=null;
  }
}

function service(c){
  if(c.plan===0||c.plan===1)c.fuel=100;
  if(c.plan===0||c.plan===2){c.tires=100;c.flat=null;c.dirt.fill(0)}
  if(c.plan===0||c.plan===3)restore(c);
  c.stops++;c.job=null;c.plan=-1;c.pit='out';
}
// Pit control follows the service path and the assigned box, independent of
// racing-line steering. Stop short when another car is in the through lane.
function pit(w,road,c,u){
  const pit=road.data.pit,[box,l]=pit.boxes[c.i];
  if(c.pit==='service'){
    c.service=max(0,c.service-DT);c.brake=1;
    advanceService(c);
    if(!c.service)service(c);
    return;
  }
  const inbound=c.pit==='in';
  if(!inbound&&c.speed===0&&abs(u-box)<.01){
    for(const b of w.cars){
      if(b===c||!b.pit||b.pit==='service'||abs(b.l-c.l)<2.2)continue;
      const gap=road.phase(b.s-c.s);
      // Let through traffic pass before releasing a car from its box.
      if(gap<6&&gap>-(6+b.speed*1.45)){c.brake=1;return}
    }
  }
  let limit=u<-142?sqrt(pit.limit**2+16*(-142-u)):pit.limit;
  if(inbound)limit=min(limit,sqrt(max(0,18*(box-u))));
  let headroom=Infinity,entryOffset=null;
  for(const b of w.cars){
    if(b===c||b.tow||w.finish[b.i]||b.pit==='service')continue;
    if(!b.pit){
      // Through traffic can be between two arrivals. Let it clear the
      // shared approach before closing the space to the next pit car.
      const gap=road.phase(b.s-c.s);
      if(inbound&&u<-125&&gap>0&&gap<12&&b.forward>8&&abs(b.l-c.l)<2.8){
        limit=min(limit,max(0,b.forward+(gap-8)*2));
        if(gap<5.2)headroom=min(headroom,DT*b.forward*gap/5.2);
      }
      continue;
    }
    // A released car waiting in its box must not block the lane it yields to.
    if(b.pit==='out'&&b.speed===0&&abs(road.phase(b.s)-pit.boxes[b.i][0])<.01)continue;
    const gap=road.phase(b.s-c.s);
    // Reserve space before the separated entry lines converge. Cars
    // already in their box are clear of the through lane.
    const approach=inbound&&u<-76&&b.pit==='in';
    if((gap>0||gap===0&&b.i<c.i)&&gap<34&&(approach||abs(b.l-c.l)<2.6)){
      const spacing=(c.model.length+b.model.length)*.5+.7;
      limit=min(limit,max(0,b.speed+(gap-spacing-1)*1.45));
      // Roll with the leader, but keep at least 22 cm of the buffer
      // even when a fast leader has already moved this tick.
      if(approach&&gap<spacing&&u<-150&&abs(b.l-c.l)<2.4){
        // A late call can put two cars shoulder to shoulder on the bend.
        // Allow for the leading car's yaw while waiting to merge.
        entryOffset=c.l+clamp(b.l+(sign(c.l-b.l)||pit.side)*2.4-c.l,-.08,.08);
      }
      if(approach&&gap<spacing&&u<-170&&abs(b.l-c.l)>3){
        // While the two lanes are still separate, lose the difference
        // gradually so the trailing car can tuck in behind the leader.
        headroom=min(headroom,b.speed*DT*max(0,1-(spacing-gap)/(-168-u)));
      }else headroom=min(headroom,max(0,gap-spacing+min(.48,b.speed*DT)));
    }
  }
  const speed=min(headroom/DT,c.speed+clamp(limit-c.speed,-12*DT,6.8*DT));
  const ds=min(inbound?max(0,box-u):Infinity,min(headroom,max(.06,speed)*DT));
  const v=u+ds;
  if(entryOffset!==null){c.entry=entryOffset;c.pitStart=v}
  function lateral(t){
    if(t<-142)return mix(c.entry,pit.path[0][1],ease((t-c.pitStart)/(-142-c.pitStart)));
    // Boxes are 12 m apart. Straighten before reaching the next parked car.
    // Keep the inside edge through pit-out and merge under normal physics.
    const track=offsetAt(pit.path,clamp(t,-142,142));
    const exit=t>92?pit.side*max(abs(track),7.65):track;
    return mix(exit,l,ease(1-abs(t-box)/11.8));
  }
  const braking=limit<c.speed-.15;
  reposition(c,road,c.s+ds,lateral(v),speed);
  c.heading+=Math.atan((lateral(v+.1)-lateral(v-.1))*5);
  c.brake=+braking;c.spin=c.spin.map(a=>a+ds/c.model.wheelRadius);
  if(inbound&&v>=box-.0001){
    reposition(c,road,c.s,l);
    c.pit='service';c.job=schedule(c);c.service=c.duration=c.job.duration;
  }else if(!inbound && v>=142){
    c.pit='';c.lane=pit.side*3;
  }
}
function ai(w,road,c){
  const turn=road.sample(c.s+c.speed*.48+10);
  const bend=clamp(turn.k*95,-1,1);
  let line=c.base+bend*.9,pace=c.pace;
  // Occasional wide entry, staggered by car number and lap.
  if((w.time+c.i*13)%52>50.7){line-=1.1*bend;pace-=.06}
  let target=Infinity,lead=null,range=34;
  for(const b of w.cars){
    if(b===c||b.tow||w.finish[b.i]||b.pit==='service')continue;
    const ds=road.phase(b.s-c.s),gap=b.l-c.l;
    if(ds>0&&ds<range&&abs(gap)<2.65){lead=b;range=ds}
    if(ds<-9&&ds>-18&&b.speed>c.speed+1&&c.i%2)line=mix(line,b.l,.2);
  }
  // Split traffic before the braking zone, including the lap where
  // some cars stay out. Do not chase a slowing car down the pit entry.
  const uRoad=road.phase(c.s),sidePit=road.data.pit.side;
  const approach=uRoad>-330&&uRoad<-96;
  if(approach&&c.plan<0)line=-sidePit*(c.i%2?.65:3.75);
  if(lead){
    if(c.speed>lead.speed+.45||range<7){
      const side=approach&&lead.pit?-sidePit:Math.abs(lead.l)>2.8?-sign(lead.l):sign(c.l-lead.l)||(c.i%2?1:-1);
      const free=x=>abs(x)<5.8&&!w.cars.some(b=>b!==c&&b!==lead&&!w.finish[b.i]&&!b.pit&&
        abs(road.phase(b.s-c.s))<11&&abs(b.l-x)<2.6);
      const pass=lead.l+side*3.35,other=lead.l-side*3.35;
      if(free(pass))line=pass;
      else if(free(other))line=other;
    }
    if(abs(c.l-lead.l)<2.35)target=Math.max(0,lead.speed+(range-7)*1.15);
  }
  // Do not pull back across a car before both bumpers are clear.
  let lo=-5.8,hi=5.8;
  for(const b of w.cars){
    if(b===c||b.pit||b.tow||w.finish[b.i]||abs(road.phase(b.s-c.s))>6.5)continue;
    if(b.l<c.l)lo=max(lo,b.l+2.55);else hi=min(hi,b.l-2.55);
  }
  line=lo>hi?c.l:clamp(line,lo,hi);
  for(const b of w.debris){
    const ds=road.phase(b.s-c.s);
    if(ds>4&&ds<42&&abs(c.l-b.l)<2.2)line=b.l+(b.l<0?3:-3);
  }
  const rate=approach&&abs(bend)<.1?.044:.02;
  c.lane+=clamp(clamp(line,-5.5,5.5)-c.lane,-rate,rate);
  const u=pilot(c,road,c.lane,pace);
  if(c.speed>target){u.gas=0;u.brake=max(u.brake,clamp((c.speed-target)*.22,0,.72))}
  return u;
}
function human(c,road,input){
  const gas=input.brake?0:input.gas;
  if(!input.assist){
    c.lane=clamp(c.l,-5,5);
    return {gas,brake:input.brake,steer:input.steer*(.035+.43/(1+c.speed*c.speed/95))};
  }
  c.lane=clamp(c.lane+input.steer*DT*min(input.steer*c.lane>5.6?1.75:7,c.speed*.42),-8.25,8.25);
  const u=pilot(c,road,c.lane,.847);
  return {steer:u.steer,gas:gas*u.gas,brake:max(input.brake,u.brake)};
}
function drive(w,road,c,input){
  const u=road.phase(c.s);
  if(c.tow){
    c.tow=max(0,c.tow-DT);
    if(!c.tow){restore(c);c.tires=c.fuel=100;c.plan=-1;rejoin(w,road,c)}
    return;
  }
  const canStop=c.s<(w.laps-1)*road.length-160;
  if(!canStop&&!c.pit)c.plan=-1;
  if(!input && !c.pit && c.plan<0 && canStop && c.s>0 &&
     (c.flat!==null||c.missing!==null||c.temp>110||c.tires<33||c.fuel<28+c.i%3*6))
    c.plan=c.flat===null&&c.tires>78&&c.temp<95&&c.missing===null?1:0;
  if(!input&&c.plan===1&&(!c.pit||c.pit==='in')&&(c.missing!==null||c.flat!==null||c.temp>110))c.plan=0;
  if(!c.pit&&c.plan>=0&&u>=-226&&u<-160){
    c.pit='in';c.entry=c.l;c.pitStart=u;
  }
  if(c.pit){pit(w,road,c,u);return}
  // Stay out of a rival’s pit entry when the player leaves steering to
  // assist. An arrow or manual steering always takes precedence.
  if(input?.assist&&!input.steer&&c.plan<0&&u>-330&&u<-100&&c.s>0){
    const side=road.data.pit.side;
    if(side*c.lane>0&&w.cars.some(b=>b!==c&&(b.pit==='in'||b.plan>=0&&!b.pit)&&abs(road.phase(b.s-c.s))<48))
      c.lane-=side*min(.046,abs(c.lane));
  }
  const controls=input?human(c,road,input):ai(w,road,c);
  if(w.crew && abs(road.phase(w.crew.s-c.s))<105 && c.speed>24){
    controls.gas=0;controls.brake=max(controls.brake,.52);
  }
  if(c.temp>114)controls.gas*=clamp((132-c.temp)/18,0,1);
  if(c.missing!==null && c.speed>12)controls.gas=0;
  stepCar(c,road,controls);
  c.temp+=(76+c.gas*15+c.damage.radiator*85-c.temp)*DT*.103;
  if(!input){
    c.stuck=c.forward<1.5 && w.time>2?c.stuck+DT:0;
    if(c.stuck>3||c.missing!==null&&(!canStop||u>0)||c.temp>125&&c.speed<5)order(w,road,c.i,'reset');
  }
}
export function tick(w,road,inputs={}){
  w.time+=DT;
  const previous=w.cars.map(c=>({s:c.s,...c.damage}));
  for(const c of w.cars){
    c.cool=max(0,c.cool-DT);
    if(!w.finish[c.i])drive(w,road,c,inputs[c.i]);
  }
  for(const a of w.cars){
    if(a.tow||w.finish[a.i])continue;
    for(let j=a.i+1;j<w.cars.length;j++){
      const b=w.cars[j];
      if(!a.pit&&!b.pit&&!b.tow&&!w.finish[j])collide(a,b,road);
    }
  }
  // Resolve shared approaches last so a pack cannot push a racing
  // car straight through a car peeling off into the pit lane.
  for(const a of w.cars)if(a.pit)for(const b of w.cars)
    if(!b.pit&&!b.tow&&!w.finish[b.i])collide(a,b,road);
  sweep(w,road);
  for(const c of w.cars){
    const old=previous[c.i],goal=w.laps*road.length;
    consequences(w,c,old);
    if(!w.finish[c.i]&&old.s<goal&&c.s>=goal)
      w.finish[c.i]=w.time-DT+DT*(goal-old.s)/(c.s-old.s);
  }
  while(w.events.length&&w.events[0].until<w.time)w.events.shift();
}
