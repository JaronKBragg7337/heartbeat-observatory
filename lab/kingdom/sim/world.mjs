// Kingdom • Milestone 0. Commands are discrete simulation changes, never render frames.
// Save only plain data. A loaded snapshot has to agree with the entire ordered history.
import { catalog, validateCatalog, peopleFor } from './catalog.mjs';
import { coins, countF, exchange, openTreasury, PENNY } from './money.mjs';

import { startFarm, changeFarm, advanceFarm, checkFarm, farmBusy } from './farm.mjs';
export { farmView, supplyFacts } from './farm.mjs';
export { traceItem } from './history.mjs';

const MIN = 60000, DAY = 1440 * MIN;
const START = 14 * 60 * MIN; // milliseconds since midnight on the opening 1 July
const RULES = 1, MAP = 1;
const idOK = id => typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/.test(id);
function check(condition, message) { if (!condition) throw new Error(message); }
function lookup(rows, id) {
  const row = rows.find(r => r.id === id);
  check(row, 'Unknown record ' + id);
  return row;
}
function same(a,b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' ||
      Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b,k) && same(a[k],b[k]));
}
function freeze(object) {
  if (!object || typeof object !== 'object' || Object.isFrozen(object)) return object;
  for (const value of Object.values(object)) freeze(value);
  return Object.freeze(object);
}

// A rules revision owns one immutable catalog across every open world.
freeze(catalog);

// Planar coordinates in world.json metres. Keep the stair's actual rise in the travel time.
const stair = [[-18,16.1,-3.12],[-17.4,16.1,-3.12],[-17.4,14,-3.12],
  [-10.14,14,-3.12],[-6.5,14,0],[-2.4,14,0]];
const distance = (a,b) => Math.hypot(...a.map((v,i) => b[i]-v));
const walkLength = stair.slice(1).reduce((n,p,i) => n + distance(stair[i],p),0);
export const routes = freeze({
  pay: { id:'pay', from:'vault', to:'hall', duty:'cashier', receivingDuty:'petition', workerId:'clerk', receiverId:'miller',
    lotId:'hire-writ', durationMs:Math.ceil(walkLength * 1000 / 1.4), path:stair },
  // A timed, offstage route for the independent cargo test. No cart, horse or new scenery.
  flour: { id:'flour', from:'mill', to:'bakehouse', duty:'carry', receivingDuty:'bake', workerId:'carter', receiverId:'baker',
    lotId:'mill-sack', durationMs:200000, path:null }
});

function initial({ profile, vaultF, seed }) {
  check(Number.isSafeInteger(seed) && seed >= 0 && seed <= 0xffffffff, 'Invalid opening seed');
  const people = peopleFor(profile);
  const hireCase = lookup(catalog.cases,'missing-team');
  const { days, paidDays, dailyF } = hireCase.hire;
  const owedF = (days - paidDays) * dailyF;
  check(Number.isSafeInteger(owedF) && owedF > 0 && hireCase.creditorId === routes.pay.receiverId, 'Invalid hire');
  for (const r of Object.values(routes)) {
    lookup(catalog.places,r.from);
    lookup(catalog.places,r.to);
    check(lookup(people,r.workerId).placeId === r.from && lookup(people,r.receiverId).placeId === r.to,
      'Journey endpoints do not match the cast');
  }
  const purses = catalog.households.map(h => ({ id:h.id, holderId:null, stock:coins() }));
  return {
    tickMs:START, seed, people, lawIds:catalog.laws.map(l => l.id),
    // Institutions can hold property but cannot be assigned as a worker.
    custodians:[{ id:'guard', placeId:'crossing' },{ id:'crown', placeId:'vault' },{ id:'manor', placeId:'farm' }],
    hire:{ id:hireCase.id, creditorId:hireCase.creditorId, ...hireCase.hire, owedF, settledAt:null },
    money:{ ...openTreasury(vaultF), manor:coins(), pouch:{ holderId:null, stock:coins() }, purses },
    team:['cart','horse-1','horse-2'].map(id => ({ id, ownerId:'miller', holderId:'guard', placeId:'crossing' })),
    lots:[
      { id:'hire-writ', goodId:'writ', quantity:1, ownerId:'crown', holderId:'vault' },
      { id:'mill-sack', goodId:'flour', quantity:5, ownerId:'miller', holderId:'mill' }
    ],
    jobs:[], receipts:[]
  };
}

export function createWorld({ worldId = globalThis.crypto.randomUUID(), profile = 'food',
                              vaultF = 40 * PENNY, seed = 1300, farm } = {}) {
  check(idOK(worldId), 'Invalid world ID');
  validateCatalog();
  const settings = { profile, vaultF, seed };
  const state = initial(settings);
  // Preserve every byte of the original M0 opening if no survey is supplied.
  if (farm!==undefined) {
    settings.farm = structuredClone(farm);
    startFarm(state,settings.farm);
  }
  return freeze({ worldId, rulerId:'king', rulesVersion:RULES, mapVersion:MAP, revision:0,
    opening:{ settings, catalogVersion:catalog.version, date:'01 July', state }, state, chronicle:[] });
}

const active = j => ['reserved','carrying','arrived'].includes(j.phase);
function onDuty(id,duty,now,remaining = 0) {
  const time = now % DAY;
  return catalog.shifts.find(s => s.personId === id && s.duty === duty &&
    s.startMin * MIN <= time && time + remaining < s.endMin * MIN);
}
const latestShift = (state,r) => onDuty(r.workerId,r.duty,state.tickMs,r.durationMs);

export function availableF({ state }) {
  return countF(state.money.vault) - state.jobs.filter(j => j.phase === 'reserved').reduce((n,j) => n+j.amountF,0);
}

function reserve(state,order) {
  const r = Object.hasOwn(routes,order.routeId) && routes[order.routeId];
  check(r, 'Unknown route');
  check(!farmBusy(state,r.workerId) && !state.farm?.missing.includes(r.workerId),
    'Worker unavailable for delivery');
  const shift = latestShift(state,r);
  check(shift, 'No worker on duty for the full journey');
  check(!state.jobs.some(j => active(j) && (j.workerId === r.workerId || j.lotId === r.lotId)), 'Already reserved');
  const worker = lookup(state.people,r.workerId), lot = lookup(state.lots,r.lotId);
  check(worker.placeId === r.from && lot.holderId === r.from, 'Worker or cargo unavailable');
  if (state.farm && r.id==='flour') {
    check(lot.quantity>0 && state.tickMs-lot.atMs<14*DAY,'No sound flour remains');
    check(!state.farm.missing.includes(r.receiverId),'Receiver unavailable');
  }
  const amountF = r.id === 'pay' ? state.hire.owedF : 0;
  check(amountF <= availableF({state}), 'Insufficient silver, debt remains outstanding');
  if (r.id === 'pay') {
    check(amountF > 0 && state.money.pouch.holderId === null, 'Payment unavailable');
    exchange(state.money.vault, state.money.pouch.stock, amountF);
  }
  const job = { id:order.id, phase:'reserved', routeId:r.id, shiftId:shift.id, workerId:r.workerId,
    lotId:r.lotId, receiverId:r.receiverId, destination:r.to, amountF, reservedAt:state.tickMs,
    departure:null, due:null, finishedAt:null };
  state.jobs.push(job);
  return { kind:'reserved', jobId:job.id, workerId:job.workerId, lotId:job.lotId, amountF };
}

function depart(state,job) {
  const r = routes[job.routeId], worker = lookup(state.people,job.workerId), lot = lookup(state.lots,job.lotId);
  check(job.phase === 'reserved' && latestShift(state,r)?.id === job.shiftId, 'No valid reservation');
  check(worker.placeId === r.from && lot.holderId === r.from, 'Missing worker or cargo');
  if (job.amountF) {
    const moved = exchange(state.money.vault, state.money.pouch.stock, job.amountF);
    state.money.vault = moved.from;
    state.money.pouch = { holderId:worker.id, stock:moved.to };
  }
  worker.placeId = null;
  lot.holderId = worker.id;  // holder is the source of position throughout transport
  job.phase = 'carrying';
  job.departure = state.tickMs;
  job.due = state.tickMs + r.durationMs;
  return { kind:'loaded', jobId:job.id, holderId:worker.id, lotId:lot.id, amountF:job.amountF, due:job.due };
}

function handover(state,job) {
  const worker = lookup(state.people,job.workerId), receiver = lookup(state.people,job.receiverId);
  const r = routes[job.routeId];
  check(onDuty(worker.id,r.duty,state.tickMs) && onDuty(receiver.id,r.receivingDuty,state.tickMs),
    'Handover waits for both people to be on duty');
  const lot = lookup(state.lots,job.lotId);
  check(job.phase === 'arrived' && worker.placeId === job.destination &&
    receiver.placeId === job.destination && lot.holderId === worker.id, 'Handover requires the load and both people');
  if (job.amountF) {
    const pouch = state.money.pouch, purse = lookup(state.money.purses,receiver.householdId);
    check(pouch.holderId === worker.id && state.hire.owedF === job.amountF &&
      countF(pouch.stock) === job.amountF, 'Wrong payer, debt or pouch');
    const moved = exchange(pouch.stock,purse.stock,job.amountF);
    state.money.pouch = { holderId:null, stock:moved.from };
    purse.holderId = receiver.id;
    purse.stock = moved.to;
    state.hire.owedF = 0;
    state.hire.settledAt = state.tickMs;
  }
  lot.holderId = lot.ownerId = receiver.id;
  job.phase = 'delivered';
  job.finishedAt = state.tickMs;
  const receipt = { id:'delivery-' + job.id, jobId:job.id, lotId:lot.id, quantity:lot.quantity,
    from:worker.id, to:receiver.id, amountF:job.amountF, placeId:job.destination, tickMs:state.tickMs };
  state.receipts.push(receipt);
  return { kind:'delivered', receiptId:receipt.id };
}

// Events crossed by a skip use their own deadlines. Stable IDs decide simultaneous arrivals.
function advance(state,ms) {
  const end = state.tickMs + ms;
  check(Number.isSafeInteger(ms) && ms > 0 && Number.isSafeInteger(end) && end <= Number.MAX_SAFE_INTEGER - DAY, 'Invalid clock change');
  const pending = [];
  for (const job of state.jobs) {
    if (job.phase === 'carrying') pending.push({ job, at:job.due });
    if (job.phase === 'reserved') {
      const shift = lookup(catalog.shifts,job.shiftId);
      const midnight = job.reservedAt - job.reservedAt % DAY;
      pending.push({ job, at:midnight + shift.endMin * MIN - routes[job.routeId].durationMs });
    }
  }
  pending.sort((a,b) => a.at - b.at || (a.job.id < b.job.id ? -1 : a.job.id > b.job.id ? 1 : 0));
  const effects = [];
  for (const { job, at } of pending) {
    if (at > end) break;
    if (state.farm) {
      advanceFarm(state,at);
      state.tickMs = at;
    }
    if (job.phase === 'reserved') {
      job.phase = 'expired';
      job.finishedAt = at;
    } else {
      job.phase = 'arrived';  // approaching a person alone never settles the debt
      lookup(state.people,job.workerId).placeId = job.destination;
    }
    effects.push({ kind:job.phase, jobId:job.id, workerId:job.workerId, tickMs:at });
  }
  if (state.farm) advanceFarm(state,end);
  state.tickMs = end;
  return effects;
}

function transition(state,order) {
  if (order.kind === 'advance') return advance(state,order.ms);
  if (order.kind === 'farm') return [changeFarm(state,order.action)];
  if (order.kind === 'reserve') return [reserve(state,order)];
  const job = lookup(state.jobs,order.jobId);
  if (order.kind === 'depart') return [depart(state,job)];
  if (order.kind === 'handover') return [handover(state,job)];
  check(order.kind === 'cancel' && job.phase === 'reserved', 'Only an unloaded reservation can be cancelled');
  job.phase = 'cancelled';
  job.finishedAt = state.tickMs;
  return [{ kind:'released', jobId:job.id }];
}

function checkState(state,settings) {
  if (state.farm) checkFarm(state);
  const { vault, overflow, pouch, manor, purses } = state.money;
  const totalF = [vault,overflow,manor,pouch.stock,...purses.map(p => p.stock)].reduce((n,c) => n+countF(c),0);
  check(totalF === settings.vaultF, 'Silver lost or created');
  const paidF = state.receipts.reduce((n,r) => n+r.amountF,0);
  const { days, paidDays, dailyF, owedF } = state.hire;
  check(owedF >= 0 && paidF+owedF === (days-paidDays)*dailyF, 'Payment and debt disagree');
  const workers = new Set(), lots = new Set();
  let carriedF = 0;
  for (const job of state.jobs.filter(active)) {
    check(!workers.has(job.workerId) && !lots.has(job.lotId), 'Double booking');
    workers.add(job.workerId);
    lots.add(job.lotId);
    const worker = lookup(state.people,job.workerId), lot = lookup(state.lots,job.lotId);
    if (job.phase === 'reserved') {
      check(lot.holderId === worker.placeId && worker.placeId === routes[job.routeId].from, 'Missing reservation');
    } else {
      check(lot.holderId === worker.id && worker.placeId === (job.phase === 'arrived' ? job.destination : null),
        'Cargo and worker separated');
      if (job.amountF) check(pouch.holderId === worker.id, 'Missing carrier');
      carriedF += job.amountF;
    }
  }
  check(countF(pouch.stock) === carriedF && availableF({state}) >= 0, 'Pouch or reservation mismatch');
}

const fields = { farm:'action', advance:'ms', reserve:'routeId', cancel:'jobId', depart:'jobId', handover:'jobId' };
export function makeOrder(world,id,kind,value) {
  check(Object.hasOwn(fields,kind), 'Unknown order');
  return { id, kind, worldId:world.worldId, expectedRevision:world.revision,
    actorId:kind === 'advance' ? 'clock' : world.rulerId, [fields[kind]]:value };
}

function record(world,state,revision,order) {
  check(order.worldId === world.worldId && order.expectedRevision === revision, 'Wrong world or stale revision');
  check(idOK(order.id) && typeof order.kind === 'string' && Object.hasOwn(fields,order.kind), 'Invalid order');
  const value = order[fields[order.kind]];
  check((order.kind === 'advance' || idOK(value)) &&
    same(order,makeOrder({ ...world,revision },order.id,order.kind,value)), 'Invalid authority or payload');
  const at = state.tickMs;
  const effects = transition(state,order);
  checkState(state,world.opening.settings);
  return { seq:revision+1, tickMs:at, order, effects, untilMs:state.tickMs };
}

// A retry includes its original revision. A recycled ID with any different intent fails.
export function applyOrder(world,order) {
  const prior = world.chronicle.find(e => e.order.id === order.id);
  if (prior) {
    check(same(prior.order,order), 'Order ID conflict');
    return world;
  }
  const state = structuredClone(world.state);
  const event = record(world,state,world.revision,structuredClone(order));
  return freeze({ ...world, state, revision:event.seq, chronicle:[...world.chronicle,event] });
}

export function replay(world) {
  const start = createWorld({ ...world.opening.settings, worldId:world.worldId });
  check(world.worldId === start.worldId && same(world.opening,start.opening), 'Unknown opening record');
  const state = structuredClone(start.state), chronicle = [], ids = new Set();
  for (const e of world.chronicle) {
    check(!ids.has(e.order.id), 'Repeated order');
    ids.add(e.order.id);
    const event = record(start,state,chronicle.length,structuredClone(e.order));
    check(same(e,event), 'History diverged at event ' + event.seq);
    chronicle.push(event);
  }
  return freeze({ ...start, state, revision:chronicle.length, chronicle });
}

export function validateWorld(world) {
  check(Array.isArray(world.chronicle) && world.revision === world.chronicle.length, 'Wrong last event');
  check(same(world,replay(world)), 'Snapshot does not match its history');
  return true;
}

// Scene adapter. The clerk and the writ cross together, even while both rooms unload.
// The carter's timed route has no surveyed path, so it reports progress only.
export function journey(world,jobId) {
  const { state } = world, job = lookup(state.jobs,jobId), route = routes[job.routeId];
  check(job.departure !== null, 'Journey has not started');
  const progress = Math.min(1,(state.tickMs-job.departure)/route.durationMs);
  let position = null;
  if (route.path) {
    let remaining = progress * walkLength;
    for (const [i,a] of route.path.slice(0,-1).entries()) {
      const b = route.path[i+1], leg = distance(a,b);
      if (remaining <= leg || i === route.path.length-2) {
        position = a.map((v,k) => v + (b[k]-v)*Math.min(1,remaining/leg));
        break;
      }
      remaining -= leg;
    }
  }
  const lot = lookup(state.lots,job.lotId), pouch = state.money.pouch;
  return { phase:job.phase, workerId:job.workerId, destination:job.destination, receiverId:job.receiverId,
    cargo:structuredClone(lot), carriedF:pouch.holderId === job.workerId ? countF(pouch.stock) : 0,
    progress, position, due:job.due };
}
