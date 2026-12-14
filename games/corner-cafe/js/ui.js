// UI: HUD, controls, panels, map, tutorial, debug.
import * as THREE from 'three';
import { RECIPES, EQUIP, LOTS, ROLES, TRAITS, SUPPLIES, SHOP_TABS, LAYOUT, WEATHER, CLOSE_TIPS, ROLE_COLORS, APPLIANCE_KINDS, salePrice, weekday } from './data.js';
import { hours, money } from './sim.js';
import { buildEquip, buildSink, buildTable, buildChair, buildBin, buildDecor, rbox, mat } from './models.js';
import { get as asset, has as hasAsset } from './assets.js';
import { storageOK, lastError } from './save.js';
import { mergeShifts, mergeWork, shiftLines, weekRows, weekPatterns, rolesTable } from './reports.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const starsHtml = n => `<span class="st">${'★'.repeat(n)}</span><span class="st off">${'★'.repeat(5 - n)}</span>`;
const W_ICON = { sun: '<circle cx="12" cy="12" r="4.5" fill="#ffd36a"/><g stroke="#ffd36a" stroke-width="2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></g>', cloud: '<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5 4 4 0 0 1 17.5 18z" fill="#dfe6ee"/>', rain: '<path d="M7 14a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 5.5 4 4 0 0 1 17.5 14z" fill="#aebdcc"/><g stroke="#6fb3e8" stroke-width="2" stroke-linecap="round"><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/></g>' };

export class UI {
  constructor(sim, view, world, audio, hooks) {
    this.sim = sim; this.view = view; this.world = world; this.audio = audio; this.hooks = hooks; this.settings = sim.settings; this.stick = { x: 0, z: 0 }; this.currentAction = null; this.actList = []; this.aHeld = false; this.t = 0; this.actT = 0; this.railT = 0; this.floaters = []; this.panel = null; this.pauseOnModal = true; this.previews = {}; this.hintStep = 0; this.lastAct = 0; this.tickT = 0; this.selected = null; this.stickId = null; this.tutDone = !sim.settings.tutorial; this.rotSkipped = false;
    if (!sim.settings.reducedSet && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { sim.settings.reduced = true; } sim.settings.reducedSet = true;
    this.bindControls(); this.bindButtons(); this.onResize(innerWidth, innerHeight);
    if (sim.settings.tutorial && !/notut/.test(location.search)) setTimeout(() => this.openPanel('help', true), 300); else if (/notut/.test(location.search)) { this.tutDone = true; }
    this.refreshOpenBtn();
  }
  // ---------- controls ----------
  bindControls() {
    const gl = $('gl'), knob = $('stickKnob'), R = 52; let ox = 0, oy = 0;
    const down = (e) => { if (this.stickId !== null || this.modalOpen()) return; if (e.clientX > innerWidth * (innerWidth < innerHeight ? 0.7 : 0.55)) return; this.stickId = e.pointerId; ox = e.clientX; oy = e.clientY; knob.style.display = 'block'; knob.style.left = (ox - 52) + 'px'; knob.style.top = (oy - 52) + 'px'; knob.firstElementChild.style.transform = 'translate(0,0)'; this.audio.unlock(); try { gl.setPointerCapture(e.pointerId); } catch (_) { } e.preventDefault(); };
    const move = (e) => { if (e.pointerId !== this.stickId) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy); if (d > R) { dx = dx / d * R; dy = dy / d * R; } const m = Math.min(1, d / R); knob.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; this.stick = m < 0.14 ? { x: 0, z: 0 } : { x: dx / R, z: dy / R }; e.preventDefault(); };
    const up = (e) => { if (e.pointerId !== this.stickId) return; this.stickId = null; this.stick = { x: 0, z: 0 }; knob.style.display = 'none'; };
    gl.addEventListener('pointerdown', down); gl.addEventListener('pointermove', move); gl.addEventListener('pointerup', up); gl.addEventListener('pointercancel', up); gl.addEventListener('lostpointercapture', up);
    for (const id of ['actA', 'actB']) { const b = $(id); const dn = (e) => { this.audio.unlock(); if (id === 'actA') this.pressA(true); else this.pressB(true); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (_) { } e.preventDefault(); }; const upf = (e) => { b.classList.remove('down'); if (id === 'actA') this.pressA(false); else this.pressB(false); }; b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', upf); b.addEventListener('pointercancel', upf); b.addEventListener('lostpointercapture', upf); }
  }
  releaseAll() { this.stickId = null; this.stick = { x: 0, z: 0 }; $('stickKnob').style.display = 'none'; this.aHeld = false; this.bHeld = false; this.sim.input = { x: 0, z: 0 }; }
  pressA(d) { this.aHeld = d; if (d) this.doAction(0); }
  pressB(d) { this.bHeld = d; if (d) this.doAction(1); }
  doAction(i) {
    if (this.modalOpen()) return; const sim = this.sim; if (sim.player.busy) return; this.refreshActions(true); const list = this.actList; const act = i === 0 ? this.currentAction : list.find(a => a !== this.currentAction && a.type !== (this.currentAction && this.currentAction.type));
    if (!act) { return; } if (sim.startPlayerAction(act)) { this.audio.play('click'); this.lastAct = this.t; }
  }
  bindButtons() {
    $('bShop').onclick = () => this.togglePanel('shop'); $('bStaff').onclick = () => this.togglePanel('staff'); $('bRep').onclick = () => this.togglePanel('reports'); $('bSup').onclick = () => this.togglePanel('sup'); $('bMap').onclick = () => this.togglePanel('map'); $('bMenu').onclick = () => this.togglePanel('menu');
    $('openBtn').onclick = () => { this.audio.unlock(); if (this.sim.phase === 'prep') { this.sim.open(); this.refreshOpenBtn(); } };
    $('layer').addEventListener('pointerdown', e => { if (e.target.id === 'layer') this.closePanel(); });
    this.initTopLayout(); $('rotSkip').onclick = () => { this.rotSkipped = true; $('rot').style.display = 'none'; };
    // panels scroll: allow touch scroll inside .body
    $('layer').addEventListener('touchmove', e => { if (!e.target.closest('.body, .tabs')) e.preventDefault(); }, { passive: false });
  }
  onResize(w, h) { const portrait = h > w; $('rot').style.display = portrait && !this.rotSkipped && w < 700 ? 'flex' : 'none'; if (this.map) this.drawMap(); this.layoutTop(); }
  /** 12/13: toasts, alerts, review pop-ups and the order rail sit below the REAL height of the top bar. Upright, the icon buttons get their own row under the stats row (and the manager chip), so nothing overlaps. */
  layoutTop() {
    const tl = $('topl'), tr = $('topr'), hud = $('hud'); if (!tl || !tr || !hud) return; const portrait = innerHeight > innerWidth;
    const sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
    tr.style.top = portrait ? Math.ceil(tl.getBoundingClientRect().bottom + 4) + 'px' : ''; const b = Math.max(tl.getBoundingClientRect().bottom, tr.getBoundingClientRect().bottom, 44 + sat);
    const v = Math.ceil(b) + 'px'; if (this._topH !== v) { this._topH = v; hud.style.setProperty('--topH', v); }
  }
  initTopLayout() { try { const f = () => this.layoutTop(); if (window.ResizeObserver) { const ro = new ResizeObserver(f); ro.observe($('topl')); ro.observe($('topr')); } addEventListener('resize', f); setInterval(f, 700); f(); } catch (e) { } }
  modalOpen() { return $('layer').classList.contains('show'); }
  // ---------- toasts / floaters ----------
  toast(text, kind = 'info') { const t = el('div', 'toast ' + kind, text); const box = $('toasts'); box.appendChild(t); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => t.remove(), kind === 'rev' ? 4200 : 3200); }
  handleEvents(evs) {
    const sim = this.sim;
    for (const e of evs) {
      if (this.ceo) { try { this.ceo.onEvent(e); } catch (x) { } }
      if (e.t === 'toast') this.toast(e.text, e.kind); else if (e.t === 'sfx') this.audio.play(e.n, e.x, e.z);
      else if (e.t === 'review') { if (e.stars >= 4 || e.stars <= 2) this.toast(`<b style="color:${e.stars >= 4 ? '#c98d2d' : '#c0392b'}">${starsHtml(e.stars)}</b> ${e.text} <i style="opacity:.6">- ${e.who}</i>`, 'rev'); }
      else if (e.t === 'rebuild') { sim._rebuild = true; this.world.setGrade(sim.grade); }
      else if (e.t === 'save') { this.hooks.saveNow(); }
      else if (e.t === 'savefail') this.toast(e.text, 'bad');
      else if (e.t === 'tip') { if (e.v > 0) this.floaters.push({ x: e.x, z: e.z, t: 0, html: `<span class="warn" style="background:#4a9a55">+${money(e.v).replace('$', '$')}${e.v % 1 ? '' : ''}</span>`, id: Math.random() }); }
      else if (e.t === 'summary') this.openSummary(e.stats);
      else if (e.t === 'inspection') { this.world.setGrade(e.grade); this.openInspection(e); }
      else if (e.t === 'open') { this.refreshOpenBtn(); }
      else if (e.t === 'newday') { this.refreshOpenBtn(); this.world.setGrade(sim.grade); this.toast(`${weekday(sim.day)} · Day ${sim.day} · ${WEATHER[sim.weather].name}. Get ready!`); }
      else if (e.t === 'hired') { this.toast('Hired!', 'good'); } else if (e.t === 'order') { if (!this.tutDone && this.hintStep === 2) this.hintStep = 3; } else if (e.t === 'acted') { if (e.id === sim.player.id) this.tutAct(e.type); }
    }
  }
  tutAct(type) { if (this.tutDone) return; if (this.hintStep === 3 && type === 'load') this.hintStep = 4; else if (this.hintStep === 4 && type === 'take') this.hintStep = 5; else if (this.hintStep === 5 && (type === 'serve' || type === 'place')) this.hintStep = 6; else if (this.hintStep === 6 && (type === 'clear' || type === 'wipe')) { this.hintStep = 7; } else if (this.hintStep === 7 && type === 'dump') { this.hintStep = 8; this.tutDone = true; this.settings.tutorial = false; this.hooks.saveNow(); } }
  // ---------- per-frame ----------
  refreshActions(force) { const now = performance.now(); if (!force && now - this.actT < 90) return; this.actT = now; const sim = this.sim; if (this.modalOpen() || sim.phase === 'summary') { this.actList = []; this.currentAction = null; return; } const l = sim.playerActions(); const un = l.filter(a => !a.blocked); this.actList = un.length ? [...un, ...l.filter(a => a.blocked)] : l; this.currentAction = this.actList[0] || null; }
  update(dt) {
    this.t += dt; const sim = this.sim; this.refreshActions(false);
    // hold-to-repeat
    if (this.aHeld && !sim.player.busy && this.t - this.lastAct > 0.18) this.doAction(0);
    // hud
    const m = $('moneyV'); const mv = money(sim.moneyV); if (m.textContent !== mv) { m.textContent = mv; }
    $('timeV').textContent = sim.phase === 'prep' ? 'Opens 7:00 AM' : hours(sim.clock); $('dayV').textContent = `${weekday(sim.day)} · Day ${sim.day} · ${WEATHER[sim.weather].name}`;
    const wi = $('wicon'); if (wi.dataset.w !== sim.weather) { wi.dataset.w = sim.weather; wi.innerHTML = W_ICON[sim.weather]; }
    const pl = $('platesV'); const pk = sim.sink.clean + '/' + sim.sink.dirty; if (pl.dataset.k !== pk) { pl.dataset.k = pk; pl.innerHTML = `<b>${sim.sink.clean}</b> clean <i></i><b>${sim.sink.dirty}</b> dirty`; $('platesP').classList.toggle('low', sim.sink.clean < 3); }
    $('starV').textContent = sim.stars.toFixed(1); $('gradeV').textContent = 'Grade ' + sim.grade;
    const act = this.currentAction; const A = $('actA'); const busy = sim.player.busy; const lab = $('actL');
    if (busy) { lab.textContent = busy.act.label.length > 22 ? busy.act.type : busy.act.label; A.classList.add('on'); A.firstElementChild.style.setProperty('--p', Math.min(100, busy.t / busy.act.dur * 100)); }
    else { A.firstElementChild.style.setProperty('--p', 0); lab.textContent = act ? act.label : (sim.player.carry ? 'Carrying...' : 'Walk to a station'); A.classList.toggle('on', !!act); A.classList.toggle('blocked', !!(act && act.blocked)); }
    const B = $('actB'); const b2 = this.actList.find(a => a !== act && a.type !== (act && act.type) && !a.blocked); if (b2 && !busy) { B.style.display = 'flex'; B.textContent = b2.label.length > 20 ? b2.label.slice(0, 18) + '…' : b2.label; } else B.style.display = 'none';
    // carry chip
    const cy = $('carry'); const c = sim.player.carry; if (c) { const key = JSON.stringify(c.t === 'food' ? c.items.map(i => i.i.r + i.i.q) : [c.t, c.dishes, c.trash, c.cat]); if (cy.dataset.k !== key) { cy.dataset.k = key; cy.innerHTML = c.t === 'food' ? 'Carrying ' + c.items.map(i => `<img src="${this.view.icon(i.i.r)}" title="${RECIPES[i.i.r].name}">`).join('') + (c.items.some(i => i.i.q !== 'good') ? ' <b style="color:#ff9d8a">(' + c.items.find(i => i.i.q !== 'good').i.q + ')</b>' : '') : c.t === 'bus' ? `Carrying ${c.dishes ? c.dishes + ' dishes ' : ''}${c.trash ? c.trash + ' trash' : ''}` : c.t === 'bag' ? 'Carrying a trash bag' : `Carrying a ${SUPPLIES[c.cat].name} crate`; } cy.style.display = 'flex'; } else cy.style.display = 'none';
    const al = $('alert'); if (sim.fires.length) { al.textContent = 'FIRE in the kitchen! Run there and tap PUT OUT FIRE'; al.style.display = 'block'; } else if (Object.keys(sim.stock).some(c => sim.stock[c] + sim.prepped[c] === 0) && sim.phase === 'open') { al.textContent = 'Out of supplies: open Supplies to order'; al.style.display = 'block'; al.style.background = '#8a4a1c'; } else { al.style.display = 'none'; al.style.background = ''; }
    // hint
    this.updateHint(); this.tickT += dt;
    if (this.t - this.railT > 0.25) { this.railT = this.t; this.updateRail(); this.updateDots(); }
    // floaters
    for (const f of [...this.floaters]) { f.t += dt; this.view.setTag('fl' + f.id, f.x, 2.2 + f.t * 0.8, f.z, f.html, 'fl'); if (f.t > 1.4) { this.floaters = this.floaters.filter(x => x !== f); this.view.dropTag('fl' + f.id); } }
    // open button visibility
    $('openBtn').style.display = sim.phase === 'prep' && !this.modalOpen() ? 'block' : 'none';
    if (sim.settings.debug) this.updateDebug();
  }
  refreshOpenBtn() { const s = this.sim; $('openBtn').firstChild.textContent = s.day === 1 && !s.totals.days ? 'Open the cafe' : `Open for Day ${s.day}`; }
  updateHint() {
    const h = $('hint'); const sim = this.sim; let txt = ''; const p = sim.player;
    if (!this.tutDone && sim.phase === 'prep' && !this.modalOpen()) { if (this.hintStep === 0) { txt = 'Drag on the left side of the screen to walk (or use WASD).'; if (Math.hypot(p.x - 2.2, p.z + 3.2) > 2.5) this.hintStep = 1; } else if (this.hintStep === 1) { txt = 'Walk to the register. Then press the gold button to open the cafe.'; } }
    if (!this.tutDone && sim.phase === 'open') { if (this.hintStep < 2) this.hintStep = 2; const s = this.hintStep; txt = s === 2 ? 'A guest is in line. Stand at the register and tap the gold button to take their order.' : s === 3 ? 'Walk to the grill, fryer or coffee machine and tap to start cooking.' : s === 4 ? 'Wait for the ring to fill, then tap to take the food before it burns.' : s === 5 ? 'Carry it to their table and tap to serve (or put it on the pickup counter).' : s === 6 ? 'Guests leave messes. Clear the table, wipe it, then put trash in a bin.' : s === 7 ? 'Dishes go in the sink and trash in a bin. Hire staff when you can afford it.' : ''; }
    if (txt) { h.textContent = txt; h.style.display = 'block'; } else h.style.display = 'none';
  }
  updateRail() {
    const sim = this.sim; const rail = $('rail'); const os = sim.orders.filter(o => !o.void && !o.done).slice(0, 4); const key = os.map(o => o.id + o.items.map(i => i.st[0]).join('') + (o.ready ? 'r' : '') + Math.floor((sim.timeNow() - (o.tc || 0)) / 10)).join('|'); if (rail.dataset.k === key) return; rail.dataset.k = key;
    rail.innerHTML = os.map(o => { const age = sim.timeNow() - (o.tc || 0); const lab = o.drive ? 'Drive' : o.togo ? 'To-go' : 'T' + (o.table ? Number(o.table.id.slice(1)) + 1 : '?'); return `<div class="tk ${o.ready ? 'rdy' : age > 70 ? 'late' : ''}"><b>${lab}</b>${o.items.filter(i => i.st !== 'void').map(i => `<img src="${this.view.icon(i.r)}" class="${i.st}">`).join('')}</div>`; }).join('');
  }
  updateDots() { const s = this.sim; const uncovered = ['cashier', 'cook'].filter(r => !s.roleCovered(r)).length; $('dotStaff').style.display = s.phase === 'open' && uncovered && s.moneyV > 80 && s.totals.days >= 0 && s.stats.served > 4 ? 'block' : 'none'; const low = Object.keys(SUPPLIES).some(c => s.stock[c] + s.prepped[c] < 4 && !s.boxes.some(b => b.cat === c) && !s.deliveries.some(d => d.cat === c)); $('dotSup').style.display = low ? 'block' : 'none'; }
  // ---------- panels ----------
  togglePanel(name) { if (this.modalOpen() && this.panel === name) this.closePanel(); else this.openPanel(name); }
  closePanel() { $('layer').classList.remove('show'); this.panel = null; this.releaseAll(); if (this.map) this.map = null; if (this.sim.phase === 'summary' && this.summaryOpen) { } }
  openPanel(name, first = false) {
    const L = $('layer'); const P = $('panel'); this.panel = name; this.releaseAll(); L.classList.add('show'); P.innerHTML = '';
    const head = (title, sub) => { const h = el('header'); h.appendChild(el('h2', '', title)); if (sub) h.appendChild(sub); const x = el('button', 'x', '×'); x.onclick = () => this.closePanel(); h.appendChild(x); P.appendChild(h); };
    this.audio.unlock();
    if (name === 'shop') this.panelShop(P, head); else if (name === 'staff') this.panelStaff(P, head); else if (name === 'reports') this.panelReports(P, head); else if (name === 'sup') this.panelSupplies(P, head); else if (name === 'map') this.panelMap(P, head); else if (name === 'menu') this.panelMenu(P, head); else if (name === 'help') this.panelHelp(P, head, first); else if (name === 'info') this.panelInfo(P, head); else if (name === 'arrange') this.panelArrange(P, head); else if (name === 'settings') this.panelSettings(P, head); else if (name === 'manager' && this.ceo) this.ceo.panel(P, head);
  }
  tabs(P, defs, cur, cb) { const t = el('div', 'tabs'); for (const [id, label] of defs) { const b = el('button', 'tab' + (id === cur ? ' on' : ''), label); b.onclick = () => cb(id); t.appendChild(b); } P.appendChild(t); }
  // preview picture of an equipment piece, rendered from the real model
  preview(id) {
    if (this.previews[id]) return this.previews[id]; const d = EQUIP[id]; let o; try {
      if (['fryer', 'grill', 'stove', 'oven', 'coffee', 'blender', 'prep'].includes(d.kind)) o = buildEquip(id, { ...d }); else if (d.kind === 'sink') o = buildSink(id); else if (d.kind === 'table') o = buildTable(id); else if (d.kind === 'chair') o = buildChair(id, false); else if (d.kind === 'can') o = buildBin(id); else if (d.kind === 'decor') o = buildDecor(id); else if (d.kind === 'register') { o = new THREE.Group(); if (id === 'reg_kiosk') { const b = rbox(0.5, 1.2, 0.3, 0.03, mat('black')); b.position.y = 0.6; o.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshStandardMaterial({ color: 0x0c1e2c, emissive: 0x3aa0d0, emissiveIntensity: 0.9 })); s.position.set(0, 0.88, 0.155); o.add(s); } else if (hasAsset('register')) { const r = asset('register'); r.scale.setScalar(id === 'reg_pos' ? 1.3 : 1); o.add(r); } } else if (d.kind === 'counter') { o = new THREE.Group(); const b = rbox(1.6, 0.9, 0.7, 0.03, mat('wood')); b.position.y = 0.45; o.add(b); const t = rbox(1.7, 0.06, 0.8, 0.02, id === 'counter_marble' ? mat('marble') : mat('wood')); t.position.y = 0.93; o.add(t); }
      else o = new THREE.Group();
    } catch (e) { o = new THREE.Group(); }
    const url = this.view.renderObject(this.hooks.renderer, this.world.envTex, o); this.previews[id] = url; return url;
  }
  panelShop(P, head, tab) {
    tab = tab || this.shopTab || 'deals'; this.shopTab = tab; P.innerHTML = ''; const sim = this.sim; const mp = el('div', 'pill', `<span>${money(sim.moneyV)}</span>`); head('Shop', mp);
    this.tabs(P, [['deals', "Today's deals"], ...SHOP_TABS.map(t => [t[0], t[1]]), ['expand', 'Expand lot'], ['arrange', 'Arrange']], tab, id => this.panelShop(P, head, id)); const body = el('div', 'body'); P.appendChild(body);
    if (tab === 'arrange') { this.panelArrange(P, head, 'back'); return; }
    if (tab === 'expand') { body.appendChild(el('p', '', '<b>Grow the lot.</b> Each step unlocks new places to put things.')); const g = el('div', 'grid'); LOTS.forEach((L, i) => { const own = i <= sim.lot; const next = i === sim.lot + 1; const c = el('div', 'card'); c.innerHTML = `<div style="flex:1"><h3>${i + 1}. ${L.name} ${own ? '<span class="chip own">Built</span>' : ''}</h3><p>${L.text}</p><div class="row">${own ? '' : `<span class="big" style="font-size:18px">${money(L.cost)}</span>`}</div></div>`; if (next) { const b = el('button', 'btn' + (sim.moneyV < L.cost ? ' dis' : ''), 'Build'); b.onclick = () => { const e = sim.upgradeLot(i); if (e) this.toast(e, 'bad'); else { this.audio.play('build'); this.panelShop(P, head, 'expand'); } }; c.querySelector('.row').appendChild(b); } g.appendChild(c); }); body.appendChild(g); return; }
    const deals = sim.deals(); const kinds = tab === 'deals' ? SHOP_TABS.flatMap(t => t[2]) : SHOP_TABS.find(t => t[0] === tab)[2]; const g = el('div', 'grid'); body.appendChild(g);
    if (tab === 'dine') { const sp = this.tableSpots(); body.insertBefore(el('p', 'dealnote', `<b>${sp.used} of ${sp.total} table spots used</b>${sp.vipTotal ? ` (+ ${sp.vipUsed} of ${sp.vipTotal} VIP spots)` : ''}. ${sp.used >= sp.total ? 'All spots full: expand the shop for more.' : 'Seats = how many guests you can serve at once. Each table has its own chairs.'}`), g); }
    if (tab === 'deals') body.insertBefore(el('p', 'dealnote', `<b>Today's deals</b> (Day ${sim.day}): new ones every morning. Prices shown are what you pay.`), g);
    const owned = (id) => { const d = EQUIP[id]; if (d.kind === 'register') return sim.regType === id; if (d.kind === 'sink') return sim.sinkType === id; if (d.kind === 'counter') return sim.counterType === id; if (d.kind === 'chair') return sim.tables.filter(t => t.type && t.chair === id && t.minLot <= sim.lot && (!t.vip || sim.lot >= 2)).length; if (APPLIANCE_KINDS.includes(d.kind)) return sim.apps.filter(a => a.type === id && a.minLot <= sim.lot).length; if (d.kind === 'table') return sim.tables.filter(t => t.type === id).length; if (d.kind === 'can') return sim.cans.filter(t => t.type === id).length; if (d.kind === 'decor') return sim.decor.filter(t => t.type === id).length; return 0; };
    for (const id of Object.keys(EQUIP)) { const d = EQUIP[id]; if (!kinds.includes(d.kind)) continue; const have = owned(id); const pct = deals[id] || 0; const single0 = ['register', 'sink', 'counter'].includes(d.kind); const onSale = pct && !(single0 && have); if (tab === 'deals' && !onSale) continue; const price = onSale ? salePrice(id, pct) : d.price; const c = el('div', 'card' + (onSale ? ' sale' : '')); const stats = []; if (d.speed && d.cap !== undefined && d.cap > 0) stats.push(`Holds ${d.cap}`, `${Math.round(100 / d.speed)}% speed`); if (d.forgive !== undefined) stats.push(d.forgive > 0.45 ? 'Hard to burn' : 'Burns easily'); if (d.wear !== undefined && d.wear > 0) stats.push(d.wear <= 0.045 ? 'Very reliable' : d.wear <= 0.065 ? 'Reliable' : 'Wears fast'); if (d.seats) stats.push('Seats ' + d.seats); if (d.cap && d.kind === 'can') stats.push(`Holds ${d.cap}`); if (d.trays) stats.push(`${d.trays} trays`);
      c.innerHTML = `${onSale ? `<span class="dtag">-${pct}%</span>` : ''}<img class="pv" src="${this.preview(id)}"><div style="flex:1;min-width:0"><h3>${d.name}</h3><p>${d.perk}</p><div class="row">${stats.map(s => `<span class="chip">${s}</span>`).join('')}${have ? `<span class="chip own">${d.kind === 'chair' ? 'On ' + have + ' table' + (have > 1 ? 's' : '') : 'Owned' + (typeof have === 'number' && have > 1 ? ' x' + have : '')}</span>` : ''}${d.kind === 'table' ? (() => { const sp = this.tableSpots(!!d.vip); return `<span class="chip">${sp.used} of ${sp.total} ${d.vip ? 'VIP ' : 'table '}spots used</span>`; })() : ''}</div></div>`; const row = el('div', 'row'); row.style.marginTop = '4px';
      const single = ['register', 'sink', 'counter'].includes(d.kind); const isOwnedSingle = single && have;
      let fullMsg = null; if (d.kind === 'table') { const sp = this.tableSpots(!!d.vip); const others = sim.tables.some(t => t.minLot <= sim.lot && (!t.vip || sim.lot >= 2) && !!t.vip === !!d.vip && t.type !== id); if (sp.used >= sp.total && sp.total && !others) fullMsg = 'All spots full: expand the shop for more'; else if (sp.used >= sp.total && sp.total) fullMsg = 'All spots full: you can replace one (half price back)'; else if (!sp.total) fullMsg = d.vip ? 'Build the VIP Lounge first' : null; }
      if (fullMsg) c.querySelector('.row').insertAdjacentHTML('afterend', `<p class="fullmsg" style="margin:3px 0 0;font-size:12px;color:#ffcf8a">${fullMsg}</p>`);
      if (!isOwnedSingle && !(fullMsg && fullMsg.startsWith('All spots full: expand')) && !(d.vip && !sim.tables.some(t => t.vip && t.minLot <= sim.lot))) { const b = el('button', 'btn' + (sim.moneyV < price ? ' dis' : ''), (d.kind === 'table' && fullMsg && fullMsg.includes('replace') ? 'Replace a table · ' : d.kind === 'chair' ? 'Pick tables · ' : '') + (d.price ? (onSale ? `Buy <s class="was">${money(d.price)}</s> ${money(price)}` : 'Buy ' + money(d.price)) : 'Place free')); b.onclick = () => { if (sim.moneyV < price) { this.toast('Not enough cash yet.', 'bad'); this.audio.play('bad'); return; } if (single) { const e = sim.buy(id); if (e) this.toast(e, 'bad'); else { this.toast(d.name + ' installed.', 'good'); this.panelShop(P, head, tab); } } else this.pickSlot(P, head, tab, id); }; c.lastElementChild.appendChild(b); }
      g.appendChild(c); }
  }
  /** 12/14: how many table spots exist / are used (regular dining room, or the VIP lounge when vip === true; with no argument both are returned for the Dining tab). */
  tableSpots(vip) {
    const sim = this.sim; const open = sim.tables.filter(t => t.minLot <= sim.lot && (!t.vip || sim.lot >= 2)); const reg = open.filter(t => !t.vip), v = open.filter(t => t.vip);
    if (vip === undefined) return { total: reg.length, used: reg.filter(t => t.type).length, vipTotal: v.length, vipUsed: v.filter(t => t.type).length };
    const l = vip ? v : reg; return { total: l.length, used: l.filter(t => t.type).length };
  }
  pickSlot(P, head, tab, id) {
    const sim = this.sim; const d = EQUIP[id]; P.innerHTML = ''; head('Where does it go?'); const body = el('div', 'body'); P.appendChild(body); body.appendChild(el('p', '', `<b>${d.name}</b> - ${sim.deals()[id] ? `<s class="was">${money(d.price)}</s> <b class="nowp">${money(sim.priceOf(id))}</b> (-${sim.deals()[id]}% today)` : money(d.price)}. Pick a spot. Replacing sells the old one for half price.`)); const g = el('div', 'grid'); body.appendChild(g);
    let slots = []; if (APPLIANCE_KINDS.includes(d.kind)) slots = sim.apps.filter(a => a.minLot <= sim.lot).map(a => ({ i: a.i, label: `Kitchen counter ${a.i + 1}`, cur: a.type, x: a.x })); else if (d.kind === 'table') slots = sim.tables.filter(t => t.minLot <= sim.lot && (!t.vip || sim.lot >= 2) && !!t.vip === !!d.vip).map(t => ({ i: t.i, label: (t.vip ? 'VIP spot ' : 'Table spot ') + (t.i + 1), cur: t.type })); else if (d.kind === 'chair') slots = sim.tables.filter(t => t.minLot <= sim.lot && (!t.vip || sim.lot >= 2) && t.type).map(t => ({ i: t.i, label: `${t.vip ? 'VIP spot ' : 'Table spot '}${t.i + 1} (${EQUIP[t.type].name})`, cur: t.chair })); else if (d.kind === 'can') slots = sim.cans.filter(c => c.minLot <= sim.lot).map(c => ({ i: c.i, label: 'Bin spot ' + (c.i + 1), cur: c.type })); else if (d.kind === 'decor') slots = sim.decor.filter(c => c.minLot <= sim.lot).map(c => ({ i: c.i, label: 'Decor spot ' + (c.i + 1), cur: c.type }));
    if (d.vip && sim.lot < 2) body.appendChild(el('p', '', 'Build the VIP Lounge first (Expand lot).'));
    if (d.kind === 'chair') { body.insertBefore(el('p', 'dealnote', 'Chairs belong to each table. Pick the tables to fit; the VIP lounge can have its own.'), g); const need = slots.filter(s => s.cur !== id); if (need.length > 1) { const price = sim.priceOf(id); const c = el('div', 'card'); c.innerHTML = `<div style="flex:1"><h3>All ${need.length} tables that need them</h3><p>${money(price * need.length)} in all</p></div>`; const b = el('button', 'btn' + (sim.moneyV < price * need.length ? ' dis' : ''), 'Fit all'); b.onclick = () => { let n = 0; for (const s of need) { if (sim.buy(id, 'chair', s.i)) break; n++; } if (n) { this.toast(`${d.name} fitted to ${n} table${n > 1 ? 's' : ''}.`, 'good'); this.panelShop(P, head, tab); } else { this.toast('Not enough cash.', 'bad'); this.audio.play('bad'); } }; c.appendChild(b); g.appendChild(c); } if (!slots.length) body.appendChild(el('p', '', 'Put a table down first.')); }
    for (const s of slots) { const c = el('div', 'card'); const cur = s.cur ? EQUIP[s.cur].name : 'Empty'; const same = s.cur === id; c.innerHTML = `<div style="flex:1"><h3>${s.label}</h3><p>${cur}</p></div>`; const b = el('button', 'btn' + (same ? ' dis' : ''), same ? 'Already here' : d.kind === 'chair' ? 'Fit here' : s.cur ? 'Replace' : 'Place here'); b.onclick = () => { if (same) return; const e = sim.buy(id, d.kind, s.i); if (e) { this.toast(e, 'bad'); this.audio.play('bad'); } else { this.toast(d.name + ' installed.', 'good'); this.panelShop(P, head, tab); } }; c.appendChild(b); g.appendChild(c); }
    const back = el('button', 'btn ghost', 'Back'); back.onclick = () => this.panelShop(P, head, tab); body.appendChild(back);
  }
  // ---------- Arrange (12/14, Jaron): tap an item, then tap a free spot (move) or another item (swap). Free. Only before opening / after closing. ----------
  panelArrange(P, head, from) {
    const sim = this.sim; const cat = this.arrCat || 'apps'; this.arrCat = cat; const sel = this.arrSel != null && this.arrSelCat === cat ? this.arrSel : null; P.innerHTML = '';
    head('Arrange', el('div', 'pill', '<span>Free</span>'));
    this.tabs(P, [['apps', 'Kitchen'], ['tables', 'Tables'], ['decor', 'Decor'], ['shop', 'Shop']], cat, id => { if (id === 'shop') { this.arrSel = null; this.panelShop(P, head, 'cook'); return; } this.arrCat = id; this.arrSel = null; this.panelArrange(P, head, from); });
    const body = el('div', 'body'); P.appendChild(body);
    if (!sim.canArrange()) { body.appendChild(el('p', '', '<b>Arranging is only possible before opening or after closing</b>, so service is never disrupted. Come back at the end of the day.')); return; }
    const arr = cat === 'apps' ? sim.apps : cat === 'tables' ? sim.tables : sim.decor; const slots = arr.filter(s => s.minLot <= sim.lot && (cat !== 'tables' || !s.vip || sim.lot >= 2));
    const word = x => x < -5 ? 'far left' : x < -1.8 ? 'left' : x < 1.8 ? 'middle' : x < 5 ? 'right' : 'far right';
    const label = s => cat === 'apps' ? `Kitchen spot ${s.i + 1} (${word(s.x)})` : cat === 'tables' ? `${s.vip ? 'VIP spot ' : 'Table spot '}${s.i + 1} (${s.z < 1.5 ? 'near the counter' : 'near the door'}, ${word(s.x)})` : `Decor spot ${s.i + 1} (${word(s.x)})`;
    const selSlot = sel != null ? arr[sel] : null;
    body.appendChild(el('p', 'arrhint', selSlot ? `<b>${EQUIP[selSlot.type].name}</b> picked. Now tap an empty spot to move it, or another item to swap.` : 'Tap an item, then tap a free spot (or another item to swap). It is free.'));
    const g = el('div', 'grid'); body.appendChild(g);
    for (const s of slots) {
      const has = !!s.type; const isSel = selSlot === s; const c = el('div', 'card arr' + (isSel ? ' sel' : '')); c.style.cursor = 'pointer'; if (isSel) c.style.outline = '3px solid #ffd36a';
      const bad = selSlot && !isSel && cat === 'tables' && !!selSlot.vip !== !!s.vip;
      if (bad) c.style.opacity = '.45';
      const act = isSel ? 'Picked' : selSlot ? (bad ? 'VIP only' : has ? 'Swap' : 'Move here') : has ? 'Pick up' : 'Empty';
      c.innerHTML = `${has ? `<img class="pv" src="${this.preview(s.type)}">` : '<div class="pv" style="display:flex;align-items:center;justify-content:center;opacity:.5;font-size:11px">empty</div>'}<div style="flex:1;min-width:0"><h3>${has ? EQUIP[s.type].name : 'Free spot'}</h3><p>${label(s)}${cat === 'tables' && has ? ' · ' + EQUIP[s.chair].name : ''}</p></div>`;
      const b = el('button', 'btn' + (act === 'Empty' || bad ? ' dis' : isSel ? ' green' : ''), act); c.appendChild(b);
      const tap = () => {
        if (act === 'Empty' || bad) { if (bad) { this.toast('VIP booths only fit VIP spots.', 'bad'); this.audio.play('bad'); } return; }
        if (!selSlot) { this.arrSel = s.i; this.arrSelCat = cat; this.panelArrange(P, head, from); return; }
        if (isSel) { this.arrSel = null; this.panelArrange(P, head, from); return; }
        const e = sim.arrange(cat, selSlot.i, s.i); if (e) { this.toast(e, 'bad'); this.audio.play('bad'); return; }
        this.toast(has ? 'Swapped.' : 'Moved.', 'good'); this.arrSel = null; this.panelArrange(P, head, from);
      };
      c.onclick = tap; g.appendChild(c);
    }
    if (!slots.length) body.appendChild(el('p', '', 'Nothing here yet.'));
  }
  // ---------- Reports (12/13): Today / Week / Roles. Everyone gets it. Numbers come from sim.rep (js/reports.js); the sentences are rule-based. ----------
  panelReports(P, head, tab) {
    tab = tab || this.repTab || 'today'; this.repTab = tab; P.innerHTML = ''; const sim = this.sim; head('Reports', el('div', 'pill', `<span>${weekday(sim.day)} · Day ${sim.day}</span>`));
    this.tabs(P, [['today', 'Today'], ['week', 'Week'], ['roles', 'Roles']], tab, id => this.panelReports(P, head, id)); const body = el('div', 'body rp'); P.appendChild(body);
    const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const hm = hours; const sg = v => (v < 0 ? '-' : '+') + money(Math.abs(v));
    if (tab === 'today') this.repToday(P, head, body, esc, hm);
    else if (tab === 'week') {
      const { rows, best, worst } = weekRows(sim.rep.days);
      if (!rows.length) body.appendChild(el('p', '', 'No finished days yet. Close a day and the week table starts filling in here (it keeps the last 14 days).'));
      else {
        const WN = { sun: 'Sunny', cloud: 'Cloudy', rain: 'Rainy' }; const cols = ['Day', 'Weather', 'Served', 'Walk', 'Full', 'Burnt', 'Sales', 'Tips', 'Wages', 'Rent', 'Crates', 'Hires', 'Shop', 'Cash', 'Stars', 'Grade'];
        let h = `<div class="rtw"><table class="rt"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>`;
        rows.forEach((d, i) => { const cls = i === best ? 'best' : i === worst ? 'worst' : ''; h += `<tr class="${cls}"><td>${weekday(d.day)} · ${d.day}${i === best ? ' <b class="tg g">best</b>' : i === worst ? ' <b class="tg b">worst</b>' : ''}</td><td>${WN[d.weather] || d.weather}</td><td>${d.served}</td><td class="${d.walkouts ? 'neg' : ''}">${d.walkouts}</td><td class="${d.turned ? 'neg' : ''}">${d.turned || 0}</td><td class="${d.burnt ? 'neg' : ''}">${d.burnt}</td><td>${money(d.sales)}</td><td>${money(d.tips)}</td><td>${money(d.wages)}</td><td>${money(d.rent)}</td><td>${money(d.crates)}</td><td>${money(d.hires)}</td><td>${money(d.shop)}</td><td class="${d.cash < 0 ? 'neg' : 'pos'}"><b>${sg(d.cash)}</b></td><td>${d.stars.toFixed(1)}</td><td>${d.grade}</td></tr>`; });
        const tot = (f) => rows.reduce((n, d) => n + f(d), 0); h += `<tr class="tot"><td>Total</td><td></td><td>${tot(d => d.served)}</td><td>${tot(d => d.walkouts)}</td><td>${tot(d => d.turned || 0)}</td><td>${tot(d => d.burnt)}</td><td>${money(tot(d => d.sales))}</td><td>${money(tot(d => d.tips))}</td><td>${money(tot(d => d.wages))}</td><td>${money(tot(d => d.rent))}</td><td>${money(tot(d => d.crates))}</td><td>${money(tot(d => d.hires))}</td><td>${money(tot(d => d.shop))}</td><td><b>${sg(tot(d => d.cash))}</b></td><td></td><td></td></tr></tbody></table></div>`;
        body.appendChild(el('div', '', h));
        { const pct = Math.round(((sim.wom || 1) - 1) * 100); body.appendChild(el('div', 'rl', pct > 0 ? `Word of mouth: +${pct}% more guests` : 'Word of mouth: no boost yet (good days build it)')); }
        body.appendChild(el('h3', '', 'Patterns')); for (const t of weekPatterns(sim.rep.days)) body.appendChild(el('div', 'rl', esc(t)));
        body.appendChild(el('p', 'rn', `Full = guests turned away because the cafe was full. The last ${rows.length} closed day${rows.length > 1 ? 's' : ''}. Best and worst are by change in cash. Today is added once you close the day.`));
      }
    } else {
      const roles = rolesTable(sim); body.appendChild(el('p', 'rn', 'Every role: who covers it, the work it did over the last 7 days (plus today so far), and for an empty role what fell to you.'));
      const g = el('div', 'grid'); body.appendChild(g);
      for (const r of roles) {
        const c = el('div', 'card rc' + (r.nobody ? ' empty' : '')); let h = `<div style="flex:1;min-width:0"><h3><span style="color:${ROLE_COLORS[r.role]}">●</span> ${esc(r.name)} <span class="chip">${money(r.wage)}/day</span> ${r.locked ? `<span class="chip">Needs ${esc(LOTS[ROLES[r.role].lot].name)}</span>` : r.people.length ? '' : '<span class="chip nob">Nobody</span>'}</h3>`;
        if (r.locked) h += `<p>${esc(r.hire)}</p>`;
        else if (r.people.length) h += `<p><b>Covered by:</b> ${r.people.map(p => `${esc(p.name)} (skill ${p.level}, ${money(p.wage)})`).join(', ')}</p><p><b>This week:</b> ${esc(r.didText)}${r.burnt ? `, ${r.burnt} burnt` : ''}${r.idle ? `. Idle with work waiting ${r.idle} s` : ''}${r.stuck ? `, stuck ${r.stuck} s` : ''}.</p>`;
        else { h += `<p><b>Covered by:</b> nobody${r.bareDays ? ` (${r.bareDays} day${r.bareDays > 1 ? 's' : ''} in this report)` : ''}</p>`; if (r.role !== 'manager') h += `<p><b>You did:</b> ${esc(r.ownerText)}.</p>`; h += `<p><b>Left undone:</b> ${r.left.length ? esc(r.left.join('; ')) : 'nothing that stands out'}.</p><p class="hl">${esc(r.hire)}</p>`; }
        c.innerHTML = h + '</div>'; g.appendChild(c);
      }
    }
  }
  repToday(P, head, body, esc, hm) {
    const sim = this.sim; let shifts = sim.todayShifts(), note = ''; const idle0 = sim.phase === 'prep' && !shifts.some(s => s.live && (s.load.arrived || Object.keys(s.work).length));
    if (idle0) { const last = sim.rep.days.filter(d => d.day < sim.day).slice(-1)[0]; if (last) { shifts = last.shifts; note = `Day ${sim.day} has not opened yet. Showing Day ${last.day} (yesterday).`; } else { body.appendChild(el('p', '', 'Open the cafe and the report fills in as the day goes: morning (open to midday), afternoon (midday to close), and the shift running right now.')); return; } }
    if (!shifts.length) { body.appendChild(el('p', '', 'Nothing yet today.')); return; }
    const crewRoles = idle0 ? ((sim.rep.days.filter(d => d.day < sim.day).slice(-1)[0] || {}).staffed || []) : sim.workers.map(w => w.role);
    const opts = shifts.map(s => ({ s, label: (s.key === 'am' ? 'Morning' : 'Afternoon') + (s.live ? ' (so far)' : '') })); if (shifts.length > 1) opts.push({ s: mergeShifts(shifts, shifts.some(x => x.live) ? 'Whole day so far' : 'Whole day'), label: shifts.some(x => x.live) ? 'Day so far' : 'Whole day' });
    let sel = this.repSel; if (sel == null || sel >= opts.length || this.repSelDay !== (idle0 ? -1 : sim.day)) sel = shifts.length > 1 && !shifts.some(x => x.live) ? opts.length - 1 : shifts.length - 1; this.repSel = sel; this.repSelDay = idle0 ? -1 : sim.day;
    const chips = el('div', 'rchips'); opts.forEach((o, i) => { const b = el('button', 'tab' + (i === sel ? ' on' : ''), o.label); b.onclick = () => { this.repSel = i; this.panelReports(P, head, 'today'); }; chips.appendChild(b); }); body.appendChild(chips);
    const sh = opts[sel].s; if (note) body.appendChild(el('p', 'rn', esc(note)));
    body.appendChild(el('p', 'rn', `${hm(sh.from)} to ${sh.live || sh.to == null ? 'now' : hm(sh.to)}${sh.live ? ' (still running)' : ''}`));
    // who did what
    const ppl = mergeWork([sh]); if (!ppl.some(p => p.role === 'owner')) ppl.unshift({ id: 'owner', name: 'Owner', role: 'owner' }); const v = (p, k) => p[k] || 0;
    let t = `<h3>Who did what</h3><div class="rtw"><table class="rt"><thead><tr><th>Who</th><th>Orders</th><th>Cooked</th><th>Burnt</th><th>Raw</th><th>Drinks</th><th>Served</th><th>Cleared</th><th>Wiped</th><th>Bins</th><th>Mopped</th><th>Washed</th><th>Shelved</th><th>Idle</th><th>Stuck</th></tr></thead><tbody>`;
    for (const p of ppl) t += `<tr><td>${p.role === 'owner' ? '<b>Owner (you)</b>' : `${esc(p.name)} <small>${esc(ROLES[p.role] ? ROLES[p.role].name : p.role)}</small>`}</td><td>${v(p, 'orders')}</td><td>${v(p, 'cooked')}</td><td class="${v(p, 'burnt') ? 'neg' : ''}">${v(p, 'burnt')}</td><td class="${v(p, 'undercooked') ? 'neg' : ''}">${v(p, 'undercooked')}</td><td>${v(p, 'drinks')}</td><td>${v(p, 'served')}</td><td>${v(p, 'cleared')}</td><td>${v(p, 'wiped')}</td><td>${v(p, 'trash')}</td><td>${v(p, 'mopped')}</td><td>${v(p, 'washed')}</td><td>${v(p, 'shelved')}</td><td>${p.role === 'owner' ? '-' : Math.round(v(p, 'idle_s')) + ' s'}</td><td>${p.role === 'owner' ? '-' : Math.round(v(p, 'stuck_s')) + ' s'}</td></tr>`;
    body.appendChild(el('div', '', t + '</tbody></table></div><p class="rn">Raw = undercooked. Idle = standing with work waiting. Stuck = blocked by other people.</p>'));
    // left undone
    const u = sh.undone || sim.messNow(), so = sh.stockouts; const soTxt = so.length ? so.map(x => `${esc(x.name)} ${x.kind === 'item' ? `sold out${x.n > 1 ? ' x' + x.n : ''}` : 'ran out'} ${hm(x.t)}`).join('; ') : 'none';
    const cell = (label, val, bad) => `<div class="${bad ? 'bad' : ''}"><span>${label}</span><b>${val}</b></div>`;
    body.appendChild(el('div', '', `<h3>Left undone${sh.live ? ' right now' : ' at the end'}</h3><div class="sum rsum">${cell('Spills on floor', u.spills_on_floor, u.spills_on_floor)}${cell('Mud', u.mud_spills, u.mud_spills)}${cell('Dirty tables', u.dirty_tables, u.dirty_tables > 1)}${cell('Full bins', `${u.bins_full}/${u.bins_total}`, u.bins_full)}${cell('Dishes dirty at sink', u.dirty_dishes, u.dirty_dishes > 6)}${cell('Guests near walking out', u.guests_past_patience, u.guests_past_patience)}${cell('Walkouts', sh.walkouts, sh.walkouts)}${cell('Turned away: cafe full', sh.load.turned || 0, (sh.load.turned || 0) >= 3)}${cell('Dish pile peak', sh.peaks.dishes, sh.peaks.dishes >= 8)}</div><div class="rl ${so.length ? 'b' : 'g'}">Stock-outs: ${soTxt}</div>`));
    body.appendChild(el('div', '', `<h3>The load</h3><div class="sum rsum">${cell('Guests arrived', sh.load.arrived)}${cell('Guests served', sh.served)}${cell('Orders taken', sh.load.orders)}${cell('Spills created', `${sh.load.spills}${sh.load.mud ? ` (${sh.load.mud} mud)` : ''}`)}${cell('Longest line', sh.peaks.line)}${cell('Burnt / raw', `${sh.burnt} / ${sh.under}`)}</div>`));
    body.appendChild(el('h3', '', 'What worked, what did not')); for (const l of shiftLines(sh, crewRoles)) body.appendChild(el('div', 'rl ' + (l.good ? 'g' : 'b'), esc(l.text)));
  }
  panelStaff(P, head, tab) {
    tab = tab || this.staffTab || 'team'; this.staffTab = tab; P.innerHTML = ''; const sim = this.sim; head('Staff', el('div', 'pill', `<span>${money(sim.moneyV)}</span>`)); this.tabs(P, [['team', `Team (${sim.workers.length})`], ['hire', 'Hire']], tab, id => this.panelStaff(P, head, id)); const body = el('div', 'body'); P.appendChild(body);
    if (tab === 'team') { if (!sim.workers.length) body.appendChild(el('p', '', 'You are working alone. Every role is yours until you hire someone. Gaps show up as long lines, piling dishes and trash.')); const g = el('div', 'grid'); body.appendChild(g);
      const total = sim.workers.reduce((s, w) => s + w.wage, 0); for (const w of sim.workers) { const c = el('div', 'card'); const tr = TRAITS[w.trait]; c.innerHTML = `<div style="flex:1"><h3><span style="color:${ROLE_COLORS[w.role]}">●</span> ${w.name}</h3><p>${ROLES[w.role].name} · ${tr.name}: ${tr.text}</p><div class="row"><span class="chip">Skill ${w.lvl}/5</span><span class="chip">${money(w.wage)}/day</span>${w.onBreak > 0 ? '<span class="chip">On break</span>' : ''}</div><div class="bar" style="margin-top:4px"><i style="width:${Math.min(100, w.xp / (40 * w.lvl) * 100)}%"></i></div></div>`; const b = el('button', 'btn red', 'Let go'); b.onclick = () => { sim.fire(w); this.panelStaff(P, head, 'team'); }; c.appendChild(b); g.appendChild(c); }
      body.appendChild(el('p', '', `Daily wages: <b>${money(total)}</b> + rent ${money(25 + sim.lot * 25)}. Workers paid at closing.`)); body.appendChild(el('p', '', '<b>Roles with nobody on them:</b> ' + (Object.keys(ROLES).filter(r => (ROLES[r].lot === undefined || sim.lot >= ROLES[r].lot) && !sim.workers.some(w => w.role === r)).map(r => ROLES[r].name).join(', ') || 'none')))
    } else {
      for (const role of Object.keys(ROLES)) { const R = ROLES[role]; const locked = R.lot !== undefined && sim.lot < R.lot; const cs = sim.candidates.filter(c => c.role === role); const sec = el('div'); sec.innerHTML = `<h3 style="font-family:Fredoka;margin:10px 0 2px;color:${ROLE_COLORS[role]}">${R.name} ${locked ? '<span class="chip">Needs ' + LOTS[R.lot].name + '</span>' : ''}</h3><p style="margin:0 0 4px;font-size:12px;opacity:.8">${R.tip}</p>`; body.appendChild(sec); if (locked) continue; const g = el('div', 'grid'); for (const c of cs) { const card = el('div', 'card'); const tr = TRAITS[c.trait]; card.innerHTML = `<div style="flex:1"><h3>${c.name}</h3><p>${tr.name}: ${tr.text}</p><div class="row"><span class="chip">Skill ${c.lvl}</span><span class="chip">${money(c.wage)}/day</span><span class="chip">Sign ${money(c.fee)}</span></div></div>`; const b = el('button', 'btn green' + (sim.moneyV < c.fee ? ' dis' : ''), 'Hire'); b.onclick = () => { const e = sim.hire(c); if (e) { this.toast(e, 'bad'); this.audio.play('bad'); } else { this.panelStaff(P, head, 'hire'); } }; card.appendChild(b); g.appendChild(card); } sec.appendChild(g); } }
  }
  panelSupplies(P, head) {
    P.innerHTML = ''; const sim = this.sim; head('Supplies', el('div', 'pill', `<span>${money(sim.moneyV)}</span>`)); const body = el('div', 'body'); P.appendChild(body);
    body.appendChild(el('p', '', 'Food and drinks use supplies. When a supply runs out, anything made from it comes off the menu. Crates arrive at the back door - carry them to the pantry shelf.'));
    const g = el('div', 'grid'); body.appendChild(g);
    for (const c of Object.keys(SUPPLIES)) { const s = SUPPLIES[c]; const card = el('div', 'card'); const pend = sim.deliveries.filter(d => d.cat === c).length, box = sim.boxes.filter(b => b.cat === c).length; const cost = Math.round(s.crate * s.unit); card.innerHTML = `<div style="flex:1"><h3><span style="color:${s.color}">■</span> ${s.name}</h3><div class="bar"><i style="width:${Math.min(100, sim.stock[c] / 30 * 100)}%;background:${sim.stock[c] < 5 ? '#d4553f' : '#6cae6e'}"></i></div><p>${sim.stock[c]} on shelf${sim.prepped[c] ? ' + ' + sim.prepped[c] + ' prepped' : ''}${box ? ' · ' + box + ' crate waiting at the door' : ''}${pend ? ' · truck coming' : ''}</p></div>`; const b = el('button', 'btn' + (sim.moneyV < cost ? ' dis' : ''), `Order ${s.crate} · ${money(cost)}`); b.onclick = () => { sim.supplyOrder(c); this.panelSupplies(P, head); }; card.appendChild(b); g.appendChild(card); }
    const hasHelper = sim.workers.some(w => w.role === 'manager' || w.role === 'stocker'); const row = el('div', 'set', `<span>Auto-order low supplies ${hasHelper ? '' : '<small style="opacity:.7">(needs a Stocker or Manager)</small>'}</span>`); const sw = el('button', 'sw' + (sim.autoOrder ? ' on' : '')); sw.onclick = () => { sim.autoOrder = !sim.autoOrder; sw.classList.toggle('on'); }; row.appendChild(sw); body.appendChild(row);
    body.appendChild(el('p', '', `Prepped ingredients cook about 18% faster. Prep stations are in the kitchen.`));
  }
  panelMenu(P, head) {
    P.innerHTML = ''; head('Menu'); const body = el('div', 'body'); P.appendChild(body); const g = el('div', 'grid'); body.appendChild(g);
    const add = (label, sub, fn, cls = '') => { const c = el('div', 'card'); c.innerHTML = `<div style="flex:1"><h3>${label}</h3><p>${sub}</p></div>`; const b = el('button', 'btn ' + cls, 'Open'); b.onclick = fn; c.appendChild(b); g.appendChild(c); };
    add('Resume', 'Back to the cafe.', () => this.closePanel(), 'green'); add('Sound', this.settings.sound ? 'Sound is on.' : 'Sound is off.', () => { this.audio.setEnabled(!this.settings.sound); this.audio.unlock(); this.panelMenu(P, head); }, this.settings.sound ? '' : 'red'); add('Arrange the cafe', 'Move tables, machines and decor between spots (free, before opening or after closing).', () => this.openPanel('arrange')); add('How to play', 'The short guide.', () => this.openPanel('help')); add('Reviews & regulars', 'What guests say and who keeps coming back.', () => this.openPanel('info')); add('Settings', 'Sound, quality, accessibility, debug.', () => this.openPanel('settings'));
    const sv = el('p', '', `Auto-saved ${storageOK ? 'in this browser' : '<b style="color:#ff9d8a">NOT saving (storage blocked)</b>'}. Progress is kept between days, purchases, staff and ratings.`); body.appendChild(sv);
  }
  panelHelp(P, head, first) {
    P.innerHTML = ''; const go = el('button', 'btn green', first ? "Let's go" : 'Got it'); go.onclick = () => { this.closePanel(); }; head('How to play', go); const body = el('div', 'body help'); P.appendChild(body);
    body.innerHTML = `<ul style="margin:0;padding-left:18px"><li><b>You are in the cafe.</b> Drag on the left of the screen (or WASD / arrows) to walk. One gold button on the right does whatever is in front of you.</li>
<li><b>Take orders</b> at the register, <b>cook</b> at the fryer, grill and coffee machine (don't let it burn, don't take it early), <b>serve</b> it at the table, <b>clear and wipe</b> tables, put <b>trash in bins</b>, drop <b>dishes</b> at the sink and wash them.</li>
<li><b>Hire people</b> for every role (Staff). Workers have wages, skills and personalities. A role with nobody on it shows up as long lines, piles of dishes and trash.</li>
<li><b>Buy equipment</b> in the Shop: better fryers, grills, stoves, ovens, tables and bins have different speed, size and reliability. Expand the lot for more room, a VIP lounge and a drive-thru.</li>
<li><b>Keep supplies stocked.</b> Empty shelves take dishes off the menu. Dirty fryers can start fires: scrape them, and use the gold button on a fire.</li>
<li><b>Regulars</b> remember how they were treated. A health inspector drops by without warning, and guests leave a review each. Rainy days bring muddy floors and hot-drink orders.</li>
<li>Each day runs 7 AM to 9 PM. Menu or the shop pauses the game while it is open.</li></ul>`;
  }
  panelInfo(P, head) {
    P.innerHTML = ''; head('Reviews & regulars'); const body = el('div', 'body'); P.appendChild(body); const sim = this.sim; body.appendChild(el('p', '', `<span class="big">${sim.stars.toFixed(1)} ★</span> &nbsp; Health grade <b>${sim.grade}</b>`)); body.appendChild(el('h3', '', 'Regulars')); const g = el('div', 'grid'); body.appendChild(g);
    for (const r of sim.regulars) { const c = el('div', 'card'); c.innerHTML = `<img class="pv" src="${this.view.icon(r.usual)}"><div style="flex:1"><h3>${r.name}</h3><p>Usual: ${RECIPES[r.usual].name}${r.lost ? ' · stopped coming' : ''}</p><div class="bar"><i style="width:${r.loyalty}%;background:${r.loyalty < 25 ? '#d4553f' : '#6cae6e'}"></i></div><p style="margin:2px 0 0">Loyalty ${Math.round(r.loyalty)}</p></div>`; g.appendChild(c); }
    body.appendChild(el('h3', '', 'Latest reviews')); if (!sim.reviews.length) body.appendChild(el('p', '', 'No reviews yet.')); for (const r of sim.reviews.slice(0, 14)) body.appendChild(el('div', 'rev', `<b>${starsHtml(r.stars)}</b>${r.text} <i style="opacity:.6">- ${r.who}</i>`));
  }
  panelSettings(P, head) {
    P.innerHTML = ''; head('Settings'); const body = el('div', 'body'); P.appendChild(body); const s = this.settings;
    const sw = (label, key, cb) => { const r = el('div', 'set', `<span>${label}</span>`); const b = el('button', 'sw' + (s[key] ? ' on' : '')); b.onclick = () => { s[key] = !s[key]; b.classList.toggle('on'); if (cb) cb(s[key]); }; r.appendChild(b); body.appendChild(r); };
    sw('Sound', 'sound', v => this.audio.setEnabled(v)); sw('Background music', 'music'); sw('Reduce motion (fewer particles)', 'reduced', v => { this.view.steam.sp.forEach(p => p.visible = false); });
    sw('Debug view (grid, IDs, coordinates)', 'debug', v => this.setDebug(v)); sw('Clay view (plain grey, real lights)', 'clay'); sw('Flat-light view (real materials, even light)', 'flat', v => this.world.setFlat && this.world.setFlat(v));
    if (this.ceo && this.ceo.available) { const r0 = el('div', 'set', '<span>Manager seat (owner only: an AI runs the business side)</span>'); const b0 = el('button', 'sw' + (this.ceo.on ? ' on' : '')); b0.onclick = () => { this.ceo.setOn(!this.ceo.on); b0.classList.toggle('on', this.ceo.on); }; r0.appendChild(b0); body.appendChild(r0); }
    const r = el('div', 'set', '<span>Start a brand-new cafe (erases the save)</span>'); const b = el('button', 'btn red', 'Erase & restart'); b.onclick = () => { if (b.dataset.sure) { this.hooks.clearSave(); location.href = location.pathname + '?fresh'; } else { b.dataset.sure = 1; b.textContent = 'Tap again to confirm'; } }; r.appendChild(b); body.appendChild(r);
    body.appendChild(el('p', '', `Build 1.0 · art credits: Poly Haven (CC0), MakeHuman CC0 asset pack, Three.js (MIT). Details in CREDITS.txt.`));
  }
  // ---------- day summary ----------
  openSummary(st) {
    const sim = this.sim; this.openPanel('summary'); const P = $('panel'); P.innerHTML = ''; this.panel = 'summary'; const h = el('header'); h.appendChild(el('h2', '', `${weekday(sim.day)} · Day ${sim.day} complete`)); P.appendChild(h); const body = el('div', 'body'); P.appendChild(body);
    // 12/13 fix pass 2: the money lines now add up to the change in cash. Every dollar out is tagged (wages, rent, supply crates, new hires, shop/upgrades, repairs);
    // whole dollars, with Sales taking up any cents so the column sums exactly to the cash change shown.
    const C = st.cats || {}; const R = v => Math.round(v || 0); const known = ['crates', 'hires', 'shop', 'repairs', 'wages', 'rent'];
    const wages = R(st.wages), rent = R(st.rent), crates = R(C.crates), hires = R(C.hires), shopv = R(C.shop), repairs = R(C.repairs), other = R(Object.keys(C).filter(k => !known.includes(k)).reduce((n, k) => n + C[k], 0)), tips = R(st.tips);
    const start = R(st.startCash != null ? st.startCash : sim.moneyV), end = R(st.endCash != null ? st.endCash : sim.moneyV), change = end - start; const sales = change + wages + rent + crates + hires + shopv + repairs + other - tips;
    const sg = v => (v < 0 ? '-' : '+') + money(Math.abs(v)); const ln = (label, v) => v ? `<div><span>${label}</span><b>${sg(-v)}</b></div>` : '';
    body.innerHTML = `<div class="sum"><div><span>Guests served</span><b>${st.served}</b></div><div><span>Walked out</span><b>${st.walkouts}</b></div><div><span>Turned away: cafe full</span><b>${st.turned || 0}</b></div><div><span>Food burnt / undercooked</span><b>${st.burnt} / ${st.under}</b></div><div><span>Rating</span><b>${sim.stars.toFixed(1)} ★ · Grade ${sim.grade}</b></div></div>`
      + `<h3 style="margin:10px 0 4px">Money</h3><div class="sum"><div><span>Cash at start of day</span><b>${money(start)}</b></div><div><span>Sales</span><b>${sg(sales)}</b></div><div><span>Tips</span><b>${sg(tips)}</b></div>`
      + ln('Wages', wages) + ln('Rent', rent) + ln('Supply crates', crates) + ln('New hires', hires) + ln('Shop & upgrades', shopv) + ln('Repairs', repairs) + ln('Other', other)
      + `<div style="grid-column:1/-1;border-top:2px solid rgba(255,240,210,.35)"><span>Change in cash</span><b>${sg(change)}</b></div></div><p class="big" style="margin:10px 0 4px">Cash at close: ${money(end)}${R(sim.moneyV) !== end ? ' <small>(now ' + money(sim.moneyV) + ')</small>' : ''}</p>`;
    if (st.reviewsToday.length) { body.appendChild(el('h3', '', "Today's reviews")); for (const r of st.reviewsToday.slice(-3)) body.appendChild(el('div', 'rev', `<b>${starsHtml(r.stars)}</b>${r.text}`)); }
    body.appendChild(el('p', '', CLOSE_TIPS[sim.day % CLOSE_TIPS.length])); const row = el('div', 'row'); row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap'; const shop = el('button', 'btn ghost', 'Shop'); shop.onclick = () => { this.panel = 'shop'; this.panelShop(P, (t, sub) => { const hh = el('header'); hh.appendChild(el('h2', '', t)); if (sub) hh.appendChild(sub); const x = el('button', 'x', '←'); x.onclick = () => this.openSummary(st); hh.appendChild(x); P.appendChild(hh); }); };
    const nxt = el('button', 'btn green', `Start Day ${sim.day + 1} · ${weekday(sim.day + 1)}`); nxt.onclick = () => { sim.nextDay(); this.closePanel(); }; const staff = el('button', 'btn ghost', 'Staff'); staff.onclick = () => { this.panelStaff(P, (t, sub) => { const hh = el('header'); hh.appendChild(el('h2', '', t)); if (sub) hh.appendChild(sub); const x = el('button', 'x', '←'); x.onclick = () => this.openSummary(st); hh.appendChild(x); P.appendChild(hh); }); };
    row.append(nxt, shop, staff); body.appendChild(row);
  }
  openInspection(e) {
    const prev = this.modalOpen() ? this.panel : null; this.openPanel('inspect'); const P = $('panel'); P.innerHTML = ''; const h = el('header'); h.appendChild(el('h2', '', 'Health inspection')); const x = el('button', 'x', '×'); x.onclick = () => this.closePanel(); h.appendChild(x); P.appendChild(h); const body = el('div', 'body'); P.appendChild(body);
    const col = { A: '#2e8b57', B: '#7aa23a', C: '#d9a321', D: '#c2452d' }[e.grade];
    body.innerHTML = `<div style="display:flex;gap:14px;align-items:center"><div style="width:84px;height:84px;border-radius:50%;background:${col};display:flex;align-items:center;justify-content:center;font-family:Fredoka;font-weight:700;font-size:56px;color:#fff;box-shadow:var(--shadow)">${e.grade}</div><div><div class="big">${e.score} / 100</div><p style="margin:2px 0">${e.grade === 'A' ? 'Spotless. The card now hangs in your window.' : e.grade === 'B' ? 'Good, with a few things to fix.' : e.grade === 'C' ? 'Customers notice a C in the window.' : 'Failing. Fewer guests will come in until this is fixed.'}</p></div></div><h3>Notes from the inspector</h3>${e.notes.length ? e.notes.map(n => `<div class="rev">• ${n}</div>`).join('') : '<div class="rev">Nothing to report.</div>'}`;
  }
  // ---------- map ----------
  panelMap(P, head) {
    P.innerHTML = ''; head('Town map'); const body = el('div', 'body'); body.style.padding = '8px'; P.appendChild(body); const cv = el('canvas'); cv.style.cssText = 'width:100%;border-radius:12px;display:block;touch-action:none'; body.appendChild(cv); const info = el('div', 'card'); info.style.marginTop = '8px'; body.appendChild(info);
    this.map = { cv, info, sel: 0 }; this.drawMap(); const pick = (e) => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; let best = null, bd = 0.12; for (const l of this.mapLots()) { const d = Math.hypot(l.x - x, l.y - y); if (d < bd) { bd = d; best = l; } } if (best) { this.map.sel = best.id; this.drawMap(); } }; cv.addEventListener('pointerdown', pick);
  }
  mapLots() { return [{ id: 0, x: 0.5, y: 0.52, own: true, name: 'Corner Cafe' }, { id: 1, x: 0.22, y: 0.3, name: 'Lot 2 · Harbor Row' }, { id: 2, x: 0.78, y: 0.28, name: 'Lot 3 · Mill Street' }, { id: 3, x: 0.2, y: 0.75, name: 'Lot 4 · Park Corner' }, { id: 4, x: 0.82, y: 0.76, name: 'Lot 5 · Station Plaza' }]; }
  drawMap() {
    if (!this.map) return; const { cv, info } = this.map; const dpr = Math.min(2, devicePixelRatio || 1); const W = Math.min(cv.parentElement.clientWidth || 700, 780), H = Math.min(Math.round(W * 0.46), Math.max(140, innerHeight - 190)); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const rnd = (s) => { const v = Math.sin(s * 91.3) * 43758.5; return v - Math.floor(v); };
    // ground
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cfd8b4'); g.addColorStop(1, '#bfcb9e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${90 + rnd(i) * 40},${120 + rnd(i + 5) * 40},${70},${0.05 + rnd(i + 9) * 0.07})`; x.fillRect(rnd(i + 1) * W, rnd(i + 2) * H, 2 + rnd(i + 3) * 4, 1 + rnd(i + 4) * 3); }
    // river
    x.strokeStyle = '#7fb1cf'; x.lineWidth = H * 0.07; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, H * 0.9); x.bezierCurveTo(W * 0.3, H * 1.0, W * 0.5, H * 0.82, W + 10, H * 0.93); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.stroke();
    // roads
    const road = (x0, y0, x1, y1, w) => { x.strokeStyle = '#3d3f43'; x.lineWidth = w; x.lineCap = 'butt'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.strokeStyle = '#f2e7c4'; x.lineWidth = 2; x.setLineDash([10, 9]); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.setLineDash([]); }; const rw = H * 0.07;
    road(0, H * 0.62, W, H * 0.62, rw); road(W * 0.36, 0, W * 0.36, H, rw * 0.85); road(W * 0.64, 0, W * 0.64, H, rw * 0.85);
    // buildings (oblique boxes)
    const bld = (bx, by, bw, bh, dh, col, roof) => { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(bx + dh * 0.6, by + dh * 0.3, bw, bh); x.fillStyle = col; x.fillRect(bx, by - dh, bw, bh + dh); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(bx, by + bh - dh * 0.0, bw, 0); x.fillStyle = roof; x.fillRect(bx, by - dh, bw, bh); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(bx, by - dh, bw, 2); };
    const roofs = ['#a5503f', '#7b6a57', '#5e7a8c', '#8a5d3b', '#6b7f5b']; const walls = ['#d9c3a0', '#c9b79a', '#e0d2b6'];
    for (let i = 0; i < 38; i++) { const bx = rnd(i * 3 + 1) * W, by = rnd(i * 3 + 2) * H * 0.85; const bw = 18 + rnd(i * 3) * 34, bh = 14 + rnd(i * 5) * 26; if (Math.abs(by - H * 0.62) < rw + bh * 0.6 || Math.abs(bx - W * 0.36) < rw + 6 || Math.abs(bx - W * 0.64) < rw + 6) continue; bld(bx, by, bw, bh, 6 + rnd(i) * 10, walls[i % 3], roofs[i % 5]); }
    for (let i = 0; i < 60; i++) { const tx = rnd(i * 7 + 3) * W, ty = rnd(i * 7 + 4) * H * 0.88; if (Math.abs(ty - H * 0.62) < rw) continue; const rr = 5 + rnd(i) * 6; const gr = x.createRadialGradient(tx - 2, ty - 3, 1, tx, ty, rr); gr.addColorStop(0, '#79a45a'); gr.addColorStop(1, '#3f6a34'); x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(tx + 3, ty + 4, rr, rr * 0.6, 0, 0, 7); x.fill(); x.fillStyle = gr; x.beginPath(); x.arc(tx, ty, rr, 0, 7); x.fill(); }
    // lots
    for (const l of this.mapLots()) { const px = l.x * W, py = l.y * H; const own = l.own; x.fillStyle = own ? '#e9d79a' : 'rgba(245,238,214,.75)'; x.strokeStyle = own ? '#c9a24a' : '#8a8570'; x.lineWidth = 2; x.setLineDash(own ? [] : [6, 4]); x.beginPath(); x.roundRect(px - 38, py - 24, 76, 48, 5); x.fill(); x.stroke(); x.setLineDash([]);
      if (own) { bld(px - 24, py - 8, 48, 26, 12, '#d8b48a', '#a5503f'); x.fillStyle = '#fff'; x.fillRect(px - 20, py + 2, 8, 10); x.fillStyle = '#3a6ea5'; x.fillRect(px + 4, py + 2, 12, 8); } else { x.fillStyle = '#b14a3a'; x.fillRect(px - 2, py - 14, 4, 26); x.fillStyle = '#f6ecd8'; x.fillRect(px - 16, py - 16, 32, 12); x.fillStyle = '#b14a3a'; x.font = '700 9px Nunito'; x.textAlign = 'center'; x.fillText('FOR SALE', px, py - 7); }
      if (this.map.sel === l.id) { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.roundRect(px - 42, py - 28, 84, 56, 7); x.stroke(); }
      if (own) { x.fillStyle = '#d4553f'; x.beginPath(); x.moveTo(px, py - 30); x.arc(px, py - 44, 11, Math.PI * 0.75, Math.PI * 0.25, false); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py - 44, 4, 0, 7); x.fill(); } }
    x.fillStyle = 'rgba(30,24,19,.7)'; x.fillRect(8, 8, 150, 22); x.fillStyle = '#f6ecd8'; x.font = '700 13px Fredoka'; x.textAlign = 'left'; x.fillText('Harborview · Town Map', 14, 24);
    const l = this.mapLots().find(q => q.id === this.map.sel) || this.mapLots()[0]; const sim = this.sim;
    info.innerHTML = l.own ? `<div style="flex:1"><h3>${l.name} <span class="chip own">Your cafe</span></h3><p>${LOTS[sim.lot].name} · Day ${sim.day} · ${sim.totals.served} guests served all-time · ${sim.stars.toFixed(1)} ★ · Grade ${sim.grade}</p></div>` : `<div style="flex:1"><h3>${l.name} <span class="chip">For sale</span></h3><p>Land is surveyed and waiting. Opening a second shop is planned for a later update, so for now this lot is just on the map.</p></div>`;
  }
  // ---------- debug ----------
  setDebug(v) { const sim = this.sim; if (v && !this.grid) { this.grid = new THREE.GridHelper(40, 40, 0x66ccff, 0x335566); this.grid.position.y = 0.03; this.grid.material.transparent = true; this.grid.material.opacity = 0.35; this.world.scene.add(this.grid); } if (this.grid) this.grid.visible = v; $('dbg').style.display = v ? 'block' : 'none'; if (!v) { for (const k of [...this.view.tags.keys()]) if (k.startsWith('dbg')) this.view.dropTag(k); } }
  assetList() {
    const s = this.sim; const out = []; for (const a of s.apps) if (a.type && a.minLot <= s.lot) out.push({ id: a.id, kind: 'appliance', type: a.type, x: a.x, z: -4.55, slot: a.i, wear: +a.wear.toFixed(2) }); for (const t of s.activeTables()) out.push({ id: t.id, kind: 'table', type: t.type, x: t.x, z: t.z, slot: t.i }); for (const c of s.activeCans()) out.push({ id: c.id, kind: 'bin', type: c.type, x: c.x, z: c.z, fill: c.fill }); for (const d of s.decor) if (d.type && d.minLot <= s.lot) out.push({ id: d.id, kind: 'decor', type: d.type, x: d.x, z: d.z });
    out.push({ id: 'REG', kind: 'register', type: s.regType, x: LAYOUT.regX, z: LAYOUT.counterZ }, { id: 'SINK', kind: 'sink', type: s.sinkType, x: LAYOUT.sinkX, z: -4.55 }, { id: 'PANTRY', kind: 'pantry', type: 'pantry', x: LAYOUT.pantryX, z: -4.7 }); for (const w of s.workers) out.push({ id: 'W' + w.id, kind: 'worker', type: w.role, x: w.x, z: w.z }); for (const c of s.customers) out.push({ id: 'C' + c.id, kind: 'customer', type: c.state, x: c.x, z: c.z }); out.push({ id: 'PLAYER', kind: 'player', type: 'you', x: s.player.x, z: s.player.z }); return out;
  }
  updateDebug() {
    const L = this.assetList(); const p = this.sim.player; const d = $('dbg'); d.textContent = `player (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) lot ${this.sim.lot}\ncell ${Math.floor((p.x + 15) / 0.4)},${Math.floor((p.z + 10) / 0.4)} · fps ${(window.CAFE && window.CAFE.fps || 0).toFixed(0)}\n` + (this.selected ? JSON.stringify(L.find(a => a.id === this.selected) || {}) : 'tap a label to pick it');
    for (const a of L) { const k = 'dbg' + a.id; this.view.setTag(k, a.x, 2.2, a.z, `<span class="dbg" data-id="${a.id}">${a.id} ${a.type} (${a.x.toFixed(1)},${a.z.toFixed(1)})</span>`, 'dbgt'); const t = this.view.tags.get(k); if (t && !t.bound) { t.bound = true; t.el.style.pointerEvents = 'auto'; t.el.onclick = () => { this.selected = a.id; }; } }
  }
}
