import { stageAt } from './furrows.mjs';

const DAY = 86_400_000;
export const openingTickMs = 50_400_000; // 1 July at 14:00

// Strip numbers start at one. Winter ripens July 1–13. The spring field
// opens with green stems and some peas already in pods.
export function openingSownMs(field, stripIndex) {
  if (!Number.isInteger(stripIndex) || stripIndex < 1 || stripIndex > 13)
    throw new RangeError('Expected strip number 1–13');
  if (field === 'fallow') return null;
  if (field === 'winter') return -(271 - stripIndex) * DAY;
  if (field === 'spring') return -(69 + stripIndex) * DAY;
  throw new RangeError('Unknown opening field');
}

// Use the simulation's exact crossing times. Only the visual height (metres)
// and colour fraction are interpolated between stages.
export function wheatAt(sownMs, nowMs) {
  const stage = stageAt('wheat', sownMs, nowMs);
  const ageDays = (nowMs - sownMs) / DAY;
  let height = 0, gold = 0;
  if (stage === 'shoots') height = .04 + .17 * (ageDays - 7) / 23;
  if (stage === 'green') height = .21 + .64 * (ageDays - 30) / 180;
  if (stage === 'heads') height = .85 + .20 * (ageDays - 210) / 45;
  if (stage === 'ripening' || stage === 'ripe') {
    height = 1.05;
    gold = stage === 'ripe' ? 1 : (ageDays - 255) / 15;
  }
  return {stage, ageDays, height, gold};
}
