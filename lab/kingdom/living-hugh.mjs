// The ledger measures the full 200 m survey. The fitted team needs six
// metres of headland at each end. The share, soil and seed use the same
// linear projection onto the 188 m run. No work is credited by the renderer.
import { furrowView } from './sim/furrows.mjs';

const run=188, PI=Math.PI;
const smooth=u=>u*u*(3-2*u);
const at=(a,b,u)=>a+(b-a)*u;
const position=(line,cm)=>at(line.from,line.to,cm/20000);
function pathFor(rows,guide) {
  // Sim lanes go west to east. Mirror the measured demo headland arcs,
  // matching the two outer half-width steps and the ordinary middle ones.
  let s=0;
  const lanes=rows.map((r,i)=>{
    const edge=!(i%2) && (r.widthCm===65 || rows[i+1]?.widthCm===65);
    const j=edge?0:i%2?1:2, base=guide.lanes[j];
    const turn=i===rows.length-1?.5:guide.lanes[j+1].startS-base.endS;
    const lane={x:r.x,width:r.widthCm/100,from:r.yStart+r.direction*6,to:r.yEnd-r.direction*6,
      startS:s,endS:s+run,turn,base};
    s+=run+turn;
    return lane;
  });
  return {lanes,length:s,ascending:true};
}

function team(guide,route,soil) {
  const parked=soil.sweep==='sow', lane=parked?route.lanes.length-1:soil.lane;
  const line=route.lanes[lane], {base}=line, row=soil.lanes[lane];
  const final=lane===route.lanes.length-1;
  const distance=parked ? .5 : soil.phase==='turn' ? line.turn*Math.min(1,soil.turnMs/(final?1200:50000)) : 0;
  const s=line.startS+run*row.cutCm/20000+distance;
  const p=guide.sample(base.endS+(final?0:distance));
  const dy=position(line,row.cutCm)-base.to+(final?row.direction*distance:0);
  return {s,lane,cut:soil.phase==='cut',done:parked || (final && distance>=.5),
    lift:final?.12*smooth(distance*2):p.lift,
    x:line.x+base.x-p.x,y:p.y+dy,yaw:PI-p.yaw,
    px:line.x+base.x-p.px,py:p.py+dy,yawP:PI-p.yawP};
}

function sowPose(route,soil,pose,job) {
  const i=soil.lane, line=route.lanes[i], row=soil.lanes[i];
  const elapsed=(soil.elapsedMs-soil.lanes.at(-1).seedStartMs)/1000;
  if(elapsed < -8) return null;
  const from=line.to,to=line.from,dir=row.seedDirection;
  let x=line.x,y=position({from,to},row.seededCm),yaw=dir*PI/2;
  if(elapsed<0) {
    const u=smooth((elapsed+8)/8);
    x=at(pose.px-2*Math.cos(pose.yawP),x,u);
    y=at(pose.py-2*Math.sin(pose.yawP),from,u);
    yaw=pose.yawP-u*PI;
  } else if(soil.phase==='turn') {
    const u=soil.turnMs/50000;
    x=at(x,route.lanes[i-1].x,smooth(u));
    y=to+dir*2*Math.sin(PI*u);
    yaw+=dir*PI*smooth(u);
  }
  return {x,y,yaw,lane:i,elapsed:elapsed+8,job:job.startMs,
    row:{x:line.x,from,to},sowing:soil.phase==='sow',seconds:soil.phaseMs/1000,
    fill:1-soil.seededCm/(soil.lanes.length*20000)};
}

export function makeHugh(strips,guide) {
  const plots=new Map(strips.map(p=>['plot-'+p.field+'-'+String(p.acre).padStart(2,'0'),p]));
  const routes=new Map();
  function path(id,soil) {
    const key=id+'/'+soil.lanes.length;
    if(!routes.has(key))routes.set(key,{...pathFor(soil.lanes,guide),id:key});
    return routes.get(key);
  }
  return function project(view,kingX) {
    const job=view.plough, plot=job && plots.get(job.plotId);
    const elapsed=job && Math.floor(view.tickMs-job.startMs);
    let active=null, nearest=null, distance=9;
    const settled=[];
    for(const field of view.fields) {
      if(!field.soil)continue;
      if(plot && field.id===job.plotId && elapsed>=0 && view.tickMs<job.dueMs) {
        const soil=field.soil.elapsedMs===elapsed?field.soil:furrowView(plot,elapsed,!!job.seed);
        if(soil.phase!=='done') {
          const route=path(field.id,soil), pose=team(guide,route,soil);
          active={plotId:field.id,phase:soil.phase,route,pose,soil,
            sow:job.seed?sowPose(route,soil,pose,job):null};
          continue;
        }
      }
      if((field.stage==='turned'||field.stage==='seeded') && field.soil.phase==='done') {
        const route=path(field.id,field.soil);
        settled.push(route);
        const d=Math.abs(kingX-(route.lanes[0].x+route.lanes.at(-1).x)/2);
        if(d<distance){nearest=route;distance=d;}
      }
    }
    const detail=active?.route || nearest;
    return {...active,phase:active?.phase??'idle',detail,settled:settled.filter(p=>p!==detail)};
  };
}
