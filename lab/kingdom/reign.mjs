// Solo authority. The checkpoint is a compact event log: the opening rules,
// survey and dated decisions reproduce the farm without a frame-by-frame log.
// A hosted authority can supply the same view, orders and clerk snapshots.
import { createWorld, applyOrder, makeOrder, farmView, supplyFacts, routes } from './sim/world.mjs';
import { advanceFarm, checkFarm } from './sim/farm.mjs';
import { openingTickMs } from './sim/crop-dates.mjs';
import { PORTION } from './sim/grain.mjs';
import { kitchenTimes } from './sim/provisions.mjs';
import { countF, PENNY } from './sim/money.mjs';
import { catalog } from './sim/catalog.mjs';

export const DAY=86_400_000, SLOT='kingdom.reign.1';
// One real hour spans three game days. At the end of a season of absence,
// the advisers keep the balance until the ruler returns. Bank the entire
// wall interval, including the held part, so a reload cannot take it twice.
export const PLAY=72, SEASON=90*DAY, AWAY_LIMIT=SEASON/PLAY;
const HOUR=3600000;
const awayTime=ms=>Math.min(ms,AWAY_LIMIT)*PLAY;
const check=ok=>{if(!ok)throw Error('The saved reign could not be verified.');};
const stamp=v=>Number.isSafeInteger(v)&&v>=0;
function pack(record) {
  const data=JSON.stringify(record);
  let sum=0;
  for(let i=0;i<data.length;i++)sum=(Math.imul(sum,31)+data.charCodeAt(i))>>>0;
  return sum+'|'+data;
}
export function readReign(text) {
  check(typeof text==='string' && text.length<1000000);
  const record=JSON.parse(text.slice(text.indexOf('|')+1));
  check(pack(record)===text && [1,2,3].includes(record.format) && stamp(record.wall) &&
    stamp(record.tick) && record.tick>=openingTickMs && typeof record.id==='string' &&
    Array.isArray(record.orders) && record.orders.length<=2 && typeof record.survey==='string');
  check(record.format===3?stamp(record.cottageFrom)&&record.cottageFrom>=openingTickMs&&
    record.cottageFrom<=record.tick:record.cottageFrom===undefined);
  let last=openingTickMs;
  const seen=new Set();
  for(const {at,action} of record.orders){
    check(stamp(at)&&at>=last&&at<=record.tick&&!seen.has(action)&&
      (action==='recall'||(action==='pay'&&record.format>=2)));
    seen.add(action);last=at;
  }
  return record;
}

// Retain the dated royal order. The cashier's next shift and measured route
// determine departure and handover even if the phone sleeps across both.
const payRoute=routes.pay,jobId='miller-hire';
function shift(id,duty){
  return catalog.shifts.find(s=>s.personId===id&&s.duty===duty);
}
const clerk=shift(payRoute.workerId,payRoute.duty);
const miller=shift(payRoute.receiverId,payRoute.receivingDuty);
function departure(at) {
  const midnight=at-at%DAY;
  const start=midnight+Math.max(clerk.startMin,miller.startMin)*60000;
  const end=midnight+Math.min(clerk.endMin,miller.endMin)*60000;
  const first=Math.max(at,start);
  return first+payRoute.durationMs<end?first:start+DAY;
}
function schedule(orders) {
  const events=[];
  for(const {at,action} of orders){
    if(action==='recall')events.push({at,action});
    else {
      const start=departure(at);
      events.push({at:start,action:'depart'},{at:start+payRoute.durationMs,action:'handover'});
    }
  }
  return events.sort((a,b)=>a.at-b.at);
}
function perform(world,event) {
  world=advance(world,event.at);
  const issue=(id,kind,value)=>{world=applyOrder(world,makeOrder(world,id,kind,value));};
  if(event.action==='recall')issue('farm-'+world.revision,'farm','recall');
  else if(event.action==='depart'){
    issue(jobId,'reserve','pay');
    issue('carry-hire','depart',jobId);
  }else issue('deliver-hire','handover',jobId);
  return world;
}
function replay(record,strips) {
  check(record.survey===JSON.stringify(strips));
  let world=createWorld({worldId:record.id,profile:'slice',farm:{strips,...(record.format===3?{cottageFrom:record.cottageFrom}:{})}});
  const pending=schedule(record.orders);
  while(pending.length&&pending[0].at<=record.tick)world=perform(world,pending.shift());
  return {world:advance(world,record.tick),pending};
}
function payment(state,pending) {
  const job=state.jobs.find(j=>j.id===jobId);
  const receipt=state.receipts.find(r=>r.jobId===jobId);
  const owed=state.hire.owedF/PENNY;
  return Object.freeze({phase:receipt?'paid':job?'carrying':pending.length?'queued':'owed',
    owed,amount:receipt?receipt.amountF/PENNY:owed,vault:countF(state.money.vault)/PENNY,
    departMs:job?.departure??pending[0]?.at??null,paidMs:receipt?.tickMs??null});
}
function advance(world,to) {
  if(to===world.state.tickMs)return world;
  return applyOrder(world,makeOrder(world,'time-'+world.revision,'advance',to-world.state.tickMs));
}
// Read the supper record before tomorrow replaces it. These notes live only
// for one absence. A late cart or a later harvest cannot rewrite last night.
const mealTime=step=>kitchenTimes.find(([,name])=>name===step)[0]*60000;
const SUPPER=mealTime('supper'),DRAW=mealTime('draw');
function noteSupper(state,bread) {
  const f=state.farm,{waiting,tickMs}=f.service;
  if(!waiting.length)return;
  // On 1 July the oven fills orders. Household suppers begin the next day.
  if(tickMs<DAY){
    bread.opening=waiting.length;
    bread.sackAtMill=state.lots.some(l=>l.id==='mill-sack'&&l.holderId==='mill'&&l.quantity>0);
    return;
  }
  bread.nights++;
  for(const id of waiting)bread.people.add(id);
  const facts=supplyFacts({state});
  const downstream=facts.grainAtMill+facts.flourAtMill+facts.flourAtOven+facts.loavesWaiting;
  const draw=tickMs-SUPPER+DRAW;
  let reason='other';
  if(downstream+facts.storedBreadGrain<PORTION)reason='grain';
  else if(downstream<PORTION&&facts.storedBreadGrain>=PORTION){
    if(!facts.roadOpen)reason='road';
    else if(f.recall||f.returnedMs>draw)reason='late';
    else if(facts.teamHeld)reason='held';
    else if(facts.cartBroken)reason='broken';
  }
  bread.causes[reason]=(bread.causes[reason]||0)+waiting.length;
}
function foodTally(c) {
  return c?{eaten:{...c.eaten},instead:{...c.instead},covered:c.covered,empty:c.empty,spoiled:{...c.spoiled}}:null;
}
function foodChange(a,b) {
  const delta=k=>Object.fromEntries(Object.keys(a[k]).map(i=>[i,b[k][i]-a[k][i]]));
  return {eaten:delta('eaten'),instead:delta('instead'),covered:b.covered-a.covered,empty:b.empty-a.empty,spoiled:delta('spoiled')};
}
function tally(state) {
  const f=state.farm;
  return {cottage:foodTally(f.cottage),tick:state.tickMs,settledAt:state.hire.settledAt,harvest:f.harvested,food:f.consumed,missed:f.missed,
    received:f.received,team:!!f.returnedMs,people:state.people.map(p=>p.id),
    bread:{opening:0,nights:0,people:new Set(),causes:{}}};
}
function difference(from,to,awayMs) {
  const now=tally(to);
  return {ms:now.tick-from.tick,awayMs,heldMs:Math.max(0,awayMs-AWAY_LIMIT),harvest:now.harvest-from.harvest,
    ...(now.cottage?{cottage:foodChange(from.cottage,now.cottage)}:{}),
    receipt:now.settledAt!==from.settledAt?payment(to,[]):null,
    meals:(now.food-from.food)/PORTION,missed:now.missed-from.missed,
    bread:{...from.bread,people:from.bread.people.size},
    received:now.received-from.received,team:now.team&&!from.team,
    arrivals:now.people.filter(id=>!from.people.includes(id))};
}
const newId=()=>globalThis.crypto.randomUUID();
export function solo({strips,storage,now=Date.now,uuid=newId,cottage=false}) {
  let last=null,record,base,pending,state,view,bill,summary=null,error='',blocked=false;
  let rate=PLAY,target=null,hidden=false,lastSave=0,lastWall=0,away=null;
  const opening=()=>({...(cottage?{format:3,cottageFrom:openingTickMs}:{format:1}),id:uuid(),survey:JSON.stringify(strips),orders:[],
    tick:openingTickMs,wall:now(),pose:null});
  function halt(msg) {
    error=msg;blocked=true;rate=PLAY;target=null;
  }
  function write(next,archive=false) {
    if(blocked)return false;
    try {
      if(storage.getItem(SLOT)!==last){
        halt('This reign changed in another tab. Reload to see it.');return false;
      }
      const text=pack(next);
      if(archive)storage.setItem(SLOT+'.past.'+record.id,last);
      storage.setItem(SLOT,text);
      last=text;lastSave=next.wall;record=next;error='';
      return true;
    }catch{
      rate=PLAY;target=null;
      error='Could not save here. Keep this tab open and check browser storage.';
      return false;
    }
  }
  function checkpoint(pose=record.pose) {
    if(blocked)return false;
    try{checkFarm(state);}
    catch{halt('The food tally did not balance. Reload to recover the last good save.');return false;}
    return write({...record,wall:lastWall,tick:state.tickMs,pose});
  }
  function install({world,pending:events}) {
    base=world;pending=events;state=structuredClone(base.state);
    view=farmView({state});bill=payment(state,pending);
  }
  // Apply royal deliveries through the same order reducer as replay. Move
  // the immutable base only at boundaries, never once per animation frame.
  function until(to) {
    while(pending.length&&pending[0].at<=to) {
      const next=perform(base,pending[0]);
      pending.shift();base=next;state=structuredClone(base.state);
      bill=payment(state,pending);
    }
    if(to>state.tickMs){advanceFarm(state,to);state.tickMs=to;}
  }
  function progress(to,bread) {
    if(to===state.tickMs)return;
    check(stamp(to)&&to>state.tickMs);
    if(bread){
      const first=(Math.floor((state.tickMs-SUPPER)/DAY)+1)*DAY+SUPPER;
      for(let at=first;at<=to;at+=DAY){
        until(at);noteSupper(state,bread);
      }
    }
    until(to);view=farmView({state});
  }
  function open() {
    try {
      last=storage.getItem(SLOT);
      record=last===null?opening():readReign(last);
      // A dated introduction preserves the old journal, including every
      // earlier empty supper. Only elapsed time beyond that checkpoint counts.
      if(cottage&&record.format<3)record={...record,format:3,cottageFrom:record.tick};
      if(record.format===3)cottage=true;
      install(replay(record,strips));
      const before=tally(state);
      lastWall=Math.max(now(),record.wall);
      progress(state.tickMs+awayTime(lastWall-record.wall),before.bread);
      view=farmView({state});
      if(last!==null)summary=difference(before,state,lastWall-record.wall);
      checkpoint();
    }catch{
      halt('Cannot open this reign. Its save has been left alone. Check storage and reload.');
      // A locked view is never allowed to write a fresh opening over a bad save.
      record=opening();install(replay(record,strips));lastWall=record.wall;
    }
  }
  function frame(pose) {
    if(hidden||blocked)return;
    const wall=Math.max(now(),lastWall),elapsed=wall-lastWall;
    if(!elapsed)return;
    // A stalled browser or sleeping phone must never inherit a whole
    // night of accelerated time, even when the OS drops visibilitychange.
    let dt=awayTime(elapsed),landed=false;
    if(elapsed<=1500)dt=elapsed*rate;
    else {rate=PLAY;target=null;}
    const before=away??(elapsed>60000?tally(state):null);
    if(target!==null&&state.tickMs+dt>=target){
      dt=target-state.tickMs;target=null;rate=PLAY;landed=true;
    }
    const prior=bill;
    try{progress(state.tickMs+dt,before?.bread);}
    catch{halt('Time stopped before a failed update. Reload to recover the last save.');return;}
    lastWall=wall;
    if(before)summary=difference(before,state,elapsed);
    if(prior!==bill||landed||wall-lastSave>=(rate===PLAY?5000:750))checkpoint(pose);
  }
  function visibility(isHidden,pose) {
    if(hidden===isHidden||blocked)return;
    if(isHidden) {
      frame(pose);rate=PLAY;target=null;away={...tally(state),wall:lastWall};
      hidden=true;checkpoint(pose);
    }else{
      hidden=false;frame(pose);
      if(!blocked){summary=difference(away,state,lastWall-away.wall);checkpoint(pose);}
      away=null;
    }
  }
  function order(action,pose) {
    if(hidden||blocked)return false;
    frame(pose);
    if(blocked)return false;
    rate=PLAY;target=null;
    if(action==='new') {
      if(!checkpoint(pose))return false;
      const next=opening(),fresh=replay(next,strips);
      if(!write(next,true))return false;
      install(fresh);
      summary=null;lastWall=next.wall;return true;
    }
    if(action==='recall'||action==='pay'){
      if(pose===undefined)pose=record.pose;
      if(action==='recall'&&(state.farm.recall||state.team.some(t=>t.holderId!=='guard')))return false;
      if(action==='pay'&&(bill.phase!=='owed'||bill.owed<=0||bill.vault<bill.owed))return false;
      const at=state.tickMs,next={...record,format:action==='pay'?Math.max(2,record.format):record.format,
        pose,tick:at,wall:lastWall,orders:[...record.orders,{at,action}]};
      const changed=replay(next,strips);
      if(!write(next))return false;
      install(changed);
      return true;
    }
    if(![PLAY,120,7200,'morning'].includes(action))return false;
    if(!checkpoint(pose))return false;
    if(action==='morning') {
      target=(Math.floor((state.tickMs-9*HOUR)/DAY)+1)*DAY+9*HOUR;
      rate=7200;
    }else rate=action;
    return true;
  }
  open();
  return {frame,order,visibility,checkpoint,changed(){halt('This reign changed in another tab. Reload to see it.');},
    snapshot:()=>advance(base,state.tickMs),
    get view(){return view;},get payment(){return bill;},
    get nextDeparture(){return departure(state.tickMs);},get summary(){return summary;},get error(){return error;},
    get pose(){return record.pose;},get rate(){return rate;},get id(){return record.id;},
    get blocked(){return blocked;},get target(){return target;},
    get saved(){return last!==null&&!error&&!blocked;},get wall(){return lastWall;}};
}
