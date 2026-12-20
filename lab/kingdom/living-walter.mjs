// A projection only. Never advance transport, manufacture a sack, or book a
// delivery here. The same world tick must produce the same pose after reload.
import { CART } from './sim/grain.mjs';
import { side, bay, walkLine } from './delivery.mjs';
import { carterRoute } from './carter-route.mjs';
const pi=Math.PI,dock=9.5,west=16+8*pi+8.6;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,u)=>a+(b-a)*u;

function progress(job,now) {
  const t=job.stoppedMs??Math.max(now,job.resumeMs??0);
  const due=job.dueMs??(job.stoppedMs+job.remainingMs);
  return clamp((t-job.startMs)/Math.max(1,due-job.startMs));
}

// Both routes meet the existing meadow loop at the barn siding. The lane
// across the strip ends runs between the wall and the first standing ears.
function headland(haul,x) {
  const y=75.6,r=5,arc=r*pi/2,start=x-2.35,straight=start+18.2;
  const join=straight+arc,limit=join+10.5;
  const south=haul.len-6*pi/2-2;
  const road=limit+south-dock;
  return {limit,len:road+x+27.2+2.35,at(s,out){
    if(s<straight){out[0]=start-s;out[1]=y;}
    else if(s<join){
      const a=(s-straight)/r;
      out[0]=-18.2-r*Math.sin(a);out[1]=y+r*(1-Math.cos(a));
    }else if(s<limit){out[0]=-23.2;out[1]=y+r+s-join;}
    else if(s<road)return haul.at(dock+s-limit,out);
    else {out[0]=-27.2+s-road;out[1]=y;}
    return out;
  }};
}
function roadPose(job,path,start,end,u,stationary=false){
  const s=mix(start,end,ease(u)),p=[],q=[];
  path.at(s,p);path.at(s+.05,q);
  const yaw=Math.atan2(q[0]-p[0],p[1]-q[1]);
  job.path=path;job.s=s;
  job.v=stationary?0:1.12*Math.min(1,u*14,(1-u)*14);
  job.go=clamp(job.v/.9);
  job.worker={x:p[0]-1.24*Math.cos(yaw),y:p[1]-1.24*Math.sin(yaw),yaw};
}

export function livingWalter(haul,plan) {
  const paths=new Map(),stops=plan.stops;
  const fourth=carterRoute(3);
  const join=[0,1,2].map(i=>walkLine(i<2
    ? [side(i),[-21.92,side(i)[1]],[-21.92,91.08]]
    : [side(i),[-24.23,87.28],[-24.2,86.96],[-21.96,86.96],[-21.92,91.08]],1.08));
  function pathFor(x){
    if(!paths.has(x))paths.set(x,headland(haul,x));
    return paths.get(x);
  }
  function fieldJob(job,v,h,survey,u){
    const batch=h.batchId??v.transport?.lotIds?.[0];
    const sheaf=v.sheaves.find(b=>b.batchId===batch);
    const plot=survey?.find(p=>p.id===sheaf?.plotId);
    if(!plot){job.active=job.available=false;return;}
    const path=pathFor((plot.x[0]+plot.x[1])/2);
    const load=h.phase==='fork',drop=h.phase==='unload',back=h.phase==='return';
    job.phase=h.phase;job.batchId=batch;
    if(back)roadPose(job,path,path.limit,path.len,u);
    else roadPose(job,path,0,path.limit,load?0:drop?1:u,load||drop);
    if(!back&&['cart','carter'].includes(sheaf.holderId)){
      job.sheaves=sheaf.lanes;
      if(load||drop) {
        job.handling=load?'fork':'unload';
        const q=load?u:1-u;
        job.onBoard=Math.floor(q*job.sheaves);
        job.swing=q*job.sheaves-job.onBoard;
        job.worker=load?{x:plot.x[0]+(plot.x[1]-plot.x[0])/2,y:76.55,yaw:0}:
          {x:-22.25,y:88.75,yaw:-pi/2};
        job.staging={...job.worker};
        const turn=ease((job.swing-.13)/.35)-ease((job.swing-.82)/.18);
        job.worker.yaw+=pi*(1-turn);
      } else job.onBoard=job.sheaves;
    }
  }
  function sackJob(job,h,u,index){
    // Retarget the surveyed walk and hoist choreography to each actual
    // scheduler window. The cart's second rank reuses the same four walks.
    let t,slot=index%4;
    if(h.phase==='drive')t=mix(stops.out0,stops.approach0,u);
    else if(h.phase==='return')t=mix(stops.return3,plan.duration,u);
    else if(index<0)return;
    else if(h.phase==='load'){
      // After stowing sack four, walk the real empty route back to the
      // second row. Short loads also need a walk from the last rail to the
      // horse instead of jumping ahead when the drive starts.
      const endWalk=!h.pendingIds.length&&slot<3;
      const endAt=endWalk ? .85 : 1;
      if(endWalk&&u>=endAt){
        const line=join[slot];
        job.worker=line.sample(line.duration*(u-endAt)/(1-endAt));
        job.i=index;job.phase='join';job.go=1;job.holders[index]='cart';
        return;
      }
      u/=endAt;
      if(index===4){
        if(u<.45){
          const q=u/.45;
          job.phase='back';job.go=1;job.i=index;
          job.worker=fourth.sample(mix(fourth.duration,1.45,clamp(q/.87)));
          job.worker.yaw+=pi*ease(q/.12);
          if(q>.87){
            const r=ease((q-.87)/.13);
            job.worker={x:-11.32+.46*r,y:85.79-1.74*r,yaw:pi/2};
          }
          return;
        }
        u=(u-.45)/.55;
      }
      const start=slot?stops['back'+(slot-1)]:stops.lift0;
      const end=slot===3?(h.pendingIds.length?stops.join3:stops.out0):stops['back'+slot];
      t=mix(start,end,u);
    }else if(h.phase==='hoist'){
      if(!h.loadIds.length&&slot<3){
        if(u>=.9){
          job.i=index;job.phase='leave';job.go=1;job.holders[index]='empty';
          job.worker={x:-40.43,y:mix(bay(index),89,(u-.9)*10),yaw:0};
          return;
        }
        u/=.9;
      }
      const end=slot===3?stops.return3:stops['approach'+(slot+1)];
      t=mix(stops['approach'+slot],end,u);
    }else return;
    const sample=plan.sample(t);
    for(const key of ['t','phase','u','worker','s','go','v'])job[key]=sample[key];
    job.i=index<0?0:index;
    if(index<0)return;
    // The ledger retains custody until this exact stage's due time. During
    // a reach or the empty return walk, keep the bag resting on its support.
    const holder=sample.holders[slot];
    job.holders[index]=holder;
    if(h.phase==='hoist'&&holder==='rope') {
      const fraction=ease((t-stops['pour'+slot]-.55)/1.55);
      job.poured=Math.floor(job.units[index]*fraction);
    }
    if(index>=4&&h.phase==='load'&&['lift','carry'].includes(job.phase))
      job.worker.x+=.46*(job.phase==='lift'?1:1-ease(job.u*4));
  }
  return function sample(v,survey){
    const h=v.haul,trip=v.trip,team=['cart','horse-1','horse-2'].every(id=>
      v.team.some(t=>t.id===id&&t.placeId==='farm'&&t.holderId==='miller')&&!v.missing?.includes(id));
    const active=!!h&&h.workerId==='carter';
    const job={live:true,t:0,phase:'idle',i:0,u:0,s:dock,v:0,worker:null,go:0,
      active,available:team,kind:h?.kind??null,stage:h?.phase??null,
      paused:!!h?.paused||v.tickMs<h?.resumeMs,
      bins:[Math.ceil(v.stored/2),Math.floor(v.stored/2)],binCapacity:v.capacity/2,
      stored:v.stored,capacity:v.capacity,units:[],holders:[],ids:[],spare:[],stock:v.stores};
    const cargo=h?.kind==='sacks';
    const manifest=cargo&&h.phase!=='return'?(h.tripId&&v.transport?.id===h.tripId?v.transport.lotIds:
      [...h.loadIds,...(h.sackId?[h.sackId]:[]),...h.pendingIds]):[];
    const rows=new Map(v.sacks.map(s=>[s.id,s]));
    const add=(id,units,holder)=>{
      job.ids.push(id);job.units.push(units);job.holders.push(holder);
    };
    // Preserve occupied slots on partial unload. Already deposited or
    // expired IDs reserve their slot but do not create another sack.
    for(const id of manifest){
      const row=rows.get(id);rows.delete(id);
      add(row?.id??null,row?.units??0,row?(row.holderId==='cart'?'cart':'barn'):'empty');
    }
    job.wide=manifest.length>4;
    if(cargo){
      const index=h.sackId?job.ids.indexOf(h.sackId):-1;
      if(h.phase==='hoist')job.s=west;
      job.sackId=h.sackId;job.progress=progress(h,v.tickMs);
      if(active)sackJob(job,h,job.progress,index);
      if(!job.worker)job.active=false;
    }else if(h?.kind==='sheaves'){
      job.progress=progress(h,v.tickMs);
      fieldJob(job,v,h,survey,job.progress);
    }else if(trip?.workerId==='carter'&&trip.tool==='cart'){
      // The mill is beyond the surveyed farm. Follow the visible meadow
      // road to the exit and return with the actual empty wagon.
      const u=progress(trip,v.tickMs),back=trip.phase==='return',path=pathFor(2.35);
      job.active=true;job.kind='mill';job.stage=job.phase=trip.phase;job.progress=u;
      const junction=path.limit+west-dock;
      if(back)roadPose(job,path,0,junction,u);
      else {
        roadPose(job,path,junction,path.len-4.7,u);
        job.parts=trip.parts;
        const n=trip.parts.reduce((total,part)=>total+part.units,0);
        if(n)add(trip.id,n,'cart');
      }
    }
    for(const row of rows.values()){
      if(row.holderId!=='barn')continue;
      if(!v.barn&&job.ids.length<CART)add(row.id,row.units,'barn');
      else job.spare.push(row);
    }
    if(job.paused){job.go=job.v=0;}
    if(!job.active)job.worker=null;
    return job;
  };
}
