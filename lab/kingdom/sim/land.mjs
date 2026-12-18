// Opening farm survey. Coordinates are metres in the same x/y plane as W.farm.strips.
// The source's "acre" is a permanent strip number, even when crops rotate.
export const M2_PER_ACRE = 4046.8564224;
const fields = ['winter', 'spring', 'fallow'];
const crops = ['wheat', 'rye', 'barley', 'oats', 'peas', 'fallow'];
const stripsPerField = 13;
const freeze = Object.freeze;

// Keep boundaries on the source survey's centimetre grid. Reject finer input
// rather than moving a boundary or silently erasing a small overlap.
function interval(pair, label) {
  if (!Array.isArray(pair) || pair.length !== 2) throw new TypeError(label + ' needs two coordinates');
  const [lo, hi] = pair;
  for (const value of [lo, hi]) {
    if (!Number.isFinite(value)) throw new TypeError(label + ' must be finite metres');
    const cm = Math.round(value * 100);
    if (!Number.isSafeInteger(cm) || cm / 100 !== value) throw new RangeError(label + ' must use whole centimetres');
  }
  if (hi <= lo) throw new RangeError(label + ' needs increasing bounds');
  return freeze([lo, hi]);
}

function measure(areaCm2) {
  if (!Number.isSafeInteger(areaCm2) || areaCm2 < 0) throw new RangeError('Area outside safe survey range');
  const areaM2 = areaCm2 / 10000;
  return freeze({ areaCm2, areaM2, acres: areaM2 / M2_PER_ACRE });
}

function rectangle(input, label) {
  const x = interval(input.x, label + ' x');
  const y = interval(input.y, label + ' y');
  const widthCm = ([lo, hi]) => Math.round(hi * 100) - Math.round(lo * 100);
  return { x, y, ...measure(widthCm(x) * widthCm(y)) };
}

function checkDisjoint(rectangles) {
  for (let i = 0; i < rectangles.length; i++) {
    const a = rectangles[i];
    for (let j = 0; j < i; j++) {
      const b = rectangles[j];
      if (a.x[0] < b.x[1] && b.x[0] < a.x[1] && a.y[0] < b.y[1] && b.y[0] < a.y[1]) {
        throw new RangeError('Overlapping areas ' + b.id + ' and ' + a.id);
      }
    }
  }
}

function sum(areas) {
  return measure(areas.reduce((n, area) => n + area.areaCm2, 0));
}

function group(plots, key, names) {
  return freeze(Object.fromEntries(names.map(name => [name, sum(plots.filter(p => p[key] === name))])));
}

// FOOD.md, ordinary 360-day year. Bushels per acre, gross and seed respectively.
// Excludes opening stocks, alms and imports. Forecast losses apply here only.
function foodForecast(acres, people) {
  if (!Number.isSafeInteger(people) || people < 1 || !Number.isSafeInteger(people * 360)) {
    throw new RangeError('Expected a positive whole population within the annual budget range');
  }
  const usable = (crop, gross, seed) => acres[crop] * (gross * 0.90 - seed) * 0.95;
  const usableBu = freeze({
    wheat: usable('wheat', 10.20, 2.40),
    rye: usable('rye', 11.69, 2.50),
    barley: usable('barley', 15.73, 4),
    oats: usable('oats', 13.79, 5.10),
    peas: usable('peas', 8.76, 2.40),
  });
  const breadPortions = (usableBu.wheat + usableBu.rye) * 54;
  const breadNeeded = people * 360;
  return freeze({
    people, usableBu, breadPortions, breadNeeded,
    breadShortfall: Math.max(0, breadNeeded - breadPortions),
    breadDays: breadPortions / people,
  });
}

// Independent paper scenario. No plot IDs or coordinates can be used for roads.
export const FOOD_PLAN = freeze({
  plannedAcres: 39, fallowAcres: 13,
  ...foodForecast({ wheat: 10, rye: 3, barley: 5, oats: 5, peas: 3 }, 12),
});

/** Survey the complete opening farm. Plot IDs survive reordering and changes of crop.
 *  Fields identify physical plots by their opening names only. No crop is inferred
 *  from a field name, so a future rotation can keep the same IDs. */
export function createLandRegistry(strips) {
  if (!Array.isArray(strips) || strips.length !== fields.length * stripsPerField) {
    throw new RangeError('Expected 39 farm strips');
  }
  const index = new Map();
  for (const strip of strips) {
    const { field, acre: stripIndex, crop } = strip ?? {};
    if (!fields.includes(field)) throw new RangeError('Unknown field');
    if (!Number.isInteger(stripIndex) || stripIndex < 1 || stripIndex > stripsPerField) {
      throw new RangeError('Invalid strip index in ' + field);
    }
    const id = 'plot-' + field + '-' + String(stripIndex).padStart(2, '0');
    if (index.has(id)) throw new RangeError('Duplicate plot ' + id);
    if (!crops.includes(crop)) throw new RangeError('Unknown crop on ' + id);
    index.set(id, freeze({ id, field, stripIndex, crop, ...rectangle(strip, id) }));
  }
  const plots = freeze([...index.values()].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  checkDisjoint(plots);
  const total = sum(plots);
  const byField = group(plots, 'field', fields);
  const byCrop = group(plots, 'crop', crops);
  const acres = Object.fromEntries(crops.map(name => [name, byCrop[name].acres]));

  function getPlot(id) {
    if (!index.has(id)) throw new RangeError('Unknown plot reference ' + String(id));
    return index.get(id);
  }

  // Supply all surveyed sections together, split at plot boundaries. Gaps,
  // off-farm land and rights need separate surveys. This never charges money.
  function roadBasis(sections) {
    if (!Array.isArray(sections) || !sections.length) throw new RangeError('Expected road sections');
    const parts = [];
    for (const section of sections) {
      const plot = getPlot(section?.plotId);
      const part = rectangle(section, plot.id);
      if (part.x[0] < plot.x[0] || part.x[1] > plot.x[1] ||
          part.y[0] < plot.y[0] || part.y[1] > plot.y[1]) {
        throw new RangeError('Road section outside ' + plot.id);
      }
      parts.push({ id: plot.id, ...part });
    }
    checkDisjoint(parts);
    return freeze({ ...sum(parts), byPlot: group(parts, 'id', [...new Set(parts.map(p => p.id))].sort()) });
  }

  return freeze({
    plots, total, byField, byCrop, getPlot, roadBasis,
    forecast: (people = 12) => foodForecast(acres, people),
  });
}
