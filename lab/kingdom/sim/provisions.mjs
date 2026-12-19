// Quantities are integer units of potential bread. Each lot has one current
// location. Its origin survives grinding, baking, collection and consumption.
import { catalog } from './catalog.mjs';
import { PORTION, SACK, takeGrain } from './grain.mjs';
import { useLot, cartReady, departTransport, arriveTransport, returnTransport, finishTransport,
  employ, finishWork, consume, quantity as sumUnits } from './services.mjs';

const MIN = 60000, DAY = 1440 * MIN, LEG = 10 * MIN;
export const kitchenTimes = [
  [0,'expire-flour'], [360,'draw'], [370,'mill-delivery'], [380,'grind'],
  [410,'return-flour'], [420,'deposit'], [430,'foot-home'],
  [720,'bake'], [765,'loaves'], [960,'bake'], [1005,'loaves'],
  [1020,'collect'], [1030,'home'], [1080,'supper']
];
export { sumUnits };
const openingLot = 'plot-winter-01.previous';
const split = (id,units) => ({id,crop:'wheat',units,atMs:-300*DAY});
const flour = (id,n) => ({...split(id,n*PORTION),origin:openingLot,atMs:-DAY});

export function pantry(state) {
  // The earlier grinding of 27 portions funded 12 past meals, 7 breakfasts
  // and the court's 3 + 5. All 56 reserve portions come from the other 1245.
  const sack = state.lots.find(l => l.id === 'mill-sack');
  sack.origin = openingLot;
  sack.atMs = -DAY;
  const homes = catalog.households.map(({id,homeId}) => {
    const n = state.people.filter(p=>p.householdId===id).length;
    const loaf = {...flour('opening.home.'+id,n),atMs:720*MIN,availableDay:1};
    return {householdId:id,homeId,bread:[loaf]};
  });
  return {
    opening:{origin:openingLot,ground:SACK,priorMeals:12*PORTION,breakfast:7*PORTION,
      bakery:3*PORTION,mill:sack.quantity*PORTION},
    store:[split('previous.wheat',1189*PORTION)],
    millRaw:[split('previous.wheat',28*PORTION)], millFlour:[],
    ovenReserve:[flour('opening.reserve',14)], homes, collecting:[],
    flour:[flour('opening.oven',3)], bread:[], trip:null, oven:null,
    service:null, consumed:7*PORTION, missed:0, waste:0, received:0, drawn:0,
    ground:0, firstFreshMeal:null, openingOrders:null
  };
}

export function pantryInHand(f) {
  return sumUnits(f.millRaw) + sumUnits(f.millFlour) + sumUnits(f.ovenReserve) +
    f.homes.reduce((n,h)=>n+sumUnits(h.bread),0) +
    f.collecting.reduce((n,c)=>n+sumUnits(c.parts),0);
}

function expire(f,rows,limit,now) {
  return rows.filter(l => {
    if (now-l.atMs < limit*DAY) return true;
    f.waste += l.units;
    useLot(f,l,'wasted');
    return false;
  });
}

// Cut a portion across lots if a previous lot ended partway through a loaf.
function pull(rows,units) {
  const result = [];
  while (units>0 && rows.length) {
    const lot = rows[0], n = Math.min(lot.units,units);
    result.push({...lot,units:n});
    lot.units -= n;
    units -= n;
    if (!lot.units) rows.shift();
  }
  return result;
}

function ageStocks(state,at) {
  const f = state.farm, sack = state.lots.find(l=>l.id==='mill-sack');
  if (sack.quantity && at-sack.atMs>=14*DAY) {
    const active = state.jobs.find(j=>j.lotId===sack.id &&
      ['reserved','carrying','arrived'].includes(j.phase));
    if (active) { active.phase = 'spoiled'; active.finishedAt = at; }
    f.waste += sack.quantity*PORTION;
    sack.quantity = 0;
    sack.holderId = 'waste';
  }
  f.store = expire(f,f.store,450,at);
  f.millRaw = expire(f,f.millRaw,450,at);
  f.millFlour = expire(f,f.millFlour,14,at);
  f.flour = expire(f,f.flour,14,at);
  f.ovenReserve = expire(f,f.ovenReserve,14,at);
  f.bread = expire(f,f.bread,2,at);
  for (const h of f.homes) h.bread = expire(f,h.bread,2,at);
}

function send(state,parts,at,mode) {
  const raw = mode==='cart', from = raw ? 'granary' : 'mill', to = raw ? 'mill' : 'bakehouse';
  const id = (raw?'mill-':'flour-')+at;
  departTransport(state,id,'carter',from,to,[...new Set(parts.map(p=>p.id))],at,LEG,mode);
  state.farm.trip = {id,phase:raw?'to-mill':'to-oven',workerId:'carter',from,to,
    tool:raw?'cart':'flour-sack',parts,startMs:at,dueMs:at+LEG};
}

function deliver(state,at,phase) {
  const f = state.farm, j = f.trip;
  if (j?.phase!==phase || j.dueMs!==at) return;
  arriveTransport(state,j.id,at);
  const raw = phase==='to-mill', dest = raw ? f.millRaw : f.flour;
  for (const lot of j.parts) {
    // Two draws can share a source sack. Keep its original harvest date.
    const match = dest.find(l=>l.id===lot.id && l.atMs===lot.atMs);
    if (match) match.units += lot.units;
    else dest.push(lot);
  }
  returnTransport(state,j.id,at);
  Object.assign(j,{phase:'return',from:j.to,to:j.from,parts:[],startMs:at,dueMs:at+LEG});
}

function finishReturn(state,at) {
  const j = state.farm.trip;
  if (j?.phase==='return' && j.dueMs===at) {
    finishTransport(state,j.id,at);
    state.farm.trip = null;
  }
}

const guests = (state,day) => day ? state.people.map(p=>p.id) : catalog.orders.map(o=>o.buyerId);
const atHome = (state,id) => {
  const person = state.people.find(p=>p.id===id);
  return state.farm.homes.find(h=>h.householdId===person.householdId);
};

// One member of each household carries the loaves home. Keeping this leg
// separate from supper lets a save capture the bread still on the road.
function collect(state,day,at,canWork) {
  const f = state.farm;
  f.bread = expire(f,f.bread,2,at);
  for (const id of guests(state,day)) {
    if (sumUnits(f.bread)<PORTION) break;
    const {householdId,homeId} = atHome(state,id);
    let trip = f.collecting.find(c=>c.householdId===householdId);
    if (!trip) {
      // A household member on watch, at the flock or at the hearth cannot
      // collect for the family. Agnes can issue her own household's bread
      // on the bakehouse premises during the last hour of her duty.
      const minute = (at%DAY)/MIN;
      const member = state.people.find(p=>p.householdId===householdId && p.id!=='king' &&
        !f.services.employed[p.id] && canWork(p.id) &&
        !catalog.shifts.some(s=>s.personId===p.id && s.duty!=='bake' &&
          s.startMin<minute+10 && minute<s.endMin));
      if (!member) continue;
      employ(state,member.id,'collect',householdId,at);
      trip = {householdId,workerId:member.id,from:'bakehouse',to:homeId,
        startMs:at,dueMs:at+LEG,parts:[]};
      f.collecting.push(trip);
    }
    trip.parts.push(...pull(f.bread,PORTION));
  }
}

function supper(state,day,at) {
  const f = state.farm, served = [], waiting = [], parts = [];
  for (const id of guests(state,day)) {
    const h = atHome(state,id);
    h.bread = expire(f,h.bread,2,at);
    if (sumUnits(h.bread.filter(l=>(l.availableDay ?? 0)<=day))<PORTION) {
      waiting.push(id);
      continue;
    }
    const meal = pull(h.bread,PORTION);
    for (const part of meal) useLot(f,part,'eaten');
    consume(state,id,PORTION,at);
    f.consumed += PORTION;
    served.push(id);
    parts.push(...meal.map(l=>({...l,personId:id,householdId:h.householdId})));
  }
  f.missed += waiting.length;
  f.service = {tickMs:at,served,waiting,parts,collectorIds:f.collectorIds ?? []};
  if (!day) f.openingOrders = {...f.service,filled:catalog.orders.filter(o=>served.includes(o.buyerId)).map(o=>o.id)};
  const fresh = parts.find(l => l.origin!==openingLot && l.origin!=='previous.wheat');
  if (fresh && !f.firstFreshMeal) f.firstFreshMeal = {tickMs:at,...fresh};
}

export function kitchen(state,step,at,canWork) {
  const f = state.farm, day = Math.floor(at/DAY), need = state.people.length*PORTION;
  // A load secured in the barn until the next shift leaves time for the
  // short morning run. A cart already on the road stays booked.
  const secured = f.haul?.phase==='load' && f.haul.resumeMs>at+70*MIN && f.roadOpen;
  const free = () => (!f.haul || secured) && !f.trip && !f.transport.active && canWork('carter');
  // Replenish the working day's flour and one day of reserve. Leave the
  // mill's extra two days dry until needed.
  const grindNeed = () => Math.min(need,Math.max(0,2*need-sumUnits(f.flour)-sumUnits(f.millFlour)));
  switch (step) {
    case 'expire-flour': ageStocks(state,at); break;
    case 'draw': {
      if (!day) return;
      ageStocks(state,at);
      f.flour.push(...f.ovenReserve.splice(0));
      if (!free() || !cartReady(state) || !canWork('miller') || f.missing.includes('wheel')) return;
      const want = 2*need+grindNeed()-sumUnits(f.millRaw);
      if (want<=0) return;
      const parts = takeGrain(f.store,Math.min(want,SACK),at);
      if (!parts.length) return;
      send(state,parts,at,'cart');
      f.drawn += sumUnits(parts);
      break;
    }
    case 'mill-delivery': deliver(state,at,'to-mill'); break;
    case 'grind': {
      finishReturn(state,at);
      if (!day || f.trip || !canWork('miller') || f.missing.includes('wheel')) return;
      const parts = takeGrain(f.millRaw,grindNeed(),at);
      if (parts.length) {
        employ(state,'miller','miller',parts[0].id,at);
        f.trip = {phase:'grinding',workerId:'miller',tool:'stones',
          from:'mill',to:'mill',parts,startMs:at,dueMs:at+30*MIN};
      }
      break;
    }
    case 'return-flour': {
      // Flour stranded at the mill reaches its exact deadline at 06:50.
      f.millFlour = expire(f,f.millFlour,14,at);
      if (f.trip?.phase==='grinding' && f.trip.dueMs===at) {
        const units = sumUnits(f.millFlour);
        f.ground += sumUnits(f.trip.parts);
        f.millFlour.push(...f.trip.parts.map(l=>({...l,origin:l.id,grainAtMs:l.atMs,atMs:at})));
        finishWork(state,'miller',{units},{units:sumUnits(f.millFlour)},at);
        f.trip = null;
      }
      if (!free() || !f.roadOpen) return;
      const parts = pull(f.millFlour,need);
      if (parts.length) send(state,parts,at,'foot');
      break;
    }
    case 'deposit': deliver(state,at,'to-oven'); break;
    case 'foot-home': finishReturn(state,at); break;
    case 'bake': {
      if (f.oven || at%DAY!==(day?720:960)*MIN) return;
      ageStocks(state,at);
      const sack = state.lots.find(l=>l.id==='mill-sack');
      if (sack.holderId==='baker' && sack.quantity) {
        f.flour.push({...flour(sack.id,sack.quantity),atMs:sack.atMs});
        sack.quantity = 0;
      }
      if (!canWork('baker') || ['oven','water','fuel'].some(x=>f.missing.includes(x))) return;
      const want = (day ? need : catalog.orders.length*PORTION)-sumUnits(f.bread);
      const units = Math.min(want,Math.floor(sumUnits(f.flour)/PORTION)*PORTION);
      if (units>0) {
        employ(state,'baker','baker',f.flour[0].id,at);
        f.oven = {workerId:'baker',tool:'oven',startMs:at,dueMs:at+45*MIN,
          parts:pull(f.flour,units)};
      }
      break;
    }
    case 'loaves': {
      if (f.oven?.dueMs!==at) return;
      const units = sumUnits(f.bread);
      f.bread.push(...f.oven.parts.map(l=>({...l,flourAtMs:l.atMs,atMs:at})));
      finishWork(state,'baker',{units},{units:sumUnits(f.bread)},at);
      f.oven = null;
      break;
    }
    case 'collect': collect(state,day,at,canWork); break;
    case 'home':
      f.collectorIds = [];
      for (const trip of f.collecting) {
        if (trip.dueMs!==at) throw new Error('Wrong bread collection time');
        const home = f.homes.find(h=>h.householdId===trip.householdId);
        const units = sumUnits(home.bread);
        // The opening orders must be eaten before tomorrow's home reserves.
        if (!day) home.bread.unshift(...trip.parts);
        else home.bread.push(...trip.parts);
        finishWork(state,trip.workerId,{units},{units:sumUnits(home.bread)},at);
        f.collectorIds.push(trip.workerId);
      }
      f.collecting = [];
      break;
    case 'supper': supper(state,day,at); break;
    default: throw new Error('Unknown bakery step');
  }
}
