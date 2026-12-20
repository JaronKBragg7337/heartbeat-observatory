// Farm trial. This is an optional extension of the same M0 clock, team, flour
// cargo and history. No animation, frame or camera position creates work.
import { createLandRegistry } from './land.mjs';
import { furrowView, passDurationMs, stageAt, ripeAt } from './furrows.mjs';
import { openingSownMs } from './crop-dates.mjs';
import { CAPACITY, PORTION, harvest, sacksFor, seedRequired } from './grain.mjs';
import { kitchen, kitchenTimes, pantry, pantryInHand, sumUnits } from './provisions.mjs';
import { haul, retireCargo } from './haul.mjs';
import { makeCottage, cottageStep, cottageTimes, checkCottage } from './cottage.mjs';

import { initServices, ready, wear, cartFault, maintain, employ, finishWork, putStock, useLot } from './services.mjs';

const MIN = 60000, DAY = 1440*MIN;
const missingIds = new Set(['field1','field2','carter','miller','goodwife','baker',
  'ox-1','ox-2','plough','harrow','sickle','fork','flail','basket','measure','sacks',
  'horse-1','horse-2','cart','hoist','repair-kit','wheel','oven','water','fuel']);
const phaseNames = ['winter','spring','fallow'];
const rotation = (plot,year) => phaseNames[(phaseNames.indexOf(plot.field)+year)%3];
const cropFor = (field,n) => field === 'winter' ? (n<=10 ? 'wheat':'rye') :
  field === 'spring' ? (n<=5 ? 'barley':n<=10 ? 'oats':'peas') : 'fallow';
const plotOf = (f,id) => f.plots.find(p=>p.id===id);
const batchOf = (f,id) => f.batches.find(b=>b.id===id);
const canUse = (f,...items) => items.every(id=>!f.missing.includes(id));
const booked = (state,id) => state.jobs.some(j=>j.workerId===id &&
  ['reserved','carrying','arrived'].includes(j.phase));

function requireThat(ok,message) {
  if (!ok) throw new Error(message);
}

export function startFarm(state,{strips,capacity=CAPACITY,missing=[],roadOpen=true,cottageFrom}) {
  requireThat(state.people.length===14,'Use the fourteen-person slice for the farm');
  requireThat(Number.isSafeInteger(capacity) && capacity>=1189*PORTION && capacity<=CAPACITY,
    'Invalid granary capacity');
  requireThat(Array.isArray(missing) && missing.every(id=>missingIds.has(id)) &&
    new Set(missing).size===missing.length && typeof roadOpen==='boolean','Invalid trial conditions');
  const land = createLandRegistry(strips);
  const plots = land.plots.map(p=>{
    const planted = p.crop!=='fallow';
    requireThat(p.crop===cropFor(p.field,p.stripIndex) &&
      p.areaCm2===(planted?9800000:11000000), 'Unexpected farm survey');
    passDurationMs(p);
    const sownMs = openingSownMs(p.field,p.stripIndex);
    return {...p,sownMs,soil:planted?'planted':'rested',pass:null,cutLanes:0,standing:planted,season:0,
      // Crop ground uses 4.9 m, leaving grass margins on wider strips.
      cropAreaCm2:Math.min(p.areaCm2,490*20000)};
  });
  state.farm = {
    ...pantry(state), plots, capacity, missing:[...missing], roadOpen,
    batches:[], parish:[], seeds:[], usedSeed:0, harvested:0, plough:null,
    reaper:null, barn:null, haul:null, recall:null, lastBlock:null
  };
  initServices(state);
  if(cottageFrom!==undefined){
    requireThat(Number.isSafeInteger(cottageFrom)&&cottageFrom>=state.tickMs,'Invalid cottage date');
    state.farm.cottage=makeCottage(cottageFrom);
  }
  startPass(state,0,state.tickMs);
  checkFarm(state);
}

function blocked(f,at,reason,plotId) {
  f.lastBlock = {tickMs:at,reason,plotId};
}

// Rested land gets an early and late summer pass. The second can run
// alongside the reaper on a different strip. Autumn and spring rotate.
function startPass(state,day,at) {
  const f = state.farm, year = Math.floor(day/360), d = day%360;
  const sow = d>=104;
  const field = sow ? (d>=284?'spring':'winter') : 'fallow';
  const second = !sow && at%DAY===540*MIN;
  const index = sow ? d-(field==='spring'?284:104)+1 : second?d:d+1;
  if (index<1 || index>13 || f.plough) return;
  const p = f.plots.find(p=>rotation(p,year + Number(sow))===field && p.stripIndex===index);
  if (p.standing || (f.reaper && f.reaper.plotId===p.id)) return blocked(f,at,'crop still standing',p.id);
  if (!canUse(f,'field2','ox-1','ox-2') || !ready(state,'plough') ||
      (sow && !canUse(f,'harrow'))) return blocked(f,at,'missing field crew or tool',p.id);
  if (second && p.soil!=='broken') return blocked(f,at,'soil not broken',p.id);
  const crop = cropFor(field,index);
  let seed = null;
  if (sow) {
    const need = seedRequired(crop,p.cropAreaCm2);
    const i = f.seeds.findIndex(l=>l.crop===crop && l.units>=need && at-l.atMs<450*DAY);
    if (i<0) return blocked(f,at,'missing '+crop+' seed',p.id);
    const source = f.seeds[i];
    seed = {...source,units:need};
    source.units -= need;
    if (!source.units) f.seeds.splice(i,1);
  }
  employ(state,'field2','farmer',p.id,at);
  f.plough = {plotId:p.id,crop,workerId:'field2',sowerId:sow?'field2':null,seed,
    result:sow?'planted':second?'seedbed':'broken',
    tools:sow?['ox-1','ox-2','plough','harrow']:['ox-1','ox-2','plough'],
    startMs:at,dueMs:at+passDurationMs(p,sow),season:year+Number(sow)};
}

function finishPass(state,at) {
  const f=state.farm;
  const job = f.plough, p = plotOf(f,job.plotId);
  const before = {soil:p.soil};
  p.soil = job.result;
  p.pass = job;
  p.cutLanes = 0;
  p.crop = job.crop;
  p.sownMs = job.seed ? at : null; // The entire strip is ready when its last patch ripens.
  p.standing = !!job.seed;
  p.season = job.season;
  if (job.seed) f.usedSeed += job.seed.units;
  finishWork(state,job.workerId,before,{soil:p.soil},at);
  wear(state,'plough');
  f.plough = null;
}

function reap(state,at) {
  const f=state.farm;
  if (!canUse(f,'field1') || !ready(state,'sickle') || f.reaper || f.services.employed.field1) return;
  const p = f.plots.filter(p=>p.standing && ripeAt(p.crop,p.sownMs)<=at)
    .sort((a,b)=>ripeAt(a.crop,a.sownMs)-ripeAt(b.crop,b.sownMs))[0];
  if (!p) return;
  const id = p.id+'.'+p.season;
  requireThat(!batchOf(f,id),'Repeated harvest');
  employ(state,'field1','harvester',id,at);
  f.batches.push({id,plotId:p.id,crop:p.crop,phase:'cutting',atMs:at,
    ownerId:'croft',harvesterId:'field1',thresherId:null,
    gross:0,areaCm2:p.cropAreaCm2,cutLanes:0,sacks:[]});
  f.reaper = {batchId:id,plotId:p.id,workerId:'field1',tool:'sickle',startMs:at,dueMs:at+10*MIN};
}

function bind(state,at) {
  const f=state.farm;
  const job = f.reaper, b = batchOf(f,job.batchId), p = plotOf(f,b.plotId);
  const full = harvest(b.crop,b.areaCm2).gross;
  b.cutLanes = ++p.cutLanes;
  const gross = Math.floor(full*b.cutLanes/7);
  f.harvested += gross-b.gross;
  b.gross = gross;
  if (b.cutLanes<7) {
    job.startMs = at;
    job.dueMs = at + 10*MIN;
    return;
  }
  p.standing = false;
  p.soil='stubble';
  finishWork(state,job.workerId,{area:0},{area:b.areaCm2},at);
  wear(state,'sickle');
  b.phase = 'drying';
  b.readyMs = at+DAY;
  f.reaper = null;
}

// Every sheaf is cut in the 09:00 round. Expire from its first cut, even if
// an interrupted cart has been standing in the lane for over a year.
function expireHarvest(f,at) {
  const expired = l=>at-l.atMs>=450*DAY;
  for (const bin of ['store','seeds','parish']) {
    const kept = [];
    for (const l of f[bin]) {
      if (expired(l)) {
        f.waste+=l.units;
        useLot(f,l,'wasted');
      }
      else kept.push(l);
    }
    f[bin] = kept;
  }
  const old = f.batches.filter(b=>expired(b) && !['stored','spoiled'].includes(b.phase));
  if (!old.length) return;
  const ids = new Set(old.map(b=>b.id));
  const trip=f.haul?.tripId;
  retireCargo(f,ids,at);
  if (trip && !f.haul && f.transport.active?.id===trip) {
    f.transport.lost.push({...f.transport.active,phase:'spoiled',at});
    delete f.services.employed[f.transport.active.workerId];
    f.transport.active=null;
  }
  if (ids.has(f.barn?.batchId)) f.barn = null;
  for (const b of old) {
    f.waste += b.splitMs===undefined?b.gross:sumUnits(b.sacks);
    for (const l of b.sacks) useLot(f,l,'wasted');
    b.splitMs ??= at;
    b.sacks = [];
    b.phase = 'spoiled';
  }
}

function startBarn(state,at) {
  const f=state.farm;
  if (f.barn || f.services.employed.field1 || !canUse(f,'field1','flail','basket','measure','sacks')) return;
  const b = f.batches.find(l=>l.phase==='barn');
  if (!b) return;
  b.phase = 'threshing';
  employ(state,'field1','harvester',b.id,at);
  b.thresherId='field1';
  f.barn = {batchId:b.id,workerId:'field1',tool:'flail',startMs:at,dueMs:at+20*MIN};
}

function workBarn(state,at) {
  const f=state.farm;
  const job = f.barn, b = batchOf(f,job.batchId);
  job.startMs = at;
  job.dueMs = at+10*MIN;
  if (b.phase==='threshing') {
    b.phase = 'winnowing';
    job.tool = 'basket';
  } else if (b.phase==='winnowing') {
    b.phase = 'bagging';
    job.tool = 'measure';
  } else {
    const parts = harvest(b.crop,b.areaCm2);
    requireThat(b.phase==='bagging' && b.gross===parts.gross,'Invalid barn load');
    const lot = (suffix,units) => ({id:b.id+'.'+suffix,crop:b.crop,units,atMs:b.atMs});
    putStock(f.parish,lot('tithe',parts.parish));
    putStock(f.seeds,lot('seed',parts.seed));
    b.sacks = sacksFor(parts.usable).map((n,i)=>({...lot('sack'+(i+1),n),holderId:'barn'}));
    b.packed = b.sacks.map(s=>({id:s.id,originalUnits:s.units}));
    finishWork(state,job.workerId,{units:0},{units:sumUnits(b.sacks)},at);
    b.splitMs = at;
    b.phase = 'bagged';
    f.barn = null;
  }
}

// The clock wakes only at a duty boundary or a work completion. Break ties
// by finishing existing work first, then running the entries in list order.
const daily = [...kitchenTimes,[480,'barn'],[540,'fields'],[540,'load'],[620,'gather'],
  [780,'maintenance'],[810,'repaired'],[840,'summer']].sort((a,b)=>a[0]-b[0]);
// Bread deliveries and supper are settled before the cottage on ties.
const withCottage=[...daily,...cottageTimes.map(([m,step])=>[m,step,true])].sort((a,b)=>a[0]-b[0]);
const workers = ['recall','plough','reaper','barn','haul'];
function available(state,id) {
  return canUse(state.farm,id) && !booked(state,id) && !state.farm.services.employed[id];
}

function duty(state,step,at) {
  const f = state.farm, day = Math.floor(at/DAY), d = day%360;
  const canWork = id => available(state,id);
  switch (step) {
    case 'fields':
      expireHarvest(f,at);
      reap(state,at);
      if ((d>=1 && d<=13) || d>=104) startPass(state,day,at);
      break;
    case 'summer':
      if (d<13) startPass(state,day,at);
      break;
    case 'barn': startBarn(state,at); break;
    case 'maintenance': maintain(state,at); break;
    case 'repaired': if (f.services.repair) maintain(state,at); break;
    case 'load':
    case 'gather': haul(state,step,at,canWork); break;
    default: kitchen(state,step,at,canWork);
  }
}

function complete(state,name,at) {
  const f = state.farm;
  switch (name) {
    case 'recall':
      for (const item of state.team) {
        item.holderId='miller';
        item.placeId='farm';
      }
      f.returnedMs = at;
      f.recall = null;
      break;
    case 'plough': finishPass(state,at); break;
    case 'reaper': bind(state,at); break;
    case 'barn': workBarn(state,at); break;
    case 'haul':
      delete f.haul.resumeMs;
      haul(state,'next',at,id=>available(state,id));
      break;
  }
}

export function advanceFarm(state,end) {
  const f = state.farm;
  const from = state.tickMs;
  // Bound the work of one malformed command without limiting a continued reign.
  requireThat(end-from<=36000*DAY,'Split waits longer than a century');
  const until = limit=>{
    for (;;) {
      let next = null, time = Infinity;
      for (const key of workers) {
        const at = f[key]?.dueMs;
        if (at!=null && at<time) { time = at; next = key; }
      }
      if (time>limit) return;
      complete(state,next,time);
      requireThat(f[next]?.dueMs==null || f[next].dueMs>time,'Worker failed to progress');
    }
  };
  for (let d=Math.floor(from/DAY);d<=Math.floor(end/DAY);d++) {
    for (const [minute,step,cottage] of (f.cottage?withCottage:daily)) {
      const at = d*DAY+minute*MIN;
      if (at<=from || at>end) continue;
      until(at);
      if(cottage)cottageStep(state,step,at,id=>available(state,id));
      else duty(state,step,at);
    }
  }
  until(end);
}

export function changeFarm(state,action) {
  const f = state.farm, at = state.tickMs;
  requireThat(f,'Farm is not enabled');
  if (action==='break-cart' || action==='repair-cart') {
    cartFault(state,action==='repair-cart');
  } else if (action==='recall') {
    requireThat(!f.recall && state.team.every(t=>t.holderId==='guard'),'Team already released');
    requireThat(f.roadOpen && canUse(f,'cart','horse-1','horse-2'),'Cannot return the team');
    f.recall = {workerId:'guard',from:'crossing',to:'farm',startMs:at,dueMs:at+10*MIN};
  } else {
    const open = action==='open-road';
    requireThat((open || action==='block-road') && f.roadOpen!==open,'No such change to the road');
    f.roadOpen = open;
    for (const job of [f.recall,f.haul]) {
      if (!job) continue;
      if (open) {
        // Leave enough time before the end of Maud's shift even with eight
        // sacks. Resume outside the morning slot on the next available shift.
        let resumeMs = at;
        if (job===f.haul) {
          const midnight = at-at%DAY;
          const window = midnight+540*MIN;
          if (at<window) resumeMs = window;
          else if (at>midnight+615*MIN) resumeMs = window+DAY;
          job.resumeMs = resumeMs;
        }
        job.startMs += resumeMs-job.stoppedMs;
        job.dueMs = resumeMs+job.remainingMs;
        delete job.stoppedMs;
        delete job.remainingMs;
      } else {
        // Closing again while queued must not add work to the trip.
        job.stoppedMs = Math.max(at,job.resumeMs??at);
        job.remainingMs = job.dueMs-job.stoppedMs;
        delete job.resumeMs;
        job.dueMs = null;
      }
    }
  }
  return {kind:action,tickMs:at};
}

const notYetSplit = b => b.splitMs===undefined;
function incoming(f) {
  return f.batches.reduce((n,b)=>n+(notYetSplit(b)?b.gross:sumUnits(b.sacks)),0);
}

// Lots held by a carrier or reserved for processing appear on only one side
// of the ledger. The M0 cargo remains authoritative until it enters the oven.
export function checkFarm(state) {
  const f = state.farm;
  checkCottage(state);
  const stored = sumUnits(f.store);
  const unissued = state.lots.find(l=>l.id==='mill-sack').quantity*PORTION;
  const counted = pantryInHand(f)+unissued+stored+sumUnits(f.flour)+sumUnits(f.bread)+f.waste+
    f.consumed+sumUnits(f.trip?.parts ?? [])+sumUnits(f.oven?.parts ?? [])+
    sumUnits(f.seeds)+sumUnits(f.parish)+f.usedSeed+(f.plough?.seed?.units??0)+incoming(f);
  requireThat(Number.isSafeInteger(counted) && counted===1260*PORTION+f.harvested,'Farm stock changed without a source');
  const diners = Object.values(f.services.consumption).reduce((n,r)=>n+r.fed,0);
  requireThat(diners===f.consumed,'Missing meal or double issue');
  const job=f.transport.active;
  if (job) requireThat(f.services.employed[job.workerId]?.subject===job.id,'Carrier missing');
  requireThat(stored>=0 && stored<=f.capacity,'Granary overflow');
  const ids = new Set();
  for (const lot of [...f.store,...f.seeds,...f.parish,...f.batches.flatMap(b=>b.sacks)]) {
    requireThat(!ids.has(lot.id) && lot.units>0 && Number.isSafeInteger(lot.units),'Invalid or repeated grain lot');
    ids.add(lot.id);
  }
}

export function farmBusy(state,id) {
  const f = state.farm;
  if (!f) return false;
  const haulJob = f.haul && !f.haul.tripId && state.tickMs<f.haul.resumeMs ? null:f.haul;
  return !!f.services.employed[id] ||
    [haulJob,f.trip,f.oven,f.plough,f.barn,f.reaper,...f.collecting].some(j=>
      j && [j.workerId,j.sowerId,j.helperId].includes(id));
}

// Facts available to Fate and the court. A bad wheel is a transport fact.
// A failed opening purchase is distinct from a household missing a meal.
export function supplyFacts({state}) {
  const f=state.farm;
  if (!f) return null;
  const cart=f.services.equipment.cart;
  return {
    tickMs:state.tickMs,roadOpen:f.roadOpen,teamHeld:state.team.some(t=>t.holderId==='guard'),
    cartBroken:cart.broken || cart.wear>=cart.limit,repair:f.services.repair?.item??null,
    storedBreadGrain:sumUnits(f.store.filter(l=>l.crop==='wheat'||l.crop==='rye')),
    grainAtMill:sumUnits(f.millRaw),flourAtMill:sumUnits(f.millFlour),
    flourAtOven:sumUnits(f.flour)+sumUnits(f.ovenReserve),loavesWaiting:sumUnits(f.bread),
    breadAtHome:f.homes.map(h=>({householdId:h.householdId,units:sumUnits(h.bread)})),
    cartTrip:f.transport.active?.phase??null,
    unfilledOrders:f.openingOrders?.waiting??[],
    lastSupperMs:f.service?.tickMs??null,
    ...(f.cottage?{missedBread:f.service?.tickMs>=DAY?f.service.waiting:[]}:{}),
    wentWithout:f.cottage?.last?.empty??(f.service?.tickMs>=DAY ? f.service.waiting : [])
  };
}

export function farmView({state}) {
  const f = state.farm, now = state.tickMs;
  if (!f) return null;
  const fields = f.plots.map(p=>{
    const active = f.plough?.plotId===p.id ? f.plough : null;
    const job = active ?? p.pass;
    const soil = job ? furrowView(p,now-job.startMs,!!job.seed) : null;
    const cutting = f.reaper?.plotId===p.id ? f.reaper : null;
    const cutCm = p.cutLanes*20000 + (cutting ? Math.floor((now-cutting.startMs)/30) : 0);
    const seedInSoil = job?.seed ? Math.floor(job.seed.units*soil.seededCm/140000) : 0;
    return {id:p.id,crop:active?.crop??p.crop,soil,sownMs:active?null:p.sownMs,
      passStartMs:job?.startMs??null,seedInSoil,seedInHand:(job?.seed?.units??0)-seedInSoil,
      stage:active ? (soil.sweep==='sow'?'sowing':'ploughing') :
        p.standing ? stageAt(p.crop,p.sownMs,now) : p.cutLanes?'stubble':p.pass?'turned':'fallow',
      harvestedCm:cutCm};
  });
  const sheaves = f.batches.filter(b=>b.splitMs===undefined && b.cutLanes>0).map(b=>({
    batchId:b.id,plotId:b.plotId,lanes:b.cutLanes,crop:b.crop,readyMs:b.readyMs??null,
    holderId:f.haul?.batchId===b.id ? f.haul.holderId :
      ['cutting','drying'].includes(b.phase)?b.plotId:'barn',
    phase:b.phase==='drying' && now>=b.readyMs?'dry':b.phase
  }));
  const securedLoad = f.haul && !f.haul.tripId && now<f.haul.resumeMs;
  const hauling = f.haul && {...f.haul,
    paused:f.haul.dueMs==null || !!securedLoad,
    workerId:securedLoad?null:f.haul.workerId,helperId:securedLoad?null:f.haul.helperId};
  const sacks = f.batches.flatMap(b=>b.sacks).map(s=>securedLoad && s.id===f.haul.sackId ?
    {...s,holderId:f.haul.phase==='load'?'barn':'cart'}:s);
  return {...(f.cottage&&now>=f.cottage.from?{cottage:f.cottage}:{}),tickMs:now,fields,plough:f.plough,reaper:f.reaper,barn:f.barn,haul:hauling,sheaves,
    stores:f.store,stored:sumUnits(f.store),capacity:f.capacity,received:f.received,
    sacks,inProcess:incoming(f),harvested:f.harvested,
    seed:sumUnits(f.seeds),usedSeed:f.usedSeed,parish:sumUnits(f.parish),
    drawn:f.drawn,ground:f.ground,consumed:f.consumed,missed:f.missed,waste:f.waste,
    service:f.service,openingOrders:f.openingOrders,firstFreshMeal:f.firstFreshMeal,
    transport:f.transport.active,equipment:f.services.equipment,employed:f.services.employed,
    repair:f.services.repair,consumption:f.services.consumption,
    reserves:{mill:sumUnits(f.millRaw),oven:sumUnits(f.ovenReserve)+sumUnits(f.flour),
      homes:f.homes.reduce((n,h)=>n+sumUnits(h.bread),0)},
    roadOpen:f.roadOpen,team:state.team,recall:f.recall,trip:f.trip,oven:f.oven,lastBlock:f.lastBlock};
}
