// Corner Cafe - bootstrap, game loop, input.
import * as THREE from 'three';
import { Sim } from './sim.js';
import { World } from './world.js';
import { View } from './view.js';
import { loadAssets, get as asset } from './assets.js';
import { loadPeopleData } from './people.js';
import { setAniso } from './tex.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { loadSave, writeSave, clearSave } from './save.js';
import { MIN_PER_SEC } from './data.js';
import { validate } from './validate.js';
import { Manager } from './manager.js';

const Q = new URLSearchParams(location.search);
const $ = id => document.getElementById(id);
const setLoad = (f, msg) => { $('lbar').firstElementChild.style.width = (f * 100) + '%'; if (msg) $('lmsg').textContent = msg; };

async function boot() {
  const canvas = $('gl'); const mobile = /iPhone|iPad|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.outputColorSpace = THREE.SRGBColorSpace;
  setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const qual = Q.get('quality') || 'auto'; let ratioCap = qual === 'low' ? 1 : Math.min(devicePixelRatio, 2); let ratio = ratioCap; if (mobile && qual === 'auto') ratio = Math.min(ratioCap, 1.5);
  // save
  const saved = Q.has('fresh') ? null : loadSave(); const seed = Q.has('seed') ? +Q.get('seed') : (Date.now() & 0xffff);
  let sim; try { sim = new Sim(seed, saved && saved.data); } catch (e) { console.warn('save unusable, starting fresh', e); sim = new Sim(seed, null); sim.saveError = 'Your old save could not be read, so a fresh cafe was started.'; }
  if (saved && saved.error) sim.saveError = saved.error;
  if (Q.has('hour')) sim.clock = +Q.get('hour') * 60; if (Q.has('weather')) sim.weather = Q.get('weather');
  setLoad(0.08, 'Loading props...');
  await loadAssets(f => setLoad(0.08 + f * 0.3));
  setLoad(0.4, 'Meeting the staff...'); await loadPeopleData();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 140);
  const world = new World(renderer, sim, { quality: qual === 'low' ? 'low' : 'high' });
  setLoad(0.55, 'Building the cafe...'); await world.init();
  const view = new View(world, sim, camera, $('tags'));
  setLoad(0.85, 'Polishing icons...'); view.renderIcons(renderer, world.envTex);
  const audio = new Audio(sim); const ui = new UI(sim, view, world, audio, { saveNow: () => writeSave(sim), clearSave, renderer });
  window.CAFE = { sim, world, view, ui, renderer, camera, THREE, audio, validate: () => validate(sim, world) };
  setLoad(1, 'Ready'); await new Promise(r => setTimeout(r, 120)); $('loading').style.display = 'none';
  if (sim.saveError) ui.toast(sim.saveError, 'bad');
  // CEO manager seat: only builds itself for the signed-in owner (or ?ceo=test on a dev host). Never blocks the game.
  const ceo = new Manager(sim, ui); ui.ceo = ceo; window.CAFE.ceo = ceo; ceo.init().then(() => { if (ceo.available && ceo.on && sim.phase === 'prep') ceo.point('day_start'); }).catch(() => { });

  function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1 ? 38 : 32; ui.onResize(w, h); fitView(); }
  // 12/13 (Jaron, on his iPhone): the top bar hid the tops of the kitchen appliances. When the phone is sideways, shift the
  // picture down by part of the top bar's height (a lens shift, no extra zoom) so the back wall sits below the bar.
  function fitView() { const w = innerWidth, h = innerHeight;
    const hudB = Math.max(...['topl', 'topr'].map(id => { const e = $(id); return e ? e.getBoundingClientRect().bottom : 0; }));
    const shift = w >= h ? Math.round(Math.min(h * 0.16, hudB * 0.6)) : 0; if (w < h) { /* 12/13 fix pass 2: portrait sets its own lens shift every frame (js/view.js portraitCamera) */ } else if (shift > 0) camera.setViewOffset(w, h, 0, -shift, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200)); resize(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitView);
  if (window.visualViewport) visualViewport.addEventListener('resize', resize);
  // input
  const keys = new Set(); let stickV = { x: 0, z: 0 };
  addEventListener('keydown', e => { if (e.repeat) return; keys.add(e.code); if (e.code === 'Space' || e.code === 'KeyE') { ui.pressA(true); e.preventDefault(); } if (e.code === 'KeyQ' || e.code === 'KeyF') ui.pressB(true); if (e.code === 'Escape') ui.togglePanel('menu'); if (e.code === 'KeyB') ui.togglePanel('shop'); if (e.code === 'KeyH') ui.togglePanel('staff'); if (e.code === 'KeyM') ui.togglePanel('map'); audio.unlock(); });
  addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'Space' || e.code === 'KeyE') ui.pressA(false); });
  const clearInputs = () => { keys.clear(); ui.releaseAll(); };
  addEventListener('blur', clearInputs); document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInputs(); audio.suspend(); writeSave(sim); } else audio.resume(); });
  addEventListener('pagehide', () => { writeSave(sim); });
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
  // frame loop with fixed sim step
  let last = performance.now(), acc = 0, t = 0, frames = 0, fpsT = 0, slow = 0, paused = false; const STEP = 1 / 60; let lastSave = 0; let qLevel = 0;
  window.CAFE.setPaused = p => { paused = p; };
  function frame(now) {
    requestAnimationFrame(frame); let dt = (now - last) / 1000; last = now; if (dt > 0.25) dt = 0.25; t += dt;
    const modal = ui.modalOpen();
    // movement input
    let ix = 0, iz = 0; if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1; if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1; if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
    const sv = ui.stick; if (sv && (sv.x || sv.z)) { ix = sv.x; iz = sv.z; }
    sim.input = modal ? { x: 0, z: 0 } : { x: ix, z: iz };
    if (!paused && !(modal && ui.pauseOnModal)) { acc += dt; let n = 0; while (acc >= STEP && n < 6) { sim.update(STEP); acc -= STEP; n++; } if (n === 6) acc = 0; } else acc = 0;
    // world sync
    if (sim.events.length) ui.handleEvents(sim.events.splice(0));
    world.setTime(sim.clock / 60, sim.weather, dt); world.update(dt, t);
    if (sim._lotSeen !== sim.lot || sim._rebuild) { sim._lotSeen = sim.lot; sim._rebuild = false; world.rebuildShell(); world.syncPlaced(true); }
    ui.update(dt); if (ceo.available && !paused) ceo.update(dt);
    const ac = ui.currentAction; view.setMarker(ui.settings && ui.currentAction && !sim.player.busy ? ui.currentAction : null);
    view.update(dt, camera.aspect, innerWidth, innerHeight, frames < 3);
    audio.update(dt, sim, view);
    if (sim.settings.clay) { if (!scene_override) { scene_override = new THREE.MeshStandardMaterial({ color: 0x707070, roughness: 0.9 }); } world.scene.overrideMaterial = scene_override; } else world.scene.overrideMaterial = null;
    renderer.render(world.scene, camera); frames++;
    // adaptive quality: step down if slow
    fpsT += dt; if (fpsT >= 2.5) { const fps = frames / fpsT; window.CAFE.fps = fps; frames = 0; fpsT = 0; if (qual === 'auto' && !Q.has('shot')) { if (fps < 42) slow++; else slow = Math.max(0, slow - 1); if (slow >= 2 && qLevel < 4) { qLevel++; slow = 0; if (qLevel === 1 && ratio > 1.25) { ratio = Math.max(1.25, ratio - 0.5); } else if (qLevel === 2) { world.sun.shadow.mapSize.set(1024, 1024); world.sun.shadow.map && world.sun.shadow.map.dispose(); world.sun.shadow.map = null; ratio = Math.max(1, ratio - 0.25); } else if (qLevel === 3) { world.lamps.forEach((l, i) => { if (i > 1) l.visible = false; }); ratio = 1; } else { ratio = 0.85; } window.CAFE.qLevel = qLevel; resize(); } } }
    if (sim.phase === 'summary') { } if (t - lastSave > 25) { lastSave = t; if (sim.phase !== 'open') writeSave(sim); }
  }
  let scene_override = null; requestAnimationFrame(frame); window.READY = 1;
}
boot().catch(e => { console.error(e); const m = $('lmsg'); if (m) m.textContent = 'Something went wrong while loading: ' + e.message; window.BOOTERR = String(e && e.stack || e); });
