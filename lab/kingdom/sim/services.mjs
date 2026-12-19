// Chain-independent services. Employment indexes the one world roster by id.
// The transport record stores references. Actual quantities live with their holder.
const MIN = 60000;
const demand = (ok,msg) => { if (!ok) throw new Error(msg); };
const units = n=>Number.isSafeInteger(n) && n>0;

export function initServices(state) {
  const f = state.farm;
  f.transport = {active:null,receipts:[],posted:{},lost:[]};
  f.services = {
    employed:{}, uses:{}, completed:{}, last:{}, consumption:{}, repair:null,
    equipment:Object.fromEntries(['cart','plough','sickle'].map(id=>
      [id,{wear:0,limit:id==='cart'?24:18,broken:false,requested:false,repairs:0}]))
  };
  if (f.opening) for (const p of state.people) consume(state,p.id,50,0);
}

export function employ(state,id,role,subject,at) {
  const s = state.farm.services;
  demand(state.people.some(p=>p.id===id) && !state.farm.missing.includes(id),'Unknown or missing worker');
  demand(!s.employed[id] && !state.jobs?.some(j=>j.workerId===id &&
    ['reserved','carrying','arrived'].includes(j.phase)), 'Worker already employed');
  s.employed[id] = {role,subject,startMs:at};
}

// Only a material reading counts. Calling this twice with an unchanged reading
// fails even when the action, clock, animation and task number all advanced.
const readings = ['soil','seed','units','holder','condition','fed','available','area'];
export function recordChange(state,id,role,subject,before,after,at) {
  const s = state.farm.services;
  const changed = readings.find(k=>Object.hasOwn(before,k) && Object.hasOwn(after,k) &&
    ['number','boolean','string'].includes(typeof before[k]) && typeof after[k]===typeof before[k] &&
    before[k]!==after[k]);
  demand(changed,'Completed '+role+' without changing the world');
  s.completed[role]=(s.completed[role]??0)+1;
  s.last[role]={workerId:id,subject,at,reading:changed,before:before[changed],after:after[changed]};
}
export function finishWork(state,id,before,after,at) {
  const s=state.farm.services, job=s.employed[id];
  demand(job && at>=job.startMs,'No assigned job');
  recordChange(state,id,job.role,job.subject,before,after,at);
  delete s.employed[id];
}

export function useLot(f,lot,kind) {
  const id = lot.origin??lot.id;
  if (!id.includes('.sack')) return; // prior harvest fixtures have no individual sack
  const use=f.services.uses[id]??={eaten:0,wasted:0};
  use[kind]+=lot.units;
}

export function consume(state,id,n,at) {
  const s = state.farm.services;
  demand(units(n) && state.people.some(p=>p.id===id),'Invalid eater or ration');
  const fed=s.consumption[id]?.fed??0;
  s.consumption[id]={fed:fed+n,at};
  recordChange(state,id,'household',id,{fed},{fed:fed+n},at);
}

// Stores accept only one copy of a lot. The caller removes it from the
// previous holder within the same world transition, or the order rolls back.
export const quantity = lots=>lots.reduce((sum,l)=>sum+l.units,0);
export function putStock(lots,lot,capacity=Number.MAX_SAFE_INTEGER) {
  demand(lot.id && units(lot.units) && !lots.some(l=>l.id===lot.id),'Invalid or duplicate stock');
  demand(quantity(lots)+lot.units<=capacity,'No room in store');
  lots.push(lot);
}

export function ready(state,id) {
  const f=state.farm, e=f.services.equipment[id];
  return !!e && !f.missing.includes(id) && !e.broken && e.wear<e.limit && f.services.repair?.item!==id;
}

export function wear(state,id) {
  const e=state.farm.services.equipment[id];
  e.wear++;
  // Service before failure, leaving enough margin for today's remaining trips.
  if (e.wear>=e.limit-(id==='cart'?3:2)) e.requested=true;
}
export function cartReady(state) {
  const f=state.farm;
  return f.roadOpen && !f.transport.active && ready(state,'cart') &&
    ['cart','horse-1','horse-2'].every(id=>!f.missing.includes(id) &&
      state.team.some(t=>t.id===id && t.placeId==='farm' && t.holderId==='miller'));
}
export function cartFault(state,repair) {
  const f=state.farm, cart=f.services.equipment.cart;
  demand(!f.haul && !f.services.repair && f.transport.active?.mode!=='cart','Cart is in use');
  if (repair) {
    demand((cart.broken || cart.wear>0) && !cart.requested,'No repair needed or already requested');
    cart.requested=true;
  } else {
    demand(!cart.broken,'Cart already broken');
    cart.broken=true;
  }
}

export function maintain(state,at) {
  const f=state.farm,s=f.services;
  if (s.repair) {
    const job = s.repair, e=s.equipment[job.item];
    demand(at===job.dueMs,'Repair still in progress');
    const condition=e.broken?-1:e.limit-e.wear;
    e.wear=0;
    e.broken=e.requested=false;
    e.repairs++;
    finishWork(state,job.workerId,{condition},{condition:e.limit},at);
    s.repair=null;
    return;
  }
  const item=Object.keys(s.equipment).find(id=>s.equipment[id].requested &&
    (id!=='cart' || (!f.haul && f.transport.active?.mode!=='cart')));
  if (!item || f.missing.includes('field1') || f.missing.includes('repair-kit') || s.employed.field1) return;
  employ(state,'field1','repair',item,at);
  s.repair = {item,workerId:'field1',startMs:at,dueMs:at+30*MIN};
}

export function departTransport(state,id,workerId,from,to,lotIds,at,durationMs,mode='cart') {
  const f=state.farm, tr=f.transport;
  demand(!tr.active && from!==to && units(durationMs) && lotIds.length>0 &&
    new Set(lotIds).size===lotIds.length && lotIds.every(x=>typeof x==='string'&&x),
    'A loaded trip needs an available carrier, cargo and a destination');
  demand(mode==='foot' || (mode==='cart' && cartReady(state)),'No cart available');
  demand(!Object.hasOwn(tr.posted,id),'Repeated trip');
  employ(state,workerId,'transport',id,at);
  tr.active={id,workerId,from,to,lotIds:[...lotIds],mode,startMs:at,durationMs,
    dueMs:at+durationMs,phase:'outbound'};
}
function journey(state,id,phase,at) {
  const trip=state.farm.transport.active;
  demand(trip?.id===id && trip.phase===phase && at>=trip.dueMs,'Trip is not ready');
  return trip;
}
export function arriveTransport(state,id,at) {
  const trip=journey(state,id,'outbound',at);
  trip.phase='unloading';
  trip.arrivedMs=at;
}
export function returnTransport(state,id,at) {
  const trip=journey(state,id,'unloading',at);
  trip.phase='empty';
  trip.emptyMs=at;
  trip.dueMs=at+trip.durationMs;
}
export function finishTransport(state,id,at) {
  const trip=journey(state,id,'empty',at);
  const f=state.farm;
  if (trip.mode==='cart') wear(state,'cart');
  finishWork(state,trip.workerId,{holder:trip.from},{holder:trip.to},at);
  f.transport.posted[id]=f.transport.receipts.length;
  f.transport.receipts.push({...trip,phase:'returned',returnedMs:at});
  f.transport.active=null;
}
