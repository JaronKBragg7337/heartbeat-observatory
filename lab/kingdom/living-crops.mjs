// The survey owns the strip and crop-area boundaries. The ledger owns the
// crop, planting date, reaped distance and work. Never infer a new season.
import { createLandRegistry } from './sim/land.mjs';
import { wheatAt } from './sim/crop-dates.mjs';

const DAY = 86400000;
const kinds = ['wheat','rye','barley','oats','peas'];
const heights = [1.05,1.40,.85,.95,.50];
const clip = x => Math.max(0,Math.min(1,x));

export function cropSurvey(strips) {
  return createLandRegistry(strips).plots.map(p=>{
    // Summer ploughing covers 5.5 m. Sown land always uses 4.9 m.
    const west = Math.round(((p.x[0]+p.x[1])/2-2.45)*100)/100;
    return {id:p.id,field:p.field,acre:p.stripIndex,x:[west,Math.round((west+4.9)*100)/100],y:p.y};
  });
}

function growth(plant,at) {
  const {stage,sownMs,crop}=plant;
  const kind=kinds.indexOf(crop);
  if(kind<0 || sownMs===null)
    return {kind:-1,ageDays:-1,height:0,gold:0,headed:0};
  const ageDays=(at-sownMs)/DAY;
  // The stage is farmView's, including stubble. Retain the original height
  // underneath the cut mask so the cut stalks end at knee height.
  if(kind<2){
    const w=wheatAt(sownMs,at);
    return {kind,ageDays,height:w.height*(heights[kind]/1.05),gold:w.gold,headed:clip((ageDays-210)/6)};
  }
  const head=kind===4?80:90, amber=head+(kind===4?25:30);
  let fraction=0;
  if(stage==='shoots')fraction=.04+.16*clip((ageDays-7)/14);
  else if(stage==='green')fraction=.20+.61*clip((ageDays-21)/(head-21));
  else if(stage==='heads'||stage==='pods')fraction=.81+.19*clip((ageDays-head)/(amber-head));
  else if(['ripening','ripe','stubble'].includes(stage))fraction=1;
  return {kind,ageDays,height:heights[kind]*fraction,gold:clip((ageDays-amber)/15),headed:clip((ageDays-head)/6)};
}

export function cropDates(survey,view) {
  const at=Math.floor(view.tickMs), byId=new Map(view.fields.map(f=>[f.id,f]));
  return survey.map(plot=>{
    const f=byId.get(plot.id);
    if(!f)throw Error('No crop record for '+plot.id);
    return {id:f.id,acre:plot.acre,crop:f.crop,stage:f.stage,sownMs:f.sownMs,at,
      harvestedCm:f.harvestedCm,...growth(f,at)};
  });
}
