// Farm haulage. A journey records IDs, never a second copy of its cargo.
// The scheduler owns the clock and road interruptions. Team records remain
// at their farm base while the journey gives the current working position.
import { CART, SACK } from './grain.mjs';
import { cartReady, departTransport, arriveTransport, returnTransport, finishTransport,
  putStock, quantity } from './services.mjs';

const MIN = 60_000;
const DRIVE_MIN = 10;
const teamIds = ['cart', 'horse-1', 'horse-2'];

function teamReady(state) {
  if (state.farm.services) return cartReady(state);
  return teamIds.every(id => !state.farm.missing.includes(id) && state.team.some(t =>
    t.id === id && t.holderId === 'miller' && t.placeId === 'farm'));
}

function stage(h, at, minutes, phase, from, to, holderId) {
  Object.assign(h, {
    phase, from, to, holderId, startMs: at, dueMs: at + minutes * MIN,
    workerId: 'carter', helperId: null,
  });
}

// Physical custody stays on the batch. Give shared transport a snapshot of
// the loaded IDs so unloading one sack never edits the original manifest.
function drive(state, h, at, from, to) {
  const id = 'haul-' + at;
  if (state.farm.services) {
    departTransport(state, id, 'carter', from, to, [...h.loadIds], at, DRIVE_MIN * MIN);
  }
  h.tripId = id;
  stage(h, at, DRIVE_MIN, 'drive', from, to, 'cart');
}

function returnEmpty(state, h, at) {
  if (state.farm.services) returnTransport(state, h.tripId, at);
  h.loadIds = [];
  h.batchId = h.sackId = null;
  const sheaves = h.kind === 'sheaves';
  stage(h, at, DRIVE_MIN, 'return', sheaves ? 'barn' : 'granary', sheaves ? 'field' : 'barn', null);
}

function gather(f, at) {
  const batch = f.batches.find(b => b.phase === 'drying' && b.readyMs <= at);
  if (!batch) return;
  const h = { kind: 'sheaves', batchId: batch.id, sackId: null, loadIds: [batch.id] };
  stage(h, at, 5, 'fork', 'field', 'cart', 'carter');
  f.haul = h;
}

function moveSheaves(state, h, at) {
  const f = state.farm;
  if (h.phase === 'fork') drive(state, h, at, 'field', 'barn');
  else if (h.phase === 'drive') stage(h, at, 5, 'unload', 'cart', 'barn', 'carter');
  else if (h.phase === 'unload') {
    const batch = f.batches.find(b => b.id === h.batchId);
    if (batch?.phase !== 'drying') throw new Error('Missing sheaf batch');
    batch.phase = 'barn';
    returnEmpty(state, h, at);
  } else throw new Error('Unknown sheaf handling phase');
}

// Keep the oldest whole sacks that fit, counting a short sack as a full slot.
// The one active haul reserves this space until the last hoist finishes.
function selectSacks(f, at) {
  let space = f.capacity - quantity(f.store);
  if (space <= 0) return [];
  const available = f.batches.filter(b => b.phase === 'bagged')
    .flatMap(b => b.sacks).filter(s => s.holderId === 'barn' && s.atMs <= at)
    .sort((a, b) => a.atMs - b.atMs);
  const ids = [];
  for (const sack of available) {
    if (!Number.isSafeInteger(sack.units) || sack.units <= 0 || sack.units > SACK)
      throw new Error('Invalid sack quantity');
    if (sack.units > space) continue;
    space -= sack.units;
    ids.push(sack.id);
    if (ids.length === CART || !space) break;
  }
  return ids;
}

function locate(f, id, holderId) {
  for (const batch of f.batches) {
    if (batch.phase !== 'bagged') continue;
    const index = batch.sacks.findIndex(s => s.id === id);
    if (index < 0) continue;
    const sack = batch.sacks[index];
    if (sack.holderId !== holderId) throw new Error('Wrong sack holder');
    return { batch, sack, index };
  }
  throw new Error('Missing reserved sack');
}

// Pending IDs are still in the barn. Only loadIds are on the bed, and only
// sackId is in someone's hands. The physical lot stays in its source batch.
function lift(f, h, at, hoist) {
  const queue = hoist ? h.loadIds : h.pendingIds;
  const { batch, sack } = locate(f, queue[0], hoist ? 'cart' : 'barn');
  h.batchId = batch.id;
  h.sackId = queue.shift();
  sack.holderId = 'carter';
  if (hoist) stage(h, at, 2, 'hoist', 'cart', 'granary', sack.holderId);
  else stage(h, at, 2, 'load', 'barn', 'cart', sack.holderId);
}

// Called before the farm removes the spoiled lots and records their loss.
// Keep an interrupted lift's original deadline, including any road pause.
// Only the next scheduled movement may pick up another sack.
export function retireCargo(f, expiredBatchIds, at) {
  const h = f.haul;
  if (!h || h.phase === 'return' || !expiredBatchIds.size) return;
  if (!Number.isSafeInteger(at)) throw new RangeError('Invalid expiry time');
  if (h.kind === 'sheaves') {
    if (expiredBatchIds.has(h.batchId)) f.haul = null;
    return;
  }
  const expired = new Set();
  for (const batch of f.batches) {
    if (expiredBatchIds.has(batch.id)) {
      for (const sack of batch.sacks ?? []) expired.add(sack.id);
    }
  }
  h.pendingIds = h.pendingIds.filter(id => !expired.has(id));
  h.loadIds = h.loadIds.filter(id => !expired.has(id));
  if (expiredBatchIds.has(h.batchId)) h.sackId = h.batchId = h.holderId = null;
  if (h.sackId === null && !h.loadIds.length && !h.pendingIds.length) f.haul = null;
}

function moveSacks(state, h, at) {
  const f = state.farm;
  if (h.phase === 'load') {
    if (h.sackId !== null) {
      const { sack } = locate(f, h.sackId, 'carter');
      sack.holderId = 'cart';
      h.loadIds.push(sack.id);
    }
    if (h.pendingIds.length) return lift(f, h, at, false);
    h.sackId = h.batchId = null;
    drive(state, h, at, 'barn', 'granary');
  } else if (h.phase === 'drive') {
    lift(f, h, at, true);
  } else if (h.phase === 'hoist') {
    if (h.sackId !== null) {
      const { batch, sack, index } = locate(f, h.sackId, 'carter');
      const { id, crop, units, atMs } = sack;
      putStock(f.store, { id, crop, units, atMs }, f.capacity);
      batch.sacks.splice(index, 1);
      if (!batch.sacks.length) batch.phase = 'stored';
      f.received += units;
    }
    if (h.loadIds.length) lift(f, h, at, true);
    else returnEmpty(state, h, at);
  } else throw new Error('Unknown sack handling phase');
}

export function haul(state, step, at, canWork) {
  const f = state.farm;
  if (step === 'next') {
    const h = f.haul;
    if (!h || h.dueMs === null || h.dueMs !== at || !f.roadOpen) return;
    if (f.services && h.tripId && h.tripId !== f.transport.active?.id)
      throw new Error('Farm haul does not match its transport booking');
    if (h.phase === 'return') {
      if (f.services) finishTransport(state, h.tripId, at);
      f.haul = null;
      return;
    }
    if (h.phase === 'drive' && f.services) arriveTransport(state, h.tripId, at);
    if (h.kind === 'sheaves') return moveSheaves(state, h, at);
    if (h.kind === 'sacks') return moveSacks(state, h, at);
    throw new Error('Unknown farm journey');
  }
  if (step !== 'gather' && step !== 'load') throw new Error('Unknown haul step');
  if (f.haul || !f.roadOpen || !teamReady(state) || !canWork('carter')) return;
  if (step === 'gather') {
    if (!f.missing.includes('fork')) gather(f, at);
    return;
  }
  if (f.missing.includes('hoist')) return;
  const pendingIds = selectSacks(f, at);
  if (!pendingIds.length) return;
  const h = { kind: 'sacks', pendingIds, loadIds: [] };
  lift(f, h, at, false);
  f.haul = h;
}
