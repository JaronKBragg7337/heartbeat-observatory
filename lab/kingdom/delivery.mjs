// One physical batch. Travel is at the speed of the working horse on the
// surveyed meadow road. The farm ledger keeps its own ten-minute journeys.
import { SACK } from './sim/grain.mjs';
import { carterRoute } from './carter-route.mjs';
const pi=Math.PI,clip=x=>Math.min(1,Math.max(0,x)),ease=x=>clip(x)**2*(3-2*clip(x));
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*ease(t);
const dock=9.5, west=16+8*pi+8.6;
export const bay=i=>90.65+1.4*Math.floor((i%4)/2);
export const platform=i=>[-10.696+(i>=4?.46:0),84.05+.58*(i%4)];
export function side(i,westSide=false) {
  const sg=westSide?-1:1;
  return [(westSide?-39.2:-23.2)+sg*(i<2? .86:-.86),(westSide?91.35:88.75)+sg*(i%2?-.54:.54)];
}
// Walk a polyline with turns while empty or with a load.
export function walkLine(points,pace) {
  const a=[];let duration=0;
  for(let j=1;j<points.length;j++){
    const [x,y]=points[j-1],[X,Y]=points[j],dx=X-x,dy=Y-y,len=Math.hypot(dx,dy);
    if(len<.001)continue;
    const yaw=Math.atan2(dx,-dy);
    const end=duration+len/pace;
    a.push({x,y,dx,dy,yaw,start:duration,end});duration=end;
  }
  return {duration,sample(t){
    const q=clip(t/duration)*duration;
    let j=a.findIndex(s=>s.end>=q);if(j<0)j=a.length-1;
    const s=a[j],u=clip((q-s.start)/(s.end-s.start));
    const yaw=j+1<a.length?turn(s.yaw,a[j+1].yaw,(q-s.end+.32)/.32):s.yaw;
    return {x:s.x+s.dx*u,y:s.y+s.dy*u,yaw};
  }};
}

export function deliveryPlan(haul,lots) {
  if(lots.length!==4 || lots.some(n=>!Number.isInteger(n)||n<=0||n>SACK))throw RangeError('Four measured sacks required');
  const stops={},legs=[];
  let duration=0;
  function add(phase,i,span,walk=null) {
    stops[phase+i]=duration;
    legs.push({phase,i,span,walk,start:duration,end:duration+span});
    duration+=span;
  }
  const trips=lots.map((_,i)=>carterRoute(i));
  for(let i=0;i<4;i++) {
    const trip=trips[i];
    add('lift',i,2.5);
    add('carry',i,trip.duration,trip);
    add('set',i,2.25);
    if(i<3) {
      add('back',i,(trip.duration-1.45)/1.22,trip);
      add('step',i,1.15);
    }
  }
  const approach=walkLine([side(3),[-24.23,87.28],[-24.2,86.96],[-21.96,86.96],[-21.92,91.08]],1.08);
  add('join',3,approach.duration,approach);
  const speed=1.12;
  add('out',0,(west-dock)/speed+1.5);
  const stop=[-40.42,89], queue=i=>[-40.43,bay(i)];
  function between(i) {
    return i<2?[side(i,true),[-40.32,side(i,true)[1]],queue(i)]:
      [side(i,true),[-38.2,93.12],[-40.32,93.12],queue(i)];
  }
  for(let i=0;i<4;i++) {
    const path=between(i);
    const empty=walkLine([i===0?stop:queue(i-1),...path.slice(0,-1).reverse()],1.22);
    const full=walkLine(path,.85);
    add('approach',i,empty.duration,empty);
    add('take',i,1.8);add('toHoist',i,Math.max(1.7,full.duration),full);
    add('hang',i,1.75);add('hoist',i,3.3);add('pour',i,2.6);add('lower',i,2.9);
  }
  const home=walkLine([queue(3),stop],1.16);
  add('leave',3,home.duration,home);
  add('return',3,(haul.len+dock-west)/speed+1.5);
  const cargo=Object.freeze(lots.slice());
  function sample(seconds) {
    if(!Number.isFinite(seconds))throw RangeError('Expected seconds on the route');
    const t=Math.max(0,seconds), leg=legs.find(l=>t<l.end);
    const {phase,i,span,start,walk}=leg||{phase:'done',i:3,span:1,start:duration};
    const u=clip((t-start)/span), bins=[0,0],units=cargo.slice();
    const holders=units.map((n,j)=>{
      if(t<stops['lift'+j]+.9)return 'barn';
      if(t<stops['set'+j]+1.65)return 'arms';
      if(t<stops['take'+j]+.55)return 'cart';
      if(t<stops['hang'+j]+1.4)return 'arms';
      const poured=Math.floor(n*ease((t-stops['pour'+j]-.55)/1.55));
      bins[Math.floor(j/2)]+=poured;units[j]-=poured;
      if(t<stops['lower'+j]+2.9)return 'rope';
      return 'empty';
    });
    let s=t<stops.out0?dock:t<stops.return3?west:haul.len+dock;
    let v=0,worker,go=0;
    if(phase==='out'||phase==='return'){
      const q=t-start, ramp=1.5;
      v=speed*Math.min(1,q/ramp,(span-q)/ramp);
      const d=q<ramp?q*q/(2*ramp):q>span-ramp?span-ramp-(span-q)**2/(2*ramp):q-ramp/2;
      s=(phase==='out'?dock:west)+speed*d;
    }
    if(phase==='out'||phase==='return'||phase==='done'){
      const p=[],q=[];haul.at(s,p);haul.at(s+.05,q);
      const yaw=Math.atan2(q[0]-p[0],p[1]-q[1]);
      worker={x:p[0]-1.24*Math.cos(yaw),y:p[1]-1.24*Math.sin(yaw),yaw};
      go=clip(v/.9);
    } else if(phase==='back'){
      worker=walk.sample(walk.duration-u*(walk.duration-1.45));
      worker.yaw+=pi*ease((t-start)/1.06);go=1;
    } else if(phase==='step'){
      worker={x:-11.32,y:84.05+.58*(i+ease(u)),yaw:pi/2+pi/2*Math.sin(pi*u)};go=1;
    } else if(walk) {
      worker=walk.sample(u*walk.duration);go=1;
      if(phase==='approach')worker.yaw=turn(worker.yaw,i<2?pi/2:-pi/2,(u- .68)/.32);
      if(phase==='toHoist') {
        // Turn from the rail before lowering the load from shoulder height.
        // A signed heading change here must not flip a held sack instantly.
        worker.yaw=turn(i<2?pi/2:-pi/2,worker.yaw,(t-start)/.78);
        worker.yaw=i===0?turn(pi/2,-pi/2,u):turn(worker.yaw,-pi/2,(u-.68)/.32);
      }
    } else if(phase==='lift')worker=trips[i].sample(0);
    else if(phase==='set')worker=trips[i].sample(trips[i].duration);
    else if(phase==='take')worker={x:side(i,true)[0],y:side(i,true)[1],yaw:i<2?pi/2:-pi/2};
    else worker={x:queue(i)[0],y:bay(i),yaw:-pi/2};
    return {t,phase,i,u,s,v,worker,go,bins,units,holders};
  }
  const pages={lift:stops.lift0+1.46,short:stops.lift3+1.54,load:stops.set3+.86,
    drive:stops.out0+7,hoist:stops.hoist3+1.18,pour:stops.pour3+1.24,return:stops.return3+3.2};
  return {duration,sample,pages,legs,stops,lots:cargo};
}
