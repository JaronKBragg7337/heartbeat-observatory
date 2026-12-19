// Kingdom · field-to-cellar measures. All public quantities are whole numbers.
export const BUSHEL = 5400, SACK = 2700, PORTION = 100;
export const CART = 8; // sack slots, including a short last sack
export const CAPACITY = 360 * BUSHEL;
const DRY_LIFE_MS = 450 * 86_400_000;

// FOOD.md, hundredths of a bushel per acre. The gross includes seed.
const rates = {
  wheat:  { gross: 1020, seed: 240 },
  rye:    { gross: 1169, seed: 250 },
  barley: { gross: 1573, seed: 400 },
  oats:   { gross: 1379, seed: 510 },
  peas:   { gross: 876,  seed: 240 },
  fallow: { gross: 0,    seed: 0 },
};

function whole(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError('Invalid ' + label);
  return value;
}

// 4,046.8564224 square metres per acre, expressed in thousandths of a cm².
// Multiply first in exact integers. Round once for the whole cropped strip.
const ACRE = 40_468_564_224n;
function measures(crop, areaCm2, kind) {
  if (typeof crop !== 'string' || !Object.hasOwn(rates, crop)) throw new RangeError('Unknown crop');
  const area = BigInt(whole(areaCm2, 'cropped area')) * 1000n;
  const rate = BigInt(rates[crop][kind] * (BUSHEL / 100));
  return Number((area * rate + ACRE / 2n) / ACRE);
}

export function seedRequired(crop, areaCm2) {
  return measures(crop, areaCm2, 'seed');
}

export function harvest(crop, areaCm2) {
  const gross = measures(crop, areaCm2, 'gross');
  const parish = Math.round(gross / 10);
  const seed = seedRequired(crop, areaCm2);
  // Spoilage is an actual later loss. The forecast's 5% never comes out here.
  return { gross, parish, seed, usable: gross - parish - seed };
}

export function sacksFor(units) {
  const count = Math.ceil(whole(units, 'grain quantity') / SACK);
  if (count > 0xffffffff) throw new RangeError('Too many sacks for one array');
  return Array.from({ length: count }, (_, i) => Math.min(SACK, units - i * SACK));
}

// Mutate only the dry-store inventory. Expiry and waste are recorded separately.
// A negative origin time represents grain from before the opening day.
export function takeGrain(lots, units, nowMs) {
  if (!Array.isArray(lots)) throw new TypeError('Expected a grain inventory');
  whole(units, 'grain demand');
  whole(nowMs, 'issue time');
  const eligible = [];
  for (let i = 0; i < lots.length; i++) {
    const lot = lots[i];
    if (!lot || typeof lot.id !== 'string' || !lot.id || typeof lot.crop !== 'string' ||
        !Number.isSafeInteger(lot.units) || lot.units <= 0 || !Number.isSafeInteger(lot.atMs)) {
      throw new TypeError('Invalid dry-store lot');
    }
    const age = nowMs - lot.atMs;
    if ((lot.crop === 'wheat' || lot.crop === 'rye') && age >= 0 && age < DRY_LIFE_MS) eligible.push(i);
  }
  // Stable ties follow store order. Validate the entire input before debiting any lot.
  eligible.sort((a, b) => lots[a].atMs - lots[b].atMs);
  const taken = [];
  for (const i of eligible) {
    if (!units) break;
    const lot = lots[i], amount = Math.min(units, lot.units);
    taken.push({ id: lot.id, crop: lot.crop, units: amount, atMs: lot.atMs });
    lots[i] = amount === lot.units ? null : { ...lot, units: lot.units - amount };
    units -= amount;
  }
  if (taken.length) {
    let write = 0;
    for (const lot of lots) if (lot) lots[write++] = lot;
    lots.length = write;
  }
  return taken;
}
