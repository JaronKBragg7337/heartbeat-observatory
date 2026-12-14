// Game simulation: pure logic (no rendering). One source of truth for the cafe.
import { VERSION, DAY_START, DAY_END, LAST_ORDER, MIN_PER_SEC, SUPPLIES, RECIPES, EQUIP, LAYOUT, LOTS, ROLES, TRAITS, FIRST, LAST, REGULARS, REVIEW_LINES, REVIEW_ALTS, WEATHER, WAGE_K, WAGE_V, dealsForDay, salePrice, weekday } from './data.js';
import { Nav } from './nav.js';
import { installActions } from './actions.js';
import { installReports } from './reports.js';

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const DEMAND = { Mon: 0.93, Tue: 0.95, Wed: 1, Thu: 1, Fri: 1.09, Sat: 1.13, Sun: 1 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hours = m => { const h = Math.floor(m / 60) % 24, mi = Math.floor(m % 60); return `${((h + 11) % 12) + 1}:${String(mi).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
export const money = v => (v < 0 ? '-$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');

const SKINS_M = ['young_caucasian_male', 'young_african_male', 'young_asian_male', 'middleage_caucasian_male', 'old_caucasian_male'];
const SKINS_F = ['young_caucasian_female', 'young_african_female', 'young_asian_female', 'middleage_caucasian_female', 'old_caucasian_female'];
const TOPS_M = ['male_casualsuit01', 'male_casualsuit03', 'male_elegantsuit01'];
const TOPS_F = ['female_elegantsuit01', 'female_sportsuit01'];
const HAIR_M = ['short02', 'short04', 'afro01'], HAIR_F = ['long01', 'ponytail01', 'bob02', 'braid01', 'short04'];
const TINTS = ['black', 'brown', 'blonde', 'red', 'dark', 'grey'];
const SHIRT = ['#c97a5a', '#6c8fb0', '#8aa86a', '#d9b24c', '#9a6fa8', '#cf6a6a', '#5f9a96', '#e8e2d4', '#3c4a63'];

export class Sim {
  constructor(seed = 12345, save = null) {
    this.seed = seed; this.r = rng(seed); this.nav = new Nav(); this.uid = 1; this.events = [];
    this.phase = 'prep'; this.clock = DAY_START; this.day = 1; this.weather = 'sun'; this.lot = 0;
    this.moneyV = 260; this.stars = 3.6; this.reviews = []; this.grade = 'B'; this.gradeDay = 0;
    this.stock = { beans: 20, dairy: 20, meat: 18, produce: 20, flour: 20 }; this.prepped = { beans: 0, dairy: 0, meat: 0, produce: 0, flour: 0 };
    this.boxes = []; this.deliveries = []; this.autoOrder = true;
    this.stats = { served: 0, walkouts: 0, earned: 0, tips: 0, spent: 0, wages: 0, burnt: 0, under: 0, wasted: 0, reviewsToday: [] };
    this.totals = { served: 0, earned: 0, days: 0 }; this.wom = 1.0; /* word of mouth, 1.0-1.25 (12/13) */
    this.rep = { days: [], cur: null, todayShifts: [] }; this.work = {}; this.shiftLoad = { spills: 0, mud: 0, arrived: 0, orders: 0 }; this.shiftBase = { walkouts: 0, served: 0 }; this.claims = {}; this.orders = []; this.customers = []; this.queue = []; this.spills = []; this.cars = []; this.fires = [];
    this.actors = []; this.workers = []; this.candidates = []; this.counterType = 'counter_basic'; this.regType = 'reg_drawer'; this.sinkType = 'sink_dw' === 'x' ? '' : 'sink_basic';
    this.sink = { dirty: 0, clean: 14, prog: 0 };
    this.apps = LAYOUT.apps.map((a, i) => ({ id: 'A' + i, i, x: a[0], minLot: a[1], type: null, wear: 0, cook: [], broken: false }));
    this.tables = LAYOUT.tables.map((t, i) => ({ id: 'T' + i, i, x: t[0], z: t[1], minLot: t[2], vip: !!t[3], type: null, chair: 'chair_wood', seats: [], mess: { dishes: 0, trash: 0, crumb: false } }));
    this.cans = LAYOUT.cans.map((c, i) => ({ id: 'K' + i, i, x: c[0], z: c[1], minLot: c[2], type: null, fill: 0 }));
    this.decor = LAYOUT.decor.map((d, i) => ({ id: 'D' + i, i, x: d[0], z: d[1], minLot: d[2], type: null }));
    this.regulars = REGULARS.map((rg, i) => ({ ...rg, id: 'R' + i, loyalty: 40, lost: 0, visits: 0, today: null }));
    this.apps[0].type = 'grill_flat'; this.apps[1].type = 'fryer_basic'; this.apps[2].type = 'prep_basic'; this.apps[5].type = 'coffee_drip';
    [0, 1, 4, 5].forEach(i => this.setTable(i, i < 4 ? 'table_2' : 'table_2'));
    this.setCan(0, 'can_small'); this.setCan(1, 'can_small');
    this.settings = { sound: true, music: true, quality: 'auto', debug: false, clay: false, flat: false, reduced: false, tutorial: true };
    this.inspector = null; this.inspectorDay = 0; this.input = { x: 0, z: 0 }; this.newDay(true);
    this.player = this.makeActor('player', null);
    this.player.x = 2.2; this.player.z = -3.2; this.player.ang = 0;
    this.rebuildNav();
    if (save) this.load(save);
  }
  // ---------- utilities ----------
  id() { return this.uid++; }
  rnd() { return this.r(); }
  pick(a) { return a[Math.floor(this.r() * a.length)]; }
  emit(t, d = {}) { this.events.push({ t, ...d }); }
  toast(text, kind = 'info') { this.emit('toast', { text, kind }); }
  sfx(n, x, z) { this.emit('sfx', { n, x, z }); }
  get halfW() { return LAYOUT.halfW(this.lot); }
  hour() { return this.clock / 60; }
  // 12/13 fix pass 2 (end-of-day money): every outgoing dollar is tagged (crates, hires, shop, repairs, wages, rent) so the summary can show where the cash went.
  // Money spent while the summary is open belongs to the NEXT day's list ("bought after closing"), so each summary starts from the cash the last one ended on.
  spend(v, cat = 'other') { this.moneyV -= v; this.stats.spent += v; const tgt = this.phase === 'summary' ? (this.pendingCats = this.pendingCats || {}) : (this.stats.cats = this.stats.cats || {}); tgt[cat] = (tgt[cat] || 0) + v; }
  gain(v, tip = false) { this.moneyV += v; this.stats.earned += v; if (tip) this.stats.tips += v; }
  cat(item) { return RECIPES[item.r]; }
  equipOf(a) { return EQUIP[a.type]; }
  appsOfKind(k) { return this.apps.filter(a => a.type && a.minLot <= this.lot && EQUIP[a.type].kind === k); }
  tableDef(t) { return EQUIP[t.type]; }
  activeTables() { return this.tables.filter(t => t.type && t.minLot <= this.lot && (!t.vip || this.lot >= 2)); }
  activeCans() { return this.cans.filter(c => c.type && c.minLot <= this.lot); }
  regDef() { return EQUIP[this.regType]; }
  setTable(i, type) {
    const t = this.tables[i]; t.type = type; t.seats = []; if (!type) return; const d = EQUIP[type];
    const S = (x, z, ang) => t.seats.push({ x, z, ang, c: null });
    if (type === 'table_2') { S(t.x, t.z - 0.68, 0); S(t.x, t.z + 0.68, Math.PI); }
    else if (type === 'table_vip') { S(t.x - 0.95, t.z, Math.PI / 2); S(t.x, t.z - 0.8, 0); S(t.x, t.z + 0.8, Math.PI); }
    else { S(t.x - 0.72, t.z, Math.PI / 2); S(t.x + 0.72, t.z, -Math.PI / 2); S(t.x, t.z - 0.7, 0); S(t.x, t.z + 0.7, Math.PI); }
  }
  setCan(i, type) { this.cans[i].type = type; }
  // ---------- layout / nav ----------
  rebuildNav() {
    const n = this.nav; n.clear(); const hw = this.halfW; const doorX = LAYOUT.doorX;
    n.addBox(-hw - 0.4, -5.7, hw + 0.4, -5.0, 'wallB'); // back wall
    // left wall with back door gap
    n.addBox(-hw - 0.4, -5.0, -hw, -4.0, 'wallL'); n.addBox(-hw - 0.4, -2.7, -hw, 3.7, 'wallL');
    // right wall (drive window at lot>=3 is an opening for items, not people)
    n.addBox(hw, -5.0, hw + 0.4, 3.7, 'wallR');
    n.addBox(-hw - 0.4, 3.5, doorX - 0.62, 3.9, 'wallF'); n.addBox(doorX + 0.62, 3.5, hw + 0.4, 3.9, 'wallF');
    // counter line
    const cz0 = LAYOUT.counterZ - 0.4, cz1 = LAYOUT.counterZ + 0.4;
    n.addBox(-hw, cz0, LAYOUT.gap[0], cz1, 'counter'); n.addBox(LAYOUT.gap[1], cz0, hw, cz1, 'counter');
    for (const a of this.apps) if (a.type && a.minLot <= this.lot) n.addBox(a.x - 0.52, -5.0, a.x + 0.52, -4.05, a.id);
    n.addBox(LAYOUT.sinkX - 0.55, -5.0, LAYOUT.sinkX + 0.55, -4.05, 'sink'); n.addBox(LAYOUT.pantryX - 0.45, -5.0, LAYOUT.pantryX + 0.45, -4.05, 'pantry');
    for (const t of this.activeTables()) { const w = t.type === 'table_2' ? 0.4 : 0.55; n.addBox(t.x - w, t.z - 0.42, t.x + w, t.z + 0.42, t.id); }
    for (const c of this.activeCans()) n.addBox(c.x - 0.25, c.z - 0.25, c.x + 0.25, c.z + 0.25, c.id);
    n.addBox(-hw - 2.5, -3.9, -hw - 1.2, -2.7, 'dumpster');
  }
  // ---------- days ----------
  newDay(first = false) {
    const r = this.r; const wr = r();
    this.weather = this.day <= 1 ? 'sun' : (wr < 0.55 ? 'sun' : wr < 0.78 ? 'cloud' : 'rain');
    this.clock = DAY_START; this.dayStats = { served: 0 };
    // One independent draw per day. Keep the usual weather, staff and deal random sequences intact.
    this.demandVariation = 0.96 + 0.08 * rng(this.seed ^ Math.imul(this.day, 0x9e3779b1))();
    this.stats = { supplyUsed: Object.fromEntries(Object.keys(SUPPLIES).map(k => [k, 0])), served: 0, walkouts: 0, turned: 0, earned: 0, tips: 0, spent: 0, wages: 0, burnt: 0, under: 0, wasted: 0, reviewsToday: [], lines: [], cats: this.pendingCats || {}, startCash: this.prevEndCash != null ? this.prevEndCash : this.moneyV }; this.pendingCats = null;
    // candidates
    this.candidates = [];
    const roleKeys = Object.keys(ROLES);
    for (const k of roleKeys) for (let i = 0; i < 2; i++) this.candidates.push(this.makeCandidate(k));
    // regular visits scheduled
    for (const rg of this.regulars) {
      if (rg.lost > 0) { rg.lost--; rg.today = null; continue; }
      const p = clamp(0.3 + rg.loyalty / 160, 0.2, 0.95);
      rg.today = r() < p ? (rg.when === 'am' ? 7.7 + r() * 2.3 : rg.when === 'noon' ? 11.6 + r() * 2 : 14 + r() * 3) * 60 : null; rg.spawned = false;
    }
    this.inspector = null; this.inspectorAt = (this.day >= 2 && r() < 0.4 && this.day - this.inspectorDay >= 2) ? (10 + r() * 7) * 60 : null;
    this.arrAcc = 0; this.carAcc = 0; this.crowdSm = null; this.stats.rainMud = 0; this.msgTutorial = null; this.resetShift(); this.beginDayRep();
  }
  // ---------- shift report (12/13): who did what, per decision-point window. Counters live on the sim so they work with or without the CEO seat. ----------
  tally(a, key, n = 1, scope) { // scope: undefined = both the CEO window and the Reports; 'ceo' = CEO window only; 'rep' = Reports only
    if (!a || !n) return; const id = a === this.player ? 'owner' : String(a.id); const mk = () => ({ id, name: a === this.player ? 'Owner' : a.name, role: a === this.player ? 'owner' : a.role, orders: 0, cooked: 0, burnt: 0, undercooked: 0, drinks: 0, served: 0, cleared: 0, wiped: 0, trash: 0, mopped: 0, washed: 0, shelved: 0, seated: 0, handed: 0, idle_s: 0, stuck_s: 0 });
    if (scope !== 'rep') { const w = this.work[id] || (this.work[id] = mk()); w[key] = (w[key] || 0) + n; }
    if (scope !== 'ceo' && this.rep.cur) { const w = this.rep.cur.work[id] || (this.rep.cur.work[id] = mk()); w[key] = (w[key] || 0) + n; }
  }
  addSpill(x, z, kind) { this.spills.push({ id: this.id(), x, z, kind, age: 0 }); this.shiftLoad.spills++; if (kind === 'mud') this.shiftLoad.mud++; if (this.rep.cur) { this.rep.cur.load.spills++; if (kind === 'mud') this.rep.cur.load.mud++; } }
  resetShift() { this.work = {}; this.shiftLoad = { spills: 0, mud: 0, arrived: 0, orders: 0 }; this.shiftBase = { walkouts: this.stats.walkouts, served: this.stats.served }; }
  /** What is lying around right now (cheap; used in every snapshot and at the end of each shift). */
  messNow() {
    let dirtyTables = 0; for (const t of this.activeTables()) if (t.mess.dishes || t.mess.trash || t.mess.crumb) dirtyTables++;
    const cans = this.activeCans(); const full = cans.filter(k => k.fill >= EQUIP[k.type].cap).length;
    const near = this.customers.filter(c => c.patMax && c.pat < c.patMax * 0.35 && ['queue', 'seated', 'pickup', 'vipseated'].includes(c.state)).length;
    return { spills_on_floor: this.spills.length, mud_spills: this.spills.filter(s => s.kind === 'mud').length, dirty_tables: dirtyTables, bins_full: full, bins_total: cans.length, dirty_dishes: this.sink.dirty, guests_past_patience: near };
  }
  shiftReport(label, soldOut) {
    const done = Object.values(this.work).map(w => ({ ...w })); const L = this.shiftLoad;
    return { label, done, left_undone: { ...this.messNow(), walkouts: Math.max(0, this.stats.walkouts - this.shiftBase.walkouts), stock_outs: soldOut || 0 }, load: { spills_created: L.spills, mud_spills_created: L.mud, guests_arrived: L.arrived, orders_taken: L.orders, guests_served: Math.max(0, this.stats.served - this.shiftBase.served) } };
  }
  freshFirst() { // 12/13: never offer a first name a current worker (or another candidate in the pool) already has
    const fn = w => String(w.name).split(' ')[0]; const wk = new Set(this.workers.map(fn)), all = new Set([...this.workers, ...this.candidates].map(fn)); let n = this.pick(FIRST); for (let i = 0; i < 60 && all.has(n); i++) n = this.pick(FIRST); for (let i = 0; i < 60 && wk.has(n); i++) n = this.pick(FIRST); return n;
  }
  /** Word of mouth (12/13): moves a little at each day's close. Good days (many served, few walkouts, good reviews) add; bad days take a little. Floor 1.0, ceiling 1.25, about 15-20 good days from bottom to top. */
  updateWom() {
    const st = this.stats, served = st.served || 0, walks = st.walkouts || 0, rv = st.reviewsToday || []; const tot = served + walks; const wr = tot ? walks / tot : 0; const avg = rv.length ? rv.reduce((n, r) => n + r.stars, 0) / rv.length : 3.5;
    let d = 0; const gradeOk = this.grade === 'A' || this.grade === 'B';
    if (tot >= 8 && (wr > 0.22 || avg < 2.9 || !gradeOk || this.stars < 3.0)) d = -0.02;
    else if (served >= 14 && wr <= 0.13 && avg >= 3.8 && gradeOk && this.stars >= 3.5) d = served >= 24 ? 0.018 : 0.013;
    else if (served >= 8 && wr <= 0.2 && avg >= 3.3 && gradeOk) d = 0.007;
    const before = this.wom || 1; this.wom = Math.min(1.25, Math.max(1.0, before + d)); st.womDelta = Math.round((this.wom - before) * 1000) / 1000; return d;
  }
  makeCandidate(role) {
    const r = this.r; const sex = r() < 0.5 ? 'm' : 'f'; const traitKey = this.pick(Object.keys(TRAITS)); const skill = 1 + Math.floor(r() * 2.2);
    const look = this.makeLook(sex);
    return { id: this.id(), role, name: this.freshFirst() + ' ' + this.pick(LAST), sex, trait: traitKey, lvl: skill, xp: 0, wage: Math.round(ROLES[role].wage * (0.85 + skill * 0.15) * (0.95 + r() * 0.12)), fee: Math.round(ROLES[role].wage * 1.5), look };
  }
  makeLook(sex, uniform) {
    const r = this.r; const m = sex === 'm';
    const top = m ? (r() < 0.2 ? 'male_elegantsuit01' : (r() < 0.5 ? 'male_casualsuit01' : 'male_casualsuit03')) : (r() < 0.28 ? 'female_sportsuit01' : 'female_elegantsuit01');
    return { sex, skin: this.pick(m ? SKINS_M : SKINS_F), top, topTint: m ? (top === 'male_elegantsuit01' ? this.pick(['#d6d2c8', '#8fa0b8', '#a09078', '#7f8f7a']) : null) : this.pick(SHIRT), hair: this.pick(m ? HAIR_M : HAIR_F), hairTint: this.pick(TINTS), height: (m ? 1.74 : 1.62) + (r() - 0.5) * 0.12, eye: r() < 0.3 ? 'eye_blue.jpg' : 'eye_brown.jpg' };
  }
  makeActor(kind, w) {
    const a = { id: this.id(), kind, x: 0, z: 0, ang: 0, path: [], carry: null, busy: null, speed: 0, think: 0, role: w ? w.role : null, name: w ? w.name : 'You', look: w ? w.look : { sex: 'f', skin: 'young_caucasian_female', top: 'female_sportsuit01', topTint: '#c8573d', hair: 'ponytail01', hairTint: 'brown', height: 1.68 }, trait: w ? w.trait : 'steady', lvl: w ? w.lvl : 1, xp: w ? w.xp : 0, wage: w ? w.wage : 0, onBreak: 0, breakAt: 0, target: null, idleT: 0, lastAct: '' };
    if (kind === 'player') a.look.apron = '#3a4a3c';
    return a;
  }
  speedMul(a) { if (a.kind === 'player') return 1; const t = TRAITS[a.trait]; let m = t.speed * (1 + 0.1 * (a.lvl - 1)); const mgr = this.workers.some(w => w.role === 'manager' && w !== a); if (mgr && a.role !== 'manager') m *= 1.1; return m; }
  hire(c) {
    if (this.moneyV < c.fee) return 'Not enough cash for the signing fee.'; if (this.workers.length >= 12) return 'The shop is full of staff.';
    const R = ROLES[c.role]; if (R.lot !== undefined && this.lot < R.lot) return 'Needs a bigger shop first.';
    this.spend(c.fee, 'hires'); const w = this.makeActor('worker', c); w.id = c.id; w.hireDay = this.day; w.x = LAYOUT.doorX + (this.r() - 0.5) * 2.4; w.z = 5.0 + this.r() * 1.4; w.breakAt = this.clock + 120 + this.r() * 240; w.uniform = SHIRT[this.workers.length % SHIRT.length];
    this.workers.push(w); const fn = n => String(n).split(' ')[0]; this.candidates = this.candidates.filter(x => x !== c && fn(x.name) !== fn(c.name)); this.emit('hired', { id: w.id }); this.sfx('coin'); return null;
  }
  fire(w) { this.workers = this.workers.filter(x => x !== w); this.releaseClaims(w); this.dropCarry(w); this.emit('fired', { id: w.id }); }
  roleCovered(role) { return this.workers.some(w => w.role === role && !w.onBreak); }
  // ---------- economy ----------
  available(r) { // is recipe on the menu right now
    const d = RECIPES[r]; const ap = this.appsOfKind(d.kind); if (!ap.length) return false; if (d.need === 'espresso' && !ap.some(a => EQUIP[a.type].espresso)) return false;
    for (const [c, n] of Object.entries(d.sup)) if (this.stock[c] + this.prepped[c] < n) return false; return true;
  }
  menu() { return Object.keys(RECIPES).filter(r => this.available(r)); }
  menuAll() { return Object.keys(RECIPES).filter(r => { const d = RECIPES[r]; const ap = this.appsOfKind(d.kind); return ap.length && (d.need !== 'espresso' || ap.some(a => EQUIP[a.type].espresso)); }); }
  supplyOrder(cat, auto = false) {
    const s = SUPPLIES[cat]; const cost = Math.round(s.crate * s.unit); if (this.moneyV < cost) { if (!auto) this.toast('Not enough cash for that crate.', 'bad'); return false; }
    if (this.deliveries.filter(d => d.cat === cat).length >= 2) { if (!auto) this.toast('Two crates of that are already on the way.', 'info'); return false; }
    this.spend(cost, 'crates'); this.deliveries.push({ cat, t: 14 }); if (!auto) this.toast(`${s.name} crate ordered. Truck in about 15 seconds.`); this.sfx('coin'); return true;
  }
  deals() { if (!this._deals || this._dealsKey !== this.seed + ':' + this.day) { this._dealsKey = this.seed + ':' + this.day; this._deals = dealsForDay(this.seed, this.day); } return this._deals; }
  priceOf(id) { const d = EQUIP[id]; return d ? salePrice(id, this.deals()[id]) : 0; } // today's price (sale price if on sale)
  buy(id, slotKind, index) { // returns error string or null
    const d0 = EQUIP[id]; if (!d0) return 'Unknown item'; const d = Object.create(d0); d.price = this.priceOf(id); const half = oid => Math.round(EQUIP[oid].price * 0.5); // d.price = what you pay today
    if (this.moneyV < d.price) return 'Not enough cash.';
    const k = d.kind;
    { const slotArr = ['fryer', 'grill', 'stove', 'oven', 'coffee', 'blender', 'prep'].includes(k) ? this.apps : k === 'table' ? this.tables : k === 'can' ? this.cans : k === 'decor' ? this.decor : null; if (slotArr && slotArr[index] && slotArr[index].type === id) return 'That spot already has one.'; } // 12/14: was charging half price for swapping a thing for itself
    if (k === 'register' && this.regType === id) return 'Already installed.'; if (k === 'sink' && this.sinkType === id) return 'Already installed.'; if (k === 'counter' && this.counterType === id) return 'Already installed.';
    if (['fryer', 'grill', 'stove', 'oven', 'coffee', 'blender', 'prep'].includes(k)) {
      const a = this.apps[index]; if (!a || a.minLot > this.lot) return 'Pick an open slot.'; const old = a.type; this.spend(d.price - (old ? half(old) : 0), 'shop'); a.type = id; a.wear = 0; a.broken = false; a.cook = [];
    } else if (k === 'table') { const t = this.tables[index]; if (!t || t.minLot > this.lot) return 'Pick a table spot.'; if (!!t.vip !== !!d.vip) return d.vip ? 'VIP booths go in the VIP lounge.' : 'That spot is for VIP booths.'; if (t.seats.some(s => s.c)) return 'Guests are sitting there.'; const old = t.type; this.spend(d.price - (old ? half(old) : 0), 'shop'); this.sink.dirty += t.mess.dishes; /* 12/13 fix pass 2: the old table's dirty plates go to the sink, not into thin air */ this.setTable(index, id); t.mess = { dishes: 0, trash: 0, crumb: false }; }
    else if (k === 'can') { const c = this.cans[index]; if (!c || c.minLot > this.lot) return 'Pick a bin spot.'; const old = c.type; this.spend(d.price - (old ? half(old) : 0), 'shop'); c.type = id; }
    else if (k === 'decor') { const c = this.decor[index]; if (!c || c.minLot > this.lot) return 'Pick a spot.'; const old = c.type; this.spend(d.price - (old ? half(old) : 0), 'shop'); c.type = id; }
    else if (k === 'register') { this.spend(d.price, 'shop'); this.regType = id; } else if (k === 'sink') { this.spend(d.price, 'shop'); this.sinkType = id; }
    else if (k === 'counter') { this.spend(d.price, 'shop'); this.counterType = id; }
    else if (k === 'chair') { const t = this.tables[index]; if (!t || t.minLot > this.lot || (t.vip && this.lot < 2)) return 'Pick a table.'; if (!t.type) return 'Put a table there first.'; if (t.chair === id) return 'Those chairs are already at that table.'; const old = t.chair; this.spend(d.price - (old ? half(old) : 0), 'shop'); t.chair = id; } // 12/14: chairs belong to each table (not one cafe-wide style)
    this.rebuildNav(); this.sfx('coin'); this.emit('rebuild'); this.emit('save'); return null;
  }
  // ---------- arrange (12/14, Jaron): move things between spots of the same kind, free, only before opening or after closing ----------
  canArrange() { return this.phase === 'prep' || this.phase === 'summary'; }
  /** kind: 'apps' | 'tables' | 'decor'. Moves item i into spot j (empty = move, occupied = swap). Tables take their chairs and mess along. Returns an error string or null. */
  arrange(kind, i, j) {
    if (!this.canArrange()) return 'Arranging is only possible before opening or after closing.';
    const arr = kind === 'apps' ? this.apps : kind === 'tables' ? this.tables : kind === 'decor' ? this.decor : null; if (!arr) return 'Unknown kind.';
    const a = arr[i], b = arr[j]; if (!a || !b || i === j) return 'Pick two different spots.'; if (a.minLot > this.lot || b.minLot > this.lot) return 'That spot is not built yet.';
    if (!a.type) return 'Nothing there to move.';
    if (kind === 'apps') { if (a.cook.length || b.cook.length || this.fires.length) return 'Wait for the cooking to finish.'; }
    if (kind === 'tables') { if (!!a.vip !== !!b.vip && (a.type || b.type)) { if (a.vip !== b.vip) return 'VIP booths only fit VIP spots.'; } if (a.seats.some(s => s.c) || b.seats.some(s => s.c)) return 'Guests are sitting there.'; if (!!a.vip !== !!b.vip) return 'VIP booths only fit VIP spots.'; }
    const snap = this.layoutSnap(kind); const was0 = this.layoutUnreachable(); const swap = (o, p, keys) => { for (const k of keys) { const t = o[k]; o[k] = p[k]; p[k] = t; } };
    if (kind === 'apps') swap(a, b, ['type', 'wear', 'broken']);
    else if (kind === 'decor') swap(a, b, ['type']);
    else { swap(a, b, ['type', 'chair', 'mess']); this.setTable(i, a.type); this.setTable(j, b.type); }
    this.rebuildNav(); const bad = this.layoutProblem(was0.filter(x => !x.startsWith('seat') || true)); if (bad) { this.layoutRestore(snap); this.rebuildNav(); return bad; }
    this.sfx('coin'); this.emit('rebuild'); this.emit('save'); return null;
  }
  layoutSnap(kind) { return { kind, apps: this.apps.map(a => ({ type: a.type, wear: a.wear, broken: a.broken })), tables: this.tables.map(t => ({ type: t.type, chair: t.chair, mess: t.mess })), decor: this.decor.map(d => d.type) }; }
  layoutRestore(s) { s.apps.forEach((o, i) => Object.assign(this.apps[i], o)); s.tables.forEach((o, i) => { this.tables[i].chair = o.chair; this.tables[i].mess = o.mess; this.setTable(i, o.type); }); s.decor.forEach((t, i) => { this.decor[i].type = t; }); }
  /** The walk check: from the front door every seat, appliance spot, bin and the register must still be reachable. */
  layoutUnreachable() {
    const door = { x: LAYOUT.doorX, z: 4.6 }; const reach = (x, z) => !!this.nav.path(door.x, door.z, x, z); const bad = [];
    for (const t of this.activeTables()) t.seats.forEach((s, k) => { if (!reach(s.x, s.z)) bad.push('seat:' + t.type + ':' + k + ':' + s.x.toFixed(2) + ',' + s.z.toFixed(2)); });
    for (const a of this.apps) if (a.type && a.minLot <= this.lot && !reach(a.x, -3.5)) bad.push('kitchen:' + a.id);
    for (const c of this.activeCans()) if (!reach(c.x + (c.x > 0 ? -0.7 : 0.7), c.z + (c.z > 0 ? -0.6 : 0.5))) bad.push('bin:' + c.id);
    return bad;
  }
  /** Only NEW unreachable spots count (a spot that was already hard to reach before the move does not block rearranging). */
  layoutProblem(before) { const was = new Set(before || []); const now = this.layoutUnreachable().filter(x => !was.has(x)); return now.length ? (now[0].startsWith('seat') ? 'That would block the way to a seat.' : now[0].startsWith('kitchen') ? 'That would block the way to the kitchen.' : 'That would block the way to a bin.') : null; }
  ownedId(d) { const id = Object.keys(EQUIP).find(k => EQUIP[k] === d); return id; }
  upgradeLot(target) {
    if (this.lot >= LOTS.length - 1) return 'Fully built.'; if (target !== undefined && target !== this.lot + 1) return 'Already built.'; const L = LOTS[this.lot + 1]; if (this.moneyV < L.cost) return 'Not enough cash.';
    this.spend(L.cost, 'shop'); this.lot++; this.rebuildNav(); this.emit('rebuild'); this.sfx('build'); this.toast(`${L.name} unlocked!`, 'good'); this.emit('save'); return null;
  }
  // ---------- phases ----------
  open() { if (this.phase !== 'prep') return; this.phase = 'open'; this.emit('open'); this.sfx('bell'); this.emit('save'); }
  closeDay() {
    // pay wages, summary
    let wages = 0; for (const w of this.workers) wages += w.wage; const rent = 25 + this.lot * 25; this.spend(wages, 'wages'); this.spend(rent, 'rent'); this.stats.wages = wages; this.stats.rent = rent; this.stats.endCash = this.moneyV; this.prevEndCash = this.moneyV; /* the cash this summary ends on */
    this.totals.days++; this.stats.stars = this.stars; try { this.updateWom(); } catch (e) { } try { this.finishDayRep(); } catch (e) { } this.phase = 'summary'; this.emit('summary', { stats: this.stats }); this.emit('save');
    for (const rg of this.regulars) { if (rg.loyalty <= 8 && !rg.lost) { rg.lost = 3; this.toast(`${rg.name} has stopped coming.`, 'bad'); } }
    if (this.moneyV < 0) { for (const w of [...this.workers]) if (this.moneyV < 0 && this.r() < 0.5) { this.fire(w); this.toast(`${w.name} quit - wages unpaid.`, 'bad'); } }
  }
  nextDay() {
    this.day++; for (const c of [...this.customers]) this.removeCustomer(c); this.cars = []; this.orders = []; this.queue = []; this.claims = {}; this.fires = [];
    for (const a of this.apps) { a.cook = []; if (a.type && !a.broken) a.wear *= 0.8; }
    for (const a of [this.player, ...this.workers]) if (a.carry && a.carry.t === 'bus') this.sink.dirty += a.carry.dishes; /* 12/13 fix pass 2: dishes in a busser's tub at day change were lost */
    for (const w of this.workers) { w.path = []; w.busy = null; w.target = null; w.carry = null; w.x = LAYOUT.doorX; w.z = 4.6; w.breakAt = DAY_START + 120 + this.r() * 240; w.onBreak = 0; }
    this.player.carry = null; this.player.busy = null; this.newDay(); this.phase = 'prep'; this.emit('newday'); this.emit('save');
  }
  // ---------- main tick ----------
  update(dt) {
    dt = Math.min(dt, 0.1);
    if (this.phase === 'open') {
      this.clock += dt * MIN_PER_SEC;
      this.spawnArrivals(dt);
      if (this.clock >= 12 * 60 && this.rep.cur && this.rep.cur.key === 'am') this.closeShift();
      this.repSample(dt);
      if (this.inspectorAt && this.clock >= this.inspectorAt && !this.inspector) this.spawnInspector();
      if (this.clock >= DAY_END + 20 || (this.clock >= LAST_ORDER && !this.customers.length && !this.cars.length)) this.closeDay();
    }
    if (this.phase === 'open' || this.phase === 'prep') {
      this._ppl = [this.player, ...this.workers, ...this.customers]; // 12/13 fix pass 2: everyone, for walking-around-people
      this.tickDeliveries(dt); this.checkSoldOut(dt); this.tickEquipment(dt); this.tickSink(dt);
      for (const c of [...this.customers]) this.tickCustomer(c, dt);
      this.tickCars(dt); this.tickFires(dt); this.tickSpills(dt);
      this.tickActor(this.player, dt);
      for (const w of this.workers) this.tickWorker(w, dt);
      this.tickManager(dt); this.separate(dt);
      for (const k in this.claims) if (this.claims[k].t < this.timeNow() - 25) delete this.claims[k];
    }
    this.tnow = (this.tnow || 0) + dt;
  }
  timeNow() { return this.tnow || 0; }
  // ---------- equipment ----------
  tickDeliveries(dt) { for (const d of [...this.deliveries]) { d.t -= dt; if (d.t <= 0) { this.deliveries = this.deliveries.filter(x => x !== d); this.boxes.push({ id: this.id(), cat: d.cat, units: SUPPLIES[d.cat].crate }); this.emit('truck'); this.toast(`${SUPPLIES[d.cat].name} delivered by the back door.`); this.sfx('truck'); } } }
  tickSink(dt) { /* washing happens through the wash action */ }
  /** 12/14: a dirty machine burns food sooner. The safe window after "done" shrinks as wear grows (clean = full window, wear 1.0 = about half). */
  forgiveNow(a) { return EQUIP[a.type].forgive * (1 - 0.5 * clamp(a.wear, 0, 1)); }
  slotTotal(a, rec) { const e = EQUIP[a.type]; const wearSlow = 1 + 0.4 * a.wear * a.wear; let tot = RECIPES[rec].cook * e.speed * wearSlow; return tot; }
  tickEquipment(dt) {
    for (const a of this.apps) {
      if (!a.type || a.minLot > this.lot) continue; const e = EQUIP[a.type]; if (!e.cap) continue;
      for (const s of [...a.cook]) {
        const o = s.o; if (o.void) { a.cook = a.cook.filter(x => x !== s); continue; }
        const was = s.p; s.p += dt;
        if (was < s.total && s.p >= s.total) { this.emit('done', { x: a.x, z: -4.5, id: a.id }); this.sfx('ding', a.x, -4.5); }
        const bt = s.total * (1 + this.forgiveNow(a)); if (was < bt && s.p >= bt) { this.sfx('burn', a.x, -4.5); this.toast(`${RECIPES[s.item.r].name} is burning!`, 'bad'); }
      }
      // fire hazard: dirty fryer/grill/stove while cooking
      // 12/14: risk now grows smoothly with grease (was: nothing at all below 80%, so cleaning at 30% changed nothing). Clean = near zero, 80% = 1.5%/s, 100% = 6%/s; left-to-burn food adds more on a dirty machine.
      if (['fryer', 'grill', 'stove'].includes(e.kind) && a.cook.length && !this.fires.some(f => f.a === a)) {
        const risk = 0.06 * Math.pow(Math.max(0, a.wear - 0.6) / 0.4, 2) + (a.cook.some(s => s.p > s.total * (1 + this.forgiveNow(a)) * 1.3) ? 0.05 * (0.15 + 0.85 * a.wear) : 0);
        if (this.r() < risk * dt) { this.fires.push({ a, t: 0, id: this.id() }); this.toast('FIRE in the kitchen! Grab the extinguisher action!', 'bad'); this.sfx('alarm'); this.emit('fire', { id: a.id }); }
      }
    }
  }
  tickFires(dt) {
    for (const f of [...this.fires]) {
      f.t += dt; if (f.t > 14) { this.fires = this.fires.filter(x => x !== f); f.a.broken = true; f.a.wear = 1; f.a.cook = []; this.stars = Math.max(1, this.stars - 0.15); this.toast('The fire wrecked that machine.', 'bad'); this.emit('fireout', { id: f.a.id }); }
    }
  }
  tickSpills(dt) { for (const s of this.spills) s.age += dt; }
  // ---------- customers ----------
  curve() {
    const h = this.hour(); const bump = (c, w, a) => a * Math.exp(-(((h - c) / w) ** 2));
    // 12/13 fix (Jaron's report): rushes ramped 0.4 -> 2.0 in ~1.5 game hours (under a minute real time), so guests felt like a sudden flood. Wider, lower bumps with the same daily total: the rush still peaks ~4x the quiet rate but ramps in over ~3 game hours.
    const breakfast = weekday(this.day) === 'Sun' ? 0.65 : 0.9;
    return 0.35 + bump(8.6, 1.6, breakfast) + bump(12.6, 1.8, 1.0) + bump(17.8, 1.6, 0.45);
  }
  crowdMult() { return clamp(0.55 + (this.stars - 1) * 0.22, 0.5, 1.5) * ({ A: 1.1, B: 1.0, C: 0.85, D: 0.6 }[this.grade] || 1) * WEATHER[this.weather].mult * (1 + this.lot * 0.18) * (1 + this.ambience() * 0.5) * (this.wom || 1) * this.seatBoost() * DEMAND[weekday(this.day)] * this.demandVariation; }
  /** 12/14: seating is a real lever. Seats in the regular dining room (VIP booths are separate). */
  seatCount() { let n = 0; for (const t of this.activeTables()) if (!t.vip) n += t.seats.length; return n; }
  /** A fuller-looking cafe draws a few more people in: +0.6% per seat above the starting 8, at most +8%. */
  seatBoost() { return 1 + clamp((this.seatCount() - 8) * 0.006, 0, 0.08); }
  /** Is the dining room full for this dine-in guest? Seats taken + dine-in guests already on their way to a seat >= seats. */
  diningFull(c) { const total = this.seatCount(); let taken = 0; for (const t of this.activeTables()) if (!t.vip) for (const s of t.seats) if (s.c || (t.mess.dishes || t.mess.trash || t.mess.crumb)) taken++; /* a table still waiting to be cleared is not a free seat */ let pending = 0; for (const o of this.customers) if (o !== c && !o.seat && !o.togo && o.kind !== 'vip' && o.kind !== 'inspector' && ['queue', 'greet'].includes(o.state) && !o.order) pending++; return taken + pending >= total - Math.round(total * 0.12); }
  turnAway(c) { this.stats.turned = (this.stats.turned || 0) + 1; this.repNote('turned'); c.state = 'leaving'; this.leave(c, false); const now = this.timeNow(); if (!this._turnToast || now - this._turnToast > 7) { this._turnToast = now; this.toast('Cafe full: a guest left to come back later.', 'info'); } }
  ambience() { let a = 0; for (const d of this.decor) if (d.type && d.minLot <= this.lot) a += EQUIP[d.type].amb; return a; }
  cleanliness() {
    let d = 0; for (const t of this.activeTables()) if (t.mess.dishes || t.mess.trash || t.mess.crumb) d++;
    let c = 0; for (const k of this.activeCans()) if (k.fill >= EQUIP[k.type].cap) c++;
    return clamp(1 - 0.08 * d - 0.14 * c - 0.05 * this.spills.length - (this.fires.length ? 0.3 : 0), 0, 1);
  }
  spawnArrivals(dt) {
    if (this.clock >= LAST_ORDER) return;
    // 12/13 fix (Jaron's report): ease the crowd multiplier (stars, weather, new lot, decor) so a change cannot jump arrivals at once.
    const cm = this.crowdMult(); this.crowdSm = this.crowdSm == null ? cm : this.crowdSm + (cm - this.crowdSm) * Math.min(1, dt / 25);
    this.arrAcc += dt * 0.052 * this.curve() * this.crowdSm;
    while (this.arrAcc >= 1) { this.arrAcc -= 1; if (this.customers.filter(c => c.state !== 'leaving').length < 26) this.spawnCustomer(); }
    for (const rg of this.regulars) if (rg.today && !rg.spawned && this.clock >= rg.today && rg.lost === 0) { rg.spawned = true; this.spawnCustomer(rg); }
    if (this.lot >= 3) { this.carAcc += dt * 0.022 * this.curve() * this.crowdMult(); while (this.carAcc >= 1) { this.carAcc -= 1; if (this.cars.length < 5) this.spawnCar(); } }
  }
  spawnCustomer(reg = null) {
    const r = this.r; let kind = 'normal';
    if (reg) kind = 'regular'; else if (this.lot >= 2 && this.activeTables().some(t => t.vip) && r() < 0.14) kind = 'vip';
    const sex = reg ? reg.sex : (r() < 0.5 ? 'm' : 'f');
    const look = reg ? { sex, skin: reg.skin, top: reg.top, topTint: reg.topTint || null, hair: reg.hair, hairTint: reg.hairTint, height: (sex === 'm' ? 1.76 : 1.63) } : this.makeLook(sex);
    if (kind === 'vip') { look.top = sex === 'm' ? 'male_elegantsuit01' : 'female_elegantsuit01'; look.topTint = null; look.vip = true; }
    const side = r() < 0.5 ? -1 : 1;
    const c = { id: this.id(), kind, reg, look, x: side * 14.5, z: 6.2 + r() * 0.5, ang: 0, path: [], speed: 0, state: 'walkin', t: 0, pat: 0, patMax: 0, order: null, seat: null, table: null, happy: 0.8, togo: false, greeted: false, flags: {}, tipMul: 1, queueT: 0, waitT: 0, rainy: this.weather === 'rain' };
    c.patMax = c.pat = (kind === 'vip' ? 70 : 105) * (0.8 + r() * 0.5) + (reg ? 25 : 0);
    c.togo = kind !== 'vip' && r() < (this.hour() < 10 ? 0.42 : 0.3);
    this.shiftLoad.arrived++; this.repNote('arrived'); this.customers.push(c); this.goTo(c, LAYOUT.doorX, 5.0, () => { const gs = this.greetSpot(c); this.goTo(c, gs[0], gs[1], () => { c.state = 'greet'; c.t = 0; }); });
    this.emit('custnew', { id: c.id });
  }
  // 12/13 fix pass 2 (plates leak): plates already on a guest's table go back to the table as dirty dishes when the guest leaves early (walked out mid-meal, or the day ended on them); they used to vanish.
  releasePlates(c, o) { if (!o || o.done || o.platesBack) return; o.platesBack = true; const n = o.items.filter(i => i.st === 'served').length; if (n && c && c.table) { c.table.mess.dishes += n; c.table.mess.crumb = true; } else if (n) this.sink.dirty += n; }
  platesTotal() { let n = this.sink.clean + this.sink.dirty; for (const t of this.tables) n += t.mess.dishes; for (const a of [this.player, ...this.workers]) if (a.carry && a.carry.t === 'bus') n += a.carry.dishes; for (const c of this.customers) if (c.order && !c.order.done && !c.order.platesBack && c.table) n += c.order.items.filter(i => i.st === 'served').length; return n; }
  removeCustomer(c) {
    this.releasePlates(c, c.order); this.customers = this.customers.filter(x => x !== c); this.queue = this.queue.filter(x => x !== c);
    for (const t of this.tables) for (const s of t.seats) if (s.c === c) s.c = null;
    if (c.order && !c.order.done) this.voidOrder(c.order); this.emit('custgone', { id: c.id });
  }
  goTo(a, x, z, cb) { const p = this.nav.path(a.x, a.z, x, z) || [{ x, z }]; a.path = p.map(q => ({ x: q.x, z: q.z })); if (!p.length || Math.hypot(p[p.length - 1].x - x, p[p.length - 1].z - z) > 0.05) a.path.push({ x, z }); a.cb = cb; a.dest = { x, z }; a.blockT = 0; a.repathT = 0; }
  // 12/13 fix pass 2 (Jaron: "people getting stuck on each other which made them not go where they needed to in time"):
  // walking now goes AROUND people. Anyone standing in the way (queue, someone working, someone idle) is sidestepped; head-on walkers both keep right;
  // if a walker still makes no progress it re-plans a route that treats standing people as obstacles, and as a last resort (1.6 s) walks "through" for a moment.
  spotTaken(x, z, a, r, incDest = true) { for (const b of this._ppl || []) { if (b === a || b.state === 'inspector') continue; if (!(b.speed > 0.1) && Math.hypot(b.x - x, b.z - z) < r) return true; if (incDest && b.dest && (b.path && b.path.length) && Math.hypot(b.dest.x - x, b.dest.z - z) < r) return true; } return false; }
  freeSpot(a, cands) { for (const c of cands) if (!this.nav.isBlocked(c[0], c[1]) && !this.spotTaken(c[0], c[1], a, 0.55)) return c; return cands[0]; }
  repathAround(a) {
    if (!a.path.length) return; const g = a.path[a.path.length - 1]; const circ = [];
    for (const b of this._ppl || []) { if (b === a || b.sat || ['seated', 'eating', 'vipseated'].includes(b.state) || b.speed > 0.1) continue; const dg = Math.hypot(b.x - g.x, b.z - g.z), da = Math.hypot(b.x - a.x, b.z - a.z); if (dg < 0.7 || da < 0.45 || da > 7) continue; circ.push([b.x, b.z, 0.36]); }
    if (!circ.length) return; this.nav.tmpBlock(circ); let np = null; try { np = this.nav.path(a.x, a.z, g.x, g.z); } finally { this.nav.tmpClear(); }
    if (np && np.length) { a.path = np.map(q => ({ x: q.x, z: q.z })); if (Math.hypot(a.path[a.path.length - 1].x - g.x, a.path[a.path.length - 1].z - g.z) > 0.05) a.path.push({ x: g.x, z: g.z }); }
  }
  moveAlong(a, dt, spd) {
    if (!a.path.length) { a.speed = 0; if (a.cb) { const cb = a.cb; a.cb = null; cb(); } return; }
    const p = a.path[0]; const dx = p.x - a.x, dz = p.z - a.z; const d = Math.hypot(dx, dz);
    if (d < 1e-4) { a.path.shift(); return; }
    // the very last spot is already taken by someone standing still (shared idle homes, queue spots): count it as arrived instead of shoving forever
    if (a.path.length === 1 && d < 0.8 && !a.target && this.spotTaken(p.x, p.z, a, 0.4, false)) { a.path.length = 0; a.speed = 0; return; }
    // dodging for a while near a crowded spot (everyone converging on one point): good enough, count it as arrived (anyone with a job to do instead walks straight through after 2 s of dodging)
    if (a.steerT > 0.9 && d < 1.0 && !a.target && a.path.length === 1) { a.path.length = 0; a.speed = 0; a.steerT = 0; return; }
    if (a.steerT > 2.0) { a.ghost = 1.0; a.steerT = 0; }
    let ux = dx / d, uz = dz / d, sp = spd, steer = false, held = false;
    const inDoor = a.z > 2.9 && a.z < 4.5 && Math.abs(a.x - LAYOUT.doorX) < 1.3; // the doorway is one squeeze-through, no side-stepping there
    if (a.ghost > 0) a.ghost -= dt;
    else if (!inDoor) {
      const rx = -uz, rz = ux; let best = null;
      for (const b of this._ppl || []) {
        if (b === a || b.sat || b.ghost > 0 || ['seated', 'eating', 'vipseated'].includes(b.state)) continue; const ex = b.x - a.x, ez = b.z - a.z; const ahead = ex * ux + ez * uz; if (ahead < 0.02 || ahead > 1.0) continue; const lat = ex * rx + ez * rz; if (Math.abs(lat) > 0.55) continue;
        if (ahead > d + 0.25) continue; if (!best || ahead < best.ahead) best = { b, lat, ahead };
      }
      if (best) {
        const side0 = best.lat > 0.05 ? -1 : best.lat < -0.05 ? 1 : 1; const k = clamp(1.5 * (1 - best.ahead / 1.05), 0.4, 1.4);
        const tryDir = sd => { let hx = ux + rx * sd * k, hz = uz + rz * sd * k; const m = Math.hypot(hx, hz); hx /= m; hz /= m; return { hx, hz, ok: !this.nav.collides(a.x + hx * 0.45, a.z + hz * 0.45, 0.2) && !this.nav.collides(a.x + hx * 0.2, a.z + hz * 0.2, 0.2) }; };
        let t = tryDir(side0); if (!t.ok) { const t2 = tryDir(-side0); t = t2.ok ? t2 : null; }
        if (t) { ux = t.hx; uz = t.hz; steer = true; if (best.ahead < 0.5) sp = spd * 0.8; } else { sp = 0; held = true; }
      }
    }
    a.steerT = (steer || held) ? (a.steerT || 0) + dt : Math.max(0, (a.steerT || 0) - dt * 1.5);
    const st = sp * dt; let nx, nz;
    if (!steer && d <= st) { nx = p.x; nz = p.z; } else { nx = a.x + ux * st; nz = a.z + uz * st; }
    if (steer && st > 0 && this.nav.collides(nx, nz, 0.18)) { nx = a.x; nz = a.z; held = true; }
    const mv = Math.hypot(nx - a.x, nz - a.z); a.x = nx; a.z = nz;
    if (!steer && d <= st) { a.path.shift(); a.speed = spd; } else { a.speed = mv / dt; }
    if (mv > 0.001) { const ta = Math.atan2(ux, uz); let da = ta - a.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); a.ang += da * Math.min(1, dt * 10); }
    // stuck handling: no real progress for a moment -> re-plan around standing people; still nothing -> walk through for a second
    if (mv < spd * dt * 0.3 && d > 0.3) a.blockT = (a.blockT || 0) + dt; else a.blockT = Math.max(0, (a.blockT || 0) - dt * 2);
    a.repathT = (a.repathT || 0) - dt;
    if (a.blockT > 0.5 && a.repathT <= 0) { a.repathT = 1.5; this.repathAround(a); }
    if (a.blockT > (held ? 0.5 : 1.2)) { a.ghost = 1.0; a.blockT = 0; }
  }
  // 12/13 fix pass 2: every to-go guest gets their OWN waiting spot in front of the counter (was id % 5, so two guests often shared one and shoved), and every new guest their own spot by the door.
  pickupSpot(c) { const zs = [LAYOUT.counterZ + 0.75, LAYOUT.counterZ + 1.5]; const xs = [-4.6, -3.9, -3.2, -2.5, -1.8, -1.1].map(x => x); const cands = []; for (const z of zs) for (const x of xs) cands.push([x, z]); return this.freeSpot(c, cands); }
  greetSpot(c) { const d = LAYOUT.doorX; const cands = []; for (const z of [2.2, 2.8]) for (const x of [d - 0.2, d + 0.35, d + 0.9, d + 1.45]) cands.push([x, z]); return this.freeSpot(c, cands); }
  queueSpot(i) { return { x: LAYOUT.queueX + (i % 2 === 0 ? 0 : 0.35), z: LAYOUT.counterZ + 1.0 + Math.floor(i) * 0.72 }; }
  freeSeat(vip = false) {
    const opts = []; for (const t of this.activeTables()) { if (!!t.vip !== vip) continue; if (t.mess.dishes || t.mess.trash || t.mess.crumb) continue; for (const s of t.seats) if (!s.c) opts.push([t, s, (t.seats.some(q => q.c) ? 0.5 : 0) + this.r()]); }
    if (!opts.length) return null; opts.sort((a, b) => b[2] - a[2]); return opts[0];
  }
  tickCustomer(c, dt) {
    c.t += dt; const E = this.regDef();
    if (c.kind === 'inspector') return this.tickInspector(c, dt);
    // rain mud
    if (c.rainy && (c.state === 'walkin' || c.state === 'queue') && c.z < 3.4 && c.z > -1 && this.r() < dt * 0.35) { this.addSpill(c.x, c.z, 'mud'); c.rainy = this.r() < 0.5; }
    const walk = ['walkin', 'greet', 'queue', 'toseat', 'topick', 'leaving', 'vipwalk'].includes(c.state);
    if (walk || c.path.length || c.cb) this.moveAlong(c, dt, c.state === 'leaving' ? 1.35 : 1.25); else c.speed = 0;
    switch (c.state) {
      case 'greet': {
        if (c.kind === 'vip') { c.pat -= dt * 0.9; if (c.pat <= 0) this.walkout(c, 'The host never came.'); break; }
        if (c.greeted || c.t > 3) { if (!c.togo && c.kind === 'normal' && !c.fullChecked) { c.fullChecked = true; if (this.diningFull(c) && this.r() < 0.9) { this.turnAway(c); break; } } c.state = 'queue'; this.queue.push(c); this.refreshQueue(); }
        break;
      }
      case 'queue': { c.pat -= dt * this.patDecay(c); c.queueT += dt; this.refreshQueue(); if (c.pat <= 0) this.walkout(c, 'Gave up waiting in line.'); else if (E.kiosk && this.queue[0] === c && c.atreg && !c.order) { c.kioskT = (c.kioskT || 0) + dt; if (c.kioskT > 3.5 * E.speed) this.takeOrder(c); } break; }
      case 'seated': { c.pat -= dt * this.patDecay(c) * 0.75; c.waitT += dt; if (c.pat <= 0) this.walkout(c, 'Never got my food.'); break; }
      case 'pickup': { c.pat -= dt * this.patDecay(c) * 0.75; c.waitT += dt; if (c.order && c.order.ready) { this.collectTogo(c); } else if (c.pat <= 0) this.walkout(c, 'Order never came.'); break; }
      case 'eating': { c.eatT -= dt; if (c.eatT <= 0) this.finishEating(c); break; }
      case 'leaving': { if (!c.path.length && !c.cb) { this.removeCustomer(c); } break; }
      case 'vipseated': case 'vipwait': break;
    }
    if (c.state === 'vipseated') { c.pat -= dt * this.patDecay(c) * 0.9; if (c.pat <= 0) this.walkout(c, 'Waited too long for my table service.'); }
    if (c.state === 'seated' && !c.order) c.state = 'vipseated';
  }
  patDecay(c) {
    let d = 1; const cl = this.cleanliness(); d *= 1 + (1 - cl) * 0.5; const t = this.tables.find(t => t === c.table); if (t) d *= 1 - EQUIP[t.type].comfort - (EQUIP[t.chair || 'chair_wood'].comfort); if (c.kind === 'vip') d *= 1.3;
    const chatty = this.workers.some(w => TRAITS[w.trait].cheer && !w.onBreak) ? 0.92 : 1; return d * chatty * (this.workers.some(w => w.role === 'host' && !w.onBreak) ? 0.95 : 1);
  }
  refreshQueue() {
    this.queue = this.queue.filter(c => c.state === 'queue' && this.customers.includes(c));
    this.queue.forEach((c, i) => { const s = this.queueSpot(i); if (!c.qs || c.qs.x !== s.x || c.qs.z !== s.z) { c.qs = s; c.atreg = false; this.goTo(c, s.x, s.z, () => { c.atreg = (this.queue[0] === c); c.qdone = true; }); } if (i === 0 && c.qdone && !c.atreg) c.atreg = true; });
  }
  takeOrder(c) {
    if (c.order) return; this.shiftLoad.orders++; this.repNote('orders'); const cust = c; const items = this.rollOrder(c);
    if (!items.length) { this.walkout(c, 'Nothing on the menu I wanted.'); return; }
    const o = { id: this.id(), c, items: items.map(r => ({ r, st: 'queued', q: 'good', t: 0, prepped: false })), togo: c.togo, table: null, seat: null, t: 0, ready: false, void: false, done: false, price: items.reduce((s, r) => s + RECIPES[r].price, 0), placed: false, drive: !!c.car, tc: this.timeNow() };
    cust.order = o; this.orders.push(o); this.gain(o.price); this.sfx('coin'); this.emit('order', { id: o.id });
    this.queue = this.queue.filter(x => x !== c); c.atreg = false; this.refreshQueue();
    if (c.kind === 'vip') { o.table = c.table; o.seat = c.seat; c.state = 'seated'; c.flags.ordered = true; return; }
    if (c.togo) { c.state = 'topick'; const ps = this.pickupSpot(c); this.goTo(c, ps[0], ps[1], () => { c.state = 'pickup'; }); return; }
    const fs = this.freeSeat(false); if (!fs) { c.togo = true; o.togo = true; this.toast('No clean table: order switched to take-away.', 'info'); c.state = 'topick'; const ps = this.pickupSpot(c); this.goTo(c, ps[0], ps[1], () => { c.state = 'pickup'; }); return; }
    this.assignSeat(c, fs[0], fs[1]);
  }
  assignSeat(c, t, s) { s.c = c; c.table = t; c.seat = s; if (c.order) { c.order.table = t; c.order.seat = s; } c.state = 'toseat'; this.goTo(c, s.x, s.z, () => { c.x = s.x; c.z = s.z; c.ang = s.ang; c.state = 'seated'; c.sat = true; }); }
  rollOrder(c) {
    const m = this.menu(); if (!m.length) return []; const h = this.hour(); const hot = WEATHER[this.weather].hot;
    if (c.reg) { const u = c.reg.usual; if (m.includes(u)) { c.reg.wanted = u; return [u]; } c.flags.noUsual = true; }
    const w = m.map(r => { const d = RECIPES[r]; let k = 1; if (h < 10.5) { k *= d.cat === 'drink' ? 2.0 : (d.morning ? 2.2 : 0.7); } else if (h < 14.5) { k *= d.cat === 'food' ? 1.6 : 0.8; } else { k *= d.cat === 'drink' ? 1.3 : 1; } if (d.hot !== undefined) k *= d.hot ? 1 + hot * 2.5 : 1 - hot; if (c.kind === 'vip') k *= 0.5 + d.price / 6; if (d.morning && h > 12) k *= 0.3; return [r, k]; });
    const count = c.kind === 'vip' ? 2 + (this.r() < 0.5 ? 1 : 0) : (this.r() < 0.55 ? 1 : this.r() < 0.8 ? 2 : 3); const out = [];
    for (let i = 0; i < count; i++) { const tot = w.reduce((s, p) => s + p[1], 0); let x = this.r() * tot; for (const p of w) { x -= p[1]; if (x <= 0) { out.push(p[0]); break; } } }
    return out;
  }
  voidOrder(o) {
    o.void = true; for (const it of o.items) { if (['queued', 'cooking'].includes(it.st)) this.stats.wasted += 0; it.st = 'void'; }
    for (const a of [this.player, ...this.workers]) if (a.carry && a.carry.t === 'food') { a.carry.items = a.carry.items.filter(i => i.o !== o); if (!a.carry.items.length) a.carry = null; }
    this.orders = this.orders.filter(x => x !== o);
  }
  walkout(c, why) {
    if (c.state === 'leaving') return; this.stats.walkouts++; this.repNote('walk', why); const o = c.order;
    this.releasePlates(c, o); if (o && !o.done) { const served = o.items.filter(i => i.st === 'served').length; if (!served) { this.moneyV -= o.price; this.stats.earned -= o.price; } this.voidOrder(o); }
    this.review(c, 1, why, 'walkout'); this.toast(`${c.reg ? c.reg.name : 'A customer'} walked out.`, 'bad');
    if (c.reg) c.reg.loyalty = Math.max(0, c.reg.loyalty - 12);
    this.leave(c, true);
  }
  leave(c, angry) {
    c.state = 'leaving'; c.order = c.order && c.order.done ? c.order : null; for (const t of this.tables) for (const s of t.seats) if (s.c === c) { s.c = null; }
    this.queue = this.queue.filter(x => x !== c); c.sat = false; c.angry = angry; const side = c.x < LAYOUT.doorX ? -1 : 1;
    this.goTo(c, LAYOUT.doorX, 4.9, () => { this.goTo(c, side * 15, 6.4, () => { this.removeCustomer(c); }); });
  }
  collectTogo(c) {
    const o = c.order; for (const it of o.items) it.st = 'served'; this.finishOrder(c, o); o.done = true; this.removeTray(o); this.leave(c, false);
  }
  finishOrder(c, o) { // compute happiness, tip, review
    const E = {}; let q = 0.9;
    const under = o.items.filter(i => i.q === 'under').length, wrong = o.items.filter(i => i.wrong).length;
    const waited = c.waitT + c.queueT * 0.5; let score = 5;
    if (c.queueT > 35) score -= c.queueT > 60 ? 1.5 : 0.7; if (waited > 55) score -= waited > 90 ? 1.8 : 0.8;
    if (c.flags.dirty) score -= 0.9; if (under) score -= 1.6; if (wrong) score -= 1.2; if (c.flags.noPlates) score -= 0.6; if (c.flags.noUsual) score -= 1;
    const cl = this.cleanliness(); if (cl < 0.65) score -= (0.65 - cl) * 2.2; const g = { A: 0.2, B: 0, C: -0.4, D: -0.9 }[this.grade] || 0; score += g * 0.5;
    score += this.ambience() * 4 + (c.table ? (EQUIP[c.table.type].comfort + EQUIP[c.table.chair || 'chair_wood'].comfort) * 3 : 0) + (this.workers.some(w => TRAITS[w.trait].cheer) ? 0.2 : 0);
    score = clamp(Math.round(score + (this.r() - 0.5) * 0.6), 1, 5);
    const quality = o.items.reduce((s, it) => s + (EQUIP[it.eq || 'fryer_basic'] ? EQUIP[it.eq || 'fryer_basic'].quality : 0), 0) / o.items.length;
    let tipPct = [0, 0, 0.04, 0.1, 0.16, 0.24][score] + quality; if (c.kind === 'vip') tipPct *= 2; if (c.reg) tipPct *= (c.waitT < 40 && !under ? 2.2 : 1);
    const tip = Math.round(o.price * tipPct * 100) / 100; if (tip > 0) this.gain(tip, true);
    c.score = score; this.review(c, score, null, null, under ? 'raw' : (c.flags.dirty ? 'dirty' : (waited > 70 ? 'slow' : (c.flags.burnt ? 'burnt' : (c.flags.noPlates ? 'nodish' : (score >= 4 ? 'great' : 'ok'))))));
    this.stats.served++; this.totals.served++; this.emit('tip', { x: c.x, z: c.z, v: tip, score });
    if (c.reg) { if (score >= 4 && c.waitT < 50) { c.reg.loyalty = Math.min(100, c.reg.loyalty + 7); c.reg.visits++; } else if (score <= 2) c.reg.loyalty = Math.max(0, c.reg.loyalty - 8); else c.reg.loyalty += 1; }
    if (under) this.stats.under += under;
    return score;
  }
  review(c, stars, text, why, cat) {
    // 12/13 fix pass 2: never repeat a review line within one day (pick a fresh one; only when every line of that mood is used up does it repeat)
    const used = new Set(this.stats.reviewsToday.map(r => r.text)); const fresh = arr => arr.filter(t => !used.has(t));
    let line = text; if (line && used.has(line)) { let f = fresh(REVIEW_ALTS[line] || []); if (!f.length && stars <= 2) f = fresh(REVIEW_LINES.sour.concat(REVIEW_LINES.walkout)); if (f.length) line = this.pick(f); }
    let pool0 = null; if (!line) { const pool = REVIEW_LINES[cat || (stars >= 4 ? 'great' : 'ok')] || REVIEW_LINES.ok; pool0 = pool; let f = fresh(pool); if (!f.length) f = fresh(stars <= 2 ? REVIEW_LINES.sour : stars >= 4 ? REVIEW_LINES.ok.concat(REVIEW_LINES.great) : REVIEW_LINES.great.concat(REVIEW_LINES.ok)); line = this.pick(f.length ? f : pool); }
    if (used.has(line)) { /* every line of every nearby mood is used today: add an opener so the text is still different */ const ops = stars >= 4 ? ['Honestly,', 'Second visit:', 'Stopped in at lunch.', 'Brought a friend.', 'On my way to work:', 'Weekend treat:'] : stars <= 2 ? ['Sadly,', 'Second visit:', 'Stopped in at lunch.', 'Brought a friend.', 'Not my day:', 'Hmm.', 'Honestly,', 'Update:', 'Third time lucky? No.', 'Tried again today.'] : ['Honestly,', 'Second visit:', 'Stopped in at lunch.', 'On my way to work:', 'Overall:', 'Quick note:']; const bases = [line].concat(pool0 || []); const cand = []; for (const o of ops) for (const pl of bases) { const t = o + ' ' + pl.charAt(0).toLowerCase() + pl.slice(1); if (!used.has(t)) cand.push(t); } if (cand.length) line = this.pick(cand); }
    const rv = { stars, text: line, who: c.reg ? c.reg.name : (c.kind === 'vip' ? 'VIP guest' : this.pick(FIRST) + ' ' + this.pick(LAST).charAt(0) + '.'), day: this.day };
    this.reviews.unshift(rv); this.reviews.length = Math.min(this.reviews.length, 40); this.stats.reviewsToday.push(rv);
    this.stars = this.stars * 0.93 + stars * 0.07; this.emit('review', rv);
  }
  finishEating(c) {
    const t = c.table; const o = c.order; const n = o ? o.items.filter(i => i.st === 'served').length : 1; /* 12/13 fix pass 2: only plates actually served (was every item, even refunded ones = free plates) */ if (o) o.platesBack = true;
    if (t) { t.mess.dishes += n; t.mess.trash += 1; t.mess.crumb = true; if (this.r() < 0.12 + (this.weather === 'rain' ? 0 : 0)) this.addSpill(t.x + (this.r() - 0.5), t.z + 1.0, 'drink'); this.emit('messy', { id: t.id }); }
    if (o) { this.finishOrder(c, o); /* 12/13 fix (Astra's check): dine-in guests now tip, review and count as served, like to-go and drive-thru */ o.done = true; this.removeTray(o); }
    this.leave(c, false);
  }
  removeTray(o) { this.orders = this.orders.filter(x => x !== o); }
  // ---------- drive-thru ----------
  spawnCar() { const c = { id: this.id(), z: 14, x: this.halfW + 2.6, state: 'drive', customer: null, spot: -1, ordered: false, order: null, t: 0, pat: 90, look: this.makeLook(this.r() < 0.5 ? 'm' : 'f'), color: this.pick(['#8c2f2f', '#2f4a6b', '#d7d3c8', '#444a50', '#3d6b4f', '#b8862d']), greeted: false, waitT: 0 }; this.cars.push(c); }
  carSpot(i) { return LAYOUT.windowZ + i * 4.4; }
  tickCars(dt) {
    if (this.lot < 3) { this.cars = []; return; }
    this.cars.forEach((c, i) => {
      c.spot = i; const tz = this.carSpot(i); c.t += dt;
      if (c.state === 'leave') { c.z -= 5 * dt; if (c.z < -12) this.cars = this.cars.filter(x => x !== c); return; }
      if (Math.abs(c.z - tz) > 0.05) { const st = 5 * dt; c.z += Math.sign(tz - c.z) * Math.min(st, Math.abs(tz - c.z)); c.moving = true; } else c.moving = false;
      if (i === 0 && !c.moving && !c.order) { c.pat -= dt; if (c.pat <= 0) { this.stats.walkouts++; this.repNote('walk', 'Drive-thru took forever.'); this.review({ reg: null, kind: 'normal' }, 1, 'Drive-thru took forever.', 'walkout'); c.state = 'leave'; } }
      if (c.order) { c.waitT += dt; c.pat -= dt * 0.5; if (c.pat <= 0 && !c.order.ready) { const o = c.order; this.moneyV -= o.price; this.stats.earned -= o.price; this.voidOrder(o); c.state = 'leave'; this.stats.walkouts++; this.repNote('walk', 'Drive-thru order never arrived.'); this.review({ reg: null, kind: 'normal' }, 1, 'Drive-thru order never arrived.', 'walkout'); } }
    });
    // cars beyond window (after leave) are filtered; ordering list
    this.cars = this.cars.filter(c => c.state !== 'leave' || c.z > -12);
  }
  carOrder(c) {
    if (c.order) return; const cu = { id: this.id(), kind: 'normal', reg: null, flags: {}, queueT: 0, waitT: 0, car: c, state: 'car', togo: true, look: c.look, table: null, x: 0, z: 0 };
    const items = this.rollOrder(cu); if (!items.length) { c.state = 'leave'; return; }
    const o = { id: this.id(), c: cu, items: items.map(r => ({ r, st: 'queued', q: 'good', t: 0 })), togo: true, table: null, seat: null, t: 0, ready: false, void: false, done: false, price: items.reduce((s, r) => s + RECIPES[r].price, 0), drive: true, car: c, tc: this.timeNow() };
    cu.order = o; c.order = o; c.cu = cu; this.orders.push(o); this.gain(o.price); this.sfx('coin'); c.ordered = true;
  }
  handoutCar(c) {
    const o = c.order; const sc = this.finishOrder(c.cu, o); o.done = true; this.removeTray(o); c.state = 'leave'; c.order = null; return sc;
  }
  // ---------- inspector ----------
  spawnInspector() {
    this.inspectorDay = this.day; const look = { sex: 'm', skin: 'middleage_caucasian_male', top: 'male_elegantsuit01', topTint: '#e8e8e8', hair: 'short04', hairTint: 'grey', height: 1.76, clip: true };
    const c = { id: this.id(), kind: 'inspector', look, x: -14.5, z: 6.2, ang: 0, path: [], speed: 0, state: 'insp', t: 0, flags: {}, queueT: 0, waitT: 0, steps: [], score: 100, notes: [] };
    this.customers.push(c); this.inspector = c;
    const steps = [{ x: LAYOUT.doorX, z: 4.9 }, { x: LAYOUT.doorX, z: 2.0, look: 'floor' }];
    const act = this.activeTables(); for (const t of act) steps.push({ x: t.x + 1.0, z: t.z + 0.9, look: 'table', t });
    steps.push({ x: LAYOUT.queueX + 0.9, z: LAYOUT.counterZ + 1.0, look: 'queue' }); steps.push({ x: 0.4, z: LAYOUT.counterZ + 0.7, look: 'kitchen' });
    for (const k of this.activeCans()) steps.push({ x: k.x + (k.x > 0 ? -0.7 : 0.7), z: k.z + (k.z > 0 ? -0.6 : 0.6), look: 'can', k });
    steps.push({ x: LAYOUT.doorX, z: 2.4 }); steps.push({ x: LAYOUT.doorX, z: 4.9 }); steps.push({ x: 14.5, z: 6.4, end: true });
    c.steps = steps; c.si = 0; this.toast('A man with a clipboard just walked in...', 'info'); this.sfx('bell');
  }
  tickInspector(c, dt) {
    this.moveAlong(c, dt, 1.1);
    if (c.wait > 0) { c.wait -= dt; return; }
    if (!c.path.length && !c.cb) {
      const s = c.steps[c.si]; if (!s) return;
      if (s.look && !s.seen) { s.seen = true; this.inspect(c, s); c.wait = 1.8; return; }
      c.si++; const n = c.steps[c.si]; if (!n) { this.removeCustomer(c); return; }
      if (n.end) { this.finishInspection(c); }
      this.goTo(c, n.x, n.z, null);
    }
  }
  inspect(c, s) {
    const note = (p, t) => { c.score -= p; c.notes.push(t); };
    if (s.look === 'table') { if (s.t.mess.dishes || s.t.mess.trash) note(4, 'Dirty dishes on a table'); else if (s.t.mess.crumb) note(2, 'Unwiped table'); }
    if (s.look === 'floor') { if (this.spills.length) note(Math.min(9, 3 * this.spills.length), 'Spills on the floor'); }
    if (s.look === 'can') { if (s.k.fill >= EQUIP[s.k.type].cap) note(7, 'Overflowing trash bin'); else if (s.k.fill > EQUIP[s.k.type].cap * 0.8) note(2, 'Bin nearly full'); }
    if (s.look === 'kitchen') {
      let bad = 0; for (const a of this.apps) if (a.type && a.minLot <= this.lot) { if (a.wear > 0.8) { note(5, 'Greasy ' + EQUIP[a.type].name); } for (const k of a.cook) if (k.p > k.total * (1 + this.forgiveNow(a))) { note(6, 'Burnt food left in the kitchen'); } else if (k.item.q === 'under') bad++; }
      if (this.sink.dirty > 8) note(4, 'Dishes piling up'); if (this.fires.length) note(25, 'FIRE'); if (this.sink.clean < 2) note(3, 'No clean plates');
      for (const a of [this.player, ...this.workers]) if (a.carry && a.carry.t === 'food' && a.carry.items.some(i => i.q === 'under')) { note(5, 'Undercooked food on a tray'); break; }
    }
  }
  finishInspection(c) {
    const s = clamp(Math.round(c.score), 0, 100); const g = s >= 90 ? 'A' : s >= 75 ? 'B' : s >= 60 ? 'C' : 'D'; this.grade = g; this.gradeDay = this.day; c.done = true;
    this.emit('inspection', { score: s, grade: g, notes: [...new Set(c.notes)] }); this.sfx(g === 'A' || g === 'B' ? 'good' : 'bad');
  }
}
installActions(Sim);
installReports(Sim);
