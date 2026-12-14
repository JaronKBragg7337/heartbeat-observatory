// Reports (12/13, Jaron: "Claude and I should get to see more details on what worked, didn't, happened ... a menu that we can see weekly things.
// What roles didn't have people and things that were needed for that specific thing."). Pure bookkeeping + rule-based text. No AI, no network.
// Data lives on the sim (sim.rep) and is saved (last 14 days). The Reports panel (ui.js) and the CEO snapshot (manager.js) both read it from here.
import { ROLES, SUPPLIES, LOTS, DAY_START, weekday } from './data.js';

export const REP_DAYS = 14, REP_V = 1, MIDDAY = 12 * 60;
const R0 = v => Math.round(v || 0);
const hm = m => { const h = Math.floor(m / 60) % 24, mi = Math.floor(m % 60); return `${((h + 11) % 12) + 1}:${String(mi).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const mny = v => (v < 0 ? '-$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');
const SHIFT_LABEL = { am: 'Morning (open to midday)', pm: 'Afternoon (midday to close)' };
const SHORT = { am: 'Morning', pm: 'Afternoon' };
// which counters belong to which role (the work that role would normally do)
export const ROLE_KEYS = {
  cashier: ['orders'], cook: ['cooked'], barista: ['drinks'], server: ['served'], busser: ['cleared', 'wiped', 'trash', 'mopped'], dish: ['washed'], stocker: ['shelved'], host: ['seated'], window: ['handed'], manager: [],
};
const KEY_WORDS = { orders: 'orders taken', cooked: 'dishes cooked', drinks: 'drinks made', served: 'plates served', cleared: 'tables cleared', wiped: 'tables wiped', trash: 'bins emptied', mopped: 'spills mopped', washed: 'dishes washed', shelved: 'crates shelved', seated: 'guests seated', handed: 'drive-thru orders handed out' };
const COUNTERS = ['orders', 'cooked', 'burnt', 'undercooked', 'drinks', 'served', 'cleared', 'wiped', 'trash', 'mopped', 'washed', 'shelved', 'seated', 'handed', 'idle_s', 'stuck_s'];
const WALK_ROLE = { 'Gave up waiting in line.': 'cashier', 'Never got my food.': 'server', 'Order never came.': 'server', 'The host never came.': 'host', 'Waited too long for my table service.': 'server', 'Sold out of what I wanted.': 'stocker', 'Nothing on the menu I wanted.': 'stocker', 'Drive-thru took forever.': 'window', 'Drive-thru order never arrived.': 'window' };

export function installReports(Sim) {
  const P = Sim.prototype;
  P.newShift = function (key) {
    const st = this.stats;
    return { key, label: SHIFT_LABEL[key], from: Math.round(this.clock), to: null, work: {}, load: { arrived: 0, orders: 0, spills: 0, mud: 0, turned: 0 }, walk: {}, stockouts: [], peaks: { dishes: 0, spills: 0, mud: 0, line: 0, dirtyTables: 0, bins: 0, patience: 0 },
      base: { walkouts: st.walkouts, served: st.served, burnt: st.burnt, under: st.under }, served: 0, walkouts: 0, burnt: 0, under: 0, undone: null };
  };
  P.beginDayRep = function () { this.rep.todayShifts = []; this.rep.cur = this.newShift('am'); this.repT = 0; this.repIdleT = 0; };
  /** A finished copy of a shift (used for the closed ones and for the live "so far" view). */
  P.shiftSnap = function (c, final) {
    const st = this.stats, b = c.base || { walkouts: 0, served: 0, burnt: 0, under: 0 };
    const o = { ...c, work: JSON.parse(JSON.stringify(c.work)), load: { ...c.load }, walk: { ...c.walk }, stockouts: c.stockouts.map(x => ({ ...x })), peaks: { ...c.peaks }, to: final ? Math.round(this.clock) : null, live: !final,
      walkouts: Math.max(0, st.walkouts - b.walkouts), served: Math.max(0, st.served - b.served), burnt: Math.max(0, st.burnt - b.burnt), under: Math.max(0, st.under - b.under), undone: this.messNow() };
    delete o.base; return o;
  };
  P.closeShift = function () { const c = this.rep.cur; if (!c) return; this.rep.todayShifts.push(this.shiftSnap(c, true)); this.rep.cur = c.key === 'am' ? this.newShift('pm') : null; };
  /** Everything the Reports panel needs for the running day: finished shifts + the live one. */
  P.todayShifts = function () { const l = this.rep.todayShifts.slice(); if (this.rep.cur && this.phase !== 'summary') l.push(this.shiftSnap(this.rep.cur, false)); return l; };
  P.repNote = function (kind, v) { const c = this.rep.cur; if (!c) return; if (kind === 'walk') c.walk[v] = (c.walk[v] || 0) + 1; else if (kind === 'arrived' || kind === 'orders' || kind === 'turned') c.load[kind] = (c.load[kind] || 0) + 1; };
  P.repStock = function (kind, name, cat) {
    const c = this.rep.cur; if (!c || this.phase !== 'open') return; const e = c.stockouts.find(x => x.kind === kind && x.name === name); if (e) e.n++; else c.stockouts.push({ t: Math.round(this.clock), kind, name, cat: cat || null, n: 1 });
  };
  /** Once a second while open: peaks of what piled up, and (every 2 s) who was stuck or idle with work to do. */
  P.repSample = function (dt) {
    const c = this.rep.cur; if (!c) return; this.repT = (this.repT || 0) + dt; this.repIdleT = (this.repIdleT || 0) + dt; if (this.repT < 1) return; const d = this.repT; this.repT = 0;
    const m = this.messNow(), pk = c.peaks; let dishes = this.sink.dirty; for (const t of this.activeTables()) dishes += t.mess.dishes;
    pk.dishes = Math.max(pk.dishes, dishes); pk.spills = Math.max(pk.spills, m.spills_on_floor); pk.mud = Math.max(pk.mud, m.mud_spills); pk.line = Math.max(pk.line, this.queue.length); pk.dirtyTables = Math.max(pk.dirtyTables, m.dirty_tables); pk.bins = Math.max(pk.bins, m.bins_full); pk.patience = Math.max(pk.patience, m.guests_past_patience);
    for (const w of this.workers) { /* 12/14: bunched up in a huddle (trying to walk, barely moving, 2+ people within 0.9 m) counts as stuck too */ let jam = (w.blockT || 0) > 0.5; if (!jam && w.path && w.path.length && !(w.speed > 0.15)) { let n = 0; for (const b of this._ppl || []) if (b !== w && b.state !== 'inspector' && Math.hypot(b.x - w.x, b.z - w.z) < 0.9) n++; jam = n >= 2; } if (jam) this.tally(w, 'stuck_s', d, 'rep'); }
    if (this.repIdleT >= 2) { this.repIdleT = 0; try { for (const w of this.workers) { if (w.busy || w.onBreak > 0 || (w.path && w.path.length) || w.carry) continue; if (this.actions(w).some(a => a.prio >= 50 && !a.blocked && this.allowed(w, a) && (!a.claim || !this.claimed(a.claim, w)))) this.tally(w, 'idle_s', 2, 'rep'); } } catch (e) { } }
  };
  /** Called by closeDay after wages and rent are paid: closes the last shift and files the day (replacing a replay of the same day number). */
  P.finishDayRep = function () {
    this.closeShift(); if (this.rep.cur) this.closeShift(); const st = this.stats, C = st.cats || {};
    const shifts = this.rep.todayShifts.slice(); const staffed = [...new Set(this.workers.map(w => w.role))];
    const rec = { v: REP_V, day: this.day, weekday: weekday(this.day), supply_used: { ...st.supplyUsed },
      weather: this.weather, lot: this.lot, served: st.served, walkouts: st.walkouts, turned: shifts.reduce((n, s) => n + num(s.load && s.load.turned), 0), burnt: st.burnt, under: st.under, sales: R0(st.earned - st.tips), tips: R0(st.tips), wages: R0(st.wages), rent: R0(st.rent), crates: R0(C.crates), hires: R0(C.hires), shop: R0(C.shop), repairs: R0(C.repairs),
      cash: R0((st.endCash != null ? st.endCash : this.moneyV) - (st.startCash != null ? st.startCash : this.moneyV)), stars: Math.round(this.stars * 10) / 10, grade: this.grade, staffed, crew: this.workers.map(w => ({ n: w.name, r: w.role, l: w.lvl })), shifts };
    this.rep.days = this.rep.days.filter(d => d.day !== rec.day); this.rep.days.push(rec); this.rep.days.sort((a, b) => a.day - b.day); if (this.rep.days.length > REP_DAYS) this.rep.days = this.rep.days.slice(-REP_DAYS);
  };
  P.loadRep = function (h) {
    this.rep.days = []; if (!Array.isArray(h)) return;
    this.rep.days = h.filter(d => d && typeof d === 'object' && typeof d.day === 'number' && isFinite(d.day) && Array.isArray(d.shifts) && d.shifts.every(s => s && typeof s === 'object' && s.work && typeof s.work === 'object' && s.load && s.peaks)).slice(-REP_DAYS);
  };
}

// ------------------------------------------------------------------ analysis (pure functions on stored data)
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
/** Add up the people in several shifts. Owner first, then by role. */
export function mergeWork(shifts) {
  const m = {}; for (const s of shifts) for (const k in s.work) { const w = s.work[k]; const t = m[k] || (m[k] = { id: w.id, name: w.name, role: w.role }); for (const c of COUNTERS) t[c] = num(t[c]) + num(w[c]); }
  const order = Object.keys(ROLES); return Object.values(m).sort((a, b) => (a.role === 'owner' ? -1 : b.role === 'owner' ? 1 : order.indexOf(a.role) - order.indexOf(b.role)));
}
/** Combine shifts into one "whole day" view. */
export function mergeShifts(shifts, label) {
  const o = { key: 'day', label: label || 'Whole day so far', live: shifts.some(s => s.live), work: {}, load: { arrived: 0, orders: 0, spills: 0, mud: 0, turned: 0 }, walk: {}, stockouts: [], peaks: { dishes: 0, spills: 0, mud: 0, line: 0, dirtyTables: 0, bins: 0, patience: 0 }, served: 0, walkouts: 0, burnt: 0, under: 0, undone: null, from: shifts.length ? shifts[0].from : DAY_START, to: shifts.length ? shifts[shifts.length - 1].to : null };
  for (const s of shifts) { for (const k in s.load) o.load[k] = num(o.load[k]) + num(s.load[k]); for (const k in s.walk) o.walk[k] = (o.walk[k] || 0) + s.walk[k]; for (const k in s.peaks) o.peaks[k] = Math.max(o.peaks[k], num(s.peaks[k])); for (const x of s.stockouts) o.stockouts.push({ ...x }); o.served += s.served; o.walkouts += s.walkouts; o.burnt += s.burnt; o.under += s.under; o.undone = s.undone; }
  o.work = Object.fromEntries(mergeWork(shifts).map(w => [w.id, w])); return o;
}
const sumKeys = (ppl, keys) => ppl.reduce((n, w) => n + keys.reduce((m, k) => m + num(w[k]), 0), 0);
const roleName = r => (ROLES[r] ? ROLES[r].name : r);
const sumWork = (sh, pred, keys) => sumKeys(Object.values(sh.work).filter(pred), keys);

/** 2-4 plain "what worked / what didn't" lines from one shift's numbers. {good, text}. */
export function shiftLines(sh, crewRoles) {
  const bad = [], good = [], S = SHORT[sh.key] || 'This stretch'; const W = Object.values(sh.work); const crew = new Set(crewRoles || []);
  const arrived = sh.load.arrived; if (sh.walkouts === 0 && arrived >= 6) good.push(`${S}: 0 walkouts from ${arrived} guests`);
  else if (sh.walkouts > 0) { const top = Object.entries(sh.walk).sort((a, b) => b[1] - a[1])[0]; bad.push(`${sh.walkouts} guest${sh.walkouts > 1 ? 's' : ''} walked out${top ? ` (mostly: ${top[0].replace(/\.$/, '').toLowerCase()})` : ''}`); }
  const sup = sh.stockouts.filter(x => x.kind === 'supply'); for (const x of sup.slice(0, 2)) bad.push(`${x.name} ran out at ${hm(x.t)}`);
  const items = sh.stockouts.filter(x => x.kind === 'item').reduce((n, x) => n + x.n, 0); if (items) bad.push(`${items} order${items > 1 ? 's' : ''} refunded because an item was sold out`);
  if (num(sh.load.turned) >= 2) bad.push(`${sh.load.turned} guests turned away: cafe full (more tables or seats would serve them)`);
  const created = sh.load.spills, mopT = sumKeys(W, ['mopped']), mopO = sumWork(sh, w => w.role === 'owner', ['mopped']);
  if (created >= 4) { if (mopT >= created * 0.8) good.push(`${mopO > 0 && mopO >= mopT * 0.5 ? 'Owner' : 'The crew'} mopped ${Math.min(mopT, created)} of ${created} spills`); else bad.push(`Only ${mopT} of ${created} spills got mopped${sh.undone && sh.undone.spills_on_floor ? ` (${sh.undone.spills_on_floor} still on the floor)` : ''}`); }
  const cooked = sumKeys(W, ['cooked', 'drinks']); if (sh.burnt + sh.under >= 3) bad.push(`${sh.burnt} burnt and ${sh.under} undercooked dishes`); else if (cooked >= 10 && sh.burnt === 0) good.push(`Nothing burnt in ${cooked} items cooked`);
  if (sh.peaks.dishes >= 8) bad.push(`The dish pile peaked at ${sh.peaks.dishes}`); if (sh.peaks.line >= 6) bad.push(`The line peaked at ${sh.peaks.line} guests`); if (sh.peaks.patience >= 3) bad.push(`${sh.peaks.patience} guests were close to walking out at once`);
  const stuck = sumKeys(W, ['stuck_s']); if (stuck >= 20) bad.push(`Staff lost ${R0(stuck)} s stuck on each other`);
  const idle = sumKeys(W, ['idle_s']); if (idle >= 60) bad.push(`Staff stood idle ${R0(idle)} s while work was waiting`);
  const own = W.find(w => w.role === 'owner'); if (own && sh.load.orders >= 5 && num(own.orders) / sh.load.orders >= 0.8 && !crew.has('cashier')) bad.push(`No cashier: you took ${own.orders} of ${sh.load.orders} orders`);
  if (sh.undone && sh.undone.bins_full >= 2) bad.push(`${sh.undone.bins_full} bins were full at the end`);
  const pick = bad.slice(0, 2).concat(good.slice(0, 2)); for (const l of bad.slice(2)) if (pick.length < 4) pick.push(l); for (const l of good.slice(2)) if (pick.length < 4) pick.push(l);
  const out = pick.map(t => ({ good: good.includes(t), text: t })); if (out.length < 2) out.push({ good: true, text: sh.live ? 'Nothing stood out so far.' : 'A quiet stretch: nothing stood out.' }); return out.sort((a, b) => (a.good ? 1 : 0) - (b.good ? 1 : 0));
}

/** Last 7 filed days, with best/worst by cash change. */
export function weekRows(days) {
  const rows = days.slice(-7); let best = -1, worst = -1; rows.forEach((d, i) => { if (rows.length < 2) return; if (best < 0 || d.cash > rows[best].cash) best = i; if (worst < 0 || d.cash < rows[worst].cash) worst = i; }); if (best === worst) best = worst = -1; return { rows, best, worst };
}
/** 1-3 pattern lines from simple rules. */
export function weekPatterns(days) {
  const rows = days.slice(-7), out = []; if (rows.length < 2) return ['Play a couple more days and patterns will show up here.'];
  const avg = (a, f) => a.length ? a.reduce((n, d) => n + f(d), 0) / a.length : 0; const rain = rows.filter(d => d.weather === 'rain'), sun = rows.filter(d => d.weather === 'sun');
  if (rain.length && sun.length) { const r = avg(rain, d => d.cash), s = avg(sun, d => d.cash), rg = avg(rain, d => d.served), sg = avg(sun, d => d.served); out.push(`Rainy days (${rain.length}) made ${mny(r)} cash on average and served ${R0(rg)} guests; sunny days (${sun.length}) made ${mny(s)} and served ${R0(sg)}${s - r > 5 ? `. Rain cost about ${mny(s - r)} a day.` : '.'}`); }
  const so = {}; for (const d of rows) { const seen = new Set(); for (const s of d.shifts) for (const x of s.stockouts) if (x.kind === 'supply' && !seen.has(x.name)) { seen.add(x.name); (so[x.name] = so[x.name] || []).push(x.t); } }
  for (const [name, ts] of Object.entries(so).sort((a, b) => b[1].length - a[1].length)) if (ts.length >= 2 && out.length < 3) { ts.sort((a, b) => a - b); out.push(`${name} ran out on ${ts.length} of the last ${rows.length} days, usually around ${hm(ts[Math.floor(ts.length / 2)])}.`); }
  const wk = { am: 0, pm: 0 }; for (const d of rows) for (const s of d.shifts) wk[s.key] = (wk[s.key] || 0) + s.walkouts; const tot = wk.am + wk.pm; if (tot >= 4 && out.length < 3) { const k = wk.pm >= wk.am ? 'pm' : 'am'; if (wk[k] / tot >= 0.7) out.push(`${wk[k]} of ${tot} walkouts happened in the ${SHORT[k].toLowerCase()} shift.`); }
  const wcost = avg(rows, d => d.wages); if (!out.length) out.push(`No clear pattern yet. Average day: ${R0(avg(rows, d => d.served))} guests served, ${mny(avg(rows, d => d.cash))} cash change, ${mny(wcost)} wages.`); return out.slice(0, 3);
}
/** The Roles tab: every role, who covers it, what it did this week, and for empty roles what fell to the Owner. */
export function rolesTable(sim) {
  const days = sim.rep.days.slice(-7); const live = sim.todayShifts(); const out = [];
  for (const role of Object.keys(ROLES)) {
    const R = ROLES[role]; const locked = R.lot !== undefined && sim.lot < R.lot; const people = sim.workers.filter(w => w.role === role).map(w => ({ name: w.name, level: w.lvl, wage: w.wage }));
    // work this week: filed days + whatever the running day has so far
    const shiftsAll = days.flatMap(d => d.shifts.map(s => ({ s, staffed: d.staffed || [] }))).concat(live.map(s => ({ s, staffed: sim.workers.map(w => w.role) })));
    const keys = ROLE_KEYS[role]; const mine = mergeWork(shiftsAll.map(x => x.s)).filter(w => w.role === role);
    const did = role === 'manager' ? COUNTERS.filter(k => !/_s$|burnt|undercooked/.test(k)).reduce((n, k) => n + sumKeys(mine, [k]), 0) : sumKeys(mine, keys);
    const idle = sumKeys(mine, ['idle_s']), stuck = sumKeys(mine, ['stuck_s']);
    // what fell to the Owner on days this role had nobody
    const bareShifts = shiftsAll.filter(x => !x.staffed.includes(role)).map(x => x.s); const ownerDid = role === 'manager' ? 0 : sumKeys(mergeWork(bareShifts).filter(w => w.role === 'owner'), keys);
    const bareDays = days.filter(d => !(d.staffed || []).includes(role)).length + (live.length && !sim.workers.some(w => w.role === role) ? 1 : 0);
    // what was left undone that belongs to this role (only counted on days it was empty)
    const left = []; const bare = bareShifts; const lastUndone = s => s.undone || {};
    const walkFor = roles => bare.reduce((n, s) => n + Object.entries(s.walk).filter(([k]) => roles.includes(WALK_ROLE[k])).reduce((m, [, v]) => m + v, 0), 0);
    const peak = k => bare.reduce((n, s) => Math.max(n, num(s.peaks[k])), 0);
    if (role === 'cashier') { const w = walkFor(['cashier']); if (w) left.push(`${w} guest${w > 1 ? 's' : ''} gave up in the line`); if (peak('line') >= 4) left.push(`the line peaked at ${peak('line')}`); }
    if (role === 'cook') { const b = bare.reduce((n, s) => n + s.burnt + s.under, 0); if (b) left.push(`${b} dishes burnt or undercooked`); }
    if (role === 'server') { const w = walkFor(['server']); if (w) left.push(`${w} guest${w > 1 ? 's' : ''} never got their food`); }
    if (role === 'busser') { const sp = bare.reduce((n, s) => Math.max(n, num(lastUndone(s).spills_on_floor)), 0), dt = bare.reduce((n, s) => Math.max(n, num(lastUndone(s).dirty_tables)), 0), bn = bare.reduce((n, s) => Math.max(n, num(lastUndone(s).bins_full)), 0); if (peak('spills')) left.push(`spills peaked at ${peak('spills')}`); if (dt) left.push(`up to ${dt} dirty tables left`); if (bn) left.push(`up to ${bn} full bins left`); if (sp) left.push(`${sp} spills still on the floor at shift end`); }
    if (role === 'dish') { if (peak('dishes')) left.push(`dish piles peaked at ${peak('dishes')}`); }
    if (role === 'stocker') { const so = bare.reduce((n, s) => n + s.stockouts.filter(x => x.kind === 'supply').length, 0); if (so) left.push(`${so} supply stock-out${so > 1 ? 's' : ''}`); }
    if (role === 'host') { const w = walkFor(['host']); if (w) left.push(`${w} guest${w > 1 ? 's' : ''} left because no host seated them`); }
    if (role === 'window') { const w = walkFor(['window']); if (w) left.push(`${w} drive-thru car${w > 1 ? 's' : ''} gave up`); }
    if (role === 'barista') { const d = bare.reduce((n, s) => n + sumKeys(Object.values(s.work), ['drinks']), 0); if (!d && bare.length) left.push('no drinks made'); }
    // hiring line
    const perDay = bareDays ? ownerDid / bareDays : 0; let hire = '';
    if (locked) hire = `Locked until ${LOTS[R.lot].name}.`;
    else if (!people.length) hire = role === 'manager' ? `A Manager (${mny(R.wage)}/day) covers any gap and orders supplies.` : perDay >= 1 ? `Hiring a ${R.name} would likely take over about ${R0(perDay)} ${KEY_WORDS[keys[0]] || 'jobs'}${keys.length > 1 ? ' (plus the related jobs)' : ''} a day, for about ${mny(R.wage)}/day.` : `Nothing much landed on you for this role yet. A ${R.name} would cost about ${mny(R.wage)}/day.`;
    out.push({ role, name: R.name, wage: R.wage, locked, people, did, didText: role === 'manager' ? `${did} jobs across all roles` : keys.map(k => `${sumKeys(mine, [k])} ${KEY_WORDS[k]}`).join(', '), burnt: sumKeys(mine, ['burnt']), idle: R0(idle), stuck: R0(stuck), ownerDid, ownerText: keys.map(k => `${sumKeys(mergeWork(bareShifts).filter(w => w.role === 'owner'), [k])} ${KEY_WORDS[k]}`).join(', '), bareDays, left, hire, nobody: !people.length && !locked });
  }
  return out;
}
/** Compact versions for the CEO books (kept small on purpose). */
export function weekCompact(sim) {
  const rows = weekRows(sim.rep.days).rows; return { columns: ['day', 'weather', 'served', 'walkouts', 'turned_away_full', 'burnt', 'sales', 'tips', 'wages', 'rent', 'cash', 'stars', 'grade'], days: rows.map(d => [d.day, d.weather, d.served, d.walkouts, d.turned || 0, d.burnt, d.sales, d.tips, d.wages, d.rent, d.cash, d.stars, d.grade]), patterns: weekPatterns(sim.rep.days) };
}
export function rolesCompact(sim) {
  return rolesTable(sim).filter(r => !r.locked).map(r => r.people.length ? { role: r.role, staff: r.people.map(p => `${p.name} L${p.level} $${p.wage}`), did_week: r.did, idle_s: r.idle } : { role: r.role, staff: [], owner_did_week: r.ownerDid, owner_days_covering: r.bareDays, left_undone: r.left, hire: r.hire });
}
