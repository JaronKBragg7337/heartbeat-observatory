// Query one packed farm sack from the current snapshot. Manifests describe
// journeys, never additional stock. Grinding and baking preserve the origin.
const matches = (item, id) => item && (item.origin ?? item.id) === id;

function journeysFor(f, id, batchId, now) {
  const journeys = [];
  const transport = f.transport;
  const h = f.haul;
  const add = (trip, active) => {
    const cargoId = trip.lotIds.includes(id) ? id : batchId;
    if (!trip.lotIds.includes(cargoId)) return;
    const hauling = active && h?.tripId === trip.id;
    journeys.push({
      id: trip.id, cargoId, workerId: trip.workerId, mode: trip.mode,
      from: trip.from, to: trip.to, phase: trip.phase, active,
      paused: hauling && (h.dueMs === null || now < h.resumeMs),
      startMs: trip.startMs, arrivedMs: trip.arrivedMs ?? null,
      emptyMs: trip.emptyMs ?? null, returnedMs: trip.returnedMs ?? null,
      lostMs: trip.phase === 'spoiled' ? trip.at : null,
    });
  };
  for (const trip of transport.receipts) add(trip, false);
  for (const trip of transport.lost) add(trip, false);
  if (transport.active) add(transport.active, true);
  return journeys.sort((a, b) => a.startMs - b.startMs);
}

// Match farmView when a driver has secured the load until the next shift.
function sackLocation(f, sack, now) {
  const h = f.haul;
  const inHand = h?.sackId === sack.id;
  const onCart = h?.loadIds.includes(sack.id);
  const reserved = h?.pendingIds?.includes(sack.id);
  const assigned = inHand || onCart || reserved;
  const secured = assigned && !h.tripId && now < h.resumeMs;
  const holderId = inHand && secured ? (h.phase === 'load' ? 'barn' : 'cart') : sack.holderId;
  const placeId = assigned && h.phase === 'drive' ? null :
    assigned && h.phase === 'hoist' ? 'granary' : 'barn';
  return {
    holderId, placeId, form: 'grain', units: sack.units, nextDestination: 'granary',
    workerId: assigned && !secured ? h.workerId : null,
    phase: assigned ? h.phase : 'bagged',
    paused: !!(assigned && (secured || h.dueMs === null)),
  };
}

export function traceItem(world, id) {
  const f = world?.state?.farm;
  if (!f || typeof id !== 'string' || !id) return null;
  const batch = f.batches.find(b => b.packed?.some(s => s.id === id));
  if (!batch) return null;
  const { originalUnits } = batch.packed.find(s => s.id === id);
  const now = world.state.tickMs;
  const holders = [];
  const remaining = batch.sacks.find(s => s.id === id);
  if (remaining) holders.push(sackLocation(f, remaining, now));

  // Several portions of one loaf order can share an origin and a holder.
  const count = lots => lots.reduce((n, lot) => n + (matches(lot, id) ? lot.units : 0), 0);
  function add(lots, form, holderId, placeId, nextDestination, info = {}) {
    const units = count(lots);
    if (units) holders.push({ holderId, placeId, form, units, nextDestination, ...info });
  }
  const breadGrain = batch.crop === 'wheat' || batch.crop === 'rye';
  add(f.store, 'grain', 'granary', 'granary', breadGrain ? 'mill' : null);
  const trip = f.trip;
  if (trip?.phase === 'to-mill' || trip?.phase === 'to-oven') {
    const raw = trip.phase === 'to-mill';
    add(trip.parts, raw ? 'grain' : 'flour', raw ? 'cart' : trip.workerId, null, trip.to,
      { workerId: trip.workerId, phase: trip.phase });
  }
  add(f.millRaw, 'grain', 'mill', 'mill', 'stones', { phase: 'awaiting-grind' });
  if (trip?.phase === 'grinding') {
    add(trip.parts, 'grain', trip.workerId, 'mill', 'bakehouse',
      { workerId: trip.workerId, phase: 'grinding' });
  }
  add(f.millFlour, 'flour', 'mill', 'mill', 'bakehouse');
  add(f.ovenReserve, 'flour', 'bakehouse', 'bakehouse', 'oven', { phase: 'reserve' });
  add(f.flour, 'flour', 'bakehouse', 'bakehouse', 'oven');
  if (f.oven) {
    add(f.oven.parts, 'flour', 'oven', 'bakehouse', 'bakehouse',
      { workerId: f.oven.workerId, phase: 'baking' });
  }
  add(f.bread, 'bread', 'bakehouse', 'bakehouse', 'household');
  for (const c of f.collecting) {
    add(c.parts, 'bread', c.workerId, null, c.to,
      { workerId: c.workerId, householdId: c.householdId, phase: 'collecting' });
  }
  for (const home of f.homes) add(home.bread, 'bread', home.householdId, home.homeId, null);

  // Uses are cumulative. Older snapshots retain only the last supper and
  // the first fresh fragment, which overlap on that first evening.
  const firstFreshMeal = matches(f.firstFreshMeal, id) ? { ...f.firstFreshMeal } : null;
  const uses = f.services?.uses?.[id];
  const wastedUnits = uses?.wasted ?? 0;
  let knownConsumedUnits = uses?.eaten ?? 0;
  if (!uses) {
    if (f.service) knownConsumedUnits += count(f.service.parts);
    if (firstFreshMeal && firstFreshMeal.tickMs !== f.service?.tickMs) {
      knownConsumedUnits += firstFreshMeal.units;
    }
  }
  const heldUnits = holders.reduce((n, holder) => n + holder.units, 0);
  const destinations = new Set(holders.map(h => h.nextDestination));
  return {
    id, batchId: batch.id, plotId: batch.plotId, crop: batch.crop, ownerId: batch.ownerId,
    atMs: batch.atMs, packedMs: batch.splitMs, originalUnits,
    harvesterId: batch.harvesterId, thresherId: batch.thresherId,
    journeys: journeysFor(f, id, batch.id, now), holders,
    nextDestination: destinations.size === 1 ? holders[0].nextDestination : null,
    heldUnits, knownConsumedUnits, wastedUnits,
    unknownUnits: originalUnits - heldUnits - knownConsumedUnits - wastedUnits,
    firstFreshMeal,
  };
}
