// View: turns sim state into moving people, food, trays, mess, steam and fire; owns camera and floating tags.
import * as THREE from 'three';
import { makePerson, animatePerson } from './people.js';
import { foodModel, tintFood, plate, buildTray, buildCar, mat, rbox } from './models.js';
import { contactShadow, stainTex, puffTex, signTex, paint } from './tex.js';
import { LAYOUT, RECIPES, EQUIP, ROLE_COLORS, ROLES } from './data.js';
import { get as asset, has as hasAsset } from './assets.js';

const WORK = new Set(['load', 'take', 'maintain', 'repair', 'prep', 'wash', 'order', 'vorder', 'driveorder', 'place', 'pickup', 'discard', 'fetchbox', 'shelve', 'serve', 'handout', 'dump', 'drop', 'clear', 'emptycan', 'throw', 'extinguish']);
const APP_TOP = { fryer: 1.12, grill: 0.97, stove: 1.0, oven: 1.0, coffee: 0.97, blender: 1.05 };

const disposeTree = (o) => { o.traverse(m => { if (m.geometry && !m.geometry.userData.keep && m.geometry.dispose) m.geometry.dispose(); }); };
export class View {
  constructor(world, sim, camera, tagsEl) {
    this.w = world; this.sim = sim; this.cam = camera; this.scene = world.scene; this.tagsEl = tagsEl; this.people = new Map(); this.foods = new Map(); this.trays = new Map(); this.carried = new Map();
    this.cars = new Map(); this.spills = new Map(); this.fires = new Map(); this.apItems = new Map(); this.mess = new Map(); this.tags = new Map(); this.camTarget = new THREE.Vector3(0, 0, 0); this.t = 0; this.parts = []; this.iconCache = {};
    this.marker = this.makeMarker(); this.scene.add(this.marker); this.dishes = this.makeDishes(); this.boxGroup = new THREE.Group(); this.scene.add(this.boxGroup); this.camDist = 11.5; this.camPitch = 46 * Math.PI / 180; this.shake = 0;
    this.fireLight = new THREE.PointLight(0xff7a2a, 0, 7, 2); this.scene.add(this.fireLight); this.steam = this.makeSteam();
    this.tmp = new THREE.Vector3(); this.bubbleTex = null; this.peds = [];
  }
  makeMarker() { const g = new THREE.Group(); const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.42, 36), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, depthTest: false, toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10; g.add(ring); const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 3), new THREE.MeshBasicMaterial({ color: 0xffe08a, depthTest: false, toneMapped: false })); arrow.rotation.x = Math.PI; arrow.position.y = 0.55; arrow.renderOrder = 10; g.add(arrow); g.visible = false; g.userData.arrow = arrow; return g; }
  makeDishes() { const g = new THREE.Group(); const mk = (c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 24), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.15, clearcoat: 0.5 })); m.castShadow = true; return m; }; g.clean = new THREE.Group(); g.dirty = new THREE.Group(); g.add(g.clean, g.dirty); this.scene.add(g); g.mkClean = () => mk(0xf4f1ea); g.mkDirty = () => mk(0xd2c7b0); return g; }
  makeSteam() { const N = 60; const sp = []; for (let i = 0; i < N; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, opacity: 0, depthWrite: false, color: 0xffffff })); s.visible = false; s.userData = { life: 0, max: 1, v: 0, kind: 'steam' }; this.scene.add(s); sp.push(s); } return { sp, i: 0, acc: 0 }; }
  puff(x, y, z, kind = 'steam') {
    if (this.sim.settings.reduced) return; const s = this.steam.sp[this.steam.i++ % this.steam.sp.length]; s.position.set(x + (Math.random() - 0.5) * 0.08, y, z + (Math.random() - 0.5) * 0.08); s.userData.life = 0; s.userData.max = kind === 'smoke' ? 1.8 : 1.3; s.userData.kind = kind; s.userData.v = 0.45 + Math.random() * 0.25; s.material.color.set(kind === 'smoke' ? 0x2a2a2a : 0xffffff); s.visible = true; s.scale.setScalar(0.14); }
  // ---------- icons (rendered from the real 3D food models) ----------
  renderObject(renderer, envTex, m, size = 128, rotY = 0.55) {
    if (!this._ic) { const rt = new THREE.WebGLRenderTarget(size, size, { samples: 4 }); const sc = new THREE.Scene(); sc.environment = envTex; sc.environmentIntensity = 0.9; const cam = new THREE.PerspectiveCamera(26, 1, 0.05, 40); const dl = new THREE.DirectionalLight(0xffffff, 2.4); dl.position.set(-1, 2, 2.5); sc.add(dl); sc.add(new THREE.HemisphereLight(0xffffff, 0xbba58a, 0.9)); this._ic = { rt, sc, cam, size, cv: document.createElement('canvas'), buf: new Uint8Array(size * size * 4) }; this._ic.cv.width = this._ic.cv.height = size; }
    const { rt, sc, cam, cv, buf } = this._ic; const S = this._ic.size; const ctx = cv.getContext('2d');
    const g = new THREE.Group(); g.add(m); m.rotation.y = rotY; m.traverse(o => { if (o.userData && o.userData.noShadow) o.visible = false; });
    const box = new THREE.Box3().setFromObject(g); const c = box.getCenter(new THREE.Vector3()); const sz = box.getSize(new THREE.Vector3()); m.position.sub(c); const R = Math.max(sz.x, sz.y, sz.z) * 0.62 + 0.001; cam.position.set(0, R * 1.0, R * 2.2).setLength(R * 3.7); cam.lookAt(0, -sz.y * 0.05, 0); sc.add(g);
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, S, S, buf); renderer.setRenderTarget(null); sc.remove(g);
    const id = ctx.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const si = ((S - 1 - y) * S + x) * 4, di = (y * S + x) * 4; id.data[di] = buf[si]; id.data[di + 1] = buf[si + 1]; id.data[di + 2] = buf[si + 2]; id.data[di + 3] = buf[si + 3]; } ctx.putImageData(id, 0, 0); return cv.toDataURL('image/png');
  }
  renderIcons(renderer, envTex) { const out = {}; for (const rec of Object.keys(RECIPES)) out[rec] = this.renderObject(renderer, envTex, foodModel(rec), 96, 0.5); this.iconCache = out; return out; }
  icon(rec) { return this.iconCache[rec] || ''; }
  // ---------- people ----------
  personFor(a, key) {
    let p = this.people.get(key); if (p) return p; const look = { ...a.look };
    if (a.kind === 'worker') { look.apron = ROLE_COLORS[a.role] || '#555'; }
    if (a.kind === 'player') { look.apron = '#3f5a44'; }
    const obj = makePerson(look); this.scene.add(obj); const sh = contactShadow(0.9, 0.9, 0.7); obj.add(sh); p = { obj, key, carryKey: '', carryObj: null, t: Math.random() * 10 }; this.people.set(key, p); return p;
  }
  syncPeds(dt) {
    if (!this.peds.length) { const looks = [{ sex: 'f', skin: 'young_asian_female', top: 'female_elegantsuit01', topTint: '#6c8fb0', hair: 'ponytail01', hairTint: 'black' }, { sex: 'm', skin: 'middleage_caucasian_male', top: 'male_casualsuit03', hair: 'short04', hairTint: 'brown' }, { sex: 'f', skin: 'young_african_female', top: 'female_sportsuit01', topTint: '#d4a13a', hair: 'braid01', hairTint: 'black' }, { sex: 'm', skin: 'old_caucasian_male', top: 'male_elegantsuit01', topTint: '#9aa6b8', hair: 'short04', hairTint: 'grey' }];
      looks.forEach((l, i) => { const o = makePerson({ ...l, height: l.sex === 'm' ? 1.76 : 1.64 }); o.add(contactShadow(0.9, 0.9, 0.6)); this.scene.add(o); this.peds.push({ o, x: -13 + i * 7, dir: i % 2 ? -1 : 1, z: 4.5 + (i % 2) * 0.8, v: 1.0 + i * 0.12, t: Math.random() * 9 }); }); }
    for (const p of this.peds) { p.x += p.dir * p.v * dt; if (p.x > 15) p.dir = -1; if (p.x < -15) p.dir = 1; p.t += dt; p.o.position.set(p.x, 0, p.z); p.o.rotation.y = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2; animatePerson(p.o, { speed: p.v * 1.3, t: p.t }, dt); }
  }
  syncPeople(dt) {
    const sim = this.sim; const seen = new Set(); const list = [sim.player, ...sim.workers, ...sim.customers.filter(c => c.state !== 'gone')];
    for (const a of list) {
      const key = a.kind === 'player' ? 'P' : a.kind === 'worker' ? 'W' + a.id : 'C' + a.id; seen.add(key); const p = this.personFor(a, key); const o = p.obj; p.t += dt;
      o.position.set(a.x, 0, a.z); o.rotation.y = a.ang;
      const st = { speed: a.speed || 0, t: p.t };
      const cust = a.kind !== 'player' && a.kind !== 'worker'; const seated = cust && a.sat && ['seated', 'eating', 'vipseated', 'toseat'].includes(a.state) && a.state !== 'toseat';
      if (seated) { st.sit = true; st.eat = a.state === 'eating'; o.position.y = 0.0; o.position.z = a.z - Math.sin(0) * 0; const sx = a.seat ? a.seat.x : a.x, sz = a.seat ? a.seat.z : a.z; o.position.x = sx; o.position.z = sz; o.rotation.y = a.seat ? a.seat.ang : a.ang; }
      const act = a.busy && a.busy.act; if (act) { if (WORK.has(act.type)) st.work = true; if (act.type === 'wipe' || act.type === 'mop') st.wipe = true; if (act.type === 'greet' || act.type === 'seat') st.wave = true; }
      if (a.carry) st.carry = true; if (cust && a.kind === 'inspector') st.carry = false;
      if (a.onBreak > 0 && !a.path.length) st.sit = false;
      animatePerson(o, st, dt);
      if (a.carry) this.syncCarry(p, a); else if (p.carryObj) { o.remove(p.carryObj); p.carryObj = null; p.carryKey = ''; }
      if (a.kind === 'worker') this.setTag('w' + a.id, a.x, 2.05, a.z, `<span class="wtag" style="--c:${ROLE_COLORS[a.role]}"><i></i>${a.name.split(' ')[0]}<b>Lv${a.lvl}</b></span>`, 'wt');
      if (a.kind === 'player') this.setTag('p', a.x, 2.0, a.z, `<span class="wtag you"><i></i>You</span>`, 'wt');
      if (cust && a.kind !== 'inspector') this.custTag(a);
      if (a.kind === 'inspector') this.setTag('c' + a.id, a.x, 2.05, a.z, `<span class="wtag insp"><i></i>Inspector</span>`, 'wt');
    }
    for (const [k, p] of this.people) if (!seen.has(k)) { this.scene.remove(p.obj); disposeTree(p.obj); p.obj.traverse(o => { if (o.material && o.isSkinnedMesh && o.skeleton) o.skeleton.dispose && o.skeleton.dispose(); }); this.people.delete(k); this.dropTag(k.startsWith('C') ? 'c' + k.slice(1) : k.startsWith('W') ? 'w' + k.slice(1) : 'p'); }
  }
  syncCarry(p, a) {
    const c = a.carry; const key = c.t + (c.t === 'food' ? c.items.map(i => i.i.r + i.i.q).join(',') : c.t === 'bus' ? c.dishes + ':' + c.trash : c.cat || ''); if (key === p.carryKey) return; p.carryKey = key; if (p.carryObj) p.obj.remove(p.carryObj); const g = new THREE.Group();
    if (c.t === 'food') { const t = buildTray(); g.add(t); c.items.forEach((it, i) => { const f = foodModel(it.i.r); tintFood(f, it.i.q); const n = c.items.length; f.position.set((i - (n - 1) / 2) * 0.17, 0.02, 0); f.scale.setScalar(0.8); g.add(f); }); g.position.set(0, 1.02, 0.42); }
    else if (c.t === 'bus') { const tub = rbox(0.4, 0.14, 0.3, 0.03, paint(0x6c7a86, { rough: 0.6 })); tub.position.y = 0.07; g.add(tub); for (let i = 0; i < Math.min(5, c.dishes); i++) { const pl = plate(0.12); pl.position.set(-0.08 + i * 0.03, 0.14 + i * 0.012, 0); g.add(pl); } if (c.trash) { const tr = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), paint(0xcdbfa2, { rough: 0.9 })); tr.position.set(0.12, 0.17, 0); g.add(tr); } g.position.set(0, 0.98, 0.4); }
    else if (c.t === 'bag') { if (hasAsset('trashbag')) { const b = asset('trashbag'); b.scale.setScalar(1.1); g.add(b); } g.position.set(0.28, 0.55, 0.12); }
    else if (c.t === 'box') { if (hasAsset('box')) { const b = asset('box'); g.add(b); } g.position.set(0, 0.96, 0.42); }
    p.obj.add(g); p.carryObj = g;
  }
  custTag(c) {
    const sim = this.sim; let html = ''; const vis = ['queue', 'greet', 'seated', 'vipseated', 'pickup', 'topick'].includes(c.state) || c.state === 'eating'; if (!vis) { this.dropTag('c' + c.id); return; }
    const frac = Math.max(0, Math.min(1, c.pat / c.patMax)); const col = frac > 0.55 ? '#6cc070' : frac > 0.28 ? '#f0c05a' : '#e8604c';
    let ic = ''; if (c.order) ic = c.order.items.filter(i => i.st !== 'void' && i.st !== 'served').map(i => `<img src="${this.icon(i.r)}" class="${i.st}">`).join(''); else if (c.state === 'greet' && c.kind === 'vip') ic = '<span class="vipb">VIP</span>'; else if (c.kind === 'regular') ic = `<img src="${this.icon(c.reg.usual)}" class="regi">`;
    if (c.state === 'eating') { this.setTag('c' + c.id, c.x, 2.0, c.z, `<span class="bub ok">${c.reg ? '<b>' + c.reg.name + '</b>' : ''}</span>`, 'bub'); return; }
    html = `<span class="bub">${c.reg ? '<b>' + c.reg.name + '</b>' : ''}<span class="ics">${ic}</span><span class="pat"><i style="width:${frac * 100}%;background:${col}"></i></span></span>`;
    this.setTag('c' + c.id, c.x, 2.05, c.z, html, 'bub');
  }
  // ---------- tags ----------
  setTag(key, x, y, z, html, cls = '') { let t = this.tags.get(key); if (!t) { const el = document.createElement('div'); el.className = 'tag ' + cls; this.tagsEl.appendChild(el); t = { el, html: '', used: true }; this.tags.set(key, t); } t.used = true; t.x = x; t.y = y; t.z = z; if (t.html !== html) { t.html = html; t.el.innerHTML = html; } }
  dropTag(key) { const t = this.tags.get(key); if (t) { t.el.remove(); this.tags.delete(key); } }
  projectTags(w, h) { for (const [k, t] of this.tags) { if (!t.used) { t.el.remove(); this.tags.delete(k); continue; } t.used = false; this.tmp.set(t.x, t.y, t.z).project(this.cam); const vis = this.tmp.z < 1 && Math.abs(this.tmp.x) < 1.2 && Math.abs(this.tmp.y) < 1.2; t.el.style.display = vis ? '' : 'none'; if (vis) t.el.style.transform = `translate(${((this.tmp.x + 1) / 2 * w).toFixed(1)}px,${((1 - this.tmp.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`; } }
  // ---------- items, mess ----------
  syncItems(dt) {
    const sim = this.sim; const hw = sim.halfW; this.t += dt;
    // appliance contents + progress
    const used = new Set();
    for (const a of sim.apps) {
      if (!a.type || a.minLot > sim.lot) continue; const e = EQUIP[a.type]; if (!e.cap) { continue; }
      a.cook.forEach((s, i) => { const key = a.id + ':' + s.o.id + ':' + s.item.r + i; used.add(key); let m = this.apItems.get(key); const f = s.p / s.total; const q = f >= 1 + e.forgive ? 'burnt' : f >= 1 ? 'good' : 'under'; if (!m) { const g = new THREE.Group(); const fm = foodModel(s.item.r); g.add(fm); g.userData.fm = fm; g.userData.q = ''; this.scene.add(g); m = g; this.apItems.set(key, m); }
        if (m.userData.q !== q) { m.userData.q = q; tintFood(m.userData.fm, q); }
        const slotW = 0.8 / Math.max(1, e.cap); const cols = Math.min(e.cap, 2); const col = i % cols, row = Math.floor(i / cols); const px = a.x + (cols === 1 ? 0 : (col - 0.5) * 0.42), pz = -4.55 + 0.05 + (row ? -0.2 : (cols > 1 ? 0.08 : 0.08)); m.position.set(px, APP_TOP[e.kind] || 1.0, pz); m.scale.setScalar(e.kind === 'coffee' || e.kind === 'blender' ? 0.9 : 0.75);
        const col2 = f >= 1 + e.forgive ? '#e8604c' : f >= 1 ? '#6cc070' : '#f0c05a'; const prog = Math.min(1, f);
        this.setTag('ap' + key, px, 1.55 + row * 0.12, pz, `<span class="prog" style="--p:${(prog * 100).toFixed(0)};--c:${col2}"><img src="${this.icon(s.item.r)}"></span>`, 'prog');
        if (f >= 1 + e.forgive && Math.random() < dt * 4) this.puff(px, 1.1, pz, 'smoke'); else if ((e.kind === 'fryer' || e.kind === 'grill') && Math.random() < dt * 3) this.puff(px, 1.15, pz, 'steam'); else if (e.kind === 'coffee' && Math.random() < dt * 3) this.puff(px, 1.05, pz + 0.1, 'steam'); });
      if (a.broken) this.setTag('br' + a.id, a.x, 1.7, -4.4, `<span class="warn">Broken</span>`, 'warn'); else this.dropTag('br' + a.id);
      if (!a.cook.length && a.wear > 0.65) this.setTag('wr' + a.id, a.x, 1.7, -4.4, `<span class="warn">${a.wear > 0.8 ? 'Fire risk' : 'Dirty'}</span>`, 'warn'); else if (a.cook.length || a.wear <= 0.65) this.dropTag('wr' + a.id);
    }
    for (const [k, m] of this.apItems) if (!used.has(k)) { this.scene.remove(m); disposeTree(m); this.apItems.delete(k); this.dropTag('ap' + k); }
    // trays on the counter
    const trayOrders = sim.orders.filter(o => !o.void && o.items.some(i => i.st === 'placed')); const tu = new Set();
    trayOrders.forEach((o, idx) => { tu.add(o.id); const placed = o.items.filter(i => i.st === 'placed'); const key = o.id + ':' + placed.map(i => i.r).join(','); let t = this.trays.get(o.id); if (!t || t.key !== key) { if (t) { this.scene.remove(t.g); disposeTree(t.g); } const g = new THREE.Group(); g.add(buildTray()); placed.forEach((it, i) => { const f = foodModel(it.r); f.position.set((i - (placed.length - 1) / 2) * 0.17, 0.02, 0); f.scale.setScalar(0.8); g.add(f); }); this.scene.add(g); t = { g, key }; this.trays.set(o.id, t); }
      const x = LAYOUT.trayX[idx % LAYOUT.trayX.length]; t.g.position.set(x, 0.95, LAYOUT.counterZ + 0.05); const lab = o.togo ? (o.drive ? 'Drive' : 'To-go') : 'Table ' + (o.table ? Number(o.table.id.slice(1)) + 1 : '?'); this.setTag('tr' + o.id, x, 1.5, LAYOUT.counterZ, `<span class="ticket ${o.ready ? 'rdy' : ''}">${lab}</span>`, 'tick'); });
    for (const [k, t] of this.trays) if (!tu.has(k)) { this.scene.remove(t.g); disposeTree(t.g); this.trays.delete(k); this.dropTag('tr' + k); }
    // food at tables
    const fu = new Set();
    for (const t of sim.tables) { for (const s of t.seats) { const c = s.c; if (!c || !c.order) continue; const served = c.order.items.filter(i => i.st === 'served'); if (!served.length || c.state !== 'eating') continue; fu.add(c.id); const key = c.id + served.map(i => i.r).join(','); let f = this.foods.get(c.id); if (!f || f.key !== key) { if (f) { this.scene.remove(f.g); disposeTree(f.g); } const g = new THREE.Group(); served.forEach((it, i) => { const fm = foodModel(it.r); fm.position.set((i - (served.length - 1) / 2) * 0.22, 0, 0); tintFood(fm, it.q); g.add(fm); }); this.scene.add(g); f = { g, key }; this.foods.set(c.id, f); }
        const tx = t.x + (s.x - t.x) * 0.45, tz = t.z + (s.z - t.z) * 0.45; f.g.position.set(tx, t.type === 'table_vip' ? 0.69 : 0.765, tz); f.g.rotation.y = Math.abs(Math.sin(s.ang)) > 0.5 ? Math.PI / 2 : 0; } }
    for (const [k, f] of this.foods) if (!fu.has(k)) { this.scene.remove(f.g); disposeTree(f.g); this.foods.delete(k); }
    // table mess
    for (const t of sim.activeTables()) { const key = t.mess.dishes + ':' + t.mess.trash + ':' + t.mess.crumb; let m = this.mess.get(t.id); if (!m || m.key !== key) { if (m) { this.scene.remove(m.g); disposeTree(m.g); } const g = new THREE.Group(); const top = t.type === 'table_vip' ? 0.665 : 0.765; for (let i = 0; i < Math.min(4, t.mess.dishes); i++) { const s = t.seats[i % t.seats.length]; const pl = plate(0.11); pl.position.set(t.x + (s.x - t.x) * 0.4, top, t.z + (s.z - t.z) * 0.4); g.add(pl); const cr = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), paint(0x6b4a2a, { rough: 0.6 })); cr.rotation.x = -Math.PI / 2; cr.position.set(pl.position.x + 0.03, top + 0.012, pl.position.z); g.add(cr); } if (t.mess.trash) for (let i = 0; i < Math.min(3, t.mess.trash + 1); i++) { const tr = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), paint(0xd9d0bd, { rough: 0.95 })); tr.position.set(t.x + (i - 1) * 0.12, top + 0.035, t.z + 0.08 * (i % 2)); tr.rotation.set(i, i * 2, 0); g.add(tr); }
        if (t.mess.crumb) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: stainTex(5 + t.i, '90,62,34'), transparent: true, opacity: 0.7, depthWrite: false })); st.rotation.x = -Math.PI / 2; st.position.set(t.x, top + 0.003, t.z); g.add(st); }
        g.traverse(o => { if (o.isMesh) o.castShadow = true; }); this.scene.add(g); m = { g, key }; this.mess.set(t.id, m); }
      if (m && !m.g.parent) this.scene.add(m.g); }
    for (const [k, m] of this.mess) { const t = sim.tables.find(x => x.id === k); if (!t || !t.type || t.minLot > sim.lot) { this.scene.remove(m.g); disposeTree(m.g); this.mess.delete(k); } }
    // spills
    const su = new Set(); for (const s of sim.spills) { su.add(s.id); if (!this.spills.has(s.id)) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s.kind === 'mud' ? 0.7 : 0.9, s.kind === 'mud' ? 0.7 : 0.9), new THREE.MeshStandardMaterial({ map: stainTex(s.id, s.kind === 'mud' ? '70,52,34' : '90,50,20'), transparent: true, opacity: 0.95, depthWrite: false, roughness: s.kind === 'mud' ? 0.8 : 0.05, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.rotation.z = s.id * 1.7; m.position.set(s.x, 0.013, s.z); this.scene.add(m); this.spills.set(s.id, m); } }
    for (const [k, m] of this.spills) if (!su.has(k)) { this.scene.remove(m); disposeTree(m); m.material.dispose(); this.spills.delete(k); }
    // fires
    const fuu = new Set(); let fl = 0; for (const f of sim.fires) { fuu.add(f.id); let m = this.fires.get(f.id); if (!m) { m = new THREE.Group(); for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: i % 3 === 0 ? 0xffe27a : i % 3 === 1 ? 0xff8a2a : 0xd8400f, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set((i - 2.5) * 0.14, 1.2 + (i % 3) * 0.16, 0.05 * i); m.add(s); } this.scene.add(m); this.fires.set(f.id, m); } m.position.set(f.a.x, 0, -4.4); m.children.forEach((s, i) => { const k = 0.75 + 0.35 * Math.sin(this.t * 13 + i * 2.1) + f.t * 0.05; s.scale.set(0.8 * k, 1.5 * k, 1); s.position.y = 1.2 + (i % 3) * 0.16 + 0.12 * Math.abs(Math.sin(this.t * 9 + i)); }); fl = 1; this.setTag('fire' + f.id, f.a.x, 1.95, -4.2, `<span class="warn big">FIRE!</span>`, 'warn'); if (Math.random() < dt * 8) this.puff(f.a.x, 1.5, -4.4, 'smoke'); this.fireLight.position.set(f.a.x, 1.6, -4.0); }
    for (const [k, m] of this.fires) if (!fuu.has(k)) { this.scene.remove(m); this.fires.delete(k); this.dropTag('fire' + k); } this.fireLight.intensity = fl ? 34 + 14 * Math.sin(this.t * 20) : 0; document.body.classList.toggle('fire', !!fl);
    // sink dishes
    const sd = this.dishes; const nC = Math.min(26, sim.sink.clean), nD = Math.min(26, sim.sink.dirty);
    while (sd.clean.children.length < nC) { const p = sd.mkClean(); p.position.y = 0.007 + sd.clean.children.length * 0.0125; sd.clean.add(p); } while (sd.clean.children.length > nC) sd.clean.remove(sd.clean.children[sd.clean.children.length - 1]);
    while (sd.dirty.children.length < nD) { const p = sd.mkDirty(); p.position.y = 0.007 + sd.dirty.children.length * 0.0135; p.position.x = (sd.dirty.children.length % 3) * 0.01; sd.dirty.add(p); } while (sd.dirty.children.length > nD) sd.dirty.remove(sd.dirty.children[sd.dirty.children.length - 1]);
    sd.clean.position.set(LAYOUT.sinkX + 0.78, 0.93, -4.6); sd.dirty.position.set(LAYOUT.sinkX - 0.5, 0.93, -4.45); sd.position.set(0, 0, 0);
    // delivery boxes
    while (this.boxGroup.children.length < Math.min(6, sim.boxes.length) && hasAsset('box')) { const b = asset('box'); const i = this.boxGroup.children.length; /* 12/13 fix (Jaron's report): rows were spaced 0.5 apart but a crate is only ~0.34 tall, so upper crates floated in the air at odd angles. Stack tight (row height = crate height), square-on, tiny jitter. */ const bh = (b.userData.size && b.userData.size.y) || 0.345; b.position.set(-hw + 0.75 + (i % 2) * 0.6, Math.floor(i / 2) * bh, -3.55); b.rotation.y = ((i * 7) % 5 - 2) * 0.03; this.boxGroup.add(b); } while (this.boxGroup.children.length > Math.min(6, sim.boxes.length)) this.boxGroup.remove(this.boxGroup.children[this.boxGroup.children.length - 1]);
    // cars
    const cu = new Set(); for (const c of sim.cars) { cu.add(c.id); let m = this.cars.get(c.id); if (!m) { m = buildCar(c.color); m.rotation.y = Math.PI; this.scene.add(m); this.cars.set(c.id, m); } m.position.set(hw + 2.6, 0, c.z); if (c.spot === 0 && !c.moving) { this.setTag('car' + c.id, hw + 2.6, 2.1, c.z, `<span class="bub"><span class="ics">${c.order ? c.order.items.filter(i => i.st !== 'served' && i.st !== 'void').map(i => `<img src="${this.icon(i.r)}" class="${i.st}">`).join('') : '<span class="vipb">ORDER?</span>'}</span><span class="pat"><i style="width:${Math.max(0, c.pat / 90) * 100}%;background:#e0b050"></i></span></span>`, 'bub'); } else this.dropTag('car' + c.id); }
    for (const [k, m] of this.cars) if (!cu.has(k)) { this.scene.remove(m); disposeTree(m); this.cars.delete(k); this.dropTag('car' + k); }
    // steam particles
    for (const s of this.steam.sp) { if (!s.visible) continue; const u = s.userData; u.life += dt; if (u.life >= u.max) { s.visible = false; continue; } const k = u.life / u.max; s.position.y += dt * u.v; s.scale.setScalar(0.14 + k * (u.kind === 'smoke' ? 0.55 : 0.4)); s.material.opacity = (u.kind === 'smoke' ? 0.55 : 0.35) * (1 - k) * Math.min(1, u.life * 6); }
  }
  // ---------- action marker ----------
  setMarker(act) { if (!act) { this.marker.visible = false; return; } this.marker.visible = true; this.marker.position.set(act.face.x, 0.03, act.face.z); this.marker.userData.arrow.position.y = 0.6 + Math.sin(this.t * 5) * 0.06; const r = act.blocked ? 0xe8604c : 0xffe08a; this.marker.children.forEach(c => c.material.color.setHex(r)); }
  // ---------- camera ----------
  updateCamera(dt, aspect, snap, W, H) {
    if (this.override) { const o = this.override; this.cam.position.set(o.x, o.y, o.z); this.cam.lookAt(o.tx, o.ty, o.tz); return; }
    const sim = this.sim; const p = sim.player; const hw = sim.halfW; const portrait = aspect < 1;
    if (portrait && W && H) return this.portraitCamera(dt, snap, W, H);
    this.portraitOn = false;
    const span = portrait ? 8.5 : 16.4; /* landscape 14.8 -> 16.4: zoomed out a bit (Jaron 12/13) */ const tanH = Math.tan(THREE.MathUtils.degToRad(this.cam.fov / 2)) * aspect; let dist = Math.max(8, span / (2 * tanH));
    const lim = Math.max(0, hw + (sim.lot >= 3 ? 4.6 : 1.2) - span / 2); let tx = Math.max(-lim, Math.min(lim, p.x * 0.9)); let tz = Math.max(-0.9, Math.min(2.0, p.z * 0.5 + 0.35)); if (portrait) { tz = Math.max(-2.2, Math.min(2.4, p.z * 0.8)); }
    const k = snap ? 1 : 1 - Math.pow(0.0015, dt); this.camTarget.x += (tx - this.camTarget.x) * k; this.camTarget.z += (tz - this.camTarget.z) * k; this.camDist += (dist - this.camDist) * (snap ? 1 : 0.08);
    const pit = this.camPitch; this.cam.position.set(this.camTarget.x, Math.sin(pit) * this.camDist, this.camTarget.z + Math.cos(pit) * this.camDist); this.cam.lookAt(this.camTarget.x, 0.4, this.camTarget.z);
  }
  // 12/13 fix pass 2 (Jaron, phone held upright: the cafe filled only the top half, empty street below, right side cut off):
  // in portrait the camera is steeper (looks more down at the room) and is zoomed until the cafe, from the top of the back wall to the front wall, exactly fills the strip
  // between the top bar and the bottom controls (a lens shift centres it in that strip). The cafe is wider than a phone is, so the view follows the player sideways, and
  // starts on the player at the door side; its edges stop at the real walls.
  portraitBand(W, H) {
    const now = performance.now(); if (this.band && this.band.W === W && this.band.H === H && now - this.band.t < 400) return this.band;
    const el = id => document.getElementById(id); let top = 0; for (const id of ['topl', 'topr']) { const e = el(id); if (e) top = Math.max(top, e.getBoundingClientRect().bottom); }
    let bot = H; for (const id of ['stick', 'actA', 'openBtn']) { const e = el(id); if (e && e.offsetParent !== null) { const r = e.getBoundingClientRect(); if (r.height > 0) bot = Math.min(bot, r.top); } }
    top = Math.max(top + 6, 60); bot = Math.max(top + 120, Math.min(bot - 6, H - 40)); this.band = { W, H, t: now, top, bot }; return this.band;
  }
  portraitCamera(dt, snap, W, H) {
    const sim = this.sim, p = sim.player, hw = sim.halfW, cam = this.cam; const band = this.portraitBand(W, H); const bandH = band.bot - band.top;
    const pit = THREE.MathUtils.degToRad(56); const tzc = -0.75; const tanV = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); const aspect = W / H;
    // zoom: project the top of the back wall and the foot of the front wall, scale the distance until they are bandH pixels apart
    cam.clearViewOffset(); let dist = this.portraitDist || 14; let k0 = null; const A = new THREE.Vector3(), B = new THREE.Vector3();
    for (let it = 0; it < 4; it++) { cam.position.set(this.camTarget.x, Math.sin(pit) * dist, tzc + Math.cos(pit) * dist); cam.lookAt(this.camTarget.x, 0.4, tzc); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      A.set(this.camTarget.x, 3.2, -5.0).project(cam); B.set(this.camTarget.x, 0, 3.7).project(cam); const ext = Math.abs(A.y - B.y) / 2 * H; dist *= ext / (bandH * 0.94); k0 = { A: A.y, B: B.y }; }
    // never zoom in past ~6 m of room width or out past ~11 m (the strip is then just not filled)
    const spanAt = d => 2 * d * tanV * aspect; dist = Math.max(6.0 / (2 * tanV * aspect), Math.min(11 / (2 * tanV * aspect), dist)); this.portraitDist = dist;
    const span = spanAt(dist); const lim = Math.max(0, hw + (sim.lot >= 3 ? 4.6 : 0.3) - span / 2);
    const tx = Math.max(-lim, Math.min(lim, p.x * 0.95)); const k = (snap || !this.portraitOn) ? 1 : 1 - Math.pow(0.0015, dt); this.portraitOn = true;
    this.camTarget.x += (tx - this.camTarget.x) * k; this.camTarget.z += (tzc - this.camTarget.z) * k; this.camDist += (dist - this.camDist) * (snap ? 1 : 0.1);
    cam.position.set(this.camTarget.x, Math.sin(pit) * this.camDist, this.camTarget.z + Math.cos(pit) * this.camDist); cam.lookAt(this.camTarget.x, 0.4, this.camTarget.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    // lens shift so the cafe's middle sits in the middle of the strip
    A.set(this.camTarget.x, 3.2, -5.0).project(cam); B.set(this.camTarget.x, 0, 3.7).project(cam); const midPx = (1 - (A.y + B.y) / 2) / 2 * H; const want = (band.top + band.bot) / 2; const shift = Math.round(want - midPx);
    if (Math.abs(shift) > 1) cam.setViewOffset(W, H, 0, -shift, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  }
  update(dt, aspect, w, h, snap = false) {
    this.tagsEl.classList.toggle('crowd', this.sim.customers.length > 9); this.syncPeople(dt); this.syncPeds(dt); this.syncItems(dt); this.updateCamera(dt, aspect, snap, w, h); this.cam.updateMatrixWorld(); this.projectTags(w, h);
  }
}
