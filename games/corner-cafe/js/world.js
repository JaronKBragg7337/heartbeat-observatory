// The 3D world: lights, sky, street, building shell, and the placed equipment (rebuilt from the sim's layout).
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/RGBELoader.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { pbr, tex, signTex, contactShadow, aoStrip, paint, canvas, puffTex, stainTex, antiTile, worldUV, metreUV } from './tex.js';
import { LAYOUT, EQUIP, SUPPLIES, SX } from './data.js';
import { get as asset, has as hasAsset } from './assets.js';
import { mat, rbox, buildEquip, buildSink, buildPantry, buildDumpster, buildExtinguisher, buildTable, buildChair, buildBin, buildDecor, buildCar } from './models.js';

const RV = (h) => h;
export class World {
  constructor(renderer, sim, opts = {}) {
    this.r = renderer; this.sim = sim; this.scene = new THREE.Scene(); this.q = opts.quality || 'high';
    this.shell = new THREE.Group(); this.placed = new THREE.Group(); this.fixed = new THREE.Group(); this.scene.add(this.shell, this.placed, this.fixed);
    this.placedKeys = {}; this.nodes = { apps: {}, tables: {}, cans: {}, decor: {}, seats: {} }; this.pickables = []; this.anim = []; this.lightBase = []; this.hour = 9; this.weather = 'sun';
  }
  async init() {
    const r = this.r; const sc = this.scene;
    // environment
    const pm = new THREE.PMREMGenerator(r);
    try { const hdr = await new RGBELoader().loadAsync('tex/sky.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping; this.skyTex = pm.fromEquirectangular(hdr).texture; this.envTex = pm.fromScene(new RoomEnvironment(), 0.03).texture; sc.environment = this.envTex; sc.background = hdr; sc.backgroundBlurriness = 0.02; hdr.dispose(); }
    catch (e) { console.warn('hdr failed', e); sc.background = new THREE.Color(0x9ec3e6); }
    sc.environmentIntensity = 0.7; sc.fog = new THREE.Fog(0xcfd9e6, 38, 90);
    // lights
    this.sun = new THREE.DirectionalLight(0xffe2b8, 3.2); this.sun.position.set(-9, 12, 9); this.sun.target.position.set(0, 0, -0.5); sc.add(this.sun, this.sun.target);
    const sh = this.sun.shadow; sh.mapSize.set(this.q === 'low' ? 1024 : 2048, this.q === 'low' ? 1024 : 2048); const c = sh.camera; c.left = -15; c.right = 15; c.top = 11; c.bottom = -11; c.near = 1; c.far = 45; sh.bias = -0.0004; sh.normalBias = 0.03; sh.radius = 3.5; this.sun.castShadow = true;
    this.hemi = new THREE.HemisphereLight(0xa9c3e0, 0x7a6450, 0.5); sc.add(this.hemi);
    this.lamps = []; const lp = [[-4.2 * SX, 2.5, 1.4], [3.6 * SX, 2.5, 1.4], [-2 * SX, 2.3, -3.4], [3 * SX, 2.3, -3.4]]; /* 12/13 fix pass 2: x stretched with the room */
    for (const p of lp) { const l = new THREE.PointLight(0xffb86b, 0, 11, 2); l.position.set(...p); sc.add(l); this.lamps.push(l); }
    this.buildGround(); this.buildNeighbors(); this.buildStreet(); this.buildFixtures();
    this.makeWeather(); this.rebuildShell(); this.syncPlaced(true);
  }
  // ---------- ground / street ----------
  buildGround() {
    const g = this.fixed; const sidew = pbr('concrete_floor_worn_001', { sx: 2.4, anti: true, roughness: 1, color: 0xd9d4cc }); this.matSidewalk = sidew;
    const side = new THREE.Mesh(metreUV(new THREE.PlaneGeometry(90, 5.0)), sidew); side.rotation.x = -Math.PI / 2; side.position.set(0, 0.0, 6.0); side.receiveShadow = true; g.add(side);
    const lotG = new THREE.Mesh(metreUV(new THREE.PlaneGeometry(90, 24)), pbr('concrete_floor_worn_001', { sx: 3, anti: true, roughness: 1, color: 0xb9b3aa })); lotG.rotation.x = -Math.PI / 2; lotG.position.set(0, -0.004, -9.5); lotG.receiveShadow = true; g.add(lotG);
    this.matRoad = pbr('asphalt_02', { sx: 2.4, roughness: 1, color: 0xdadada, normal: 0.6 }); const road = new THREE.Mesh(metreUV(new THREE.PlaneGeometry(90, 12)), this.matRoad); road.rotation.x = -Math.PI / 2; road.position.set(0, -0.02, 14.6); road.receiveShadow = true; g.add(road);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(90, 0.16, 0.3), paint(0xaaa59c, { rough: 0.9 })); curb.position.set(0, 0.05, 8.5); curb.receiveShadow = true; g.add(curb);
    // lane markings
    const mk = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.8 }); for (let x = -40; x < 40; x += 4) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.16), mk); d.rotation.x = -Math.PI / 2; d.position.set(x + 1, -0.012, 14.6); g.add(d); }
    this.driveLane = new THREE.Group(); g.add(this.driveLane);
  }
  buildNeighbors() {
    const g = this.fixed; const bm = pbr('red_brick_03', { sx: 2.2, roughness: 1, color: 0xd8c2b0 }); const pm = pbr('beige_wall_001', { sx: 2, roughness: 1, color: 0xcdbfa8 });
    const win = signTex(256, 256, (x, w, h) => { x.fillStyle = '#c9b9a6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { x.fillStyle = '#2b3b4a'; x.fillRect(24 + i * 112, 20 + j * 78, 84, 58); const gr = x.createLinearGradient(0, 20 + j * 78, 0, 78 + j * 78); gr.addColorStop(0, 'rgba(180,210,235,0.5)'); gr.addColorStop(1, 'rgba(20,30,40,0.1)'); x.fillStyle = gr; x.fillRect(24 + i * 112, 20 + j * 78, 84, 58); x.strokeStyle = '#ece6da'; x.lineWidth = 5; x.strokeRect(24 + i * 112, 20 + j * 78, 84, 58); } });
    win.wrapS = win.wrapT = THREE.RepeatWrapping;
    const spec = [[-17, 5.2, 9, 8, -8], [-26, 4.2, 9, 14, -4], [17.5, 6.4, 10, 9, -8], [27, 4.6, 9, 12, -4]];
    for (const [x, h, w, d, z] of spec) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h * 1.6, d), [bm, bm, bm, bm, bm, bm]); b.position.set(x, h * 0.8, z); b.castShadow = true; b.receiveShadow = true; g.add(b);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 1.4), new THREE.MeshStandardMaterial({ map: win.clone(), roughness: 0.6, color: 0xffffff })); f.material.map.repeat.set(w / 4, h * 1.4 / 3.4); f.material.map.needsUpdate = true; f.position.set(x, h * 0.75, z + d / 2 + 0.01); g.add(f);
    }
    // alley / buildings behind
    for (const x of [-12, 0, 12]) { const b = new THREE.Mesh(new THREE.BoxGeometry(11, 9, 6), pm); b.position.set(x, 4.5, -14); b.castShadow = true; b.receiveShadow = true; g.add(b); }
  }
  buildStreet() {
    const g = this.fixed; const lampsX = [-10.5, 10.5]; this.streetLamps = [];
    for (const x of lampsX) { if (hasAsset('streetlamp')) { const l = asset('streetlamp'); l.position.set(x, 0, 7.6); g.add(l); const pl = new THREE.PointLight(0xffd9a0, 0, 12, 2); pl.position.set(x, 4.2, 7.4); g.add(pl); this.streetLamps.push(pl); } }
    if (hasAsset('plant')) for (const x of [-3.4, 4.2]) { const p = asset('plant'); p.position.set(x, 0, 4.6); g.add(p); }
    // a bench-less simple sidewalk bollards row & trash? keep clean
    this.cars = new THREE.Group(); g.add(this.cars);
    const pass = [['#2f4a6b', -30, 1], ['#d7d3c8', 25, -1], ['#6b2f2f', -55, 1]]; this.passing = []; for (const [col, x, dir] of pass) { const c = buildCar(col); c.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; c.position.set(x, 0, dir > 0 ? 13.2 : 16.4); c.userData.dir = dir; this.cars.add(c); this.passing.push(c); }
  }
  buildFixtures() { // dumpster, extinguisher: positions depend on lot
    this.dump = buildDumpster(); this.fixed.add(this.dump); this.ext = buildExtinguisher(); this.fixed.add(this.ext);
  }
  // ---------- weather ----------
  makeWeather() {
    const N = this.q === 'low' ? 500 : 1100; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(N * 6); this.rainN = N;
    for (let i = 0; i < N; i++) { const x = (Math.random() - 0.5) * 34, y = Math.random() * 12, z = (Math.random() - 0.5) * 26 + 1; pos.set([x, y, z, x - 0.02, y + 0.55, z + 0.05], i * 6); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); this.rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xcfe0f0, transparent: true, opacity: 0.35 })); this.rain.visible = false; this.rain.frustumCulled = false; this.scene.add(this.rain);
  }
  // ---------- shell ----------
  clearGroup(g) { while (g.children.length) { const c = g.children.pop(); c.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); } }
  wallShape(x0, x1, h, holes) { const s = new THREE.Shape(); s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, h); s.lineTo(x0, h); s.lineTo(x0, 0); for (const [a, b, c, d] of holes) { const p = new THREE.Path(); p.moveTo(a, c); p.lineTo(a, d); p.lineTo(b, d); p.lineTo(b, c); p.lineTo(a, c); s.holes.push(p); } return s; }
  rebuildShell() {
    this.clearGroup(this.shell); const sim = this.sim; const hw = sim.halfW; const G = this.shell; const H = 3.4; const T = 0.28; const lot = sim.lot;
    const brick = pbr('red_brick_03', { sx: 2.0, roughness: 1, color: 0xe2c6b4 }); const plaster = pbr('beige_wall_001', { sx: 2.2, roughness: 1, color: 0xd9c6a6 }); const wood = pbr('dark_wood', { sx: 1.4, roughness: 1, color: 0xcdb39a }); const limestone = pbr('marble_01', { sx: 1.1, roughness: 1, color: 0xe8dfcf });
    this.mats = { brick, plaster, wood, limestone };
    // floors
    const parquet = pbr('herringbone_parquet', { sx: 1.7, anti: true, roughness: 1, normal: 0.9, color: 0xdfcaab, lift: 0.28, macro: 0.22 }); this.matParquet = parquet;
    const fl = new THREE.Mesh(metreUV(new THREE.PlaneGeometry(hw * 2, 5.3)), parquet); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.0, 0.85); fl.receiveShadow = true; G.add(fl);
    const tile = pbr('granite_tile', { sx: 1.3, roughness: 1, color: 0xe6e4e8, lift: 0.22, anti: true, macro: 0.06 }); const kt = new THREE.Mesh(metreUV(new THREE.PlaneGeometry(hw * 2, 3.2)), tile); kt.rotation.x = -Math.PI / 2; kt.position.set(0, 0.001, -3.4); kt.receiveShadow = true; G.add(kt);
    // grime decals
    const st = stainTex(3); for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: true })); d.rotation.x = -Math.PI / 2; d.rotation.z = i * 1.3; d.position.set(-hw + 2 + i * (hw * 2 - 4) / 4, 0.003, 0.4 + (i % 2) * 1.6); d.renderOrder = 1; d.material.opacity = 0.22; G.add(d); }
    // worn path from door to the register
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.2), new THREE.MeshBasicMaterial({ map: stainTex(8, '230,215,190'), transparent: true, opacity: 0.18, depthWrite: false })); wp.rotation.x = -Math.PI / 2; wp.position.set(1.0, 0.004, 1.1); wp.renderOrder = 1; 
    // back wall (brick + plaster overlay + backsplash + windows)
    const wins = [-3.9 * SX, -0.6 * SX, 2.7 * SX].filter(x => Math.abs(x) < hw - 1).concat(lot >= 1 ? [-7.0 * SX, 6.2 * SX] : []); /* 12/13 fix pass 2: x stretched */ const holes = wins.map(x => [x - 0.8, x + 0.8, 1.75, 2.85]);
    const bs = this.wallShape(-hw - T, hw + T, H, holes); const bg = new THREE.ExtrudeGeometry(bs, { depth: T, bevelEnabled: false }); const back = new THREE.Mesh(bg, brick); back.position.z = -5.0 - T; back.castShadow = true; back.receiveShadow = true; G.add(back);
    const ps = this.wallShape(-hw, hw, H, holes.map(h => [h[0], h[1], h[2], h[3]])); const pshape = new THREE.Shape(); pshape.moveTo(-hw, 1.5); pshape.lineTo(hw, 1.5); pshape.lineTo(hw, H); pshape.lineTo(-hw, H); pshape.lineTo(-hw, 1.5); for (const h of holes) { const p = new THREE.Path(); p.moveTo(h[0] - 0.06, h[2] - 0.06); p.lineTo(h[0] - 0.06, h[3] + 0.06); p.lineTo(h[1] + 0.06, h[3] + 0.06); p.lineTo(h[1] + 0.06, h[2] - 0.06); p.lineTo(h[0] - 0.06, h[2] - 0.06); pshape.holes.push(p); }
    const pg = new THREE.ExtrudeGeometry(pshape, { depth: 0.012, bevelEnabled: false }); const pl = new THREE.Mesh(pg, plaster); pl.position.z = -5.0; pl.receiveShadow = true; G.add(pl);
    const sp = new THREE.Mesh(metreUV(new THREE.PlaneGeometry(hw * 2, 0.62)), pbr('long_white_tiles', { sx: 0.8, roughness: 1, lift: 0.1 })); sp.position.set(0, 1.15, -4.985); sp.receiveShadow = true; G.add(sp);
    G.add(this.railMesh(hw * 2, 0.06, -4.97, 0.9)); G.add(this.railMesh(hw * 2, 0.07, -4.97, 1.5));
    for (const x of wins) G.add(this.windowFrame(x, 2.3, -5.0, 1.6, 1.1, 0));
    // shelves with jars / plates between windows
    for (const x of [-2.25 * SX, 1.05 * SX]) if (Math.abs(x) < hw - 0.6) G.add(this.shelf(x, 1.55, -4.88, 1.1));
    // menu / name plaque
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.62), new THREE.MeshStandardMaterial({ map: signTex(1024, 270, (x, w, h) => { x.fillStyle = '#23302a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a24a'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#f1e6c9'; x.font = '700 120px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Corner Cafe', w / 2, h / 2 + 6); }), roughness: 0.55 })); plaque.position.set(hw > 7 ? 5.4 * SX : 3.9 * SX, 2.5, -4.97); plaque.visible = false; G.add(plaque);
    // side walls
    const holesS = [[-0.5, 0.9, 1.0, 2.35], [1.8, 3.0, 1.0, 2.35]].map(h => h);
    for (const side of [-1, 1]) {
      const hh = [[-1.3, 0.1, 1.0, 2.4], [1.9, 3.1, 1.0, 2.4]]; if (side === -1) hh.push([-4.0, -2.7, 0.0, 2.15]); if (side === 1 && lot >= 3) hh.push([-3.95, -2.65, 0.95, 2.2]);
      const sh = this.wallShape(-5.3, 3.7, H, hh); const sg = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }); const w = new THREE.Mesh(sg, brick); w.rotation.y = -Math.PI / 2; w.position.x = side === -1 ? -hw : hw + T; w.castShadow = true; w.receiveShadow = true; G.add(w);
      // inner plaster upper band
      const wins2 = hh.filter(h => h[2] >= 0.9);
      for (const h of wins2) { const cz = (h[0] + h[1]) / 2; G.add(this.windowFrame(side * hw, (h[2] + h[3]) / 2, cz, h[1] - h[0], h[3] - h[2], Math.PI / 2 * -side)); }
    }
    // back door (open, leaning) on left wall
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 1.4), wood); doorFrame.visible = false; G.add(doorFrame);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 1.25), paint(0x445a4a, { rough: 0.5 })); leaf.position.set(-hw - 0.55, 1.05, -2.2); leaf.rotation.y = -1.1; leaf.castShadow = true; G.add(leaf);
    // drive-thru window sill
    if (lot >= 3) { const sill = rbox(0.5, 0.06, 1.4, 0.01, limestone); sill.position.set(hw + 0.1, 0.95, -3.3); G.add(sill); const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), mat('glass')); pane.rotation.y = -Math.PI / 2; pane.position.set(hw + 0.02, 1.55, -3.3); G.add(pane); const awn = rbox(1.3, 0.05, 1.8, 0.01, paint(0x7c2d2d, { rough: 0.7 })); awn.position.set(hw + 0.5, 2.35, -3.3); awn.rotation.z = -0.25; G.add(awn);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.45), new THREE.MeshStandardMaterial({ map: signTex(512, 160, (x, w, h) => { x.fillStyle = '#7c2d2d'; x.fillRect(0, 0, w, h); x.fillStyle = '#f3e7cf'; x.font = '700 78px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DRIVE-THRU', w / 2, h / 2 + 4); }) })); sign.rotation.y = Math.PI / 2; sign.position.set(hw + 0.04, 2.85, -3.3); G.add(sign); }
    // front wall: low brick base, posts, glass
    const fh = 0.7; const doorW = 1.3; const dx = LAYOUT.doorX;
    for (const [a, b] of [[-hw - T, dx - doorW / 2], [dx + doorW / 2, hw + T]]) { const len = b - a; const seg = new THREE.Mesh(worldUV(new THREE.BoxGeometry(len, fh, T), a * 1.0, 0), brick); seg.position.set((a + b) / 2, fh / 2, 3.5 + T / 2); seg.castShadow = true; seg.receiveShadow = true; G.add(seg);
      const cap = rbox(len + 0.04, 0.06, T + 0.08, 0.015, wood); cap.position.set((a + b) / 2, fh + 0.03, 3.5 + T / 2); cap.castShadow = true; G.add(cap);
      }
    // front door frame + OPEN sign
    for (const sx of [-1, 1]) { const jam = rbox(0.1, 0.05, 0.36, 0.01, wood); jam.position.set(dx + sx * doorW / 2, 0.72, 3.64); G.add(jam); }
    
    this.openSign = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshStandardMaterial({ map: signTex(256, 160, (x, w, h) => { x.fillStyle = '#1c1e22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8503a'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#ff6a4a'; x.font = '700 78px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('OPEN', w / 2, h / 2 + 4); }), emissive: 0xffffff, emissiveIntensity: 0.0 })); this.openSign.position.set(dx - 0.45, 1.3, 3.55); this.openSign.rotation.y = Math.PI; this.openSign.visible = false; G.add(this.openSign);
    // grade card in window
    this.gradeMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshStandardMaterial({ map: this.gradeTex('B'), roughness: 0.5 })); this.gradeMesh.position.set(dx + 1.55, 1.35, 3.57); G.add(this.gradeMesh);
    // counter
    this.buildCounter(G, hw);
    // door mats & rug AO
    const mt = signTex(256, 160, (x, w, h) => { x.fillStyle = '#4a3b2c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 40 + Math.random() * 60; x.fillStyle = `rgb(${v + 30},${v + 14},${v - 6})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 5); } x.strokeStyle = '#d8c9a8'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#e7dcc2'; x.font = '700 44px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('WELCOME', w / 2, h / 2 + 3); }); const mat1 = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.025, 0.74, 2, 0.01), new THREE.MeshStandardMaterial({ map: mt, roughness: 0.95 })); mat1.position.set(dx, 0.014, 3.0); mat1.receiveShadow = true; mat1.castShadow = false; G.add(mat1);
    // AO strips
    const a1 = aoStrip(hw * 2, 0.7, 0.9); a1.position.set(0, 0.014, -4.7); a1.rotation.z = 0; G.add(this.orientAo(a1, 0));
    for (const side of [-1, 1]) { const a = aoStrip(8.5, 0.6, 0.8); a.rotation.z = side * Math.PI / 2; a.position.set(side * (hw - 0.3), 0.014, -0.7); G.add(a); }
    // dumpster, ext, delivery pile
    this.dump.position.set(-hw - 1.9, 0, -3.35); this.dump.rotation.y = Math.PI / 2; this.ext.position.set(LAYOUT.extinguisher[0] > hw ? hw - 0.5 : LAYOUT.extinguisher[0], 0, -4.7);
    if (lot >= 3) { this.buildDriveLane(hw); } else this.clearGroup(this.driveLane);
    this.freezeStatic(this.shell); this.updateWalls();
  }
  freezeStatic(g) { g.traverse(o => { if (o !== g) { o.updateMatrix(); o.matrixAutoUpdate = false; } }); }
  orientAo(m) { return m; }
  gradeTex(g) { const col = { A: '#2e8b57', B: '#7aa23a', C: '#d9a321', D: '#c2452d' }[g]; return signTex(256, 256, (x, w, h) => { x.fillStyle = '#f4efe3'; x.fillRect(0, 0, w, h); x.strokeStyle = '#222'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#222'; x.font = '700 30px Nunito'; x.textAlign = 'center'; x.fillText('HEALTH DEPT', w / 2, 52); x.fillStyle = col; x.beginPath(); x.arc(w / 2, 150, 70, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 110px Fredoka'; x.textBaseline = 'middle'; x.fillText(g, w / 2, 158); }); }
  setGrade(g) { if (this.gradeMesh) { this.gradeMesh.material.map = this.gradeTex(g); this.gradeMesh.material.needsUpdate = true; } }
  railMesh(len, h, z, y) { const m = rbox(len, h, 0.05, 0.01, this.mats.wood); m.position.set(0, y, z); return m; }
  windowFrame(x, y, z, w, h, rotY) {
    const g = new THREE.Group(); const fm = this.mats.wood; const t = 0.07;
    const horiz = (yy) => { const b = rbox(w + 0.14, t, 0.16, 0.01, fm); b.position.set(0, yy, 0); return b; }; g.add(Object.assign(horiz(h / 2 + t / 2), {})); g.add(horiz(-h / 2 - t / 2));
    for (const s of [-1, 1]) { const v = rbox(t, h + 0.14, 0.16, 0.01, fm); v.position.set(s * (w / 2 + t / 2), 0, 0); g.add(v); }
    const mull = rbox(0.04, h, 0.08, 0.008, fm); g.add(mull); const mh = rbox(w, 0.04, 0.08, 0.008, fm); g.add(mh);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbfdcf5, emissiveIntensity: 0.75, roughness: 0.2, map: this.skyView() })); pane.position.z = -0.02; g.add(pane); pane.userData.sky = true; this.skyPanes = this.skyPanes || []; this.skyPanes.push(pane.material);
    const sill = rbox(w + 0.3, 0.05, 0.28, 0.01, this.mats.limestone); sill.position.set(0, -h / 2 - 0.09, 0.08); g.add(sill);
    g.position.set(x, y, z); g.rotation.y = rotY; g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    // positions along side walls: x param is wall x, z is along wall
    if (rotY !== 0) { g.position.set(x, y, z); }
    return g;
  }
  skyView() { if (this._sky) return this._sky; this._sky = signTex(64, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9cc3ea'); g.addColorStop(0.6, '#cfe0ef'); g.addColorStop(1, '#e9e2d0'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(70,86,70,0.55)'; for (let i = 0; i < 7; i++) x.fillRect(i * 10, h * 0.78 - (i % 3) * 8, 9, h); }); return this._sky; }
  shelf(x, y, z, w) {
    const g = new THREE.Group(); const b = rbox(w, 0.04, 0.26, 0.01, this.mats.wood); g.add(b); for (const s of [-1, 1]) { const br = rbox(0.03, 0.2, 0.03, 0.005, mat('black')); br.position.set(s * (w / 2 - 0.1), -0.1, -0.08); g.add(br); }
    const cols = [0xf3f0ea, 0xc8873a, 0x4f7a55, 0xb23a2e, 0xe8dcc0]; for (let i = 0; i < 5; i++) { const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14 + (i % 2) * 0.04, 14), paint(cols[i], { rough: 0.3 })); jar.position.set(-w / 2 + 0.12 + i * (w - 0.24) / 4, 0.1, 0); g.add(jar); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.025, 14), mat('chrome')); lid.position.set(jar.position.x, 0.18 + (i % 2) * 0.04, 0); g.add(lid); }
    g.position.set(x, y, z); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
  }
  buildCounter(G, hw) {
    const wood = paint(0x2f4a3f, { rough: 0.42, rep: 3 }); const marble = pbr('white_oak_veneer', { sx: 1.2, roughness: 1, color: 0xe8d6bb, lift: 0.18 }); const z = LAYOUT.counterZ; const d = 0.74; const h = 0.92;
    const segs = [[-hw, LAYOUT.gap[0]], [LAYOUT.gap[1], hw]]; const mt = this.sim.counterType === 'counter_marble' ? new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.18, metalness: 0, envMapIntensity: 1.2, map: tex('tex/marble_01_diff.jpg', true, 0.9, 0.9), normalMap: tex('tex/marble_01_nor_gl.jpg', false, 0.9, 0.9), normalScale: new THREE.Vector2(0.4, 0.4) }) : marble;
    for (const [a, b] of segs) { if (b <= a + 0.1) continue; const len = b - a; const base = rbox(len, h - 0.05, d - 0.04, 0.02, wood); base.position.set((a + b) / 2, (h - 0.05) / 2, z); G.add(base);
      const top = rbox(len + 0.06, 0.05, d + 0.1, 0.014, mt); top.position.set((a + b) / 2, h - 0.025, z + 0.03); G.add(top);
      const kick = rbox(len - 0.04, 0.1, d - 0.12, 0.01, mat('black')); kick.position.set((a + b) / 2, 0.05, z); G.add(kick);
      const nose = rbox(len + 0.02, 0.035, 0.04, 0.012, paint(0x2f4a3f, { rough: 0.4 })); nose.position.set((a + b) / 2, h - 0.065, z + d / 2 + 0.07); G.add(nose);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len - 0.3, 14), mat('brass')); rail.rotation.z = Math.PI / 2; rail.position.set((a + b) / 2, 0.17, z + d / 2 + 0.14); rail.castShadow = true; G.add(rail); for (let i = 0; i <= Math.floor(len / 2.4); i++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), mat('brass')); br.rotation.x = Math.PI / 2; br.position.set(a + 0.3 + i * Math.min(2.4, (len - 0.6) / Math.max(1, Math.floor(len / 2.4))), 0.17, z + d / 2 + 0.07); G.add(br); }
      const n = Math.round(len / 0.9); for (let i = 0; i < n; i++) { const pw = len / n; const pan = rbox(pw - 0.1, h - 0.3, 0.03, 0.012, wood); pan.position.set(a + pw * (i + 0.5), 0.5, z + d / 2 - 0.015); pan.material = wood; G.add(pan); const inset = rbox(pw - 0.22, h - 0.46, 0.012, 0.006, this.mats.wood); inset.position.set(a + pw * (i + 0.5), 0.5, z + d / 2 + 0.002); G.add(inset); } }
    const sh = contactShadow(hw * 2 + 1, 1.3, 0.55); sh.position.set(-0.5, 0.012, z + 0.3); G.add(sh);
    // pass-through plate rail
    const rail = rbox(5.0, 0.03, 0.04, 0.008, mat('chrome')); rail.position.set(-2.2, h + 0.2, z + 0.3); rail.visible = false; G.add(rail);
  }
  buildDriveLane(hw) {
    this.clearGroup(this.driveLane); const lx = hw + 2.6; const lane = new THREE.Mesh(metreUV(new THREE.PlaneGeometry(3.4, 40)), this.matRoad); lane.rotation.x = -Math.PI / 2; lane.position.set(lx, -0.006, 4); lane.receiveShadow = true; this.driveLane.add(lane);
    const mk = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 40), new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.8 })); mk.rotation.x = -Math.PI / 2; mk.position.set(lx - 1.7, -0.0, 4); this.driveLane.add(mk); const mk2 = mk.clone(); mk2.position.x = lx + 1.7; this.driveLane.add(mk2);
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), paint(0x333a40, { rough: 0.5 })); sp.position.set(lx - 1.35, 0.75, -3.0); this.driveLane.add(sp); const board = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial({ map: signTex(256, 340, (x, w, h) => { x.fillStyle = '#20252a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f3e7cf'; x.font = '700 40px Fredoka'; x.textAlign = 'center'; x.fillText('ORDER', w / 2, 60); x.fillStyle = '#6fb27a'; x.fillRect(30, 90, w - 60, 4); x.fillStyle = '#cdbf9c'; x.font = '600 26px Nunito'; for (let i = 0; i < 6; i++) x.fillText('~~~~~~~ $', w / 2, 140 + i * 34); }), roughness: 0.5 })); board.position.set(lx - 1.35, 1.55, -2.91); this.driveLane.add(board);
  }
  // ---------- placed items ----------
  keyFor(sim) { return null; }
  syncPlaced(force = false) {
    const sim = this.sim; const hw = sim.halfW;
    const rebuild = (key, id, makeFn, group, store) => { const old = this.placedKeys[id]; if (old && old.key === key && !force) return; if (old && old.obj) { group.remove(old.obj); old.obj.traverse(o => { if (o.geometry && !o.userData.shared && o.geometry.dispose) o.geometry.dispose(); }); } if (!key) { this.placedKeys[id] = { key }; delete store[id]; return; } const obj = makeFn(); obj.traverse(o => { if (!o.userData.dynamic) { o.updateMatrix(); o.matrixAutoUpdate = false; } }); obj.updateMatrix(); obj.matrixAutoUpdate = false; group.add(obj); store[id] = obj; this.placedKeys[id] = { key, obj }; };
    // appliances
    for (const a of sim.apps) { const on = a.type && a.minLot <= sim.lot; rebuild(on ? a.type : null, a.id, () => { const e = EQUIP[a.type]; const o = buildEquip(a.type, { ...e }); o.position.set(a.x, 0, -4.55); o.userData.slot = a.id; return o; }, this.placed, this.nodes.apps); }
    // table + chairs
    for (const t of sim.tables) { const on = t.type && t.minLot <= sim.lot && (!t.vip || sim.lot >= 2); const key = on ? t.type + '|' + (t.chair || 'chair_wood') : null; rebuild(key, t.id, () => { const g = new THREE.Group(); const tb = buildTable(t.type); tb.position.set(t.x, 0, t.z); g.add(tb); const seats = []; t.seats.forEach((s, i) => { const c = buildChair(t.chair || 'chair_wood', t.vip); c.position.set(s.x * 1 + Math.sin(s.ang) * -0.22, 0, s.z + Math.cos(s.ang) * -0.22); c.rotation.y = s.ang; g.add(c); seats.push(c); }); if (t.vip) { const so = buildDecor('decor_sofa'); so.position.set(t.x, 0, t.z - 1.05); so.visible = false; g.add(so); } g.userData.seats = seats; return g; }, this.placed, this.nodes.tables); }
    // vip lounge dressing
    this.vip = this.vip || new THREE.Group(); if (!this.vip.parent) this.placed.add(this.vip); this.vip.visible = sim.lot >= 2; const vk = sim.lot >= 2 ? 'vip' + sim.lot : null; if (this.vipKey !== vk || force) { this.clearGroup(this.vip); this.vipKey = vk; if (vk) this.buildVip(this.vip, hw); }
    // cans
    for (const c of sim.cans) { const on = c.type && c.minLot <= sim.lot; rebuild(on ? c.type : null, c.id, () => { const o = buildBin(c.type); o.position.set(c.x, 0, c.z); return o; }, this.placed, this.nodes.cans); }
    for (const d of sim.decor) { const on = d.type && d.minLot <= sim.lot; rebuild(on ? d.type : null, d.id, () => { const o = buildDecor(d.type); const mount = d.type === 'decor_clock'; o.position.set(d.x, 0, d.type === 'decor_clock' ? -4.93 : d.type === 'decor_lamp' ? d.z - 0.5 : d.z); if (d.type === 'decor_clock') o.position.x = d.x > 0 ? 1.8 * SX : -3.1 * SX; return o; }, this.placed, this.nodes.decor); }
    // register, sink, pantry, counter
    rebuild('reg' + sim.regType, 'REG', () => { const g = new THREE.Group(); const e = EQUIP[sim.regType]; if (e.kiosk) { const base = rbox(0.5, 1.2, 0.3, 0.03, mat('black')); base.position.set(0, 0.6, 0); g.add(base); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshStandardMaterial({ color: 0x0c1e2c, emissive: 0x3aa0d0, emissiveIntensity: 0.9, roughness: 0.2 })); scr.position.set(0, 0.88, 0.155); g.add(scr); g.position.set(LAYOUT.regX + 1.0, 0, LAYOUT.counterZ + 0.95); const own = new THREE.Group(); own.add(g); const reg = hasAsset('register') ? asset('register') : new THREE.Group(); reg.position.set(LAYOUT.regX, 0.95, LAYOUT.counterZ + 0.02); own.add(reg); return own; }
      const reg = hasAsset('register') ? asset('register') : new THREE.Group(); reg.position.set(LAYOUT.regX, 0.95, LAYOUT.counterZ + 0.02); { const cs = contactShadow(0.7, 0.6, 0.7); cs.position.set(LAYOUT.regX, 0.953, LAYOUT.counterZ + 0.02); g.add(cs); } if (sim.regType === 'reg_pos') { const t = rbox(0.34, 0.26, 0.03, 0.01, mat('black')); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ color: 0x0c1e2c, emissive: 0x3aa0d0, emissiveIntensity: 0.8 })); sc.position.z = 0.017; t.add(sc); t.position.set(LAYOUT.regX + 0.3, 1.15, LAYOUT.counterZ - 0.05); t.rotation.x = -0.3; g.add(t); } g.add(reg); return g; }, this.placed, this.nodes);
    rebuild('sink' + sim.sinkType, 'SINK', () => { const s = buildSink(sim.sinkType); s.position.set(LAYOUT.sinkX, 0, -4.55); return s; }, this.placed, this.nodes);
    rebuild('pantry', 'PANTRY', () => { const p = buildPantry(); p.position.set(LAYOUT.pantryX, 0, -4.7); return p; }, this.placed, this.nodes);
    rebuild('counter' + sim.counterType, 'COUNTERFX', () => { const g = new THREE.Group(); return g; }, this.placed, this.nodes);
    if (this.counterKey !== sim.counterType) { this.counterKey = sim.counterType; this.rebuildShell(); }
    this.sim.player && 0;
  }
  buildVip(g, hw) {
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.6), new THREE.MeshStandardMaterial({ color: 0x5a1f26, roughness: 0.95, map: tex('tex/herringbone_parquet_nor_gl.jpg', false, 1, 1) })); carpet.material.map = null; carpet.rotation.x = -Math.PI / 2; carpet.position.set(LAYOUT.vipX, 0.012, 1.3); carpet.receiveShadow = true; g.add(carpet);
    const rim = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.8), new THREE.MeshBasicMaterial({ color: 0xc9a24a, transparent: true, opacity: 0.5 })); rim.rotation.x = -Math.PI / 2; rim.position.set(LAYOUT.vipX, 0.01, 1.3); g.add(rim);
    // brass posts with rope along the lounge edge
    const px = LAYOUT.vipX - 1.8; const posts = [[px, -0.9], [px, 0.5], [px, 1.9], [px, 3.2]]; for (const [x, z] of posts) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.95, 14), mat('brass')); p.position.set(x, 0.475, z); p.castShadow = true; g.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.04, 20), mat('brass')); b.position.set(x, 0.02, z); g.add(b); const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), mat('brass')); k.position.set(x, 0.98, z); g.add(k); }
    for (let i = 0; i < posts.length - 1; i++) { const a = posts[i], b = posts[i + 1]; const len = b[1] - a[1]; const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 8), paint(0x8c1f2c, { rough: 0.7 })); rope.rotation.x = Math.PI / 2; rope.position.set(a[0], 0.8, (a[1] + b[1]) / 2); rope.scale.y = 1; g.add(rope); }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.4), new THREE.MeshStandardMaterial({ map: signTex(512, 170, (x, w, h) => { x.fillStyle = '#2a1a1c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a24a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#e9c76a'; x.font = '700 90px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('V.I.P.', w / 2, h / 2 + 4); }), roughness: 0.4 })); sign.position.set(hw - 0.05, 2.0, 1.4); sign.rotation.y = -Math.PI / 2; g.add(sign);
    g.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
  }
  // ---------- time of day / weather ----------
  updateWalls() { /* walls stay full; cutaway is the low front wall */ }
  setFlat(v) { this.flat = v; }
  setTime(hour, weather, dt = 0) {
    if (this.flat) { this.sun.intensity = 0; this.hemi.intensity = 2.6; this.hemi.color.set(0xffffff); this.hemi.groundColor.set(0xffffff); this.scene.environmentIntensity = 0.25; this.lamps.forEach(l => l.intensity = 0); this.rain.visible = false; return; }
    this.hemi.groundColor.set(0x7a6450); this.hour = hour; this.weather = weather; const sc = this.scene; const day = Math.min(1, Math.max(0, (hour - 6.2) / 2.6)) * Math.min(1, Math.max(0, (20.8 - hour) / 3.2)); // 0 night .. 1 day
    const golden = Math.exp(-(((hour - 17.9) / 1.4) ** 2)) + Math.exp(-(((hour - 7.6) / 1.1) ** 2)) * 0.8;
    const rain = weather === 'rain', cloud = weather === 'cloud' || rain;
    const az = (hour - 12) / 7; // sun swings across the sky
    this.sun.position.set(-3 + az * 14, 6 + 7.5 * Math.sin(Math.PI * Math.min(1, Math.max(0.12, (hour - 6) / 14.5))), 7.5 - Math.abs(az) * 2); this.sun.target.position.set(0, 0, -0.5);
    const warm = new THREE.Color(0xfff1dc).lerp(new THREE.Color(0xff9a52), Math.min(1, golden * 0.9)); this.sun.color.copy(warm);
    this.sun.intensity = (cloud ? 0.7 : 4.2) * Math.max(0.06, day) * (rain ? 0.4 : 1);
    this.sun.castShadow = !rain; const skyI = (rain ? 0.38 : cloud ? 0.55 : 0.75) * (0.22 + 0.78 * day);
    sc.environmentIntensity = skyI * 0.8; this.hemi.intensity = 0.12 + 0.16 * day; this.hemi.color.set(rain ? 0x8fa0b2 : 0xa9c3e0);
    sc.backgroundIntensity = 0.25 + 0.75 * day;
    const night = 1 - day; const lampBoost = 0.35 + night * 0.9 + (rain ? 0.4 : 0);
    this.lamps.forEach((l) => { l.intensity = 14 * lampBoost + 4; }); if (this.streetLamps) this.streetLamps.forEach(l => l.intensity = night * 30);
    if (this.skyPanes) for (const m of this.skyPanes) { m.emissiveIntensity = 0.05 + 0.3 * day * (rain ? 0.55 : 1); m.emissive.setHex(night > 0.4 ? 0x24324a : golden > 0.5 ? 0xffd2a0 : 0xbfdcf5); m.color.setScalar(0.2 + 0.8 * day); }
    sc.fog.color.set(rain ? 0x8f9aa6 : new THREE.Color(0xcfd9e6).lerp(new THREE.Color(0xffc99a), golden * 0.5).lerp(new THREE.Color(0x1c2436), night * 0.7)); sc.fog.near = rain ? 22 : 38;
    this.r.toneMappingExposure = 0.95 + (rain ? 0.1 : 0);
    this.rain.visible = rain;
    // wet ground
    const wet = rain ? 1 : 0; if (this.matSidewalk) { this.matSidewalk.color.setHex(rain ? 0x8e8a84 : 0xd9d4cc); this.matSidewalk.roughness = rain ? 0.55 : 1; } if (this.matRoad) { this.matRoad.color.setHex(rain ? 0x7a7a7a : 0xcfcfcf); this.matRoad.roughness = rain ? 0.45 : 1; }
    if (this.openSign) { this.openSign.material.emissiveIntensity = night * 0.9 + 0.35; }
  }
  update(dt, t) {
    if (this.rain.visible) { const p = this.rain.geometry.attributes.position; for (let i = 0; i < this.rainN; i++) { let y = p.array[i * 6 + 1] - dt * 14; if (y < 0) { y += 12; } p.array[i * 6 + 1] = y; p.array[i * 6 + 4] = y + 0.55; } p.needsUpdate = true; }
    for (const c of this.passing) { c.position.x += c.userData.dir * dt * (this.sim.phase === 'open' ? 5.5 : 2.5); if (c.position.x > 55) c.position.x = -55; if (c.position.x < -55) c.position.x = 55; }
    for (const a of this.sim.apps) { const n = this.nodes.apps[a.id]; if (!n) continue; if (n.userData.oil) { const w = a.wear; n.userData.oil.color.setRGB(0.46 - 0.3 * w, 0.27 - 0.19 * w, 0.06 - 0.04 * w); } if (n.userData.glow) for (const gl of n.userData.glow) gl.material.opacity = a.cook.length ? 0.35 + 0.1 * Math.sin(t * 5) : 0; if (n.userData.embers) n.userData.embers.material.emissiveIntensity = a.cook.length ? 1.8 : 0.3; }
    for (const c of this.sim.cans) { const n = this.nodes.cans[c.id]; if (!n || !n.userData.bag) continue; const cap = EQUIP[c.type].cap; const f = c.fill / cap; n.userData.bag.scale.setScalar(f < 0.3 ? 0.0001 : 0.55 + f * 0.9); n.userData.bag.visible = f >= 0.3; }
  }
}
