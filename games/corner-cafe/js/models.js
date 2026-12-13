// Procedural models for equipment, food and cars. Units: metres. Front of everything faces +z. Origin on the floor, centre of footprint.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { steel, paint, pbr, contactShadow, signTex, canvas, noiseRough, worldUV } from './tex.js';
import { get as asset, has as hasAsset } from './assets.js';

const M = {}; // shared materials
export function mat(name) {
  if (M[name]) return M[name];
  const mk = {
    steel: () => steel({ rx: 1.2, ry: 1.2 }), steelDark: () => steel({ color: 0x8c9096, rx: 1, ry: 1 }), chrome: () => new THREE.MeshStandardMaterial({ color: 0xe6e8ea, metalness: 1, roughness: 0.12 }),
    black: () => paint(0x16171a, { rough: 0.55 }), rubber: () => paint(0x202124, { rough: 0.85 }), knob: () => paint(0x23252a, { rough: 0.4 }),
    glass: () => new THREE.MeshPhysicalMaterial({ color: 0xcfe3e8, roughness: 0.04, metalness: 0, transmission: 0, transparent: true, opacity: 0.28, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide }),
    glassDark: () => new THREE.MeshPhysicalMaterial({ color: 0x0b1014, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.8, envMapIntensity: 1.5, depthWrite: false }),
    oil: () => new THREE.MeshStandardMaterial({ color: 0x9c6a1c, roughness: 0.22, metalness: 0, envMapIntensity: 0.45 }),
    plateSeason: () => new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.55, metalness: 0.7 }),
    ceramic: () => new THREE.MeshPhysicalMaterial({ color: 0xf3f0ea, roughness: 0.12, clearcoat: 0.6, clearcoatRoughness: 0.15 }),
    wood: () => pbr('white_oak_veneer', { sx: 1.1, roughness: 1, color: 0xf3e6d2, lift: 0.1 }), darkwood: () => pbr('dark_wood', { sx: 1.2, roughness: 1 }),
    marble: () => pbr('marble_01', { sx: 1.4, roughness: 1, color: 0xf0e8d8 }), tile: () => pbr('floor_tiles_06', { sx: 1.2, roughness: 1 }),
    red: () => paint(0xb02a22, { rough: 0.35 }), cream: () => paint(0xe8dcc0, { rough: 0.45 }), green: () => paint(0x3d5a3f, { rough: 0.5 }), brass: () => new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.28 }),
    coffeeLiquid: () => new THREE.MeshStandardMaterial({ color: 0x2a1408, roughness: 0.05, metalness: 0, envMapIntensity: 1.5 }),
    embers: () => new THREE.MeshStandardMaterial({ color: 0x331100, emissive: 0xff5a14, emissiveIntensity: 1.4, roughness: 0.8 }),
  };
  M[name] = mk[name](); return M[name];
}
export const rbox = (w, h, d, r, m, seg = 3) => { const g = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); if (m.map) worldUV(g, Math.random() * 3, Math.random() * 3); const me = new THREE.Mesh(g, m); me.castShadow = true; me.receiveShadow = true; return me; };
const cyl = (rt, rb, h, m, seg = 24) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); me.castShadow = true; me.receiveShadow = true; return me; };
const lathe = (pts, m, seg = 28) => { const me = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), m); me.castShadow = true; me.receiveShadow = true; return me; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const shadowAll = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

// Steel base cabinet with door panels, handles, toe kick. Top at y=0.9
function cabinet(w = 1.0, d = 0.76, doors = 2) {
  const g = new THREE.Group();
  g.add(at(rbox(w - 0.02, 0.08, d - 0.04, 0.01, mat('black')), 0, 0.04, 0));
  g.add(at(rbox(w, 0.78, d, 0.018, mat('steel')), 0, 0.47, 0));
  const dw = (w - 0.1) / doors;
  for (let i = 0; i < doors; i++) { const x = -w / 2 + 0.05 + dw * (i + 0.5); g.add(at(rbox(dw - 0.03, 0.62, 0.025, 0.012, mat('steelDark')), x, 0.45, d / 2 + 0.004)); const h = cyl(0.009, 0.009, 0.16, mat('chrome'), 10); h.rotation.z = Math.PI / 2; h.rotation.set(0, 0, 0); g.add(at(h, x + dw * 0.32, 0.58, d / 2 + 0.04)); }
  g.add(at(rbox(w + 0.03, 0.035, d + 0.03, 0.012, mat('steel')), 0, 0.9, 0));
  return g;
}
function knobs(g, n, x0, x1, y, z, tint = 'knob') { for (let i = 0; i < n; i++) { const x = n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1); const k = cyl(0.026, 0.03, 0.035, mat(tint), 16); k.rotation.x = Math.PI / 2; g.add(at(k, x, y, z)); const m = rbox(0.006, 0.026, 0.006, 0.002, mat('chrome'), 1); g.add(at(m, x, y + 0.013, z + 0.02)); } }

export function buildEquip(id, tier) {
  const g = new THREE.Group(); const kind = tier.kind; const sh = contactShadow(1.5, 1.2, 0.65); g.add(sh);
  const C = cabinet(1.02, 0.76, 2); g.add(C);
  const oilM = id.includes('fryer') ? mat('oil').clone() : null; if (oilM) { oilM.envMapIntensity = 0.06; oilM.roughness = 0.5; oilM.emissive = new THREE.Color(0x2a1706); } g.userData.oil = oilM;
  if (kind === 'fryer') {
    const pro = id === 'fryer_pro', twin = id === 'fryer_twin';
    const wells = twin || pro ? 2 : 1;
    for (let i = 0; i < wells; i++) {
      const x = wells === 1 ? 0 : (i - 0.5) * 0.46; const tub = rbox(wells === 1 ? 0.7 : 0.4, 0.2, 0.5, 0.02, mat('steel')); g.add(at(tub, x, 0.99, 0.02));
      const oil = new THREE.Mesh(new THREE.PlaneGeometry(wells === 1 ? 0.62 : 0.34, 0.42), oilM); oil.rotation.x = -Math.PI / 2; g.add(at(oil, x, 1.085, 0.02));
      const bas = new THREE.Group(); const frame = new THREE.Mesh(new THREE.BoxGeometry(wells === 1 ? 0.5 : 0.28, 0.01, 0.3), mat('chrome')); bas.add(frame);
      for (let k = 0; k < 7; k++) { const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.1, 0.3), mat('chrome')); w2.position.set(-0.12 + k * 0.04, 0.05, 0); if (wells === 1 && k < 7) bas.add(w2); }
      const handle = cyl(0.01, 0.01, 0.3, mat('rubber'), 10); handle.rotation.x = Math.PI / 2; handle.position.set(0, 0.05, 0.3); bas.add(handle);
      bas.position.set(x, 1.1, 0.02); g.add(bas);
    }
    g.add(at(rbox(1.02, 0.5, 0.06, 0.015, mat('steel')), 0, 1.15, -0.34));
    g.add(at(rbox(0.9, 0.09, 0.1, 0.015, mat('black')), 0, 0.98 - 0.12, 0.34)); knobs(g, wells + 1, -0.3, 0.3, 0.78, 0.4);
    if (pro) { g.add(at(rbox(1.04, 0.1, 0.06, 0.02, mat('red')), 0, 1.45, -0.34)); const gauge = cyl(0.05, 0.05, 0.03, mat('chrome')); gauge.rotation.x = Math.PI / 2; g.add(at(gauge, 0.35, 1.2, -0.3)); }
  } else if (kind === 'grill') {
    const char = id === 'grill_char', pro = id === 'grill_pro';
    const plate = rbox(0.96, 0.03, 0.64, 0.01, mat('plateSeason')); g.add(at(plate, 0, 0.94, 0.0));
    if (char) { for (let k = 0; k < 11; k++) g.add(at(cyl(0.007, 0.007, 0.6, mat('rubber'), 8).rotateX(Math.PI / 2), -0.42 + k * 0.084, 0.965, 0)); const em = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.54), mat('embers')); em.rotation.x = -Math.PI / 2; g.add(at(em, 0, 0.945, 0)); g.userData.embers = em; }
    g.add(at(rbox(1.0, 0.05, 0.04, 0.01, mat('steelDark')), 0, 0.95, 0.34)); g.add(at(rbox(1.02, 0.34, 0.05, 0.012, mat('steel')), 0, 1.1, -0.35)); g.add(at(rbox(0.92, 0.08, 0.1, 0.015, mat('black')), 0, 0.83, 0.36)); knobs(g, pro ? 4 : 3, -0.32, 0.32, 0.83, 0.42);
    if (pro) { g.add(at(rbox(1.04, 0.1, 0.5, 0.03, mat('steel')), 0, 1.62, -0.1)); g.add(at(rbox(0.9, 0.5, 0.05, 0.01, mat('steelDark')), 0, 1.35, -0.36)); }
  } else if (kind === 'stove') {
    const n = id === 'stove_6' ? 4 : 2; const top = rbox(1.0, 0.03, 0.72, 0.01, mat('black')); g.add(at(top, 0, 0.94, 0));
    for (let i = 0; i < n; i++) { const x = n === 2 ? (i - 0.5) * 0.46 : ((i % 2) - 0.5) * 0.46; const z = n === 2 ? 0.02 : (i < 2 ? -0.17 : 0.18); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 24), mat('steelDark')); ring.rotation.x = Math.PI / 2; g.add(at(ring, x, 0.97, z));
      for (let b = 0; b < 2; b++) { const bar = cyl(0.007, 0.007, 0.34, mat('rubber'), 8); bar.rotation.z = Math.PI / 2; bar.rotation.y = b * Math.PI / 2; g.add(at(bar, x, 0.99, z)); } }
    knobs(g, n === 2 ? 3 : 5, -0.38, 0.38, 0.85, 0.4);
    if (hasAsset('pot')) { const p = asset('pot'); p.position.set(n === 2 ? -0.23 : -0.23, 0.96, n === 2 ? 0.02 : -0.17); g.add(p); }
    g.add(at(rbox(1.0, 0.18, 0.05, 0.01, mat('steel')), 0, 1.05, -0.36));
  } else if (kind === 'oven') {
    const deck = id === 'oven_deck'; g.remove(C); const body = rbox(1.02, deck ? 1.35 : 1.0, 0.76, 0.03, mat('steel')); g.add(at(body, 0, deck ? 0.7 : 0.55, 0));
    const doors = deck ? 2 : 1; for (let i = 0; i < doors; i++) { const y = deck ? 0.42 + i * 0.58 : 0.55; const fr = rbox(0.84, deck ? 0.42 : 0.62, 0.03, 0.015, mat('black')); g.add(at(fr, 0, y, 0.385)); const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, deck ? 0.26 : 0.44), mat('glassDark')); g.add(at(win, 0, y, 0.403));
      const warm = new THREE.Mesh(new THREE.PlaneGeometry(0.62, deck ? 0.2 : 0.38), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.0, toneMapped: false })); g.add(at(warm, 0, y, 0.398)); (g.userData.glow = g.userData.glow || []).push(warm);
      const h = cyl(0.012, 0.012, 0.7, mat('chrome'), 10); h.rotation.z = Math.PI / 2; g.add(at(h, 0, y + (deck ? 0.2 : 0.34), 0.45)); }
    knobs(g, 4, -0.36, 0.36, deck ? 1.28 : 0.95, 0.395, 'chrome');
    if (!deck) { g.add(at(rbox(1.0, 0.1, 0.7, 0.02, mat('steel')), 0, 1.07, 0)); } else { g.add(at(rbox(1.04, 0.07, 0.78, 0.02, mat('steel')), 0, 1.4, 0)); }
  } else if (kind === 'coffee') {
    const esp = !!tier.espresso, dual = id === 'coffee_dual';
    if (!esp) { // drip brewer: steel body, two glass pots on warmers
      g.add(at(rbox(0.7, 0.42, 0.3, 0.03, mat('steel')), 0, 1.13, -0.22)); g.add(at(rbox(0.74, 0.04, 0.5, 0.015, mat('black')), 0, 0.94, 0.04));
      for (let i = 0; i < 2; i++) { const x = (i - 0.5) * 0.34; const pot = lathe([[0.001, 0], [0.07, 0.0], [0.085, 0.04], [0.09, 0.12], [0.075, 0.2], [0.05, 0.22]], mat('glass')); g.add(at(pot, x, 0.96, 0.1)); const cof = lathe([[0.001, 0.003], [0.075, 0.003], [0.088, 0.04], [0.088, 0.1]], mat('coffeeLiquid')); g.add(at(cof, x, 0.96, 0.1)); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 14, Math.PI), mat('rubber')); hd.position.set(x, 1.08, 0.1); g.add(hd); }
    } else {
      const wid = dual ? 0.95 : 0.8; const bod = rbox(wid, 0.4, 0.55, 0.05, mat('chrome')); g.add(at(bod, 0, 1.12, -0.05)); g.add(at(rbox(wid + 0.02, 0.03, 0.57, 0.012, mat('steel')), 0, 1.33, -0.05));
      g.add(at(rbox(wid - 0.1, 0.12, 0.03, 0.01, mat('black')), 0, 1.2, 0.235)); const gs = dual ? 2 : 1;
      for (let i = 0; i < (dual ? 3 : 2); i++) { const x = (dual ? -0.3 + i * 0.3 : -0.2 + i * 0.4); const gh = cyl(0.055, 0.06, 0.06, mat('steelDark'), 16); g.add(at(gh, x, 1.06, 0.2)); const pf = rbox(0.12, 0.035, 0.07, 0.012, mat('black')); g.add(at(pf, x, 1.01, 0.3)); const hh = cyl(0.016, 0.016, 0.2, mat('rubber'), 10); hh.rotation.x = Math.PI / 2; g.add(at(hh, x, 1.01, 0.43)); }
      const wand = cyl(0.007, 0.007, 0.25, mat('chrome'), 8); wand.rotation.z = 0.3; g.add(at(wand, wid / 2 - 0.05, 1.02, 0.25)); const gauge = cyl(0.04, 0.04, 0.02, mat('chrome')); gauge.rotation.x = Math.PI / 2; g.add(at(gauge, -0.2, 1.28, 0.24));
      g.add(at(rbox(wid - 0.1, 0.02, 0.32, 0.008, mat('steelDark')), 0, 0.95, 0.15));
      for (let i = 0; i < 3; i++) { const cup = lathe([[0.001, 0], [0.03, 0], [0.04, 0.06], [0.037, 0.062], [0.001, 0.056]], mat('ceramic')); g.add(at(cup, -0.15 + i * 0.1, 0.955, 0.22)); } }
    g.userData.steam = [0, 1.1, 0.1];
  } else if (kind === 'blender') {
    const pro = id === 'blender_pro'; for (let i = 0; i < (pro ? 2 : 1); i++) { const x = pro ? (i - 0.5) * 0.42 : 0; g.add(at(rbox(0.26, 0.22, 0.26, 0.04, mat('black')), x, 1.03, 0.0)); const jug = lathe([[0.04, 0], [0.075, 0.02], [0.1, 0.34], [0.105, 0.38]], mat('glass')); g.add(at(jug, x, 1.14, 0)); g.add(at(cyl(0.11, 0.1, 0.035, mat('black'), 18), x, 1.54, 0)); const mix = lathe([[0.001, 0], [0.04, 0.0], [0.09, 0.2], [0.001, 0.2]], mat('cream')); g.add(at(mix, x, 1.17, 0)); } knobs(g, 3, -0.3, 0.3, 0.97, 0.4);
  } else if (kind === 'prep') {
    g.remove(C); const pro = id === 'prep_pro'; const top = rbox(1.04, 0.05, 0.78, 0.015, mat('steel')); g.add(at(top, 0, 0.9, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(cyl(0.025, 0.025, 0.9, mat('steel'), 12), sx * 0.47, 0.45, sz * 0.33));
    g.add(at(rbox(0.96, 0.03, 0.66, 0.01, mat('steelDark')), 0, 0.22, 0)); if (pro) g.add(at(rbox(0.96, 0.03, 0.66, 0.01, mat('steelDark')), 0, 0.5, 0));
    if (hasAsset('cutting')) { const cb = asset('cutting'); cb.position.set(-0.15, 0.925, 0.05); g.add(cb); }
    const bowl = lathe([[0.001, 0], [0.07, 0], [0.1, 0.06], [0.1, 0.065], [0.092, 0.065]], mat('steel')); g.add(at(bowl, 0.3, 0.925, 0.1)); const veg = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint(0x58963c, { rough: 0.7 })); veg.scale.y = 0.5; g.add(at(veg, 0.3, 0.985, 0.1));
    g.add(at(rbox(0.016, 0.01, 0.2, 0.003, mat('chrome')), 0.05, 0.93, -0.15)); g.add(at(rbox(0.03, 0.02, 0.09, 0.004, mat('rubber')), 0.05, 0.935, -0.3));
  }
  g.traverse(o => { if (o.isMesh && !o.userData.noShadow) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// Sink / dishwasher
export function buildSink(id) {
  const g = new THREE.Group(); g.add(contactShadow(1.5, 1.2, 0.65)); const dw = id === 'sink_dw';
  g.add(cabinetLike(1.1, 0.78));
  if (!dw) { for (let i = 0; i < 2; i++) { const bas = rbox(0.44, 0.04, 0.5, 0.01, mat('steelDark')); g.add(at(bas, -0.25 + i * 0.5, 0.905, 0.02)); const wat = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.46), new THREE.MeshStandardMaterial({ color: 0x4a6d78, roughness: 0.02, transparent: true, opacity: 0.55 })); wat.rotation.x = -Math.PI / 2; g.add(at(wat, -0.25 + i * 0.5, 0.926, 0.02)); } }
  else { g.add(at(rbox(0.9, 0.12, 0.68, 0.03, mat('steel')), 0, 1.02, 0)); const lid = rbox(0.84, 0.03, 0.62, 0.01, mat('steelDark')); g.add(at(lid, 0, 1.095, 0)); g.add(at(rbox(0.7, 0.05, 0.03, 0.01, mat('black')), 0, 0.85, 0.4)); }
  const tap = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.013, 8, 16, Math.PI), mat('chrome')); tap.position.set(0, 1.12, -0.28); g.add(tap); g.add(at(cyl(0.013, 0.013, 0.2, mat('chrome'), 10), 0.0 - 0.1, 1.02, -0.28)); g.add(at(rbox(1.1, 0.4, 0.04, 0.01, mat('steel')), 0, 1.1, -0.37));
  return shadowAll(g);
}
function cabinetLike(w, d) { const c = cabinet(w, d, 2); return c; }

export function buildPantry() {
  const g = new THREE.Group(); g.add(contactShadow(1.4, 1.0, 0.6));
  const frame = new THREE.Group(); const W = 0.95, H = 2.0, D = 0.5; const wd = mat('darkwood');
  for (const sx of [-1, 1]) g.add(at(rbox(0.05, H, D, 0.01, wd), sx * W / 2, H / 2, 0));
  for (let i = 0; i < 5; i++) g.add(at(rbox(W, 0.035, D, 0.008, wd), 0, 0.12 + i * 0.45, 0));
  g.add(at(rbox(W, H, 0.02, 0.004, mat('steelDark')), 0, H / 2, -D / 2 + 0.01));
  const cols = [0x6b4226, 0xe9e2cf, 0xb24a3a, 0x5f8f3e, 0xd8c08a]; const rnd = (i) => { const s = Math.sin(i * 91.7) * 1000; return s - Math.floor(s); };
  for (let sh = 0; sh < 4; sh++) for (let k = 0; k < 4; k++) { const c = cols[(sh + k) % 5]; const hh = 0.18 + rnd(sh * 7 + k) * 0.1; if ((sh + k) % 3 === 0) { const jar = cyl(0.07, 0.07, hh, paint(c, { rough: 0.3 }), 14); g.add(at(jar, -0.33 + k * 0.22, 0.14 + sh * 0.45 + hh / 2 + 0.02, 0.02)); const lid = cyl(0.072, 0.072, 0.025, mat('chrome'), 14); g.add(at(lid, -0.33 + k * 0.22, 0.14 + sh * 0.45 + hh + 0.035, 0.02)); } else { const bag = rbox(0.18, hh + 0.04, 0.14, 0.04, paint(c, { rough: 0.8 })); g.add(at(bag, -0.33 + k * 0.22, 0.14 + sh * 0.45 + hh / 2 + 0.04, 0.02)); } }
  return shadowAll(g);
}
export function buildDumpster() {
  const g = new THREE.Group(); g.add(contactShadow(2.4, 1.8, 0.7)); const green = paint(0x2f4b3a, { rough: 0.55 }); const b = rbox(1.5, 1.05, 1.0, 0.03, green); g.add(at(b, 0, 0.62, 0));
  for (let i = 0; i < 5; i++) g.add(at(rbox(0.04, 0.9, 1.02, 0.01, paint(0x253d2f, { rough: 0.6 })), -0.6 + i * 0.3, 0.6, 0));
  const lid = rbox(1.56, 0.05, 1.06, 0.015, green); lid.position.set(0, 1.18, -0.2); lid.rotation.x = -0.5; g.add(lid); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.07, 0.07, 0.05, mat('rubber'), 14); w.rotation.z = Math.PI / 2; g.add(at(w, sx * 0.7, 0.07, sz * 0.38)); }
  return shadowAll(g);
}
export function buildExtinguisher() { const g = new THREE.Group(); g.add(at(cyl(0.07, 0.07, 0.34, mat('red'), 16), 0, 0.25, 0)); g.add(at(lathe([[0.07, 0], [0.04, 0.03], [0.02, 0.05]], mat('red')), 0, 0.42, 0)); g.add(at(cyl(0.012, 0.012, 0.1, mat('black'), 8), 0.05, 0.5, 0)); g.add(at(rbox(0.1, 0.03, 0.03, 0.005, mat('chrome')), 0, 0.5, 0)); return shadowAll(g); }

// Tables and seats
export function buildTable(type) {
  const g = new THREE.Group(); const wood = mat('wood'); const d = type;
  if (type === 'table_2') { g.add(contactShadow(1.2, 1.2, 0.55)); const top = rbox(0.72, 0.045, 0.72, 0.012, wood); g.add(at(top, 0, 0.74, 0)); g.add(at(rbox(0.74, 0.02, 0.74, 0.008, mat('darkwood')), 0, 0.71, 0)); g.add(at(cyl(0.035, 0.04, 0.7, mat('black'), 14), 0, 0.37, 0)); g.add(at(cyl(0.24, 0.26, 0.03, mat('black'), 24), 0, 0.015, 0)); }
  else if (type === 'table_4') { g.add(contactShadow(1.6, 1.6, 0.55)); g.add(at(rbox(1.0, 0.05, 0.9, 0.014, wood), 0, 0.74, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(rbox(0.06, 0.72, 0.06, 0.01, mat('darkwood')), sx * 0.42, 0.36, sz * 0.37)); g.add(at(rbox(0.9, 0.06, 0.05, 0.01, mat('darkwood')), 0, 0.68, 0.37)); g.add(at(rbox(0.9, 0.06, 0.05, 0.01, mat('darkwood')), 0, 0.68, -0.37)); }
  else if (type === 'table_round') { g.add(contactShadow(1.5, 1.5, 0.55)); if (hasAsset('tableRound')) { const t = asset('tableRound'); const s = t.userData.size; t.scale.setScalar(1.05); g.add(t); } else g.add(at(cyl(0.5, 0.5, 0.05, wood, 32), 0, 0.74, 0)); }
  else if (type === 'table_vip') { g.add(contactShadow(2.4, 1.8, 0.6)); const top = cyl(0.5, 0.5, 0.05, mat('marble'), 40); g.add(at(top, 0, 0.64, 0)); g.add(at(cyl(0.07, 0.1, 0.62, mat('brass'), 20), 0, 0.32, 0)); g.add(at(cyl(0.3, 0.32, 0.03, mat('brass'), 28), 0, 0.015, 0)); }
  return shadowAll(g);
}
function woodChair() {
  const g = new THREE.Group(); const wd = mat('wood'); const dk = mat('darkwood');
  const seat = rbox(0.44, 0.045, 0.43, 0.014, wd); seat.position.set(0, 0.46, 0); g.add(seat);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.016, 0.022, 0.45, dk, 10); l.position.set(sx * 0.18, 0.225, sz * 0.18); l.rotation.z = -sx * 0.05; l.rotation.x = sz * 0.05; g.add(l); }
  for (const sx of [-1, 1]) { const p = rbox(0.035, 0.46, 0.035, 0.01, dk); p.position.set(sx * 0.19, 0.7, -0.2); p.rotation.x = -0.1; g.add(p); }
  const top = rbox(0.43, 0.08, 0.03, 0.012, wd); top.position.set(0, 0.92, -0.225); top.rotation.x = -0.1; g.add(top); const mid = rbox(0.4, 0.06, 0.025, 0.01, wd); mid.position.set(0, 0.78, -0.212); mid.rotation.x = -0.1; g.add(mid);
  for (const z of [-0.17, 0.17]) { const b = rbox(0.34, 0.02, 0.02, 0.006, dk); b.position.set(0, 0.2, z); g.add(b); }
  return g;
}
export function buildChair(type, vip) {
  let g; if (vip && hasAsset('lounge')) { g = asset('lounge'); g.scale.setScalar(1.0); } else if (type === 'chair_pad' && hasAsset('chairB')) { g = asset('chairB'); g.rotation.y = Math.PI; } else if (type !== 'chair_pad') g = woodChair(); else { g = new THREE.Group(); g.add(at(rbox(0.44, 0.05, 0.44, 0.01, mat('wood')), 0, 0.45, 0)); g.add(at(rbox(0.44, 0.45, 0.04, 0.01, mat('wood')), 0, 0.7, -0.2)); }
  const w = new THREE.Group(); w.add(g); w.add(contactShadow(0.8, 0.8, 0.5)); return shadowAll(w);
}
export function buildBin(type) {
  const g = new THREE.Group(); g.add(contactShadow(0.9, 0.9, 0.6)); const big = type !== 'can_small'; const press = type === 'can_press';
  if (press) { g.add(at(rbox(0.6, 0.9, 0.55, 0.03, mat('steel')), 0, 0.45, 0)); g.add(at(rbox(0.52, 0.12, 0.06, 0.02, mat('black')), 0, 0.88, 0.28)); g.add(at(rbox(0.5, 0.06, 0.5, 0.01, mat('steelDark')), 0, 0.93, 0)); }
  else { const R = big ? 0.25 : 0.21, H = big ? 0.82 : 0.68; const body = lathe([[0.001, 0.0], [R * 0.9, 0.0], [R * 0.95, 0.03], [R, 0.06], [R * 1.0, H - 0.04], [R * 1.04, H - 0.02], [R * 1.04, H]], big ? mat('steel') : paint(0x56606a, { rough: 0.38, metal: 0.35 }), 32); g.add(body);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.03, 0.012, 8, 32), mat('chrome')); ring.rotation.x = Math.PI / 2; ring.position.y = H - 0.01; g.add(ring);
    const lid = lathe([[0.001, 0.07], [R * 0.4, 0.075], [R * 0.9, 0.05], [R * 1.08, 0.0], [R * 1.08, -0.02]], big ? mat('steelDark') : paint(0x3f4750, { rough: 0.4, metal: 0.35 }), 32); lid.position.y = H + 0.0; g.add(lid);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI), mat('black')); hd.position.set(0, H + 0.075, 0); g.add(hd);
    const ped = rbox(0.08, 0.02, 0.13, 0.006, mat('black')); ped.position.set(0, 0.04, R + 0.06); g.add(ped); }
  if (hasAsset('trashbag')) { const bag = asset('trashbag'); bag.position.y = big ? 0.78 : 0.64; bag.scale.setScalar(0.01); bag.userData.dynamic = true; g.add(bag); g.userData.bag = bag; }
  return shadowAll(g);
}
export function buildDecor(type) {
  const g = new THREE.Group();
  if (type === 'decor_plant') { if (hasAsset('plant')) g.add(asset('plant')); g.add(contactShadow(1, 1, 0.5)); }
  else if (type === 'decor_board') { if (hasAsset('board')) g.add(asset('board')); g.add(contactShadow(1, 0.8, 0.5)); }
  else if (type === 'decor_clock') { if (hasAsset('clock')) { const c = asset('clock'); c.rotation.x = Math.PI / 2; c.position.y = 2.2; g.add(c); } }
  else if (type === 'decor_lamp') { if (hasAsset('lamp')) { const l = asset('lamp'); l.position.y = 2.1; g.add(l); } const cord = cyl(0.006, 0.006, 1.3, mat('black'), 6); cord.position.y = 2.95; g.add(cord); }
  else if (type === 'decor_sofa') { if (hasAsset('sofa')) { const s = asset('sofa'); s.scale.setScalar(0.85); g.add(s); } g.add(contactShadow(2.2, 1.2, 0.5)); }
  return shadowAll(g);
}

// ---------- food ----------
const FM = {};
function fm(name, color, rough = 0.6, extra = {}) { const k = name + color; if (!FM[k]) FM[k] = new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra }); return FM[k]; }
const PLATE = {};
export function plate(r = 0.12) { const k = r.toFixed(3); if (!PLATE[k]) { PLATE[k] = _plate(r); PLATE[k].geometry.userData.keep = true; } return PLATE[k].clone(); }
function _plate(r) { const p = lathe([[0.001, 0.0], [r * 0.62, 0.0], [r * 0.7, 0.006], [r * 0.98, 0.018], [r, 0.022], [r * 0.97, 0.02], [r * 0.7, 0.009], [0.001, 0.009]], mat('ceramic'), 36); return p; }
const FOOD_CACHE = {};
export function foodModel(rec) { if (!FOOD_CACHE[rec]) { const mm = buildFood(rec); mm.traverse(o => { if (o.geometry) o.geometry.userData.keep = true; }); FOOD_CACHE[rec] = mm; } const c = FOOD_CACHE[rec].clone(true); c.userData.rec = rec; return c; }
function buildFood(rec) {
  const g = new THREE.Group(); const m = fm;
  const noise = noiseRough();
  switch (rec) {
    case 'burger': { g.add(plate(0.13));
      const bun = lathe([[0.001, 0], [0.07, 0], [0.085, 0.01], [0.088, 0.025], [0.08, 0.04], [0.001, 0.04]], m('bun', 0xc78b3d, 0.55)); g.add(at(bun, 0, 0.02, 0));
      g.add(at(cyl(0.082, 0.085, 0.03, m('patty', 0x4b2a1a, 0.7), 24), 0, 0.075, 0)); g.add(at(rbox(0.16, 0.006, 0.16, 0.002, m('cheese', 0xf0b82e, 0.35), 1).rotateY(0.4), 0, 0.094, 0));
      const lt = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 6, 18), m('lettuce', 0x6aa33a, 0.55)); lt.rotation.x = Math.PI / 2; g.add(at(lt, 0, 0.102, 0)); g.add(at(cyl(0.07, 0.07, 0.012, m('tom', 0xc9342a, 0.4), 18), 0, 0.112, 0));
      const top = lathe([[0.001, 0.04], [0.045, 0.058], [0.082, 0.045], [0.09, 0.02], [0.088, 0.0], [0.001, 0.0]], m('bun', 0xc78b3d, 0.5)); g.add(at(top, 0, 0.123, 0));
      for (let i = 0; i < 9; i++) { const sd = new THREE.Mesh(new THREE.SphereGeometry(0.005, 5, 4), m('sesame', 0xf1e3b8, 0.5)); const a = i * 2.4, r = 0.015 + (i % 3) * 0.02; sd.scale.y = 0.6; g.add(at(sd, Math.cos(a) * r, 0.178 - r * 0.6, Math.sin(a) * r)); } break; }
    case 'fries': { const box = lathe([[0.001, 0], [0.05, 0], [0.065, 0.1], [0.001, 0.1]], m('carton', 0xc9332a, 0.6), 4); box.rotation.y = Math.PI / 4; g.add(at(box, 0, 0.01, 0));
      for (let i = 0; i < 26; i++) { const a = i * 2.39, r = Math.sqrt(i / 26) * 0.045; const f = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.07 + (i % 5) * 0.01, 0.011), m('fry', 0xe8b83a - (i % 3) * 0x080400, 0.55)); f.rotation.set(Math.sin(i) * 0.2, i, Math.cos(i * 1.3) * 0.2); g.add(at(f, Math.cos(a) * r, 0.14 + (i % 4) * 0.008, Math.sin(a) * r)); } g.add(plate(0.14)); g.children[g.children.length - 1].position.y = -0.0; break; }
    case 'chicken': { g.add(plate(0.14)); for (let i = 0; i < 2; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), m('fc', 0xb0701f, 0.6, { roughnessMap: noise })); d.scale.set(1.3, 0.9, 0.9); d.position.set(-0.04 + i * 0.07, 0.05, i * 0.04 - 0.02); d.rotation.y = 0.6 + i; d.castShadow = true; g.add(d); const bone = cyl(0.008, 0.008, 0.06, m('bone', 0xefe6d2, 0.5), 8); bone.rotation.z = Math.PI / 2; bone.position.set(0.03 + i * 0.07, 0.05, i * 0.04 - 0.02); bone.rotation.y = 0.6 + i; g.add(bone); } break; }
    case 'pancakes': { g.add(plate(0.14)); for (let i = 0; i < 4; i++) g.add(at(cyl(0.085, 0.087, 0.018, m('pan', 0xd9a14e - i * 0x040201, 0.6), 24), 0, 0.03 + i * 0.019, 0)); g.add(at(rbox(0.035, 0.015, 0.035, 0.004, m('butter', 0xf3de77, 0.3), 1), 0, 0.11, 0)); const sy = lathe([[0.001, 0], [0.05, 0], [0.08, 0.02], [0.001, 0.02]], m('syrup', 0x7a3a0a, 0.06, { envMapIntensity: 1.6 })); g.add(at(sy, 0, 0.1, 0)); break; }
    case 'soup': { g.add(plate(0.14)); const bowl = lathe([[0.001, 0], [0.05, 0], [0.09, 0.05], [0.1, 0.07], [0.094, 0.07], [0.085, 0.052], [0.045, 0.012], [0.001, 0.012]], mat('ceramic'), 28); g.add(at(bowl, 0, 0.02, 0)); const liq = new THREE.Mesh(new THREE.CircleGeometry(0.087, 24), m('soupL', 0xc8402a, 0.12, { envMapIntensity: 1.4 })); liq.rotation.x = -Math.PI / 2; g.add(at(liq, 0, 0.082, 0)); const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.015, 6), m('basil', 0x3d7a2a, 0.6)); leaf.rotation.x = -Math.PI / 2; g.add(at(leaf, 0.02, 0.084, 0.01)); break; }
    case 'pasta': { g.add(plate(0.15)); const bowl = lathe([[0.001, 0], [0.055, 0], [0.1, 0.045], [0.11, 0.065], [0.104, 0.065], [0.09, 0.05], [0.05, 0.012], [0.001, 0.012]], mat('ceramic'), 28); g.add(at(bowl, 0, 0.02, 0)); for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.025 + (i % 3) * 0.012, 0.007, 6, 14), m('pst', 0xecd27a, 0.5)); t.rotation.set(Math.PI / 2 + Math.sin(i) * 0.7, Math.cos(i) * 0.7, i); t.position.set(Math.cos(i * 2) * 0.04, 0.085 + (i % 3) * 0.008, Math.sin(i * 2) * 0.04); g.add(t); } const sc = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), m('sauce', 0xb52b1c, 0.3)); sc.scale.y = 0.5; g.add(at(sc, 0, 0.11, 0)); break; }
    case 'muffin': { g.add(plate(0.12)); const cup = lathe([[0.001, 0], [0.032, 0], [0.047, 0.05], [0.0, 0.05]], m('mcup', 0xe9d9d2, 0.6)); cup.material = m('mcup', 0xe9d9d2, 0.6, { side: THREE.DoubleSide }); g.add(at(cup, 0, 0.022, 0)); const top = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m('mtop', 0xb5702f, 0.7, { roughnessMap: noise })); top.scale.y = 0.75; g.add(at(top, 0, 0.065, 0)); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 5), m('blue', 0x2a3c7a, 0.4)); const a = i * 1.1; b.position.set(Math.cos(a) * 0.03, 0.1 + 0.005 * Math.sin(i), Math.sin(a) * 0.03); g.add(b); } break; }
    case 'cake': { g.add(plate(0.15)); if (hasAsset('cake')) { const c = asset('cake'); c.scale.setScalar(0.75); c.position.y = 0.02; g.add(c); } else g.add(at(cyl(0.07, 0.07, 0.06, m('cake', 0x7a3a2a), 20), 0, 0.05, 0)); break; }
    case 'pizza': { const pl = cyl(0.16, 0.16, 0.008, mat('steelDark'), 32); g.add(at(pl, 0, 0.004, 0)); g.add(at(cyl(0.145, 0.15, 0.016, m('crust', 0xd2994d, 0.7, { roughnessMap: noise }), 32), 0, 0.016, 0)); const ch = new THREE.Mesh(new THREE.CircleGeometry(0.125, 32), m('pch', 0xe9b13c, 0.4)); ch.rotation.x = -Math.PI / 2; g.add(at(ch, 0, 0.026, 0)); for (let i = 0; i < 8; i++) { const a = i * 0.8, r = 0.04 + (i % 3) * 0.03; const p = cyl(0.021, 0.021, 0.006, m('pep', 0xa3281c, 0.45), 14); g.add(at(p, Math.cos(a) * r, 0.03, Math.sin(a) * r)); } break; }
    case 'drip': case 'tea': { const sc = lathe([[0.001, 0], [0.07, 0], [0.08, 0.008], [0.001, 0.012]], mat('ceramic')); g.add(sc); const cup = lathe([[0.001, 0.008], [0.03, 0.008], [0.048, 0.055], [0.052, 0.062], [0.048, 0.062], [0.043, 0.054], [0.026, 0.018], [0.001, 0.018]], mat('ceramic')); g.add(at(cup, 0, 0.004, 0)); const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 8, 12, Math.PI * 1.2), mat('ceramic')); hnd.position.set(0.055, 0.04, 0); hnd.rotation.z = -Math.PI / 2 - 0.3; g.add(hnd); const liq = new THREE.Mesh(new THREE.CircleGeometry(0.043, 20), rec === 'tea' ? m('teaL', 0xa05a1a, 0.05, { envMapIntensity: 1.6 }) : mat('coffeeLiquid')); liq.rotation.x = -Math.PI / 2; g.add(at(liq, 0, 0.056, 0)); break; }
    case 'latte': { const sc = lathe([[0.001, 0], [0.075, 0], [0.085, 0.008], [0.001, 0.012]], mat('ceramic')); g.add(sc); const mug = lathe([[0.001, 0.01], [0.04, 0.01], [0.052, 0.07], [0.054, 0.1], [0.049, 0.1], [0.047, 0.072], [0.036, 0.02], [0.001, 0.02]], mat('ceramic')); g.add(at(mug, 0, 0.004, 0)); const foam = new THREE.Mesh(new THREE.CircleGeometry(0.048, 22), m('foam', 0xe9d3b0, 0.5)); foam.rotation.x = -Math.PI / 2; g.add(at(foam, 0, 0.098, 0)); const art = new THREE.Mesh(new THREE.CircleGeometry(0.026, 14), m('art', 0xb98a58, 0.5)); art.rotation.x = -Math.PI / 2; g.add(at(art, 0, 0.099, 0)); break; }
    case 'shake': { const gl = lathe([[0.001, 0], [0.035, 0], [0.05, 0.16], [0.052, 0.17]], mat('glass')); g.add(at(gl, 0, 0.0, 0)); const li = lathe([[0.001, 0.004], [0.034, 0.004], [0.047, 0.13], [0.001, 0.13]], m('shk', 0xf0b7c4, 0.25)); g.add(at(li, 0, 0.0, 0)); const cr = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), m('crm', 0xfdf7ec, 0.5)); cr.scale.y = 0.7; g.add(at(cr, 0, 0.13, 0)); const ch = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), m('chy', 0xb0141e, 0.2)); g.add(at(ch, 0, 0.175, 0)); const st = cyl(0.004, 0.004, 0.14, m('str', 0xd9433c, 0.4), 6); st.rotation.z = 0.2; g.add(at(st, 0.01, 0.19, 0)); break; }
    case 'smoothie': { const gl = lathe([[0.001, 0], [0.035, 0], [0.05, 0.16], [0.052, 0.17]], mat('glass')); g.add(gl); const li = lathe([[0.001, 0.004], [0.034, 0.004], [0.048, 0.15], [0.001, 0.15]], m('smo', 0x6b2a5c, 0.2)); g.add(li); const st = cyl(0.004, 0.004, 0.16, m('str2', 0x5aa24a, 0.4), 6); st.rotation.z = -0.15; g.add(at(st, -0.01, 0.2, 0)); const br = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), m('brr', 0x8a1c3c, 0.3)); g.add(at(br, 0.02, 0.155, 0)); break; }
    default: g.add(at(cyl(0.06, 0.06, 0.05, m('x', 0xcccccc), 12), 0, 0.03, 0));
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.rec = rec; return g;
}
export function tintFood(g, q) { // good = normal, under = pale, burnt = black
  g.traverse(o => { if (o.isMesh && o.material) { if (!o.userData.orig) { o.userData.orig = o.material; } const base = o.userData.orig; if (q === 'good') { o.material = base; return; } if (!base.userData.tints) base.userData.tints = {}; if (!base.userData.tints[q]) { const c = base.clone(); if (q === 'burnt') { c.color.multiplyScalar(0.22); c.roughness = 0.95; } else c.color.lerp(new THREE.Color(0xf0d9c2), 0.45); base.userData.tints[q] = c; } o.material = base.userData.tints[q]; } });
}
let TRAY = null;
export function buildTray() { if (!TRAY) { TRAY = new THREE.Group(); const t = rbox(0.42, 0.02, 0.32, 0.008, mat('steelDark'), 2); t.position.y = 0.01; t.geometry.userData.keep = true; TRAY.add(t); } return TRAY.clone(true); }

// ---------- car ----------
export function buildCar(color = '#8c2f2f') {
  const g = new THREE.Group(); const paintM = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 });
  const L = 4.5, W = 1.82; const glassM = new THREE.MeshPhysicalMaterial({ color: 0x0d151b, roughness: 0.04, metalness: 0.3, envMapIntensity: 1.6, clearcoat: 1 }); const dark = paint(0x16171a, { rough: 0.7 });
  const lower = rbox(W, 0.62, L, 0.2, paintM, 5); lower.position.set(0, 0.66, 0); g.add(lower);
  const hood = rbox(W - 0.1, 0.12, 1.2, 0.06, paintM, 3); hood.position.set(0, 0.99, 1.4); hood.rotation.x = 0.06; g.add(hood); const trunk = rbox(W - 0.1, 0.1, 0.9, 0.06, paintM, 3); trunk.position.set(0, 0.99, -1.65); g.add(trunk);
  const cs = new THREE.Shape(); cs.moveTo(-1.05, 0); cs.lineTo(1.1, 0); cs.quadraticCurveTo(0.8, 0.5, 0.45, 0.56); cs.lineTo(-0.55, 0.56); cs.quadraticCurveTo(-0.9, 0.5, -1.05, 0);
  const cg = new THREE.ExtrudeGeometry(cs, { depth: W - 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 10 }); cg.translate(0, 0, -(W - 0.3) / 2); cg.rotateY(Math.PI / 2); const cab = new THREE.Mesh(cg, paintM); cab.position.set(0, 0.97, -0.25); cab.castShadow = true; g.add(cab);
  const gs = new THREE.Shape(); gs.moveTo(-0.92, 0.04); gs.lineTo(0.98, 0.04); gs.quadraticCurveTo(0.74, 0.46, 0.42, 0.5); gs.lineTo(-0.52, 0.5); gs.quadraticCurveTo(-0.8, 0.44, -0.92, 0.04);
  const gg = new THREE.ExtrudeGeometry(gs, { depth: W - 0.22, bevelEnabled: false }); gg.translate(0, 0, -(W - 0.22) / 2); gg.rotateY(Math.PI / 2); const gl = new THREE.Mesh(gg, glassM); gl.position.set(0, 0.98, -0.25); g.add(gl);
  for (const sx of [-1, 1]) for (const sz of [-1.38, 1.36]) { const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 22), dark); arch.rotation.z = Math.PI / 2; arch.position.set(sx * (W / 2 - 0.02), 0.4, sz); g.add(arch);
    const wh = new THREE.Group(); const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 28), paint(0x151515, { rough: 0.9 })); tire.rotation.z = Math.PI / 2; wh.add(tire); const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.25, 20), mat('chrome')); rim.rotation.z = Math.PI / 2; wh.add(rim); for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.035, 0.34), mat('steelDark')); sp.rotation.x = k * Math.PI / 5; wh.add(sp); } wh.position.set(sx * (W / 2 - 0.1), 0.33, sz); wh.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(wh); }
  for (const sx of [-1, 1]) { const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.11, 0.06), new THREE.MeshStandardMaterial({ color: 0xfff6dd, emissive: 0xfff2cc, emissiveIntensity: 0.5 })); hl.position.set(sx * 0.62, 0.8, L / 2 - 0.02); g.add(hl); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.05), new THREE.MeshStandardMaterial({ color: 0x8a0f0f, emissive: 0x7a0000, emissiveIntensity: 0.6 })); tl.position.set(sx * 0.62, 0.86, -L / 2 + 0.02); g.add(tl); const mir = rbox(0.14, 0.09, 0.1, 0.03, paintM, 2); mir.position.set(sx * (W / 2 + 0.02), 1.08, 0.55); g.add(mir); }
  const grille = rbox(0.9, 0.16, 0.06, 0.03, dark, 2); grille.position.set(0, 0.62, L / 2 - 0.01); g.add(grille); const bump = rbox(W - 0.1, 0.16, 0.14, 0.06, mat('steelDark'), 2); bump.position.set(0, 0.44, L / 2 - 0.04); g.add(bump); const bump2 = bump.clone(); bump2.position.z = -L / 2 + 0.04; g.add(bump2);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), new THREE.MeshStandardMaterial({ color: 0xf3efe2, roughness: 0.5 })); plate.position.set(0, 0.55, -L / 2 - 0.0); plate.rotation.y = Math.PI; g.add(plate);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(contactShadow(2.6, 5.4, 0.75)); return g;
}
