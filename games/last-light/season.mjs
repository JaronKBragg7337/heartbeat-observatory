// Six rounds on the current courses. Upgrades and wear only affect season races.
export const rounds=[
  ['oval','Opening sprint'],['eight','Double crest'],['oval','Inside line'],
  ['eight','High ground'],['oval','Last lap'],['eight','The final']
];
export const mods=[
  ['engine','Engine','+4% power'],['tires','Tires','+2% grip'],['brakes','Brakes','+6% braking']
];
const bound=(n,hi)=>Number.isSafeInteger(n)?Math.min(hi,Math.max(n,0)):0;
export function restoreSeason(raw){
  let s;
  try{s=JSON.parse(raw)}catch{}
  if(s?.v!==1)s={};
  const upgrades={};
  for(const [id] of mods)upgrades[id]=bound(s.mods?.[id],3);
  return {v:1,credits:bound(s.credits,9999999),season:bound(s.season,9999),round:bound(s.round,5),
    points:bound(s.points,125),wins:bound(s.wins,99999),podiums:bound(s.podiums,99999),
    best:bound(s.best,150),last:bound(s.last,150),wear:bound(s.wear,100),mods:upgrades};
}
export function round(s){
  const [id,title]=rounds[s.round];
  return {id,title,number:s.round+1,season:s.season+1};
}
// Tires help every bend. Keep the smaller braking gain affordable even
// after a back-of-field finish and routine repairs.
const costs={engine:[300,650,950],tires:[400,750,1100],brakes:[175,375,600]};
export const price=(s,id)=>id==='repair'?s.wear*5:costs[id]?.[s.mods[id]];
export function purchase(s,id){
  const cost=price(s,id);
  if(!cost||cost>s.credits)return false;
  if(id==='repair')s.wear=0;
  else if(mods.some(([key])=>key===id))s.mods[id]++;
  else return false;
  s.credits-=cost;return true;
}
export function tune(model,s){
  return {...model,powerKW:model.powerKW*(1+.04*s.mods.engine)*(1-s.wear*.0015),
    grip:model.grip*(1+.02*s.mods.tires)*(1-.00055*s.wear),braking:1+.06*s.mods.brakes};
}
export function setupSeason(world,s){
  const car=world.cars[0];
  car.model=tune(car.model,s);
  for(const rival of world.cars.slice(1)){
    const level=s.round+Math.min(s.season,3);
    rival.pace+=level*.004;
    rival.model={...rival.model,powerKW:rival.model.powerKW*(1+level*.010)};
  }
}
export function finishRound(s,car,place){
  const points=[25,18,15,12,10,8,6,4][place-1];
  const credits=150+points*12+(car.recoveries?0:75);
  const damage=Object.values(car.damage).reduce((a,b)=>a+b,0);
  const wear=Math.ceil(4+damage*10+car.recoveries*6+(100-car.tires)*.06);
  s.wear=Math.min(100,s.wear+wear);
  let bonus=0,award='';
  if(place<=3&&++s.podiums===1)award='Copper paint unlocked';
  if(place===1&&++s.wins===2)award='Violet paint unlocked';
  s.points+=points;
  if(++s.round===rounds.length){
    s.last=s.points;s.best=Math.max(s.last,s.best);s.season++;s.round=0;s.points=0;
    const medal=s.last>=105?'Gold':s.last>=75?'Silver':s.last>=45?'Bronze':'Finisher';
    bonus=s.last>=105?1000:s.last>=75?650:s.last>=45?350:125;
    award=[medal+' · '+s.last+' pts',award].filter(Boolean).join(' · ');
  }
  s.credits+=credits+bonus;
  return {points,credits:credits+bonus,award};
}
