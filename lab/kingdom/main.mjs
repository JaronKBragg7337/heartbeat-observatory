// Kingdom, ring 1: the throne room and the treasury vault. Looks: Fable 5.2. A Heartbeat Observatory game.
// The stone, timber and light are baked in Blender (blender/build_hall.py); this file shows them and adds what moves:
// people, flames, dust in the light shafts, banners, the coin in the vault.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SUN_GLSL, makePeople } from './people.mjs';
import { makeTreasury, money } from './treasury.mjs';

const Q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const A = './assets/';
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050403);
const camera = new THREE.PerspectiveCamera(55, 2, 0.08, 120);
const U = { time: { value: 0 }, exposure: { value: 1.0 } };

// ---------- loading ----------
const manager = new THREE.LoadingManager();
manager.onProgress = (u, n, t) => { $('bar').style.width = Math.round(n / t * 100) + '%'; };
const texL = new THREE.TextureLoader(manager), gltfL = new GLTFLoader(manager), hdrL = new RGBELoader(manager);
const texCache = {};
function tex(file, { srgb = true, repeat = true } = {}) {
  const k = file + srgb; if (texCache[k]) return texCache[k];
  const t = texL.load(A + file); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.flipY = false; t.anisotropy = 4; return (texCache[k] = t);
}
const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.colorSpace = THREE.SRGBColorSpace; white.needsUpdate = true;
const glb = (f) => new Promise((ok, no) => gltfL.load(A + f, (g) => ok(g), undefined, no));
const hdr = (f) => new Promise((ok, no) => hdrL.load(A + f, (t) => ok(t), undefined, no));

// ---------- materials for the baked rooms ----------
const LM_DECODE = `vec3 lmLight(sampler2D m, vec2 uv){ vec3 s = pow(texture2D(m, uv).rgb, vec3(2.2)); return 1.5 * s / (1.0 - min(s, vec3(0.992))); }`;
function staticMat({ map, tint, lm, rushes = false, sway = false, haze = null, gain = 1 }) {
  const m = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, lm: { value: lm }, tint: { value: new THREE.Color().setRGB(tint[0], tint[1], tint[2]) }, exposure: U.exposure, time: U.time,
      rush: { value: rushes ? tex('tex/rushes.webp') : null }, haze: { value: haze }, gain: { value: gain } },
    defines: Object.assign({}, rushes ? { RUSH: 1 } : {}, sway ? { SWAY: 1 } : {}),
    vertexShader: `attribute vec2 uv1; varying vec2 vUv; varying vec2 vUv1; varying vec3 vW; uniform float time;
      void main(){ vUv = uv; vUv1 = uv1; vec3 p = position;
        vec4 w = modelMatrix * vec4(p, 1.0);
        #ifdef SWAY
          float hang = clamp(1.0 - uv.y, 0.0, 1.0); hang *= hang;
          vec3 dir = abs(normalize(mat3(modelMatrix) * normal));
          w.xyz += dir * hang * (0.035 * sin(time * 0.8 + w.x * 1.3 + w.z * 0.9) + 0.015 * sin(time * 1.9 + w.y * 3.0 + w.z));
        #endif
        vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform sampler2D lm; uniform vec3 tint; uniform float exposure; uniform float gain;
      varying vec2 vUv; varying vec2 vUv1; varying vec3 vW;
      #ifdef RUSH
        uniform sampler2D rush; uniform sampler2D haze;
      #endif
      ${LM_DECODE}
      void main(){ vec3 a = texture2D(map, vUv).rgb * tint;
        #ifdef RUSH
          vec4 r = texture2D(rush, vW.xz / 2.3); float thick = smoothstep(0.2, 0.75, texture2D(haze, vW.xz / 11.0).r);
          vec4 r2 = texture2D(rush, vW.zx / 1.7 + 0.37);
          a = mix(a, r2.rgb * 0.8, r2.a * thick * 0.9); a = mix(a, r.rgb, r.a * (0.45 + 0.55 * thick));
        #endif
        gl_FragColor = vec4(a * lmLight(lm, vUv1) * exposure * gain, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return m;
}
function matFile(pic) { return !pic ? null : pic.startsWith('src:') ? 'tex/' + pic.slice(4) + '.webp' : 'tex/' + pic.slice(4); }

// ---------- the world ----------
let W, DIR, env = {}, groups = { hall: new THREE.Group(), vault: new THREE.Group() }, people = null, treasury = null;
scene.add(groups.hall, groups.vault);
const flamesByRoom = { hall: [], vault: [] };

async function loadRoom(name, lmName, room, opt = {}) {
  const g = await glb('world/' + name + '.glb'); const lm = lmName ? tex('world/' + lmName + '_lm.webp', { srgb: false, repeat: false }) : null;
  if (lm) { lm.anisotropy = 1; lm.generateMipmaps = false; lm.minFilter = THREE.LinearFilter; }       // no mips: islands must not bleed into each other
  g.scene.traverse((o) => {
    if (!o.isMesh) return;
    const mn = o.material.name, def = W.mats[mn] || [null, [1, 1, 1]], file = matFile(def[0]);
    const cloth = name === 'hall_cloth';
    if (!lm) o.material = glowMat(mn, file);
    else o.material = staticMat({ map: file ? tex(file) : white, tint: def[1], lm, rushes: mn === 'floor', sway: cloth, haze: tex('tex/haze.png', { srgb: false }), gain: cloth ? 1.7 : (opt.gain || 1) });
    if (cloth) o.material.side = THREE.DoubleSide;
    o.matrixAutoUpdate = false; o.updateMatrix(); o.frustumCulled = false;
  });
  groups[room].add(g.scene); return g.scene;
}
function glowMat(mn, file) {
  if (mn === 'glass') return new THREE.ShaderMaterial({ uniforms: { map: { value: tex(file) }, time: U.time }, toneMapped: true,
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vW;
      void main(){ vec3 g = texture2D(map, vUv).rgb; float sunside = smoothstep(4.0, 6.0, vW.x); float south = smoothstep(-27.0, -28.5, vW.z);
        vec3 c = mix(vec3(0.62, 0.78, 1.0) * 1.5, vec3(1.0, 0.86, 0.6) * 5.5, sunside); c = mix(c, vec3(0.95, 0.9, 0.8) * 2.6, south);
        gl_FragColor = vec4(g * c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  if (mn === 'outside') { const m = new THREE.MeshBasicMaterial({ map: tex(file, { repeat: false }) }); m.color.setRGB(1.5, 1.4, 1.2); return m; }
  if (mn === 'ember') { const m = new THREE.MeshBasicMaterial({ map: tex('tex/glow.jpg', { repeat: false }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); m.color.setRGB(2.6, 0.7, 0.12); m.userData.ember = true; return m; }
  const m = new THREE.MeshBasicMaterial(); m.color.setRGB(1.3, 1.7, 2.6); return m;      // the sky seen through the loop
}

// ---------- light shafts through the west windows, and the dust in them ----------
function makeShafts() {
  const d = DIR, win = W.win, dm = W.dims, XW = dm.hw + dm.depth; const pos = [], cy = [], idx = [];
  const n = 12, w = win.wo, ol = [[-w / 2, win.sillo]];
  for (let i = 0; i <= n; i++) { const a = -w / 2 * Math.cos(Math.PI * i / n); ol.push([a, win.spring + Math.sqrt(Math.max(w * w - (Math.abs(a) + w / 2) ** 2, 0))]); }
  ol.push([w / 2, win.sillo]);
  for (const wd of W.windows) {
    if (wd.side < 0) continue;
    const base = pos.length / 3, c = new THREE.Vector3(); const P0 = [], P1 = [];
    for (const [a, h] of ol) {
      const p0 = new THREE.Vector3(XW, h, -(wd.y + a));
      let t = (h - 0.02) / -d.y; const tw = (p0.x + dm.hw - 0.03) / -d.x;
      const yb = -(p0.z + d.z * t); if (yb < dm.daisY) t = (h - dm.daisZ - 0.02) / -d.y;
      t = Math.min(t, tw); const p1 = p0.clone().addScaledVector(d, t); P0.push(p0); P1.push(p1); c.add(p0).add(p1);
    }
    c.multiplyScalar(1 / (2 * ol.length));
    for (const p of P0.concat(P1)) { pos.push(p.x, p.y, p.z); cy.push(wd.y); }
    const N = ol.length, tri = (a, b, c2) => {       // wound so the outside faces away from the middle of the beam
      const pa = new THREE.Vector3().fromArray(pos, (base + a) * 3), pb = new THREE.Vector3().fromArray(pos, (base + b) * 3), pc = new THREE.Vector3().fromArray(pos, (base + c2) * 3);
      const nrm = pb.clone().sub(pa).cross(pc.clone().sub(pa)); const out = pa.clone().add(pb).add(pc).multiplyScalar(1 / 3).sub(c);
      if (nrm.dot(out) >= 0) idx.push(base + a, base + b, base + c2); else idx.push(base + a, base + c2, base + b);
    };
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri(i, j, N + j); tri(i, N + j, N + i); }
    for (let i = 1; i < N - 1; i++) tri(N, N + i, N + i + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aCy', new THREE.Float32BufferAttribute(cy, 1)); g.setIndex(idx);
  const M = new THREE.Matrix3().set(0, 0, d.x, 0, 1, d.y, -1, 0, d.z).invert();      // columns: along the wall, up, along the sun
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: U.time, Minv: { value: M }, haze: { value: tex('tex/haze.png', { srgb: false }) }, box: { value: new THREE.Vector4(w / 2, win.sillo, win.spring + w * 0.72, XW) }, power: { value: 1.0 } },
    vertexShader: `attribute float aCy; varying vec3 vW; varying float vCy; void main(){ vCy = aCy; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform mat3 Minv; uniform sampler2D haze; uniform float time; uniform vec4 box; uniform float power; varying vec3 vW; varying float vCy;
      void main(){ vec3 O = vec3(box.w, 0.0, -vCy); vec3 pB = Minv * (vW - O); vec3 cB = Minv * (cameraPosition - O); vec3 dd = pB - cB;
        dd += vec3(equal(dd, vec3(0.0))) * 1e-5;
        vec3 lo = vec3(-box.x, box.y, 0.0), hi = vec3(box.x, box.z, 1e4);
        vec3 t0 = (lo - cB) / dd, t1 = (hi - cB) / dd; vec3 tm = min(t0, t1);
        float tn = clamp(max(max(tm.x, tm.y), tm.z), 0.0, 1.0);
        float len = (1.0 - tn) * distance(vW, cameraPosition);
        vec3 mid = mix(cB, pB, 0.5 + 0.5 * tn);
        float n = texture2D(haze, vec2(mid.x * 0.5 + mid.z * 0.11 + time * 0.012, mid.y * 0.3 - time * 0.02)).r;
        float n2 = texture2D(haze, vec2(mid.z * 0.21 - time * 0.01, mid.y * 0.5 + mid.x * 0.3)).r;
        float glow = 1.0 - exp(-len * 0.07 * (0.45 + 1.1 * n * n2 * 2.0));
        float fade = mix(1.0, 0.5, clamp(pB.z / 15.0, 0.0, 1.0));
        gl_FragColor = vec4(vec3(1.0, 0.82, 0.55) * glow * fade * power, 1.0); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; groups.hall.add(mesh); return mesh;
}
function makeDust() {
  const N = 700, p = new Float32Array(N * 3), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) { p[i * 3] = -5.2 + Math.random() * 10.6; p[i * 3 + 1] = 0.3 + Math.random() * 6.5; p[i * 3 + 2] = -1 - Math.random() * 26; ph[i] = Math.random() * 100; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: U.time, uSunDir: { value: DIR }, px: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float ph; uniform float time; uniform float px; varying float vA; ${SUN_GLSL}
      void main(){ vec3 p = position; p.x += sin(time * 0.11 + ph) * 0.5; p.y += sin(time * 0.07 + ph * 1.7) * 0.4 - mod(time * 0.012 + ph, 1.0) * 0.5; p.z += cos(time * 0.09 + ph * 0.6) * 0.5;
        vA = sunMask(p) * (0.55 + 0.45 * sin(time * 1.3 + ph * 9.0));
        vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = px * clamp(9.0 / -mv.z, 0.8, 4.0); }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * vA * smoothstep(0.5, 0.1, r) * 0.8, 1.0); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; groups.hall.add(pts);
}

// ---------- flames and their glow (one draw per room) ----------
function makeFlames(room, list) {
  const quad = new THREE.InstancedBufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  quad.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); quad.setIndex([0, 1, 2, 0, 2, 3]);
  const ip = [], is = [];
  for (const f of list) { ip.push(f.p[0], f.p[1], f.p[2]); is.push(f.s, Math.random() * 10, 0); ip.push(f.p[0], f.p[1] + 0.03 * f.s, f.p[2]); is.push(f.s, Math.random() * 10, 1); }
  quad.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(ip), 3)); quad.setAttribute('iSet', new THREE.InstancedBufferAttribute(new Float32Array(is), 3));
  quad.instanceCount = ip.length / 3;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: U.time, flame: { value: tex('tex/flame.jpg', { repeat: false }) }, glow: { value: tex('tex/glow.jpg', { repeat: false }) } },
    vertexShader: `attribute vec3 iPos; attribute vec3 iSet; uniform float time; varying vec2 vUv; varying vec3 vSet; varying float vF;
      void main(){ vUv = uv; vSet = iSet; float s = iSet.x; float t = time * 7.0 + iSet.y * 3.0;
        vF = 0.82 + 0.12 * sin(t * 1.3) + 0.08 * sin(t * 2.9 + 1.0);
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vec3 up = vec3(0.0, 1.0, 0.0); vec3 p;
        if (iSet.z < 0.5) { float w = 0.055 * s, h = 0.13 * s * (0.9 + 0.2 * vF); p = iPos + right * position.x * w + up * position.y * h; p.y -= 0.012 * s; }
        else { vec3 cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float g = 0.55 * sqrt(s); p = iPos + right * position.x * g + cu * (position.y - 0.5) * g; }
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform sampler2D flame; uniform sampler2D glow; uniform float time; varying vec2 vUv; varying vec3 vSet; varying float vF;
      void main(){ vec3 c;
        if (vSet.z < 0.5) { float f = time * 9.0 + vSet.y * 4.0; float a = floor(mod(f, 4.0)), b = mod(a + 1.0, 4.0), k = fract(f);
          vec3 A = texture2D(flame, vec2((vUv.x + a) * 0.25, vUv.y)).rgb, B = texture2D(flame, vec2((vUv.x + b) * 0.25, vUv.y)).rgb; c = mix(A, B, k) * vec3(2.4, 1.9, 1.3); }
        else c = texture2D(glow, vUv).rgb * vec3(1.0, 0.5, 0.16) * 0.42 * vF;
        gl_FragColor = vec4(c, 1.0); }` });
  const mesh = new THREE.Mesh(quad, m); mesh.frustumCulled = false; mesh.renderOrder = 7; groups[room].add(mesh);
}

// ---------- views ----------
const view = { room: 'hall', mode: 'seat', yaw: 0, pitch: 0, tyaw: 0, tpitch: 0, lim: null, base: new THREE.Vector3(), yaw0: 0, pitch0: 0 };
function setView(room, mode) {
  view.room = room; view.mode = mode; groups.hall.visible = room === 'hall'; groups.vault.visible = room === 'vault';
  scene.environment = env[room] || null;
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const eye = people && people.kingEye ? people.kingEye() : v3(W.hall.eye);
  if (room === 'hall' && mode === 'seat') { view.base = eye; view.yaw0 = 0; view.pitch0 = -0.02; view.lim = [2.0, 0.62, 0.8]; }
  if (room === 'hall' && mode === 'shoulder') { view.base = eye.clone().add(new THREE.Vector3(0.5, 0.2, 0.86)); view.yaw0 = 0.14; view.pitch0 = -0.07; view.lim = [0.8, 0.4, 0.45]; }
  if (room === 'vault') { const e = v3(W.vault.eye), l = v3(W.vault.look).sub(e); view.base = e; view.yaw0 = Math.atan2(-l.x, -l.z); view.pitch0 = Math.atan2(l.y, Math.hypot(l.x, l.z)); view.lim = [3.3, 0.75, 0.5]; }
  if (Q.has('cam')) { const c = Q.get('cam').split(',').map(Number), l = Q.get('look').split(',').map(Number); view.base.set(c[0], c[1], c[2]); const d = new THREE.Vector3(l[0] - c[0], l[1] - c[1], l[2] - c[2]);
    view.yaw0 = Math.atan2(-d.x, -d.z); view.pitch0 = Math.atan2(d.y, Math.hypot(d.x, d.z)); if (people) people.setView(room, 'shoulder'); }       // debug camera for looks checks
  view.yaw = view.tyaw = 0; view.pitch = view.tpitch = 0;
  $('viewBtn').textContent = room === 'vault' ? 'Back to the hall' : mode === 'seat' ? 'Over the shoulder' : 'From the chair';
  $('spot').querySelector('span').textContent = room === 'hall' ? 'Treasury' : 'Back to the hall';
  if (people && !Q.has('cam')) people.setView(room, mode);
  canvas.setAttribute('aria-label', room === 'vault' ? 'The treasury vault under the hall' : 'The great hall, seen from the king\'s chair');
}
let busy = false, demo = 0; const DEMO = [20800, 86400, 40, 2640, 9000];
function go(room, mode) {
  if (busy) return; busy = true; $('fade').classList.add('on');
  setTimeout(() => { setView(room, mode); setTimeout(() => { $('fade').classList.remove('on'); busy = false; }, 120); }, 400);
}
function spotPos() { const a = view.room === 'hall' ? W.hall.stair : W.vault.stair; return new THREE.Vector3(a[0], a[1], a[2]); }
const drag = { on: false, x: 0, y: 0, moved: 0, t: 0 };
canvas.addEventListener('pointerdown', (e) => { drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.t = performance.now(); canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  if (!drag.on) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  const k = 0.0042 * (camera.fov / 55); view.tyaw = THREE.MathUtils.clamp(view.tyaw + dx * k, -view.lim[0], view.lim[0]); view.tpitch = THREE.MathUtils.clamp(view.tpitch + dy * k, -view.lim[2], view.lim[1]);
});
const endDrag = (e) => {
  if (!drag.on) return; drag.on = false;
  if (drag.moved < 10 && performance.now() - drag.t < 600) {       // a tap: is it on the stair?
    const near = (v, r) => { const p = v.project(camera); return p.z < 1 && Math.hypot((p.x * 0.5 + 0.5) * innerWidth - e.clientX, (-p.y * 0.5 + 0.5) * innerHeight - e.clientY) < r; };
    if (near(spotPos(), 90)) useStair();
    else if (view.room === 'vault' && treasury && near(treasury.chestPos.clone(), 120)) { demo = (demo + 1) % DEMO.length; setTreasury(DEMO[demo]); }       // looks test: tap the chest to see it fill and empty
  }
};
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', () => { drag.on = false; });
function useStair() { go(view.room === 'hall' ? 'vault' : 'hall', 'seat'); }
$('spot').addEventListener('click', useStair);
$('viewBtn').addEventListener('click', () => { if (view.room === 'vault') useStair(); else go('hall', view.mode === 'seat' ? 'shoulder' : 'seat'); });
$('creditsBtn').addEventListener('click', () => { $('credits').hidden = false; });
$('closeCredits').addEventListener('click', () => { $('credits').hidden = true; });
$('credits').addEventListener('click', (e) => { if (e.target === $('credits')) $('credits').hidden = true; });
addEventListener('keydown', (e) => { if (e.key === 'c') $('viewBtn').click(); if (e.key === 'v') useStair(); });

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w >= h ? 55 : 82; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));

// ---------- start ----------
const clock = new THREE.Clock(); let frames = 0;
async function start() {
  W = await (await fetch(A + 'world/world.json')).json();
  DIR = new THREE.Vector3(W.sun[0], W.sun[1], W.sun[2]).normalize();
  const pm = new THREE.PMREMGenerator(renderer);
  const jobs = [
    loadRoom('hall_floor', 'hall_floor', 'hall'), loadRoom('hall_walls', 'hall_walls', 'hall'), loadRoom('hall_roof', 'hall_roof', 'hall'),
    loadRoom('hall_props', 'hall_props', 'hall'), loadRoom('hall_cloth', 'hall_cloth', 'hall'), loadRoom('hall_glow', null, 'hall'),
    loadRoom('vault', 'vault', 'vault'), loadRoom('vault_glow', null, 'vault'),
    hdr('world/env_hall.hdr').then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; env.hall = pm.fromEquirectangular(t).texture; t.dispose(); }),
    hdr('world/env_vault.hdr').then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; env.vault = pm.fromEquirectangular(t).texture; t.dispose(); }),
  ];
  const ctx = { THREE, scene, groups, W, DIR, U, tex, glb, A, white, renderer, Q, LM_DECODE, merge: mergeGeometries };
  jobs.push(makePeople(ctx).then((p) => { people = p; }));
  jobs.push(makeTreasury(ctx).then((t) => { treasury = t; }));
  await Promise.all(jobs); pm.dispose();
  for (const f of W.flames) flamesByRoom[f.w].push(f);
  const h = W.hall.hearth;
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; flamesByRoom.hall.push({ p: [h[0] + Math.cos(a) * 0.2 * (i % 3) * 0.6, h[1] - 0.05 + (i % 2) * 0.1, h[2] + Math.sin(a) * 0.2 * (i % 3) * 0.6], s: 4.5 + (i % 3) * 1.6 }); }
  makeFlames('hall', flamesByRoom.hall); makeFlames('vault', flamesByRoom.vault);
  makeShafts(); makeDust();
  const pence = Q.has('treasury') ? parseInt(Q.get('treasury'), 10) : 20800;
  setTreasury(pence);
  resize(); setView(Q.get('room') === 'vault' ? 'vault' : 'hall', Q.get('view') === 'shoulder' ? 'shoulder' : 'seat');
  if (Q.has('yaw')) view.tyaw = view.yaw = parseFloat(Q.get('yaw')); if (Q.has('pitch')) view.tpitch = view.pitch = parseFloat(Q.get('pitch'));
  renderer.compile(scene, camera);
  $('hud').hidden = Q.get('hud') === '0'; $('keys').hidden = Q.get('hud') === '0'; $('spot').hidden = Q.get('hud') === '0';
  $('loading').classList.add('done'); setTimeout(() => { $('loading').style.display = 'none'; }, 800);
  renderer.setAnimationLoop(tick);
}
function setTreasury(p) { p = Math.max(0, Math.round(p)); $('treasury').innerHTML = money(p); if (treasury) treasury.set(p); KINGDOM.pence = p; }
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05); U.time.value += dt; frames++;
  view.yaw += (view.tyaw - view.yaw) * Math.min(1, dt * 10); view.pitch += (view.tpitch - view.pitch) * Math.min(1, dt * 10);
  const breathe = view.mode === 'vault' ? 0 : Math.sin(U.time.value * 0.9) * 0.006;
  camera.position.copy(view.base); camera.position.y += breathe;
  camera.rotation.set(view.pitch0 + view.pitch, view.yaw0 + view.yaw, 0, 'YXZ');
  if (people) people.update(dt, U.time.value, camera);
  if (treasury) treasury.update(dt, U.time.value);
  renderer.render(scene, camera);
  const s = $('spot'); if (!s.hidden) { const p = spotPos().project(camera); const on = p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05; s.style.opacity = on ? 1 : 0; s.style.pointerEvents = on ? 'auto' : 'none';
    if (on) { s.style.left = (p.x * 0.5 + 0.5) * innerWidth + 'px'; s.style.top = (-p.y * 0.5 + 0.5) * innerHeight + 'px'; } }
  if (frames === 3) window.__ready = true;
}
window.KINGDOM = { setTreasury, go, view, renderer, screenOf: (which) => { const p = (which === 'chest' ? treasury.chestPos.clone() : spotPos()).project(camera); return [(p.x * 0.5 + 0.5) * innerWidth, (-p.y * 0.5 + 0.5) * innerHeight]; }, get people() { return people; }, get frames() { return frames; }, U };
start().catch((e) => { console.error(e); $('hint').textContent = 'Could not load the hall: ' + e.message; });
