// M0 authoring data. These are proposed fixtures, separate from a saved reign.
// Names and IDs are explicit so sorting a table never renames a record.
const foodIds = ['king', 'chancellor', 'marshal', 'watchkeeper', 'clerk', 'field1', 'field2',
  'herder', 'miller', 'carter', 'baker', 'cook'];
const sliceIds = [...foodIds, 'goodwife', 'chaplain'];
const person = (id, name, householdId, placeId, job, ...skills) => ({ id, name, householdId, placeId, job, skills });
const shift = (id, personId, duty, startMin, endMin) => ({ id, personId, duty, startMin, endMin });
const order = (id, householdId, buyerId) => ({ id, householdId, buyerId, recipeId: 'bake-loaf', quantity: 1 });

export const catalog = {
  version: 1,
  places: [
    { id: 'hall', name: 'Great hall' }, { id: 'vault', name: 'Treasury' },
    { id: 'mill', name: 'Mill' }, { id: 'bakehouse', name: 'Bakehouse' },
    { id: 'gate', name: 'Town gate' }, { id: 'farm', name: 'Farm' },
    { id: 'cottage', name: 'Cottage' }, { id: 'kitchen', name: 'Kitchen' },
    { id: 'chapel', name: 'Chapel' }, { id: 'yard', name: 'Court yard' },
    { id: 'lane', name: 'Town lane' }, { id: 'crossing', name: 'Crossing' },
    { id: 'well', name: 'Court well' },
  ],
  households: [
    { id: 'court', name: 'Royal household', homeId: 'hall' },
    { id: 'lodge', name: 'Gate lodge', homeId: 'gate' },
    { id: 'croft', name: 'Farmstead', homeId: 'farm' },
    { id: 'millers', name: 'Mill household', homeId: 'mill' },
    { id: 'hearth', name: 'Bakehouse household', homeId: 'bakehouse' },
    { id: 'fold', name: 'Shepherd’s cottage', homeId: 'cottage' },
  ],
  // placeId is where each person starts at 14:00, distinct from home.
  people: [
    person('king', 'King Alden', 'court', 'hall', 'King', 'rule'),
    person('chancellor', 'Claude', 'court', 'hall', 'Chancellor', 'accounts'),
    person('marshal', 'Kite', 'court', 'hall', 'Marshal', 'counsel', 'watch'),
    person('watchkeeper', 'Edith', 'lodge', 'gate', 'Watchkeeper', 'watch'),
    person('clerk', 'Martin', 'lodge', 'vault', 'Clerk', 'scribe', 'cashier', 'watch'),
    person('field1', 'Alice', 'croft', 'yard', 'Field worker', 'farm', 'repair', 'watch'),
    person('field2', 'Hugh', 'croft', 'farm', 'Field worker', 'farm', 'watch'),
    person('herder', 'Meg', 'fold', 'farm', 'Herder', 'herd'),
    person('miller', 'Gilbert', 'millers', 'hall', 'Miller', 'mill', 'petition'),
    person('carter', 'Walter', 'millers', 'mill', 'Carter', 'carry', 'drive'),
    person('baker', 'Agnes', 'hearth', 'bakehouse', 'Baker', 'bake'),
    person('cook', 'Rose', 'hearth', 'kitchen', 'Cook', 'cook', 'brew'),
    person('goodwife', 'Maud', 'fold', 'cottage', 'Cottage resident', 'housekeeping'),
    person('chaplain', 'Thomas', 'court', 'chapel', 'Chaplain', 'worship'),
  ],
  // Half-open minutes since midnight. Only the two extra residents have slice-only duties.
  shifts: [
    shift('watch-midnight', 'field2', 'watch', 0, 240),
    shift('watch-dawn', 'field1', 'watch', 240, 480),
    shift('watch-day', 'watchkeeper', 'watch', 480, 960),
    shift('watch-evening', 'marshal', 'watch', 960, 1200),
    shift('watch-night', 'clerk', 'watch', 1200, 1440),
    shift('hear-cases', 'king', 'rule', 780, 960),
    shift('read-books', 'chancellor', 'accounts', 780, 960),
    shift('give-report', 'marshal', 'counsel', 780, 900),
    shift('seal-writs', 'clerk', 'scribe', 630, 810),
    shift('carry-coins', 'clerk', 'cashier', 840, 900),
    shift('tend-strips', 'field1', 'farm', 540, 660),
    shift('mend-tools', 'field1', 'repair', 780, 900),
    shift('tend-fields', 'field2', 'farm', 780, 1020),
    shift('mind-flock', 'herder', 'herd', 600, 1080),
    shift('grind-grain', 'miller', 'mill', 360, 660),
    shift('ask-court', 'miller', 'petition', 780, 930),
    shift('carry-flour', 'carter', 'carry', 840, 960),
    shift('heat-oven', 'baker', 'bake', 720, 1080),
    shift('start-batch', 'cook', 'brew', 360, 480),
    shift('make-supper', 'cook', 'cook', 780, 1080),
    shift('tend-cottage', 'goodwife', 'housekeeping', 720, 960),
    shift('chapel-service', 'chaplain', 'worship', 810, 870),
  ],
  goods: [
    { id: 'flour', unit: 'portion' }, { id: 'bread', unit: 'loaf' },
    { id: 'water', unit: 'litre' }, { id: 'malt', unit: 'hundredth-bushel' },
    { id: 'ale', unit: 'mug' }, { id: 'receipt', unit: 'document' }, { id: 'writ', unit: 'document' },
  ],
  recipes: [
    {
      id: 'bake-loaf', workerId: 'baker', duty: 'bake', placeId: 'bakehouse', costF: 0,
      conditions: ['oven-ready', 'fuel-ready', 'kitchen-water-reserved'],
      inputs: [{ goodId: 'flour', quantity: 1 }], result: { goodId: 'bread', quantity: 1 },
    },
    {
      id: 'brew-ale', workerId: 'cook', duty: 'brew', placeId: 'kitchen', costF: 0,
      conditions: ['cask-ready', 'fuel-ready'],
      inputs: [{ goodId: 'malt', quantity: 36 }, { goodId: 'water', quantity: 24 }],
      result: { goodId: 'ale', quantity: 36 },
    },
  ],
  // Opening purchases, separate from full daily requirements. One buyer per loaf.
  orders: [
    order('loaf-a', 'court', 'king'), order('loaf-b', 'fold', 'herder'),
    order('loaf-c', 'croft', 'field1'), order('loaf-d', 'millers', 'miller'),
    order('loaf-e', 'hearth', 'cook'), order('loaf-f', 'lodge', 'clerk'),
    order('loaf-g', 'court', 'chancellor'), order('loaf-h', 'croft', 'field2'),
  ],
  laws: [{
    id: 'cart-hire', conditions: ['two-horse-cart', 'royal-hire'],
    result: { kind: 'daily-hire', dailyF: 40 },
  }],
  cases: [{
    id: 'missing-team', lawId: 'cart-hire', creditorId: 'miller',
    hire: { days: 4, paidDays: 1, dailyF: 40 },
    conditions: ['unpaid-hire', 'team-in-custody'],
    // Outcomes are orders only. Payment and physical return require separate handovers.
    results: [
      { id: 'pay-recall', kind: 'pay-and-recall', costF: 120 },
      { id: 'return-credit', kind: 'recall-on-credit', costF: 0 },
      { id: 'keep-team', kind: 'continue-hire', costF: 0 },
      { id: 'challenge', kind: 'review-account', costF: 0 },
    ],
  }],
};

function roster(profile) {
  if (profile === 'food') return foodIds;
  if (profile === 'slice') return sliceIds;
  throw new RangeError('Unknown roster profile: ' + profile);
}

export function peopleFor(profile = 'food') {
  const ids = roster(profile);
  return catalog.people.filter(p => ids.includes(p.id)).map(p => ({ ...p, skills: [...p.skills] }));
}

export function shiftsFor(profile = 'food') {
  const ids = roster(profile);
  return catalog.shifts.filter(s => ids.includes(s.personId)).map(s => ({ ...s }));
}

// FOOD.md baseline. Keep the seven animals, field and 36-mug batch fixed as population changes.
export function rationPlan(profile = 'food') {
  const people = roster(profile).length;
  const brew = catalog.recipes.find(r => r.id === 'brew-ale');
  const brewL = brew.inputs.find(g => g.goodId === 'water').quantity;
  const animalL = 2 * 40 + 2 * 32 + 2 * 6 + 16;
  const humanL = people * (2 + 2 + 1);
  const normalL = humanL + animalL;
  const waterByDayL = [normalL + brewL, normalL, normalL];
  const drawsPerDay = Math.ceil((normalL + brewL / 3) / 10);
  let stored = 240;
  return {
    people, breadPerDay: people, bowlsPerDay: people, breadPerYear: people * 360,
    annualBreadBalance: 4713 - people * 360, optionalMugsShortPerBatch: Math.max(0, 3 * people - brew.result.quantity),
    humanL, animalL, waterByDayL, drawsPerDay,
    closingWaterL: waterByDayL.map(used => (stored += 10 * drawsPerDay - used)),
    brokenRopeDayOne: { remainingL: Math.max(0, 240 - normalL), unmetL: Math.max(0, normalL - 240) },
  };
}

function check(ok, label) {
  if (!ok) throw new TypeError('Invalid catalog: ' + label);
}
const natural = n => Number.isSafeInteger(n) && n >= 0;
const positive = n => natural(n) && n > 0;
const text = s => typeof s === 'string' && s.trim().length > 0;
const stable = s => text(s) && /^[a-z][a-z0-9-]*$/.test(s);
function fields(row, keys, label) {
  check(row && typeof row === 'object' && !Array.isArray(row) &&
    Object.keys(row).length === keys.length && keys.every(k => Object.hasOwn(row, k)), label + ' fields');
}
function conditions(row, allowed) {
  const list = row.conditions;
  check(Array.isArray(list) && list.length === allowed.length &&
    allowed.every(c => list.includes(c)), row.id + ' conditions');
}

export function validateCatalog(input = catalog) {
  check(input?.version === 1, 'version');
  const ids = new Set();
  function index(rows, label, columns) {
    check(Array.isArray(rows) && rows.length, label + ' rows');
    const result = new Map();
    for (const row of rows) {
      fields(row, ['id', ...columns], label);
      check(stable(row.id) && !ids.has(row.id), label + ' duplicate or invalid id ' + row.id);
      ids.add(row.id);
      result.set(row.id, row);
    }
    return result;
  }
  const places = index(input.places, 'places', ['name']);
  const homes = index(input.households, 'households', ['name', 'homeId']);
  const people = index(input.people, 'people', ['name', 'householdId', 'placeId', 'job', 'skills']);
  const shifts = index(input.shifts, 'shifts', ['personId', 'duty', 'startMin', 'endMin']);
  const goods = index(input.goods, 'goods', ['unit']);
  const recipes = index(input.recipes, 'recipes', ['workerId', 'duty', 'placeId', 'costF', 'conditions', 'inputs', 'result']);
  const orders = index(input.orders, 'orders', ['householdId', 'buyerId', 'recipeId', 'quantity']);
  const laws = index(input.laws, 'laws', ['conditions', 'result']);
  const cases = index(input.cases, 'cases', ['lawId', 'creditorId', 'hire', 'conditions', 'results']);
  check(['flour', 'water', 'malt', 'ale', 'bread', 'receipt', 'writ'].every(id => goods.has(id)), 'missing opening goods');
  check(recipes.has('bake-loaf') && recipes.has('brew-ale') && laws.has('cart-hire') && cases.has('missing-team'),
    'missing opening recipe, law or case');
  for (const p of places.values()) check(text(p.name), p.id + ' name');
  for (const h of homes.values()) check(text(h.name) && places.has(h.homeId), h.id + ' home');
  for (const g of goods.values()) check(text(g.unit), g.id + ' unit');
  check(people.size === sliceIds.length && sliceIds.every(id => people.has(id)), 'roster');
  check(homes.size === 6 && orders.size === 8, 'expected six households and eight orders');
  for (const p of people.values()) {
    check(text(p.name) && text(p.job) && places.has(p.placeId) && homes.has(p.householdId), p.id + ' person or home');
    check(Array.isArray(p.skills) && p.skills.length && p.skills.every(stable) &&
      new Set(p.skills).size === p.skills.length, p.id + ' skills');
  }

  const byPerson = new Map(sliceIds.map(id => [id, []]));
  for (const s of shifts.values()) {
    check(people.get(s.personId)?.skills.includes(s.duty), s.id + ' person or skill');
    check(natural(s.startMin) && positive(s.endMin) && s.startMin < s.endMin && s.endMin <= 1440, s.id + ' time');
    byPerson.get(s.personId).push(s);
  }
  for (const [id, duties] of byPerson) {
    duties.sort((a, b) => a.startMin - b.startMin);
    check(duties.length && duties.every((d, i) => !i || duties[i - 1].endMin <= d.startMin), id + ' missing or overlapping shifts');
    check(duties.reduce((sum, d) => sum + d.endMin - d.startMin, 0) <= 480, id + ' workday');
  }
  for (const [id, duty] of [['clerk', 'cashier'], ['carter', 'carry']]) {
    check(byPerson.get(id).some(s => s.duty === duty && s.startMin <= 840 && s.endMin >= 870), id + ' unavailable at 14:00');
  }
  check(byPerson.get('field1').some(s => s.duty === 'repair'), 'missing repair duty');

  function lot(l, label) {
    fields(l, ['goodId', 'quantity'], label);
    check(goods.has(l.goodId) && positive(l.quantity), label + ' good or quantity');
  }
  for (const r of recipes.values()) {
    check(natural(r.costF) && places.has(r.placeId) && foodIds.includes(r.workerId) &&
      byPerson.get(r.workerId).some(s => s.duty === r.duty), r.id + ' cost, place or worker');
    const baking = r.duty === 'bake';
    conditions(r, baking ? ['oven-ready', 'fuel-ready', 'kitchen-water-reserved'] : ['cask-ready', 'fuel-ready']);
    check(Array.isArray(r.inputs) && r.inputs.length, r.id + ' inputs');
    for (const item of r.inputs) lot(item, r.id + ' input');
    const ingredients = baking ? ['flour'] : ['water', 'malt'];
    check(r.inputs.length === ingredients.length && ingredients.every(id => r.inputs.some(i => i.goodId === id)),
      r.id + ' ingredient set');
    lot(r.result, r.id + ' result');
    check(r.result.goodId === (baking ? 'bread' : r.duty === 'brew' ? 'ale' : null), r.id + ' result');
  }
  check(recipes.get('bake-loaf').duty === 'bake' && recipes.get('brew-ale').duty === 'brew', 'opening recipes');
  for (const o of orders.values()) {
    check(people.get(o.buyerId)?.householdId === o.householdId && homes.has(o.householdId), o.id + ' buyer or household');
    check(recipes.get(o.recipeId)?.result.goodId === 'bread' && o.quantity === 1, o.id + ' bread order');
  }
  for (const profile of ['food', 'slice']) {
    const members = roster(profile);
    const watch = input.shifts.filter(s => members.includes(s.personId) && s.duty === 'watch').sort((a, b) => a.startMin - b.startMin);
    check(watch.at(-1)?.endMin === 1440 && watch.every((s, i) => s.startMin === (i ? watch[i - 1].endMin : 0)), profile + ' watch relief');
    check(input.orders.every(o => members.includes(o.buyerId)) && new Set(input.orders.map(o => o.householdId)).size === homes.size,
      profile + ' needs an inhabited buyer household for each order');
  }

  for (const law of laws.values()) {
    conditions(law, ['two-horse-cart', 'royal-hire']);
    fields(law.result, ['kind', 'dailyF'], law.id + ' result');
    check(law.result.kind === 'daily-hire' && natural(law.result.dailyF), law.id + ' hire rate');
  }
  for (const c of cases.values()) {
    conditions(c, ['unpaid-hire', 'team-in-custody']);
    check(foodIds.includes(c.creditorId) && laws.has(c.lawId), c.id + ' creditor or law');
    fields(c.hire, ['days', 'paidDays', 'dailyF'], c.id + ' hire');
    const { days, paidDays, dailyF } = c.hire;
    check(positive(days) && natural(paidDays) && paidDays <= days && natural(dailyF) &&
      dailyF === laws.get(c.lawId).result.dailyF && natural(days * dailyF), c.id + ' hire amounts');
    const balance = (days - paidDays) * dailyF;
    check(!c.conditions.includes('unpaid-hire') || balance > 0, c.id + ' unpaid condition');
    const options = index(c.results, c.id + ' results', ['kind', 'costF']);
    const kinds = new Set(['pay-and-recall', 'recall-on-credit', 'continue-hire', 'review-account']);
    for (const option of options.values()) {
      check(kinds.delete(option.kind) && natural(option.costF) &&
        option.costF === (option.kind === 'pay-and-recall' ? balance : 0), option.id + ' result or cost');
    }
    check(!kinds.size, c.id + ' missing result');
  }
  return true;
}
