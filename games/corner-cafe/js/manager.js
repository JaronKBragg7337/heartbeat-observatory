// CEO AI manager seat (owner only). The game posts "books" snapshots at decision points; an AI agent on the owner's machine
// answers with actions. Every action goes through the same Sim functions the Shop / Staff / Supplies panels use (same money checks).
// Seat is built ONLY when (a) a signed-in owner (public.seam_room_is_owner()), or (b) ?ceo=test on a non-production host with a test bridge.
// Nobody else gets any DOM, any network request, or any code path from here. Everything is wrapped so the game never depends on it.
import { SUPPLIES, EQUIP, LOTS, ROLES, TRAITS, APPLIANCE_KINDS, DAY_START, weekday } from './data.js';
import { money } from './sim.js';
import { weekCompact, rolesCompact } from './reports.js';

const SUPA_URL = 'https://ygjpnvrwhkrowkrskftk.supabase.co';
const SUPA_KEY = 'sb_publishable_Y-duV64ayMMEvVwMs5PWuw_6kvzbOrN'; // public key, same as the site shell
const AUTH_KEY = 'sb-ygjpnvrwhkrowkrskftk-auth-token';
const MIDDAY = 12 * 60;
const R = v => Math.round(v || 0);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Manager {
  constructor(sim, ui, hooks) {
    this.sim = sim; this.ui = ui; this.hooks = hooks || {}; this.on = false; this.mode = null; this.tr = null; this.name = null; this.brain = null; this.status = 'idle';
    this.feed = []; this.hires = []; this.sent = {}; this.lastCmd = 0; this.t = 0; this.pollT = 0; this.sampT = 0; this.idleT = 0;
    this.errors = []; this.errCount = 0; this.lines = null; this.resetHealth();
    const Q = new URLSearchParams(location.search);
    if (Q.has('fresh')) { try { localStorage.removeItem('cafeCeo.cafeId'); localStorage.removeItem('cafeCeo.lastCmd'); localStorage.removeItem('cafeCeo.sent'); } catch (e) { } }
    try { this.cafeId = localStorage.getItem('cafeCeo.cafeId'); if (!this.cafeId) { this.cafeId = 'c' + Math.random().toString(36).slice(2, 10); localStorage.setItem('cafeCeo.cafeId', this.cafeId); } this.lastCmd = +localStorage.getItem('cafeCeo.lastCmd') || 0; this.sent = JSON.parse(localStorage.getItem('cafeCeo.sent') || '{}'); } catch (e) { this.cafeId = this.cafeId || 'c' + Math.random().toString(36).slice(2, 10); }
    // console errors for the watcher (only the manager seat's own cafe, kept short)
    addEventListener('error', e => { this.errCount++; if (this.errors.length < 5) this.errors.push(String(e.message || e).slice(0, 140)); });
    addEventListener('unhandledrejection', e => { this.errCount++; if (this.errors.length < 5) this.errors.push(('promise: ' + (e.reason && e.reason.message || e.reason)).slice(0, 140)); });
  }
  // ---------------------------------------------------------------- start
  async init() {
    const Q = new URLSearchParams(location.search); const prod = /(^|\.)heartbeatobservatory\.com$/.test(location.hostname);
    try {
      if (Q.get('ceo') === 'test' && !prod && window.__ceoBridge) { this.mode = 'test'; this.tr = this.testTransport(); }
      else { if (!Object.keys(localStorage).some(k => k.indexOf(AUTH_KEY) === 0)) return; this.tr = await this.liveTransport(); if (!this.tr) return; this.mode = 'owner'; }
    } catch (e) { return; }
    this.available = true; this.on = this.sim.settings.ceo !== false; this.build(); this.setOn(this.on, true);
  }
  async liveTransport() {
    const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    const supa = mod.createClient(SUPA_URL, SUPA_KEY); const { data: auth } = await supa.auth.getSession(); const ses = auth && auth.session; if (!ses) return null;
    const { data: ok } = await supa.rpc('seam_room_is_owner'); if (ok !== true) return null; this.uid = ses.user.id;
    return {
      send: async (kind, day, snapshot) => { const { error } = await supa.from('cafe_manager_events').insert({ cafe_id: this.cafeId, day, kind, snapshot, is_test: false }); if (error && !/duplicate|23505/.test(error.message + error.code)) throw error; },
      poll: async (after) => { const { data } = await supa.from('cafe_manager_cmds').select('*').eq('cafe_id', this.cafeId).gt('id', after).order('id').limit(20); return data || []; },
      subscribe: (cb) => { try { supa.channel('cafe-mgr-' + this.uid).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cafe_manager_cmds', filter: 'user_id=eq.' + this.uid }, p => cb(p.new)).subscribe(); } catch (e) { } },
    };
  }
  testTransport() { const b = window.__ceoBridge; return { send: (kind, day, snapshot) => b.send({ cafe_id: this.cafeId, day, kind, snapshot }), poll: (after) => b.poll(this.cafeId, after) }; }
  // ---------------------------------------------------------------- UI
  build() {
    if (!document.getElementById('ceoCss')) { const st = el('style'); st.id = 'ceoCss'; st.textContent = '#ceoBadge{cursor:pointer;pointer-events:auto}#ceoBadge b{font-weight:700}#ceoBadge .dot{width:9px;height:9px;border-radius:50%;background:#7cc47f;flex:none}#ceoBadge.think .dot{background:#e9b94a;animation:ceop 1s infinite}#ceoBadge.err .dot{background:#d4553f}@keyframes ceop{50%{opacity:.3}}'
      + '#ceoBub{position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));max-width:min(300px,34vw);background:rgba(34,28,22,.92);color:#fff3d8;border:1px solid rgba(255,240,210,.25);border-radius:14px;padding:7px 10px;font:600 12.5px/1.3 Fredoka,system-ui,sans-serif;z-index:12;display:none;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.35)}#ceoBub small{display:block;opacity:.7;font-weight:500;margin-top:2px}@media (orientation:portrait){#ceoBub{bottom:calc(150px + env(safe-area-inset-bottom,0px));max-width:62vw}}'
      + '.ceo-row{padding:6px 0;border-bottom:1px dashed rgba(255,240,210,.12);font-size:13px}.ceo-row small{opacity:.7;display:block}.ceo-bad{color:#ff9d8a}.ceo-ok{color:#9fe0a0}'; document.head.appendChild(st); }
    const b = el('div', 'pill', '<span class="dot"></span><div><b id="ceoName">Manager</b><small id="ceoSt">waiting</small></div>'); b.id = 'ceoBadge'; b.title = 'Manager seat'; b.onclick = () => this.ui.openPanel('manager');
    const top = document.getElementById('topl'); if (top) top.appendChild(b); this.badge = b; const bub = el('div'); bub.id = 'ceoBub'; document.body.appendChild(bub); this.bub = bub;
  }
  setOn(v, quiet) {
    this.on = v; this.sim.settings.ceo = v; if (this.badge) this.badge.style.display = v ? '' : 'none'; if (!v && this.bub) this.bub.style.display = 'none';
    if (v) { this.subscribed || (this.subscribed = true, this.tr.subscribe && this.tr.subscribe(c => this.onCmd(c))); this.catchUp(); } clearInterval(this.pollI); if (v) this.pollI = setInterval(() => this.catchUp(), 2500); this.refreshBadge();
  }
  refreshBadge() {
    if (!this.badge) return; const n = document.getElementById('ceoName'), s = document.getElementById('ceoSt'); if (n) n.textContent = this.name || 'Manager'; if (s) s.textContent = this.status;
    this.badge.classList.toggle('think', this.status === 'thinking...'); this.badge.classList.toggle('err', this.status === 'offline');
  }
  say(text, why) {
    if (!this.bub || !text) return; this.bub.innerHTML = `<b>${esc(this.name || 'Manager')}:</b> ${esc(text)}${why ? `<small>${esc(why)}</small>` : ''}`; this.bub.style.display = 'block'; clearTimeout(this.bubT); this.bubT = setTimeout(() => { this.bub.style.display = 'none'; }, 9000 + text.length * 40);
  }
  panel(P, head) {
    P.innerHTML = ''; head(`Manager: ${this.name || '(not connected yet)'}`, el('div', 'pill', `<span>${money(this.sim.moneyV)}</span>`)); const body = el('div', 'body'); P.appendChild(body);
    body.appendChild(el('p', '', `${this.brain ? 'Brain: <b>' + esc(this.brain) + '</b>. ' : ''}The manager reads the books at day start, midday and close, then hires, orders and buys through the same shop rules you use. Overrule: undo a hire below, or switch the seat off in Settings. ${this.status === 'offline' ? '<b class="ceo-bad">Not reachable right now.</b>' : ''}`));
    const mine = this.hires.filter(h => h.day === this.sim.day && !h.undone && this.sim.workers.some(w => w.id === h.wid));
    if (mine.length) { body.appendChild(el('h3', '', 'Hired today (undo gives the fee back)')); for (const h of mine) { const r = el('div', 'ceo-row', `${esc(h.name)} · ${ROLES[h.role].name} · fee ${money(h.fee)}`); const u = el('button', 'btn red', 'Undo hire'); u.style.cssText = 'float:right;margin-top:-4px'; u.onclick = () => { const e = this.undoHire(h); this.ui.toast(e || `${h.name} un-hired, fee refunded.`, e ? 'bad' : 'good'); this.panel(P, head); }; r.appendChild(u); body.appendChild(r); } }
    body.appendChild(el('h3', '', 'What the manager did'));
    if (!this.feed.length) body.appendChild(el('p', '', 'Nothing yet.'));
    for (const f of this.feed.slice(0, 14)) body.appendChild(el('div', 'ceo-row', `<b>Day ${f.day} ${esc(f.point || '')}</b>${f.say ? ' - ' + esc(f.say) : ''}${f.why ? `<small>${esc(f.why)}</small>` : ''}` + f.results.map(r => `<small class="${r.ok ? 'ceo-ok' : 'ceo-bad'}">${r.ok ? 'done' : 'refused'}: ${esc(r.text)}${r.ok ? '' : ' (' + esc(r.error) + ')'}</small>`).join('')));
  }
  // ---------------------------------------------------------------- game hooks
  onEvent(e) {
    if (!this.available) return;
    if (e.t === 'fire') this.h.fires++; else if (e.t === 'toast') { if (/Sold out of/.test(e.text)) this.h.soldOutToasts.push(e.text.replace(/!.*/, '')); if (/broke down/.test(e.text)) this.h.breakdowns++; }
    if (!this.on) return;
    if (e.t === 'summary') this.point('day_end'); else if (e.t === 'newday') { this.resetHealth(); this.point('day_start'); }
  }
  resetHealth() { this.shiftSoldBase = 0; this.h = { stuckSec: 0, overlapSec: 0, idleWorkSec: 0, fires: 0, breakdowns: 0, soldOutToasts: [], nearWalk: 0, maxLine: 0 }; }
  update(dt) {
    if (!this.available) return; const sim = this.sim; this.t += dt;
    if (sim.phase === 'open' && !this.ui.modalOpen()) { // cheap health sampling twice a second
      this.sampT += dt; if (this.sampT >= 0.5) { const d = this.sampT; this.sampT = 0; const ppl = [sim.player, ...sim.workers];
        for (const w of sim.workers) if ((w.blockT || 0) > 0.5) { this.h.stuckSec += d; sim.tally(w, 'stuck_s', d, 'ceo'); }
        for (let i = 0; i < ppl.length; i++) for (let j = i + 1; j < ppl.length; j++) if (Math.hypot(ppl[i].x - ppl[j].x, ppl[i].z - ppl[j].z) < 0.25) this.h.overlapSec += d;
        this.h.maxLine = Math.max(this.h.maxLine, sim.queue.length); }
      this.idleT += dt; if (this.idleT >= 2) { this.idleT = 0; try { for (const w of sim.workers) { if (w.busy || w.onBreak > 0 || (w.path && w.path.length) || w.carry) continue; if (sim.actions(w).some(a => a.prio >= 50 && !a.blocked && sim.allowed(w, a) && (!a.claim || !sim.claimed(a.claim, w)))) { this.h.idleWorkSec += 2; sim.tally(w, 'idle_s', 2, 'ceo'); } } } catch (e) { } }
      if (!this.sent[this.cafeId + ':' + sim.day + ':midday'] && sim.clock >= MIDDAY && this.on) this.point('midday');
    }
  }
  // ---------------------------------------------------------------- sending snapshots
  async point(kind) {
    const sim = this.sim; const key = this.cafeId + ':' + sim.day + ':' + kind; if (this.sent[key] || !this.tr) return; this.sent[key] = 1; try { localStorage.setItem('cafeCeo.sent', JSON.stringify(this.pruneSent())); } catch (e) { }
    const snap = this.snapshot(kind); if (kind === 'day_end') this.lines = snap.today;
    // 12/13 shift report: midday closes the morning shift, day_end closes the afternoon shift; every point starts a fresh window.
    if (kind !== 'day_start') snap.shift = this.sim.shiftReport(kind === 'midday' ? 'morning (open to midday)' : 'afternoon (midday to close)', this.h.soldOutToasts.length - (this.shiftSoldBase || 0));
    this.sim.resetShift(); this.shiftSoldBase = this.h.soldOutToasts.length;
    if (kind !== 'day_end') { this.status = 'thinking...'; this.refreshBadge(); }
    try { await this.tr.send(kind, sim.day, snap); } catch (e) { this.status = 'offline'; this.refreshBadge(); delete this.sent[key]; }
  }
  pruneSent() { const ks = Object.keys(this.sent).slice(-40); const o = {}; ks.forEach(k => o[k] = 1); this.sent = o; return o; }
  linesOf(st, end) {
    const C = st.cats || {}; const known = ['crates', 'hires', 'shop', 'repairs', 'wages', 'rent']; const other = Object.keys(C).filter(k => !known.includes(k)).reduce((n, k) => n + C[k], 0);
    return { sales: R(st.earned - st.tips), tips: R(st.tips), wages: R(st.wages || C.wages), rent: R(st.rent || C.rent), crates: R(C.crates), hires: R(C.hires), shop: R(C.shop), repairs: R(C.repairs), other: R(other), start_cash: R(st.startCash), end_cash: end ? R(st.endCash) : R(this.sim.moneyV) };
  }
  snapshot(point) {
    const s = this.sim, st = s.stats; const lot = s.lot; const nl = LOTS[lot + 1];
    const roles = Object.keys(ROLES).filter(r => ROLES[r].lot === undefined || lot >= ROLES[r].lot);
    const staff = s.workers.map(w => ({ id: w.id, role: w.role, name: w.name, level: w.lvl, trait: w.trait, wage: w.wage, days_on_staff: Math.max(0, s.day - (w.hireDay == null ? s.day : w.hireDay)) }));
    const slot = (arr, f) => arr.map((x, i) => f(x, i)).filter(Boolean);
    const equipment = {
      appliances: slot(s.apps, (a, i) => a.minLot <= lot ? { slot: i, type: a.type, name: a.type ? EQUIP[a.type].name : null, kind: a.type ? EQUIP[a.type].kind : null, broken: a.broken, wear: Math.round(a.wear * 100) / 100 } : null),
      tables: slot(s.tables, (t, i) => t.minLot <= lot && (!t.vip || lot >= 2) ? { slot: i, type: t.type, chair: t.chair, vip: !!t.vip } : null), bins: slot(s.cans, (c, i) => c.minLot <= lot ? { slot: i, type: c.type } : null), decor: slot(s.decor, (d, i) => d.minLot <= lot ? { slot: i, type: d.type } : null),
      register: s.regType, sink: s.sinkType, counter: s.counterType,
    };
    const owned = new Set([s.regType, s.sinkType, s.counterType, ...s.apps.map(a => a.type), ...s.tables.map(t => t.type), ...s.cans.map(c => c.type), ...s.decor.map(d => d.type)].filter(Boolean));
    const catalog = Object.keys(EQUIP).filter(id => EQUIP[id].price > 0 && s.priceOf(id) <= s.moneyV * 1.6 && !(['register', 'sink', 'counter'].includes(EQUIP[id].kind) && owned.has(id))).map(id => ({ id, kind: EQUIP[id].kind, vip: !!EQUIP[id].vip, name: EQUIP[id].name, price: s.priceOf(id), ...(s.deals()[id] ? { list_price: EQUIP[id].price, off_pct: s.deals()[id] } : {}), perk: EQUIP[id].perk }));
    const dl = s.deals(); const todays_deals = Object.keys(dl).map(id => ({ item: id, name: EQUIP[id].name, category: EQUIP[id].kind, off_pct: dl[id], price: s.priceOf(id), list_price: EQUIP[id].price })); // 12/13: items on sale today (the same prices buy() charges)
    const supplies = {}; for (const c of Object.keys(SUPPLIES)) supplies[c] = { shelf: s.stock[c], prepped: s.prepped[c], crate_cost: Math.round(SUPPLIES[c].crate * SUPPLIES[c].unit), crate_units: SUPPLIES[c].crate, on_the_way: s.deliveries.filter(d => d.cat === c).length + s.boxes.filter(b => b.cat === c).length };
    const wages = s.workers.reduce((n, w) => n + w.wage, 0); const rent = 25 + lot * 25;
    // The just-closed day is already in history at day_end. Only compare against earlier days.
    const today = weekday(s.day);
    const last = s.rep.days.filter(d => d.day < s.day && weekday(d.day) === today).sort((a, b) => b.day - a.day)[0];
    const snap = {
      weekday: today, supply_used: { ...st.supplyUsed },
      same_weekday_last: last ? {
        day: last.day, weekday: today, weather: last.weather,
        guests: { served: last.served, walkouts: last.walkouts, turned_away_full: last.turned || 0 },
        supply_used: last.supply_used ? { ...last.supply_used } : null, // older saves didn't count usage
      } : null,
      cafe_id: this.cafeId, seed: s.seed, day: s.day, point, clock: Math.round(s.clock), weather: s.weather, cash: R(s.moneyV), cash_floor_hint: R(wages + rent), daily_wages: wages, daily_rent: rent,
      stars: Math.round(s.stars * 100) / 100, grade: s.grade, word_of_mouth: { guest_boost_pct: Math.round(((s.wom || 1) - 1) * 100), multiplier: Math.round((s.wom || 1) * 1000) / 1000, note: 'slow reputation, 0 to +25% guests, moves at each day close' }, lot, lot_name: LOTS[lot].name, next_lot: nl ? { name: nl.name, cost: nl.cost, needs_cash: nl.cost } : null,
      today: this.linesOf(st, point === 'day_end'), yesterday: this.lines,
      guests: { served: st.served, walkouts: st.walkouts, burnt: st.burnt, undercooked: st.under, wasted: st.wasted },
      reviews_today: (st.reviewsToday || []).slice(-4).map(r => ({ stars: r.stars, text: r.text })),
      supplies, auto_order: s.autoOrder, staff, roles_unlocked: roles, roles_with_nobody: roles.filter(r => !s.workers.some(w => w.role === r)).map(r => ({ role: r, wage: ROLES[r].wage })),
      candidates: s.candidates.filter(c => roles.includes(c.role)).map(c => ({ id: c.id, role: c.role, name: c.name, level: c.lvl, trait: c.trait, wage: c.wage, fee: c.fee })),
      equipment, shop_catalog_affordable: catalog, todays_deals, floor: s.messNow(), health: this.health(point),
      week: this.safe(() => weekCompact(s)), roles_table: this.safe(() => rolesCompact(s)),
    };
    return snap;
  }
  safe(f) { try { return f(); } catch (e) { return null; } }
  health(point) {
    const s = this.sim, st = s.stats, h = this.h; const names = {}; for (const w of s.workers) names[w.name] = (names[w.name] || 0) + 1; const rt = {}; for (const r of (st.reviewsToday || [])) rt[r.text] = (rt[r.text] || 0) + 1;
    const near = s.customers.filter(c => c.patMax && c.pat < c.patMax * 0.2 && !['leaving', 'eating'].includes(c.state)).length; this.h.nearWalk = Math.max(h.nearWalk, near);
    const cats = st.cats || {}; const catSum = Object.values(cats).reduce((n, v) => n + v, 0); const sp = (st.spent || 0);
    const endCash = point === 'day_end' ? st.endCash : s.moneyV; const diff = Math.round(((endCash - st.startCash) - (st.earned - st.spent)) * 100) / 100;
    const missing = s.menuAll().filter(r => !s.available(r));
    const walkWhy = {}; for (const r of (st.reviewsToday || [])) if (r.stars <= 1) walkWhy[r.text] = (walkWhy[r.text] || 0) + 1;
    return {
      plates_total: s.platesTotal(), plates_expected: 14, plates_clean: s.sink.clean, plates_dirty: s.sink.dirty,
      money_check: { start: R(st.startCash), end_or_now: R(endCash), earned: R(st.earned), spent: R(st.spent), category_sum: R(catSum), unexplained_diff: diff, category_gap: Math.round((sp - catSum) * 100) / 100 },
      stuck_seconds: Math.round(h.stuckSec), overlap_seconds: Math.round(h.overlapSec), idle_with_work_seconds: Math.round(h.idleWorkSec),
      customers_near_walkout_now: near, max_near_walkout_today: this.h.nearWalk, longest_line: h.maxLine, walkout_reasons: walkWhy,
      sold_out_items: [...new Set(h.soldOutToasts)], menu_items_off_now: missing, sold_out_refunds_today: h.soldOutToasts.length,
      fires_today: h.fires, fires_now: s.fires.length, breakdowns_today: h.breakdowns, broken_now: s.apps.filter(a => a.type && a.broken).length,
      fryer_wear: s.apps.filter(a => a.type && EQUIP[a.type].kind === 'fryer' && a.minLot <= s.lot).map(a => Math.round(a.wear * 100) / 100),
      repeated_review_lines: Object.keys(rt).filter(k => rt[k] > 1).map(k => ({ text: k, times: rt[k] })), duplicate_worker_names: Object.keys(names).filter(k => names[k] > 1),
      console_errors: this.errCount, console_error_samples: this.errors.slice(0, 3),
    };
  }
  // ---------------------------------------------------------------- receiving commands
  async catchUp() { if (!this.tr || !this.on) return; try { const rows = await this.tr.poll(this.lastCmd); for (const c of rows) this.onCmd(c); if (this.status === 'offline') { this.status = 'ready'; this.refreshBadge(); } } catch (e) { if (this.mode) { this.status = 'offline'; this.refreshBadge(); } } }
  onCmd(c) {
    if (!c || !this.on || c.id <= this.lastCmd || c.cafe_id !== this.cafeId) return; this.lastCmd = c.id; try { localStorage.setItem('cafeCeo.lastCmd', String(c.id)); } catch (e) { }
    if (c.manager) this.name = c.manager; if (c.brain) this.brain = c.brain; this.status = 'ready';
    const acts = Array.isArray(c.actions) ? c.actions.slice(0, 8) : []; const stale = acts.length && c.day !== this.sim.day && !(c.day === this.sim.day - 1 && this.sim.phase === 'prep' && /* 12/14: a day-N close decision that lands after Start Day N+1 was tapped but before Open for Day N+1 still applies */ !this.sim.totals.opened11 ); const results = [];
    for (const a of acts) { if (stale) { results.push({ type: a && a.type, ok: false, text: String(a && a.type), error: 'stale: that was for day ' + c.day }); continue; } let r; try { r = this.doAction(a); } catch (e) { r = { ok: false, text: String(a && a.type), error: 'crashed: ' + e.message }; } r.type = a && a.type; results.push(r); }
    this.feed.unshift({ day: c.day, point: c.point, say: c.say, why: c.why, results }); this.feed.length = Math.min(this.feed.length, 30);
    this.say(c.say || (results.length ? 'Done for now.' : ''), c.why); this.refreshBadge();
    if (acts.length && this.tr) this.tr.send('applied', this.sim.day, { cmd_id: c.id, point: c.point, results }).catch(() => { });
    if (this.ui.panel === 'manager') this.ui.openPanel('manager');
  }
  doAction(a) {
    const s = this.sim; if (!a || typeof a !== 'object') return { ok: false, text: '?', error: 'bad action' };
    const fail = (text, error) => ({ ok: false, text, error }); const ok = text => ({ ok: true, text });
    switch (a.type) {
      case 'hire': { const c = s.candidates.find(x => x.id === a.candidate_id); if (!c) return fail('hire #' + a.candidate_id, 'no such candidate today'); const label = `hire ${c.name} (${ROLES[c.role].name}, fee ${money(c.fee)})`; const e = s.hire(c); if (e) return fail(label, e); this.hires.push({ wid: c.id, name: c.name, role: c.role, fee: c.fee, day: s.day, cand: c }); this.ui.toast(`Manager hired ${c.name}.`, 'good'); return ok(label); }
      case 'fire': { const w = s.workers.find(x => x.id === a.worker_id); if (!w) return fail('fire #' + a.worker_id, 'no such worker'); const label = `fire ${w.name} (${ROLES[w.role].name})`; s.fire(w); this.ui.toast(`Manager let ${w.name} go.`, 'bad'); return ok(label); }
      case 'order': { if (!SUPPLIES[a.category]) return fail('order ' + a.category, 'unknown category'); const n = Math.max(1, Math.min(2, a.count | 0 || 1)); let done = 0; for (let i = 0; i < n; i++) if (s.supplyOrder(a.category, true)) done++; const label = `order ${done}/${n} crate(s) of ${SUPPLIES[a.category].name}`; return done ? ok(label) : fail(label, 'not enough cash, or two crates already on the way'); }
      case 'auto_order': { s.autoOrder = !!a.on; return ok('auto-order ' + (s.autoOrder ? 'on' : 'off')); }
      case 'buy': { const d = EQUIP[a.item]; if (!d) return fail('buy ' + a.item, 'unknown item'); const single = ['register', 'sink', 'counter'].includes(d.kind); const label = `buy ${d.name} (${money(s.priceOf(a.item))}${s.deals()[a.item] ? ', ' + s.deals()[a.item] + '% off' : ''})${single ? '' : ' in slot ' + a.slot}`; if (!single && !Number.isInteger(a.slot)) return fail(label, 'needs a slot number'); const e = s.buy(a.item, d.kind, single ? undefined : a.slot); return e ? fail(label, e) : ok(label); }
      case 'expand_lot': { const nl = LOTS[s.lot + 1]; const label = 'expand the lot' + (nl ? ' to ' + nl.name : ''); const e = s.upgradeLot(); return e ? fail(label, e) : ok(label); }
      default: return fail(String(a.type), 'unknown action type');
    }
  }
  undoHire(h) {
    const s = this.sim; const w = s.workers.find(x => x.id === h.wid); if (h.undone || !w) return 'Already gone.'; if (h.day !== s.day) return 'Only same-day hires can be undone.';
    s.fire(w); s.moneyV += h.fee; s.stats.spent -= h.fee; const tgt = s.phase === 'summary' ? (s.pendingCats = s.pendingCats || {}) : (s.stats.cats = s.stats.cats || {}); tgt.hires = (tgt.hires || 0) - h.fee; s.candidates.push(h.cand); h.undone = true;
    if (this.tr) this.tr.send('applied', s.day, { undo: true, worker: h.name, refunded: h.fee }).catch(() => { }); s.emit('save'); return null;
  }
}
