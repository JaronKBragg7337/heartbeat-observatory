// Actions: everything an actor (the player or a hired worker) can do, plus worker AI, movement and saving.
import { RECIPES, EQUIP, LAYOUT, ROLES, TRAITS, SUPPLIES, VERSION, DAY_START, WAGE_K, WAGE_V } from './data.js';

const COOK_KINDS = ['fryer', 'grill', 'stove', 'oven'], BAR_KINDS = ['coffee', 'blender'];
const TYPES_BY_ROLE = {
  cashier: ['order', 'vorder'], cook: ['load', 'take', 'maintain', 'repair', 'place', 'discard'], barista: ['load', 'take', 'maintain', 'repair', 'place', 'discard'],
  server: ['pickup', 'vorder', 'place', 'discard'], busser: ['clear', 'wipe', 'dump', 'drop', 'emptycan', 'throw', 'mop'], dish: ['wash', 'drop'], stocker: ['fetchbox', 'shelve', 'prep'],
  host: ['greet', 'seat', 'vorder'], window: ['driveorder', 'pickup', 'handout'], manager: null,
};
const ANYONE = ['extinguish', 'serve', 'handout', 'throw', 'discard'];
const KIND_LABEL = { fryer: 'Change oil', grill: 'Scrape grill', stove: 'Clean burners', oven: 'Clean oven', coffee: 'Descale machine', blender: 'Rinse blender' };
const KIND_DIRT = { fryer: 'oil', grill: 'grease', stove: 'grime', oven: 'grime', coffee: 'scale', blender: 'residue' }; // 12/14: shown in the label, e.g. "Change oil (oil 35%)"
// 12/13 fix pass 2: idle homes are lists (each person takes the first one nobody is on) and sit OUT of the walkways (the counter gap lane x -1.0..1.8, and the middle of the kitchen aisle:
// kitchen idlers stand mid-aisle at z -3.0 (hugging the appliances at -3.55 made cooks block each other's work spots and food burnt more)). Before, two cooks/servers shared one exact spot and shoved each other forever, right in the lane.
const R = LAYOUT.regX, CZ = LAYOUT.counterZ, SX = 1.15;
const IDLE = { cashier: [[R, CZ - 0.85], [R - 0.9, CZ - 0.85], [R + 0.9, CZ - 0.85]], cook: [[-3.0, -3.0], [-4.2, -3.0], [-1.8, -3.0], [-5.0, -3.0]], barista: [[2.3, -3.15], [1.95, -2.75], [5.0, -2.85]], server: [[-1.2, CZ + 1.0], [-1.9, CZ + 1.5], [-0.9, CZ + 1.9]], busser: [[-1.2, 0.9], [-1.2, 1.7], [-1.2, 2.5]], dish: [[LAYOUT.sinkX + 0.1, -3.0], [LAYOUT.sinkX - 0.9, -3.0], [LAYOUT.sinkX - 1.8, -3.0]], stocker: [[-5.0, -3.0], [-5.8, -3.1], [-4.1, -3.0]], host: [LAYOUT.hostStand, [LAYOUT.hostStand[0] - 0.9, LAYOUT.hostStand[1]]], manager: [[-1.7, -3.0], [3.9, -3.0], [2.0, -2.7]], window: [[0, 0]] };

export function installActions(Sim) {
  const P = Sim.prototype;
  P.allowed = function (a, act) {
    if (a.kind === 'player') return true; if (ANYONE.includes(act.type) && (act.type === 'extinguish' || a.carry)) return true;
    const t = TYPES_BY_ROLE[a.role]; if (t === null) return true; if (!t.includes(act.type)) return false;
    if (a.role === 'cook' && act.kind && !COOK_KINDS.includes(act.kind)) return false; if (a.role === 'barista' && act.kind && !BAR_KINDS.includes(act.kind)) return false;
    return true;
  };
  P.pendingItems = function () {
    const out = []; for (const o of this.orders) { if (o.void) continue; o.items.forEach((it, i) => { if (it.st === 'queued') out.push({ o, it, i }); }); } return out;
  };
  P.stockOK = function (rec) { const d = RECIPES[rec]; for (const [c, n] of Object.entries(d.sup)) if (this.stock[c] + this.prepped[c] < n) return false; return true; };
  P.canPickMore = function (a) { return !a.carry || (a.carry.t === 'food' && a.carry.items.length < 4); };
  P.standNear = function (a, cands) { // pick the free candidate standing point nearest to the actor
    let best = cands[0], bd = 1e9; for (const c of cands) { if (this.nav.isBlocked(c[0], c[1])) continue; const d = Math.hypot(a.x - c[0], a.z - c[1]); if (d < bd) { bd = d; best = c; } } return { x: best[0], z: best[1] };
  };
  P.tableStand = function (a, t) { return this.standNear(a, [[t.x + 0.95, t.z], [t.x - 0.95, t.z], [t.x, t.z + 1.0], [t.x, t.z - 1.0], [t.x + 0.95, t.z + 0.8], [t.x - 0.95, t.z + 0.8]]); };
  // 12/13 fix pass 2: shared work spots offer a few places to stand, so two people don't need the exact same square metre.
  P.pickFree = function (a, cands) { let best = null, bd = 1e9; for (const c of cands) { if (this.nav.isBlocked(c[0], c[1]) || this.spotTaken(c[0], c[1], a, 0.5)) continue; const d = Math.hypot(a.x - c[0], a.z - c[1]); if (d < bd) { bd = d; best = c; } } best = best || cands[0]; return { x: best[0], z: best[1] }; };
  P.sinkStand = function (a) { const x = LAYOUT.sinkX; return this.pickFree(a, [[x, -3.5], [x - 0.6, -3.5], [x + 0.55, -3.5]]); };
  P.counterStand = function (a) { const z = LAYOUT.counterZ - 0.85, x = -2.2 * SX; return this.pickFree(a, [[x, z], [x + 1.1, z], [x - 1.1, z]]); };
  P.claimed = function (key, a) { const c = this.claims[key]; return c && c.by !== a.id && c.t > this.timeNow() - 25; };
  P.claim = function (key, a) { this.claims[key] = { by: a.id, t: this.timeNow() }; };
  P.releaseClaims = function (a) { for (const k in this.claims) if (this.claims[k].by === a.id) delete this.claims[k]; };
  P.dropCarry = function (a) { if (a.carry && a.carry.t === 'bus') this.sink.dirty += a.carry.dishes; /* plates conserved */ if (a.carry && a.carry.t === 'food') for (const i of a.carry.items) if (i.o && !i.o.void) { i.i.st = 'queued'; i.i.q = 'good'; } a.carry = null; };
  P.bestCan = function (a, needSpace) { let best = null, bd = 1e9; for (const k of this.activeCans()) { if (needSpace && k.fill >= EQUIP[k.type].cap) continue; const d = Math.hypot(a.x - k.x, a.z - k.z); if (d < bd) { bd = d; best = k; } } return best; };
  P.workerSkill = function (a) { return a.kind === 'player' ? 3 : a.lvl; };

  // ---- list every action available to an actor right now ----
  P.actions = function (a) {
    const out = []; const hw = this.halfW; const me = this; const isP = a.kind === 'player';
    const add = (o) => { o.face = o.face || o.stand; o.r = o.r || 1.5; o.claim = o.claim || null; o.prio = o.prio || 50; out.push(o); };
    const carry = a.carry; const clock = this.clock;
    // fires
    for (const f of this.fires) { const ap = f.a; add({ type: 'extinguish', label: 'PUT OUT FIRE', stand: { x: ap.x, z: -3.55 }, face: { x: ap.x, z: -4.4 }, r: 1.7, dur: 2.2, prio: 300, claim: 'fire' + f.id, ok: () => this.fires.includes(f), run: () => { this.fires = this.fires.filter(x => x !== f); this.sfx('foam'); this.toast('Fire out!', 'good'); this.emit('fireout', { id: ap.id }); ap.wear = 0.6; } }); }
    // appliances
    const pend = this.pendingItems();
    for (const ap of this.apps) {
      if (!ap.type || ap.minLot > this.lot) continue; const e = EQUIP[ap.type]; const stand = { x: ap.x, z: -3.5 }; const face = { x: ap.x, z: -4.4 };
      const onFire = this.fires.some(f => f.a === ap);
      if (e.kind === 'prep') {
        if (onFire) continue;
        let bestC = null, bv = -1; for (const c of Object.keys(SUPPLIES)) { if (this.prepped[c] >= 6 || this.stock[c] < 1) continue; let dem = 0; for (const r of this.menuAll()) if (RECIPES[r].sup[c]) dem++; if (dem && dem + (6 - this.prepped[c]) * 0.1 > bv) { bv = dem + (6 - this.prepped[c]) * 0.1; bestC = c; } }
        if (bestC && (!carry)) { const c = bestC; add({ type: 'prep', label: 'Prep ' + SUPPLIES[c].name.split(' ')[0].toLowerCase(), stand, face, r: 1.7, dur: 2.4 * e.speed, prio: 25 + bv * 3, claim: 'prep' + c, ok: () => this.prepped[c] < 6 && this.stock[c] >= 1, run: () => { this.stock[c]--; this.prepped[c]++; this.sfx('chop', ap.x, -4.5); } }); }
        continue;
      }
      if (!e.cap) continue; if (onFire) continue;
      if (ap.broken) { const cost = 20 + Math.round(e.price * 0.06); add({ type: 'repair', kind: e.kind, label: `Repair ($${cost})`, stand, face, r: 1.7, dur: 5, prio: 55, claim: 'rep' + ap.id, ok: () => ap.broken && this.moneyV >= cost, blocked: this.moneyV < cost ? 'Need $' + cost : null, run: () => { this.spend(cost, 'repairs'); ap.broken = false; ap.wear = 0.3; this.sfx('fix'); } }); continue; }
      // load
      if (ap.cook.length < e.cap && (!carry || carry.t === 'food')) {
        for (const p of pend) { const d = RECIPES[p.it.r]; if (d.kind !== e.kind) continue; if (d.need === 'espresso' && !e.espresso) continue; if (!this.stockOK(p.it.r)) continue; if (this.claimed('item' + p.o.id + p.i, a)) continue;
          add({ type: 'load', kind: e.kind, label: `Start ${d.name}`, stand, face, r: 1.7, dur: 0.7, prio: 62 + Math.min(20, (this.timeNow() - (p.o.tq || 0)) * 0.0), claim: 'item' + p.o.id + p.i, ok: () => ap.cook.length < e.cap && p.it.st === 'queued' && !p.o.void && this.stockOK(p.it.r) && !ap.broken,
            run: () => this.doLoad(ap, p, a) }); break; }
      }
      // take
      for (const s of ap.cook) {
        const f = s.p / s.total; const burntAt = 1 + this.forgiveNow(ap); const early = isP ? 0.6 : (TRAITS[a.trait].mess > 1.2 ? 0.85 : 1.0);
        if (f < early) continue; if (!this.canPickMore(a)) continue; if (this.claimed('take' + s.o.id + ap.id, a)) continue;
        const state = f >= burntAt ? 'burnt' : f >= 1 ? 'done' : 'early';
        add({ type: 'take', kind: e.kind, label: state === 'burnt' ? `Scrape off burnt ${RECIPES[s.item.r].name}` : state === 'done' ? `Take ${RECIPES[s.item.r].name}` : `Take early (undercooked)`, stand, face, r: 1.7, dur: 0.5, prio: state === 'burnt' ? 78 : state === 'done' ? 88 + Math.min(10, (f - 1) * 20) : 30, claim: 'take' + s.o.id + ap.id, ok: () => ap.cook.includes(s), run: () => this.doTake(ap, s, a) });
      }
      // maintain
      if (!ap.cook.length && ap.wear >= (isP ? 0.02 : 0.4) && !carry) add({ type: 'maintain', kind: e.kind, label: `${KIND_LABEL[e.kind]} (${KIND_DIRT[e.kind]} ${Math.round(ap.wear * 100)}%)`, stand, face, r: 1.7, dur: 3.5, prio: 18 + ap.wear * 40, claim: 'mnt' + ap.id, ok: () => !ap.cook.length, run: () => { ap.wear = isP ? 0 : 0.04; this.sfx('scrub', ap.x, -4.5); } }); /* 12/14: the owner can clean any time it is above 2% and nothing is cooking; workers keep their 40% rule */
    }
    // carrying food: place / serve / discard / handout
    if (carry && carry.t === 'food') {
      const items = carry.items.filter(i => !i.o.void);
      if (items.some(i => i.i.q === 'burnt')) { const k = this.bestCan(a, false); if (k) add({ type: 'discard', label: 'Throw away burnt food', stand: { x: k.x + (k.x > 0 ? -0.7 : 0.7), z: k.z + (k.z > 0 ? -0.6 : 0.5) }, face: k, r: 1.6, dur: 0.6, prio: 97, ok: () => a.carry && a.carry.t === 'food' && a.carry.items.some(q => q.i.q === 'burnt'), run: () => this.doDiscard(a) }); }
      const good = items.filter(i => i.i.q !== 'burnt');
      if (good.length) {
        const trays = this.orders.filter(o => !o.void && o.items.some(i => i.st === 'placed')).length; const cap = EQUIP[this.counterType].trays;
        const hasTray = good.some(i => i.o.items.some(x => x.st === 'placed')); const full = trays >= cap && !hasTray;
        if (!good.every(i => i.o.drive && false)) add({ type: 'place', label: full ? 'Counter is full' : 'Put on pickup counter', stand: this.counterStand(a), face: { x: -2.2 * SX, z: CZ }, r: 3.1, dur: 0.5, prio: 70, blocked: full ? 'Serve or collect orders to free space' : null, ok: () => a.carry && a.carry.t === 'food', run: () => this.doPlace(a) });
        // serve at tables
        const byOrder = new Map(); for (const g of good) { if (!byOrder.has(g.o)) byOrder.set(g.o, []); byOrder.get(g.o).push(g); }
        for (const [o, arr] of byOrder) {
          if (o.drive && o.car) { if (o.car.spot === 0 && !o.car.moving) add({ type: 'handout', label: 'Hand out at window', stand: { x: hw - 0.9, z: LAYOUT.windowZ }, face: { x: hw, z: LAYOUT.windowZ }, r: 1.7, dur: 0.9, prio: 99, ok: () => !o.void && a.carry && a.carry.t === 'food' && a.carry.items.some(q => q.o === o), run: () => this.doServe(a, o) }); continue; }
          if (!o.table || !o.seat || o.seat.c !== o.c) continue; const t = o.table; const need = arr.length; const noPlates = this.sink.clean < need;
          add({ type: 'serve', label: noPlates ? 'No clean plates!' : `Serve ${arr.length > 1 ? arr.length + ' items' : RECIPES[arr[0].i.r].name}`, stand: this.tableStand(a, t), face: { x: t.x, z: t.z }, r: 1.7, dur: 0.9, prio: 96, blocked: noPlates ? 'Wash dishes first' : null, claim: 'serve' + o.id, ok: () => !o.void && o.seat && o.seat.c === o.c && a.carry && a.carry.t === 'food' && a.carry.items.some(q => q.o === o), run: () => this.doServe(a, o) });
        }
      }
    }
    // register / vip tables / greet
    const c0 = this.queue[0]; const E = this.regDef();
    if (c0 && c0.atreg && !c0.order && !carry) add({ type: 'order', label: `Take order`, stand: { x: LAYOUT.regX, z: CZ - 0.85 }, face: { x: LAYOUT.regX, z: CZ + 0.1 }, r: 2.0, dur: 1.6 * E.speed, prio: 90, claim: 'reg', ok: () => c0.atreg && !c0.order && this.customers.includes(c0), run: () => this.takeOrder(c0) });
    for (const c of this.customers) {
      if (c.state === 'greet' && !c.greeted && c.kind !== 'vip' && !carry) add({ type: 'greet', label: 'Greet guest', stand: { x: LAYOUT.doorX - 0.9, z: 2.5 }, face: c, r: 2.3, dur: 0.6, prio: 40, claim: 'greet' + c.id, ok: () => c.state === 'greet', run: () => { c.greeted = true; c.happy += 0.05; this.sfx('hello', c.x, c.z); } });
      if (c.state === 'greet' && c.kind === 'vip' && !carry) { const fs = this.freeSeat(true); add({ type: 'seat', label: fs ? 'Seat VIP guest' : 'No clean VIP table', stand: { x: LAYOUT.doorX - 0.9, z: 2.5 }, face: c, r: 2.3, dur: 1.0, prio: 92, blocked: fs ? null : 'Clean a VIP table', claim: 'seat' + c.id, ok: () => c.state === 'greet' && !!this.freeSeat(true), run: () => { const f = this.freeSeat(true); if (f) { c.greeted = true; this.assignSeat(c, f[0], f[1]); } } }); }
      if (c.state === 'vipseated' && c.sat && !c.order && !carry) add({ type: 'vorder', label: 'Take VIP order', stand: this.tableStand(a, c.table), face: { x: c.x, z: c.z }, r: 1.9, dur: 2.0, prio: 86, claim: 'vo' + c.id, ok: () => c.state === 'vipseated' && !c.order, run: () => this.takeOrder(c) });
    }
    // drive-thru window
    for (const car of this.cars) if (car.spot === 0 && !car.moving && !car.order && !carry && this.lot >= 3) add({ type: 'driveorder', label: 'Take drive-thru order', stand: { x: hw - 0.9, z: LAYOUT.windowZ }, face: { x: hw, z: LAYOUT.windowZ }, r: 1.7, dur: 2.0, prio: 88, claim: 'car' + car.id, ok: () => !car.order && this.cars.includes(car), run: () => this.carOrder(car) });
    // trays (pick up ready orders)
    if (!carry) for (const o of this.orders) { if (o.void || !o.ready || o.done) continue; if (!(o.table || o.drive)) continue; if (o.drive && !(o.car && o.car.spot === 0) && !(a.role === 'server' || a.kind === 'player' || a.role === 'manager')) { }
      add({ type: 'pickup', label: o.drive ? 'Pick up drive-thru order' : `Pick up tray (${o.table ? 'table' : ''})`.replace(' ()', ''), stand: this.counterStand(a), face: { x: -2.2 * SX, z: CZ }, r: 3.1, dur: 0.5, prio: 74 + (this.timeNow() - (o.readyAt || 0)) * 0.0, claim: 'pick' + o.id, ok: () => o.ready && !o.void && !a.carry, run: () => this.doPickup(a, o) }); }
    // table mess
    const bus = carry && carry.t === 'bus' ? carry : null;
    for (const t of this.activeTables()) {
      if ((t.mess.dishes || t.mess.trash) && (!carry || bus)) add({ type: 'clear', label: 'Clear table', stand: this.tableStand(a, t), face: { x: t.x, z: t.z }, r: 1.7, dur: 1.4 + t.mess.dishes * 0.15, prio: 56, claim: 'clr' + t.id, ok: () => t.mess.dishes || t.mess.trash, run: () => { const b = a.carry && a.carry.t === 'bus' ? a.carry : (a.carry = { t: 'bus', dishes: 0, trash: 0 }); b.dishes += t.mess.dishes; b.trash += t.mess.trash; t.mess.dishes = 0; t.mess.trash = 0; this.sfx('dishes', t.x, t.z); } });
      if (t.mess.crumb && !t.mess.dishes && !t.mess.trash && !carry) add({ type: 'wipe', label: 'Wipe table', stand: this.tableStand(a, t), face: { x: t.x, z: t.z }, r: 1.7, dur: 1.3, prio: 50, claim: 'wip' + t.id, ok: () => t.mess.crumb && !t.mess.dishes && !t.mess.trash, run: () => { t.mess.crumb = false; this.sfx('wipe', t.x, t.z); this.emit('clean', { id: t.id }); } });
    }
    if (bus) {
      if (bus.trash > 0) { const k = this.bestCan(a, true); if (k) add({ type: 'dump', label: 'Put trash in bin', stand: { x: k.x + (k.x > 0 ? -0.7 : 0.7), z: k.z + (k.z > 0 ? -0.6 : 0.5) }, face: k, r: 1.6, dur: 0.7, prio: 76, claim: null, ok: () => a.carry && a.carry.t === 'bus' && a.carry.trash > 0 && k.fill < EQUIP[k.type].cap, run: () => { const n = a.carry.trash; k.fill = Math.min(EQUIP[k.type].cap, k.fill + n); a.carry.trash = 0; if (!a.carry.dishes) a.carry = null; this.sfx('trash', k.x, k.z); } }); else add({ type: 'dump', label: 'All bins are full!', blocked: 'Empty a bin', stand: { x: a.x, z: a.z }, face: { x: a.x, z: a.z }, r: 99, dur: 1, prio: 1, ok: () => false, run: () => { } }); }
      if (bus.dishes > 0) add({ type: 'drop', label: 'Drop dishes at sink', stand: this.sinkStand(a), face: { x: LAYOUT.sinkX, z: -4.4 }, r: 1.8, dur: 0.7, prio: 76, ok: () => a.carry && a.carry.t === 'bus' && a.carry.dishes > 0, run: () => { this.sink.dirty += a.carry.dishes; a.carry.dishes = 0; if (!a.carry.trash) a.carry = null; this.sfx('dishes', LAYOUT.sinkX, -4.4); } });
    }
    if (carry && carry.t === 'bag') add({ type: 'throw', label: 'Throw bag in dumpster', stand: { x: -hw - 0.7, z: -3.3 }, face: { x: -hw - 1.8, z: -3.3 }, r: 2.4, dur: 0.8, prio: 92, ok: () => a.carry && a.carry.t === 'bag', run: () => { a.carry = null; this.sfx('dumpster'); } });
    if (!carry) for (const k of this.activeCans()) { const cap = EQUIP[k.type].cap; if (k.fill >= cap * 0.6) add({ type: 'emptycan', label: 'Empty bin', stand: { x: k.x + (k.x > 0 ? -0.7 : 0.7), z: k.z + (k.z > 0 ? -0.6 : 0.5) }, face: k, r: 1.6, dur: 2.0, prio: 35 + (k.fill / cap) * 50, claim: 'ec' + k.id, ok: () => k.fill > 0, run: () => { k.fill = 0; a.carry = { t: 'bag' }; this.sfx('bag', k.x, k.z); } }); }
    if (!carry) for (const s of this.spills) add({ type: 'mop', label: s.kind === 'mud' ? 'Mop up mud' : 'Mop spill', stand: { x: s.x, z: s.z + 0.5 }, face: s, r: 1.5, dur: 1.5, prio: 44 + Math.min(10, s.age * 0.1), claim: 'mop' + s.id, ok: () => this.spills.includes(s), run: () => { this.spills = this.spills.filter(x => x !== s); this.sfx('wipe', s.x, s.z); } });
    // dishes
    if (this.sink.dirty > 0 && this.sink.clean < 26 && !carry) { const sk = EQUIP[this.sinkType]; const n = Math.min(4, this.sink.dirty); add({ type: 'wash', label: 'Wash dishes', stand: this.sinkStand(a), face: { x: LAYOUT.sinkX, z: -4.4 }, r: 1.8, dur: 1.3 * n * sk.speed, prio: 48 + this.sink.dirty * 2 + (this.sink.clean < 4 ? 25 : 0), claim: 'wash', ok: () => this.sink.dirty > 0, run: () => { const m = Math.min(n, this.sink.dirty); this.sink.dirty -= m; this.sink.clean += m; this.sfx('wash', LAYOUT.sinkX, -4.4); } }); }
    // stock
    if (!carry && this.boxes.length) { const b = this.boxes[0]; add({ type: 'fetchbox', label: `Pick up ${SUPPLIES[b.cat].name} crate`, stand: { x: -hw + 1.0, z: -3.3 }, face: { x: -hw + 0.7, z: -3.5 }, r: 1.8, dur: 0.8, prio: 64, claim: 'box' + b.id, ok: () => this.boxes.includes(b) && !a.carry, run: () => { this.boxes = this.boxes.filter(x => x !== b); a.carry = { t: 'box', cat: b.cat, units: b.units }; this.sfx('box'); } }); }
    if (carry && carry.t === 'box') add({ type: 'shelve', label: 'Shelve crate in pantry', stand: { x: LAYOUT.pantryX + 0.2, z: -3.5 }, face: { x: LAYOUT.pantryX, z: -4.4 }, r: 1.8, dur: 0.8, prio: 93, ok: () => a.carry && a.carry.t === 'box', run: () => { this.stock[a.carry.cat] += a.carry.units; a.carry = null; this.sfx('shelf'); this.toast('Pantry restocked.'); } });
    return out;
  };
  // ---- action effects ----
  P.doLoad = function (ap, p, a) {
    const it = p.it, o = p.o; if (it.st !== 'queued') return; const d = RECIPES[it.r]; const e = EQUIP[ap.type]; let usedPrep = 0;
    for (const [c, n] of Object.entries(d.sup)) { let need = n; const fromP = Math.min(this.prepped[c], need); this.prepped[c] -= fromP; usedPrep += fromP; need -= fromP; this.stock[c] -= need;
      // Count each unit when it goes into a recipe, including remakes. Prep only moves it between shelves.
      this.stats.supplyUsed[c] += n;
    }
    let tot = this.slotTotal(ap, it.r); if (usedPrep) tot *= 0.82; it.prepped = !!usedPrep; it.st = 'cooking'; it.eq = ap.type; ap.cook.push({ o, item: it, p: 0, total: tot });
    ap.wear = Math.min(1, ap.wear + e.wear * (a.kind === 'worker' ? 0.9 + 0.2 * (TRAITS[a.trait].mess - 0.6) : 1)); if (ap.wear >= 1) { ap.broken = true; ap.cook = ap.cook.filter(s => s.o !== o || s.item !== it); it.st = 'queued'; this.toast(`${e.name} broke down!`, 'bad'); this.sfx('broke', ap.x, -4.5); }
    this.sfx(e.kind, ap.x, -4.5); this.emit('load', { id: ap.id });
    if (a.kind === 'worker' && this.r() < 0.05 * TRAITS[a.trait].mess / (1 + 0.3 * a.lvl) && d.cat === 'drink') this.addSpill(ap.x + (this.r() - 0.5), -3.2, 'drink');
  };
  P.doTake = function (ap, s, a) {
    const e = EQUIP[ap.type]; const f = s.p / s.total; const it = s.item; ap.cook = ap.cook.filter(x => x !== s); const o = s.o;
    it.q = f >= 1 + this.forgiveNow(ap) ? 'burnt' : f >= 1 ? 'good' : 'under'; if (RECIPES[it.r].cat === 'drink') this.tally(a, 'drinks'); else this.tally(a, 'cooked'); if (it.q === 'burnt') this.tally(a, 'burnt'); else if (it.q === 'under') this.tally(a, 'undercooked'); if (it.q === 'burnt') { this.stats.burnt++; this.stats.wasted++; if (o.c) o.c.flags.burnt = true; this.sfx('trash', ap.x, -4.4); this.toast('Burnt food scraped into the bin. It has to be remade.', 'bad'); it.st = 'queued'; it.q = 'good'; return; }
    it.st = 'carried'; if (!a.carry) a.carry = { t: 'food', items: [] }; a.carry.items.push({ o, i: it }); this.sfx('pick', ap.x, -3.8);
  };
  P.doDiscard = function (a) { const keep = []; for (const x of a.carry.items) { if (x.i.q === 'burnt') { x.i.st = 'queued'; x.i.q = 'good'; this.stats.wasted++; } else keep.push(x); } a.carry.items = keep; if (!keep.length) a.carry = null; this.sfx('trash'); };
  P.doPlace = function (a) {
    const cap = EQUIP[this.counterType].trays; for (const x of [...a.carry.items]) {
      const o = x.o; if (o.void || x.i.q === 'burnt') continue; const trays = this.orders.filter(q => !q.void && q.items.some(i => i.st === 'placed')).length; const has = o.items.some(i => i.st === 'placed');
      if (trays >= cap && !has) continue; x.i.st = 'placed'; a.carry.items = a.carry.items.filter(y => y !== x);
      if (o.items.filter(i => i.st !== 'void').every(i => i.st === 'placed')) { o.ready = true; o.readyAt = this.timeNow(); this.emit('ready', { id: o.id }); this.sfx('ding'); }
    }
    this.sfx('plate', -2.4, -2.2); if (!a.carry.items.length) a.carry = null;
  };
  P.doPickup = function (a, o) { if (!o.ready || a.carry) return; o.ready = false; a.carry = { t: 'food', items: o.items.filter(i => i.st === 'placed').map(i => { i.st = 'carried'; return { o, i }; }) }; this.sfx('pick', -2.4, -2.2); };
  P.doServe = function (a, o) {
    const mine = a.carry.items.filter(x => x.o === o); const c = o.c; if (!mine.length) return;
    if (!o.drive) { if (this.sink.clean < mine.length) { this.toast('No clean plates! Wash dishes.', 'bad'); if (c) c.flags.noPlates = true; return; } this.sink.clean -= mine.length; }
    // wrong-order mistake by a weak worker
    if (a.kind === 'worker' && this.r() < 0.05 * TRAITS[a.trait].mess / (1 + 0.25 * a.lvl)) { for (const x of mine) { x.i.st = 'queued'; x.i.wrong = true; } a.carry.items = a.carry.items.filter(x => x.o !== o); if (!a.carry.items.length) a.carry = null; if (c) { c.flags.wrong = true; c.pat -= 12; } this.toast('Wrong order! It goes back to the kitchen.', 'bad'); this.sfx('bad'); if (!o.drive) this.sink.clean += mine.length; return; }
    this.tally(a, 'served', mine.length); for (const x of mine) x.i.st = 'served'; a.carry.items = a.carry.items.filter(x => x.o !== o); if (!a.carry.items.length) a.carry = null; this.sfx('plate', c && c.x, c && c.z);
    if (o.items.filter(i => i.st !== 'void').every(i => i.st === 'served')) {
      if (o.drive) { this.handoutCar(o.car); return; }
      if (c) { c.state = 'eating'; c.eatT = (c.kind === 'vip' ? 26 : 15) + this.r() * 14; c.servedAt = this.timeNow(); this.emit('served', { id: o.id }); }
    }
  };
  // ---- worker AI ----
  // keep walking people from standing inside each other (soft push, never into solids)
  P.separate = function (dt) {
    const list = [this.player, ...this.workers, ...this.customers.filter(c => c.state !== 'inspector')]; const mov = a => a.speed > 0.1 || (a.path && a.path.length);
    for (let i = 0; i < list.length; i++) { const a = list[i]; if (a.sat || a.ghost > 0 || a.state === 'eating' || a.state === 'seated' || a.state === 'vipseated') continue; for (let j = i + 1; j < list.length; j++) { const b = list[j]; if (b.sat || b.ghost > 0) continue; const dx = b.x - a.x, dz = b.z - a.z; const d2 = dx * dx + dz * dz; if (d2 > 0.2 || d2 < 1e-6) continue; const d = Math.sqrt(d2); const push = (0.45 - d) * Math.min(1, dt * 6); const ux = dx / d, uz = dz / d; const ma = mov(a), mb = mov(b); const wa = ma && !mb ? 1 : ma === mb ? 0.5 : 0, wb = 1 - wa;
        const mv = (o, sx, sz) => { if (o === this.player && o.busy) return; const nx = o.x + sx, nz = o.z + sz; if (!this.nav.collides(nx, nz, 0.2)) { o.x = nx; o.z = nz; } };
        if (a !== this.player) mv(a, -ux * push * wa * 1.0, -uz * push * wa * 1.0); if (b !== this.player) mv(b, ux * push * wb * 1.0, uz * push * wb * 1.0); } }
  };
  P.tickManager = function (dt) {
    this.mgrT = (this.mgrT || 0) - dt; if (this.mgrT > 0) return; this.mgrT = 4;
    if (!(this.workers.some(w => (w.role === 'manager' || w.role === 'stocker') && !w.onBreak) && this.autoOrder)) return;
    for (const c of Object.keys(SUPPLIES)) if (this.stock[c] + this.prepped[c] < 5 && !this.boxes.some(b => b.cat === c) && this.moneyV > 120) this.supplyOrder(c, true);
  };
  P.lowStockWarn = function () {
    this.warned = this.warned || {}; for (const c of Object.keys(SUPPLIES)) { const n = this.stock[c] + this.prepped[c]; const k = c + this.day; if (n <= 4 && !this.warned[k + 'a'] && !this.boxes.some(b => b.cat === c) && !this.deliveries.some(d => d.cat === c)) { this.warned[k + 'a'] = 1; this.toast(`Running low on ${SUPPLIES[c].name}. Open Supplies to order a crate.`, 'bad'); } if (n === 0 && !this.warned[k + 'b']) { this.warned[k + 'b'] = 1; this.repStock('supply', SUPPLIES[c].name, c); this.toast(`Out of ${SUPPLIES[c].name}: dishes using it are off the menu.`, 'bad'); } }
  };
  P.checkSoldOut = function (dt) {
    this.soT = (this.soT || 0) + dt; if (this.soT < 1) return; const d = this.soT; this.soT = 0; this.lowStockWarn();
    for (const p of this.pendingItems()) {
      if (this.stockOK(p.it.r)) { p.it.soldT = 0; continue; } p.it.soldT = (p.it.soldT || 0) + d; if (p.it.soldT < 12) continue;
      const price = RECIPES[p.it.r].price; p.it.st = 'void'; this.moneyV -= price; this.stats.earned -= price; p.o.price -= price; this.toast(`Sold out of ${RECIPES[p.it.r].name}! Refunded.`, 'bad'); this.repStock('item', RECIPES[p.it.r].name); const c = p.o.c; if (c) c.pat -= 12;
      const live = p.o.items.filter(i => i.st !== 'void'); if (!live.length) { if (c && c.state !== 'leaving') this.walkout(c, 'Sold out of what I wanted.'); }
      else if (live.every(i => i.st === 'served') && c && c.state === 'seated') { c.state = 'eating'; c.eatT = 14 + this.r() * 10; }
      else if (live.every(i => i.st === 'placed')) { p.o.ready = true; p.o.readyAt = this.timeNow(); }
    }
  };
  P.tickWorker = function (w, dt) {
    if (this.phase === 'summary') return; w.lastDt = dt;
    if (w.onBreak > 0) { w.onBreak -= dt; this.moveAlong(w, dt, 1.6); if (w.onBreak <= 0) { w.onBreak = 0; /* 12/13 fix pass 2: was left slightly negative = 'still on break' forever for roleCovered and auto-ordering */ w.breakAt = this.clock + 180 + this.r() * 200; w.path = []; } return; }
    // 12/14 (Jaron: "they all gather and huddle ... burn things then go back to work"): every break used to walk to ONE corner (-5.3,-3.2, the pantry/back door), so the crew bunched there, and a cook could leave food cooking to do it.
    // Now a break waits until nothing the person owns is cooking and no real job is waiting for them, and they take it at their own idle spot (spread out), not in the corner.
    if (this.phase === 'open' && this.clock >= w.breakAt && !w.busy && !w.carry) { w.brkT = (w.brkT || 0) - dt; if (w.brkT <= 0) { w.brkT = 0.6; if (this.canBreak(w)) { w.onBreak = 9 + this.r() * 6 * (w.trait === 'lazy' ? 1.6 : 1); w.target = null; this.releaseClaims(w); const hl = IDLE[w.role] || IDLE.manager; const sp = hl.find(c => !this.nav.isBlocked(c[0], c[1]) && !this.spotTaken(c[0], c[1], w, 0.7)) || hl[0]; this.goTo(w, sp[0], sp[1], null); this.emit('break', { id: w.id }); return; } } }
    if (w.busy) { w.busy.t += dt; w.speed = 0; if (w.busy.t >= w.busy.dur) { const b = w.busy; w.busy = null; this.finishAction(w, b.act); } return; }
    if (w.path.length || w.cb) { this.moveAlong(w, dt, 2.15 * Math.min(1.25, this.speedMul(w))); w.recheck = (w.recheck || 0) - dt; if (w.recheck < 0) { w.recheck = 0.5; if (w.target && !w.target.ok()) { w.path = []; w.cb = null; w.target = null; this.releaseClaims(w); }
        /* 12/14: someone walking off to a low-priority job used to ignore food finishing at their machine until they got there (a big reason things burnt): drop it for a ready take */
        else if (w.target && w.target.prio < 80 && (w.role === 'cook' || w.role === 'barista' || w.role === 'manager') && this.actions(w).some(x => x.type === 'take' && x.prio >= 78 && this.allowed(w, x) && !x.blocked && !(x.claim && this.claimed(x.claim, w)))) { w.path = []; w.cb = null; w.target = null; this.releaseClaims(w); w.think = 0; this.chooseAction(w); } }
      // 12/13 fix pass 2: someone walking to an idle spot (no job) keeps looking for work every ~0.4 s instead of finishing the stroll first (was one reason food sat and burnt)
      if (!w.target && !w.cb) { w.think -= dt; if (w.think <= 0) { w.think = 0.3 + this.r() * 0.25; this.chooseAction(w); } } return; }
    w.speed = 0;
    if (w.target) { const t = w.target; if (Math.hypot(w.x - t.stand.x, w.z - t.stand.z) < 0.35 || this.reachOK(w, t)) { w.target = null; if (t.ok()) { w.busy = { t: 0, dur: Math.max(0.2, t.dur / this.speedMul(w)), act: t }; w.faceTo = t.face; } else this.releaseClaims(w); return; } w.target = null; }
    w.think -= dt; if (w.think > 0) { this.faceIdle(w, dt); return; } w.think = 0.3 + this.r() * 0.25;
    this.chooseAction(w);
  };
  /** 12/14: may this worker go on break right now? Not while their food is cooking, not while a real job (prio >= 55) is waiting that they are allowed to do. */
  P.canBreak = function (w) {
    const kinds = w.role === 'cook' ? COOK_KINDS : w.role === 'barista' ? BAR_KINDS : null;
    if (kinds && this.apps.some(a => a.type && a.minLot <= this.lot && kinds.includes(EQUIP[a.type].kind) && a.cook.length)) return false;
    if (this.clock > w.breakAt + 240) return true; // never starve a break forever (4 game hours)
    return !this.actions(w).some(x => x.prio >= 55 && !x.blocked && this.allowed(w, x) && !(x.claim && this.claimed(x.claim, w)));
  };
  P.reachOK = function (a, act) { return Math.hypot(a.x - act.stand.x, a.z - act.stand.z) < 0.5; };
  P.faceIdle = function (w, dt) { if (w.faceTo) { const ta = Math.atan2(w.faceTo.x - w.x, w.faceTo.z - w.z); let da = ta - w.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); w.ang += da * Math.min(1, dt * 8); } };
  P.chooseAction = function (w) {
    const list = this.actions(w).filter(x => this.allowed(w, x) && !x.blocked && !(x.claim && this.claimed(x.claim, w)));
    let best = null, bs = -1e9; const mgr = w.role === 'manager';
    for (const x of list) { let s = x.prio - Math.hypot(w.x - x.stand.x, w.z - x.stand.z) * 1.4; if ((x.type === 'serve' || x.type === 'handout') && !['server', 'manager', 'window'].includes(w.role) && (this.roleCovered('server') || this.roleCovered('manager')) && list.some(y => y.type === 'place' && !y.blocked)) s -= 60; if (mgr) { const owner = Object.keys(TYPES_BY_ROLE).find(r => r !== 'manager' && TYPES_BY_ROLE[r] && TYPES_BY_ROLE[r].includes(x.type) && (!x.kind || (r === 'cook' ? COOK_KINDS.includes(x.kind) : r === 'barista' ? BAR_KINDS.includes(x.kind) : true))); if (owner && this.roleCovered(owner)) s -= 40; } if (s > bs) { bs = s; best = x; } }
    if (best && bs > -30) { if (best.claim) this.claim(best.claim, w); w.target = best; w.lastAct = best.type; this.goTo(w, best.stand.x, best.stand.z, null); w.path.length || (w.cb = null); return; }
    // idle: go to home spot
    let hl = IDLE[w.role] || IDLE.manager; { /* 12/14: a cook or barista with food cooking waits right beside that machine (not across the kitchen), spread over a few spots so they do not stack */ const kinds = w.role === 'cook' ? COOK_KINDS : w.role === 'barista' ? BAR_KINDS : null; if (kinds) { const ap = this.apps.filter(a => a.type && a.minLot <= this.lot && kinds.includes(EQUIP[a.type].kind) && a.cook.length && !a.broken).sort((p, q) => Math.hypot(w.x - p.x, w.z - -3) - Math.hypot(w.x - q.x, w.z - -3))[0]; if (ap) hl = [[ap.x, -3.15], [ap.x + 0.6, -3.0], [ap.x - 0.6, -3.0]].concat(hl); } } const cl = w.role === 'window' ? [[this.halfW - 0.9, -3.3]] : hl;
    const mine = cl.find(c => Math.hypot(w.x - c[0], w.z - c[1]) < 0.5); const hp = mine && !this.spotTaken(mine[0], mine[1], w, 0.4, false) ? mine : cl.find(c => !this.nav.isBlocked(c[0], c[1]) && !this.spotTaken(c[0], c[1], w, 0.55)) || cl[0]; const home = { x: hp[0], z: hp[1] };
    if (Math.hypot(w.x - home.x, w.z - home.z) > 0.5 && !(w.path.length && w.dest && Math.hypot(w.dest.x - home.x, w.dest.z - home.z) < 0.3)) this.goTo(w, home.x, home.z, null);
    w.faceTo = w.role === 'host' ? { x: LAYOUT.doorX, z: 5 } : w.role === 'cashier' ? { x: LAYOUT.regX, z: 0 } : { x: w.x, z: -9 };
  };
  // 12/13 shift report: count what each actor finished. Burnt/undercooked and drinks are counted in doTake; plates in doServe.
  P.tallyAct = function (a, act, dirty0) {
    switch (act.type) {
      case 'order': case 'vorder': case 'driveorder': this.tally(a, 'orders'); break; case 'greet': case 'seat': this.tally(a, 'seated'); break; case 'handout': this.tally(a, 'handed'); break;
      case 'clear': this.tally(a, 'cleared'); break; case 'wipe': this.tally(a, 'wiped'); break; case 'emptycan': this.tally(a, 'trash'); break;
      case 'mop': this.tally(a, 'mopped'); break; case 'wash': this.tally(a, 'washed', Math.max(0, dirty0 - this.sink.dirty)); break; case 'shelve': this.tally(a, 'shelved'); break;
    }
  };
  P.finishAction = function (a, act) {
    this.releaseClaims(a); if (!act.ok()) { return; } const dirty0 = this.sink.dirty; act.run(); this.tallyAct(a, act, dirty0);
    if (a.kind === 'worker') { a.xp += (TRAITS[a.trait].learn || 1) * (act.dur / 2 + 0.6); const need = 40 * a.lvl; if (a.xp >= need && a.lvl < 5) { a.xp -= need; a.lvl++; this.toast(`${a.name} reached skill ${a.lvl}!`, 'good'); this.sfx('good'); } }
    else { a.xp += act.dur; }
    this.emit('acted', { id: a.id, type: act.type });
  };
  // ---- movement for player and workers ----
  P.tickActor = function (a, dt) {
    const inp = this.input || { x: 0, z: 0 };
    if (a.busy) { a.busy.t += dt; a.speed = 0; if (Math.hypot(inp.x, inp.z) > 0.35 && a.busy.act.dur > 1.0 && a.busy.t < a.busy.dur * 0.9) { a.busy = null; this.sfx('cancel'); return; } if (a.busy.t >= a.busy.dur) { const b = a.busy; a.busy = null; this.finishAction(a, b.act); } return; }
    const m = Math.hypot(inp.x, inp.z); if (m < 0.08) { a.speed = 0; return; }
    const ux = inp.x / Math.max(1, m), uz = inp.z / Math.max(1, m); const spd = 2.45 * Math.min(1, m);
    const nx = a.x + ux * spd * dt, nz = a.z + uz * spd * dt; const R = 0.24;
    const free = (x, z) => !this.nav.collides(x, z, R);
    if (free(nx, nz)) { a.x = nx; a.z = nz; } else if (free(nx, a.z)) a.x = nx; else if (free(a.x, nz)) a.z = nz;
    a.speed = spd; const ta = Math.atan2(ux, uz); let da = ta - a.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); a.ang += da * Math.min(1, dt * 12);
  };
  // best action for the player at its position; returns sorted list of reachable actions
  P.playerActions = function () {
    const p = this.player; if (this.phase === 'summary') return [];
    const all = this.actions(p).filter(x => Math.hypot(p.x - x.face.x, p.z - x.face.z) <= x.r || Math.hypot(p.x - x.stand.x, p.z - x.stand.z) <= 0.9);
    all.sort((x, y) => (y.prio - Math.hypot(p.x - y.face.x, p.z - y.face.z) * 4) - (x.prio - Math.hypot(p.x - x.face.x, p.z - x.face.z) * 4));
    // keep one action per type+claim to avoid duplicates, drop 'blocked' ones behind unblocked ones
    return all;
  };
  P.startPlayerAction = function (act) {
    const p = this.player; if (p.busy || !act) return false; if (act.blocked) { this.toast(act.blocked, 'bad'); this.sfx('bad'); return false; }
    p.busy = { t: 0, dur: act.dur, act }; p.faceTo = act.face; const ta = Math.atan2(act.face.x - p.x, act.face.z - p.z); p.ang = ta; return true;
  };
  // ---------- save / load ----------
  P.serialize = function () {
    return { v: VERSION, day: this.day, demandVariation: this.demandVariation, currentSupplyUsed: this.phase === 'summary' ? null : { ...this.stats.supplyUsed }, lot: this.lot, money: Math.round(this.moneyV * 100) / 100, stars: this.stars, grade: this.grade, stock: this.stock, prepped: this.prepped, tableChairs: this.tables.map(t => t.chair), counter: this.counterType, reg: this.regType, sink: this.sinkType, sinkClean: this.sink.clean, sinkDirty: this.sink.dirty + this.tables.reduce((n, t) => n + t.mess.dishes, 0) + [this.player, ...this.workers].reduce((n, a) => n + (a.carry && a.carry.t === 'bus' ? a.carry.dishes : 0), 0) + this.customers.reduce((n, c) => n + (c.order && !c.order.done && !c.order.platesBack && c.table ? c.order.items.filter(i => i.st === 'served').length : 0), 0), autoOrder: this.autoOrder, totals: this.totals, wom: Math.round((this.wom || 1) * 10000) / 10000,
      apps: this.apps.map(a => ({ type: a.type, wear: a.wear, broken: a.broken })), tables: this.tables.map(t => t.type), cans: this.cans.map(c => c.type), decor: this.decor.map(d => d.type),
      wageV: WAGE_V, workers: this.workers.map(w => ({ id: w.id, role: w.role, name: w.name, look: w.look, trait: w.trait, lvl: w.lvl, xp: w.xp, wage: w.wage, uniform: w.uniform, hireDay: w.hireDay })),
      regulars: this.regulars.map(r => ({ loyalty: r.loyalty, lost: r.lost, visits: r.visits })), settings: this.settings, reviews: this.reviews.slice(0, 12), inspectorDay: this.inspectorDay, history: this.rep.days.slice(-14), histV: 1, ts: Date.now() };
  };
  P.load = function (s) {
    if (!s || typeof s !== 'object') throw new Error('bad save'); const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    this.day = Math.max(1, num(s.day, 1)); this.lot = Math.min(3, Math.max(0, num(s.lot, 0))); this.moneyV = num(s.money, 260); this.stars = Math.min(5, Math.max(1, num(s.stars, 3.6))); this.grade = ['A', 'B', 'C', 'D'].includes(s.grade) ? s.grade : 'B';
    if (s.stock) for (const k in this.stock) this.stock[k] = Math.max(0, num(s.stock[k], 10)); if (s.prepped) for (const k in this.prepped) this.prepped[k] = Math.max(0, num(s.prepped[k], 0));
    const okId = id => (id && EQUIP[id] ? id : null);
    if (EQUIP[s.counter]) this.counterType = s.counter; if (EQUIP[s.reg]) this.regType = s.reg; if (EQUIP[s.sink]) this.sinkType = s.sink; this.sink.clean = Math.max(4, num(s.sinkClean, 14)); this.sink.dirty = Math.max(0, Math.min(40, num(s.sinkDirty, 0))); /* 12/13 fix pass 2: dirty plates are saved too (they used to vanish on reload) */ this.autoOrder = !!s.autoOrder; if (s.totals) this.totals = { served: num(s.totals.served, 0), earned: num(s.totals.earned, 0), days: num(s.totals.days, 0) };
    if (Array.isArray(s.apps)) s.apps.forEach((a, i) => { if (this.apps[i]) { this.apps[i].type = okId(a.type); this.apps[i].wear = Math.min(1, Math.max(0, num(a.wear, 0))); this.apps[i].broken = !!a.broken; this.apps[i].cook = []; } });
    if (Array.isArray(s.tables)) s.tables.forEach((t, i) => { if (this.tables[i]) this.setTable(i, okId(t)); }); { /* 12/14: chairs per table. Old saves had ONE cafe-wide chair style: every table gets it. */ const legacy = s.chair && EQUIP[s.chair] && EQUIP[s.chair].kind === 'chair' ? s.chair : 'chair_wood'; this.tables.forEach((t, i) => { const c = Array.isArray(s.tableChairs) ? s.tableChairs[i] : null; t.chair = c && EQUIP[c] && EQUIP[c].kind === 'chair' ? c : legacy; }); } if (Array.isArray(s.cans)) s.cans.forEach((t, i) => { if (this.cans[i]) this.cans[i].type = okId(t); }); if (Array.isArray(s.decor)) s.decor.forEach((t, i) => { if (this.decor[i]) this.decor[i].type = okId(t); });
    const wageOld = num(s.wageV, 1) < WAGE_V; /* 12/13: one-time x0.75 wage cut for old saves; the flag wageV is saved from now on */ this.workers = []; if (Array.isArray(s.workers)) for (let w of s.workers) { if (!ROLES[w.role] || !w.look) continue; if (wageOld) w = { ...w, wage: Math.max(1, Math.round(num(w.wage, ROLES[w.role].wage) * WAGE_K)) }; const a = this.makeActor('worker', w); a.id = w.id || this.id(); a.uniform = w.uniform; a.hireDay = (typeof w.hireDay === 'number' && isFinite(w.hireDay)) ? w.hireDay : null; a.x = LAYOUT.doorX; a.z = 4.8; a.breakAt = DAY_START + 200; this.workers.push(a); this.uid = Math.max(this.uid, (a.id | 0) + 1); }
    if (Array.isArray(s.regulars)) s.regulars.forEach((r, i) => { if (this.regulars[i]) { this.regulars[i].loyalty = num(r.loyalty, 40); this.regulars[i].lost = num(r.lost, 0); this.regulars[i].visits = num(r.visits, 0); } });
    if (s.settings) Object.assign(this.settings, s.settings); if (Array.isArray(s.reviews)) this.reviews = s.reviews.filter(r => r && r.text).slice(0, 12); this.inspectorDay = num(s.inspectorDay, 0); this.loadRep(s.history); this.wom = Math.min(1.25, Math.max(1.0, num(s.wom, 1.0))); for (const a of this.workers) if (a.hireDay == null) { /* old save: earliest filed day this person appears in */ const d = this.rep.days.find(x => (x.crew || []).some(c => c.n === a.name && c.r === a.role)); a.hireDay = d ? d.day : this.day; }
    if (!this.apps.some(a => a.type && ['fryer', 'grill', 'stove', 'oven'].includes(EQUIP[a.type].kind))) { const f = this.apps.find(a => !a.type); if (f) f.type = 'grill_flat'; }
    if (!this.apps.some(a => a.type && EQUIP[a.type].kind === 'coffee')) { const f = this.apps.find(a => !a.type && a.minLot <= this.lot); if (f) f.type = 'coffee_drip'; }
    if (!this.tables.some(t => t.type && t.minLot <= this.lot)) this.setTable(0, 'table_2');
    this.newDay();
    if (s.demandVariation >= 0.96 && s.demandVariation <= 1.04) this.demandVariation = num(s.demandVariation, this.demandVariation);
    if (s.currentSupplyUsed) for (const k of Object.keys(SUPPLIES)) this.stats.supplyUsed[k] = Math.max(0, num(s.currentSupplyUsed[k], 0));
    this.phase = 'prep'; this.rebuildNav();
  };
}
