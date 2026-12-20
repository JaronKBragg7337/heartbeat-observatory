// First ripe strip, matching the opening farm ledger. The clock below
// animates a demonstration only. It never grants food or starts a haul.
import { harvest, sacksFor, SACK } from './sim/grain.mjs';
const clip=v=>Math.max(0,Math.min(1,v));
const smooth=v=>clip(v)**2*(3-2*clip(v));
export function harvestClock(plot) {
  const [west,east]=plot.x,[low,high]=plot.y;
  const area=Math.round((east-west)*(high-low)*10000);
  if(plot.crop==='fallow'||area!==9800000)throw Error('Expected a planted 4.9 m strip');
  const shares=harvest(plot.crop,area), lots=sacksFor(shares.usable);
  const cut=4200, dry=cut+86400, thresh=dry+1200, sort=thresh+600, packed=sort+600;
  const width=(east-west)/7, stride=2, cycle=5.97;
  const direction=i=>i%2?-1:1;
  const left=i=>west+width*i, start=i=>i%2?high:low;
  const stops={cut:0,dry:cut,thresh:dry,sort:thresh,fill:sort,packed};
  function sample(t,reapedCm=null) {
    if(!Number.isFinite(t))throw RangeError('Harvest needs elapsed seconds');
    t=Math.max(0,t);
    if(t<cut) {
      const lane=Math.floor(t/600), u=t-600*lane, turn=clip((u-597)/3);
      const interval=reapedCm===null?cycle:6;
      const dir=direction(lane), a=start(lane), j=Math.min(99,Math.floor(u/interval));
      const phase=clip((u-j*interval)/interval);
      const strokes=Math.min(4,phase*5.5), swing=strokes%1;
      const draw=Math.floor(strokes)+smooth((swing-.29)/.44);
      const edge=a+dir*(reapedCm===null?j*stride+draw*.5:(reapedCm-lane*20000)/100);
      const walk=Math.floor(strokes)+smooth((swing-.57)/.43);
      const y=a+dir*(j*stride+walk*.5-.47+.69*Math.sin(Math.PI*turn));
      const x=left(lane)+width*(.5+(lane<6?smooth(turn):0));
      const yaw=(dir===1?Math.PI:0)-dir*Math.PI*smooth(turn);
      return {phase:'cut',t,lane,dir,edge,x,y,yaw,turn,j,swing,
        work:strokes<4,hold:draw/4,bind:clip((phase-4/5.5)*5.5/1.5),
        walking:turn>0 || (swing>.57&&strokes<4),bundles:lane*100+j+(phase===1?1:0)};
    }
    if(t<dry)return {phase:'dry',t,bundles:700};
    if(t<thresh)return {phase:'thresh',t,u:((t-dry)%2)/2};
    if(t<sort)return {phase:'sort',t,u:((t-thresh)%3)/3};
    if(t<packed){
      const n=(t-sort)*lots.length/600,i=Math.floor(n),v=(n-i);
      // Thirty measured scoops into each sack, then gather the mouth.
      const scoops=Math.min(30,v*31),u=scoops%1,tie=clip(v*31-30);
      const fill=(Math.floor(scoops)+smooth((u-.47)/.36))/30*lots[i]/SACK;
      return {phase:'fill',t,i,u,tie,fill};
    }
    return {phase:'packed',t,i:lots.length-1,tie:1,fill:lots.at(-1)/SACK,u:0};
  }
  function jump(name,y=96) {
    if(name==='cut')return Math.min(99,Math.max(0,Math.floor((y-low)/2)))*cycle+.36;
    if(name==='fill')return sort+600*(lots.length-1+25.57/31)/lots.length;
    if(!Object.hasOwn(stops,name))throw RangeError('Unknown harvest step');
    return stops[name]+(name==='thresh'?1.2:0);
  }
  return {shares,lots,stops,sample,jump,direction,start,left,width,cycle};
}

// Project scheduled work only. Each lane and barn task has its own start
// time. A delay in transit or between shifts cannot advance Alice's pose.
export function livingHarvest(survey) {
  const plots=new Map(survey.map(p=>[p.id,p])),timers=new Map();
  function timer(id,crop) {
    const key=id+':'+crop;
    if(!timers.has(key))timers.set(key,harvestClock({...plots.get(id),crop}));
    return timers.get(key);
  }
  return function project(view) {
    const job=view.reaper??view.barn;
    let pose={phase:'idle',t:0}, clock=null;
    if(job && job.workerId==='field1'){
      const elapsed=clip((view.tickMs-job.startMs)/(job.dueMs-job.startMs));
      if(job===view.reaper){
        const p=view.fields.find(f=>f.id===job.plotId);
        clock=timer(p.id,p.crop);
        const lane=Math.min(6,Math.floor(p.harvestedCm/20000));
        pose=clock.sample(lane*600+Math.min(599.999999,elapsed*600),p.harvestedCm);
      }else{
        const batch=view.sheaves.find(b=>b.batchId===job.batchId);
        const stage={threshing:'thresh',winnowing:'sort',bagging:'fill'}[batch.phase];
        clock=timer(batch.plotId,batch.crop);
        const duration=stage==='thresh'?1200:600;
        pose=clock.sample(clock.stops[stage]+Math.min(duration-.000001,elapsed*duration));
      }
      pose.batchId=job.batchId;
      pose.plotId=job.plotId??view.sheaves.find(b=>b.batchId===job.batchId).plotId;
    }
    // The first lane can already contain bound sheaves before its ten-minute
    // ledger credit. Later rows come from the same batch, never both copies.
    const fields=[];
    if(pose.phase==='cut')fields.push({clock,bundles:pose.bundles,plotId:pose.plotId});
    let barn=false;
    for(const b of view.sheaves){
      if(b.holderId===b.plotId && b.batchId!==pose.batchId)
        fields.push({clock:timer(b.plotId,b.crop),bundles:b.lanes*100,plotId:b.plotId});
      if(b.holderId==='barn' && b.phase!=='bagging')barn=true;
    }
    return {pose,clock,fields,barn};
  };
}
