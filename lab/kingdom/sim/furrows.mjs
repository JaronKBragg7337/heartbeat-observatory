// Project one uninterrupted job on a surveyed strip. The caller owns permission
// to plough, seed reservations and the clock. Rendering never advances the job.
const LENGTH_CM = 20_000;
const MS_PER_CM = 18; // 200 metres in six minutes
const CUT_MS = LENGTH_CM * MS_PER_CM;
const TURN_MS = 50_000;
const INTERVAL_MS = CUT_MS + TURN_MS;
const DAY_MS = 86_400_000;

function time(ms) {
  // Dates before the 1 July opening are valid sowing dates.
  if (!Number.isSafeInteger(ms)) throw new RangeError('Expected whole milliseconds');
  return ms;
}

function bounds(pair) {
  if (!Array.isArray(pair) || pair.length !== 2) throw new TypeError('Expected survey bounds');
  return pair.map(m => {
    const cm = Math.round(m * 100);
    if (!Number.isSafeInteger(cm) || cm / 100 !== m) throw new RangeError('Expected centimetre survey');
    return cm;
  });
}

function layout(plot, sow) {
  if (typeof sow !== 'boolean') throw new TypeError('Expected a sowing flag');
  const [left, right] = bounds(plot?.x), [low, high] = bounds(plot?.y);
  const width = right - left;
  if ((width !== 490 && width !== 550) || high - low !== LENGTH_CM)
    throw new RangeError('Unknown working strip dimensions');
  // Seven lanes on crop ground. On the full-width summer pass leave six
  // standard lanes in the middle and share the extra width between two edges.
  const wide = width === 550 && !sow;
  const count = wide ? 8 : 7;
  // Hugh parks the plough and changes tools at the far end. He then
  // retraces the whole strip, starting on the last lane he just cut.
  const sweepMs = (count - 1) * INTERVAL_MS + CUT_MS;
  const sowStartMs = sow ? sweepMs + TURN_MS : null;
  const durationMs = sow ? sowStartMs + sweepMs : sweepMs;
  return { left: left + (width === 550 && sow ? 30 : 0), low, high, count, wide, sowStartMs, durationMs };
}

function laneGeometry(plan, lane) {
  if (!Number.isInteger(lane) || lane < 0 || lane >= plan.count) throw new RangeError('Invalid working lane');
  const widthCm = plan.wide && (lane === 0 || lane === plan.count - 1) ? 65 : 70;
  const left = plan.left + lane * 70 - (plan.wide && lane > 0 ? 5 : 0);
  const direction = lane % 2 === 0 ? -1 : 1;
  const yStart = (direction < 0 ? plan.high : plan.low) / 100;
  const yEnd = (direction < 0 ? plan.low : plan.high) / 100;
  const seedStartMs = plan.sowStartMs === null ? null : plan.sowStartMs + (plan.count - 1 - lane) * INTERVAL_MS;
  return { lane, x: (left + widthCm / 2) / 100, widthCm, direction, yStart, yEnd, startMs: lane * INTERVAL_MS,
    seedDirection: seedStartMs === null ? null : -direction, seedStartMs };
}

export function passDurationMs(plot, sow = false) {
  return layout(plot, sow).durationMs;
}

const distance = ms => Math.min(LENGTH_CM, Math.max(0, Math.floor(ms / MS_PER_CM)));

// Working distances in cm, positions in map metres (Three z = -y). A turn
// belongs to the preceding lane. The blade stays raised on the return sweep.
export function furrowView(plot, elapsedMs, sow = false) {
  if (time(elapsedMs) < 0) throw new RangeError('Negative elapsed work time');
  const plan = layout(plot, sow);
  const t = Math.min(elapsedMs, plan.durationMs);
  const returning = sow && t >= plan.sowStartMs;
  const sweepMs = returning ? t - plan.sowStartMs : t;
  const index = Math.floor(sweepMs / INTERVAL_MS);
  const lane = returning ? plan.count - 1 - index : index;
  const laneMs = sweepMs % INTERVAL_MS;
  const phase = t === plan.durationMs ? 'done' : laneMs >= CUT_MS ? 'turn' : returning ? 'sow' : 'cut';
  const phaseMs = phase === 'done' ? 0 : phase === 'turn' ? laneMs - CUT_MS : laneMs;
  let cutCm = 0, seededCm = 0;
  const lanes = Array.from({length:plan.count}, (_, i) => {
    const row = laneGeometry(plan, i);
    row.cutCm = distance(t - row.startMs);
    row.seededCm = sow ? distance(t - row.seedStartMs) : 0;
    row.cutY = (100 * row.yStart + row.direction * row.cutCm) / 100;
    row.seededY = sow && t >= row.seedStartMs ? (100 * row.yEnd + row.seedDirection * row.seededCm) / 100 : null;
    cutCm += row.cutCm;
    seededCm += row.seededCm;
    return row;
  });
  const direction = returning ? lanes[lane].seedDirection : lanes[lane].direction;
  return { phase, phaseMs, sweep: returning ? 'sow' : 'plough', lane, direction, cutCm, seededCm, lanes,
    durationMs: plan.durationMs, elapsedMs: t, raised: phase !== 'cut',
    turnMs: phase === 'turn' ? phaseMs : 0 };
}

// Game calendar, in days from each individual patch's sowing. FOOD.md sets
// the final ages. Intermediate display thresholds are provisional game values.
//              shoots, green, heads/pods, ripening, ripe
const seasons = {
  wheat:  [7, 30, 210, 255, 270],
  rye:    [7, 30, 210, 255, 270],
  barley: [7, 21,  90, 120, 135],
  oats:   [7, 21,  90, 120, 135],
  peas:   [7, 21,  80, 105, 120],
};

function ages(crop) {
  if (typeof crop !== 'string' || !Object.hasOwn(seasons, crop)) throw new RangeError('Unknown seed crop');
  return seasons[crop];
}

export function ripeAt(crop, sownMs) {
  return time(time(sownMs) + ages(crop)[4] * DAY_MS);
}

export function stageAt(crop, sownMs, nowMs) {
  const [shoots, green, heads, ripening] = ages(crop);
  if (time(nowMs) >= ripeAt(crop, sownMs)) return 'ripe';
  const age = nowMs - sownMs;
  if (age < 0) return 'bare';
  if (age < shoots * DAY_MS) return 'seeded';
  if (age < green * DAY_MS) return 'shoots';
  if (age < heads * DAY_MS) return 'green';
  if (age < ripening * DAY_MS) return crop === 'peas' ? 'pods' : 'heads';
  return 'ripening';
}

// Sample one map position, independent of draw order or the size of a skip.
// Pass a seed crop explicitly for a sowing job, including a rotated plot.
// No crop means a dry pass even if last year's crop was wheat.
export function patchAt(plot, lane, y, passStartMs, nowMs, crop = null) {
  const sow = crop !== null;
  if (sow) ages(crop);
  const plan = layout(plot, sow);
  const row = laneGeometry(plan, lane);
  if (!Number.isFinite(y) || y < plan.low / 100 || y > plan.high / 100)
    throw new RangeError('Position outside strip');
  // Round up to the next completed centimetre, allowing for decimal roundoff.
  const crossing = (fromY, offset) => {
    const cm = Math.ceil(Math.abs(y - fromY) * 100 - 1e-8);
    return time(time(passStartMs) + offset + cm * MS_PER_CM);
  };
  const cut = crossing(row.yStart, row.startMs);
  const seed = sow ? crossing(row.yEnd, row.seedStartMs) : null;
  const cutMs = time(nowMs) >= cut ? cut : null;
  const sownMs = sow && nowMs >= seed ? seed : null;
  const stage = cutMs === null ? 'untouched' : sownMs === null ? 'bare' : stageAt(crop, sownMs, nowMs);
  return {stage, cutMs, sownMs, ripeMs: sownMs === null ? null : ripeAt(crop, sownMs)};
}
