// One cottage garden and a shared basket. Units are portions of other food,
// not bread measures or a claim that a cup of milk is a complete supper.
// Dates, yields and feeding rates here are playtest assumptions.
import { PORTION } from './grain.mjs';
import { catalog } from './catalog.mjs';
import { employ, finishWork } from './services.mjs';
const MIN=60000, DAY=1440*MIN;
const foods=['garden','egg','milk','cheese'];
const counts=()=>({garden:0,egg:0,milk:0,cheese:0});
const recipes=[
  // crop, first picking, days between cuts, bowls after reserving seed
  ['peas',0,21,8],['beans',4,24,9],['onions',9,28,6],
  ['leeks',13,30,7],['cabbage',17,32,10]
];
const worker='goodwife', cold=day=>day%360>=150&&day%360<240;
const perishable={garden:4,egg:6,milk:1,cheese:21};
const need=(yes)=>{if(!yes)throw Error('Cottage stores do not balance');};
export const cottageTimes=[
  [0,'expire'],[841,'garden'],[880,'hens'],[910,'goat'],[940,'homeward'],[958,'store'],
  [1030,'share'],[1040,'bring'],[1080,'eat']
];

export function makeCottage(from) {
  const day=Math.floor(from/DAY)+(from%DAY>=841*MIN?1:0);
  return {from,workerId:worker,job:null,missedCare:0,reason:'',last:null,
    beds:recipes.map(([crop,offset,interval,bowls])=>({
      crop,interval,bowls,due:day+offset,seed:1,picked:0,planted:0})),
    feed:28,foraged:0,used:0,care:0,laid:0,milked:0,pressed:0,
    stock:[],trips:[],homes:[],eaten:counts(),instead:counts(),covered:0,empty:0,spoiled:counts(),
    lastCare:null};
}
const inventory=c=>[...c.stock,...c.trips.flatMap(t=>t.parts),...c.homes];
function add(c,kind,n,day,source) {
  if(n)c.stock.push({kind,units:n,day,expires:day+perishable[kind],source});
}
function expire(c,day) {
  for(const place of ['stock','homes']){
    c[place]=c[place].filter(p=>{
      if(day<p.expires)return true;
      c.spoiled[p.kind]+=p.units;
      return false;
    });
  }
}
function begin(state,day,at,free) {
  const f=state.farm,c=f.cottage;
  expire(c,day);
  c.reason=!free(worker)?'Maud is unavailable':f.missing.includes('water')?'No water':'';
  // A missed round or a dormant winter day pushes every bed back one day.
  if(c.reason||cold(day))for(const b of c.beds)b.due++;
  if(c.reason){c.missedCare++;return;}
  const ripe=c.beds.filter(b=>b.due<=day&&b.seed).sort((a,b)=>a.due-b.due)[0];
  const bed=ripe??c.beds[day%c.beds.length];
  employ(state,worker,'housekeeping','cottage',at);
  c.job={workerId:worker,day,startMs:at,task:'garden',bed:c.beds.indexOf(bed),
    crop:bed.crop,ripe:!!ripe&&!cold(day),winter:cold(day),nest:0,eggs:0,milk:0,dairy:0,cheese:0,bowls:0};
}

// One round, one worker. There is no stock at the cottage until she gets back.
// Carry in browse and scraps in the green months. The winter store is finite.
function round(state,step,day,at){
  const c=state.farm.cottage,j=c.job;
  if(!j)return;
  need(j.day===day);
  if(step==='hens'){
    if(j.ripe){
      const b=c.beds[j.bed];
      need(day>=b.due&&b.seed>0);
      b.seed--;b.planted++;
      b.picked++;b.seed++; // one seed portion kept back from this crop
      b.due=day+b.interval;j.bowls=b.bowls;
    }
    const gathered=j.winter?0:Math.min(60-c.feed,1+(j.bowls?4:0));
    c.feed+=gathered;c.foraged+=gathered;
    j.fed=c.feed>0;
    if(j.fed){c.feed--;c.used++;}
    else c.reason='No feed for the hens or goat';
    j.nest=j.fed?(j.winter?1:day%3===0?3:2):0;
    c.laid+=j.nest;
  }else if(step==='goat'){
    j.eggs=j.nest;j.nest=0;
    j.dairy=j.fed&&!j.winter?2:0;
  }else if(step==='homeward'){
    j.milk=j.dairy;
    c.milked+=j.milk;
  }else if(step==='store'){
    if(j.milk===2&&day%2===0){
      j.milk-=2;j.cheese=1;c.pressed++;
    }
    add(c,'garden',j.bowls,day,j.crop);
    add(c,'egg',j.eggs,day,'hens');
    add(c,'milk',j.milk,day,'goat');
    add(c,'cheese',j.cheese,day,'goat');
    const units=j.bowls+j.eggs+j.milk+j.cheese;
    if(units)finishWork(state,worker,{units:0},{units},at);
    else delete state.farm.services.employed[worker]; // checked an empty pen, nothing to credit
    c.care++;
    c.lastCare={...j,at};c.job=null;
    return;
  }
  j.task=step;
}

// After bread reaches home, a free member brings back one basket per home.
// Serve the missing bread places first. Rotate ties so the court can't take
// every portion. Serve fresh food with bread before it spoils, holding
// longer-lived cheese in reserve until it is needed or on its last day.
function share(state,day,at,free) {
  const f=state.farm,c=f.cottage;
  if(!day)return; // opening orders are purchases
  expire(c,day);
  const seats=[], members=new Map();
  for(const home of f.homes){
    const id=home.householdId;
    const residents=state.people.filter(p=>p.householdId===id);
    const carrier=residents.find(p=>p.id!=='king'&&free(p.id)&&
      !catalog.shifts.some(s=>s.personId===p.id&&s.startMin<1040&&1030<s.endMin));
    if(!carrier)continue;
    members.set(id,carrier.id);
    let bread=home.bread.filter(l=>(l.availableDay??0)<=day&&day*DAY+1080*MIN-l.atMs<2*DAY)
      .reduce((n,l)=>n+l.units,0);
    for(const p of residents){
      seats.push({personId:p.id,householdId:id,hasBread:bread>=PORTION});
      bread-=PORTION;
    }
  }
  c.stock.sort((a,b)=>a.expires-b.expires||Number(a.kind==='cheese')-Number(b.kind==='cheese'));
  if(!seats.length)return;
  seats.push(...seats.splice(0,day%seats.length));
  seats.sort((a,b)=>Number(a.hasBread)-Number(b.hasBread));
  let sides=6;
  for(const seat of seats){
    if(!c.stock.length)break;
    if(seat.hasBread&&c.stock[0].expires>day+1&&(!sides||c.stock[0].kind==='cheese'))break;
    if(seat.hasBread&&sides)sides--;
    const id=seat.householdId;
    let trip=c.trips.find(t=>t.householdId===id);
    if(!trip){
      trip={householdId:id,workerId:members.get(id),dueMs:at+10*MIN,parts:[]};
      employ(state,trip.workerId,'collect',id,at);
      c.trips.push(trip);
    }
    const lot=c.stock[0];
    trip.parts.push({...lot,units:1,personId:seat.personId,householdId:id});
    if(!--lot.units)c.stock.shift();
  }
}
function eat(state,at){
  const f=state.farm,c=f.cottage;
  if(at<DAY)return;
  need(f.service?.tickMs===at);
  const waiting=new Set(f.service.waiting),covered=[],parts=[];
  for(const part of c.homes){
    const hit=waiting.delete(part.personId);
    if(hit)covered.push(part.personId);
    c.eaten[part.kind]++;
    if(hit)c.instead[part.kind]++;
    parts.push({...part,covered:hit});
  }
  c.homes=[];
  c.covered+=covered.length;c.empty+=waiting.size;
  c.last={tickMs:at,parts,covered,empty:[...waiting]};
}
export function cottageStep(state,step,at,free) {
  const c=state.farm.cottage;
  if(!c||at<=c.from)return;
  const day=Math.floor(at/DAY);
  if(step==='expire')expire(c,day);
  else if(step==='garden')begin(state,day,at,free);
  else if(step==='share')share(state,day,at,free);
  else if(step==='bring'){
    for(const trip of c.trips){
      need(trip.dueMs===at);
      c.homes.push(...trip.parts);
      finishWork(state,trip.workerId,{holder:'basket'},{holder:trip.householdId},at);
    }
    c.trips=[];
  }else if(step==='eat')eat(state,at);
  else round(state,step,day,at);
}
export function checkCottage(state) {
  const c=state.farm.cottage;
  if(!c)return;
  const j=c.job,remaining=counts();
  const portions=[...c.homes,...c.trips.flatMap(t=>t.parts)];
  need(new Set(portions.map(p=>p.personId)).size===portions.length);
  for(const p of portions)need(state.people.some(q=>q.id===p.personId&&q.householdId===p.householdId));
  for(const lot of inventory(c)){
    need(foods.includes(lot.kind)&&Number.isSafeInteger(lot.units)&&lot.units>0);
    remaining[lot.kind]+=lot.units;
  }
  const made={garden:c.beds.reduce((n,b)=>n+b.picked*b.bowls,0),egg:c.laid,
    milk:c.milked-2*c.pressed,cheese:c.pressed};
  const inHand={garden:j?.bowls??0,egg:(j?.eggs??0)+(j?.nest??0),milk:j?.milk??0,cheese:0};
  for(const k of foods){
    need([c.eaten[k],c.spoiled[k],made[k]].every(n=>Number.isSafeInteger(n)&&n>=0));
    need(Number.isSafeInteger(c.instead[k])&&c.instead[k]>=0&&c.instead[k]<=c.eaten[k]);
    need(made[k]===c.eaten[k]+c.spoiled[k]+remaining[k]+inHand[k]);
  }
  need(c.beds.every(b=>b.seed===1&&b.planted===b.picked));
  need(c.feed>=0&&c.feed<=60&&c.feed+c.used===28+c.foraged);
  if(j)need(state.farm.services.employed[worker]?.subject==='cottage');
  need(c.covered===Object.values(c.instead).reduce((n,v)=>n+v,0));
  need(c.empty>=0&&c.covered>=0&&c.empty+c.covered<=state.farm.missed);
  if(c.last){
    const ids=c.last.parts.map(p=>p.personId);
    need(new Set(ids).size===ids.length&&c.last.tickMs===state.farm.service.tickMs);
    need(c.last.covered.length+c.last.empty.length===state.farm.service.waiting.length);
    const waiting=state.farm.service.waiting;
    need(c.last.empty.every(id=>!ids.includes(id)&&waiting.includes(id)));
    need(c.last.covered.every(id=>ids.includes(id)&&waiting.includes(id)));
  }
}
