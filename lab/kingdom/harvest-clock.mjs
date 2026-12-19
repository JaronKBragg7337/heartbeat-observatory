// First ripe strip, matching the opening farm ledger. The clock below
// animates a demonstration only. It never grants food or starts a haul.
import { harvest, sacksFor, SACK } from './sim/grain.mjs';
const clip=v=>Math.max(0,Math.min(1,v));
const smooth=v=>clip(v)**2*(3-2*clip(v));
export function harvestClock(plot) {
  const [west,east]=plot.x,[low,high]=plot.y;
  const area=Math.round((east-west)*(high-low)*10000);
  if(plot.crop!=='wheat'||area!==9800000)throw Error('Expected opening wheat strip');
  const shares=harvest('wheat',area), lots=sacksFor(shares.usable);
  const cut=4200, dry=cut+86400, thresh=dry+1200, sort=thresh+600, packed=sort+600;
  const width=(east-west)/7, stride=2, cycle=5.97;
  const direction=i=>i%2?-1:1;
  const left=i=>west+width*i, start=i=>i%2?high:low;
  const stops={cut:0,dry:cut,thresh:dry,sort:thresh,fill:sort,packed};
  function sample(t) {
    if(!Number.isFinite(t))throw RangeError('Harvest needs elapsed seconds');
    t=Math.max(0,t);
    if(t<cut) {
      const lane=Math.floor(t/600), u=t-600*lane, turn=clip((u-597)/3);
      const dir=direction(lane), a=start(lane), j=Math.min(99,Math.floor(u/cycle));
      const phase=clip((u-j*cycle)/cycle);
      const strokes=Math.min(4,phase*5.5), swing=strokes%1;
      const draw=Math.floor(strokes)+smooth((swing-.29)/.44);
      const edge=a+dir*(j*stride+draw*.5);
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
      const n=(t-sort)/150,i=Math.floor(n),v=(n-i);
      // Thirty measured scoops into each sack, then gather the mouth.
      const scoops=Math.min(30,v*31),u=scoops%1,tie=clip(v*31-30);
      const fill=(Math.floor(scoops)+smooth((u-.47)/.36))/30*lots[i]/SACK;
      return {phase:'fill',t,i,u,tie,fill};
    }
    return {phase:'packed',t,i:3,tie:1,fill:lots[3]/SACK,u:0};
  }
  function jump(name,y=96) {
    if(name==='cut')return Math.min(99,Math.max(0,Math.floor((y-low)/2)))*cycle+.36;
    if(name==='fill')return sort+450+150*25.57/31;
    if(!Object.hasOwn(stops,name))throw RangeError('Unknown harvest step');
    return stops[name]+(name==='thresh'?1.2:0);
  }
  return {shares,lots,stops,sample,jump,direction,start,left,width,cycle};
}
