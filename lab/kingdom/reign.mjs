// Solo authority. The checkpoint is a compact event log: the opening rules,
// survey and dated decisions reproduce the farm without a frame-by-frame log.
// A hosted authority can supply the same view, orders and clerk snapshots.
import { createWorld, applyOrder, makeOrder, farmView } from './sim/world.mjs';
import { advanceFarm, checkFarm } from './sim/farm.mjs';
import { openingTickMs } from './sim/crop-dates.mjs';
import { PORTION } from './sim/grain.mjs';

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
  check(pack(record)===text && record.format===1 && stamp(record.wall) &&
    stamp(record.tick) && record.tick>=openingTickMs && typeof record.id==='string' &&
    Array.isArray(record.orders) && record.orders.length<=1 && typeof record.survey==='string');
  return record;
}
function replay(record,strips) {
  check(record.survey===JSON.stringify(strips));
  let world=createWorld({worldId:record.id,profile:'slice',farm:{strips}});
  for(const {at,action} of record.orders){
    check(stamp(at)&&at>=world.state.tickMs&&at<=record.tick&&action==='recall');
    world=advance(world,at);
    world=applyOrder(world,makeOrder(world,'farm-'+world.revision,'farm',action));
  }
  return world;
}
function advance(world,to) {
  if(to===world.state.tickMs)return world;
  return applyOrder(world,makeOrder(world,'time-'+world.revision,'advance',to-world.state.tickMs));
}
function tally(state) {
  const f=state.farm;
  return {tick:state.tickMs,harvest:f.harvested,food:f.consumed,missed:f.missed,
    received:f.received,team:!!f.returnedMs,people:state.people.map(p=>p.id)};
}
function difference(from,to,awayMs) {
  const now=tally(to);
  return {ms:now.tick-from.tick,awayMs,heldMs:Math.max(0,awayMs-AWAY_LIMIT),harvest:now.harvest-from.harvest,
    meals:(now.food-from.food)/PORTION,missed:now.missed-from.missed,
    received:now.received-from.received,team:now.team&&!from.team,
    arrivals:now.people.filter(id=>!from.people.includes(id))};
}
const newId=()=>globalThis.crypto.randomUUID();
export function solo({strips,storage,now=Date.now,uuid=newId}) {
  let last=null,record,base,state,view,summary=null,error='',blocked=false;
  let rate=PLAY,target=null,hidden=false,lastSave=0,lastWall=0,away=null;
  const opening=()=>({format:1,id:uuid(),survey:JSON.stringify(strips),orders:[],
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
    catch{halt('The grain tally did not balance. Reload to recover the last good save.');return false;}
    return write({...record,wall:lastWall,tick:state.tickMs,pose});
  }
  // A private working copy advances through the very same duty and job
  // boundaries as applyOrder. No pending royal deliveries exist in this slice.
  function progress(to) {
    if(to===state.tickMs)return;
    check(stamp(to)&&to>state.tickMs&&!state.jobs.length);
    advanceFarm(state,to);
    state.tickMs=to;
    view=farmView({state});
  }
  function open() {
    try {
      last=storage.getItem(SLOT);
      record=last===null?opening():readReign(last);
      base=replay(record,strips);
      state=structuredClone(base.state);
      progress(record.tick);
      const before=tally(state);
      lastWall=Math.max(now(),record.wall);
      progress(state.tickMs+awayTime(lastWall-record.wall));
      view=farmView({state});
      if(last!==null)summary=difference(before,state,lastWall-record.wall);
      checkpoint();
    }catch{
      halt('Cannot open this reign. Its save has been left alone. Check storage and reload.');
      // A locked view is never allowed to write a fresh opening over a bad save.
      record=opening();base=replay(record,strips);state=structuredClone(base.state);
      view=farmView({state});lastWall=record.wall;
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
    const before=elapsed>60000?tally(state):null;
    if(target!==null&&state.tickMs+dt>=target){
      dt=target-state.tickMs;target=null;rate=PLAY;landed=true;
    }
    try{progress(state.tickMs+dt);}
    catch{halt('Time stopped before a failed update. Reload to recover the last save.');return;}
    lastWall=wall;
    if(before)summary=difference(before,state,elapsed);
    if(landed||wall-lastSave>=(rate===PLAY?5000:750))checkpoint(pose);
  }
  function visibility(isHidden,pose) {
    if(hidden===isHidden||blocked)return;
    if(isHidden) {
      frame(pose);rate=PLAY;target=null;away={...tally(state),wall:lastWall};
      hidden=true;checkpoint(pose);
    }else{
      hidden=false;frame(pose);
      if(!blocked){summary=difference(away,state,lastWall-away.wall);checkpoint(pose);}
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
      base=fresh;state=structuredClone(base.state);view=farmView({state});
      summary=null;lastWall=next.wall;return true;
    }
    if(action==='recall'){
      if(pose===undefined)pose=record.pose;
      if(state.farm.recall || state.team.some(t=>t.holderId!=='guard'))return false;
      const at=state.tickMs,next={...record,pose,tick:at,wall:lastWall,orders:[...record.orders,{at,action}]};
      const changed=replay(next,strips);
      if(!write(next))return false;
      base=changed;state=structuredClone(base.state);view=farmView({state});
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
    get view(){return view;}, get summary(){return summary;},get error(){return error;},
    get pose(){return record.pose;},get rate(){return rate;},get id(){return record.id;},
    get blocked(){return blocked;},get target(){return target;},
    get saved(){return last!==null&&!error&&!blocked;},get wall(){return lastWall;}};
}
